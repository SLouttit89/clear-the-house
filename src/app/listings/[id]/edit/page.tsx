import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingForm } from "@/components/ListingForm";
import { canManageListing, getPageViewer, isListingCreator } from "@/lib/auth";
import { getListing, listPhotos } from "@/lib/queries";
import { isUuid } from "@/lib/validate";

export const dynamic = "force-dynamic";

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const listing = await getListing(id);
  if (!listing) notFound();
  const viewer = await getPageViewer();
  if (!canManageListing(viewer, listing)) {
    return (
      <div className="card mx-auto max-w-xl p-6">
        <h1 className="mt-0 text-3xl">Edit listing</h1>
        <p>Only the homeowner who created this active listing, or the owner, can edit it.</p>
        <Link href={`/listings/${id}`} className="btn btn-secondary">
          Back to listing
        </Link>
      </div>
    );
  }

  const photos = await listPhotos(id, "listing");
  const creator = isListingCreator(viewer, listing);

  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <div className="page-intro">
        <p className="eyebrow">Homeowners</p>
        <h1 className="m-0 text-4xl">Edit listing</h1>
        <p className="m-0 text-[var(--muted)]">
          Update the house details, named pieces, categories, and photos while the listing is still active.
        </p>
      </div>
      <ListingForm
        listingId={listing.id}
        showContact={creator}
        existingPhotos={photos.map((photo) => ({ id: photo.id }))}
        initial={{
          title: listing.title,
          city: listing.city,
          zip: listing.zip,
          propertyType: listing.property_type,
          propertySize: listing.property_size,
          categories: listing.categories,
          deadline: listing.deadline ?? "",
          description: listing.description,
          contactName: creator ? listing.contact_name : "",
          contactEmail: creator ? listing.contact_email : "",
          contactPhone: creator ? listing.contact_phone ?? "" : "",
          items: (listing.items ?? []).map((item) => ({
            name: item.name,
            kind: item.kind,
            details: item.details ?? "",
          })),
        }}
      />
    </div>
  );
}
