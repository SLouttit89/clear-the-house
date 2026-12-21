export function siteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://letsclearthehouse.com").trim();
  return raw.replace(/\/$/, "") || "https://letsclearthehouse.com";
}
