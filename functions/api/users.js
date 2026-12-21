// /api/users — list, add, change password, delete. Session required.
import {
  sessionEmail, getUsers, saveUsers, hashPassword, DEFAULT_EMAIL,
} from "./_session.js";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { "Content-Type": "application/json" },
  });
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function authed(context) {
  return await sessionEmail(context.request, context.env.ADMIN_PASSWORD);
}

export async function onRequestGet(context) {
  const me = await authed(context);
  if (!me) return json({ error: "Unauthorized" }, 401);
  const users = await getUsers(context.env);
  // bootstrap: no users yet -> show the default admin
  const list = users.length
    ? users.map(u => ({ email: u.email, created: u.created }))
    : [{ email: DEFAULT_EMAIL, bootstrap: true }];
  return json({ users: list, me });
}

export async function onRequestPost(context) {
  const me = await authed(context);
  if (!me) return json({ error: "Unauthorized" }, 401);
  let body;
  try { body = await context.request.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const email = (body.email || "").toString().trim().toLowerCase();
  const password = (body.password || "").toString();
  if (!EMAIL_RE.test(email)) return json({ error: "Invalid email." }, 400);
  if (password.length < 8) return json({ error: "Password must be at least 8 characters." }, 400);
  const users = await getUsers(context.env);
  if (users.some(u => u.email.toLowerCase() === email)) {
    return json({ error: "That user already exists." }, 400);
  }
  users.push({ email, hash: await hashPassword(password), created: Date.now() });
  await saveUsers(context.env, users);
  return json({ ok: true });
}

export async function onRequestPut(context) {
  const me = await authed(context);
  if (!me) return json({ error: "Unauthorized" }, 401);
  let body;
  try { body = await context.request.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const email = (body.email || "").toString().trim().toLowerCase();
  const password = (body.password || "").toString();
  if (password.length < 8) return json({ error: "Password must be at least 8 characters." }, 400);
  const users = await getUsers(context.env);
  // allow setting a password for the bootstrap user too
  let u = users.find(x => x.email.toLowerCase() === email);
  if (!u && email === DEFAULT_EMAIL) {
    u = { email, created: Date.now() };
    users.push(u);
  }
  if (!u) return json({ error: "User not found." }, 404);
  u.hash = await hashPassword(password);
  await saveUsers(context.env, users);
  return json({ ok: true });
}

export async function onRequestDelete(context) {
  const me = await authed(context);
  if (!me) return json({ error: "Unauthorized" }, 401);
  const email = new URL(context.request.url).searchParams.get("email")?.toLowerCase();
  if (!email) return json({ error: "Missing email." }, 400);
  if (email === me) return json({ error: "You can't delete your own account." }, 400);
  const users = await getUsers(context.env);
  const next = users.filter(u => u.email.toLowerCase() !== email);
  if (next.length === users.length) return json({ error: "User not found." }, 404);
  await saveUsers(context.env, next);
  return json({ ok: true });
}
