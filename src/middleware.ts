import { NextResponse, type NextRequest } from "next/server";
import {
  VISITOR_COOKIE,
  createVisitorSessionValue,
  sessionCookieOptions,
  visitorIdFromSession,
} from "@/lib/session";

export async function middleware(request: NextRequest) {
  const existing = request.cookies.get(VISITOR_COOKIE)?.value;
  if (await visitorIdFromSession(existing)) {
    return NextResponse.next();
  }

  const token = await createVisitorSessionValue();
  if (!token) return NextResponse.next();

  const requestHeaders = new Headers(request.headers);
  const current = request.headers.get("cookie");
  requestHeaders.set("cookie", current ? `${current}; ${VISITOR_COOKIE}=${token}` : `${VISITOR_COOKIE}=${token}`);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.cookies.set(VISITOR_COOKIE, token, {
    ...sessionCookieOptions(request.url),
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/health).*)"],
};
