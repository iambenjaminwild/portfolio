// /api/media — GET list, POST upload {name, data(base64), type}, DELETE ?name=
import { sessionEmail } from "./_session.js";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { "Content-Type": "application/json" },
  });
}
const MAX_BYTES = 8 * 1024 * 1024; // 8MB decoded
const NAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$/;

async function authed(context) {
  return await sessionEmail(context.request, context.env.ADMIN_PASSWORD);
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
  }));
  return json({ files });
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
  if (!/^image\//.test(type)) return json({ error: "Only image uploads are allowed." }, 400);
  // data may arrive as a data URL or raw base64
  const b64 = data.includes(",") ? data.split(",")[1] : data;
  const approxBytes = Math.floor(b64.length * 3 / 4);
  if (approxBytes > MAX_BYTES) return json({ error: "File too large (max 8MB)." }, 400);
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
