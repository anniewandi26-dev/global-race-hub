import type { CurrencyCode } from "@/lib/currency";
import { REGIONS, type RegionCode } from "@/lib/regions";

/** Visitor country → nearest POSTTIME racing region. */
export const COUNTRY_TO_REGION: Record<string, RegionCode> = {
  US: "usa",
  CA: "usa",
  MX: "usa",
  PR: "usa",
  GB: "france",
  IE: "france",
  FR: "france",
  BE: "france",
  CH: "france",
  LU: "france",
  MC: "france",
  DE: "france",
  AT: "france",
  NL: "france",
  IT: "france",
  ES: "france",
  PT: "france",
  AE: "dubai",
  SA: "dubai",
  QA: "dubai",
  KW: "dubai",
  BH: "dubai",
  OM: "dubai",
  EG: "dubai",
  JO: "dubai",
  SG: "singapore",
  MY: "singapore",
  ID: "singapore",
  TH: "singapore",
  VN: "singapore",
  PH: "singapore",
  BN: "singapore",
  AU: "singapore",
  NZ: "singapore",
  MO: "macau",
  HK: "macau",
  CN: "macau",
  TW: "macau",
  JP: "macau",
  KR: "macau",
};

/** Visitor country → display currency (POSTTIME wallet set). */
export const COUNTRY_TO_CURRENCY: Record<string, CurrencyCode> = {
  US: "USD",
  CA: "USD",
  MX: "USD",
  PR: "USD",
  GB: "GBP",
  IE: "EUR",
  FR: "EUR",
  DE: "EUR",
  AT: "EUR",
  NL: "EUR",
  BE: "EUR",
  IT: "EUR",
  ES: "EUR",
  PT: "EUR",
  FI: "EUR",
  LU: "EUR",
  MC: "EUR",
  AE: "AED",
  SA: "AED",
  QA: "AED",
  KW: "AED",
  BH: "AED",
  OM: "AED",
  SG: "SGD",
  MY: "SGD",
  ID: "SGD",
  BN: "SGD",
  AU: "SGD",
  NZ: "SGD",
  HK: "HKD",
  MO: "HKD",
  CN: "HKD",
  TW: "HKD",
};

/** Neighbor order after the home region (for carousels / grids). */
const REGION_FALLBACK: Record<RegionCode, RegionCode[]> = {
  usa: ["dubai", "france", "singapore", "macau"],
  dubai: ["france", "usa", "singapore", "macau"],
  france: ["dubai", "usa", "singapore", "macau"],
  singapore: ["macau", "dubai", "france", "usa"],
  macau: ["singapore", "dubai", "france", "usa"],
};

export function regionFromCountry(country: string | null | undefined): RegionCode | null {
  if (!country) return null;
  return COUNTRY_TO_REGION[country.trim().toUpperCase()] ?? null;
}

export function currencyFromCountry(country: string | null | undefined): CurrencyCode {
  if (!country) return "USD";
  return COUNTRY_TO_CURRENCY[country.trim().toUpperCase()] ?? "USD";
}

/** Regions ordered with the visitor's home region first. */
export function regionsForHome(home: RegionCode | null | undefined) {
  if (!home) return [...REGIONS];
  const rest = REGION_FALLBACK[home] ?? REGIONS.map((r) => r.code).filter((c) => c !== home);
  const codes = [home, ...rest.filter((c) => c !== home)];
  return codes
    .map((code) => REGIONS.find((r) => r.code === code))
    .filter((r): r is (typeof REGIONS)[number] => Boolean(r));
}

/** Stable sort: home region items first, then original relative order. */
export function preferHomeRegion<T extends { region: string }>(
  items: T[],
  home: RegionCode | null | undefined,
): T[] {
  if (!home) return items;
  const homeItems: T[] = [];
  const other: T[] = [];
  for (const item of items) {
    if (item.region === home) homeItems.push(item);
    else other.push(item);
  }
  return [...homeItems, ...other];
}
