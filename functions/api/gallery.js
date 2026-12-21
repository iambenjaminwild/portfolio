// GET /api/gallery — public: images flagged "show in gallery" in the media
// library. Falls back to nothing if KV is empty (site uses gallery.json).
const PREFIX = "media:";

export async function onRequestGet(context) {
  if (!context.env.CMS) return Response.json({ images: [] });
  const { keys } = await context.env.CMS.list({ prefix: PREFIX, limit: 1000 });
  const images = keys
    .filter(k => k.metadata && k.metadata.gallery)
    .map(k => ({
      src: "/api/media/" + k.name.slice(PREFIX.length),
      alt: k.metadata.alt || k.metadata.caption || "",
      caption: k.metadata.caption || "",
      uploaded: k.metadata.uploaded || 0,
    }))
    .sort((a, b) => b.uploaded - a.uploaded);
  return Response.json({ images }, {
    headers: { "Cache-Control": "public, max-age=30" },
  });
}
