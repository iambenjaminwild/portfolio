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
  if (!(await sessionEmail(context.request, context.env.ADMIN_PASSWORD))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return Response.json(await readAll(context.env, context.request.url));
}

export async function onRequestPut(context) {
  const { env, request } = context;
  if (!(await sessionEmail(request, env.ADMIN_PASSWORD))) {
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
  await env.CMS.put("content:" + body.key, JSON.stringify(body.data));
  return Response.json({ ok: true });
}
