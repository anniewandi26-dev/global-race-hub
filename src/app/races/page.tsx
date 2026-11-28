import Link from "next/link";
import { PageBanner, RacePhoto } from "@/components/race-photo";
import { RegionTabs } from "@/components/region-tabs";
import { getLocaleContext } from "@/i18n/get-locale";
import { formatRaceTime } from "@/lib/format";
import { ensureRacingData } from "@/lib/racing/ensure";
import {
  HERO_IMAGE,
  imageForMeeting,
  imageForRace,
  imageForRegion,
  localizeImage,
} from "@/lib/racing-images";
import { preferHomeRegion } from "@/lib/geo-preferences";
import { isRegionCode, regionLabel } from "@/lib/regions";
import { prisma } from "@/lib/prisma";
import type { MessageKey } from "@/i18n/messages/en";

export const dynamic = "force-dynamic";

export default async function RacesPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string }>;
}) {
  await ensureRacingData();
  const { t, homeRegion } = await getLocaleContext();
  const params = await searchParams;
  const region = params.region && isRegionCode(params.region) ? params.region : undefined;

  const rawMeetings = await prisma.meeting.findMany({
    where: region ? { region } : undefined,
    include: {
      races: {
        orderBy: { raceNumber: "asc" },
        include: { _count: { select: { runners: true } } },
      },
    },
    orderBy: [{ date: "asc" }, { courseName: "asc" }],
  });
  const meetings = region ? rawMeetings : preferHomeRegion(rawMeetings, homeRegion);

  const sync = await prisma.syncState.findUnique({ where: { id: "global" } });
  const bannerRegion = region || homeRegion;
  const bannerImage = localizeImage(
    bannerRegion ? imageForRegion(bannerRegion) : HERO_IMAGE,
    t,
  );

  const statusKey = (status: string): MessageKey => {
    if (status === "NS" || status === "live" || status === "result_pending" || status === "FT") {
      return `status.${status}` as MessageKey;
    }
    return "status.NS";
  };

  return (
    <div>
      <PageBanner
        image={bannerImage}
        eyebrow={t("races.eyebrow")}
        title={
          region
            ? t("races.titleRegion", { region: regionLabel(region) })
            : t("races.title")
        }
        subtitle={`${t("home.regionsLine")}${
          sync?.lastSync
            ? ` · ${t("races.synced")} ${new Date(sync.lastSync).toLocaleTimeString()}`
            : ""
        }`}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <RegionTabs
          active={region}
          homeRegion={homeRegion}
          allLabel={t("nav.cards")}
          guideLabel={region ? t("races.readGuide", { region: region.toUpperCase() }) : undefined}
        />

        <div className="mt-10 space-y-8">
          {meetings.length === 0 && (
            <p className="rounded-2xl border border-dashed border-line bg-panel p-8 text-ink-muted">
              {t("races.empty")}
            </p>
          )}
          {meetings.map((meeting) => {
            const meetingImage = localizeImage(
              imageForMeeting(meeting.courseName, meeting.region),
              t,
            );
            return (
              <section
                key={meeting.id}
                className="overflow-hidden rounded-2xl border border-line bg-panel"
              >
                <div className="grid md:grid-cols-[240px_1fr]">
                  <RacePhoto
                    image={meetingImage}
                    alt={meetingImage.alt}
                    className="aspect-[16/10] md:aspect-auto md:min-h-full"
                    sizes="280px"
                  />
                  <div>
                    <div className="border-b border-line bg-canvas/70 px-5 py-4">
                      <p className="text-xs uppercase tracking-wide text-ink-muted">
                        {regionLabel(meeting.region)} · {meeting.date}
                        {meeting.going ? ` · ${t("races.going")} ${meeting.going}` : ""}
                      </p>
                      <h2 className="font-display text-2xl text-turf">{meeting.courseName}</h2>
                    </div>
                    <div className="divide-y divide-line">
                      {meeting.races.map((race) => {
                        const raceImage = localizeImage(
                          imageForRace(race.id, meeting.courseName, meeting.region),
                          t,
                        );
                        return (
                          <Link
                            key={race.id}
                            href={`/race/${race.id}`}
                            className="flex flex-col gap-3 px-5 py-4 transition hover:bg-turf/[0.03] sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex items-center gap-3">
                              <RacePhoto
                                image={raceImage}
                                alt={raceImage.alt}
                                className="h-14 w-20 shrink-0 rounded-lg"
                                sizes="80px"
                              />
                              <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-silk">
                                  R{race.raceNumber} · {t(statusKey(race.status))}
                                </p>
                                <p className="font-medium text-ink">{race.name}</p>
                                <p className="text-sm text-ink-muted">
                                  {[race.distance, race.surface, race.raceClass, race.purse]
                                    .filter(Boolean)
                                    .join(" · ")}
                                  {` · ${race._count.runners} ${t("races.runners")}`}
                                </p>
                              </div>
                            </div>
                            <div className="text-sm text-ink-muted sm:text-right">
                              <p>{formatRaceTime(race.startTime)}</p>
                              <p className="font-medium text-turf">{t("races.openCard")}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
