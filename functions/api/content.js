// GET /api/content?key=projects -> JSON from KV (CMS overrides), 404 if unset.
import { VALID_KEYS } from "./_session.js";

export async function onRequestGet(context) {
  const key = new URL(context.request.url).searchParams.get("key");
  if (!VALID_KEYS.includes(key)) {
    return Response.json({ error: "Unknown key" }, { status: 400 });
  }
  if (!context.env.CMS) {
    return new Response("Not found", { status: 404 });
  }
  const raw = await context.env.CMS.get("content:" + key);
  if (raw === null) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(raw, {
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=30" },
  });
}
