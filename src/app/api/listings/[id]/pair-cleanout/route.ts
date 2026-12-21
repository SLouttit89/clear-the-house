import { canAcceptListing, requireViewer } from "@/lib/auth";
import { jsonError, jsonOk, readJson } from "@/lib/http";
import { getListing, pairCleanoutOffer } from "@/lib/queries";
import { isUuid } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Listing not found.", 404);
  const listing = await getListing(id);
  if (!listing) return jsonError("Listing not found.", 404);
  if (!canAcceptListing(identity, listing)) {
    return jsonError("Only the homeowner or the owner can pair a cleanout crew.", 403);
  }

  const body = await readJson(request);
  const offerId = typeof body?.offerId === "string" ? body.offerId : "";
  if (!isUuid(offerId)) return jsonError("Choose a cleanout offer to pair.");

  try {
    const offer = await pairCleanoutOffer(id, offerId);
    return jsonOk({ offer });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not pair that cleanout.";
    const status = message.includes("not found") ? 404 : 409;
    return jsonError(message, status);
  }
}
