"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function WithdrawListingButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function withdraw() {
    if (!window.confirm("Withdraw this listing? It will close to new offers and leave the browse feed.")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/listings/${listingId}/withdraw`, { method: "POST" });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error ?? "Could not withdraw the listing.");
      return;
    }
    router.push("/listings");
    router.refresh();
  }

  return (
    <div className="grid gap-2">
      <button type="button" className="btn btn-secondary" disabled={busy} onClick={withdraw}>
        {busy ? "Withdrawing…" : "Withdraw listing"}
      </button>
      {error ? <p className="m-0 text-sm font-semibold text-[var(--fee)]">{error}</p> : null}
    </div>
  );
}
