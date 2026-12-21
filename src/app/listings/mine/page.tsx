import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { getPageViewer, withoutContact } from "@/lib/auth";
import { listListingsForCreator, listOpenPhotoRequests } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function MyListingsPage() {
  const viewer = await getPageViewer();
  const owner = viewer.owner;
  const [listings, alerts] = await Promise.all([
    viewer.sub ? listListingsForCreator(viewer.sub) : Promise.resolve([]),
    viewer.sub || owner
      ? listOpenPhotoRequests(owner ? undefined : { creatorSub: viewer.sub })
      : Promise.resolve([]),
  ]);

  return (
    <div className="grid gap-6">
      <div className="page-intro">
        <p className="eyebrow">Homeowners</p>
        <h1 className="m-0 text-4xl">My Listings / Alerts</h1>
        <p className="m-0 text-[var(--muted)]">
          Open close-up photo requests show up here so a partner can get the detail they need before bidding.
        </p>
      </div>

      {alerts.length > 0 ? (
        <section className="card grid gap-3 border-[var(--copper)] p-5">
          <p className="eyebrow">Action needed</p>
          <h2 className="m-0 text-2xl">Action Needed: Close-Up Photos Requested</h2>
          {alerts.map((request) => (
            <Link
              key={request.id}
              href={`/listings/${request.listing_id}`}
              className="rounded-2xl border border-[var(--line)] bg-white p-4 no-underline"
            >
              <strong>{request.listing_title ?? "Listing"}</strong>
              <p className="mb-0 mt-1 text-sm">
                {request.business_name}: {request.items}
              </p>
            </Link>
          ))}
        </section>
      ) : (
        <div className="card p-5">
          <p className="m-0">No open close-up photo requests right now.</p>
        </div>
      )}

      <section className="grid gap-4">
        <h2 className="m-0 text-2xl">Your listings</h2>
        {listings.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={withoutContact(listing)} />
            ))}
          </div>
        ) : (
          <div className="card p-5">
            <p className="m-0">You have not listed a property from this browser yet.</p>
            <Link href="/listings/new" className="btn btn-primary mt-4 w-fit">
              List a property
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
