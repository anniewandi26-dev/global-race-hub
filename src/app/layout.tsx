import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { EnsureIpLocale } from "@/components/ensure-ip-locale";
import { EntrySplash } from "@/components/entry-splash";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { PhoneShell } from "@/components/phone-shell";
import { RegisterPromo } from "@/components/register-promo";
import { SafariGate } from "@/components/safari-gate";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Providers } from "@/components/providers";
import { getLocaleContext } from "@/i18n/get-locale";
import { BRAND_NAME } from "@/lib/brand";
import { DEVICE } from "@/lib/device";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
  fallback: ["Georgia", "Times New Roman", "serif"],
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: false,
  adjustFontFallback: true,
  fallback: ["system-ui", "Segoe UI", "sans-serif"],
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND_NAME} — Global racing`,
    template: `%s · ${BRAND_NAME}`,
  },
  description: "Worldwide horse racing news and betting for USA, Dubai, France, Singapore, and Macau.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: BRAND_NAME,
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
    "mobile-web-app-capable": "yes",
  },
};

/** Tuned for iPhone 17 Pro Max (440 × 956 @3×). */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#0b1210",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, dir, manual, country, t } = await getLocaleContext();

  return (
    <html lang={locale} dir={dir}>
      <body className={`${fraunces.variable} ${manrope.variable} antialiased`}>
        <Providers>
          <PhoneShell>
            <EnsureIpLocale manual={manual} locale={locale} country={country} />
            <SafariGate cta={t("safari.cta")} />
            <EntrySplash
              startLabel={t("splash.start")}
              loadingLabel={t("splash.loading")}
              enterLabel={t("splash.enter")}
            />
            <RegisterPromo
              eyebrow={t("promo.eyebrow")}
              title={t("promo.title")}
              amountLabel={t("promo.amount")}
              amountHint={t("promo.amountHint")}
              body={t("promo.body")}
              step1={t("promo.step1")}
              step2={t("promo.step2")}
              step3={t("promo.step3")}
              cta={t("promo.cta")}
              later={t("promo.later")}
              closeLabel={t("promo.close")}
            />
            <SiteHeader />
            <div className="phone-shell-scroll">
              <main>{children}</main>
              <SiteFooter />
            </div>
            <MobileTabBar
              homeLabel={t("nav.home")}
              betLabel={t("nav.bet")}
              depositLabel={t("nav.deposit")}
              accountLabel={t("nav.account")}
              moreLabel={t("nav.more")}
            />
          </PhoneShell>
          <span className="sr-only">{DEVICE.label} layout</span>
        </Providers>
      </body>
    </html>
  );
}
