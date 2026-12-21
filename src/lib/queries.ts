import { sql } from "./db";
import { platformFeeCents } from "./commission";
import { firstDibsActive, partnerCoversListing } from "./michigan";
import type { Listing, ListingItem, Offer, Partner, PhotoMeta, PhotoRequest, Referral } from "./types";

function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value ?? "");
}

function asDate(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function asBool(value: unknown): boolean {
  return value === true || value === "t" || value === "true";
}

function asNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === "string" && value.startsWith("{") && value.endsWith("}")) {
    return value
      .slice(1, -1)
      .split(",")
      .map((part) => part.replace(/^"|"$/g, "").trim())
      .filter(Boolean);
  }
  return [];
}

function mapListing(row: Record<string, unknown>): Listing {
  return {
    id: String(row.id),
    title: String(row.title),
    city: String(row.city),
    zip: String(row.zip),
    property_type: String(row.property_type),
    property_size: String(row.property_size),
    categories: Array.isArray(row.categories) ? row.categories.map(String) : [],
    deadline: asDate(row.deadline),
    description: String(row.description),
    contact_name: String(row.contact_name),
    contact_email: String(row.contact_email),
    contact_phone: row.contact_phone == null ? null : String(row.contact_phone),
    status: row.status === "accepted" ? "accepted" : row.status === "withdrawn" ? "withdrawn" : "active",
    accepted_offer_id: row.accepted_offer_id == null ? null : String(row.accepted_offer_id),
    cleanout_offer_id: row.cleanout_offer_id == null ? null : String(row.cleanout_offer_id),
    creator_sub: row.creator_sub == null || row.creator_sub === "" ? null : String(row.creator_sub),
    is_sample: asBool(row.is_sample),
    created_at: asIso(row.created_at),
    offer_count: asNumber(row.offer_count) ?? undefined,
  };
}

function mapOffer(row: Record<string, unknown>): Offer {
  return {
    id: String(row.id),
    listing_id: String(row.listing_id),
    partner_id: row.partner_id == null ? null : String(row.partner_id),
    business_name: String(row.business_name),
    offer_type: row.offer_type as Offer["offer_type"],
    amount_cents: asNumber(row.amount_cents),
    amount_min_cents: asNumber(row.amount_min_cents),
    amount_max_cents: asNumber(row.amount_max_cents),
    estate_commission_pct: asNumber(row.estate_commission_pct),
    timeline: String(row.timeline),
    terms: String(row.terms),
    status: row.status as Offer["status"],
    platform_fee_cents: asNumber(row.platform_fee_cents),
    is_sample: asBool(row.is_sample),
    created_at: asIso(row.created_at),
    founding_partner: row.founding_partner == null ? undefined : asBool(row.founding_partner),
    specialties: row.specialties == null ? undefined : asStringArray(row.specialties),
    service_areas: row.service_areas == null ? undefined : String(row.service_areas),
  };
}

function mapPartner(row: Record<string, unknown>): Partner {
  const specialties = asStringArray(row.specialties);
  return {
    id: String(row.id),
    business_name: String(row.business_name),
    contact_name: String(row.contact_name),
    specialty: String(row.specialty),
    specialties: specialties.length > 0 ? specialties : [String(row.specialty)],
    service_areas: String(row.service_areas),
    founding_partner: asBool(row.founding_partner),
    phone: String(row.phone),
    email: String(row.email),
    website: row.website == null || row.website === "" ? null : String(row.website),
    notes: row.notes == null || row.notes === "" ? null : String(row.notes),
    status: row.status as Partner["status"],
    applicant_sub: row.applicant_sub == null || row.applicant_sub === "" ? null : String(row.applicant_sub),
    is_sample: asBool(row.is_sample),
    created_at: asIso(row.created_at),
  };
}

function mapItem(row: Record<string, unknown>): ListingItem {
  return {
    id: String(row.id),
    listing_id: String(row.listing_id),
    name: String(row.name),
    kind: String(row.kind),
    details: row.details == null || row.details === "" ? null : String(row.details),
    sort_order: asNumber(row.sort_order) ?? 0,
  };
}

