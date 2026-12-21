import { canManageListing, requireViewer } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { getListing, withdrawListing } from "@/lib/queries";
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
  if (!canManageListing(identity, listing)) {
    return jsonError("Only the homeowner or the owner can withdraw an active listing.", 403);
  }

  try {
    await withdrawListing(id);
    return jsonOk({ id, status: "withdrawn" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not withdraw the listing.";
    return jsonError(message, message.includes("not found") ? 404 : 409);
  }
}
