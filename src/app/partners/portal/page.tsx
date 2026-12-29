import { ListingCard } from "@/components/ListingCard";
import { OfferForm } from "@/components/OfferForm";
import { getPageViewer, withoutContact } from "@/lib/auth";
import { offerAccessFor } from "@/lib/offers";
import { listListings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PartnerPortalPage() {
  const viewer = await getPageViewer();
  const [listings, access] = await Promise.all([
    listListings().then((rows) => rows.map(withoutContact)),
    offerAccessFor(viewer),
  ]);
  const active = listings.filter((listing) => listing.status === "active");
  return (
    <div className="grid gap-8">
      <div className="page-intro">
        <p className="eyebrow">For partners</p>
        <h1 className="m-0 text-4xl">Business offer portal</h1>
        <p className="m-0 max-w-2xl text-[var(--muted)]">
          Approved partners can browse active listings and submit a buyout, estate sale, or cleanout offer under their
          business profile. Founding partners get first dibs for 48 hours on new listings in their counties.
        </p>
      </div>
      <OfferForm listings={listings} access={access} />
      <section className="grid gap-4">
        <h2 className="m-0 text-2xl">Active listings</h2>
        {active.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {active.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="card p-5">
            <p className="m-0">No active listings are waiting for offers yet. Check back after a Michigan homeowner lists a property.</p>
          </div>
        )}
      </section>
    </div>
  );
}
