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

const MAX_REVS = 10;

export async function onRequestGet(context) {
  const { env, request } = context;
  if (!(await sessionEmail(request, env))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const u = new URL(request.url);
  const revKey = u.searchParams.get("revs");
  if (revKey) {
    if (!VALID_KEYS.includes(revKey)) {
      return Response.json({ error: "Unknown key" }, { status: 400 });
    }
    const raw = env.CMS ? await env.CMS.get("revs:" + revKey) : null;
    let revs = [];
    try { revs = raw ? JSON.parse(raw) : []; } catch {}
    // newest first; data omitted from the list to keep it light
    return Response.json({ revs: revs.map(r => ({ ts: r.ts })) });
  }
  return Response.json(await readAll(env, request.url));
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

  // restore a revision: PUT { key, restore: <timestamp> } (or "latest")
  if (body.restore !== undefined && body.restore !== false) {
    const raw = env.CMS ? await env.CMS.get("revs:" + body.key) : null;
    let revs = [];
    try { revs = raw ? JSON.parse(raw) : []; } catch {}
    // legacy single-revision key still honoured
    if (!revs.length) {
      const legacy = await env.CMS.get("rev:" + body.key);
      if (legacy === null) return Response.json({ error: "No previous version." }, { status: 404 });
      await env.CMS.put("content:" + body.key, legacy);
      await env.CMS.delete("rev:" + body.key);
      return Response.json({ ok: true, restored: true });
    }
    const want = body.restore === true || body.restore === "latest"
      ? revs[0]
      : revs.find(r => r.ts === Number(body.restore));
    if (!want) return Response.json({ error: "Revision not found." }, { status: 404 });
    await env.CMS.put("content:" + body.key, want.data);
    // drop the restored rev and anything older — the timeline moves forward
    const next = revs.filter(r => r.ts > want.ts);
    if (next.length) await env.CMS.put("revs:" + body.key, JSON.stringify(next));
    else await env.CMS.delete("revs:" + body.key);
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
  // keep up to MAX_REVS timestamped snapshots so saves can be undone
  const prev = await env.CMS.get("content:" + body.key);
  if (prev !== null) {
    const raw = await env.CMS.get("revs:" + body.key);
    let revs = [];
    try { revs = raw ? JSON.parse(raw) : []; } catch {}
    revs.unshift({ ts: Date.now(), data: prev });
    if (revs.length > MAX_REVS) revs.length = MAX_REVS;
    await env.CMS.put("revs:" + body.key, JSON.stringify(revs));
  }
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
