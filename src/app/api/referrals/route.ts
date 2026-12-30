import { jsonError, jsonOk, readJson } from "@/lib/http";
import { notifyNewReferral } from "@/lib/mail";
import { createReferral } from "@/lib/queries";
import { cleanMultiline, cleanText, isEmail, isPhone, isReferralRole } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return jsonError("Send the referral as JSON.");

  const referrerName = cleanText(body.referrerName, 80);
  const firm = cleanText(body.firm, 80);
  const role = cleanText(body.role, 40);
  const email = cleanText(body.email, 120).toLowerCase();
  const phone = cleanText(body.phone, 20);
  const city = cleanText(body.city, 60);
  const timeline = cleanText(body.timeline, 120);
  const notes = cleanMultiline(body.notes, 2000);

  if (referrerName.length < 2) return jsonError("Enter the referrer name.");
  if (firm.length < 2) return jsonError("Enter the firm name.");
  if (!isReferralRole(role)) return jsonError("Choose realtor, probate attorney, or senior-living coordinator.");
  if (!isEmail(email)) return jsonError("Enter a valid email.");
  if (!isPhone(phone) || phone.length < 7) return jsonError("Enter a phone number.");
  if (city.length < 2) return jsonError("Enter the property city.");
  if (timeline.length < 3) return jsonError("Add the timeline.");

  const id = await createReferral({
    referrerName,
    firm,
    role: role as "Realtor" | "Probate attorney" | "Senior-living coordinator",
    email,
    phone,
    city,
    timeline,
    notes: notes || null,
  });
  await notifyNewReferral({
    id,
    referrerName,
    firm,
    role,
    email,
    phone,
    city,
    timeline,
    notes: notes || null,
  });
  return jsonOk({ id }, 201);
}
