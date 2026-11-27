export async function onRequestGet({ env }) {
  return Response.json(
    { publishableKey: env.CLERK_PUBLISHABLE_KEY || null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
