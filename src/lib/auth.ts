import { cookies, headers } from "next/headers";
import { getIdentity } from "../../cursor/identity.js";
import {
  OWNER_COOKIE,
  VISITOR_COOKIE,
  ownerPasswordConfigured,
  ownerSessionValid,
  readCookie,
  visitorIdFromSession,
} from "./session";
import type { Listing, Partner } from "./types";

// Hosted publisher id, used only when signed identity headers are present.
const PUBLISHER_USER_ID = 614036847;

export type Viewer = {
  verified: boolean;
  sub: string;
  owner: boolean;
  source: "owner-session" | "hosted" | "visitor" | "local" | "anonymous";
};

type HostedIdentity = {
  verified?: boolean;
  simulated?: boolean;
  kind?: string;
  sub?: string;
  userId?: number;
  ownerUserId?: number;
};

export function unauthorized() {
  return Response.json({ error: "Owner sign-in is required." }, { status: 401 });
}

export function forbidden() {
  return Response.json(
    { error: "Only the owner can open this." },
    { status: 403, headers: { "cache-control": "private, no-store" } },
  );
}

function hostedHeadersPresent(headerStore: Headers): boolean {
  return Boolean(headerStore.get("x-cursor-identity-v2") || headerStore.get("x-cursor-identity"));
}

function hostedOwner(identity: HostedIdentity): boolean {
  if (!identity.verified || identity.simulated) return false;
  if (identity.kind === "person") return identity.userId === PUBLISHER_USER_ID;
  if (identity.kind === "key") return identity.ownerUserId === PUBLISHER_USER_ID;
  return false;
}

function localOwnerFallback(): boolean {
  if (ownerPasswordConfigured()) return false;
  if (process.env.NODE_ENV === "production") return false;
  if ((process.env.RENDER ?? "").trim() !== "") return false;
  if ((process.env.CURSOR_APP_ID ?? "").trim() !== "") return false;
  return true;
}

async function viewerFromParts(cookieHeader: string | null, headerStore: Headers): Promise<Viewer> {
  if (await ownerSessionValid(readCookie(cookieHeader, OWNER_COOKIE))) {
    return { verified: true, sub: "owner:session", owner: true, source: "owner-session" };
  }

  if (hostedHeadersPresent(headerStore)) {
    const identity = (await getIdentity(headerStore)) as HostedIdentity;
    if (identity.verified && !identity.simulated && typeof identity.sub === "string" && identity.sub !== "") {
      return {
        verified: true,
        sub: identity.sub,
        owner: hostedOwner(identity),
        source: "hosted",
      };
    }
  }

  if (localOwnerFallback()) {
    return { verified: true, sub: "user:dev", owner: true, source: "local" };
  }

  const visitorId = await visitorIdFromSession(readCookie(cookieHeader, VISITOR_COOKIE));
  if (visitorId) {
    return { verified: true, sub: `visitor:${visitorId}`, owner: false, source: "visitor" };
  }

  return { verified: false, sub: "", owner: false, source: "anonymous" };
}

export async function getViewer(request: Request): Promise<Viewer> {
  return viewerFromParts(request.headers.get("cookie"), request.headers);
}

export async function getPageViewer(): Promise<Viewer> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const cookieHeader = cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${encodeURIComponent(cookie.value)}`)
    .join("; ");
  return viewerFromParts(cookieHeader, headerStore);
}

export async function requireViewer(request: Request) {
  const viewer = await getViewer(request);
  if (!viewer.verified) return unauthorized();
  return viewer;
}

export function isOwner(viewer: Pick<Viewer, "owner">): boolean {
  return viewer.owner === true;
}

export async function resolveOwner(viewer: Pick<Viewer, "owner">): Promise<boolean> {
  return isOwner(viewer);
}

export async function requireOwner(request: Request) {
  const viewer = await getViewer(request);
  if (!viewer.owner) return viewer.verified ? forbidden() : unauthorized();
  return viewer;
}

export function canAcceptListing(viewer: Viewer, listing: Pick<Listing, "creator_sub">): boolean {
  if (!viewer.verified) return false;
  if (isOwner(viewer)) return true;
  return isListingCreator(viewer, listing);
}

export function isListingCreator(viewer: Viewer, listing: Pick<Listing, "creator_sub">): boolean {
  return (
    viewer.verified === true &&
    viewer.sub !== "" &&
    typeof listing.creator_sub === "string" &&
    listing.creator_sub !== "" &&
    listing.creator_sub === viewer.sub
  );
}

export function canManageListing(
  viewer: Viewer,
  listing: Pick<Listing, "creator_sub" | "status">,
): boolean {
  return listing.status === "active" && canAcceptListing(viewer, listing);
}

export function withoutCreator(listing: Listing): Listing {
  const copy = { ...listing };
  delete copy.creator_sub;
  return copy;
}

export function withoutApplicant(partner: Partner): Partner {
  const copy = { ...partner };
  delete copy.applicant_sub;
  return copy;
}

export function withoutContact(listing: Listing): Listing {
  return {
    ...withoutCreator(listing),
    contact_name: "",
    contact_email: "",
    contact_phone: null,
  };
}
