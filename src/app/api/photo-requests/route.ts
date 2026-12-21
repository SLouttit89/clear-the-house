import { getViewer } from "@/lib/auth";
import { jsonOk } from "@/lib/http";
import { listOpenPhotoRequests } from "@/lib/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await getViewer(request);
  const requests =
    viewer.owner || viewer.sub
      ? await listOpenPhotoRequests(viewer.owner ? undefined : { creatorSub: viewer.sub })
      : [];
  return jsonOk({
    count: requests.length,
    requests: requests.map((request) => ({
      id: request.id,
      listing_id: request.listing_id,
      listing_title: request.listing_title ?? null,
      business_name: request.business_name,
      items: request.items,
      status: request.status,
      created_at: request.created_at,
    })),
  });
}
