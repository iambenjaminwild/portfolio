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
  return await sessionEmail(context.request, context.env);
}

// Normalise roles: the first user is the owner, everyone else an editor.
// Bootstrap login (no users in KV) counts as owner.
function normalize(users) {
  if (users.length && !users.some(u => u.role === "owner")) {
    users.forEach((u, i) => { u.role = i === 0 ? "owner" : "editor"; });
  }
  return users;
}

function isOwner(users, me) {
  if (!users.length) return me === DEFAULT_EMAIL;
  const u = users.find(x => x.email.toLowerCase() === me);
  return !!u && u.role === "owner";
}

export async function onRequestGet(context) {
  const me = await authed(context);
  if (!me) return json({ error: "Unauthorized" }, 401);
  const users = normalize(await getUsers(context.env));
  // bootstrap: no users yet -> show the default admin
  const list = users.length
    ? users.map(u => ({
        email: u.email,
        role: u.role || "editor",
        created: u.created,
        lastLogin: u.lastLogin || null,
        disabled: !!u.disabled,
      }))
    : [{ email: DEFAULT_EMAIL, role: "owner", bootstrap: true }];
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
  const users = normalize(await getUsers(context.env));
  if (!isOwner(users, me)) {
    return json({ error: "Only the owner can add users." }, 403);
  }
  if (users.some(u => u.email.toLowerCase() === email)) {
    return json({ error: "That user already exists." }, 400);
  }
  users.push({
    email,
    hash: await hashPassword(password),
    role: users.length ? "editor" : "owner",
    created: Date.now(),
    pwAt: Date.now(),
  });
  await saveUsers(context.env, users);
  return json({ ok: true });
}

export async function onRequestPut(context) {
  const me = await authed(context);
  if (!me) return json({ error: "Unauthorized" }, 401);
  let body;
  try { body = await context.request.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const email = (body.email || "").toString().trim().toLowerCase();
  const users = normalize(await getUsers(context.env));
  // enable/disable toggle — owner only, can't touch self or owner
  if (typeof body.disabled === "boolean") {
    if (!isOwner(users, me)) return json({ error: "Only the owner can disable users." }, 403);
    const target = users.find(x => x.email.toLowerCase() === email);
    if (!target) return json({ error: "User not found." }, 404);
    if (email === me || target.role === "owner") {
      return json({ error: "That account can't be disabled." }, 400);
    }
    target.disabled = body.disabled; // sessionEmail rejects disabled users
    await saveUsers(context.env, users);
    return json({ ok: true });
  }
  const password = (body.password || "").toString();
  if (password.length < 8) return json({ error: "Password must be at least 8 characters." }, 400);
  // you can always change your own password; changing someone else's
  // requires owner. Bootstrap login counts as owner.
  if (email !== me && !isOwner(users, me)) {
    return json({ error: "Only the owner can change other users' passwords." }, 403);
  }
  let u = users.find(x => x.email.toLowerCase() === email);
  if (!u && email === DEFAULT_EMAIL) {
    u = { email, role: users.length ? "editor" : "owner", created: Date.now() };
    users.push(u);
  }
  if (!u) return json({ error: "User not found." }, 404);
  if (u.role === "owner" && email !== me) {
    return json({ error: "You can't change another owner's password." }, 403);
  }
  u.hash = await hashPassword(password);
  u.pwAt = Date.now(); // revokes existing sessions for this user
  await saveUsers(context.env, users);
  return json({ ok: true });
}

export async function onRequestDelete(context) {
  const me = await authed(context);
  if (!me) return json({ error: "Unauthorized" }, 401);
  const email = new URL(context.request.url).searchParams.get("email")?.toLowerCase();
  if (!email) return json({ error: "Missing email." }, 400);
  if (email === me) return json({ error: "You can't delete your own account." }, 400);
  const users = normalize(await getUsers(context.env));
  if (!isOwner(users, me)) {
    return json({ error: "Only the owner can remove users." }, 403);
  }
  const target = users.find(u => u.email.toLowerCase() === email);
  if (!target) return json({ error: "User not found." }, 404);
  if (target.role === "owner") return json({ error: "You can't remove the owner." }, 400);
  await saveUsers(context.env, users.filter(u => u.email.toLowerCase() !== email));
  return json({ ok: true });
}
