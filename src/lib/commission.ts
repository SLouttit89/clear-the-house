import type { Offer, OfferType } from "./types";

export const BUYOUT_FEE_RATE = 0.05;
export const CLEANOUT_FEE_RATE = 0.1;
export const ESTATE_PLATFORM_SHARE = 0.1;
export const DEFAULT_ESTATE_COMMISSION_PCT = 35;

export function dollarsToCents(value: number): number {
  return Math.round(value * 100);
}

export function centsToDollars(cents: number): number {
  return cents / 100;
}

export function formatMoney(cents: number): string {
  const hasCents = cents % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(centsToDollars(cents));
}

export function formatMoneyRange(minCents: number, maxCents: number): string {
  if (minCents === maxCents) return formatMoney(minCents);
  return `${formatMoney(minCents)}–${formatMoney(maxCents)}`;
}

function estateCommissionPct(offer: Pick<Offer, "estate_commission_pct">): number {
  const raw = offer.estate_commission_pct;
  const parsed = typeof raw === "string" ? Number(raw) : raw;
  if (parsed == null || Number.isNaN(parsed) || parsed <= 0 || parsed >= 100) {
    return DEFAULT_ESTATE_COMMISSION_PCT;
  }
  return parsed;
}

export function estimatedNetMidCents(offer: Offer): number {
  if (offer.offer_type === "estate_sale") {
    const min = offer.amount_min_cents ?? 0;
    const max = offer.amount_max_cents ?? min;
    return Math.round((min + max) / 2);
  }
  return offer.amount_cents ?? 0;
}

/** Platform fee: 5% of buyout, 10% of cleanout, 10% of the estate company's commission. */
export function platformFeeCents(offer: Offer): number {
  if (offer.offer_type === "buyout") {
    return Math.round((offer.amount_cents ?? 0) * BUYOUT_FEE_RATE);
  }
  if (offer.offer_type === "cleanout") {
    return Math.round((offer.amount_cents ?? 0) * CLEANOUT_FEE_RATE);
  }
  const netMid = estimatedNetMidCents(offer);
  const pct = estateCommissionPct(offer) / 100;
  const estateCommission = pct >= 1 ? 0 : (netMid / (1 - pct)) * pct;
  return Math.round(estateCommission * ESTATE_PLATFORM_SHARE);
}

export function offerBadge(offer: Offer): { label: string; tone: "payout" | "fee" } {
  if (offer.offer_type === "buyout") {
    return { label: `+${formatMoney(offer.amount_cents ?? 0)}`, tone: "payout" };
  }
  if (offer.offer_type === "estate_sale") {
    const min = offer.amount_min_cents ?? 0;
    const max = offer.amount_max_cents ?? min;
    return { label: `+${formatMoneyRange(min, max)}`, tone: "payout" };
  }
  return { label: `-${formatMoney(offer.amount_cents ?? 0)}`, tone: "fee" };
}

export function offerTypeLabel(type: OfferType): string {
  if (type === "buyout") return "Guaranteed Buyout";
  if (type === "estate_sale") return "Estate Sale / Consignment";
  return "Full Cleanout / Junk Removal";
}

export function offerTypeHint(type: OfferType): string {
  if (type === "buyout") return "Partner pays the homeowner and removes the agreed items.";
  if (type === "estate_sale") return "Partner runs the sale and cleanout. Amount is the estimated net payout.";
  return "Homeowner pays for a fast, complete cleanout.";
}
