export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === "www.benjaminwild.co.uk") {
    url.hostname = "benjaminwild.co.uk";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
