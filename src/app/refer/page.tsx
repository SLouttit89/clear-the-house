import { ReferralForm } from "@/components/ReferralForm";

export default function ReferPage() {
  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <div className="page-intro">
        <p className="eyebrow">Realtors, probate attorneys, and senior-living teams</p>
        <h1 className="m-0 text-4xl">Refer a home</h1>
        <p className="m-0 text-[var(--muted)]">
          Send a client property in about 30 seconds. The owner sees the referral on the dashboard and can follow up.
        </p>
      </div>
      <ReferralForm />
    </div>
  );
}
