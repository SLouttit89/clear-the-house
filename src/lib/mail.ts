import nodemailer from "nodemailer";
import { formatMoney, formatMoneyRange, offerTypeLabel } from "./commission";
import { countyForCity } from "./michigan";
import { siteUrl } from "./site";
import type { OfferType } from "./types";

const DEFAULT_NOTIFY_TO = "hello@letsclearthehouse.com";
const SMTP_TIMEOUT_MS = 10_000;

type OwnerEmail = {
  subject: string;
  text: string;
  replyTo?: string | null;
};

function envValue(name: string): string {
  return (process.env[name] ?? "").trim();
}

function notifyTo(): string {
  return envValue("NOTIFY_EMAIL_TO") || DEFAULT_NOTIFY_TO;
}

function notifyFrom(): string {
  return envValue("NOTIFY_EMAIL_FROM") || envValue("SMTP_USER") || DEFAULT_NOTIFY_TO;
}

function smtpPort(): number {
  const parsed = Number(envValue("SMTP_PORT") || "587");
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 587;
}

function smtpConfigured(): boolean {
  return Boolean(envValue("SMTP_HOST") && envValue("SMTP_USER") && envValue("SMTP_PASS"));
}

function ownerDashboardUrl(): string {
  return `${siteUrl()}/owner`;
}

function listingUrl(listingId: string): string {
  return `${siteUrl()}/listings/${listingId}`;
}

function cityWithCounty(city: string): string {
  const county = countyForCity(city);
  return county ? `${city} (${county} County)` : city;
}

function detailLines(rows: Array<[string, string | null | undefined]>): string {
  return rows
    .filter(([, value]) => value != null && String(value).trim() !== "")
    .map(([label, value]) => `${label}: ${String(value).trim()}`)
    .join("\n");
}

function bodyWithDashboard(details: string, extraLinks: string[] = []): string {
  const links = [...extraLinks, `Owner dashboard: ${ownerDashboardUrl()}`];
  return `${details}\n\n${links.join("\n")}`;
}

async function sendOwnerEmail(message: OwnerEmail): Promise<void> {
  if (!smtpConfigured()) {
    console.warn("SMTP is not configured; skipping owner notification email.");
    return;
  }

  const port = smtpPort();
  const transporter = nodemailer.createTransport({
    host: envValue("SMTP_HOST"),
    port,
    secure: port === 465,
    auth: {
      user: envValue("SMTP_USER"),
      pass: envValue("SMTP_PASS"),
    },
    connectionTimeout: SMTP_TIMEOUT_MS,
    greetingTimeout: SMTP_TIMEOUT_MS,
    socketTimeout: SMTP_TIMEOUT_MS,
  });

  try {
    await transporter.sendMail({
      from: notifyFrom(),
      to: notifyTo(),
      subject: message.subject,
      text: message.text,
      replyTo: message.replyTo?.trim() || undefined,
    });
  } finally {
    transporter.close();
  }
}

async function notifyOwner(message: OwnerEmail): Promise<void> {
  try {
    await sendOwnerEmail(message);
  } catch (error) {
    console.error("Owner notification email failed.", error);
  }
}

export async function notifyNewPartnerApplication(input: {
  id: string;
  businessName: string;
  contactName: string;
  specialty: string;
  specialties: string[];
  serviceAreas: string;
  phone: string;
  email: string;
  website: string | null;
  notes: string | null;
}): Promise<void> {
  await notifyOwner({
    subject: `New partner application: ${input.businessName}`,
    replyTo: input.email,
    text: bodyWithDashboard(
      detailLines([
        ["Business", input.businessName],
        ["Contact", input.contactName],
        ["Email", input.email],
        ["Phone", input.phone],
        ["Specialty", input.specialty],
        ["Services", input.specialties.join(", ")],
        ["Counties / service areas", input.serviceAreas],
        ["Website", input.website],
        ["Notes", input.notes],
        ["Application ID", input.id],
      ]),
    ),
  });
}

