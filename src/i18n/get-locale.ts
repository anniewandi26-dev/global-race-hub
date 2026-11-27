import { cache } from "react";
import { cookies, headers } from "next/headers";
import {
  DEFAULT_LOCALE,
  LANG_COOKIE,
  LANG_MANUAL_COOKIE,
  LOCALE_META,
  isLocale,
  type Locale,
} from "@/i18n/config";
import { localeFromAcceptLanguage, localeFromCountry } from "@/i18n/geo";
import { getMessages } from "@/i18n/messages/overlays";
import type { MessageKey } from "@/i18n/messages/en";
import { regionFromCountry } from "@/lib/geo-preferences";
import { isRegionCode, type RegionCode } from "@/lib/regions";

export type Translator = {
  locale: Locale;
  dir: "ltr" | "rtl";
  manual: boolean;
  country: string | null;
  /** Nearest racing region for this IP (ads / feeds / photo priority). */
  homeRegion: RegionCode | null;
  source: string;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  messages: ReturnType<typeof getMessages>;
};

function format(template: string, vars?: Record<string, string | number>) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] != null ? String(vars[key]) : `{${key}}`,
  );
}

export const getLocaleContext = cache(async (): Promise<Translator> => {
  const jar = await cookies();
  const hdrs = await headers();
  const cookieLocale = jar.get(LANG_COOKIE)?.value;
  const headerLocale = hdrs.get("x-posttime-locale");
  const country =
    hdrs.get("x-posttime-country") || jar.get("posttime_country")?.value || null;
  const headerRegion = hdrs.get("x-posttime-region");
  const homeRegion: RegionCode | null =
    (headerRegion && isRegionCode(headerRegion) && headerRegion) ||
    regionFromCountry(country);
  const source =
    hdrs.get("x-posttime-locale-source") ||
    (jar.get(LANG_MANUAL_COOKIE)?.value === "1" ? "manual" : "unknown");
  // Trust middleware: only treat as manual when it actually kept the manual source.
  const manual = source === "manual";

  let locale: Locale = DEFAULT_LOCALE;

  if (manual && isLocale(cookieLocale)) {
    // Manual switch always wins over IP / Accept-Language.
    locale = cookieLocale;
  } else if (isLocale(headerLocale)) {
    locale = headerLocale;
  } else if (country) {
    locale = localeFromCountry(country);
  } else {
    locale = localeFromAcceptLanguage(hdrs.get("accept-language"));
  }

  const messages = getMessages(locale);
  return {
    locale,
    dir: LOCALE_META[locale].dir,
    manual,
    country,
    homeRegion,
    source,
    messages,
    t: (key, vars) => format(messages[key] ?? key, vars),
  };
});
