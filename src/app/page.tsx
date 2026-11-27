import Link from "next/link";
import { HeroCarousel } from "@/components/hero-carousel";
import { RacePhoto } from "@/components/race-photo";
import { getLocaleContext } from "@/i18n/get-locale";
import { BRAND_NAME } from "@/lib/brand";
import { formatRaceTime } from "@/lib/format";
import { ensureRacingData } from "@/lib/racing/ensure";
import {
  heroAdsForHome,
  imageForMeeting,
  imageForNews,
  imageForRegion,
  localizeImage,
} from "@/lib/racing-images";
import { jockeysByRegion } from "@/lib/jockeys";
import { trainersByRegion } from "@/lib/trainers";
import { deskText, latestDesk } from "@/lib/desk";
import { preferHomeRegion, regionsForHome } from "@/lib/geo-preferences";
import { regionLabel } from "@/lib/regions";
import { prisma } from "@/lib/prisma";

export const revalidate = 60;

export default async function HomePage() {
  await ensureRacingData();
  const { t, locale, homeRegion } = await getLocaleContext();
  const regions = regionsForHome(homeRegion);

  const today = new Date().toISOString().slice(0, 10);
  const rawMeetings = await prisma.meeting.findMany({
    where: { date: { gte: today } },
    include: {
      races: {
        orderBy: { raceNumber: "asc" },
        take: 1,
      },
    },
    orderBy: [{ date: "asc" }, { courseName: "asc" }],
    take: 10,
  });
  const meetings = preferHomeRegion(rawMeetings, homeRegion).slice(0, 5);

  const rawNews = await prisma.newsArticle.findMany({
    orderBy: { publishedAt: "desc" },
    take: 6,
  });
  const news = preferHomeRegion(rawNews, homeRegion).slice(0, 3);

  const sync = await prisma.syncState.findUnique({ where: { id: "global" } });
  // IP home region leads; 10 distinct photos rotate every 3s.
  const heroSlides = heroAdsForHome(homeRegion).map((img) => localizeImage(img, t));
  const deskNotes = latestDesk(2, homeRegion);
  const calendarPreview = meetings;

  return (
    <div>
      <section className="relative isolate min-h-[88vh] overflow-hidden bg-turf-deep text-canvas">
        <HeroCarousel slides={heroSlides} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-turf-deep/90 via-turf-deep/55 to-turf-deep/40" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-turf-deep/80 via-transparent to-turf-deep/30" />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20">
          <p className="animate-fade-up text-xs uppercase tracking-[0.35em] text-gold-light">
            {t("home.regionsLine")}
          </p>
          <h1 className="animate-fade-up-delay mt-4 max-w-3xl font-display text-4xl font-semibold leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">
            {BRAND_NAME}
          </h1>
          <p className="animate-fade-up-delay-2 mt-5 max-w-xl text-lg text-canvas/85 sm:text-xl">
            {t("home.tagline")}
          </p>
          <div className="animate-fade-up-delay-2 mt-8 flex flex-wrap gap-3">
            <Link
              href="/races"
              className="rounded-full bg-gold px-6 py-3 text-sm font-semibold text-ink hover:bg-gold-light"
            >
              {t("home.ctaCards")}
            </Link>
            <Link
              href="/calendar"
              className="rounded-full border border-canvas/40 px-6 py-3 text-sm font-semibold text-canvas hover:bg-white/10"
            >
              {t("nav.calendar")}
            </Link>
            <Link
              href="/betting"
              className="rounded-full border border-canvas/40 px-6 py-3 text-sm font-semibold text-canvas hover:bg-white/10"
            >
              {t("home.ctaBet")}
            </Link>
          </div>
        </div>
      </section>

      <div className="home-track-bg">
      <section className="border-b border-line/70">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl text-turf">{t("home.calendar")}</h2>
              <p className="mt-2 text-ink-muted">{t("calendar.subtitle")}</p>
            </div>
            <Link href="/calendar" className="text-sm font-medium text-silk hover:underline">
              {t("home.calendarCta")}
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {regions.map((region) => {
              const next = calendarPreview.find((m) => m.region === region.code);
              return (
                <Link
                  key={region.code}
                  href={`/calendar`}
                  className="home-panel rounded-2xl border border-line/80 p-4 transition hover:-translate-y-0.5 hover:border-turf/30 hover:shadow-lg hover:shadow-turf/5"
                >
                    <p className="font-display text-lg text-turf">
                      {region.flag} {region.label}
                    </p>
                    {next ? (
                      <>
                        <p className="mt-2 text-sm font-medium text-ink">{next.courseName}</p>
                        <p className="mt-1 text-xs text-ink-muted">{next.date}</p>
                      </>
                    ) : (
                      <p className="mt-2 text-sm text-ink-muted">{t("calendar.empty")}</p>
                    )}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl text-turf drop-shadow-sm">{t("home.upcoming")}</h2>
            <p className="mt-2 text-ink-muted">
              {t("home.liveSync")}
              {sync?.lastSync
                ? ` · ${t("home.updated")} ${new Date(sync.lastSync).toLocaleString()}`
                : ` · ${t("home.seeding")}`}
            </p>
          </div>
          <Link href="/races" className="text-sm font-medium text-silk hover:underline">
            {t("home.viewAll")}
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {regions.map((region) => {
            const count = meetings.filter((m) => m.region === region.code).length;
            const image = localizeImage(imageForRegion(region.code), t);
            return (
              <Link
                key={region.code}
                href={`/regions/${region.code}`}
                className="home-panel group overflow-hidden rounded-2xl border border-line/80 transition hover:-translate-y-0.5 hover:border-turf/30 hover:shadow-lg hover:shadow-turf/5"
              >
                <RacePhoto image={image} alt={image.alt} className="aspect-[4/3]" sizes="220px" />
                <div className="p-4">
                  <p className="font-display text-xl text-turf">
                    {region.flag} {region.label}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">{region.courseHint}</p>
                  <p className="mt-3 text-xs uppercase tracking-wide text-gold">
                    {count} {count === 1 ? t("home.meetingOne") : t("home.meetingMany")}
                  </p>
                  <p className="mt-2 text-sm font-medium text-silk group-hover:underline">
                    {t("home.readGuide")}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {meetings.map((meeting) => {
            const image = localizeImage(
              imageForMeeting(meeting.courseName, meeting.region),
              t,
            );
            return (
              <div
                key={meeting.id}
                className="home-panel overflow-hidden rounded-2xl border border-line/80 sm:flex"
              >
                <RacePhoto
                  image={image}
                  alt={image.alt}
                  className="aspect-[16/10] sm:aspect-auto sm:w-44 sm:shrink-0"
                  sizes="280px"
                />
                <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-ink-muted">
                      {regionLabel(meeting.region)} · {meeting.date}
                    </p>
                    <p className="font-display text-xl text-turf">{meeting.courseName}</p>
                    <p className="mt-1 text-sm text-ink-muted">
                      {meeting.races[0]
                        ? `R1 ${meeting.races[0].name} · ${formatRaceTime(meeting.races[0].startTime)}`
                        : t("home.cardLoading")}
                    </p>
                  </div>
                  {meeting.races[0] && (
                    <Link
                      href={`/race/${meeting.races[0].id}`}
                      className="w-fit rounded-full bg-turf px-4 py-2 text-center text-sm font-medium text-white hover:bg-turf-mid"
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

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl text-turf">{t("home.deskTitle")}</h2>
            <p className="mt-2 text-ink-muted">{t("desk.subtitle")}</p>
          </div>
          <Link href="/desk" className="text-sm font-medium text-silk hover:underline">
            {t("home.deskCta")}
          </Link>
        </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
          {deskNotes.map((piece) => (
              <Link
                key={piece.slug}
                href={`/desk/${piece.slug}`}
                className="home-panel rounded-2xl border border-line/80 p-5 transition hover:border-turf/30 hover:shadow-lg hover:shadow-turf/5"
              >
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {regionLabel(piece.region)} ·{" "}
                    {piece.kind === "preview" ? t("desk.preview") : t("desk.recap")}
                  </p>
                  <p className="mt-1 font-display text-xl text-turf">
                    {deskText(piece.title, locale)}
                  </p>
                  <p className="mt-2 text-sm text-ink-muted">
                    {deskText(piece.excerpt, locale)}
                  </p>
              </Link>
          ))}
        </div>
      </section>

      <section className="relative border-y border-line/70">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/racing/action-2.jpg"
            alt=""
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-canvas/75" />
        </div>
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl text-turf">{t("jockeys.title")}</h2>
              <p className="mt-2 text-ink-muted">{t("jockeys.subtitle")}</p>
            </div>
            <Link href="/jockeys" className="text-sm font-medium text-silk hover:underline">
              {t("nav.jockeys")} →
            </Link>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {regions.map((region) => {
              const top = jockeysByRegion(region.code)[0];
              if (!top) return null;
              return (
                <Link
                  key={region.code}
                  href={`/jockeys/${top.slug}`}
                  className="home-panel rounded-2xl border border-line/80 p-4 transition hover:border-turf/30 hover:bg-white"
                >
                  <p className="text-xs uppercase tracking-wide text-gold">
                    {region.label} · #{top.rank}
                  </p>
                  <p className="mt-1 font-display text-xl text-turf">{top.name}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {top.winRate} · {top.wins} {t("jockeys.wins").toLowerCase()}
                  </p>
                </Link>
              );
            })}
          </div>

          <div className="mt-14 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl text-turf">{t("home.trainersTitle")}</h2>
              <p className="mt-2 text-ink-muted">{t("trainers.subtitle")}</p>
            </div>
            <Link href="/trainers" className="text-sm font-medium text-silk hover:underline">
              {t("home.trainersCta")}
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {regions.map((region) => {
              const top = trainersByRegion(region.code)[0];
              if (!top) return null;
              return (
                <Link
                  key={region.code}
                  href={`/trainers/${top.slug}`}
                  className="home-panel rounded-2xl border border-line/80 p-4 transition hover:border-turf/30 hover:bg-white"
                >
                  <p className="text-xs uppercase tracking-wide text-gold">
                    {region.label} · #{top.rank}
                  </p>
                  <p className="mt-1 font-display text-xl text-turf">{top.name}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {top.winRate} · {top.wins} {t("trainers.wins").toLowerCase()}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative border-b border-line/70">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/racing/dubai.jpg"
            alt=""
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-canvas/80" />
        </div>
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl text-turf">{t("home.racingDesk")}</h2>
            <Link href="/news" className="text-sm font-medium text-silk hover:underline">
              {t("home.allNews")}
            </Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {news.map((article) => {
              const image = localizeImage(imageForNews(article.region, article.coverHint), t);
              return (
                <Link
                  key={article.id}
                  href={`/news/${article.slug}`}
                  className="home-panel group overflow-hidden rounded-2xl border border-line/80 transition hover:border-turf/30 hover:shadow-lg hover:shadow-turf/5"
                >
                  <RacePhoto image={image} alt={image.alt} className="aspect-[16/10]" sizes="360px" />
                  <div className="border-t-2 border-gold p-4">
                    <p className="text-xs uppercase tracking-wide text-ink-muted">
                      {regionLabel(article.region)}
                    </p>
                    <h3 className="mt-2 font-display text-2xl leading-snug text-ink group-hover:text-turf">
                      {article.title}
                    </h3>
                    <p className="mt-3 text-sm text-ink-muted">{article.excerpt}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
