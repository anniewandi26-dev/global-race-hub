import Link from "next/link";
import { HeroCarousel } from "@/components/hero-carousel";
import { RacePhoto } from "@/components/race-photo";
import { RegisterPromo } from "@/components/register-promo";
import { getLocaleContext } from "@/i18n/get-locale";
import { BRAND_NAME } from "@/lib/brand";
import { formatRaceTime } from "@/lib/format";
import { ensureRacingData } from "@/lib/racing/ensure";
import {
  heroAdsForHome,
  imageForMeeting,
  imageForNews,
  localizeImage,
} from "@/lib/racing-images";
import { jockeysByRegion } from "@/lib/jockeys";
import { trainersByRegion } from "@/lib/trainers";
import { deskText, latestDesk } from "@/lib/desk";
import { preferHomeRegion, regionsForHome } from "@/lib/geo-preferences";
import { regionLabel } from "@/lib/regions";
import { prisma } from "@/lib/prisma";

/** Always dynamic — needs live Postgres (Vercel / Neon). Avoids empty SSG at build. */
export const dynamic = "force-dynamic";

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
  const meetings = preferHomeRegion(rawMeetings, homeRegion).slice(0, 4);

  const rawNews = await prisma.newsArticle.findMany({
    orderBy: { publishedAt: "desc" },
    take: 6,
  });
  const news = preferHomeRegion(rawNews, homeRegion).slice(0, 3);

  const heroSlides = heroAdsForHome(homeRegion).map((img) => localizeImage(img, t));
  const deskNotes = latestDesk(2, homeRegion);

  return (
    <div className="pb-2">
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
      {/* Mobile hero */}
      <section className="relative isolate min-h-[58vh] overflow-hidden bg-turf-deep text-foam">
        <HeroCarousel slides={heroSlides} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-turf-deep via-turf-deep/45 to-turf-deep/25" />
        <div className="relative flex min-h-[58vh] flex-col justify-end px-4 pb-8 pt-16">
          <p className="text-[10px] uppercase tracking-[0.28em] text-gold-light">
            {t("home.regionsLine")}
          </p>
          <h1 className="mt-2 font-display text-[2rem] font-semibold leading-[0.95] tracking-tight">
            {BRAND_NAME}
          </h1>
          <p className="mt-2 max-w-[20rem] text-sm leading-snug text-foam/85">
            {t("home.tagline")}
          </p>
          <div className="mt-5 flex gap-2">
            <Link
              href="/betting"
              className="flex-1 rounded-full bg-gold px-4 py-2.5 text-center text-sm font-semibold  text-ink-deep"
            >
              {t("home.ctaBet")}
            </Link>
            <Link
              href="/deposit"
              className="flex-1 rounded-full border border-foam/40 px-4 py-2.5 text-center text-sm font-semibold text-foam"
            >
              {t("nav.deposit")}
            </Link>
          </div>
        </div>
      </section>

      <div className="home-track-bg">
        {/* Regions — horizontal chips */}
        <section className="border-b border-line/70 px-4 py-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl text-turf">{t("home.upcoming")}</h2>
            <Link href="/races" className="text-xs font-semibold text-silk">
              {t("home.viewAll")}
            </Link>
          </div>
          <div className="mobile-keep-flex -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {regions.map((region) => {
              const count = meetings.filter((m) => m.region === region.code).length;
              return (
                <Link
                  key={region.code}
                  href={`/regions/${region.code}`}
                  className="home-panel w-[7.5rem] shrink-0 rounded-2xl border border-line/80 p-3"
                >
                  <p className="text-lg leading-none">{region.flag}</p>
                  <p className="mt-1 truncate text-sm font-semibold text-turf">{region.label}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-wide text-gold">
                    {count} {t("home.meetingMany")}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Meetings list */}
        <section className="space-y-3 px-4 py-5">
          {meetings.map((meeting) => {
            const image = localizeImage(
              imageForMeeting(meeting.courseName, meeting.region),
              t,
            );
            return (
              <div
                key={meeting.id}
                className="home-panel overflow-hidden rounded-2xl border border-line/80"
              >
                <RacePhoto image={image} alt={image.alt} className="aspect-[16/9]" sizes="400px" />
                <div className="p-3.5">
                  <p className="text-[10px] uppercase tracking-wide text-ink-muted">
                    {regionLabel(meeting.region)} · {meeting.date}
                  </p>
                  <p className="mt-0.5 font-display text-lg text-turf">{meeting.courseName}</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {meeting.races[0]
                      ? `R1 ${meeting.races[0].name} · ${formatRaceTime(meeting.races[0].startTime)}`
                      : t("home.cardLoading")}
                  </p>
                  {meeting.races[0] ? (
                    <Link
                      href={`/race/${meeting.races[0].id}`}
                      className="mt-3 inline-flex rounded-full bg-turf-mid px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      {t("home.openRace1")}
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </section>

        {/* Desk */}
        <section className="border-t border-line/70 px-4 py-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl text-turf">{t("home.deskTitle")}</h2>
            <Link href="/desk" className="text-xs font-semibold text-silk">
              {t("home.deskCta")}
            </Link>
          </div>
          <div className="space-y-3">
            {deskNotes.map((piece) => (
              <Link
                key={piece.slug}
                href={`/desk/${piece.slug}`}
                className="home-panel block rounded-2xl border border-line/80 p-3.5"
              >
                <p className="text-[10px] uppercase tracking-wide text-ink-muted">
                  {regionLabel(piece.region)} ·{" "}
                  {piece.kind === "preview" ? t("desk.preview") : t("desk.recap")}
                </p>
                <p className="mt-1 font-display text-base text-turf">
                  {deskText(piece.title, locale)}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                  {deskText(piece.excerpt, locale)}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Jockeys / trainers strip */}
        <section className="relative border-y border-line/70 px-4 py-5">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/racing/action-2.jpg" alt="" className="h-full w-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-canvas/80" />
          </div>
          <h2 className="font-display text-xl text-turf">{t("jockeys.title")}</h2>
          <div className="mobile-keep-flex mt-3 flex gap-2 overflow-x-auto pb-1">
            {regions.map((region) => {
              const top = jockeysByRegion(region.code)[0];
              if (!top) return null;
              return (
                <Link
                  key={region.code}
                  href={`/jockeys/${top.slug}`}
                  className="home-panel w-[9.5rem] shrink-0 rounded-2xl border border-line/80 p-3"
                >
                  <p className="text-[10px] uppercase tracking-wide text-gold">
                    {region.label} · #{top.rank}
                  </p>
                  <p className="mt-1 font-display text-base text-turf">{top.name}</p>
                  <p className="mt-1 text-[11px] text-ink-muted">{top.winRate}</p>
                </Link>
              );
            })}
          </div>

          <h2 className="mt-6 font-display text-xl text-turf">{t("home.trainersTitle")}</h2>
          <div className="mobile-keep-flex mt-3 flex gap-2 overflow-x-auto pb-1">
            {regions.map((region) => {
              const top = trainersByRegion(region.code)[0];
              if (!top) return null;
              return (
                <Link
                  key={region.code}
                  href={`/trainers/${top.slug}`}
                  className="home-panel w-[9.5rem] shrink-0 rounded-2xl border border-line/80 p-3"
                >
                  <p className="text-[10px] uppercase tracking-wide text-gold">
                    {region.label} · #{top.rank}
                  </p>
                  <p className="mt-1 font-display text-base text-turf">{top.name}</p>
                  <p className="mt-1 text-[11px] text-ink-muted">{top.winRate}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* News */}
        <section className="relative px-4 py-5">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/racing/dubai.jpg" alt="" className="h-full w-full object-cover opacity-25" />
            <div className="absolute inset-0 bg-canvas/80" />
          </div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl text-turf">{t("home.racingDesk")}</h2>
            <Link href="/news" className="text-xs font-semibold text-silk">
              {t("home.allNews")}
            </Link>
          </div>
          <div className="space-y-3">
            {news.map((article) => {
              const image = localizeImage(imageForNews(article.region, article.coverHint), t);
              return (
                <Link
                  key={article.id}
                  href={`/news/${article.slug}`}
                  className="home-panel block overflow-hidden rounded-2xl border border-line/80"
                >
                  <RacePhoto image={image} alt={image.alt} className="aspect-[16/9]" sizes="400px" />
                  <div className="border-t-2 border-gold p-3.5">
                    <p className="text-[10px] uppercase tracking-wide text-ink-muted">
                      {regionLabel(article.region)}
                    </p>
                    <h3 className="mt-1 font-display text-lg leading-snug text-ink">
                      {article.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{article.excerpt}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
