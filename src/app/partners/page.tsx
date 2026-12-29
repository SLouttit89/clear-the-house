import { IncentiveSections } from "@/components/IncentiveSections";
import { PartnerForm } from "@/components/PartnerForm";
import { listPublicPartners } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PartnersPage() {
  const partners = await listPublicPartners();
  return (
    <div className="grid gap-8">
      <div className="page-intro">
        <p className="eyebrow">Local businesses</p>
        <h1 className="m-0 text-4xl">Founding Partners</h1>
        <p className="m-0 max-w-3xl text-[var(--muted)]">
          Estate sale companies, auction houses, antique dealers, cleanout crews, and movers can apply to compete
          for Michigan listings. Applications stay pending until the owner approves them.
        </p>
      </div>
      <IncentiveSections />
      <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
        <PartnerForm />
        <aside className="grid gap-3 self-start">
          <h2 className="m-0 text-2xl">Partner profiles</h2>
          {partners.length > 0 ? (
            partners.map((partner) => (
              <article key={partner.id} className="card p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="m-0 text-lg">{partner.business_name}</h3>
                  {partner.founding_partner ? <span className="founding-pill">Founding Partner</span> : null}
                  {partner.is_sample ? <span className="sample-pill">Sample data</span> : null}
                </div>
                <p className="mb-1 text-sm">{partner.specialties.join(" · ")}</p>
                <p className="m-0 text-sm text-[var(--muted)]">Michigan counties: {partner.service_areas}</p>
              </article>
            ))
          ) : (
            <article className="card p-4">
              <h3 className="mt-0 text-lg">Founding partner spots are open</h3>
              <p className="mb-0 text-sm leading-relaxed text-[var(--muted)]">
                Approved local businesses will appear here. Apply with the form to be considered for the first Michigan
                listings.
              </p>
            </article>
          )}
        </aside>
      </div>
    </div>
  );
}
