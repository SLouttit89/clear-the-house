import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await sql("select 1 as ok");
    return new Response("OK", {
      status: 200,
      headers: { "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" },
    });
  } catch {
    return new Response("Unavailable", {
      status: 503,
      headers: { "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" },
    });
  }
}
