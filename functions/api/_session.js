// Shared session/auth helpers — underscore prefix means Pages won't route this file.
const COOKIE = "bw_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days
export const DEFAULT_EMAIL = "hello@benjaminwild.co.uk";

function b64url(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function unb64(s) {
  return Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
}

async function hmacKey(secret) {
  return crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]
  );
}

/* ---------- sessions (payload = exp|iat|email, HMAC-signed) ---------- */

// Dedicated signing secret; falls back to ADMIN_PASSWORD so older
// deployments keep working until SESSION_SECRET is set.
function sessionSecret(env) {
  return env.SESSION_SECRET || env.ADMIN_PASSWORD || "";
}

export async function signSession(email, env) {
  const iat = Date.now();
  const exp = iat + MAX_AGE * 1000;
  const payload = `${exp}|${iat}|${email}`;
  const key = await hmacKey(sessionSecret(env));
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return `${b64url(new TextEncoder().encode(payload))}.${b64url(sig)}`;
}

// Returns the session email or null. Verifies signature + expiry, that the
// user still exists, and that their password wasn't changed after the
// session was issued (deleting a user or changing their password revokes
// their sessions immediately).
export async function sessionEmail(request, env) {
  const secret = sessionSecret(env);
  if (!secret) return null;
  const cookie = request.headers.get("Cookie") || "";
  const m = cookie.match(new RegExp("(?:^|;\\s*)" + COOKIE + "=([^;]+)"));
  if (!m) return null;
  const [payloadB64, sig] = m[1].split(".");
  if (!payloadB64 || !sig) return null;
  try {
    const payload = new TextDecoder().decode(unb64(payloadB64));
    const parts = payload.split("|");
    const email = parts.slice(2).join("|");
    if (!email || Number(parts[0]) < Date.now()) return null;
    const key = await hmacKey(secret);
    const ok = await crypto.subtle.verify(
      "HMAC", key, unb64(sig), new TextEncoder().encode(payload)
    );
    if (!ok) return null;
    const iat = Number(parts[1]) || 0;
    const users = await getUsers(env);
    if (!users.length) {
      // bootstrap mode — only the default admin may hold a session
      return email === DEFAULT_EMAIL ? email : null;
    }
    const u = users.find(x => x.email.toLowerCase() === email.toLowerCase());
    if (!u || u.disabled) return null;
    if (u.pwAt && iat < u.pwAt) return null;
    return email;
  } catch {
    return null;
  }
}

export function sessionCookie(token) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`;
}

export function clearCookie() {
  return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

/* ---------- users (KV "users" = [{ email, hash, created }]) ---------- */

const PBKDF2_ITERS = 100000;

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERS }, key, 256
  );
  return `${b64url(salt)}.${PBKDF2_ITERS}.${b64url(bits)}`;
}

export async function verifyPassword(password, stored) {
  try {
    const [saltB64, iters, hashB64] = stored.split(".");
    const key = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: unb64(saltB64), iterations: Number(iters) },
      key, 256
    );
    const a = b64url(bits);
    // constant-time-ish compare
    if (a.length !== hashB64.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ hashB64.charCodeAt(i);
    return diff === 0;
  } catch {
    return false;
  }
}

export async function getUsers(env) {
  if (!env.CMS) return [];
  const raw = await env.CMS.get("users");
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

export async function saveUsers(env, users) {
  await env.CMS.put("users", JSON.stringify(users));
}

// Check credentials: real users first; falls back to the bootstrap
// DEFAULT_EMAIL + ADMIN_PASSWORD when no users exist yet.
export async function checkCredentials(env, email, password) {
  const users = await getUsers(env);
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (user) return await verifyPassword(password, user.hash);
  if (!users.length && env.ADMIN_PASSWORD &&
      email.toLowerCase() === DEFAULT_EMAIL && password === env.ADMIN_PASSWORD) {
    return true;
  }
  return false;
}

export const VALID_KEYS = ["site", "pages", "experience", "projects", "gallery", "posts"];

// content shapes — object docs get repo defaults merged under KV data
// so keys added later (nav, footer, theme…) populate on old saves
export const DOC_SHAPES = {
  site: "object",
  pages: "object",
  experience: "object",
  projects: "array",
  gallery: "array",
  posts: "array",
};

export const DOC_FALLBACKS = {
  site: "/site.json",
  pages: "/pages.json",
  experience: "/experience.json",
  projects: "/projects.json",
  gallery: "/gallery.json",
  posts: "/posts.json",
};
