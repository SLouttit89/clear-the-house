import { requireOwner } from "@/lib/auth";
import { jsonOk } from "@/lib/http";
import { listPartners } from "@/lib/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireOwner(request);
  if (identity instanceof Response) return identity;
  const partners = await listPartners();
  return jsonOk({ partners });
}
