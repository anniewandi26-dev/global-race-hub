import { cache } from "react";
import { cookies, headers } from "next/headers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  CURRENCY_COOKIE,
  CURRENCY_MANUAL_COOKIE,
  DEFAULT_CURRENCY,
  isCurrencyCode,
  type CurrencyCode,
} from "@/lib/currency";
import { currencyFromCountry } from "@/lib/geo-preferences";

/** Deduped per request — header + page share one session lookup. */
export const getSession = cache(async () => getServerSession(authOptions));

/** Manual cookie wins; otherwise IP country → currency (header/cookie). */
export const getDisplayCurrency = cache(async (): Promise<CurrencyCode> => {
  const jar = await cookies();
  const hdrs = await headers();
  const manual = jar.get(CURRENCY_MANUAL_COOKIE)?.value === "1";
  const cookie = jar.get(CURRENCY_COOKIE)?.value;

  if (manual && cookie && isCurrencyCode(cookie)) return cookie;

  const headerCurrency = hdrs.get("x-posttime-currency");
  if (headerCurrency && isCurrencyCode(headerCurrency)) return headerCurrency;

  const country =
    hdrs.get("x-posttime-country") || jar.get("posttime_country")?.value || null;
  if (country) return currencyFromCountry(country);

  if (cookie && isCurrencyCode(cookie)) return cookie;
  return DEFAULT_CURRENCY;
});
