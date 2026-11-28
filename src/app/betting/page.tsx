import nextDynamic from "next/dynamic";
import { getLocaleContext } from "@/i18n/get-locale";
import { ensureRacingData } from "@/lib/racing/ensure";
import { prisma } from "@/lib/prisma";
import { getDisplayCurrency, getSession } from "@/lib/session";
import type { BettingRace } from "@/components/betting/betting-board";
import type { MessageKey } from "@/i18n/messages/en";

export const dynamic = "force-dynamic";

const BettingBoard = nextDynamic(
  () =>
    import("@/components/betting/betting-board").then((m) => m.BettingBoard),
  {
    loading: () => (
      <div className="animate-pulse space-y-4 rounded-2xl border border-line bg-panel p-8">
        <div className="h-16 rounded-xl bg-canvas" />
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="h-64 rounded-xl bg-canvas" />
          <div className="h-64 rounded-xl bg-canvas" />
          <div className="h-64 rounded-xl bg-canvas" />
        </div>
      </div>
    ),
  },
);

const LABEL_KEYS = [
  "bet.title",
  "bet.virtual",
  "bet.win",
  "bet.place",
  "bet.stake",
  "bet.potential",
  "bet.confirm",
  "bet.signIn",
  "bet.placing",
  "bet.walletNote",
  "bet.accepted",
  "bet.empty",
  "bet.browseCards",
  "bet.terminal",
  "bet.boardTitle",
  "bet.balance",
  "bet.deposit",
  "bet.depositHint",
  "bet.allRegions",
  "bet.meetings",
  "bet.going",
  "bet.tapOdds",
  "bet.horse",
  "bet.jockey",
  "bet.draw",
  "bet.pickRunner",
  "bet.tickets",
  "bet.confirmTitle",
  "bet.cancel",
  "bet.confirmYes",
  "bet.demoLogin",
  "bet.demoReady",
  "bet.needLogin",
  "bet.badStake",
  "bet.noHorse",
  "bet.horsePad",
  "bet.clear",
  "bet.ticketOk",
] as const satisfies readonly MessageKey[];

export default async function BettingPage({
  searchParams,
}: {
  searchParams: Promise<{ race?: string }>;
}) {
  const params = await searchParams;

  const [, session, currency, { t, homeRegion }] = await Promise.all([
    ensureRacingData(),
    getSession(),
    getDisplayCurrency(),
    getLocaleContext(),
  ]);

  const racesRaw = await prisma.race.findMany({
    where: { status: { in: ["NS", "result_pending"] } },
    select: {
      id: true,
      raceNumber: true,
      name: true,
      status: true,
      distance: true,
      surface: true,
      raceClass: true,
      startTime: true,
      meetingId: true,
      meeting: {
        select: {
          courseName: true,
          region: true,
          date: true,
          going: true,
        },
      },
      runners: {
        orderBy: { number: "asc" },
        select: {
          id: true,
          number: true,
          horseName: true,
          jockeyName: true,
          trainerName: true,
          draw: true,
          form: true,
          winOdds: true,
          placeOdds: true,
          scratched: true,
        },
      },
    },
    orderBy: [{ meeting: { date: "asc" } }, { raceNumber: "asc" }],
    take: 60,
  });

  const mapped: BettingRace[] = racesRaw.map((r) => ({
    id: r.id,
    raceNumber: r.raceNumber,
    name: r.name,
    status: r.status,
    distance: r.distance,
    surface: r.surface,
    raceClass: r.raceClass,
    startTime: r.startTime ? r.startTime.toISOString() : null,
    meetingId: r.meetingId,
    courseName: r.meeting.courseName,
    region: r.meeting.region,
    date: r.meeting.date,
    going: r.meeting.going,
    runners: r.runners,
  }));
  const homeFirst = homeRegion
    ? [
        ...mapped.filter((r) => r.region === homeRegion),
        ...mapped.filter((r) => r.region !== homeRegion),
      ]
    : mapped;
  const races = homeFirst.slice(0, 40);

  const labels = Object.fromEntries(
    LABEL_KEYS.map((key) => [key, t(key)]),
  ) as Record<string, string>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.25em] text-gold">{t("bet.eyebrow")}</p>
        <h1 className="mt-2 font-display text-4xl text-turf sm:text-5xl">
          {t("bet.pageTitle")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">{t("bet.pageSubtitle")}</p>
      </div>
      <BettingBoard
        races={races}
        signedIn={Boolean(session?.user)}
        balanceUsd={session?.user?.balance ?? 0}
        currency={currency}
        labels={labels}
        initialRaceId={params.race}
      />
    </div>
  );
}
