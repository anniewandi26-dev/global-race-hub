import Link from "next/link";
import { PageBanner, RacePhoto } from "@/components/race-photo";
import { getLocaleContext } from "@/i18n/get-locale";
import { formatRaceTime } from "@/lib/format";
import { ensureRacingData } from "@/lib/racing/ensure";
import { preferHomeRegion, regionsForHome } from "@/lib/geo-preferences";
import { HERO_IMAGE, imageForMeeting, imageForRegion, localizeImage } from "@/lib/racing-images";
import { regionLabel, type RegionCode } from "@/lib/regions";
import { prisma } from "@/lib/prisma";
import { deskByFilter, deskText } from "@/lib/desk";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  await ensureRacingData();
  const { t, locale, homeRegion } = await getLocaleContext();
  const regions = regionsForHome(homeRegion);
  const banner = localizeImage(
    homeRegion ? imageForRegion(homeRegion) : HERO_IMAGE,
    t,
  );

  const today = new Date().toISOString().slice(0, 10);
  const rawMeetings = await prisma.meeting.findMany({
    where: { date: { gte: today } },
    include: {
      races: {
        orderBy: { raceNumber: "asc" },
        take: 3,
      },
      _count: { select: { races: true } },
    },
    orderBy: [{ date: "asc" }, { region: "asc" }, { courseName: "asc" }],
    take: 40,
  });
  const meetings = preferHomeRegion(rawMeetings, homeRegion);

  const byDate = new Map<string, typeof meetings>();
  for (const m of meetings) {
    const list = byDate.get(m.date) ?? [];
    list.push(m);
    byDate.set(m.date, list);
  }

  const dates = [...byDate.keys()].sort();
  const deskToday = preferHomeRegion(
    deskByFilter().filter((p) => p.date >= today),
    homeRegion,
  ).slice(0, 5);

  return (
    <div>
      <PageBanner
        image={banner}
        eyebrow={t("calendar.eyebrow")}
        title={t("calendar.title")}
        subtitle={t("calendar.subtitle")}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-2">
          {regions.map((r) => (
            <Link
              key={r.code}
              href={`/races?region=${r.code}`}
              className="rounded-full border border-line bg-panel px-3 py-1.5 text-sm text-ink hover:border-turf/40"
            >
              {r.flag} {r.label}
            </Link>
          ))}
          <Link
            href="/desk"
            className="rounded-full border border-turf bg-turf-mid px-3 py-1.5 text-sm text-white"
          >
            {t("nav.desk")}
          </Link>
        </div>

        {deskToday.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-2xl text-turf">{t("calendar.deskLink")}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {deskToday.map((p) => (
                <Link
                  key={p.slug}
                  href={`/desk/${p.slug}`}
                  className="rounded-2xl border border-line bg-panel p-4 transition hover:border-turf/30"
                >
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {regionLabel(p.region)} ·{" "}
                    {p.kind === "preview" ? t("desk.preview") : t("desk.recap")}
                  </p>
                  <p className="mt-1 font-medium text-ink">{deskText(p.title, locale)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-12 space-y-12">
          {dates.length === 0 && (
            <p className="text-center text-ink-muted">{t("calendar.empty")}</p>
          )}
          {dates.map((date) => {
            const dayMeetings = byDate.get(date) ?? [];
            const regionsPresent = new Set(dayMeetings.map((m) => m.region));
            return (
              <section key={date}>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-display text-3xl text-turf">{date}</h2>
                    <p className="mt-1 text-sm text-ink-muted">
                      {t("calendar.dayMeta", {
                        meetings: dayMeetings.length,
                        regions: regionsPresent.size,
                      })}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {regions.filter((r) => regionsPresent.has(r.code)).map((r) => (
                      <span
                        key={r.code}
                        className="rounded-full bg-canvas px-2.5 py-1 text-xs text-ink-muted ring-1 ring-line"
                      >
                        {r.flag} {r.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {dayMeetings.map((meeting) => {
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
                          sizes="240px"
                        />
                        <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                          <div>
                            <p className="text-xs uppercase tracking-wide text-ink-muted">
                              {regionLabel(meeting.region as RegionCode)} ·{" "}
                              {meeting._count.races} {t("calendar.races")}
                            </p>
                            <p className="font-display text-xl text-turf">
                              {meeting.courseName}
                            </p>
                            {meeting.going && (
                              <p className="mt-1 text-sm text-ink-muted">
                                {t("races.going")}: {meeting.going}
                              </p>
                            )}
                            <ul className="mt-3 space-y-1 text-sm text-ink-muted">
                              {meeting.races.map((race) => (
                                <li key={race.id}>
                                  R{race.raceNumber} {race.name}
                                  {race.startTime
                                    ? ` · ${formatRaceTime(race.startTime)}`
                                    : ""}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {meeting.races[0] && (
                              <Link
                                href={`/race/${meeting.races[0].id}`}
                                className="rounded-full bg-turf-mid px-4 py-2 text-sm font-medium text-white hover:bg-turf-mid"
                              >
                                {t("home.openRace1")}
                              </Link>
                            )}
                            <Link
                              href={`/races?region=${meeting.region}`}
                              className="rounded-full border border-line px-4 py-2 text-sm text-ink hover:border-turf/40"
                            >
                              {t("calendar.viewRegion")}
                            </Link>
                            <Link
                              href={`/desk?region=${meeting.region}&kind=preview`}
                              className="rounded-full border border-line px-4 py-2 text-sm text-ink hover:border-turf/40"
                            >
                              {t("desk.preview")}
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
