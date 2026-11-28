import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { BetSlip } from "@/components/betting/bet-slip";
import { RunnerTable } from "@/components/betting/runner-table";
import { PageBanner, RacePhoto } from "@/components/race-photo";
import { getPreferredCurrency } from "@/lib/actions/currency";
import { getLocaleContext } from "@/i18n/get-locale";
import { authOptions } from "@/lib/auth";
import { formatRaceTime } from "@/lib/format";
import { ensureRacingData } from "@/lib/racing/ensure";
import {
  imageForRace,
  localizeImage,
  RACE_ACTION_IMAGES,
} from "@/lib/racing-images";
import { regionLabel } from "@/lib/regions";
import { prisma } from "@/lib/prisma";
import { getCurrency } from "@/lib/currency";
import type { MessageKey } from "@/i18n/messages/en";

export const dynamic = "force-dynamic";

export default async function RacePage({ params }: { params: Promise<{ id: string }> }) {
  await ensureRacingData();
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const currency = await getPreferredCurrency();
  const { t } = await getLocaleContext();
  const meta = getCurrency(currency);

  const race = await prisma.race.findUnique({
    where: { id },
    include: {
      meeting: true,
      runners: { orderBy: { number: "asc" } },
    },
  });
  if (!race) notFound();

  const statusKey = (
    status: string,
  ): MessageKey =>
    status === "NS" || status === "live" || status === "result_pending" || status === "FT"
      ? (`status.${status}` as MessageKey)
      : "status.NS";

  const hero = localizeImage(
    imageForRace(race.id, race.meeting.courseName, race.meeting.region),
    t,
  );
  const gallery = [
    hero,
    ...RACE_ACTION_IMAGES.filter((img) => img.src !== hero.src)
      .slice(0, 3)
      .map((img) => localizeImage(img, t)),
  ];

  return (
    <div>
      <PageBanner
        image={hero}
        eyebrow={`${regionLabel(race.meeting.region)} · ${race.meeting.courseName}`}
        title={`R${race.raceNumber} · ${race.name}`}
        subtitle={`${formatRaceTime(race.startTime)} · ${t(statusKey(race.status))}${
          race.meeting.going ? ` · ${t("races.going")} ${race.meeting.going}` : ""
        }`}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-muted">
            {[race.distance, race.surface, race.raceClass, race.purse].filter(Boolean).join(" · ")}
          </p>
          {(race.status === "NS" || race.status === "result_pending") && (
            <Link
              href={`/betting?race=${race.id}`}
              className="text-sm font-medium text-silk hover:underline"
            >
              {t("bet.boardTitle")} →
            </Link>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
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

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
          <RunnerTable runners={race.runners} status={race.status} />
          {race.status === "NS" || race.status === "result_pending" ? (
            <BetSlip
              raceId={race.id}
              signedIn={Boolean(session?.user)}
              currency={currency}
              labels={{
                title: t("bet.title"),
                virtual: t("bet.virtual", { currency }),
                winPlace: t("bet.winPlace", {
                  currencyName: meta.nameZh,
                  currency,
                }),
                runner: t("bet.runner"),
                stake: t("bet.stake", { currency }),
                potential: t("bet.potential"),
                confirm: t("bet.confirm"),
                signIn: t("bet.signIn"),
                placing: t("bet.placing"),
                walletNote: t("bet.walletNote"),
                accepted: t("bet.accepted"),
              }}
              runners={race.runners.map((r) => ({
                id: r.id,
                number: r.number,
                horseName: r.horseName,
                winOdds: r.winOdds,
                placeOdds: r.placeOdds,
                scratched: r.scratched,
              }))}
            />
          ) : (
            <aside className="rounded-2xl border border-line bg-panel p-5">
              <RacePhoto image={hero} alt={hero.alt} className="mb-4 aspect-[16/10] rounded-xl" sizes="360px" />
              <h2 className="font-display text-xl text-turf">{t("race.marketClosed")}</h2>
              <p className="mt-2 text-sm text-ink-muted">
                {t("race.marketClosedBody", { status: t(statusKey(race.status)) })}
              </p>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
