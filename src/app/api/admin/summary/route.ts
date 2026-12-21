import { requireOwner, withoutApplicant, withoutContact, withoutCreator } from "@/lib/auth";
import { commissionPipeline, listListings, listOpenPhotoRequests, listPartners, listReferrals } from "@/lib/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireOwner(request);
  if (identity instanceof Response) return identity;
  const [listings, partners, pipeline, referrals, photoRequests] = await Promise.all([
    listListings({ includeWithdrawn: true }),
    listPartners(),
    commissionPipeline(),
    listReferrals(),
    listOpenPhotoRequests(),
  ]);
  return Response.json(
    {
      listings: listings.map((listing) =>
        listing.status === "accepted" ? withoutCreator(listing) : withoutContact(listing),
      ),
      partners: partners.map(withoutApplicant),
      pipeline,
      referrals,
      photoRequests,
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
