import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner, RacePhoto } from "@/components/race-photo";
import { getLocaleContext } from "@/i18n/get-locale";
import {
  regionHeadlineKey,
  regionIntroKey,
  regionTitleKey,
} from "@/i18n/region-i18n";
import { formatRaceTime } from "@/lib/format";
import { ensureRacingData } from "@/lib/racing/ensure";
import { getRegionContent } from "@/lib/region-content";
import {
  imageForMeeting,
  imageForRegion,
  localizeImage,
  RACE_ACTION_IMAGES,
} from "@/lib/racing-images";
import { isRegionCode, regionLabel } from "@/lib/regions";
import { prisma } from "@/lib/prisma";

export default async function RegionPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!isRegionCode(code)) notFound();

  const article = getRegionContent(code);
  if (!article) notFound();

  const { t } = await getLocaleContext();
  await ensureRacingData();

  const today = new Date().toISOString().slice(0, 10);
  const meetings = await prisma.meeting.findMany({
    where: { region: code, date: { gte: today } },
    include: {
      races: { orderBy: { raceNumber: "asc" }, take: 3 },
    },
    orderBy: [{ date: "asc" }, { courseName: "asc" }],
  });

  const hero = localizeImage(imageForRegion(code), t);
  const gallery = [
    hero,
    ...RACE_ACTION_IMAGES.filter((img) => img.src !== hero.src)
      .slice(0, 3)
      .map((img) => localizeImage(img, t)),
  ];

  const title = t(regionTitleKey(code));
  const headline = t(regionHeadlineKey(code));
  const intro = t(regionIntroKey(code));

  return (
    <div>
      <PageBanner
        image={hero}
        eyebrow={title}
        title={headline}
        subtitle={intro.slice(0, 160) + (intro.length > 160 ? "…" : "")}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/races?region=${code}`}
            className="rounded-full bg-turf-mid px-5 py-2.5 text-sm font-semibold text-white hover:bg-turf-mid"
          >
            {t("region.viewCards", { region: regionLabel(code) })}
          </Link>
          <Link
            href="/races"
            className="rounded-full border border-line bg-panel px-5 py-2.5 text-sm font-medium text-ink hover:border-turf/40"
          >
            {t("region.allRegions")}
          </Link>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {gallery.map((image) => (
            <RacePhoto
              key={image.src}
              image={image}
              alt={image.alt}
              className="aspect-[4/3] rounded-xl"
              sizes="280px"
            />
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
          <article className="space-y-8">
            <p className="text-lg leading-8 text-ink-muted">{intro}</p>
            {article.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-2xl text-turf">{section.heading}</h2>
                <p className="mt-3 leading-8 text-ink">{section.body}</p>
              </section>
            ))}
          </article>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-line bg-panel p-5">
              <h3 className="font-display text-xl text-turf">{t("region.keyTracks")}</h3>
              <ul className="mt-3 space-y-2 text-sm text-ink">
                {article.tracks.map((track) => (
                  <li key={track} className="border-b border-line/70 pb-2 last:border-0">
                    {track}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-panel p-5">
              <h3 className="font-display text-xl text-turf">{t("region.highlights")}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-muted">
                {article.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <section className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl text-turf">
              {t("region.upcoming", { region: regionLabel(code) })}
            </h2>
            <Link
              href={`/races?region=${code}`}
              className="text-sm font-medium text-silk hover:underline"
            >
              {t("region.fullCard")}
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {meetings.length === 0 && (
              <p className="rounded-2xl border border-dashed border-line bg-panel p-6 text-ink-muted">
                {t("region.noMeetings")}
              </p>
            )}
            {meetings.map((meeting) => {
              const image = localizeImage(
                imageForMeeting(meeting.courseName, meeting.region),
                t,
              );
              return (
                <div
                  key={meeting.id}
                  className="overflow-hidden rounded-2xl border border-line bg-panel sm:flex"
                >
                  <RacePhoto
                    image={image}
                    alt={image.alt}
                    className="aspect-[16/10] sm:aspect-auto sm:w-40 sm:shrink-0"
                    sizes="220px"
                  />
                  <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-ink-muted">
                        {meeting.date}
                      </p>
                      <p className="font-display text-xl text-turf">{meeting.courseName}</p>
                      <ul className="mt-2 space-y-1 text-sm text-ink-muted">
                        {meeting.races.map((race) => (
                          <li key={race.id}>
                            R{race.raceNumber} {race.name} · {formatRaceTime(race.startTime)}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {meeting.races[0] && (
                      <Link
                        href={`/race/${meeting.races[0].id}`}
                        className="w-fit rounded-full bg-turf-mid px-4 py-2 text-sm font-medium text-white hover:bg-turf-mid"
                      >
                        {t("home.openRace1")}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
