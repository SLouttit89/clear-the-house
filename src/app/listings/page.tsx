import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { ListingFilters } from "@/components/ListingFilters";
import { MarketplaceEmptyState } from "@/components/MarketplaceEmptyState";
import { withoutContact } from "@/lib/auth";
import { listListings } from "@/lib/queries";
import { isCategory } from "@/lib/validate";

export const dynamic = "force-dynamic";

function matchesQuery(listing: { title: string; description: string; city: string; items?: { name: string; details: string | null }[] }, query: string) {
  if (!query) return true;
  const haystack = [
    listing.title,
    listing.description,
    listing.city,
    ...(listing.items ?? []).flatMap((item) => [item.name, item.details ?? ""]),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; city?: string; category?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().toLowerCase().slice(0, 80);
  const city = (params.city ?? "").trim();
  const category = (params.category ?? "").trim();
  const listings = (await listListings()).map(withoutContact);
  const cities = [...new Set(listings.map((listing) => listing.city))].sort((a, b) => a.localeCompare(b));
  const filtered = listings.filter((listing) => {
    if (city && listing.city.toLowerCase() !== city.toLowerCase()) return false;
    if (category && isCategory(category) && !listing.categories.includes(category)) return false;
    return matchesQuery(listing, query);
  });

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="page-intro">
          <p className="eyebrow">Marketplace</p>
          <h1 className="m-0 text-4xl">Property listings</h1>
          <p className="m-0 text-[var(--muted)]">
            {listings.length > 0
              ? "Filter by city, category, or a named piece. Withdrawn listings stay off this browse feed."
              : "Michigan homes will appear here after a homeowner lists a property."}
          </p>
        </div>
        <Link href="/listings/new" className="btn btn-primary">
          List a property
        </Link>
      </div>
      {listings.length > 0 ? (
        <ListingFilters cities={cities} query={params.q ?? ""} city={city} category={isCategory(category) ? category : ""} />
      ) : null}
      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <MarketplaceEmptyState
          title="No homes are listed yet"
          body="Be the first Michigan homeowner to share a house, or join as a founding partner so you are ready when listings arrive."
        />
      ) : (
        <div className="card p-5">
          <p className="m-0">No listings match those filters. Try another city, category, or search word.</p>
        </div>
      )}
    </div>
  );
}
