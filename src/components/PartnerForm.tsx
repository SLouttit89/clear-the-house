"use client";

import { FormEvent, useState } from "react";
import { PARTNER_CAPABILITIES, SPECIALTIES } from "@/lib/types";

export function PartnerForm() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/partners", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        businessName: form.get("businessName"),
        contactName: form.get("contactName"),
        specialty: form.get("specialty"),
        specialties: form.getAll("specialties"),
        serviceAreas: form.get("serviceAreas"),
        phone: form.get("phone"),
        email: form.get("email"),
        website: form.get("website"),
        notes: form.get("notes"),
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error ?? "Could not save the application.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="card p-6">
        <h2 className="mt-0">Application received</h2>
        <p>Thanks. Your founding partner application is saved as Pending and tied to this browser. Offers open after the owner approves it.</p>
        <button className="btn btn-secondary" type="button" onClick={() => setDone(false)}>
          Submit another business
        </button>
      </div>
    );
  }

  return (
    <form className="card grid gap-4 p-5 sm:p-6" onSubmit={onSubmit}>
      <label className="field">
        <span>Business name</span>
        <input name="businessName" required maxLength={80} />
      </label>
      <label className="field">
        <span>Contact name</span>
        <input name="contactName" required maxLength={80} />
      </label>
      <label className="field">
        <span>Specialty</span>
        <select name="specialty" required defaultValue="">
          <option value="" disabled>
            Choose a specialty
          </option>
          {SPECIALTIES.map((specialty) => (
            <option key={specialty} value={specialty}>
              {specialty}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="field">
        <legend>Services to show on the profile</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {PARTNER_CAPABILITIES.map((capability) => (
            <label key={capability} className="choice">
              <input type="checkbox" name="specialties" value={capability} />
              <span>{capability}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field">
        <span>Michigan service areas / counties</span>
        <input name="serviceAreas" required maxLength={160} placeholder="Oakland, Genesee, Livingston" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span>Phone</span>
          <input name="phone" required maxLength={20} />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" required maxLength={120} />
        </label>
      </div>
      <label className="field">
        <span>Website (optional)</span>
        <input name="website" type="url" maxLength={200} placeholder="https://" />
      </label>
      <label className="field">
        <span>Notes</span>
        <textarea name="notes" maxLength={2000} placeholder="Crew size, typical sale format, or counties you cover." />
      </label>
      {error ? <p className="m-0 text-sm font-semibold text-[var(--fee)]">{error}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Apply as a founding partner"}
      </button>
    </form>
  );
}
