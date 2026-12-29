import Link from "next/link";
import { HouseArt } from "@/components/HouseArt";
import type { Listing } from "@/lib/types";

export function ListingCard({ listing }: { listing: Listing }) {
  const highlights = (listing.items ?? []).slice(0, 3);
  return (
    <Link href={`/listings/${listing.id}`} className="card block overflow-hidden no-underline">
      <HouseArt city={listing.city} label={listing.property_type} />
      <div className="grid gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {listing.is_sample ? <span className="sample-pill">Sample listing</span> : null}
          <span className="rounded-full bg-[var(--paper-2)] px-2 py-0.5 text-xs font-bold uppercase tracking-wide">
            {listing.status}
          </span>
        </div>
        <h3 className="m-0 text-xl leading-snug">{listing.title}</h3>
        <p className="m-0 text-sm text-[var(--muted)]">
          {listing.city} {listing.zip} · {listing.property_size}
        </p>
        {highlights.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {highlights.map((item) => (
              <span key={item.id} className="kind-pill">
                {item.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="m-0 text-sm">{listing.categories.join(" · ")}</p>
        )}
        {(listing.offer_count ?? 0) > 0 ? (
          <p className="m-0 text-sm font-semibold text-[var(--forest)]">
            {listing.offer_count} competing offer{listing.offer_count === 1 ? "" : "s"}
          </p>
        ) : (
          <p className="m-0 text-sm font-semibold text-[var(--forest)]">Waiting for offers</p>
        )}
      </div>
    </Link>
  );
}