async function attachItems(listings: Listing[]): Promise<Listing[]> {
  if (listings.length === 0) return listings;
  const rows = await sql<Record<string, unknown>>(
    `select * from listing_items order by sort_order, created_at`,
  );
  const byListing = new Map<string, ListingItem[]>();
  for (const row of rows) {
    const item = mapItem(row);
    const current = byListing.get(item.listing_id) ?? [];
    current.push(item);
    byListing.set(item.listing_id, current);
  }
  return listings.map((listing) => ({ ...listing, items: byListing.get(listing.id) ?? [] }));
}

export async function listListings(options?: { includeWithdrawn?: boolean }): Promise<Listing[]> {
  const includeWithdrawn = options?.includeWithdrawn === true;
  const rows = await sql<Record<string, unknown>>(
    `select l.*,
            (select count(*)::int from offers o where o.listing_id = l.id) as offer_count
       from listings l
      where $1::boolean or l.status <> 'withdrawn'
      order by case when l.status = 'active' then 0 when l.status = 'accepted' then 1 else 2 end, l.created_at desc`,
    [includeWithdrawn],
  );
  return attachItems(rows.map(mapListing));
}

export async function getListing(id: string): Promise<Listing | null> {
  const rows = await sql<Record<string, unknown>>(`select * from listings where id = $1`, [id]);
  if (!rows[0]) return null;
  const [listing] = await attachItems([mapListing(rows[0])]);
  return listing ?? null;
}

export async function listItems(listingId: string): Promise<ListingItem[]> {
  const rows = await sql<Record<string, unknown>>(
    `select * from listing_items where listing_id = $1 order by sort_order, created_at`,
    [listingId],
  );
  return rows.map(mapItem);
}

export async function listOffersForListing(listingId: string): Promise<Offer[]> {
  const rows = await sql<Record<string, unknown>>(
    `select o.*,
            p.founding_partner,
            p.specialties,
            p.service_areas
       from offers o
       left join partners p on p.id = o.partner_id
      where o.listing_id = $1
      order by o.created_at asc`,
    [listingId],
  );
  return rows.map(mapOffer);
}

export async function listPhotos(listingId: string, kind?: "listing" | "closeup"): Promise<PhotoMeta[]> {
  const rows = await sql<Record<string, unknown>>(
    `select id, listing_id, mime_type, sort_order, caption, kind, photo_request_id
       from listing_photos
      where listing_id = $1
        and ($2::text is null or kind = $2)
      order by sort_order, created_at`,
    [listingId, kind ?? null],
  );
  return rows.map((row) => ({
    id: String(row.id),
    listing_id: String(row.listing_id),
    mime_type: String(row.mime_type),
    sort_order: asNumber(row.sort_order) ?? 0,
    caption: row.caption == null || row.caption === "" ? null : String(row.caption),
    kind: row.kind === "closeup" ? "closeup" : "listing",
    photo_request_id: row.photo_request_id == null ? null : String(row.photo_request_id),
  }));
}

