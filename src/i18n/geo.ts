import type { Locale } from "@/i18n/config";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";

/** ISO country / territory → POSTTIME locale (36-language world map). */
export const COUNTRY_TO_LOCALE: Record<string, Locale> = {
  US: "en",
  GB: "en",
  IE: "en",
  AU: "en",
  NZ: "en",
  CA: "en",
  ZA: "en",
  IS: "en",
  CN: "zh-CN",
  // Singapore: English is the working language (not Mandarin by default).
  SG: "en",
  // Malaysia: national language is Malay — never force Chinese from IP.
  MY: "ms",
  TW: "zh-TW",
  HK: "zh-TW",
  MO: "zh-TW",
  JP: "ja",
  KR: "ko",
  ES: "es",
  MX: "es",
  AR: "es",
  CL: "es",
  CO: "es",
  PE: "es",
  VE: "es",
  EC: "es",
  UY: "es",
  PY: "es",
  BO: "es",
  CR: "es",
  PA: "es",
  GT: "es",
  DO: "es",
  CU: "es",
  FR: "fr",
  MC: "fr",
  SN: "fr",
  CI: "fr",
  LU: "fr",
  DE: "de",
  AT: "de",
  LI: "de",
  CH: "de",
  BE: "nl",
  IT: "it",
  PT: "pt",
  BR: "pt",
  AO: "pt",
  MZ: "pt",
  RU: "ru",
  KZ: "ru",
  BY: "ru",
  KG: "ru",
  UA: "uk",
  PL: "pl",
  CZ: "cs",
  SK: "cs",
  HU: "hu",
  RO: "ro",
  MD: "ro",
  BG: "bg",
  NL: "nl",
  SE: "sv",
  DK: "da",
  FI: "fi",
  NO: "no",
  AE: "ar",
  SA: "ar",
  EG: "ar",
  QA: "ar",
  KW: "ar",
  BH: "ar",
  OM: "ar",
  JO: "ar",
  MA: "ar",
  DZ: "ar",
  TN: "ar",
  IQ: "ar",
  LB: "ar",
  LY: "ar",
  YE: "ar",
  SD: "ar",
  IN: "hi",
  TH: "th",
  VN: "vi",
  ID: "id",
  BN: "ms",
  PH: "tl",
  BD: "bn",
  PK: "ur",
  TR: "tr",
  GR: "el",
  CY: "el",
  IL: "he",
  IR: "fa",
  AF: "fa",
  KE: "sw",
  TZ: "sw",
  UG: "sw",
  RW: "sw",
};

export function localeFromCountry(countryCode: string | null | undefined): Locale {
  if (!countryCode) return DEFAULT_LOCALE;
  const code = countryCode.trim().toUpperCase();
  if (code === "XX" || code === "T1") return DEFAULT_LOCALE;
  return COUNTRY_TO_LOCALE[code] ?? DEFAULT_LOCALE;
}

export function isPrivateIp(ip: string) {
  const v = ip.trim().toLowerCase();
  if (!v) return true;
  if (v === "127.0.0.1" || v === "::1" || v === "0.0.0.0" || v === "localhost") return true;
  if (v.startsWith("192.168.") || v.startsWith("10.") || v.startsWith("127.")) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(v)) return true;
  if (v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true;
  return false;
}

export function localeFromAcceptLanguage(header: string | null): Locale {
  if (!header) return DEFAULT_LOCALE;
  const parts = header.split(",").map((p) => {
    const [tag, qPart] = p.trim().split(";");
    const q = qPart?.startsWith("q=") ? Number(qPart.slice(2)) : 1;
    return { tag: tag.trim(), q: Number.isFinite(q) ? q : 1 };
  });
  parts.sort((a, b) => b.q - a.q);

  for (const { tag: raw } of parts) {
    if (isLocale(raw)) return raw;
    const short = raw.toLowerCase();
    if (short.startsWith("zh-hans") || short === "zh-cn" || short === "zh-sg") return "zh-CN";
    if (
      short.startsWith("zh-hant") ||
      short === "zh-tw" ||
      short === "zh-hk" ||
      short === "zh-mo"
    ) {
      return "zh-TW";
    }
    if (short.startsWith("zh")) return "zh-CN";
    const base = raw.split("-")[0]?.toLowerCase();
    const hit = (
      [
        "en",
        "ja",
        "ko",
        "es",
        "fr",
        "de",
        "it",
        "pt",
        "ru",
        "ar",
        "hi",
        "th",
        "vi",
        "id",
        "ms",
        "tr",
        "pl",
        "nl",
        "sv",
        "da",
        "fi",
        "no",
        "cs",
        "hu",
        "ro",
        "uk",
        "el",
        "he",
        "fa",
        "bn",
        "ur",
        "sw",
        "tl",
        "bg",
      ] as const
    ).find((l) => l === base);
    if (hit) return hit;
  }
  return DEFAULT_LOCALE;
}

type GeoResult = { country: string | null; source: string };

const GEO_TIMEOUT_MS = 700;

async function readCountryText(url: string): Promise<string | null> {
  const res = await fetch(url, {
    headers: { Accept: "application/json,text/plain" },
    cache: "no-store",
    signal: AbortSignal.timeout(GEO_TIMEOUT_MS),
  });
  if (!res.ok) return null;
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const data = (await res.json()) as Record<string, unknown>;
    const code = data.country_code || data.countryCode || data.country;
    if (typeof code === "string" && /^[A-Za-z]{2}$/.test(code)) return code.toUpperCase();
    return null;
  }
  const text = (await res.text()).trim().toUpperCase();
  return /^[A-Z]{2}$/.test(text) ? text : null;
}

async function readIpWho(url: string): Promise<string | null> {
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(GEO_TIMEOUT_MS),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { country_code?: string; success?: boolean };
  if (data.success === false) return null;
  if (data.country_code && /^[A-Za-z]{2}$/.test(data.country_code)) {
    return data.country_code.toUpperCase();
  }
  return null;
}

/** Resolve country for a specific IP, or for this machine's public egress IP. */
export async function lookupCountry(ip?: string | null): Promise<GeoResult> {
  const jobs: Array<Promise<{ country: string; source: string }>> = [];

  if (ip && !isPrivateIp(ip)) {
    jobs.push(
      readCountryText(`https://ipapi.co/${ip}/country_code/`).then((c) => {
        if (!c) throw new Error("miss");
        return { country: c, source: "ipapi" };
      }),
      readIpWho(`https://ipwho.is/${ip}`).then((c) => {
        if (!c) throw new Error("miss");
        return { country: c, source: "ipwho" };
      }),
    );
  }

  jobs.push(
    readCountryText("https://ipapi.co/country_code/").then((c) => {
      if (!c) throw new Error("miss");
      return { country: c, source: "ipapi-self" };
    }),
    readIpWho("https://ipwho.is/").then((c) => {
      if (!c) throw new Error("miss");
      return { country: c, source: "ipwho-self" };
    }),
  );

  try {
    return await Promise.any(jobs);
  } catch {
    return { country: null, source: "none" };
  }
}
