import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_LOCALE,
  LANG_COOKIE,
  LANG_MANUAL_COOKIE,
  isLocale,
  type Locale,
} from "@/i18n/config";
import {
  isPrivateIp,
  localeFromAcceptLanguage,
  localeFromCountry,
  lookupCountry,
} from "@/i18n/geo";
import { CURRENCY_COOKIE, CURRENCY_MANUAL_COOKIE } from "@/lib/currency";
import { currencyFromCountry, regionFromCountry } from "@/lib/geo-preferences";

const COUNTRY_COOKIE = "posttime_country";

/** Per-IP cache — never reuse one visitor's country for everyone. */
const geoCache = new Map<string, { country: string | null; source: string; at: number }>();
const GEO_CACHE_MS = 5 * 60 * 1000;

function clientIp(req: NextRequest) {
  // Cloudflare / common proxies — prefer the true visitor IP.
  for (const key of [
    "cf-connecting-ip",
    "true-client-ip",
    "x-real-ip",
  ] as const) {
    const v = req.headers.get(key)?.trim();
    if (v) return v;
  }
  const xf = req.headers.get("x-forwarded-for");
  if (xf) {
    const first = xf.split(",")[0]?.trim() ?? "";
    if (first) return first;
  }
  const anyReq = req as NextRequest & { ip?: string };
  return anyReq.ip ?? "";
}

function edgeCountry(req: NextRequest): string | null {
  const raw =
    req.headers.get("cf-ipcountry") ||
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("cloudfront-viewer-country") ||
    req.headers.get("x-country-code");
  if (!raw) return null;
  const code = raw.trim().toUpperCase();
  // Cloudflare uses XX for unknown
  if (!/^[A-Z]{2}$/.test(code) || code === "XX" || code === "T1") return null;
  return code;
}

async function detectCountry(
  req: NextRequest,
  forceRefresh = false,
): Promise<{ country: string | null; source: string }> {
  const fromEdge = edgeCountry(req);
  if (fromEdge) {
    return { country: fromEdge, source: "edge" };
  }

  const ip = clientIp(req);
  const hasPublicIp = Boolean(ip && !isPrivateIp(ip));
  const cacheKey = hasPublicIp ? ip : "egress";
  const cached = geoCache.get(cacheKey);
  if (!forceRefresh && cached && Date.now() - cached.at < GEO_CACHE_MS) {
    return { country: cached.country, source: `${cached.source}-cache` };
  }

  // Live IP always wins over a sticky country cookie (cookie is fallback only).
  const geo = await lookupCountry(hasPublicIp ? ip : null);
  if (geo.country) {
    geoCache.set(cacheKey, { ...geo, at: Date.now() });
    return geo;
  }

  if (cached?.country) {
    return { country: cached.country, source: `${cached.source}-stale` };
  }

  if (!forceRefresh) {
    const cookieCountry = req.cookies.get(COUNTRY_COOKIE)?.value?.trim().toUpperCase();
    if (cookieCountry && /^[A-Z]{2}$/.test(cookieCountry) && cookieCountry !== "XX") {
      return { country: cookieCountry, source: "cookie" };
    }
  }

  return { country: null, source: geo.source || "none" };
}

async function resolveLocale(
  req: NextRequest,
  opts: { forceAuto: boolean; forceRefresh: boolean },
): Promise<{
  locale: Locale;
  country: string | null;
  source: string;
  manual: boolean;
}> {
  const cookieManual = req.cookies.get(LANG_MANUAL_COOKIE)?.value === "1";
  const cookieLocale = req.cookies.get(LANG_COOKIE)?.value;
  const geo = await detectCountry(req, opts.forceRefresh || opts.forceAuto);

  // ?lang=auto re-enters IP mode once; otherwise a manual cookie always wins.
  const manual = cookieManual && !opts.forceAuto;

  if (manual && isLocale(cookieLocale)) {
    return {
      locale: cookieLocale,
      country: geo.country ?? req.cookies.get(COUNTRY_COOKIE)?.value ?? null,
      source: "manual",
      manual: true,
    };
  }

  let locale: Locale = DEFAULT_LOCALE;
  let source = geo.source;

  if (geo.country) {
    locale = localeFromCountry(geo.country);
    source = `ip:${geo.source}:${geo.country}`;
  } else {
    locale = localeFromAcceptLanguage(req.headers.get("accept-language"));
    source = "accept-language";
  }

  if (!isLocale(locale)) locale = DEFAULT_LOCALE;
  return { locale, country: geo.country, source, manual: false };
}

export async function middleware(req: NextRequest) {
  // Language switch API sets its own cookies — do not overwrite them here.
  if (req.nextUrl.pathname === "/api/language") {
    return NextResponse.next();
  }

  const forceAuto = req.nextUrl.searchParams.get("lang") === "auto";
  const { locale, country, source, manual } = await resolveLocale(req, {
    forceAuto,
    forceRefresh: forceAuto,
  });

  const homeRegion = regionFromCountry(country);
  const currencyManual = req.cookies.get(CURRENCY_MANUAL_COOKIE)?.value === "1";
  const currency = currencyManual
    ? req.cookies.get(CURRENCY_COOKIE)?.value || currencyFromCountry(country)
    : currencyFromCountry(country);

  const secure =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";

  // One-shot: strip ?lang=auto so it cannot keep overriding a later manual pick.
  let res: NextResponse;
  if (forceAuto) {
    const clean = req.nextUrl.clone();
    clean.searchParams.delete("lang");
    res = NextResponse.redirect(clean);
  } else {
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-posttime-locale", locale);
    if (country) requestHeaders.set("x-posttime-country", country);
    requestHeaders.set("x-posttime-locale-source", source);
    if (homeRegion) requestHeaders.set("x-posttime-region", homeRegion);
    requestHeaders.set("x-posttime-currency", currency);
    res = NextResponse.next({ request: { headers: requestHeaders } });
  }

  // Auto mode: always stamp cookies from the latest IP match.
  if (!manual) {
    res.cookies.set(LANG_COOKIE, locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure,
    });
    res.cookies.set(LANG_MANUAL_COOKIE, "0", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure,
    });
    if (country) {
      res.cookies.set(COUNTRY_COOKIE, country, {
        path: "/",
        maxAge: 60 * 60 * 6,
        sameSite: "lax",
        secure,
      });
    }
  }

  // Currency follows IP until the user picks one in the switcher.
  if (!currencyManual) {
    res.cookies.set(CURRENCY_COOKIE, currency, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure,
    });
    res.cookies.set(CURRENCY_MANUAL_COOKIE, "0", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure,
    });
  }

  res.headers.set("x-posttime-locale", locale);
  if (country) res.headers.set("x-posttime-country", country);
  res.headers.set("x-posttime-locale-source", source);
  if (homeRegion) res.headers.set("x-posttime-region", homeRegion);
  res.headers.set("x-posttime-currency", currency);
  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|racing/|jockeys/|trainers/|landmarks/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
