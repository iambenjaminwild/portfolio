// GET /api/media/<name> — public: serves an uploaded image from KV.
const NAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$/;

export async function onRequestGet(context) {
  const name = context.params.name;
  if (!NAME_RE.test(name) || !context.env.CMS) {
    return new Response("Not found", { status: 404 });
  }
  const { value, metadata } = await context.env.CMS.getWithMetadata("media:" + name);
  if (value === null) return new Response("Not found", { status: 404 });
  const bin = Uint8Array.from(atob(value), c => c.charCodeAt(0));
  return new Response(bin, {
    headers: {
      "Content-Type": metadata?.type || "application/octet-stream",
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
