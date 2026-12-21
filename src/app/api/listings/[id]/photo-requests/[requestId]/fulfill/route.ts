import { canAcceptListing, requireViewer } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { MAX_PHOTO_BYTES } from "@/lib/listing-input";
import { fulfillPhotoRequest, getListing, getPhotoRequest } from "@/lib/queries";
import { cleanMultiline, isUuid, sniffImageMime } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string; requestId: string }> },
) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;

  const { id, requestId } = await context.params;
  if (!isUuid(id) || !isUuid(requestId)) return jsonError("Photo request not found.", 404);
  const listing = await getListing(id);
  if (!listing) return jsonError("Listing not found.", 404);
  if (!canAcceptListing(identity, listing)) {
    return jsonError("Only the homeowner or the owner can fulfill a photo request.", 403);
  }
  const photoRequest = await getPhotoRequest(requestId);
  if (!photoRequest || photoRequest.listing_id !== id) return jsonError("Photo request not found.", 404);

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return jsonError("Upload the close-up photos as a form.");
  }
  const form = await request.formData();
  const note = cleanMultiline(form.get("note"), 500);
  const caption = cleanMultiline(form.get("caption"), 160);
  const files = form.getAll("photos").filter((value): value is File => value instanceof File && value.size > 0);
  if (files.length === 0) return jsonError("Upload at least one close-up photo.");
  if (files.length > 6) return jsonError("Upload up to 6 close-up photos.");

  const photos: { mime: string; bytes: Buffer; caption: string | null }[] = [];
  for (const file of files) {
    if (file.size > MAX_PHOTO_BYTES) return jsonError("Each photo must be under 1.2 MB.");
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = sniffImageMime(bytes);
    if (!mime) return jsonError("Photos must be JPEG, PNG, or WebP images.");
    photos.push({ mime, bytes, caption: caption || null });
  }

  try {
    await fulfillPhotoRequest({
      requestId,
      listingId: id,
      note: note || null,
      photos,
    });
    return jsonOk({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the close-up photos.";
    return jsonError(message, message.includes("not found") ? 404 : 409);
  }
}
