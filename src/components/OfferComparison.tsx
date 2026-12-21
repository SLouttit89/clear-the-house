"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { formatMoney, offerBadge, offerTypeHint, offerTypeLabel, platformFeeCents } from "@/lib/commission";
import type { Listing, Offer } from "@/lib/types";

export function OfferComparison({
  listing,
  offers,
  canAccept,
}: {
  listing: Listing;
  offers: Offer[];
  canAccept: boolean;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pairChoice, setPairChoice] = useState<Record<string, string>>({});
  const cleanouts = useMemo(
    () => offers.filter((offer) => offer.offer_type === "cleanout" && offer.status === "pending"),
    [offers],
  );
  const primary = offers.find((offer) => offer.id === listing.accepted_offer_id);
  const canPairLater =
    canAccept &&
    listing.status === "accepted" &&
    !listing.cleanout_offer_id &&
    primary != null &&
    primary.offer_type !== "cleanout" &&
    cleanouts.length > 0;

  async function accept(offerId: string) {
    setBusyId(offerId);
    setError("");
    const cleanoutOfferId = pairChoice[offerId] || undefined;
    const response = await fetch(`/api/listings/${listing.id}/accept`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ offerId, cleanoutOfferId }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setBusyId(null);
    if (!response.ok) {
      setError(data.error ?? "Could not accept that offer.");
      return;
    }
    router.refresh();
  }

  async function pair(offerId: string) {
    setBusyId(offerId);
    setError("");
    const response = await fetch(`/api/listings/${listing.id}/pair-cleanout`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ offerId }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setBusyId(null);
    if (!response.ok) {
      setError(data.error ?? "Could not pair that cleanout crew.");
      return;
    }
    router.refresh();
  }

  if (offers.length === 0) {
    return (
      <div className="card p-5">
        <p className="m-0">No offers yet. Local partners can submit one from the offer portal.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {canPairLater ? (
        <div className="card p-5">
          <p className="eyebrow">Two-stage handoff</p>
          <h3 className="mt-1 mb-2 text-2xl">Pair with Cleanout Crew</h3>
          <p className="mt-0 text-sm text-[var(--muted)]">
            The sale or buyout is accepted. Pair a cleanout offer so the leftovers leave and the house ends broom-swept.
          </p>
        </div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        {offers.map((offer) => {
          const badge = offerBadge(offer);
          const accepted =
            offer.status === "accepted" ||
            listing.accepted_offer_id === offer.id ||
            listing.cleanout_offer_id === offer.id;
          const fee = offer.platform_fee_cents ?? platformFeeCents(offer);
          return (
            <article
              key={offer.id}
              className={`card p-5 ${accepted ? "ring-2 ring-[var(--forest)]" : ""}`}
            >
              <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                    {offerTypeLabel(offer.offer_type)}
                  </p>
                  <h3 className="mt-1 mb-0 text-xl">{offer.business_name}</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {offer.founding_partner ? <span className="founding-pill">Founding Partner</span> : null}
                    {(offer.specialties ?? []).slice(0, 3).map((specialty) => (
                      <span key={specialty} className="kind-pill">{specialty}</span>
                    ))}
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-extrabold ${badge.tone === "payout" ? "badge-payout" : "badge-fee"}`}>
                  {badge.label}
                </span>
              </div>
              <p className="mt-0 text-sm text-[var(--muted)]">{offerTypeHint(offer.offer_type)}</p>
              {offer.service_areas ? (
                <p className="text-sm text-[var(--muted)]">Serves {offer.service_areas}</p>
              ) : null}
              <p className="text-sm">
                <strong>Timeline:</strong> {offer.timeline}
              </p>
              <p className="text-sm leading-relaxed">{offer.terms}</p>
              {offer.is_sample ? <p className="sample-pill">Sample offer</p> : null}
              {listing.status === "active" && canAccept ? (
                <div className="mt-4 grid gap-2">
                  {offer.offer_type !== "cleanout" && cleanouts.length > 0 ? (
                    <label className="field">
                      <span>Pair with Cleanout Crew</span>
                      <select
                        value={pairChoice[offer.id] ?? ""}
                        onChange={(event) =>
                          setPairChoice((current) => ({ ...current, [offer.id]: event.target.value }))
                        }
                      >
                        <option value="">Sale or buyout only</option>
                        {cleanouts.map((cleanout) => (
                          <option key={cleanout.id} value={cleanout.id}>
                            {cleanout.business_name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-primary w-full"
                    disabled={busyId !== null}
                    onClick={() => accept(offer.id)}
                  >
                    {busyId === offer.id
                      ? "Accepting…"
                      : pairChoice[offer.id]
                        ? "Accept and pair cleanout"
                        : "Accept this offer"}
                  </button>
                </div>
              ) : canPairLater && offer.offer_type === "cleanout" && offer.status === "pending" ? (
                <button
                  type="button"
                  className="btn btn-primary mt-4 w-full"
                  disabled={busyId !== null}
                  onClick={() => pair(offer.id)}
                >
                  {busyId === offer.id ? "Pairing…" : "Pair with Cleanout Crew"}
                </button>
              ) : listing.status === "active" ? (
                <p className="mb-0 mt-4 text-sm text-[var(--muted)]">The homeowner chooses which offer to accept.</p>
              ) : listing.status === "withdrawn" ? (
                <p className="mb-0 mt-4 text-sm font-semibold">Listing withdrawn</p>
              ) : (
                <p className="mb-0 mt-4 text-sm font-semibold">
                  {accepted
                    ? fee === 0
                      ? "Accepted · founding partner commission waived"
                      : `Accepted · estimated platform fee ${formatMoney(fee)}`
                    : "Not selected"}
                </p>
              )}
            </article>
          );
        })}
      </div>
      {error ? <p className="m-0 text-sm font-semibold text-[var(--fee)]">{error}</p> : null}
    </div>
  );
}
