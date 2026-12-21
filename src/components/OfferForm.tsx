"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import type { OfferAccess } from "@/lib/offers";
import type { Listing } from "@/lib/types";

export function OfferForm({ listings, access }: { listings: Listing[]; access: OfferAccess }) {
  const router = useRouter();
  const [offerType, setOfferType] = useState("buyout");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const active = listings.filter((listing) => listing.status === "active");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const listingId = String(form.get("listingId") ?? "");
    const response = await fetch("/api/offers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        listingId,
        partnerId: form.get("partnerId"),
        offerType,
        amount: form.get("amount"),
        amountMin: form.get("amountMin"),
        amountMax: form.get("amountMax"),
        estateCommissionPct: form.get("estateCommissionPct"),
        timeline: form.get("timeline"),
        terms: form.get("terms"),
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error ?? "Could not submit the offer.");
      return;
    }
    router.push(`/listings/${listingId}`);
    router.refresh();
  }

  if (access.state === "none") {
    return (
      <div className="card grid gap-3 p-5">
        <h2 className="m-0 text-2xl">Apply before you offer</h2>
        <p className="m-0">
          Offers come from approved founding partners, tied to this browser after you apply. Apply first, and the owner can
          review the business before it can compete.
        </p>
        <Link href="/partners" className="btn btn-primary w-fit">
          Apply as a founding partner
        </Link>
      </div>
    );
  }

  if (access.state === "pending") {
    return (
      <div className="card grid gap-3 p-5">
        <h2 className="m-0 text-2xl">Application pending</h2>
        <p className="m-0">
          Your founding partner application is in. The owner still needs to approve it before this account can submit
          offers.
        </p>
      </div>
    );
  }

  if (access.state === "rejected") {
    return (
      <div className="card grid gap-3 p-5">
        <h2 className="m-0 text-2xl">Offering is closed for this account</h2>
        <p className="m-0">
          This partner application was rejected or revoked, so it cannot submit offers. You can apply again if the
          business details have changed.
        </p>
        <Link href="/partners" className="btn btn-secondary w-fit">
          Apply again
        </Link>
      </div>
    );
  }

  if (active.length === 0) {
    return (
      <div className="card p-5">
        <p className="m-0">There are no active listings waiting for offers right now.</p>
      </div>
    );
  }

  return (
    <form className="card grid gap-4 p-5 sm:p-6" onSubmit={onSubmit}>
      {access.ownerTesting ? (
        <label className="field">
          <span>Approved partner for this test offer</span>
          <select name="partnerId" required defaultValue={access.partnerId || access.partners[0]?.id}>
            {access.partners.map((partner) => (
              <option key={partner.id} value={partner.id}>
                {partner.business_name}
                {partner.is_sample ? " · sample" : ""}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <div className="rounded-2xl bg-[var(--paper-2)] p-4">
          <p className="m-0 text-sm text-[var(--muted)]">Offering as</p>
          <p className="m-0 text-lg font-semibold">{access.businessName}</p>
          <input type="hidden" name="partnerId" value={access.partnerId} />
        </div>
      )}
      <label className="field">
        <span>Active listing</span>
        <select name="listingId" required defaultValue={active[0]?.id}>
          {active.map((listing) => (
            <option key={listing.id} value={listing.id}>
              {listing.city}: {listing.title}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Offer type</span>
        <select value={offerType} onChange={(event) => setOfferType(event.target.value)}>
          <option value="buyout">Guaranteed Buyout</option>
          <option value="estate_sale">Estate Sale / Consignment</option>
          <option value="cleanout">Full Cleanout / Junk Removal</option>
        </select>
      </label>
      {offerType === "estate_sale" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="field">
            <span>Estimated net min</span>
            <input name="amountMin" inputMode="decimal" required placeholder="3500" />
          </label>
          <label className="field">
            <span>Estimated net max</span>
            <input name="amountMax" inputMode="decimal" required placeholder="5000" />
          </label>
          <label className="field">
            <span>Company commission %</span>
            <input name="estateCommissionPct" inputMode="decimal" placeholder="35" />
          </label>
        </div>
      ) : (
        <label className="field">
          <span>{offerType === "cleanout" ? "Cleanout fee the homeowner pays" : "Buyout amount paid to the homeowner"}</span>
          <input name="amount" inputMode="decimal" required placeholder={offerType === "cleanout" ? "850" : "2400"} />
        </label>
      )}
      <label className="field">
        <span>Timeline</span>
        <input name="timeline" required maxLength={120} placeholder="Pickup within 6 days" />
      </label>
      <label className="field">
        <span>Terms</span>
        <textarea name="terms" required minLength={8} maxLength={2000} />
      </label>
      {error ? <p className="m-0 text-sm font-semibold text-[var(--fee)]">{error}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={busy || (access.ownerTesting && access.partners.length === 0)}>
        {busy ? "Submitting…" : "Submit competing offer"}
      </button>
    </form>
  );
}
