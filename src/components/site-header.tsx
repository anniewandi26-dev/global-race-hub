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
  const autoLabel = country
    ? `${t("common.languageAuto")} · ${country}`
    : t("common.languageAuto");
  const autoLabelShort = country
    ? `IP · ${country}`
    : t("common.languageAuto");

  const navItems = [
    { href: "/races", label: t("nav.cards") },
    { href: "/betting", label: t("nav.bet"), accent: true },
    { href: "/deposit", label: t("nav.deposit"), accent: true },
    { href: "/calendar", label: t("nav.calendar") },
    { href: "/desk", label: t("nav.desk") },
    { href: "/jockeys", label: t("nav.jockeys") },
    { href: "/trainers", label: t("nav.trainers") },
    { href: "/news", label: t("nav.news") },
  ];

  const balanceFull =
    session?.user != null ? formatMoney(session.user.balance ?? 0, currency) : null;
  const balanceCompact =
    session?.user != null
      ? formatMoneyCompact(session.user.balance ?? 0, currency)
      : null;

  return (
    <header className="sticky top-0 z-[80] border-b border-line/80 bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
        <Link href="/" className="group min-w-0 shrink truncate">
          <span className="font-display text-lg font-semibold tracking-tight text-turf sm:text-2xl">
            {BRAND_NAME}
          </span>
          <span className="ml-2 hidden text-[11px] uppercase tracking-[0.22em] text-ink-muted xl:inline">
            {t("nav.globalRacing")}
          </span>
        </Link>

        {/* Desktop / tablet nav */}
        <nav className="hidden items-center gap-1 text-sm lg:flex lg:gap-2">
          <LanguageSwitcher
            value={locale}
            manual={manual}
            label={t("nav.language")}
            autoLabel={autoLabel}
          />
          <CurrencySwitcher value={currency} locale={locale} />
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                item.accent
                  ? "rounded-md px-2 py-1.5 font-medium text-silk hover:text-turf"
                  : "rounded-md px-2 py-1.5 text-ink hover:text-turf"
              }
            >
              {item.label}
            </Link>
          ))}
          {session?.user ? (
            <>
              <Link
                href="/account"
                className="rounded-md px-2 py-1.5 font-medium text-turf hover:bg-turf/5"
              >
                {balanceFull}
              </Link>
              <Link
                href="/api/auth/signout"
                className="rounded-md px-2 py-1.5 text-ink-muted hover:text-ink"
              >
                {t("nav.signOut")}
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-turf px-3 py-1.5 text-sm font-medium text-white hover:bg-turf-mid"
            >
              {t("nav.signIn")}
            </Link>
          )}
        </nav>

        {/* Mobile: logo · compact balance · menu (lang/currency live in drawer) */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          {session?.user && balanceCompact ? (
            <Link
              href="/deposit"
              title={balanceFull ?? undefined}
              className="max-w-[6.5rem] truncate rounded-full bg-turf/5 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-turf"
            >
              {balanceCompact}
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-turf px-3 py-1.5 text-xs font-semibold text-white"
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
            prefsTitle={t("nav.language")}
            prefs={
              <>
                <LanguageSwitcher
                  value={locale}
                  manual={manual}
                  label={t("nav.language")}
                  autoLabel={autoLabelShort}
                  compact
                />
                <CurrencySwitcher value={currency} locale={locale} compact />
              </>
            }
          />
        </div>
      </div>
    </header>
  );
}
