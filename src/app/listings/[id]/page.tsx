import Link from "next/link";
import { notFound } from "next/navigation";
import { HouseArt } from "@/components/HouseArt";
import { OfferComparison } from "@/components/OfferComparison";
import { PhotoRequestBanner, PhotoRequestForm } from "@/components/PhotoRequestPanel";
import { WithdrawListingButton } from "@/components/WithdrawListingButton";
import { canAcceptListing, canManageListing, getPageViewer, withoutContact } from "@/lib/auth";
import { offerAccessFor } from "@/lib/offers";
import { getListing, listApprovedPartnerProfiles, listOffersForListing, listPhotoRequests, listPhotos } from "@/lib/queries";
import { isUuid } from "@/lib/validate";

export const dynamic = "force-dynamic";

export default async function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const listing = await getListing(id);
  if (!listing) notFound();
  const [offers, photos, closeups, photoRequests, viewer] = await Promise.all([
    listOffersForListing(id),
    listPhotos(id, "listing"),
    listPhotos(id, "closeup"),
    listPhotoRequests(id),
    getPageViewer(),
  ]);
  const items = listing.items ?? [];
  const owner = viewer.owner;
  const showContact = owner && listing.status === "accepted";
  const canAccept = canAcceptListing(viewer, listing);
  const canManage = canManageListing(viewer, listing);
  const canFulfillPhotos = canAcceptListing(viewer, listing);
  const access = await offerAccessFor(viewer);
  const canRequestPhotos = listing.status === "active" && (owner || access.state === "ready");
  const requestPartners = owner ? await listApprovedPartnerProfiles() : [];
  const acceptedOffer = offers.find((offer) => offer.id === listing.accepted_offer_id || offer.status === "accepted");

  return (
    <div className="grid gap-6">
      <div>
        <Link href="/listings" className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--forest)]">
          ← All listings
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {listing.is_sample ? <span className="sample-pill">Sample listing</span> : null}
          <span className="rounded-full bg-[var(--paper-2)] px-2 py-0.5 text-xs font-bold uppercase">{listing.status}</span>
        </div>
        <h1 className="mt-3 mb-2 text-4xl">{listing.title}</h1>
        <p className="m-0 text-[var(--muted)]">
          {listing.city}, MI {listing.zip} · {listing.property_type} · {listing.property_size}
        </p>
        {listing.status === "withdrawn" ? (
          <p className="mt-3 mb-0">This listing was withdrawn and is closed to new offers.</p>
        ) : null}
        {canManage ? (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Link href={`/listings/${listing.id}/edit`} className="btn btn-secondary">
              Edit listing
            </Link>
            <WithdrawListingButton listingId={listing.id} />
          </div>
        ) : null}
        {canRequestPhotos ? (
          <div className="mt-4">
            <PhotoRequestForm listingId={listing.id} partners={requestPartners} />
          </div>
        ) : null}
      </div>

      <PhotoRequestBanner listingId={listing.id} requests={photoRequests} canFulfill={canFulfillPhotos} />

      {photos.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo) => (
            // Listing photos are served from the app database.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={photo.id}
              src={`/api/photos/${photo.id}`}
              alt=""
              className="h-40 w-full rounded-2xl object-cover"
            />
          ))}
        </div>
      ) : (
        <div className="listing-detail-art mx-auto w-full max-w-2xl overflow-hidden rounded-[1.35rem]">
          <HouseArt city={listing.city} label={listing.property_type} />
        </div>
      )}

      <section className="card grid gap-3 p-5">
        <p className="m-0 leading-relaxed">{listing.description}</p>
        <p className="m-0 text-sm">
          <strong>Categories:</strong> {listing.categories.join(", ")}
        </p>
        {listing.deadline ? (
          <p className="m-0 text-sm">
            <strong>Target deadline:</strong> {listing.deadline}
          </p>
        ) : null}
      </section>

      {showContact ? (
        <section className="card grid gap-2 p-5">
          <p className="eyebrow">Owner only</p>
          <h2 className="m-0 text-2xl">Homeowner contact</h2>
          <p className="m-0 text-sm text-[var(--muted)]">
            Shown after an offer is accepted{acceptedOffer ? ` · ${acceptedOffer.business_name}` : ""}.
          </p>
          <p className="m-0"><strong>{listing.contact_name}</strong></p>
          <p className="m-0">
            <a href={`mailto:${encodeURIComponent(listing.contact_email)}`}>{listing.contact_email}</a>
          </p>
          {listing.contact_phone ? (
            <p className="m-0">
              <a href={`tel:${listing.contact_phone}`}>{listing.contact_phone}</a>
            </p>
          ) : null}
        </section>
      ) : null}

      {photoRequests.some((request) => request.status === "fulfilled") ? (
        <section className="card grid gap-2 p-5">
          <p className="eyebrow">Close-ups</p>
          <h2 className="m-0 text-2xl">Fulfilled photo requests</h2>
          {photoRequests
            .filter((request) => request.status === "fulfilled")
            .map((request) => (
              <p key={request.id} className="m-0 text-sm">
                <strong>{request.business_name}</strong> asked for {request.items}. Close-up photos are below.
                {request.fulfill_note ? ` Homeowner note: ${request.fulfill_note}` : ""}
              </p>
            ))}
        </section>
      ) : null}

      {closeups.length > 0 ? (
        <section className="grid gap-3">
          <div className="page-intro">
            <p className="eyebrow">Close-ups</p>
            <h2 className="m-0 text-3xl">Requested detail photos</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {closeups.map((photo) => (
              <figure key={photo.id} className="card m-0 overflow-hidden">
                {/* Close-up photos are served from the app database. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/photos/${photo.id}`} alt={photo.caption ?? "Close-up photo"} className="h-40 w-full object-cover" />
                {photo.caption ? <figcaption className="p-3 text-sm">{photo.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className="grid gap-3">
        <div className="page-intro">
          <p className="eyebrow">Specifics</p>
          <h2 className="m-0 text-3xl">Items of interest</h2>
          <p className="m-0 text-[var(--muted)]">
            Designer furniture, rare antiques, and other pieces a buyer or estate company should see before offering.
          </p>
        </div>
        {items.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <article key={item.id} className="card p-4">
                <span className="kind-pill">{item.kind}</span>
                <h3 className="mb-1 mt-3 text-xl">{item.name}</h3>
                {item.details ? <p className="m-0 text-sm leading-relaxed text-[var(--muted)]">{item.details}</p> : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="card p-5">
            <p className="m-0">No specific pieces were named on this listing. The categories and description still describe the contents.</p>
          </div>
        )}
      </section>

      <section className="grid gap-3">
        <div>
          <h2 className="mt-0 mb-1 text-3xl">Side-by-side offers</h2>
          <p className="m-0 text-[var(--muted)]">
            Green badges are money coming in. Amber badges are a cleanout fee the homeowner pays. A buyout or estate
            sale can be paired with a cleanout crew for the leftovers.
          </p>
        </div>
        <OfferComparison listing={withoutContact(listing)} offers={offers} canAccept={canAccept} />
      </section>
    </div>
  );
}
