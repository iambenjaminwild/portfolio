// GET /api/content?key=projects -> JSON from KV (CMS overrides), 404 if unset.
// Object docs merge over the repo JSON so keys added later still populate.
import { VALID_KEYS, DOC_SHAPES, DOC_FALLBACKS } from "./_session.js";

export async function onRequestGet(context) {
  const { request, env } = context;
  const key = new URL(request.url).searchParams.get("key");
  if (!VALID_KEYS.includes(key)) {
    return Response.json({ error: "Unknown key" }, { status: 400 });
  }
  const raw = env.CMS ? await env.CMS.get("content:" + key) : null;
  if (raw === null) {
    return new Response("Not found", { status: 404 });
  }
  let body = raw;
  if (DOC_SHAPES[key] === "object") {
    try {
      const res = await env.ASSETS.fetch(new URL(DOC_FALLBACKS[key], request.url));
      const base = res.ok ? await res.json() : null;
      if (base && typeof base === "object" && !Array.isArray(base)) {
        body = JSON.stringify(Object.assign({}, base, JSON.parse(raw)));
      }
    } catch {}
  }
  return new Response(body, {
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=30" },
  });
}
