import { asBuffer } from "@/lib/db";
import { getPhoto } from "@/lib/queries";
import { isUuid } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!isUuid(id)) return new Response("Not found", { status: 404 });
  const photo = await getPhoto(id);
  if (!photo) return new Response("Not found", { status: 404 });
  const bytes = new Uint8Array(asBuffer(photo.bytes));
  return new Response(bytes, {
    headers: {
      "content-type": photo.mime_type,
      "content-length": String(bytes.byteLength),
      "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
      "x-content-type-options": "nosniff",
    },
  });
}
