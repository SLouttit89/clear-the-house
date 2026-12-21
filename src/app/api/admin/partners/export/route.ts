import { requireOwner } from "@/lib/auth";
import { listPartners } from "@/lib/queries";
import { csvEscape } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireOwner(request);
  if (identity instanceof Response) return identity;
  const partners = await listPartners();
  const header = [
    "business_name",
    "contact_name",
    "specialty",
    "service_areas",
    "phone",
    "email",
    "website",
    "notes",
    "status",
    "sample",
    "created_at",
  ];
  const lines = [
    header.join(","),
    ...partners.map((partner) =>
      [
        partner.business_name,
        partner.contact_name,
        partner.specialty,
        partner.service_areas,
        partner.phone,
        partner.email,
        partner.website ?? "",
        partner.notes ?? "",
        partner.status,
        partner.is_sample ? "yes" : "no",
        partner.created_at,
      ]
        .map((value) => csvEscape(String(value)))
        .join(","),
    ),
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="founding-partners.csv"',
      "cache-control": "private, no-store",
    },
  });
}
