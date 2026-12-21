// POST /api/auth { email, password } -> session cookie
// POST { action:"forgot", email } -> sends reset email via Resend
// POST { action:"reset", token, password } -> sets new password
// GET -> session check. DELETE -> logout.
import {
  signSession, sessionEmail, sessionCookie, clearCookie,
  checkCredentials, getUsers, saveUsers, hashPassword, DEFAULT_EMAIL,
} from "./_session.js";

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status, headers: { "Content-Type": "application/json", ...headers },
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function onRequestPost(context) {
  const { env, request } = context;
  if (!env.ADMIN_PASSWORD) {
    return json({ error: "Admin not configured" }, 503);
  }
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid request" }, 400); }

  /* ---- forgot password: email a reset link ---- */
  if (body.action === "forgot") {
    const email = (body.email || "").toString().trim().toLowerCase();
    if (EMAIL_RE.test(email) && env.CMS && env.RESEND_API_KEY) {
      const users = await getUsers(env);
      // only send if the user exists (or it's the bootstrap default)
      const known = users.length
        ? users.some(u => u.email.toLowerCase() === email)
        : email === DEFAULT_EMAIL;
      if (known) {
        const token = crypto.randomUUID() + crypto.randomUUID().replace(/-/g, "");
        await env.CMS.put("reset:" + token, email, { expirationTtl: 1800 });
        const link = new URL("/admin?reset=" + token, request.url).toString();
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + env.RESEND_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: env.FROM_EMAIL || "Portfolio <hello@benjaminwild.co.uk>",
            to: [email],
            subject: "Reset your portfolio admin password",
            html:
              `<p>Someone requested a password reset for the site admin at benjaminwild.co.uk.</p>` +
              `<p><a href="${link}">Click here to set a new password</a> — the link expires in 30 minutes.</p>` +
              `<p>If this wasn't you, you can ignore this email.</p>`,
          }),
        }).catch(() => {});
      }
    }
    // Always the same response — don't reveal which emails exist.
    return json({ ok: true });
  }

  /* ---- reset password with token ---- */
  if (body.action === "reset") {
    const token = (body.token || "").toString();
    const password = (body.password || "").toString();
    if (!token || password.length < 8) {
      return json({ error: "Password must be at least 8 characters." }, 400);
    }
    const email = env.CMS ? await env.CMS.get("reset:" + token) : null;
    if (!email) {
      return json({ error: "Reset link is invalid or has expired." }, 400);
    }
    const users = await getUsers(env);
    const i = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    const hash = await hashPassword(password);
    if (i >= 0) {
      users[i].hash = hash;
      users[i].pwAt = Date.now(); // revoke their existing sessions
    } else {
      users.push({
        email, hash,
        role: users.length ? "editor" : "owner",
        created: Date.now(),
        pwAt: Date.now(),
      });
    }
    await saveUsers(env, users);
    await env.CMS.delete("reset:" + token);
    return json({ ok: true });
  }

  /* ---- normal login ---- */
  // basic brute-force throttle: max 8 attempts / 10 min per IP.
  // CF-Connecting-IP is always set in production; when absent (local
  // dev) the throttle is skipped so devs can't lock themselves out.
  const host = new URL(request.url).hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1";
  const ip = request.headers.get("CF-Connecting-IP");
  const rlKey = !isLocal && ip ? "rl:" + ip : null;
  if (rlKey && env.CMS) {
    const tries = Number(await env.CMS.get(rlKey) || "0");
    if (tries >= 8) {
      return json({ error: "Too many attempts — try again in a few minutes." }, 429);
    }
  }
  const email = (body.email || "").toString().trim().toLowerCase();
  const password = (body.password || "").toString();
  if (!EMAIL_RE.test(email) || !password ||
      !(await checkCredentials(env, email, password))) {
    if (rlKey && env.CMS) {
      const tries = Number(await env.CMS.get(rlKey) || "0");
      await env.CMS.put(rlKey, String(tries + 1), { expirationTtl: 600 });
    }
    return json({ error: "Invalid email or password." }, 401);
  }
  if (rlKey && env.CMS) await env.CMS.delete(rlKey);
  // record last login + reject disabled accounts
  const users = await getUsers(env);
  const u = users.find(x => x.email.toLowerCase() === email.toLowerCase());
  if (u && u.disabled) {
    return json({ error: "This account has been disabled." }, 403);
  }
  if (u) {
    u.lastLogin = Date.now();
    await saveUsers(env, users);
  }
  const token = await signSession(email, env);
  return json({ ok: true, email }, 200, { "Set-Cookie": sessionCookie(token) });
}

export async function onRequestGet(context) {
  const email = await sessionEmail(context.request, context.env);
  return json({ authenticated: !!email, email });
}

export async function onRequestDelete() {
  return json({ ok: true }, 200, { "Set-Cookie": clearCookie() });
}
