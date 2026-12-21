"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function OwnerLoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/owner/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: form.get("password") }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error ?? "Could not sign in.");
      return;
    }
    router.push("/owner");
    router.refresh();
  }

  return (
    <form className="card mx-auto grid max-w-md gap-4 p-6" onSubmit={onSubmit}>
      <div>
        <p className="eyebrow">Owner</p>
        <h1 className="mt-1 mb-2 text-3xl">Owner sign-in</h1>
        <p className="m-0 text-sm text-[var(--muted)]">
          Sign in to review listings, founding partners, referrals, and homeowner contact after an offer is accepted.
        </p>
      </div>
      <label className="field">
        <span>Owner password</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {error ? <p className="m-0 text-sm font-semibold text-[var(--fee)]">{error}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
