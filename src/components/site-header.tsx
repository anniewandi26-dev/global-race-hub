import Link from "next/link";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { LanguageSwitcher } from "@/components/language-switcher";
import { MobileNav } from "@/components/mobile-nav";
import { BRAND_NAME } from "@/lib/brand";
import { formatMoney, formatMoneyCompact } from "@/lib/currency";
import { getLocaleContext } from "@/i18n/get-locale";
import { getDisplayCurrency, getSession } from "@/lib/session";

export async function SiteHeader() {
  const [session, currency, localeCtx] = await Promise.all([
    getSession(),
    getDisplayCurrency(),
    getLocaleContext(),
  ]);
  const { t, locale, manual, country } = localeCtx;
  const autoLabelShort = country ? country : t("common.languageAuto");

  const navItems = [
    { href: "/races", label: t("nav.cards"), accent: true },
    { href: "/betting", label: t("nav.bet"), accent: true },
    { href: "/deposit", label: t("nav.deposit"), accent: true },
    { href: "/calendar", label: t("nav.calendar") },
    { href: "/desk", label: t("nav.desk") },
    { href: "/jockeys", label: t("nav.jockeys") },
    { href: "/trainers", label: t("nav.trainers") },
    { href: "/news", label: t("nav.news") },
    { href: "/account", label: t("footer.wallet") },
  ];

  const balanceFull =
    session?.user != null ? formatMoney(session.user.balance ?? 0, currency) : null;
  const balanceCompact =
    session?.user != null
      ? formatMoneyCompact(session.user.balance ?? 0, currency)
      : null;

  return (
    <header className="relative z-[80] flex-shrink-0 border-b border-line/80 bg-panel/90 backdrop-blur-md [-webkit-backdrop-filter:blur(12px)]">
      <div className="flex h-12 items-center justify-between gap-1.5 px-2.5 pt-[env(safe-area-inset-top,0px)] sm:px-3">
        <Link href="/" className="min-w-0 shrink truncate">
          <span className="font-display text-[1.05rem] font-semibold tracking-tight text-gold-light">
            {BRAND_NAME}
          </span>
        </Link>

        <div className="flex min-w-0 shrink-0 items-center gap-1">
          <LanguageSwitcher
            value={locale}
            manual={manual}
            label={t("nav.language")}
            autoLabel={autoLabelShort}
            header
          />
          {session?.user && balanceCompact ? (
            <Link
              href="/deposit"
              title={balanceFull ?? undefined}
              className="max-w-[4.75rem] truncate rounded-full bg-turf/5 px-2 py-1 text-[11px] font-semibold tabular-nums text-turf"
            >
              {balanceCompact}
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-turf-mid px-2 py-1 text-[11px] font-semibold text-white"
            >
              {t("nav.signIn")}
            </Link>
          )}
          <MobileNav
            items={navItems}
            menuLabel={t("nav.menu")}
            closeLabel={t("nav.closeMenu")}
            accountHref={session?.user ? "/account" : undefined}
            accountLabel={balanceFull ?? undefined}
            authHref="/login"
            authLabel={t("nav.signIn")}
            prefsTitle={t("nav.currency")}
            prefs={
              <CurrencySwitcher value={currency} locale={locale} compact />
            }
          />
        </div>
      </div>
    </header>
  );
}
