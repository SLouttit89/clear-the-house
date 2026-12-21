import {
  CATEGORIES,
  ITEM_KINDS,
  OFFER_TYPES,
  PARTNER_CAPABILITIES,
  PARTNER_STATUSES,
  PROPERTY_TYPES,
  REFERRAL_ROLES,
  SPECIALTIES,
} from "./types";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ZIP_RE = /^4[89]\d{3}$/;
const PHONE_RE = /^[\d\s().+-]{7,20}$/;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export function cleanMultiline(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim().slice(0, max);
}

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value) && value.length <= 120;
}

export function isMichiganZip(value: string): boolean {
  return ZIP_RE.test(value);
}

export function isPhone(value: string): boolean {
  return value === "" || PHONE_RE.test(value);
}

export function isHttpUrl(value: string): boolean {
  if (value === "") return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isCategory(value: string): boolean {
  return (CATEGORIES as readonly string[]).includes(value);
}

export function isItemKind(value: string): boolean {
  return (ITEM_KINDS as readonly string[]).includes(value);
}

export function isPropertyType(value: string): boolean {
  return (PROPERTY_TYPES as readonly string[]).includes(value);
}

export function isSpecialty(value: string): boolean {
  return (SPECIALTIES as readonly string[]).includes(value);
}

export function isPartnerCapability(value: string): boolean {
  return (PARTNER_CAPABILITIES as readonly string[]).includes(value);
}

export function isReferralRole(value: string): boolean {
  return (REFERRAL_ROLES as readonly string[]).includes(value);
}

export function isOfferType(value: string): boolean {
  return (OFFER_TYPES as readonly string[]).includes(value);
}

export function isPartnerStatus(value: string): boolean {
  return (PARTNER_STATUSES as readonly string[]).includes(value);
}

export function parseMoney(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return null;
  const cleaned = value.replace(/[$,\s]/g, "");
  if (cleaned === "") return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function sniffImageMime(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}
