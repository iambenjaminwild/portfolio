// GET /api/cms -> all content (requires session). PUT { key, data } -> save to KV.
import { sessionEmail, VALID_KEYS } from "./_session.js";

const FALLBACKS = {
  site: "/site.json",
  pages: "/pages.json",
  experience: "/experience.json",
  projects: "/projects.json",
  gallery: "/gallery.json",
  posts: "/posts.json",
};

async function readAll(env, origin) {
  const out = {};
  for (const key of VALID_KEYS) {
    const raw = env.CMS ? await env.CMS.get("content:" + key) : null;
    if (raw !== null) {
      out[key] = JSON.parse(raw);
      continue;
    }
    // Fall back to the static JSON defaults shipped with the site.
    try {
      const res = await env.ASSETS.fetch(new URL(FALLBACKS[key], origin));
      out[key] = res.ok ? await res.json() : null;
    } catch {
      out[key] = null;
    }
  }
  return out;
}

export async function onRequestGet(context) {
  if (!(await sessionEmail(context.request, context.env))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return Response.json(await readAll(context.env, context.request.url));
}

const SHAPES = {
  site: "object",
  pages: "object",
  experience: "object",
  projects: "array",
  gallery: "array",
  posts: "array",
};
const MAX_CONTENT_BYTES = 512 * 1024;

export async function onRequestPut(context) {
  const { env, request } = context;
  if (!(await sessionEmail(request, env))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!env.CMS) {
    return Response.json({ error: "Storage not configured" }, { status: 503 });
  }
  let body;
  try { body = await request.json(); } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!VALID_KEYS.includes(body.key)) {
    return Response.json({ error: "Unknown key" }, { status: 400 });
  }

  // restore the previous revision: PUT { key, restore: true }
  if (body.restore === true) {
    const rev = await env.CMS.get("rev:" + body.key);
    if (rev === null) return Response.json({ error: "No previous version." }, { status: 404 });
    await env.CMS.put("content:" + body.key, rev);
    await env.CMS.delete("rev:" + body.key);
    return Response.json({ ok: true, restored: true });
  }

  const expected = SHAPES[body.key];
  const actual = Array.isArray(body.data) ? "array" : typeof body.data;
  if (body.data === null || actual !== expected) {
    return Response.json(
      { error: `"${body.key}" must be an ${expected}.` }, { status: 400 }
    );
  }
  const serialised = JSON.stringify(body.data);
  if (serialised.length > MAX_CONTENT_BYTES) {
    return Response.json({ error: "Content too large (max 512KB)." }, { status: 400 });
  }
  // keep one rolling revision so the last save can be undone
  const prev = await env.CMS.get("content:" + body.key);
  if (prev !== null) await env.CMS.put("rev:" + body.key, prev);
  await env.CMS.put("content:" + body.key, serialised);
  return Response.json({ ok: true });
}

// DELETE /api/cms?key=projects — removes the CMS override so the static
// JSON defaults shipped with the site are used again.
export async function onRequestDelete(context) {
  const { env, request } = context;
  if (!(await sessionEmail(request, env))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const key = new URL(request.url).searchParams.get("key");
  if (!VALID_KEYS.includes(key)) {
    return Response.json({ error: "Unknown key" }, { status: 400 });
  }
  if (env.CMS) await env.CMS.delete("content:" + key);
  return Response.json({ ok: true });
}
