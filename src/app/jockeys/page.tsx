import Link from "next/link";
import { PageBanner, RacePhoto } from "@/components/race-photo";
import { getLocaleContext } from "@/i18n/get-locale";
import { regionsForHome } from "@/lib/geo-preferences";
import { jockeyImage, jockeyPortrait, jockeysByRegion } from "@/lib/jockeys";
import { localizeImage } from "@/lib/racing-images";
import { isRegionCode, regionLabel } from "@/lib/regions";
import { HERO_IMAGE } from "@/lib/racing-images";
import clsx from "clsx";

export default async function JockeysPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string }>;
}) {
  const { t, homeRegion } = await getLocaleContext();
  const params = await searchParams;
  const region = params.region && isRegionCode(params.region) ? params.region : undefined;
  const regions = regionsForHome(homeRegion);
  const jockeys = jockeysByRegion(region);
  const banner = localizeImage(
    region ? jockeyImage(region) : homeRegion ? jockeyImage(homeRegion) : HERO_IMAGE,
    t,
  );

  const grouped = regions.filter((r) => !region || r.code === region).map((r) => ({
    region: r,
    riders: jockeys.filter((j) => j.region === r.code).sort((a, b) => a.rank - b.rank),
  }));

  return (
    <div>
      <PageBanner
        image={banner}
        eyebrow={t("jockeys.eyebrow")}
        title={
          region
            ? t("jockeys.titleRegion", { region: regionLabel(region) })
            : t("jockeys.title")
        }
        subtitle={t("jockeys.subtitle")}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/jockeys"
            className={clsx(
              "rounded-full border px-3 py-1.5 text-sm",
              !region ? "border-turf bg-turf-mid text-white" : "border-line bg-panel text-ink",
            )}
          >
            {t("jockeys.all")}
          </Link>
          {regions.map((r) => (
            <Link
              key={r.code}
              href={`/jockeys?region=${r.code}`}
              className={clsx(
                "rounded-full border px-3 py-1.5 text-sm",
                region === r.code
                  ? "border-turf bg-turf-mid text-white"
                  : "border-line bg-panel text-ink hover:border-turf/40",
              )}
            >
              {r.flag} {r.label}
            </Link>
          ))}
        </div>

        <div className="mt-10 space-y-12">
          {grouped.map(({ region: r, riders }) => (
            <section key={r.code}>
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-3xl text-turf">
                    {r.flag} {r.label}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">{r.courseHint}</p>
                </div>
                <Link
                  href={`/regions/${r.code}`}
                  className="text-sm font-medium text-silk hover:underline"
                >
                  {t("home.readGuide")}
                </Link>
              </div>

              <div className="overflow-hidden rounded-2xl border border-line bg-panel">
                <div className="grid grid-cols-[48px_1.2fr_0.8fr_0.6fr_0.6fr] gap-2 border-b border-line bg-canvas px-4 py-3 text-xs uppercase tracking-wide text-ink-muted sm:grid-cols-[56px_1.4fr_1fr_0.7fr_0.7fr_0.8fr]">
                  <span>{t("jockeys.rank")}</span>
                  <span>{t("jockeys.rider")}</span>
                  <span className="hidden sm:inline">{t("jockeys.base")}</span>
                  <span>{t("jockeys.wins")}</span>
                  <span>{t("jockeys.winRate")}</span>
                  <span className="hidden sm:inline">{t("jockeys.read")}</span>
                </div>
                {riders.map((jockey) => {
                  const portrait = jockeyPortrait(jockey);
                  return (
                    <Link
                      key={jockey.slug}
                      href={`/jockeys/${jockey.slug}`}
                      className="grid grid-cols-[48px_1.2fr_0.8fr_0.6fr_0.6fr] items-center gap-2 border-b border-line/70 px-4 py-3 transition last:border-0 hover:bg-turf/[0.03] sm:grid-cols-[56px_1.4fr_1fr_0.7fr_0.7fr_0.8fr]"
                    >
                      <span className="font-display text-2xl text-turf">{jockey.rank}</span>
                      <span className="flex items-center gap-3">
                        <RacePhoto
                          image={portrait}
                          alt={jockey.name}
                          className="h-12 w-12 shrink-0 rounded-full ring-1 ring-line"
                          sizes="48px"
                        />
                        <span>
                          <span className="block font-medium text-ink">{jockey.name}</span>
                          <span className="block text-xs text-ink-muted">{jockey.nationality}</span>
                        </span>
                      </span>
                      <span className="hidden text-sm text-ink-muted sm:inline">{jockey.base}</span>
                      <span className="font-medium text-ink">{jockey.wins}</span>
                      <span className="font-medium text-turf">{jockey.winRate}</span>
                      <span className="hidden text-sm font-medium text-silk sm:inline">
                        {t("jockeys.readProfile")} →
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
