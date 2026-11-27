import { verifyToken } from "@clerk/backend";
import { neon } from "@neondatabase/serverless";

const json = (data, status = 200) => Response.json(data, {
  status,
  headers: {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  },
});

async function readJson(request) {
  const raw = await request.text();
  if (raw.length > 10000) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function getSql(env) {
  if (!env.NEON_DATABASE_URL) throw new Error("Neon is not configured");
  return neon(env.NEON_DATABASE_URL);
}

async function requireAdmin(request, env) {
  const token = request.headers.get("Authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token || !env.CLERK_JWT_KEY || !env.ADMIN_CLERK_USER_ID) return false;
  try {
    const payload = await verifyToken(token, {
      jwtKey: env.CLERK_JWT_KEY,
      authorizedParties: (env.CLERK_AUTHORIZED_PARTIES || "https://kalyan-links.pages.dev")
        .split(",").map((party) => party.trim()).filter(Boolean),
    });
    return payload.sub === env.ADMIN_CLERK_USER_ID;
  } catch {
    return false;
  }
}

function validateLink(body) {
  if (!body || typeof body !== "object") return null;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const detail = typeof body.detail === "string" ? body.detail.trim() : "";
  const href = typeof body.href === "string" ? body.href.trim() : "";
  const sortOrder = Number.isInteger(body.sortOrder) ? body.sortOrder : 0;
  let parsed;
  try { parsed = new URL(href); } catch { return null; }
  if (!title || title.length > 80 || detail.length > 180 || parsed.protocol !== "https:" || sortOrder < -10000 || sortOrder > 10000) return null;
  return { title, detail, href: parsed.href, sortOrder };
}

export async function onRequestGet({ env }) {
  try {
    const sql = getSql(env);
    const rows = await sql`SELECT id, title, detail, href FROM featured_links WHERE enabled = TRUE ORDER BY sort_order, id`;
    return json({ links: rows });
  } catch {
    return json({ error: "Links service is not configured." }, 503);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await requireAdmin(request, env))) return json({ error: "Unauthorized" }, 401);
  const body = await readJson(request);
  if (!body) return json({ error: "Invalid or oversized JSON" }, 400);
  const link = validateLink(body);
  if (!link) return json({ error: "Provide a title, HTTPS URL, detail (up to 180 characters), and valid order." }, 400);
  try {
    const sql = getSql(env);
    const rows = await sql`INSERT INTO featured_links (title, detail, href, sort_order) VALUES (${link.title}, ${link.detail}, ${link.href}, ${link.sortOrder}) RETURNING id, title, detail, href`;
    return json({ link: rows[0] }, 201);
  } catch { return json({ error: "Could not save link." }, 503); }
}

export async function onRequestPut(context) {
  const { request, env } = context;
  if (!(await requireAdmin(request, env))) return json({ error: "Unauthorized" }, 401);
  const body = await readJson(request);
  if (!body) return json({ error: "Invalid or oversized JSON" }, 400);
  const id = Number(body?.id);
  const link = validateLink(body);
  if (!Number.isSafeInteger(id) || id < 1 || !link) return json({ error: "Provide a valid link id and link fields." }, 400);
  try {
    const sql = getSql(env);
    const rows = await sql`UPDATE featured_links SET title = ${link.title}, detail = ${link.detail}, href = ${link.href}, sort_order = ${link.sortOrder}, enabled = TRUE, updated_at = NOW() WHERE id = ${id} RETURNING id, title, detail, href`;
    return rows.length ? json({ link: rows[0] }) : json({ error: "Link not found" }, 404);
  } catch { return json({ error: "Could not update link." }, 503); }
}

export async function onRequestDelete(context) {
  const { request, env } = context;
  if (!(await requireAdmin(request, env))) return json({ error: "Unauthorized" }, 401);
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isSafeInteger(id) || id < 1) return json({ error: "Provide a valid link id." }, 400);
  try {
    const sql = getSql(env);
    const rows = await sql`DELETE FROM featured_links WHERE id = ${id} RETURNING id`;
    return rows.length ? json({ deleted: true }) : json({ error: "Link not found" }, 404);
  } catch { return json({ error: "Could not delete link." }, 503); }
}
