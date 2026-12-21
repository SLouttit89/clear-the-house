import { isOwner, type Viewer } from "./auth";
import { getPartner, getPartnerApplication, listApprovedPartnerProfiles } from "./queries";
import type { Partner } from "./types";

export type OfferAccess =
  | {
      state: "ready";
      businessName: string;
      partnerId: string;
      ownerTesting: boolean;
      partners: Pick<Partner, "id" | "business_name" | "is_sample">[];
    }
  | { state: "pending" }
  | { state: "rejected" }
  | { state: "none" };

export async function offerAccessFor(viewer: Viewer): Promise<OfferAccess> {
  if (!viewer.verified || viewer.sub === "") {
    return { state: "none" };
  }

  const application = await getPartnerApplication(viewer.sub);
  const owner = isOwner(viewer);
  const approvedProfiles = owner ? await listApprovedPartnerProfiles() : [];

  if (application?.status === "approved") {
    return {
      state: "ready",
      businessName: application.business_name,
      partnerId: application.id,
      ownerTesting: owner,
      partners: approvedProfiles,
    };
  }

  if (owner) {
    return {
      state: "ready",
      businessName: "",
      partnerId: "",
      ownerTesting: true,
      partners: approvedProfiles,
    };
  }

  if (application?.status === "pending" || application?.status === "contacted") {
    return { state: "pending" };
  }
  if (application?.status === "rejected") {
    return { state: "rejected" };
  }
  return { state: "none" };
}

export async function resolveOfferPartner(
  viewer: Viewer,
  requestedPartnerId: string,
): Promise<{ ok: true; partner: Partner } | { ok: false; error: string; status: number }> {
  if (!viewer.verified || viewer.sub === "") {
    return { ok: false, error: "Apply as a founding partner before submitting an offer.", status: 401 };
  }

  const application = await getPartnerApplication(viewer.sub);
  const owner = isOwner(viewer);

  if (owner && requestedPartnerId) {
    const chosen = await getPartner(requestedPartnerId);
    if (!chosen || chosen.status !== "approved") {
      return { ok: false, error: "Choose an approved partner profile for this test offer.", status: 403 };
    }
    return { ok: true, partner: chosen };
  }

  if (application?.status === "approved") {
    return { ok: true, partner: application };
  }

  if (owner) {
    return { ok: false, error: "Choose an approved partner profile for this test offer.", status: 403 };
  }
  if (application?.status === "pending" || application?.status === "contacted") {
    return { ok: false, error: "Your founding partner application is still waiting for approval.", status: 403 };
  }
  if (application?.status === "rejected") {
    return { ok: false, error: "This partner account is not approved to submit offers.", status: 403 };
  }
  return { ok: false, error: "Apply as a founding partner before submitting an offer.", status: 403 };
}
