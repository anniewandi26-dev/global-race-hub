export const CURRENCIES = [
  { code: "USD", symbol: "$", nameEn: "US Dollar", nameZh: "美金", locale: "en-US" },
  { code: "GBP", symbol: "£", nameEn: "British Pound", nameZh: "英镑", locale: "en-GB" },
  { code: "EUR", symbol: "€", nameEn: "Euro", nameZh: "欧元", locale: "de-DE" },
  { code: "HKD", symbol: "HK$", nameEn: "Hong Kong Dollar", nameZh: "港元", locale: "zh-HK" },
  { code: "SGD", symbol: "S$", nameEn: "Singapore Dollar", nameZh: "新元", locale: "en-SG" },
  { code: "AED", symbol: "AED", nameEn: "UAE Dirham", nameZh: "迪拜币", locale: "en-AE" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

/** Units of each currency per 1 USD (display conversion). */
export const USD_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  GBP: 0.79,
  EUR: 0.92,
  HKD: 7.82,
  SGD: 1.34,
  AED: 3.67,
};

export const DEFAULT_CURRENCY: CurrencyCode = "USD";
export const CURRENCY_COOKIE = "posttime_currency";
/** When "1", user pinned a currency — do not overwrite from IP. */
export const CURRENCY_MANUAL_COOKIE = "posttime_currency_manual";

export function isCurrencyCode(value: string): value is CurrencyCode {
  return CURRENCIES.some((c) => c.code === value);
}

export function getCurrency(code: string | null | undefined) {
  const found = CURRENCIES.find((c) => c.code === code);
  return found ?? CURRENCIES[0];
}

/** Localize currency label — Chinese locales get nameZh, everyone else nameEn. */
export function currencyDisplayName(code: string | null | undefined, locale?: string | null) {
  const meta = getCurrency(code);
  if (locale?.startsWith("zh")) return meta.nameZh;
  return meta.nameEn;
}

/** Convert amount stored in USD base → display currency. */
export function fromUsd(amountUsd: number, currency: CurrencyCode) {
  return amountUsd * USD_RATES[currency];
}

/** Convert display currency amount → USD base for wallet math. */
export function toUsd(amount: number, currency: CurrencyCode) {
  return amount / USD_RATES[currency];
}

export function formatMoney(amountUsd: number, currency: CurrencyCode = DEFAULT_CURRENCY) {
  const meta = getCurrency(currency);
  const local = fromUsd(amountUsd, currency);
  return new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(local);
}

/** Short balance for narrow mobile header — e.g. S$13.3k */
export function formatMoneyCompact(amountUsd: number, currency: CurrencyCode = DEFAULT_CURRENCY) {
  const meta = getCurrency(currency);
  const local = fromUsd(amountUsd, currency);
  const abs = Math.abs(local);
  if (abs >= 1_000_000) {
    return `${meta.symbol}${(local / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 10_000) {
    return `${meta.symbol}${(local / 1_000).toFixed(1)}k`;
  }
  return new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(local);
}

export function formatMoneyLocal(amountLocal: number, currency: CurrencyCode) {
  const meta = getCurrency(currency);
  return new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountLocal);
}
