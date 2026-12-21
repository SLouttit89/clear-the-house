const CITY_COUNTIES: Record<string, string> = {
  holly: "Oakland",
  fenton: "Genesee",
  "grand blanc": "Genesee",
  brighton: "Livingston",
  howell: "Livingston",
  flint: "Genesee",
  pontiac: "Oakland",
  "ann arbor": "Washtenaw",
  lansing: "Ingham",
  detroit: "Wayne",
  troy: "Oakland",
  novi: "Oakland",
  "clarkston": "Oakland",
  "lake orion": "Oakland",
  "rochester hills": "Oakland",
  "white lake": "Oakland",
  "milford": "Oakland",
  "south lyon": "Oakland",
  "hartland": "Livingston",
  "pinckney": "Livingston",
  "brighton township": "Livingston",
};

export const FIRST_DIBS_HOURS = 48;

export function countyForCity(city: string): string | null {
  return CITY_COUNTIES[city.trim().toLowerCase()] ?? null;
}

export function partnerCoversListing(serviceAreas: string, city: string): boolean {
  const haystack = serviceAreas.toLowerCase();
  const county = countyForCity(city);
  if (haystack.includes(city.trim().toLowerCase())) return true;
  if (county && haystack.includes(county.toLowerCase())) return true;
  return false;
}

export function firstDibsEndsAt(createdAt: string): Date {
  return new Date(new Date(createdAt).getTime() + FIRST_DIBS_HOURS * 60 * 60 * 1000);
}

export function firstDibsActive(createdAt: string, now = new Date()): boolean {
  return firstDibsEndsAt(createdAt).getTime() > now.getTime();
}
