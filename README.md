# Saragadam Kalyan — Link in Bio

Cinematic personal landing page with light/dark theme, staggered entrance motion (anime.js), and featured links.

Cloudflare Pages also supports an optional private link manager at `/admin.html`. The public page stays readable without signing in. The manager requires a Clerk admin account and a Neon database; secrets are server-only Cloudflare Pages variables. Firebase, Netlify, and GitHub Pages publish the static public page only.

## Live deployments

- Cloudflare Pages: https://kalyan-links.pages.dev/
- Firebase Hosting: https://kalyan-links.web.app/
- GitHub Pages: https://kalyan870.github.io/kalyan-links/

## Output screenshots

Desktop preview:

![Kalyan Links desktop screenshot](screenshots/kalyan-links-desktop.png)
[Open desktop PNG](screenshots/kalyan-links-desktop.png)

Mobile preview:

![Kalyan Links mobile screenshot](screenshots/kalyan-links-mobile.png)
[Open mobile PNG](screenshots/kalyan-links-mobile.png)

## Local preview

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Clerk + Neon on Cloudflare Pages

The admin panel is designed for Cloudflare Pages Functions. Static mirrors on Firebase and GitHub Pages do not include the server API.

1. Create a Clerk application, restrict sign-up to your own account, and add `https://kalyan-links.pages.dev` as an allowed origin. Copy its publishable key, PEM JWT public key, and your Clerk user ID.
2. Create a Neon Postgres database and run [`migrations/001_featured_links.sql`](migrations/001_featured_links.sql) in its SQL editor. It creates the featured-links table and seeds the existing public links.
3. In Cloudflare Pages → `kalyan-links` → Settings → Variables and Secrets, set `CLERK_PUBLISHABLE_KEY` (public frontend key), `CLERK_JWT_KEY` (secret), `CLERK_AUTHORIZED_PARTIES` (`https://kalyan-links.pages.dev`), `ADMIN_CLERK_USER_ID` (secret), and `NEON_DATABASE_URL` (secret).
4. Redeploy the Pages project, then open `/admin.html`. A valid Clerk session is checked on every write by the Pages Function, and writes are restricted to the configured Clerk user ID.

For local development, copy `.dev.vars.example` to `.dev.vars`, replace the placeholders locally, then run `npm install`, `npm run build`, and `npx wrangler pages dev dist`. `.dev.vars` is ignored by Git. Never commit actual credentials. Production `CLERK_AUTHORIZED_PARTIES` should contain only the production origin; the example also lists local origins for development.

The manager supports adding, editing, and deleting HTTPS links. The public page reads from Neon when the API is configured and retains its embedded links if the API is unavailable. No R2 bucket is added because this site has no file-upload or generated-media feature.

Cloudflare deployment (after configuring the secrets above):

```bash
npm install
npm run deploy:cloudflare
```

### Architecture

```text
Visitors → static HTML/CSS/JS → Cloudflare Pages
Admin → ClerkJS sign-in → Pages Function (verify Clerk JWT + admin user ID)
                               └→ Neon Postgres (parameterized link CRUD)
```

The API limits link fields, requires HTTPS destinations, uses parameterized Neon queries, and returns no-store responses. No database URL, Clerk secret, or JWT verification key is shipped to the browser. R2 is intentionally not configured because this site has no uploaded files or generated media.

## Deploy to Netlify

This is a static-only mirror. Build the public output first so backend source, migrations, and admin code are not published.

### Netlify CLI

```bash
npm ci
npm run build:static
npx netlify deploy --prod --dir=dist
```

For a Git-connected Netlify site, use build command `npm run build:static` and publish directory `dist` (also set in `netlify.toml`). The Clerk/Neon API runs only on Cloudflare Pages.
