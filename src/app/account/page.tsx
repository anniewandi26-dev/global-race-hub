import Link from "next/link";
import { redirect } from "next/navigation";
import { CurrencyPicker } from "@/components/currency-picker";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { PageBanner, RacePhoto } from "@/components/race-photo";
import { WalletCashier } from "@/components/wallet-cashier";
import { getLocaleContext } from "@/i18n/get-locale";
import type { MessageKey } from "@/i18n/messages/en";
import { formatMoney } from "@/lib/currency";
import { formatRaceTime } from "@/lib/format";
import { imageForRace, imageForRegion, localizeImage } from "@/lib/racing-images";
import { prisma } from "@/lib/prisma";
import { getDisplayCurrency, getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const CASHIER_KEYS = [
  "account.deposit",
  "account.withdraw",
  "account.balance",
  "account.amount",
  "account.processing",
  "account.depositOk",
  "account.depositFail",
  "account.depositContactSupport",
  "account.withdrawOk",
  "account.withdrawFail",
  "account.cryptoAddress",
  "account.cryptoCopied",
  "account.cryptoSend",
  "account.walletAddress",
  "account.minAmount",
  "account.uOnly",
  "account.copy",
  "support.button",
  "support.title",
  "support.placeholder",
  "support.send",
  "support.close",
  "support.online",
  "support.greeting",
  "support.depositHint",
  "support.reply",
] as const satisfies readonly MessageKey[];

export default async function AccountPage() {
  const [session, currency, { t, locale, homeRegion }] = await Promise.all([
    getSession(),
    getDisplayCurrency(),
    getLocaleContext(),
  ]);
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      bets: {
        orderBy: { createdAt: "desc" },
        take: 30,
        include: {
          race: { include: { meeting: true } },
          runner: true,
        },
      },
    },
  });
  if (!user) redirect("/login");

  const banner = localizeImage(
    imageForRegion(homeRegion ?? "singapore"),
    t,
  );
  const cashierLabels = Object.fromEntries(
    CASHIER_KEYS.map((key) => [key, t(key)]),
  ) as Record<string, string>;

  return (
    <div>
      <PageBanner
        image={banner}
        eyebrow={t("account.eyebrow")}
        title={t("account.title")}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-4">
            <div className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
              <p className="text-xs uppercase tracking-wide text-ink-muted">
                {t("account.balance")}
              </p>
              <p className="mt-2 font-display text-4xl text-turf sm:text-5xl">
                {formatMoney(user.balance, currency)}
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                {t("account.baseLedger", {
                  amount: formatMoney(user.balance, "USD"),
                })}
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
              <p className="text-xs uppercase tracking-wide text-ink-muted">
                {t("account.currencySettings")}
              </p>
              <h2 className="mt-2 font-display text-2xl text-turf">
                {t("account.displayCurrency")}
              </h2>
              <div className="mt-4">
                <CurrencySwitcher value={currency} locale={locale} />
              </div>
              <CurrencyPicker value={currency} locale={locale} />
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-canvas/40 p-4 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              {t("account.tabCashier")} · U
            </p>
            <h2 className="mt-2 font-display text-2xl text-turf sm:text-3xl">
              {t("deposit.title")}
            </h2>
            <div className="mt-5">
              <WalletCashier
                balanceUsd={user.balance}
                currency={currency}
                labels={cashierLabels}
              />
            </div>
          </div>
        </div>

        <h2 className="mt-12 font-display text-2xl text-turf">
          {t("account.recentBets")}
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-panel">
          {user.bets.length === 0 ? (
            <p className="p-6 text-ink-muted">
              {t("account.noBets")}{" "}
              <Link href="/races" className="text-silk hover:underline">
                {t("account.browse")}
              </Link>
            </p>
          ) : (
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-xs uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-4 py-3">{t("account.when")}</th>
                  <th className="px-4 py-3">{t("account.race")}</th>
                  <th className="px-4 py-3">{t("account.selection")}</th>
                  <th className="px-4 py-3">{t("account.stakeCol")}</th>
                  <th className="px-4 py-3">{t("account.status")}</th>
                </tr>
              </thead>
              <tbody>
                {user.bets.map((bet) => (
                  <tr key={bet.id} className="border-b border-line/70 last:border-0">
                    <td className="whitespace-nowrap px-4 py-3 text-ink-muted">
                      {new Date(bet.createdAt).toLocaleString(locale)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/race/${bet.raceId}`}
                        className="flex items-center gap-3 hover:text-turf"
                      >
                        <RacePhoto
                          image={imageForRace(
                            bet.race.id,
                            bet.race.meeting.courseName,
                            bet.race.meeting.region,
                          )}
                          className="h-12 w-16 shrink-0 rounded-md"
                          sizes="64px"
                        />
                        <span>
                          {bet.race.meeting.courseName} R{bet.race.raceNumber}
                          <span className="block text-xs text-ink-muted">
                            {formatRaceTime(bet.race.startTime)}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      #{bet.runner.number} {bet.runner.horseName}
                      <p className="text-xs text-ink-muted">
                        {bet.market} @ {bet.odds.toFixed(2)}
                      </p>
                    </td>
                    <td className="px-4 py-3">{formatMoney(bet.stake, currency)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          bet.status === "WON"
                            ? "bg-turf/10 text-turf"
                            : bet.status === "LOST"
                              ? "bg-silk/10 text-silk"
                              : "bg-gold/20   text-ink-deep"
                        }`}
                      >
                        {bet.status}
                        {bet.status === "WON"
                          ? ` +${formatMoney(bet.payout, currency)}`
                          : ""}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
