import Link from "next/link";
import { getLocaleContext } from "@/i18n/get-locale";
import { BRAND_NAME } from "@/lib/brand";

export async function SiteFooter() {
  const { t } = await getLocaleContext();

  return (
    <footer className="mt-20 border-t border-line bg-turf-deep text-canvas">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{BRAND_NAME}</p>
          <p className="mt-2 max-w-md text-sm text-canvas/75">{t("footer.blurb")}</p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-canvas/80">
          <Link href="/races" className="hover:text-gold-light">
            {t("footer.today")}
          </Link>
          <Link href="/betting" className="hover:text-gold-light">
            {t("footer.bet")}
          </Link>
          <Link href="/deposit" className="hover:text-gold-light">
            {t("nav.deposit")}
          </Link>
          <Link href="/calendar" className="hover:text-gold-light">
            {t("footer.calendar")}
          </Link>
          <Link href="/desk" className="hover:text-gold-light">
            {t("footer.desk")}
          </Link>
          <Link href="/jockeys" className="hover:text-gold-light">
            {t("nav.jockeys")}
          </Link>
          <Link href="/trainers" className="hover:text-gold-light">
            {t("footer.trainers")}
          </Link>
          <Link href="/news" className="hover:text-gold-light">
            {t("footer.news")}
          </Link>
          <Link href="/account" className="hover:text-gold-light">
            {t("footer.wallet")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
