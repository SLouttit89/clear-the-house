export const CATEGORIES = [
  "Antiques",
  "Furniture",
  "Tools",
  "Collectibles",
  "Household goods",
  "Full cleanout",
] as const;

export const ITEM_KINDS = [
  "Designer furniture",
  "Rare antique",
  "Collectible",
  "Art / décor",
  "Tools / workshop",
  "Other item of interest",
] as const;

export const PROPERTY_TYPES = [
  "Ranch",
  "Cape Cod",
  "Two-story colonial",
  "Split-level",
  "Condo / townhome",
  "Farmhouse",
  "Other",
] as const;

export const SPECIALTIES = [
  "Estate Sales",
  "Auction House",
  "Antique Dealer/Reseller",
  "Junk Removal/Cleanout",
  "Moving/Liquidation",
] as const;

export const PARTNER_CAPABILITIES = [
  "Auctions",
  "Buyouts",
  "Estate Sales",
  "Donation Receipts",
  "Broom-Swept Cleanouts",
] as const;

export const REFERRAL_ROLES = [
  "Realtor",
  "Probate attorney",
  "Senior-living coordinator",
] as const;

export const OFFER_TYPES = ["buyout", "estate_sale", "cleanout"] as const;
export const PARTNER_STATUSES = ["pending", "contacted", "approved", "rejected"] as const;
export const LISTING_STATUSES = ["active", "accepted", "withdrawn"] as const;

export type Category = (typeof CATEGORIES)[number];
export type ItemKind = (typeof ITEM_KINDS)[number];

export type ListingItem = {
  id: string;
  listing_id: string;
  name: string;
  kind: string;
  details: string | null;
  sort_order: number;
};
export type OfferType = (typeof OFFER_TYPES)[number];
export type PartnerStatus = (typeof PARTNER_STATUSES)[number];
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export type PartnerCapability = (typeof PARTNER_CAPABILITIES)[number];
export type ReferralRole = (typeof REFERRAL_ROLES)[number];

export type Listing = {
  id: string;
  title: string;
  city: string;
  zip: string;
  property_type: string;
  property_size: string;
  categories: string[];
  deadline: string | null;
  description: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string | null;
  status: ListingStatus;
  accepted_offer_id: string | null;
  cleanout_offer_id?: string | null;
  creator_sub?: string | null;
  is_sample: boolean;
  created_at: string;
  offer_count?: number;
  photo_ids?: string[];
  items?: ListingItem[];
};

export type Offer = {
  id: string;
  listing_id: string;
  partner_id: string | null;
  business_name: string;
  offer_type: OfferType;
  amount_cents: number | null;
  amount_min_cents: number | null;
  amount_max_cents: number | null;
  estate_commission_pct: string | number | null;
  timeline: string;
  terms: string;
  status: "pending" | "accepted" | "declined";
  platform_fee_cents: number | null;
  is_sample: boolean;
  created_at: string;
  founding_partner?: boolean;
  specialties?: string[];
  service_areas?: string;
};

export type Partner = {
  id: string;
  business_name: string;
  contact_name: string;
  specialty: string;
  specialties: string[];
  service_areas: string;
  founding_partner: boolean;
  phone: string;
  email: string;
  website: string | null;
  notes: string | null;
  status: PartnerStatus;
  applicant_sub?: string | null;
  is_sample: boolean;
  created_at: string;
};

export type PhotoMeta = {
  id: string;
  listing_id: string;
  mime_type: string;
  sort_order: number;
  caption?: string | null;
  kind?: "listing" | "closeup";
  photo_request_id?: string | null;
};

export type PhotoRequest = {
  id: string;
  listing_id: string;
  partner_id: string | null;
  business_name: string;
  items: string;
  note: string | null;
  status: "open" | "fulfilled";
  fulfill_note: string | null;
  created_at: string;
  fulfilled_at: string | null;
  listing_title?: string;
  listing_city?: string;
};

export type Referral = {
  id: string;
  referrer_name: string;
  firm: string;
  role: ReferralRole;
  email: string;
  phone: string;
  city: string;
  timeline: string;
  notes: string | null;
  created_at: string;
};
