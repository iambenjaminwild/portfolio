const TURNSTILE_VERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const RESEND_ENDPOINT = "https://api.resend.com/emails";

const LIMITS = { name: 100, email: 200, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  let data;
  try {
    data = await request.formData();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }

  // Honeypot: silently accept so bots think they succeeded.
  if ((data.get("website") || "").toString().trim() !== "") {
    return json({ ok: true });
  }

  const name = (data.get("name") || "").toString().trim();
  const email = (data.get("email") || "").toString().trim();
  const message = (data.get("message") || "").toString().trim();
  const token = (data.get("cf-turnstile-response") || "").toString();

  if (!name || name.length > LIMITS.name) {
    return json({ error: "Please provide a valid name." }, 400);
  }
  if (!email || email.length > LIMITS.email || !EMAIL_RE.test(email)) {
    return json({ error: "Please provide a valid email address." }, 400);
  }
  if (!message || message.length > LIMITS.message) {
    return json({ error: "Please provide a message (max 5000 characters)." }, 400);
  }
  if (!token) {
    return json({ error: "Verification failed. Please try again." }, 400);
  }

  try {
    const verify = await fetch(TURNSTILE_VERIFY, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get("CF-Connecting-IP") || "",
      }),
    });
    const result = await verify.json();
    if (!result.success) {
      return json({ error: "Verification failed. Please try again." }, 400);
    }
  } catch {
    return json({ error: "Verification failed. Please try again." }, 400);
  }

  try {
    const send = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        to: [env.TO_EMAIL],
        reply_to: email,
        subject: `Portfolio enquiry from ${name}`,
        html:
          `<p><strong>Name:</strong> ${escapeHtml(name)}</p>` +
          `<p><strong>Email:</strong> ${escapeHtml(email)}</p>` +
          `<p><strong>Message:</strong></p>` +
          `<p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>`,
      }),
    });
    if (!send.ok) {
      return json({ error: "Could not send your message. Please try again later." }, 502);
    }
  } catch {
    return json({ error: "Could not send your message. Please try again later." }, 502);
  }

  return json({ ok: true });
}
