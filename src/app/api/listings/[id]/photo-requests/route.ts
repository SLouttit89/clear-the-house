import { requireViewer } from "@/lib/auth";
import { jsonError, jsonOk, readJson } from "@/lib/http";
import { resolveOfferPartner } from "@/lib/offers";
import { notifyNewPhotoRequest } from "@/lib/mail";
import { createPhotoRequest, getListing } from "@/lib/queries";
import { cleanMultiline, cleanText, isUuid } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Listing not found.", 404);
  const listing = await getListing(id);
  if (!listing) return jsonError("Listing not found.", 404);
  if (listing.status !== "active") return jsonError("Close-up photos can be requested only on an active listing.", 409);

  const body = await readJson(request);
  if (!body) return jsonError("Send the photo request as JSON.");
  const items = cleanMultiline(body.items, 500);
  const note = cleanMultiline(body.note, 500);
  const partnerId = cleanText(body.partnerId, 36);
  if (items.length < 4) return jsonError("Name the item, room, or detail that needs a closer photo.");

  const owner = viewer.owner;
  const partner = await resolveOfferPartner(viewer, isUuid(partnerId) ? partnerId : "");
  if (!partner.ok && !owner) return jsonError(partner.error, partner.status);

  try {
    const requestId = await createPhotoRequest({
      listingId: id,
      partnerId: partner.ok ? partner.partner.id : null,
      businessName: partner.ok ? partner.partner.business_name : "Owner test request",
      items,
      note: note || null,
    });
    await notifyNewPhotoRequest({
      id: requestId,
      listingId: id,
      listingTitle: listing.title,
      listingCity: listing.city,
      businessName: partner.ok ? partner.partner.business_name : "Owner test request",
      partnerEmail: partner.ok ? partner.partner.email : null,
      items,
      note: note || null,
    });
    return jsonOk({ id: requestId }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the photo request.";
    return jsonError(message, message.includes("not found") ? 404 : 409);
  }
}
