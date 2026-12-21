"use client";

import { FormEvent, useState } from "react";
import { REFERRAL_ROLES } from "@/lib/types";

export function ReferralForm() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/referrals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        referrerName: form.get("referrerName"),
        firm: form.get("firm"),
        role: form.get("role"),
        email: form.get("email"),
        phone: form.get("phone"),
        city: form.get("city"),
        timeline: form.get("timeline"),
        notes: form.get("notes"),
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error ?? "Could not save the referral.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="card p-6">
        <h2 className="mt-0">Referral received</h2>
        <p>Thanks. The owner has the property city, timeline, and your contact details for follow-up.</p>
        <button className="btn btn-secondary" type="button" onClick={() => setDone(false)}>
          Refer another home
        </button>
      </div>
    );
  }

  return (
    <form className="card grid gap-4 p-5 sm:p-6" onSubmit={onSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span>Your name</span>
          <input name="referrerName" required maxLength={80} />
        </label>
        <label className="field">
          <span>Firm</span>
          <input name="firm" required maxLength={80} />
        </label>
      </div>
      <label className="field">
        <span>Role</span>
        <select name="role" required defaultValue="">
          <option value="" disabled>
            Choose a role
          </option>
          {REFERRAL_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" required maxLength={120} />
        </label>
        <label className="field">
          <span>Phone</span>
          <input name="phone" required maxLength={20} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span>Property city</span>
          <input name="city" required maxLength={60} placeholder="Fenton" />
        </label>
        <label className="field">
          <span>Timeline</span>
          <input name="timeline" required maxLength={120} placeholder="Need the house cleared in 3 weeks" />
        </label>
      </div>
      <label className="field">
        <span>Notes</span>
        <textarea name="notes" maxLength={2000} placeholder="Estate, listing prep, or a move to senior living." />
      </label>
      {error ? <p className="m-0 text-sm font-semibold text-[var(--fee)]">{error}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Refer a home"}
      </button>
    </form>
  );
}
