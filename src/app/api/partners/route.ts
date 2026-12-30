import { requireViewer } from "@/lib/auth";
import { jsonError, jsonOk, readJson } from "@/lib/http";
import { notifyNewPartnerApplication } from "@/lib/mail";
import { createPartner } from "@/lib/queries";
import {
  cleanMultiline,
  cleanText,
  isEmail,
  isHttpUrl,
  isPhone,
  isPartnerCapability,
  isSpecialty,
} from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;

  const body = await readJson(request);
  if (!body) return jsonError("Send the application as JSON.");

  const businessName = cleanText(body.businessName, 80);
  const contactName = cleanText(body.contactName, 80);
  const specialty = cleanText(body.specialty, 40);
  const specialties = Array.isArray(body.specialties)
    ? body.specialties.map((value) => cleanText(value, 40)).filter(isPartnerCapability)
    : [];
  const serviceAreas = cleanText(body.serviceAreas, 160);
  const phone = cleanText(body.phone, 20);
  const email = cleanText(body.email, 120).toLowerCase();
  const website = cleanText(body.website, 200);
  const notes = cleanMultiline(body.notes, 2000);

  if (businessName.length < 2) return jsonError("Enter the business name.");
  if (contactName.length < 2) return jsonError("Enter a contact name.");
  if (!isSpecialty(specialty)) return jsonError("Choose a specialty.");
  if (specialties.length === 0) return jsonError("Choose at least one service specialty.");
  if (serviceAreas.length < 3) return jsonError("List Michigan service areas or counties.");
  if (!isPhone(phone) || phone.length < 7) return jsonError("Enter a phone number.");
  if (!isEmail(email)) return jsonError("Enter a valid email.");
  if (!isHttpUrl(website)) return jsonError("Website must start with http:// or https://.");

  try {
    const id = await createPartner({
      businessName,
      contactName,
      specialty,
      specialties,
      serviceAreas,
      phone,
      email,
      website: website || null,
      notes: notes || null,
      applicantSub: viewer.sub,
    });
    await notifyNewPartnerApplication({
      id,
      businessName,
      contactName,
      specialty,
      specialties,
      serviceAreas,
      phone,
      email,
      website: website || null,
      notes: notes || null,
    });
    return jsonOk({ id }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the application.";
    return jsonError(message, 409);
  }
}
