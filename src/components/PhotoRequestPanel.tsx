"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import type { PhotoRequest } from "@/lib/types";

export function PhotoRequestForm({
  listingId,
  partners,
}: {
  listingId: string;
  partners: { id: string; business_name: string; is_sample: boolean }[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/listings/${listingId}/photo-requests`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        items: form.get("items"),
        note: form.get("note"),
        partnerId: form.get("partnerId"),
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error ?? "Could not send the photo request.");
      return;
    }
    setOpen(false);
    window.dispatchEvent(new Event("photo-requests-changed"));
    router.refresh();
  }

  if (!open) {
    return (
      <button type="button" className="btn btn-secondary" onClick={() => setOpen(true)}>
        Request Close-Up Photos
      </button>
    );
  }

  return (
    <form className="card grid gap-3 p-4" onSubmit={onSubmit}>
      <h3 className="m-0 text-xl">Request Close-Up Photos</h3>
      {partners.length > 0 ? (
        <label className="field">
          <span>Approved partner for this test request</span>
          <select name="partnerId" defaultValue={partners[0]?.id}>
            {partners.map((partner) => (
              <option key={partner.id} value={partner.id}>
                {partner.business_name}
                {partner.is_sample ? " · sample" : ""}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="field">
        <span>Items, rooms, or details</span>
        <textarea
          name="items"
          required
          minLength={4}
          maxLength={500}
          placeholder="Maker's mark on the dresser, inside the tool chest, basement shelves…"
        />
      </label>
      <label className="field">
        <span>Optional note</span>
        <input name="note" maxLength={500} placeholder="A straight-on shot is enough." />
      </label>
      {error ? <p className="m-0 text-sm font-semibold text-[var(--fee)]">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "Sending…" : "Send photo request"}
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function PhotoRequestBanner({
  listingId,
  requests,
  canFulfill,
}: {
  listingId: string;
  requests: PhotoRequest[];
  canFulfill: boolean;
}) {
  const open = requests.filter((request) => request.status === "open");
  if (open.length === 0) return null;

  return (
    <section className="card grid gap-4 border-[var(--copper)] p-5">
      <div>
        <p className="eyebrow">Action needed</p>
        <h2 className="mt-1 mb-2 text-2xl">Action Needed: Close-Up Photos Requested</h2>
        <p className="m-0 text-sm text-[var(--muted)]">
          A partner needs closer photos before bidding. Homeowner contact details stay private.
        </p>
      </div>
      {open.map((request) => (
        <article key={request.id} className="rounded-2xl border border-[var(--line)] bg-white p-4">
          <p className="m-0 font-semibold">{request.business_name}</p>
          <p className="mb-1 text-sm">{request.items}</p>
          {request.note ? <p className="mt-0 text-sm text-[var(--muted)]">{request.note}</p> : null}
          {canFulfill ? <FulfillPhotoRequest listingId={listingId} requestId={request.id} /> : null}
        </article>
      ))}
    </section>
  );
}

function FulfillPhotoRequest({ listingId, requestId }: { listingId: string; requestId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch(`/api/listings/${listingId}/photo-requests/${requestId}/fulfill`, {
      method: "POST",
      body: new FormData(event.currentTarget),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error ?? "Could not upload the close-up photos.");
      return;
    }
    window.dispatchEvent(new Event("photo-requests-changed"));
    router.refresh();
  }

  return (
    <form className="mt-3 grid gap-3" onSubmit={onSubmit}>
      <label className="field">
        <span>Close-up photos</span>
        <input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
      </label>
      <label className="field">
        <span>Caption</span>
        <input name="caption" maxLength={160} placeholder="Maker's mark on the dresser" />
      </label>
      <label className="field">
        <span>Optional note</span>
        <input name="note" maxLength={500} />
      </label>
      {error ? <p className="m-0 text-sm font-semibold text-[var(--fee)]">{error}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? "Uploading…" : "Upload close-ups and mark fulfilled"}
      </button>
    </form>
  );
}
