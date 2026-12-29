"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatMoney } from "@/lib/commission";
import type { Listing, Partner, PartnerStatus, PhotoRequest, Referral } from "@/lib/types";

type Pipeline = {
  acceptedDeals: number;
  acceptedFeesCents: number;
  activeListingsWithOffers: number;
  potentialFeesCents: number;
  pipelineCents: number;
};

function statusLabel(status: PartnerStatus): string {
  if (status === "approved") return "Approved";
  if (status === "rejected") return "Rejected";
  if (status === "contacted") return "Contacted";
  return "Pending";
}

export function AdminDashboard({
  partners,
  listings,
  pipeline,
  referrals,
  photoRequests,
}: {
  partners: Partner[];
  listings: Listing[];
  pipeline: Pipeline;
  referrals: Referral[];
  photoRequests: PhotoRequest[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function setFounding(id: string, foundingPartner: boolean) {
    setBusyId(id);
    setError("");
    const response = await fetch(`/api/admin/partners/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ foundingPartner }),
    });
    setBusyId(null);
    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      setError(payload.error ?? "Could not update the founding badge.");
      return;
    }
    router.refresh();
  }

  async function setStatus(id: string, status: PartnerStatus) {
    setBusyId(id);
    setError("");
    const response = await fetch(`/api/admin/partners/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusyId(null);
    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      setError(payload.error ?? "Could not update that application.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-6">
      <section className="grid gap-3 sm:grid-cols-3">
        <article className="card p-4">
          <p className="m-0 text-sm text-[var(--muted)]">Accepted deal fees</p>
          <p className="display m-0 text-3xl">{formatMoney(pipeline.acceptedFeesCents)}</p>
          <p className="mb-0 text-sm">{pipeline.acceptedDeals} accepted deal{pipeline.acceptedDeals === 1 ? "" : "s"}</p>
        </article>
        <article className="card p-4">
          <p className="m-0 text-sm text-[var(--muted)]">Best-offer potential</p>
          <p className="display m-0 text-3xl">{formatMoney(pipeline.potentialFeesCents)}</p>
          <p className="mb-0 text-sm">{pipeline.activeListingsWithOffers} active listings with offers</p>
        </article>
        <article className="card p-4">
          <p className="m-0 text-sm text-[var(--muted)]">Commission pipeline</p>
          <p className="display m-0 text-3xl">{formatMoney(pipeline.pipelineCents)}</p>
          <p className="mb-0 text-sm">Accepted fees plus the strongest open offer on each active listing</p>
        </article>
      </section>

      {photoRequests.length > 0 ? (
        <section className="card grid gap-3 border-[var(--copper)] p-5">
          <p className="eyebrow">Action needed</p>
          <h2 className="m-0 text-2xl">Action Needed: Close-Up Photos Requested</h2>
          {photoRequests.map((request) => (
            <Link
              key={request.id}
              href={`/listings/${request.listing_id}`}
              className="rounded-2xl border border-[var(--line)] bg-white p-4 no-underline"
            >
              <strong>{request.listing_title ?? "Listing"}</strong>
              <p className="mb-0 mt-1 text-sm">
                {request.business_name}: {request.items}
              </p>
            </Link>
          ))}
        </section>
      ) : null}

      <section className="card p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="m-0 text-2xl">Founding partner applications</h2>
            <p className="mb-0 text-sm text-[var(--muted)]">
              Approve a business before it can submit offers. Reject or revoke to close offering.
            </p>
          </div>
          {/* File download, not an app page. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="btn btn-secondary" href="/api/admin/partners/export">
            Export CSV
          </a>
        </div>
        {error ? <p className="text-sm font-semibold text-[var(--fee)]">{error}</p> : null}
        <div className="grid gap-3">
          {partners.length === 0 ? (
            <p className="mb-0 text-sm text-[var(--muted)]">No founding partner applications yet.</p>
          ) : null}
          {partners.map((partner) => (
            <article key={partner.id} className="rounded-2xl border border-[var(--line)] bg-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="m-0 text-lg">{partner.business_name}</h3>
                {partner.is_sample ? <span className="sample-pill">Sample data</span> : null}
                {partner.founding_partner ? <span className="founding-pill">Founding Partner</span> : null}
                <span className="rounded-full bg-[var(--paper-2)] px-2 py-0.5 text-xs font-bold uppercase">
                  {statusLabel(partner.status)}
                </span>
              </div>
              <p className="mb-1 text-sm">
                {partner.contact_name} · {partner.specialty} · {partner.service_areas}
              </p>
              <p className="mt-0 text-sm text-[var(--muted)]">
                {partner.phone} · {partner.email}
                {partner.website ? ` · ${partner.website}` : ""}
              </p>
              {partner.notes ? <p className="text-sm">{partner.notes}</p> : null}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={busyId === partner.id}
                  onClick={() => setFounding(partner.id, !partner.founding_partner)}
                >
                  {partner.founding_partner ? "Remove founding badge" : "Grant founding badge"}
                </button>
                {partner.status !== "approved" ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busyId === partner.id}
                    onClick={() => setStatus(partner.id, "approved")}
                  >
                    Approve
                  </button>
                ) : null}
                {partner.status === "approved" ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={busyId === partner.id}
                    onClick={() => setStatus(partner.id, "rejected")}
                  >
                    Revoke
                  </button>
                ) : partner.status !== "rejected" ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={busyId === partner.id}
                    onClick={() => setStatus(partner.id, "rejected")}
                  >
                    Reject
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mt-0 text-2xl">Property listings</h2>
        <div className="grid gap-3">
          {listings.length === 0 ? (
            <p className="mb-0 text-sm text-[var(--muted)]">No property listings yet.</p>
          ) : null}
          {listings.map((listing) => (
            <Link key={listing.id} href={`/listings/${listing.id}`} className="rounded-2xl border border-[var(--line)] bg-white p-4 no-underline">
              <div className="flex flex-wrap items-center gap-2">
                <strong>{listing.title}</strong>
                {listing.is_sample ? <span className="sample-pill">Sample listing</span> : null}
                <span className="rounded-full bg-[var(--paper-2)] px-2 py-0.5 text-xs font-bold uppercase">{listing.status}</span>
              </div>
              <p className="mb-0 mt-1 text-sm text-[var(--muted)]">
                {listing.city} {listing.zip} · {listing.offer_count ?? 0} offers
              </p>
              {listing.status === "accepted" ? (
                <p className="mb-0 mt-2 text-sm">
                  {listing.contact_name}
                  {listing.contact_email ? ` · ${listing.contact_email}` : ""}
                  {listing.contact_phone ? ` · ${listing.contact_phone}` : ""}
                </p>
              ) : null}
              {listing.status === "accepted" && !listing.cleanout_offer_id ? (
                <p className="mb-0 mt-2 text-sm font-semibold text-[var(--forest)]">
                  Open listing to pair a cleanout crew
                </p>
              ) : null}
            </Link>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mt-0 text-2xl">Refer a home</h2>
        {referrals.length === 0 ? (
          <p className="mb-0 text-sm text-[var(--muted)]">No realtor, probate, or senior-living referrals yet.</p>
        ) : (
          <div className="grid gap-3">
            {referrals.map((referral) => (
              <article key={referral.id} className="rounded-2xl border border-[var(--line)] bg-white p-4">
                <strong>{referral.city}</strong>
                <p className="mb-1 text-sm">
                  {referral.referrer_name} · {referral.role} · {referral.firm}
                </p>
                <p className="mt-0 text-sm text-[var(--muted)]">
                  {referral.email} · {referral.phone} · {referral.timeline}
                </p>
                {referral.notes ? <p className="mb-0 text-sm">{referral.notes}</p> : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
