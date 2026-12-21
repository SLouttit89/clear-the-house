const OWNER_COOKIE = "cth_owner";
const VISITOR_COOKIE = "cth_visitor";
const OWNER_TTL_SECONDS = 60 * 60 * 24 * 7;

export { OWNER_COOKIE, VISITOR_COOKIE };

function sessionSecret(): string {
  const configured = (process.env.SESSION_SECRET ?? "").trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === "production" || (process.env.RENDER ?? "").trim() !== "") {
    return "";
  }
  return "clear-the-house-local-session";
}

function ownerPassword(): string {
  return (process.env.OWNER_PASSWORD ?? "").trim();
}

export function ownerPasswordConfigured(): boolean {
  return ownerPassword() !== "";
}

function bytesToBase64Url(bytes: ArrayBuffer): string {
  const view = new Uint8Array(bytes);
  let binary = "";
  for (const value of view) binary += String.fromCharCode(value);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function timingSafeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return mismatch === 0;
}

async function hmac(value: string): Promise<string | null> {
  const secret = sessionSecret();
  if (!secret) return null;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return bytesToBase64Url(signature);
}

export async function passwordsMatch(input: string): Promise<boolean> {
  const expected = ownerPassword();
  if (!expected) return false;
  const left = await hmac(`password:${input}`);
  const right = await hmac(`password:${expected}`);
  if (!left || !right) return false;
  return timingSafeEqual(left, right);
}

export async function createOwnerSessionValue(): Promise<string | null> {
  const expires = Math.floor(Date.now() / 1000) + OWNER_TTL_SECONDS;
  const payload = `owner.v1.${expires}`;
  const signature = await hmac(payload);
  return signature ? `${payload}.${signature}` : null;
}

export async function ownerSessionValid(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "owner" || parts[1] !== "v1") return false;
  const expires = Number(parts[2]);
  if (!Number.isFinite(expires) || expires * 1000 < Date.now()) return false;
  const signature = await hmac(`owner.v1.${parts[2]}`);
  return Boolean(signature && timingSafeEqual(signature, parts[3] ?? ""));
}

export async function createVisitorSessionValue(id = crypto.randomUUID()): Promise<string | null> {
  const payload = `visitor.v1.${id}`;
  const signature = await hmac(payload);
  return signature ? `${payload}.${signature}` : null;
}

export async function visitorIdFromSession(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "visitor" || parts[1] !== "v1") return null;
  const id = parts[2] ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const signature = await hmac(`visitor.v1.${id}`);
  if (!signature || !timingSafeEqual(signature, parts[3] ?? "")) return null;
  return id;
}

export function cookieSecure(requestUrl?: string): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  if (!requestUrl) return true;
  try {
    const host = new URL(requestUrl).hostname;
    return host !== "localhost" && host !== "127.0.0.1";
  } catch {
    return true;
  }
}

export function sessionCookieOptions(requestUrl?: string) {
  return {
    httpOnly: true,
    secure: cookieSecure(requestUrl),
    sameSite: "lax" as const,
    path: "/",
  };
}

export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}
