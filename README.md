# Portfolio — benjaminwild.co.uk

A fast, single-page personal portfolio. Static HTML/CSS/JS (no frameworks, no
build step) plus one Cloudflare Pages Function for the contact form.

## Local preview

```sh
npx wrangler pages dev .
```

This serves the static site and the Pages Function in `functions/` locally.
Create a `.dev.vars` file (gitignored) for local secrets:

```
TURNSTILE_SECRET=1x0000000000000000000000000000000AA   # test secret
RESEND_API_KEY=re_...
FROM_EMAIL=portfolio@benjaminwild.co.uk
TO_EMAIL=you@example.com
```

The Turnstile widget site key is set in `index.html` on the
`.cf-turnstile` element (`data-sitekey`). For local testing use the test key
`1x00000000000000000000AA` together with the test secret above; swap in the
real site key before deploying.

## Adding a project

Edit `projects.json` — each entry drives one card in the Projects grid:

```json
{
  "title": "My project",
  "category": "Software",
  "description": "One or two sentences, max ~160 characters.",
  "tags": ["React", "Node.js"],
  "image": "assets/my-project.png",
  "github": "https://github.com/...",
  "live": "https://... or null"
}
```

- `image`: a 1200x750 screenshot/placeholder in `assets/`.
- `live`: omit or set to `null` when there is no live site.
- Category filter buttons appear automatically once more than one distinct
  `category` exists.

## Environment variables (Cloudflare Pages)

Set these in **Pages → project → Settings → Environment variables**
(Production and Preview as needed):

| Variable           | Purpose                                        |
| ------------------ | ---------------------------------------------- |
| `TURNSTILE_SECRET` | Cloudflare Turnstile secret key (server-side)  |
| `RESEND_API_KEY`   | Resend API key for sending mail                |
| `FROM_EMAIL`       | Sender address on a verified Resend domain     |
| `TO_EMAIL`         | Inbox that receives contact-form submissions   |

The Turnstile **site key** is public and lives in `index.html`
(`data-sitekey` on `.cf-turnstile`). Never commit secrets — only `.dev.vars`
locally, which is gitignored.

> Secrets only apply to **new** deployments — trigger a redeploy after
> changing them.

## Deploy

1. Push this repo to GitHub (public is fine — secrets live in Pages env vars, not the repo).
2. In Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**,
   select the repo.
3. Build settings: framework preset **None**, build command **(empty)**,
   output directory **`/`**.
4. Add the environment variables above (and swap the real Turnstile site key
   into `index.html`), then trigger a redeploy.
5. Add custom domains `benjaminwild.co.uk` and `www.benjaminwild.co.uk` under
   **Pages → Custom domains** (redirect `www` to the apex).

Pushes to `main` auto-deploy.

## CMS (admin at /admin)

The site has a KV-backed CMS so content can be edited without touching the
repo. Admin lives at `/admin` — sign in with email + password.

### Storage

One Cloudflare KV namespace bound to the Pages project as **`CMS`**
(Workers & Pages → project → Settings → Bindings → KV). Keys used:

| Key | Contents |
| --- | --- |
| `content:<key>` | Saved overrides for `site`, `pages`, `experience`, `projects`, `gallery`, `posts` |
| `rev:<key>` | Previous version of each content key (one-level undo) |
| `users` | Admin users `[{ email, hash, role, created, pwAt }]` |
| `reset:<token>` | Password-reset tokens (30-min TTL) |
| `media:<name>` | Uploaded images (base64) |
| `rl:<ip>` | Login attempt counters (10-min TTL) |

If a `content:` key is absent the site falls back to the committed JSON
files (`projects.json` etc.), so wiping KV always returns the site to the
repo defaults.

### Secrets

| Variable | Purpose |
| --- | --- |
| `ADMIN_PASSWORD` | Bootstrap login for `hello@benjaminwild.co.uk` until the first real user exists |
| `SESSION_SECRET` | HMAC key that signs session cookies — set to ≥32 random bytes. Rotating it logs everyone out. Falls back to `ADMIN_PASSWORD` if unset |

Add `SESSION_SECRET` in Pages env vars: generate with
`openssl rand -base64 32`. The two secrets should differ.

### Users & roles

- First user created becomes the **owner**; later users are **editors**.
- Owner: manage users, reset any password, remove users (not self, not owner).
- Editor: manage all content; can only change their own password.
- Deleting a user or changing any password instantly revokes that user's
  sessions. Forgot-password emails a 30-min reset link via Resend.

### Backup / restore

- **Export**: Dashboard → "Export all content (JSON)" downloads every key.
- **Undo last save**: "Restore previous" in any editor section swaps back
  `rev:<key>`.
- **Reset a section**: "Reset to defaults" deletes the KV override, so the
  site uses the repo's JSON again.
- **Full backup**: wrangler CLI — `npx wrangler kv:key list --binding CMS`
  then `kv:key get` per key.

### Media

Uploads go to `media:<name>` in KV (PNG/JPEG/GIF/WebP/AVIF, 8MB max, magic
bytes validated — SVG is refused) and are served publicly at
`/api/media/<name>`. For large galleries move to R2 — KV is fine for small
images but stores base64 (+33% size) and every request runs a Function.
