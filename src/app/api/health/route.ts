import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Lightweight endpoint for uptime pings. It also runs a trivial query so a
 * hosted database that idles out stays awake together with the app.
 */
export async function GET() {
  let database = "ok";
  try {
    await db.$queryRaw`SELECT 1`;
  } catch {
    database = "unreachable";
  }
  return Response.json(
    { status: "ok", database, time: new Date().toISOString() },
    { status: database === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
