# Kalyan Links

### Saragadam Kalyan · AI Engineer · Visakhapatnam

[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-f38020?logo=cloudflare&logoColor=white)](https://kalyan-links.pages.dev/)
[![Firebase Hosting](https://img.shields.io/badge/Firebase-Hosting-ffca28?logo=firebase&logoColor=black)](https://kalyan-links.web.app/)
[![GitHub Pages](https://img.shields.io/badge/GitHub-Pages-222?logo=github)](https://kalyan870.github.io/kalyan-links/)
[![Verify site](https://github.com/kalyan870/kalyan-links/actions/workflows/verify.yml/badge.svg)](https://github.com/kalyan870/kalyan-links/actions/workflows/verify.yml)

**A compact personal hub for Kalyan’s professional profile, projects, and writing.** The page is a fast static site with theme switching and reduced-motion support. Cloudflare Pages can optionally power a Clerk-protected link manager backed by Neon.

**[Open the live website →](https://kalyan-links.pages.dev/)**

> **Admin setup status:** the public site is live. The optional Clerk/Neon admin API needs owner credentials and the database migration configured in Cloudflare before link edits are enabled; the static page remains usable without them.

## Live preview

![Live screenshot of Kalyan Links](docs/screenshots/live-preview.png)

[Open the live app →](https://kalyan-links.pages.dev/)

## Preview

| Desktop | Mobile |
| --- | --- |
| ![Kalyan Links desktop preview](screenshots/kalyan-links-desktop.png) | ![Kalyan Links mobile preview](screenshots/kalyan-links-mobile.png) |

## Highlights

- Direct links to LinkedIn, GitHub, Substack, AI projects, KalyanHub, and InterviewIQ.
- Responsive layout with persistent light and dark themes.
- Keyboard skip link, visible focus states, and reduced-motion handling.
- Social preview metadata, favicon, sitemap, and crawler rules.
- Security headers across supported static hosts.
- Optional Cloudflare admin panel to add, edit, and remove featured links.
- Existing screenshots and profile image are maintained in `screenshots/` and `public/`.

## Architecture

```mermaid
flowchart LR
  Visitor[Visitor] --> Static[Static page: HTML, CSS, JS]
  Static -->|optional GET /api/links| Pages[Cloudflare Pages Function]
  Pages --> Neon[(Neon Postgres)]
  Admin[Admin browser] -->|sign in| Clerk[Clerk]
  Clerk -->|signed session token| Admin
  Admin -->|authenticated API requests| Pages
  Pages -. verifies token signature and admin ID .-> Clerk
  Firebase[Firebase Hosting] --> Static
  GitHub[GitHub Pages] --> Static
```

The public page works without authentication or a database. Clerk and Neon are only used by the optional Cloudflare admin/API; Firebase and GitHub Pages are static mirrors. R2 is not included because this site has no upload or media-storage feature.

More detail: [architecture and deployment notes](docs/ARCHITECTURE.md).

## Repository layout

```text
index.html                 Public landing page
css/                       Responsive styling and themes
js/main.js                 Theme and optional public-link loading
admin.html, js/admin.js    Cloudflare-only link management UI
functions/api/             Cloudflare Pages API and server-side auth
migrations/                Neon schema and initial featured links
public/                    Profile image and public assets
screenshots/               Desktop and mobile previews
scripts/build.mjs          Cloudflare and static-only output builds
docs/                      Architecture and operations notes
.github/workflows/         Verification and GitHub Pages deployment
```

## Local development

```bash
npm ci
npm run build
npx wrangler pages dev dist
```

For the static-only preview:

```bash
npm run build:static
npx serve dist
```

Static output omits the admin page and admin JavaScript. For the Cloudflare admin locally, copy `.dev.vars.example` to `.dev.vars` and use your own development credentials; `.dev.vars` is ignored by Git.

## Deployments

| Host | URL | Published content |
| --- | --- | --- |
| Cloudflare Pages | [kalyan-links.pages.dev](https://kalyan-links.pages.dev/) | Public page and optional Pages Functions |
| Firebase Hosting | [kalyan-links.web.app](https://kalyan-links.web.app/) | Static public page |
| GitHub Pages | [kalyan870.github.io/kalyan-links](https://kalyan870.github.io/kalyan-links/) | Static public page |
| Netlify | Configure from this repo | Static public page via `dist/` |

Cloudflare deployment: `npm run deploy:cloudflare`. Netlify uses `npm run build:static` and publishes `dist/`. GitHub Pages deploys from `main` through `.github/workflows/pages.yml`. Firebase publishes the public site from the repository root while excluding server and admin files.

## Optional Clerk and Neon setup

The public site does not depend on provider credentials. To enable link editing on Cloudflare Pages:

1. Run [`migrations/001_featured_links.sql`](migrations/001_featured_links.sql) in your Neon database.
2. Set `CLERK_PUBLISHABLE_KEY`, `CLERK_JWT_KEY`, `CLERK_AUTHORIZED_PARTIES`, `ADMIN_CLERK_USER_ID`, and `NEON_DATABASE_URL` in Cloudflare Pages **Settings → Variables and Secrets**.
3. Restrict Clerk sign-up to your account and allow the production site origin.
4. Redeploy Cloudflare Pages and open [`/admin.html`](https://kalyan-links.pages.dev/admin.html).

The Pages Function verifies the Clerk token and configured admin user on every write. Database credentials and JWT verification keys stay server-side. Do not commit real keys or `.dev.vars`.

## Security notes

- Admin write APIs require a verified Clerk session and the configured admin user ID.
- Link fields are validated, destinations must use HTTPS, and database writes use parameterized queries.
- Static builds exclude Cloudflare Functions, migrations, provider secrets, and the admin interface.
- Static-host security headers deny framing and disable unused browser capabilities.

