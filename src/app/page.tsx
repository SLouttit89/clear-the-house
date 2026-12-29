import Link from "next/link";
import { HouseArt } from "@/components/HouseArt";
import { IncentiveSections } from "@/components/IncentiveSections";
import { ListingCard } from "@/components/ListingCard";
import { MarketplaceEmptyState } from "@/components/MarketplaceEmptyState";
import { withoutContact } from "@/lib/auth";
import { listListings, marketplaceStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

const steps = [
  { n: "01", title: "List the house and the pieces", body: "Share the city, the rooms, and the specific items worth a closer look." },
  { n: "02", title: "Businesses compete", body: "Estate sale companies, auction houses, dealers, and cleanout crews answer in one place." },
  { n: "03", title: "Compare the offers", body: "See guaranteed buyouts, estimated sale payouts, and cleanout fees side by side." },
  { n: "04", title: "Choose and get paid", body: "Accept the path that fits. The partner does the work, and the house gets cleared." },
];

export default async function HomePage() {
  const [stats, listings] = await Promise.all([marketplaceStats(), listListings()]);
  const featured = listings
    .filter((listing) => listing.status === "active")
    .slice(0, 4)
    .map(withoutContact);
  const spotlight = featured.flatMap((listing) =>
    (listing.items ?? []).slice(0, 1).map((item) => ({ listing, item })),
  );
  const visibleStats = [
    { label: "Active listings", value: stats.activeListings },
    { label: "Competing offers", value: stats.offers },
    { label: "Partner applications", value: stats.partners },
    { label: "Accepted deals", value: stats.acceptedListings },
  ].filter((stat) => stat.value > 0);
  const heroListing = featured[0];

  return (
    <div className="grid gap-10">
      <section className="hero">
        <div>
          <p className="hero-kicker">Michigan estate cleanout marketplace</p>
          <h1 className="mt-0 mb-4 text-4xl leading-[0.95] sm:text-6xl">Empty the house. Not your wallet.</h1>
          <p className="max-w-xl text-lg">
            Clear the House connects homeowners, families, realtors, and landlords with local estate sale companies,
            auction houses, antique dealers, and junk removal crews who compete with offers in one place.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/listings/new" className="btn btn-primary">
              List a property
            </Link>
            <Link href="/partners" className="btn btn-secondary">
              Become a founding partner
            </Link>
            <Link href="/refer" className="btn btn-secondary">
              Refer a home
            </Link>
          </div>
        </div>
        <aside className="hero-panel grid gap-4">
          <HouseArt
            city={heroListing?.city}
            label={heroListing ? "Pieces worth naming" : "Ready for the first Michigan listing"}
          />
          {visibleStats.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {visibleStats.map((stat) => (
                <Stat key={stat.label} label={stat.label} value={stat.value} />
              ))}
            </div>
          ) : (
            <p className="m-0 text-sm leading-relaxed text-[rgba(247,240,228,0.86)]">
              Michigan homeowners can list a house, and local businesses can apply as founding partners.
            </p>
          )}
        </aside>
      </section>

      <IncentiveSections />

      {spotlight.length > 0 ? (
        <section>
          <div className="page-intro mb-4">
            <p className="eyebrow">Items of interest</p>
            <h2 className="m-0 text-3xl">The pieces buyers ask about first</h2>
          </div>
          <div className="grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {spotlight.map(({ listing, item }) => (
              <Link key={item.id} href={`/listings/${listing.id}`} className="card spotlight-card grid gap-2 p-4 no-underline">
                <span className="kind-pill w-fit">{item.kind}</span>
                <strong className="display text-xl leading-snug">{item.name}</strong>
                <span className="text-sm text-[var(--muted)]">{listing.city} · {listing.title}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <div className="page-intro mb-4">
          <p className="eyebrow">How it works</p>
          <h2 className="m-0 text-3xl">Four steps from a full house to a clear one</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <article key={step.n} className="card step-card p-4">
              <span className="display text-2xl text-[var(--copper)]">{step.n}</span>
              <h3 className="mb-2 mt-3 text-xl">{step.title}</h3>
              <p className="m-0 text-sm leading-relaxed text-[var(--muted)]">{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div className="page-intro">
            <p className="eyebrow">Open houses</p>
            <h2 className="m-0 text-3xl">Michigan listings</h2>
          </div>
          {featured.length > 0 ? (
            <Link href="/listings" className="font-semibold text-[var(--forest)]">
              See all
            </Link>
          ) : null}
        </div>
        {featured.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {featured.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <MarketplaceEmptyState />
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-tile">
      <p className="display m-0 text-3xl">{value}</p>
      <p className="mb-0 text-sm text-[rgba(247,240,228,0.78)]">{label}</p>
    </div>
  );
}
