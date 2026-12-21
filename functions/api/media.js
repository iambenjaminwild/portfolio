// /api/media — GET list, POST upload {name, data(base64), type}, DELETE ?name=
import { sessionEmail } from "./_session.js";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { "Content-Type": "application/json" },
  });
}
const MAX_BYTES = 8 * 1024 * 1024; // 8MB decoded
const NAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$/;
// SVG is excluded: it can carry script and is served from this domain.
const ALLOWED_TYPES = {
  "image/png": [[0x89, 0x50, 0x4e, 0x47]],
  "image/jpeg": [[0xff, 0xd8, 0xff]],
  "image/gif": [[0x47, 0x49, 0x46, 0x38]],
  "image/webp": [[0x52, 0x49, 0x46, 0x46]], // RIFF....WEBP checked at 8..12
  "image/avif": null, // checked via "ftyp" brand at bytes 4..8
};

function sniffOk(type, bytes) {
  if (type === "image/avif") {
    return bytes.length > 12 &&
      String.fromCharCode(...bytes.slice(4, 8)) === "ftyp";
  }
  const sig = ALLOWED_TYPES[type][0];
  for (let i = 0; i < sig.length; i++) if (bytes[i] !== sig[i]) return false;
  if (type === "image/webp") {
    return String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return true;
}

async function authed(context) {
  return await sessionEmail(context.request, context.env);
}

export async function onRequestGet(context) {
  if (!(await authed(context))) return json({ error: "Unauthorized" }, 401);
  if (!context.env.CMS) return json({ files: [] });
  const { keys } = await context.env.CMS.list({ prefix: "media:", limit: 1000 });
  const files = keys.map(k => ({
    name: k.name.slice(6),
    url: "/api/media/" + k.name.slice(6),
    type: k.metadata?.type || "application/octet-stream",
    size: k.metadata?.size || 0,
    uploaded: k.metadata?.uploaded || null,
    gallery: !!k.metadata?.gallery,
    caption: k.metadata?.caption || "",
    alt: k.metadata?.alt || "",
  }));
  return json({ files });
}

// PUT /api/media { name, gallery, caption, alt } — update file metadata
// without re-uploading the bytes.
export async function onRequestPut(context) {
  if (!(await authed(context))) return json({ error: "Unauthorized" }, 401);
  if (!context.env.CMS) return json({ error: "Storage not configured" }, 503);
  let body;
  try { body = await context.request.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const name = (body.name || "").toString();
  if (!NAME_RE.test(name)) return json({ error: "Missing name." }, 400);
  const { value, metadata } = await context.env.CMS.getWithMetadata("media:" + name);
  if (value === null) return json({ error: "File not found." }, 404);
  const meta = metadata || {};
  if (body.gallery !== undefined) meta.gallery = !!body.gallery;
  if (body.caption !== undefined) meta.caption = String(body.caption).slice(0, 200);
  if (body.alt !== undefined) meta.alt = String(body.alt).slice(0, 200);
  await context.env.CMS.put("media:" + name, value, { metadata: meta });
  return json({ ok: true });
}

export async function onRequestPost(context) {
  if (!(await authed(context))) return json({ error: "Unauthorized" }, 401);
  if (!context.env.CMS) return json({ error: "Storage not configured" }, 503);
  let body;
  try { body = await context.request.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const name = (body.name || "").toString().trim().toLowerCase();
  const data = (body.data || "").toString();
  const type = (body.type || "application/octet-stream").toString();
  if (!NAME_RE.test(name)) return json({ error: "Invalid file name." }, 400);
  if (!ALLOWED_TYPES[type]) {
    return json({ error: "Only PNG, JPEG, GIF, WebP or AVIF images are allowed." }, 400);
  }
  // data may arrive as a data URL or raw base64
  const b64 = data.includes(",") ? data.split(",")[1] : data;
  const approxBytes = Math.floor(b64.length * 3 / 4);
  if (approxBytes > MAX_BYTES) return json({ error: "File too large (max 8MB)." }, 400);
  // validate the actual bytes, not the browser-supplied MIME
  let head;
  try {
    head = Uint8Array.from(atob(b64.slice(0, 24)), c => c.charCodeAt(0));
  } catch {
    return json({ error: "Invalid file data." }, 400);
  }
  if (!sniffOk(type, head)) {
    return json({ error: "File contents do not match the declared image type." }, 400);
  }
  await context.env.CMS.put("media:" + name, b64, {
    metadata: { type, size: approxBytes, uploaded: Date.now() },
  });
  return json({ ok: true, url: "/api/media/" + name });
}

export async function onRequestDelete(context) {
  if (!(await authed(context))) return json({ error: "Unauthorized" }, 401);
  const name = new URL(context.request.url).searchParams.get("name");
  if (!name || !NAME_RE.test(name)) return json({ error: "Missing name." }, 400);
  await context.env.CMS.delete("media:" + name);
  return json({ ok: true });
}
