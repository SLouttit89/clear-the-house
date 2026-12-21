import { NextResponse } from "next/server";
import { jsonError, readJson } from "@/lib/http";
import {
  OWNER_COOKIE,
  createOwnerSessionValue,
  ownerPasswordConfigured,
  passwordsMatch,
  sessionCookieOptions,
} from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!ownerPasswordConfigured()) {
    return jsonError("Owner sign-in is not configured.", 503);
  }
  const body = await readJson(request);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!password || !(await passwordsMatch(password))) {
    return jsonError("That owner password is not correct.", 401);
  }
  const token = await createOwnerSessionValue();
  if (!token) return jsonError("Owner sessions are not configured.", 503);

  const response = NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
  response.cookies.set(OWNER_COOKIE, token, {
    ...sessionCookieOptions(request.url),
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
