import Link from "next/link";
import clsx from "clsx";
import { PageBanner } from "@/components/race-photo";
import { PersonAvatar } from "@/components/person-avatar";
import { getLocaleContext } from "@/i18n/get-locale";
import { regionsForHome } from "@/lib/geo-preferences";
import { trainerImage, trainerInitials, trainersByRegion } from "@/lib/trainers";
import { HERO_IMAGE, localizeImage } from "@/lib/racing-images";
import { isRegionCode, regionLabel } from "@/lib/regions";

export default async function TrainersPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string }>;
}) {
  const { t, homeRegion } = await getLocaleContext();
  const params = await searchParams;
  const region = params.region && isRegionCode(params.region) ? params.region : undefined;
  const regions = regionsForHome(homeRegion);
  const trainers = trainersByRegion(region);
  const banner = localizeImage(
    region ? trainerImage(region) : homeRegion ? trainerImage(homeRegion) : HERO_IMAGE,
    t,
  );

  const grouped = regions.filter((r) => !region || r.code === region).map((r) => ({
    region: r,
    list: trainers.filter((x) => x.region === r.code).sort((a, b) => a.rank - b.rank),
  }));

  return (
    <div>
      <PageBanner
        image={banner}
        eyebrow={t("trainers.eyebrow")}
        title={
          region
            ? t("trainers.titleRegion", { region: regionLabel(region) })
            : t("trainers.title")
        }
        subtitle={t("trainers.subtitle")}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/trainers"
            className={clsx(
              "rounded-full border px-3 py-1.5 text-sm",
              !region ? "border-turf bg-turf-mid text-white" : "border-line bg-panel text-ink",
            )}
          >
            {t("trainers.all")}
          </Link>
          {regions.map((r) => (
            <Link
              key={r.code}
              href={`/trainers?region=${r.code}`}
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
          {grouped.map(({ region: r, list }) => (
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
                  <span>{t("trainers.rank")}</span>
                  <span>{t("trainers.trainer")}</span>
                  <span className="hidden sm:inline">{t("trainers.base")}</span>
                  <span>{t("trainers.wins")}</span>
                  <span>{t("trainers.winRate")}</span>
                  <span className="hidden sm:inline">{t("trainers.read")}</span>
                </div>
                {list.map((trainer) => (
                  <Link
                    key={trainer.slug}
                    href={`/trainers/${trainer.slug}`}
                    className="grid grid-cols-[48px_1.2fr_0.8fr_0.6fr_0.6fr] items-center gap-2 border-b border-line/70 px-4 py-3 transition last:border-0 hover:bg-turf/[0.03] sm:grid-cols-[56px_1.4fr_1fr_0.7fr_0.7fr_0.8fr]"
                  >
                    <span className="font-display text-2xl text-turf">{trainer.rank}</span>
                    <span className="flex items-center gap-3">
                      <PersonAvatar
                        name={trainer.name}
                        initials={trainerInitials(trainer.name)}
                        photo={trainer.photo}
                        className="h-12 w-12 text-base"
                      />
                      <span>
                        <span className="block font-medium text-ink">{trainer.name}</span>
                        <span className="block text-xs text-ink-muted">
                          {trainer.nationality}
                        </span>
                      </span>
                    </span>
                    <span className="hidden text-sm text-ink-muted sm:inline">
                      {trainer.base}
                    </span>
                    <span className="font-medium text-ink">{trainer.wins}</span>
                    <span className="font-medium text-turf">{trainer.winRate}</span>
                    <span className="hidden text-sm font-medium text-silk sm:inline">
                      {t("trainers.readProfile")} →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