export async function notifyNewListing(input: {
  id: string;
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
  items: { name: string; kind: string; details: string | null }[];
  photoCount: number;
}): Promise<void> {
  const itemSummary =
    input.items.length === 0
      ? null
      : input.items
          .map((item) => {
            const details = item.details ? ` — ${item.details}` : "";
            return `${item.name} (${item.kind})${details}`;
          })
          .join("; ");

  await notifyOwner({
    subject: `New listing: ${cityWithCounty(input.city)}`,
    replyTo: input.contactEmail,
    text: bodyWithDashboard(
      detailLines([
        ["Title", input.title],
        ["City", cityWithCounty(input.city)],
        ["ZIP", input.zip],
        ["Property", `${input.propertyType}, ${input.propertySize}`],
        ["Categories", input.categories.join(", ")],
        ["Deadline", input.deadline],
        ["Contact", input.contactName],
        ["Email", input.contactEmail],
        ["Phone", input.contactPhone],
        ["Items of interest", itemSummary],
        ["Photos uploaded", String(input.photoCount)],
        ["Description", input.description],
        ["Listing ID", input.id],
      ]),
      [`Listing: ${listingUrl(input.id)}`],
    ),
  });
}

export async function notifyNewReferral(input: {
  id: string;
  referrerName: string;
  firm: string;
  role: string;
  email: string;
  phone: string;
  city: string;
  timeline: string;
  notes: string | null;
}): Promise<void> {
  await notifyOwner({
    subject: `New referral from ${input.referrerName}`,
    replyTo: input.email,
    text: bodyWithDashboard(
      detailLines([
        ["Referrer", input.referrerName],
        ["Firm", input.firm],
        ["Role", input.role],
        ["Email", input.email],
        ["Phone", input.phone],
        ["Property city", cityWithCounty(input.city)],
        ["Timeline", input.timeline],
        ["Notes", input.notes],
        ["Referral ID", input.id],
      ]),
    ),
  });
}

export async function notifyNewOffer(input: {
  id: string;
  listingId: string;
  listingTitle: string;
  listingCity: string;
  businessName: string;
  partnerEmail: string | null;
  partnerPhone: string | null;
  offerType: OfferType;
  amountCents: number | null;
  amountMinCents: number | null;
  amountMaxCents: number | null;
  estateCommissionPct: number | null;
  timeline: string;
  terms: string;
}): Promise<void> {
  const amount =
    input.offerType === "estate_sale" && input.amountMinCents != null && input.amountMaxCents != null
      ? formatMoneyRange(input.amountMinCents, input.amountMaxCents)
      : input.amountCents != null
        ? formatMoney(input.amountCents)
        : null;

  await notifyOwner({
    subject: `New offer from ${input.businessName}: ${input.listingTitle}`,
    replyTo: input.partnerEmail,
    text: bodyWithDashboard(
      detailLines([
        ["Partner", input.businessName],
        ["Partner email", input.partnerEmail],
        ["Partner phone", input.partnerPhone],
        ["Listing", input.listingTitle],
        ["City", cityWithCounty(input.listingCity)],
        ["Offer type", offerTypeLabel(input.offerType)],
        ["Amount", amount],
        [
          "Estate commission",
          input.estateCommissionPct != null ? `${input.estateCommissionPct}%` : null,
        ],
        ["Timeline", input.timeline],
        ["Terms", input.terms],
        ["Offer ID", input.id],
      ]),
      [`Listing: ${listingUrl(input.listingId)}`],
    ),
  });
}

export async function notifyNewPhotoRequest(input: {
  id: string;
  listingId: string;
  listingTitle: string;
  listingCity: string;
  businessName: string;
  partnerEmail: string | null;
  items: string;
  note: string | null;
}): Promise<void> {
  await notifyOwner({
    subject: `New photo request from ${input.businessName}: ${input.listingTitle}`,
    replyTo: input.partnerEmail,
    text: bodyWithDashboard(
      detailLines([
        ["Partner", input.businessName],
        ["Partner email", input.partnerEmail],
        ["Listing", input.listingTitle],
        ["City", cityWithCounty(input.listingCity)],
        ["Requested photos", input.items],
        ["Note", input.note],
        ["Photo request ID", input.id],
      ]),
      [`Listing: ${listingUrl(input.listingId)}`],
    ),
  });
}
