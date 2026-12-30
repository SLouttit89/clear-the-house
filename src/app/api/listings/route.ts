import { getViewer, requireViewer, withoutContact, withoutCreator } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { MAX_PHOTOS, readListingFields, readListingPhotos } from "@/lib/listing-input";
import { notifyNewListing } from "@/lib/mail";
import { createListing, listListings } from "@/lib/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await getViewer(request);
  const owner = viewer.owner;
  const listings = await listListings({ includeWithdrawn: owner });
  return jsonOk({
    listings: listings.map((listing) =>
      owner && listing.status === "accepted" ? withoutCreator(listing) : withoutContact(listing),
    ),
  });
}

export async function POST(request: Request) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return jsonError("Submit the listing as a form with optional photos.");
  }

  const form = await request.formData();
  const parsed = readListingFields(form, { requireContact: true });
  if (!parsed.ok) return jsonError(parsed.error);
  const photos = await readListingPhotos(form, { maxCount: MAX_PHOTOS });
  if (!photos.ok) return jsonError(photos.error);

  const id = await createListing({
    ...parsed.fields,
    creatorSub: viewer.sub,
    photos: photos.photos,
  });

  await notifyNewListing({
    id,
    ...parsed.fields,
    photoCount: photos.photos.length,
  });

  return jsonOk({ id }, 201);
}
