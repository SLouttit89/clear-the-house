import {
  cleanMultiline,
  cleanText,
  isCategory,
  isEmail,
  isItemKind,
  isMichiganZip,
  isPhone,
  isPropertyType,
  sniffImageMime,
} from "./validate";

export const MAX_PHOTOS = 6;
export const MAX_PHOTO_BYTES = 1_200_000;

export type ListingFields = {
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
};

export type ParsedPhotos = { mime: string; bytes: Buffer }[];

export function parseItems(raw: FormDataEntryValue | null): ListingFields["items"] | null {
  if (raw == null || raw === "") return [];
  if (typeof raw !== "string" || raw.length > 8000) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length > 12) return null;
    const items: ListingFields["items"] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") return null;
      const row = entry as Record<string, unknown>;
      const name = cleanText(row.name, 80);
      const kind = cleanText(row.kind, 40);
      const details = cleanMultiline(row.details, 240);
      if (!name && !details) continue;
      if (name.length < 2 || !isItemKind(kind)) return null;
      items.push({ name, kind, details: details || null });
    }
    return items;
  } catch {
    return null;
  }
}

export function readListingFields(
  form: FormData,
  options: { requireContact: boolean },
): { ok: true; fields: ListingFields } | { ok: false; error: string } {
  const title = cleanText(form.get("title"), 120);
  const city = cleanText(form.get("city"), 60);
  const zip = cleanText(form.get("zip"), 5);
  const propertyType = cleanText(form.get("propertyType"), 40);
  const propertySize = cleanText(form.get("propertySize"), 80);
  const description = cleanMultiline(form.get("description"), 4000);
  const contactName = cleanText(form.get("contactName"), 80);
  const contactEmail = cleanText(form.get("contactEmail"), 120).toLowerCase();
  const contactPhone = cleanText(form.get("contactPhone"), 20);
  const deadlineRaw = cleanText(form.get("deadline"), 10);
  const categories = form
    .getAll("categories")
    .map((value) => cleanText(value, 40))
    .filter(isCategory);
  const items = parseItems(form.get("items"));
  if (items === null) return { ok: false, error: "Add each item of interest with a name and type." };

  if (title.length < 8) return { ok: false, error: "Give the listing a clear title." };
  if (city.length < 2) return { ok: false, error: "Enter a Michigan city." };
  if (!isMichiganZip(zip)) return { ok: false, error: "Enter a Michigan ZIP code." };
  if (!isPropertyType(propertyType)) return { ok: false, error: "Choose a property type." };
  if (propertySize.length < 2) return { ok: false, error: "Describe the property size." };
  if (categories.length === 0) return { ok: false, error: "Select at least one item category." };
  if (description.length < 20) return { ok: false, error: "Add a short description of the contents." };
  if (deadlineRaw && !/^\d{4}-\d{2}-\d{2}$/.test(deadlineRaw)) {
    return { ok: false, error: "Use a valid deadline date." };
  }

  if (options.requireContact) {
    if (contactName.length < 2) return { ok: false, error: "Enter a contact name." };
    if (!isEmail(contactEmail)) return { ok: false, error: "Enter a valid contact email." };
    if (!isPhone(contactPhone)) return { ok: false, error: "Enter a valid phone number." };
  }

  return {
    ok: true,
    fields: {
      title,
      city,
      zip,
      propertyType,
      propertySize,
      categories,
      deadline: deadlineRaw || null,
      description,
      contactName,
      contactEmail,
      contactPhone: contactPhone || null,
      items,
    },
  };
}

export async function readListingPhotos(
  form: FormData,
  options: { maxCount: number },
): Promise<{ ok: true; photos: ParsedPhotos } | { ok: false; error: string }> {
  const files = form.getAll("photos").filter((value): value is File => value instanceof File && value.size > 0);
  if (files.length > options.maxCount) {
    return { ok: false, error: `Upload up to ${options.maxCount} photo${options.maxCount === 1 ? "" : "s"}.` };
  }
  const photos: ParsedPhotos = [];
  for (const file of files) {
    if (file.size > MAX_PHOTO_BYTES) return { ok: false, error: "Each photo must be under 1.2 MB." };
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = sniffImageMime(bytes);
    if (!mime) return { ok: false, error: "Photos must be JPEG, PNG, or WebP images." };
    photos.push({ mime, bytes });
  }
  return { ok: true, photos };
}
