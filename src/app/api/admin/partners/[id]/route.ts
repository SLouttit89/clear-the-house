import { requireOwner } from "@/lib/auth";
import { jsonError, jsonOk, readJson } from "@/lib/http";
import { updatePartnerFounding, updatePartnerStatus } from "@/lib/queries";
import { cleanText, isPartnerStatus, isUuid } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireOwner(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Partner not found.", 404);
  const body = await readJson(request);
  if (!body) return jsonError("Send the partner update as JSON.");

  if (typeof body.foundingPartner === "boolean") {
    const updated = await updatePartnerFounding(id, body.foundingPartner);
    if (!updated) return jsonError("Partner not found.", 404);
    return jsonOk({ ok: true });
  }

  const status = cleanText(body.status, 20);
  if (!isPartnerStatus(status)) return jsonError("Choose Pending, Approved, or Rejected.");
  const updated = await updatePartnerStatus(id, status as "pending" | "contacted" | "approved" | "rejected");
  if (!updated) return jsonError("Partner not found.", 404);
  return jsonOk({ ok: true });
}