export async function getPhoto(id: string): Promise<{ mime_type: string; bytes: unknown } | null> {
  const rows = await sql<{ mime_type: string; bytes: unknown }>(
    `select mime_type, bytes from listing_photos where id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function listPublicPartners(): Promise<
  Pick<
    Partner,
    "id" | "business_name" | "specialty" | "specialties" | "service_areas" | "website" | "is_sample" | "status" | "founding_partner"
  >[]
> {
  const rows = await sql<Record<string, unknown>>(
    `select id, business_name, specialty, specialties, service_areas, website, is_sample, status, founding_partner
       from partners
      where status = 'approved' or is_sample = true
      order by founding_partner desc, is_sample desc, business_name asc`,
  );
  return rows.map((row) => {
    const specialties = asStringArray(row.specialties);
    return {
      id: String(row.id),
      business_name: String(row.business_name),
      specialty: String(row.specialty),
      specialties: specialties.length > 0 ? specialties : [String(row.specialty)],
      service_areas: String(row.service_areas),
      website: row.website == null || row.website === "" ? null : String(row.website),
      is_sample: asBool(row.is_sample),
      status: row.status as Partner["status"],
      founding_partner: asBool(row.founding_partner),
    };
  });
}

export async function listPartners(): Promise<Partner[]> {
  const rows = await sql<Record<string, unknown>>(
    `select * from partners order by created_at desc`,
  );
  return rows.map(mapPartner);
}

export async function marketplaceStats() {
  const [listings] = await sql<{ active: number; accepted: number }>(
    `select
        count(*) filter (where status = 'active')::int as active,
        count(*) filter (where status = 'accepted')::int as accepted
       from listings`,
  );
  const [offers] = await sql<{ total: number }>(`select count(*)::int as total from offers`);
  const [partners] = await sql<{ total: number }>(`select count(*)::int as total from partners`);
  return {
    activeListings: listings?.active ?? 0,
    acceptedListings: listings?.accepted ?? 0,
    offers: offers?.total ?? 0,
    partners: partners?.total ?? 0,
  };
}

export async function commissionPipeline() {
  const accepted = await sql<Record<string, unknown>>(
    `select o.* from offers o
       join listings l on l.accepted_offer_id = o.id or l.cleanout_offer_id = o.id
      where l.status = 'accepted'`,
  );
  const acceptedOffers = accepted.map(mapOffer);
  const acceptedFees = acceptedOffers.reduce(
    (sum, offer) => sum + (offer.platform_fee_cents ?? platformFeeCents(offer)),
    0,
  );

  const activeOffers = (
    await sql<Record<string, unknown>>(
      `select o.* from offers o
         join listings l on l.id = o.listing_id
        where l.status = 'active' and o.status = 'pending'`,
    )
  ).map(mapOffer);

  const bestByListing = new Map<string, number>();
  for (const offer of activeOffers) {
    const fee = platformFeeCents(offer);
    const current = bestByListing.get(offer.listing_id) ?? 0;
    if (fee > current) bestByListing.set(offer.listing_id, fee);
  }
  const potentialFees = [...bestByListing.values()].reduce((sum, fee) => sum + fee, 0);

  return {
    acceptedDeals: acceptedOffers.length,
    acceptedFeesCents: acceptedFees,
    activeListingsWithOffers: bestByListing.size,
    potentialFeesCents: potentialFees,
    pipelineCents: acceptedFees + potentialFees,
  };
}

export async function createListing(input: {
  title: string;
  city: string;
  zip: string;
  propertyType: string;
  propertySize: string;
  categories: string[];
  deadline: string | null;
  description: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string | null;
  creatorSub: string;
  photos: { mime: string; bytes: Buffer }[];
  items: { name: string; kind: string; details: string | null }[];
}): Promise<string> {
  const id = crypto.randomUUID();
  await sql(
    `insert into listings (
        id, title, city, zip, property_type, property_size, categories, deadline, description,
        contact_name, contact_email, contact_phone, status, is_sample, creator_sub
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'active', false, $13)`,
    [
      id,
      input.title,
      input.city,
      input.zip,
      input.propertyType,
      input.propertySize,
      input.categories,
      input.deadline,
      input.description,
      input.contactName,
      input.contactEmail,
      input.contactPhone,
      input.creatorSub,
    ],
  );
  for (const [index, photo] of input.photos.entries()) {
    await sql(
      `insert into listing_photos (id, listing_id, mime_type, bytes, sort_order)
       values ($1,$2,$3,$4,$5)`,
      [crypto.randomUUID(), id, photo.mime, photo.bytes, index],
    );
  }
  for (const [index, item] of input.items.entries()) {
    await sql(
      `insert into listing_items (id, listing_id, name, kind, details, sort_order)
       values ($1,$2,$3,$4,$5,$6)`,
      [crypto.randomUUID(), id, item.name, item.kind, item.details, index],
    );
  }
  return id;
}

export async function createOffer(input: {
  listingId: string;
  partnerId: string;
  businessName: string;
  offerType: Offer["offer_type"];
  amountCents: number | null;
  amountMinCents: number | null;
  amountMaxCents: number | null;
  estateCommissionPct: number | null;
  timeline: string;
  terms: string;
}): Promise<string> {
  const listing = await getListing(input.listingId);
  if (!listing) throw new Error("Listing not found");
  if (listing.status !== "active") throw new Error("This listing is no longer accepting offers");
  const id = crypto.randomUUID();
  await sql(
    `insert into offers (
        id, listing_id, partner_id, business_name, offer_type, amount_cents, amount_min_cents, amount_max_cents,
        estate_commission_pct, timeline, terms, status, is_sample
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'pending', false)`,
    [
      id,
      input.listingId,
      input.partnerId,
      input.businessName,
      input.offerType,
      input.amountCents,
      input.amountMinCents,
      input.amountMaxCents,
      input.estateCommissionPct,
      input.timeline,
      input.terms,
    ],
  );
  return id;
}

async function feeForAcceptedOffer(offer: Offer): Promise<number> {
  if (!offer.partner_id) return platformFeeCents(offer);
  const partner = await getPartner(offer.partner_id);
  if (!partner?.founding_partner) return platformFeeCents(offer);
  const rows = await sql<{ total: number }>(
    `select count(*)::int as total from offers where partner_id = $1 and status = 'accepted'`,
    [offer.partner_id],
  );
  if ((rows[0]?.total ?? 0) < 2) return 0;
  return platformFeeCents(offer);
}

async function markOfferAccepted(offer: Offer): Promise<Offer> {
  const fee = await feeForAcceptedOffer(offer);
  await sql(`update offers set status = 'accepted', platform_fee_cents = $2 where id = $1`, [offer.id, fee]);
  return { ...offer, status: "accepted", platform_fee_cents: fee };
}

export async function acceptOffer(
  listingId: string,
  offerId: string,
  cleanoutOfferId?: string | null,
): Promise<Offer> {
  const listing = await getListing(listingId);
  if (!listing) throw new Error("Listing not found");
  if (listing.status === "withdrawn") throw new Error("This listing is no longer accepting offers");
  if (listing.status !== "active") throw new Error("An offer has already been accepted");
  const offers = await listOffersForListing(listingId);
  const offer = offers.find((item) => item.id === offerId);
  if (!offer) throw new Error("Offer not found");

  let cleanout: Offer | undefined;
  if (cleanoutOfferId) {
    if (offer.offer_type === "cleanout") throw new Error("Pair a cleanout with a buyout or estate sale.");
    cleanout = offers.find((item) => item.id === cleanoutOfferId);
    if (!cleanout || cleanout.offer_type !== "cleanout") throw new Error("Choose a cleanout offer to pair.");
  }

  if (offer.offer_type === "cleanout") {
    await sql(`update offers set status = 'declined' where listing_id = $1 and id <> $2`, [listingId, offerId]);
  } else {
    await sql(
      `update offers set status = 'declined'
        where listing_id = $1
          and offer_type <> 'cleanout'
          and id <> $2`,
      [listingId, offerId],
    );
    if (cleanout) {
      await sql(
        `update offers set status = 'declined'
          where listing_id = $1 and offer_type = 'cleanout' and id <> $2`,
        [listingId, cleanout.id],
      );
    }
  }

  const accepted = await markOfferAccepted(offer);
  if (cleanout) await markOfferAccepted(cleanout);
  await sql(
    `update listings
        set status = 'accepted', accepted_offer_id = $2, cleanout_offer_id = $3
      where id = $1`,
    [listingId, offerId, cleanout?.id ?? null],
  );
  return accepted;
}

export async function pairCleanoutOffer(listingId: string, cleanoutOfferId: string): Promise<Offer> {
  const listing = await getListing(listingId);
  if (!listing) throw new Error("Listing not found");
  if (listing.status !== "accepted") throw new Error("Accept a buyout or estate sale before pairing a cleanout.");
  if (listing.cleanout_offer_id) throw new Error("A cleanout crew is already paired with this listing.");
  const offers = await listOffersForListing(listingId);
  const primary = offers.find((item) => item.id === listing.accepted_offer_id);
  if (!primary || primary.offer_type === "cleanout") {
    throw new Error("This listing does not need a separate cleanout handoff.");
  }
  const cleanout = offers.find((item) => item.id === cleanoutOfferId);
  if (!cleanout || cleanout.offer_type !== "cleanout") throw new Error("Choose a cleanout offer to pair.");
  await sql(
    `update offers set status = 'declined'
      where listing_id = $1 and offer_type = 'cleanout' and id <> $2`,
    [listingId, cleanoutOfferId],
  );
  const accepted = await markOfferAccepted(cleanout);
  await sql(`update listings set cleanout_offer_id = $2 where id = $1`, [listingId, cleanoutOfferId]);
  return accepted;
}

export async function foundingPartnersCovering(city: string): Promise<Partner[]> {
  const partners = (await listPartners()).filter(
    (partner) => partner.status === "approved" && partner.founding_partner && partnerCoversListing(partner.service_areas, city),
  );
  return partners;
}

export async function listingInFirstDibs(listing: Pick<Listing, "city" | "created_at" | "status">): Promise<boolean> {
  if (listing.status !== "active" || !firstDibsActive(listing.created_at)) return false;
  const covering = await foundingPartnersCovering(listing.city);
  return covering.length > 0;
}

export async function getPartner(id: string): Promise<Partner | null> {
  const rows = await sql<Record<string, unknown>>(`select * from partners where id = $1`, [id]);
  return rows[0] ? mapPartner(rows[0]) : null;
}

export async function getPartnerApplication(applicantSub: string): Promise<Partner | null> {
  const rows = await sql<Record<string, unknown>>(
    `select * from partners
      where applicant_sub = $1
      order by created_at desc
      limit 1`,
    [applicantSub],
  );
  return rows[0] ? mapPartner(rows[0]) : null;
}

export async function listApprovedPartnerProfiles(): Promise<
  Pick<Partner, "id" | "business_name" | "is_sample">[]
> {
  const rows = await sql<Record<string, unknown>>(
    `select id, business_name, is_sample
       from partners
      where status = 'approved'
      order by business_name asc`,
  );
  return rows.map((row) => ({
    id: String(row.id),
    business_name: String(row.business_name),
    is_sample: asBool(row.is_sample),
  }));
}

export async function createPartner(input: {
  businessName: string;
  contactName: string;
  specialty: string;
  serviceAreas: string;
  phone: string;
  email: string;
  website: string | null;
  notes: string | null;
  specialties: string[];
  applicantSub: string;
}): Promise<string> {
  const existing = await getPartnerApplication(input.applicantSub);
  if (existing && existing.status !== "rejected") {
    throw new Error("This account already has a founding partner application.");
  }
  const id = crypto.randomUUID();
  await sql(
    `insert into partners (
        id, business_name, contact_name, specialty, specialties, service_areas, phone, email, website, notes, status, is_sample, applicant_sub, founding_partner
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending', false, $11, false)`,
    [
      id,
      input.businessName,
      input.contactName,
      input.specialty,
      input.specialties,
      input.serviceAreas,
      input.phone,
      input.email,
      input.website,
      input.notes,
      input.applicantSub,
    ],
  );
  return id;
}

export async function updateListing(input: {
  id: string;
  title: string;
  city: string;
  zip: string;
  propertyType: string;
  propertySize: string;
  categories: string[];
  deadline: string | null;
  description: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string | null;
  items: { name: string; kind: string; details: string | null }[];
  removePhotoIds: string[];
  photos: { mime: string; bytes: Buffer }[];
}): Promise<void> {
  const listing = await getListing(input.id);
  if (!listing) throw new Error("Listing not found");
  if (listing.status !== "active") throw new Error("Only an active listing can be edited");

  if (input.contactName != null && input.contactEmail != null) {
    await sql(
      `update listings set
          title = $2, city = $3, zip = $4, property_type = $5, property_size = $6,
          categories = $7, deadline = $8, description = $9,
          contact_name = $10, contact_email = $11, contact_phone = $12
        where id = $1 and status = 'active'`,
      [
        input.id,
        input.title,
        input.city,
        input.zip,
        input.propertyType,
        input.propertySize,
        input.categories,
        input.deadline,
        input.description,
        input.contactName,
        input.contactEmail,
        input.contactPhone ?? null,
      ],
    );
  } else {
    await sql(
      `update listings set
          title = $2, city = $3, zip = $4, property_type = $5, property_size = $6,
          categories = $7, deadline = $8, description = $9
        where id = $1 and status = 'active'`,
      [
        input.id,
        input.title,
        input.city,
        input.zip,
        input.propertyType,
        input.propertySize,
        input.categories,
        input.deadline,
        input.description,
      ],
    );
  }

  for (const photoId of input.removePhotoIds) {
    await sql(`delete from listing_photos where listing_id = $1 and id = $2`, [input.id, photoId]);
  }

  const remaining = await listPhotos(input.id, "listing");
  if (remaining.length + input.photos.length > 6) {
    throw new Error("A listing can keep up to 6 photos.");
  }
  for (const [index, photo] of input.photos.entries()) {
    await sql(
      `insert into listing_photos (id, listing_id, mime_type, bytes, sort_order)
       values ($1,$2,$3,$4,$5)`,
      [crypto.randomUUID(), input.id, photo.mime, photo.bytes, remaining.length + index],
    );
  }

  await sql(`delete from listing_items where listing_id = $1`, [input.id]);
  for (const [index, item] of input.items.entries()) {
    await sql(
      `insert into listing_items (id, listing_id, name, kind, details, sort_order)
       values ($1,$2,$3,$4,$5,$6)`,
      [crypto.randomUUID(), input.id, item.name, item.kind, item.details, index],
    );
  }
}

export async function withdrawListing(id: string): Promise<void> {
  const listing = await getListing(id);
  if (!listing) throw new Error("Listing not found");
  if (listing.status !== "active") throw new Error("Only an active listing can be withdrawn");
  await sql(`update listings set status = 'withdrawn' where id = $1 and status = 'active'`, [id]);
}

export async function updatePartnerStatus(id: string, status: Partner["status"]): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    `update partners set status = $2 where id = $1 returning id`,
    [id, status],
  );
  return rows.length > 0;
}

