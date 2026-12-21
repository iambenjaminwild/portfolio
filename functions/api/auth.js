// POST /api/auth { password } -> session cookie. DELETE -> logout. GET -> session check.
import { signSession, verifySession, sessionCookie, clearCookie } from "./_session.js";

export async function onRequestPost(context) {
  const { env, request } = context;
  if (!env.ADMIN_PASSWORD) {
    return Response.json({ error: "Admin not configured" }, { status: 503 });
  }
  let body;
  try { body = await request.json(); } catch { body = {}; }
  if (typeof body.password !== "string" || body.password !== env.ADMIN_PASSWORD) {
    return Response.json({ error: "Invalid password" }, { status: 401 });
  }
  const token = await signSession(env.ADMIN_PASSWORD);
  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json", "Set-Cookie": sessionCookie(token) },
  });
}

export async function onRequestGet(context) {
  const ok = await verifySession(context.request, context.env.ADMIN_PASSWORD);
  return Response.json({ authenticated: ok });
}

export async function onRequestDelete(context) {
  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json", "Set-Cookie": clearCookie() },
  });
}
