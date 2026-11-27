import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { EnsureIpLocale } from "@/components/ensure-ip-locale";
import { EntrySplash } from "@/components/entry-splash";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Providers } from "@/components/providers";
import { getLocaleContext } from "@/i18n/get-locale";
import { BRAND_NAME } from "@/lib/brand";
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
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, dir, manual, country, t } = await getLocaleContext();

  return (
    <html lang={locale} dir={dir}>
      <body className={`${fraunces.variable} ${manrope.variable} min-h-screen antialiased`}>
        <Providers>
          <EnsureIpLocale manual={manual} locale={locale} country={country} />
          <EntrySplash
            startLabel={t("splash.start")}
            loadingLabel={t("splash.loading")}
            enterLabel={t("splash.enter")}
          />
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