export async function updatePartnerFounding(id: string, foundingPartner: boolean): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    `update partners set founding_partner = $2 where id = $1 returning id`,
    [id, foundingPartner],
  );
  return rows.length > 0;
}

function mapReferral(row: Record<string, unknown>): Referral {
  return {
    id: String(row.id),
    referrer_name: String(row.referrer_name),
    firm: String(row.firm),
    role: row.role as Referral["role"],
    email: String(row.email),
    phone: String(row.phone),
    city: String(row.city),
    timeline: String(row.timeline),
    notes: row.notes == null || row.notes === "" ? null : String(row.notes),
    created_at: asIso(row.created_at),
  };
}

export async function createReferral(input: {
  referrerName: string;
  firm: string;
  role: Referral["role"];
  email: string;
  phone: string;
  city: string;
  timeline: string;
  notes: string | null;
}): Promise<string> {
  const id = crypto.randomUUID();
  await sql(
    `insert into referrals (
        id, referrer_name, firm, role, email, phone, city, timeline, notes
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      id,
      input.referrerName,
      input.firm,
      input.role,
      input.email,
      input.phone,
      input.city,
      input.timeline,
      input.notes,
    ],
  );
  return id;
}

export async function listReferrals(): Promise<Referral[]> {
  const rows = await sql<Record<string, unknown>>(
    `select * from referrals order by created_at desc`,
  );
  return rows.map(mapReferral);
}

function mapPhotoRequest(row: Record<string, unknown>): PhotoRequest {
  return {
    id: String(row.id),
    listing_id: String(row.listing_id),
    partner_id: row.partner_id == null ? null : String(row.partner_id),
    business_name: String(row.business_name),
    items: String(row.items),
    note: row.note == null || row.note === "" ? null : String(row.note),
    status: row.status === "fulfilled" ? "fulfilled" : "open",
    fulfill_note: row.fulfill_note == null || row.fulfill_note === "" ? null : String(row.fulfill_note),
    created_at: asIso(row.created_at),
    fulfilled_at: row.fulfilled_at == null ? null : asIso(row.fulfilled_at),
    listing_title: row.listing_title == null ? undefined : String(row.listing_title),
    listing_city: row.listing_city == null ? undefined : String(row.listing_city),
  };
}

export async function createPhotoRequest(input: {
  listingId: string;
  partnerId: string | null;
  businessName: string;
  items: string;
  note: string | null;
}): Promise<string> {
  const listing = await getListing(input.listingId);
  if (!listing) throw new Error("Listing not found");
  if (listing.status !== "active") throw new Error("Close-up photos can be requested only on an active listing");
  const id = crypto.randomUUID();
  await sql(
    `insert into photo_requests (id, listing_id, partner_id, business_name, items, note, status)
     values ($1,$2,$3,$4,$5,$6,'open')`,
    [id, input.listingId, input.partnerId, input.businessName, input.items, input.note],
  );
  return id;
}

export async function getPhotoRequest(id: string): Promise<PhotoRequest | null> {
  const rows = await sql<Record<string, unknown>>(`select * from photo_requests where id = $1`, [id]);
  return rows[0] ? mapPhotoRequest(rows[0]) : null;
}

export async function listPhotoRequests(listingId: string): Promise<PhotoRequest[]> {
  const rows = await sql<Record<string, unknown>>(
    `select * from photo_requests where listing_id = $1 order by created_at desc`,
    [listingId],
  );
  return rows.map(mapPhotoRequest);
}

export async function listOpenPhotoRequests(options?: { creatorSub?: string }): Promise<PhotoRequest[]> {
  const rows = await sql<Record<string, unknown>>(
    `select r.*, l.title as listing_title, l.city as listing_city
       from photo_requests r
       join listings l on l.id = r.listing_id
      where r.status = 'open'
        and ($1::text is null or l.creator_sub = $1)
      order by r.created_at desc`,
    [options?.creatorSub ?? null],
  );
  return rows.map(mapPhotoRequest);
}

export async function listListingsForCreator(creatorSub: string): Promise<Listing[]> {
  const rows = await sql<Record<string, unknown>>(
    `select l.*,
            (select count(*)::int from offers o where o.listing_id = l.id) as offer_count
       from listings l
      where l.creator_sub = $1
      order by l.created_at desc`,
    [creatorSub],
  );
  return attachItems(rows.map(mapListing));
}

export async function fulfillPhotoRequest(input: {
  requestId: string;
  listingId: string;
  note: string | null;
  photos: { mime: string; bytes: Buffer; caption: string | null }[];
}): Promise<void> {
  const request = await getPhotoRequest(input.requestId);
  if (!request || request.listing_id !== input.listingId) throw new Error("Photo request not found");
  if (request.status !== "open") throw new Error("That photo request is already fulfilled");
  if (input.photos.length === 0) throw new Error("Upload at least one close-up photo");
  const existing = await listPhotos(input.listingId, "closeup");
  for (const [index, photo] of input.photos.entries()) {
    await sql(
      `insert into listing_photos (id, listing_id, mime_type, bytes, sort_order, caption, kind, photo_request_id)
       values ($1,$2,$3,$4,$5,$6,'closeup',$7)`,
      [
        crypto.randomUUID(),
        input.listingId,
        photo.mime,
        photo.bytes,
        existing.length + index,
        photo.caption,
        input.requestId,
      ],
    );
  }
  await sql(
    `update photo_requests
        set status = 'fulfilled', fulfill_note = $2, fulfilled_at = now()
      where id = $1 and status = 'open'`,
    [input.requestId, input.note],
  );
}
