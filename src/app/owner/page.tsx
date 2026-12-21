import { AdminDashboard } from "@/components/AdminDashboard";
import { OwnerLoginForm } from "@/components/OwnerLoginForm";
import { OwnerSignOutButton } from "@/components/OwnerSignOutButton";
import { getPageViewer, withoutApplicant, withoutContact, withoutCreator } from "@/lib/auth";
import { commissionPipeline, listListings, listOpenPhotoRequests, listPartners, listReferrals } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function OwnerPage() {
  const viewer = await getPageViewer();
  if (!viewer.owner) return <OwnerLoginForm />;

  const [partners, listings, pipeline, referrals, photoRequests] = await Promise.all([
    listPartners(),
    listListings({ includeWithdrawn: true }),
    commissionPipeline(),
    listReferrals(),
    listOpenPhotoRequests(),
  ]);

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mt-0 mb-2 text-4xl">Owner dashboard</h1>
          <p className="m-0 text-[var(--muted)]">
            Founding partner applications, listing activity, and estimated platform fees. Homeowner contact appears after an offer is accepted.
          </p>
        </div>
        <OwnerSignOutButton />
      </div>
      <AdminDashboard
        partners={partners.map(withoutApplicant)}
        listings={listings.map((listing) =>
          listing.status === "accepted" ? withoutCreator(listing) : withoutContact(listing),
        )}
        pipeline={pipeline}
        referrals={referrals}
        photoRequests={photoRequests}
      />
    </div>
  );
}
