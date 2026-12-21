import { canManageListing, isListingCreator, requireViewer } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { MAX_PHOTOS, readListingFields, readListingPhotos } from "@/lib/listing-input";
import { getListing, listPhotos, updateListing } from "@/lib/queries";
import { isUuid } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Listing not found.", 404);
  const listing = await getListing(id);
  if (!listing) return jsonError("Listing not found.", 404);
  if (!canManageListing(viewer, listing)) {
    return jsonError("Only the homeowner or the owner can edit an active listing.", 403);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return jsonError("Submit the listing edits as a form.");
  }

  const form = await request.formData();
  const creator = isListingCreator(viewer, listing);
  const parsed = readListingFields(form, { requireContact: creator });
  if (!parsed.ok) return jsonError(parsed.error);

  const existingPhotos = await listPhotos(id, "listing");
  const removePhotoIds = form
    .getAll("removePhotoIds")
    .map((value) => (typeof value === "string" ? value : ""))
    .filter((value) => isUuid(value) && existingPhotos.some((photo) => photo.id === value));
  const remainingCount = existingPhotos.length - removePhotoIds.length;
  const photos = await readListingPhotos(form, { maxCount: Math.max(0, MAX_PHOTOS - remainingCount) });
  if (!photos.ok) return jsonError(photos.error);

  try {
    await updateListing({
      id,
      title: parsed.fields.title,
      city: parsed.fields.city,
      zip: parsed.fields.zip,
      propertyType: parsed.fields.propertyType,
      propertySize: parsed.fields.propertySize,
      categories: parsed.fields.categories,
      deadline: parsed.fields.deadline,
      description: parsed.fields.description,
      contactName: creator ? parsed.fields.contactName : undefined,
      contactEmail: creator ? parsed.fields.contactEmail : undefined,
      contactPhone: creator ? parsed.fields.contactPhone : undefined,
      items: parsed.fields.items,
      removePhotoIds,
      photos: photos.photos,
    });
    return jsonOk({ id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the listing.";
    return jsonError(message, message.includes("not found") ? 404 : 409);
  }
}
