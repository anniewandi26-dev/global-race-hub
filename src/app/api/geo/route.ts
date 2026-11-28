import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import {
  DEFAULT_LOCALE,
  LANG_COOKIE,
  LANG_MANUAL_COOKIE,
  LOCALE_META,
  isLocale,
  type Locale,
} from "@/i18n/config";
import { localeFromCountry } from "@/i18n/geo";
import { getMessages } from "@/i18n/messages/overlays";
import { CURRENCY_COOKIE, CURRENCY_MANUAL_COOKIE, isCurrencyCode } from "@/lib/currency";
import { currencyFromCountry, regionFromCountry } from "@/lib/geo-preferences";
import { isRegionCode } from "@/lib/regions";

export async function GET() {
  const jar = await cookies();
  const hdrs = await headers();
  const country = hdrs.get("x-posttime-country") || jar.get("posttime_country")?.value || null;
  const source =
    hdrs.get("x-posttime-locale-source") ||
    (jar.get(LANG_MANUAL_COOKIE)?.value === "1" ? "manual" : "unknown");
  const manual = source === "manual";
  const headerLocale = hdrs.get("x-posttime-locale");
  const cookieLocale = jar.get(LANG_COOKIE)?.value;
  const locale: Locale =
    (manual && isLocale(cookieLocale) && cookieLocale) ||
    (isLocale(headerLocale) && headerLocale) ||
    (country ? localeFromCountry(country) : null) ||
    (isLocale(cookieLocale) && cookieLocale) ||
    DEFAULT_LOCALE;

  const headerRegion = hdrs.get("x-posttime-region");
  const homeRegion =
    (headerRegion && isRegionCode(headerRegion) && headerRegion) ||
    regionFromCountry(country);

  const currencyManual = jar.get(CURRENCY_MANUAL_COOKIE)?.value === "1";
  const headerCurrency = hdrs.get("x-posttime-currency");
  const currency =
    (headerCurrency && isCurrencyCode(headerCurrency) && headerCurrency) ||
    (currencyManual && isCurrencyCode(jar.get(CURRENCY_COOKIE)?.value || "")
      ? jar.get(CURRENCY_COOKIE)!.value
      : currencyFromCountry(country));

  const messages = getMessages(locale);

  return NextResponse.json({
    country,
    homeRegion,
    currency,
    currencyManual,
    source,
    locale,
    localeName: LOCALE_META[locale].native,
    manual,
    labels: {
      "safari.cta": messages["safari.cta"],
    },
    tip: manual
      ? "Manual language is on. Choose Auto in the Language menu to follow IP again."
      : "Auto mode: language, ads, feeds, and currency follow IP country.",
  });
}
