# Architecture and operations

## Request flow

```mermaid
flowchart TD
  B[Public browser] --> H[Static HTML, CSS, and JS]
  H -->|GET /api/links when configured| F[Cloudflare Pages Function]
  F --> N[(Neon Postgres)]
  A[Admin browser] -->|sign-in| C[Clerk]
  C -->|signed session token| A
  A -->|Bearer token| F
  F -. verifies JWT and allowlisted admin ID .-> C
  F -->|parameterized CRUD| N
```

The static page is the source of truth for the public layout. Cloudflare Pages can supply featured links from Neon; the page keeps its embedded links if the API is absent or unavailable. Clerk validates who may change the Neon-backed list. GitHub Pages and Firebase serve only static assets and do not expose the admin interface or API.

## Build outputs

- `npm run build` prepares `dist/` for Cloudflare Pages, including `admin.html` and `js/admin.js` alongside the public site.
- `npm run build:static` prepares `dist/` for Firebase, GitHub Pages, and Netlify, excluding the admin UI and server files.
- Cloudflare Functions are sourced from `functions/`; they are bundled by Wrangler during Pages deployment.

## Data and access boundaries

- Public link reads return enabled rows ordered by `sort_order` and `id`.
- Create, update, and delete endpoints require a valid Clerk JWT and an exact match with `ADMIN_CLERK_USER_ID`.
- The database URL, Clerk JWT key, and admin ID are Cloudflare server-side variables; no secret belongs in static assets.
- Link titles/details have length limits, URLs must use HTTPS, request bodies are size-limited, and SQL values are parameterized.
- The schema is in `migrations/001_featured_links.sql`. Apply it once to the Neon database before enabling the API.

## Required Cloudflare variables

| Name | Purpose | Secret? |
| --- | --- | --- |
| `CLERK_PUBLISHABLE_KEY` | Starts ClerkJS in the admin page | No |
| `CLERK_JWT_KEY` | Verifies signed Clerk sessions in Functions | Yes |
| `CLERK_AUTHORIZED_PARTIES` | Restricts accepted session origins | No |
| `ADMIN_CLERK_USER_ID` | Limits writes to the owner account | Yes |
| `NEON_DATABASE_URL` | Connects Pages Functions to Postgres | Yes |

Set production values in Cloudflare Pages → Settings → Variables and Secrets. For local development, use `.dev.vars`; never check it in.
