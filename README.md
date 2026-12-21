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
