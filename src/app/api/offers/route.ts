import { requireViewer } from "@/lib/auth";
import { dollarsToCents } from "@/lib/commission";
import { jsonError, jsonOk, readJson } from "@/lib/http";
import { resolveOfferPartner } from "@/lib/offers";
import { isOwner } from "@/lib/auth";
import { partnerCoversListing } from "@/lib/michigan";
import { notifyNewOffer } from "@/lib/mail";
import { createOffer, getListing, listingInFirstDibs } from "@/lib/queries";
import { cleanMultiline, cleanText, isOfferType, isUuid, parseMoney } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;

  const body = await readJson(request);
  if (!body) return jsonError("Send the offer as JSON.");

  const listingId = cleanText(body.listingId, 36);
  const partnerId = cleanText(body.partnerId, 36);
  const offerType = cleanText(body.offerType, 20);
  const timeline = cleanText(body.timeline, 120);
  const terms = cleanMultiline(body.terms, 2000);
  const amount = parseMoney(body.amount);
  const amountMin = parseMoney(body.amountMin);
  const amountMax = parseMoney(body.amountMax);
  const commission = parseMoney(body.estateCommissionPct);

  if (!isUuid(listingId)) return jsonError("Choose a listing.");
  if (!isOfferType(offerType)) return jsonError("Choose an offer type.");
  if (timeline.length < 3) return jsonError("Add a timeline.");
  if (terms.length < 8) return jsonError("Add the offer terms.");

  const partner = await resolveOfferPartner(viewer, isUuid(partnerId) ? partnerId : "");
  if (!partner.ok) return jsonError(partner.error, partner.status);

  const listing = await getListing(listingId);
  if (!listing) return jsonError("Listing not found.", 404);
  if (!isOwner(viewer) && (await listingInFirstDibs(listing))) {
    if (!partner.partner.founding_partner || !partnerCoversListing(partner.partner.service_areas, listing.city)) {
      return jsonError("Founding partners have first dibs on this listing for the first 48 hours.", 403);
    }
  }

  let amountCents: number | null = null;
  let amountMinCents: number | null = null;
  let amountMaxCents: number | null = null;
  let estateCommissionPct: number | null = null;

  if (offerType === "estate_sale") {
    if (amountMin == null || amountMax == null || amountMin <= 0 || amountMax < amountMin) {
      return jsonError("Enter an estimated net payout range.");
    }
    if (amountMax > 1_000_000) return jsonError("That payout range is too large.");
    amountMinCents = dollarsToCents(amountMin);
    amountMaxCents = dollarsToCents(amountMax);
    estateCommissionPct = commission && commission > 0 && commission < 90 ? commission : 35;
  } else {
    if (amount == null || amount <= 0) return jsonError("Enter the offer amount.");
    if (amount > 1_000_000) return jsonError("That amount is too large.");
    amountCents = dollarsToCents(amount);
  }

  try {
    const id = await createOffer({
      listingId,
      partnerId: partner.partner.id,
      businessName: partner.partner.business_name,
      offerType: offerType as "buyout" | "estate_sale" | "cleanout",
      amountCents,
      amountMinCents,
      amountMaxCents,
      estateCommissionPct,
      timeline,
      terms,
    });
    await notifyNewOffer({
      id,
      listingId,
      listingTitle: listing.title,
      listingCity: listing.city,
      businessName: partner.partner.business_name,
      partnerEmail: partner.partner.email,
      partnerPhone: partner.partner.phone,
      offerType: offerType as "buyout" | "estate_sale" | "cleanout",
      amountCents,
      amountMinCents,
      amountMaxCents,
      estateCommissionPct,
      timeline,
      terms,
    });
    return jsonOk({ id }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the offer.";
    return jsonError(message, message.includes("not found") ? 404 : 409);
  }
}
