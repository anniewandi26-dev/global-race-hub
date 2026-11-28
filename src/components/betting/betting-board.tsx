"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { placeBet } from "@/lib/actions/bets";
import { formatOdds } from "@/lib/format";
import {
  formatMoney,
  formatMoneyLocal,
  fromUsd,
  toUsd,
  type CurrencyCode,
  getCurrency,
} from "@/lib/currency";
import { REGIONS } from "@/lib/regions";
import clsx from "clsx";

export type BettingRace = {
  id: string;
  raceNumber: number;
  name: string;
  status: string;
  distance: string | null;
  surface: string | null;
  raceClass: string | null;
  startTime: string | null;
  meetingId: string;
  courseName: string;
  region: string;
  date: string;
  going: string | null;
  runners: Array<{
    id: string;
    number: number;
    horseName: string;
    jockeyName: string | null;
    trainerName: string | null;
    draw: number | null;
    form: string | null;
    winOdds: number;
    placeOdds: number;
    scratched: boolean;
  }>;
};

export type BettingLabels = Record<string, string>;

type Ticket = {
  id: string;
  market: string;
  stake: number;
  odds: number;
  potentialWin: number;
  horseName: string;
  number: number;
  raceNumber: number;
  raceName: string;
  courseName: string;
  region: string;
  date: string;
};

const CHIP_USD = [10, 25, 50, 100, 250, 500];
const STAKE_KEYS = ["1", "5", "10", "25", "50", "100", "C", "⌫"] as const;

export function BettingBoard({
  races,
  signedIn,
  balanceUsd,
  currency,
  labels,
  initialRaceId,
}: {
  races: BettingRace[];
  signedIn: boolean;
  balanceUsd: number;
  currency: CurrencyCode;
  labels: BettingLabels;
  initialRaceId?: string;
}) {
  const router = useRouter();
  const meta = getCurrency(currency);
  const openRaces = useMemo(
    () => races.filter((r) => r.status === "NS" || r.status === "result_pending"),
    [races],
  );

  const regionsPresent = useMemo(() => {
    const set = new Set(openRaces.map((r) => r.region));
    return REGIONS.filter((r) => set.has(r.code));
  }, [openRaces]);

  const [region, setRegion] = useState<string | "all">(
    () => regionsPresent[0]?.code ?? "all",
  );
  const filtered = useMemo(
    () => openRaces.filter((r) => region === "all" || r.region === region),
    [openRaces, region],
  );

  const meetings = useMemo(() => {
    const map = new Map<string, BettingRace[]>();
    for (const r of filtered) {
      const list = map.get(r.meetingId) ?? [];
      list.push(r);
      map.set(r.meetingId, list);
    }
    return [...map.entries()].map(([id, list]) => ({
      id,
      courseName: list[0].courseName,
      region: list[0].region,
      date: list[0].date,
      going: list[0].going,
      races: [...list].sort((a, b) => a.raceNumber - b.raceNumber),
    }));
  }, [filtered]);

  const initial = useMemo(() => {
    const m =
      meetings.find((x) => x.races.some((r) => r.id === initialRaceId)) ?? meetings[0];
    const race =
      (initialRaceId && m?.races.find((r) => r.id === initialRaceId)) || m?.races[0];
    const runner = race?.runners.find((r) => !r.scratched);
    return {
      meetingId: m?.id ?? "",
      raceId: race?.id ?? "",
      runnerId: runner?.id ?? "",
    };
  }, [meetings, initialRaceId]);

  const [meetingId, setMeetingId] = useState(initial.meetingId);
  const [raceId, setRaceId] = useState(initial.raceId);
  const [runnerId, setRunnerId] = useState(initial.runnerId);
  const [market, setMarket] = useState<"WIN" | "PLACE">("WIN");
  const defaultStake = Math.max(10, Math.round(fromUsd(50, currency)));
  const [stakeLocal, setStakeLocal] = useState(defaultStake);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [pending, startTransition] = useTransition();
  const [authPending, setAuthPending] = useState(false);
  const [balance, setBalance] = useState(balanceUsd);
  const [isSignedIn, setIsSignedIn] = useState(signedIn);

  useEffect(() => setBalance(balanceUsd), [balanceUsd]);
  useEffect(() => setIsSignedIn(signedIn), [signedIn]);

  // Keep selection valid when region filter changes.
  useEffect(() => {
    if (meetings.length === 0) return;
    const meeting = meetings.find((m) => m.id === meetingId) ?? meetings[0];
    const race = meeting.races.find((r) => r.id === raceId) ?? meeting.races[0];
    const runner =
      race.runners.find((r) => r.id === runnerId && !r.scratched) ??
      race.runners.find((r) => !r.scratched);
    if (meeting.id !== meetingId) setMeetingId(meeting.id);
    if (race.id !== raceId) setRaceId(race.id);
    if (runner && runner.id !== runnerId) setRunnerId(runner.id);
  }, [meetings, meetingId, raceId, runnerId]);

  const activeMeeting = meetings.find((m) => m.id === meetingId) ?? meetings[0];
  const activeRace =
    activeMeeting?.races.find((r) => r.id === raceId) ?? activeMeeting?.races[0];
  const runner = activeRace?.runners.find((r) => r.id === runnerId && !r.scratched);
  const odds = runner ? (market === "WIN" ? runner.winOdds : runner.placeOdds) : 0;
  const stakeUsd = toUsd(stakeLocal, currency);
  const potentialLocal = stakeLocal * odds;

  function ping(text: string) {
    setFlash(text);
    window.setTimeout(() => setFlash(null), 1600);
  }

  function selectRace(nextMeetingId: string, nextRaceId: string) {
    const race = openRaces.find((r) => r.id === nextRaceId);
    const first = race?.runners.find((r) => !r.scratched);
    setMeetingId(nextMeetingId);
    setRaceId(nextRaceId);
    if (first) setRunnerId(first.id);
    setMessage(null);
    setError(null);
    ping(`R${race?.raceNumber ?? ""} · ${race?.name ?? ""}`);
  }

  function pickOdds(nextRunnerId: string, nextMarket: "WIN" | "PLACE") {
    const r = activeRace?.runners.find((x) => x.id === nextRunnerId);
    if (!r || r.scratched) return;
    setRunnerId(nextRunnerId);
    setMarket(nextMarket);
    setMessage(null);
    setError(null);
    ping(
      `#${r.number} ${r.horseName} · ${nextMarket === "WIN" ? labels["bet.win"] : labels["bet.place"]} @ ${formatOdds(
        nextMarket === "WIN" ? r.winOdds : r.placeOdds,
      )}`,
    );
  }

  function pickHorseNumber(num: number) {
    const r = activeRace?.runners.find((x) => x.number === num && !x.scratched);
    if (!r) {
      setError(labels["bet.noHorse"] ?? `No horse #${num}`);
      return;
    }
    pickOdds(r.id, market);
  }

  function applyStakeChip(local: number) {
    setStakeLocal(local);
    ping(`${labels["bet.stake"].replace("{currency}", currency)} ${formatMoneyLocal(local, currency)}`);
  }

  function stakeKey(key: (typeof STAKE_KEYS)[number]) {
    if (key === "C") {
      setStakeLocal(0);
      return;
    }
    if (key === "⌫") {
      setStakeLocal((v) => Math.floor(v / 10));
      return;
    }
    const add = Number(key);
    setStakeLocal((v) => Math.min(999999, v + Math.round(fromUsd(add, currency))));
  }

  async function demoLogin() {
    setAuthPending(true);
    setError(null);
    const res = await signIn("credentials", {
      email: "demo@posttime.race",
      password: "posttime123",
      redirect: false,
    });
    setAuthPending(false);
    if (res?.error) {
      setError(res.error);
      return;
    }
    setIsSignedIn(true);
    ping(labels["bet.demoReady"] ?? "Demo wallet ready");
    router.refresh();
  }

  function submit() {
    setError(null);
    setMessage(null);
    if (!isSignedIn) {
      setError(labels["bet.needLogin"] ?? labels["bet.signIn"]);
      return;
    }
    if (!activeRace || !runner) {
      setError(labels["bet.pickRunner"]);
      return;
    }
    if (!Number.isFinite(stakeLocal) || stakeLocal <= 0) {
      setError(labels["bet.badStake"] ?? "Enter a stake");
      return;
    }
    setConfirmOpen(true);
  }

  function confirmBet() {
    if (!activeRace || !runner) return;
    setConfirmOpen(false);
    startTransition(async () => {
      const result = await placeBet({
        raceId: activeRace.id,
        runnerId: runner.id,
        market,
        stakeLocal,
        currency,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.ticket) {
        setTickets((prev) => [result.ticket as Ticket, ...prev].slice(0, 8));
        setBalance((b) => Math.max(0, b - result.ticket!.stake));
        setMessage(
          labels["bet.accepted"].replace(
            "{amount}",
            formatMoney(result.potentialWin ?? 0, currency),
          ),
        );
        ping(labels["bet.ticketOk"] ?? "Ticket accepted");
      }
      router.refresh();
    });
  }

  if (openRaces.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-panel p-10 text-center text-ink-muted">
        {labels["bet.empty"]}
        <div className="mt-4">
          <Link href="/races" className="text-sm font-medium text-silk hover:underline">
            {labels["bet.browseCards"]} →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {flash && (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-turf-mid px-4 py-2 text-sm font-medium text-white shadow-lg">
          {flash}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-turf-deep px-5 py-4 text-foam">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-gold-light">
            {labels["bet.terminal"]}
          </p>
          <p className="mt-1 font-display text-2xl">{labels["bet.boardTitle"]}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] uppercase tracking-wide text-foam/60">
            {labels["bet.balance"]}
          </p>
          <p className="font-display text-2xl text-gold-light">
            {isSignedIn ? formatMoney(balance, currency) : "—"}
          </p>
          {isSignedIn ? (
            <Link
              href="/deposit"
              className="mt-2 inline-flex rounded-full bg-gold px-3 py-1.5 text-xs font-semibold  text-ink-deep hover:bg-gold-light"
            >
              {labels["bet.deposit"] ?? "Deposit"}
            </Link>
          ) : (
            <button
              type="button"
              disabled={authPending}
              onClick={demoLogin}
              className="mt-2 rounded-full bg-gold px-3 py-1 text-xs font-semibold  text-ink-deep hover:bg-gold-light disabled:opacity-60"
            >
              {authPending
                ? labels["bet.placing"]
                : labels["bet.demoLogin"] ?? "Demo login & bet"}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setRegion("all");
            const first = openRaces[0];
            if (first) selectRace(first.meetingId, first.id);
          }}
          className={clsx(
            "rounded-full border px-3 py-1.5 text-sm",
            region === "all"
              ? "border-turf bg-turf-mid text-white"
              : "border-line bg-panel text-ink hover:border-turf/40",
          )}
        >
          {labels["bet.allRegions"]}
        </button>
        {regionsPresent.map((r) => (
          <button
            key={r.code}
            type="button"
            onClick={() => {
              setRegion(r.code);
              const first = openRaces.find((x) => x.region === r.code);
              if (first) selectRace(first.meetingId, first.id);
            }}
            className={clsx(
              "rounded-full border px-3 py-1.5 text-sm",
              region === r.code
                ? "border-turf bg-turf-mid text-white"
                : "border-line bg-panel text-ink hover:border-turf/40",
            )}
          >
            {r.flag} {r.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.35fr_0.95fr]">
        <section className="space-y-3">
          <h2 className="font-display text-xl text-turf">{labels["bet.meetings"]}</h2>
          {meetings.map((m) => (
            <div
              key={m.id}
              className={clsx(
                "overflow-hidden rounded-2xl border bg-panel",
                activeMeeting?.id === m.id ? "border-turf shadow-sm" : "border-line",
              )}
            >
              <button
                type="button"
                className="w-full px-4 py-3 text-left hover:bg-canvas/60"
                onClick={() => selectRace(m.id, m.races[0].id)}
              >
                <p className="text-xs uppercase tracking-wide text-ink-muted">
                  {m.region.toUpperCase()} · {m.date}
                </p>
                <p className="font-display text-lg text-turf">{m.courseName}</p>
                {m.going && (
                  <p className="text-xs text-ink-muted">
                    {labels["bet.going"]}: {m.going}
                  </p>
                )}
              </button>
              <div className="flex flex-wrap gap-1.5 border-t border-line bg-canvas/40 px-3 py-2.5">
                {m.races.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => selectRace(m.id, r.id)}
                    className={clsx(
                      "min-w-[2.5rem] rounded-md px-2.5 py-1.5 text-xs font-semibold",
                      activeRace?.id === r.id
                        ? "bg-silk text-white"
                        : "bg-panel text-ink ring-1 ring-line hover:ring-turf/40",
                    )}
                  >
                    R{r.raceNumber}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-2xl border border-line bg-panel">
          {activeRace ? (
            <>
              <div className="border-b border-line bg-canvas px-4 py-4">
                <p className="text-xs uppercase tracking-wide text-ink-muted">
                  {activeRace.courseName} · {activeRace.date}
                </p>
                <h2 className="mt-1 font-display text-2xl text-turf">
                  R{activeRace.raceNumber} · {activeRace.name}
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  {[activeRace.distance, activeRace.surface, activeRace.raceClass]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p className="mt-2 text-xs text-ink-muted">{labels["bet.tapOdds"]}</p>
              </div>

              <div className="border-b border-line px-4 py-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  {labels["bet.horsePad"] ?? "Horse number"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeRace.runners.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      disabled={r.scratched}
                      onClick={() => pickHorseNumber(r.number)}
                      className={clsx(
                        "flex h-11 w-11 items-center justify-center rounded-lg font-display text-lg font-semibold transition",
                        r.scratched && "cursor-not-allowed opacity-30",
                        runner?.id === r.id
                          ? "bg-silk text-white"
                          : "bg-turf-mid text-white hover:bg-turf-mid",
                      )}
                    >
                      {r.number}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-line bg-canvas/80 text-[11px] uppercase tracking-wide text-ink-muted">
                    <tr>
                      <th className="px-3 py-3">#</th>
                      <th className="px-3 py-3">{labels["bet.horse"]}</th>
                      <th className="hidden px-3 py-3 sm:table-cell">
                        {labels["bet.jockey"]}
                      </th>
                      <th className="px-3 py-3">{labels["bet.win"]}</th>
                      <th className="px-3 py-3">{labels["bet.place"]}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeRace.runners.map((r) => {
                      const selected = r.id === runnerId;
                      return (
                        <tr
                          key={r.id}
                          className={clsx(
                            "cursor-pointer border-b border-line/70 last:border-0",
                            r.scratched && "cursor-not-allowed opacity-40",
                            selected && !r.scratched && "bg-turf/[0.06]",
                          )}
                          onClick={() => {
                            if (!r.scratched) pickOdds(r.id, market);
                          }}
                        >
                          <td className="px-3 py-3">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-turf-mid font-display text-sm text-white">
                              {r.number}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-medium text-ink">{r.horseName}</p>
                            <p className="font-mono text-[11px] text-ink-muted">
                              {r.form ?? "—"}
                            </p>
                          </td>
                          <td className="hidden px-3 py-3 text-ink-muted sm:table-cell">
                            <p>{r.jockeyName ?? "—"}</p>
                            <p className="text-xs">{r.trainerName ?? ""}</p>
                          </td>
                          <td className="px-3 py-3">
                            <button
                              type="button"
                              disabled={r.scratched}
                              onClick={(e) => {
                                e.stopPropagation();
                                pickOdds(r.id, "WIN");
                              }}
                              className={clsx(
                                "rounded-md px-2.5 py-1.5 font-semibold transition",
                                selected && market === "WIN"
                                  ? "bg-silk text-white ring-2 ring-silk/40"
                                  : "bg-gold/20  text-ink-deep hover:bg-gold/35",
                              )}
                            >
                              {formatOdds(r.winOdds)}
                            </button>
                          </td>
                          <td className="px-3 py-3">
                            <button
                              type="button"
                              disabled={r.scratched}
                              onClick={(e) => {
                                e.stopPropagation();
                                pickOdds(r.id, "PLACE");
                              }}
                              className={clsx(
                                "rounded-md px-2.5 py-1.5 font-semibold transition",
                                selected && market === "PLACE"
                                  ? "bg-silk text-white ring-2 ring-silk/40"
                                  : "bg-canvas text-ink ring-1 ring-line hover:bg-gold/15",
                              )}
                            >
                              {formatOdds(r.placeOdds)}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="p-8 text-ink-muted">{labels["bet.empty"]}</p>
          )}
        </section>

        <aside className="space-y-4">
          <div className="sticky top-24 rounded-2xl border border-line bg-panel p-5 shadow-[0_12px_40px_rgba(15,61,46,0.06)]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-turf">{labels["bet.title"]}</h2>
              <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                {labels["bet.virtual"].replace("{currency}", currency)}
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-dashed border-line bg-canvas/50 p-3 text-sm">
              {activeRace && runner ? (
                <>
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {activeRace.courseName}
                  </p>
                  <p className="mt-1 font-medium text-ink">
                    R{activeRace.raceNumber} · #{runner.number} {runner.horseName}
                  </p>
                  <p className="mt-1 text-ink-muted">
                    {market === "WIN" ? labels["bet.win"] : labels["bet.place"]} @{" "}
                    {formatOdds(odds)}
                  </p>
                </>
              ) : (
                <p className="text-ink-muted">{labels["bet.pickRunner"]}</p>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {(["WIN", "PLACE"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMarket(m);
                    if (runner) ping(`${m === "WIN" ? labels["bet.win"] : labels["bet.place"]} @ ${formatOdds(m === "WIN" ? runner.winOdds : runner.placeOdds)}`);
                  }}
                  className={clsx(
                    "rounded-lg border px-3 py-2 text-sm font-semibold",
                    market === m
                      ? "border-silk bg-silk text-white"
                      : "border-line bg-canvas text-ink hover:border-silk/40",
                  )}
                >
                  {m === "WIN" ? labels["bet.win"] : labels["bet.place"]}
                  {runner
                    ? ` ${formatOdds(m === "WIN" ? runner.winOdds : runner.placeOdds)}`
                    : ""}
                </button>
              ))}
            </div>

            <p className="mt-4 text-xs font-medium uppercase tracking-wide text-ink-muted">
              {labels["bet.stake"].replace("{currency}", currency)}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CHIP_USD.map((usd) => {
                const local = Math.max(1, Math.round(fromUsd(usd, currency)));
                return (
                  <button
                    key={usd}
                    type="button"
                    onClick={() => applyStakeChip(local)}
                    className={clsx(
                      "rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
                      stakeLocal === local
                        ? "bg-turf-mid text-white ring-turf"
                        : "bg-panel text-ink ring-line hover:ring-turf/40",
                    )}
                  >
                    {formatMoneyLocal(local, currency)}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {STAKE_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => stakeKey(key)}
                  className="rounded-lg bg-canvas py-2 text-sm font-semibold text-ink ring-1 ring-line hover:bg-gold/20"
                >
                  {key === "C" ? (labels["bet.clear"] ?? "C") : key === "⌫" ? "⌫" : `+${key}`}
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStakeLocal((v) => Math.max(0, v - Math.round(fromUsd(10, currency))))}
                className="rounded-lg bg-canvas px-3 py-2 font-semibold ring-1 ring-line hover:bg-gold/20"
              >
                −
              </button>
              <input
                type="number"
                min={0}
                step="1"
                value={stakeLocal}
                onChange={(e) => setStakeLocal(Number(e.target.value))}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2.5 text-center text-lg font-semibold outline-none focus:border-turf"
              />
              <button
                type="button"
                onClick={() => setStakeLocal((v) => v + Math.round(fromUsd(10, currency)))}
                className="rounded-lg bg-canvas px-3 py-2 font-semibold ring-1 ring-line hover:bg-gold/20"
              >
                +
              </button>
            </div>

            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-muted">
                  {labels["bet.potential"]}
                </p>
                <p className="font-display text-3xl text-turf">
                  {formatMoneyLocal(potentialLocal, currency)}
                </p>
              </div>
              <p className="text-sm text-ink-muted">@{formatOdds(odds)}</p>
            </div>

            {!isSignedIn ? (
              <div className="mt-5 space-y-2">
                <button
                  type="button"
                  disabled={authPending}
                  onClick={demoLogin}
                  className="w-full rounded-full bg-gold py-3.5 text-sm font-semibold  text-ink-deep hover:bg-gold-light disabled:opacity-60"
                >
                  {authPending
                    ? labels["bet.placing"]
                    : labels["bet.demoLogin"] ?? "Demo login & bet"}
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/login?next=/betting")}
                  className="w-full rounded-full border border-line py-2.5 text-sm font-medium text-ink hover:bg-canvas"
                >
                  {labels["bet.signIn"]}
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={pending || !runner || stakeLocal <= 0}
                onClick={submit}
                className="mt-5 w-full rounded-full bg-turf-mid py-3.5 text-sm font-semibold text-white hover:bg-turf-mid disabled:opacity-60"
              >
                {pending ? labels["bet.placing"] : labels["bet.confirm"]}
              </button>
            )}

            {error && <p className="mt-3 text-sm text-silk">{error}</p>}
            {message && <p className="mt-3 text-sm text-turf-mid">{message}</p>}
            <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
              {labels["bet.walletNote"]
                .replace("{currencyEn}", meta.nameEn)
                .replace("{currencyZh}", meta.nameZh)}
            </p>
          </div>

          {tickets.length > 0 && (
            <div className="rounded-2xl border border-line bg-panel p-4">
              <h3 className="font-display text-lg text-turf">{labels["bet.tickets"]}</h3>
              <ul className="mt-3 space-y-3">
                {tickets.map((t) => (
                  <li
                    key={t.id}
                    className="rounded-xl border border-dashed border-line bg-canvas/40 p-3 font-mono text-xs leading-relaxed text-ink"
                  >
                    <p className="text-[10px] uppercase tracking-wide text-ink-muted">
                      GLOBAL RACE HUB · {t.id.slice(-8).toUpperCase()}
                    </p>
                    <p className="mt-1">
                      {t.courseName} · R{t.raceNumber}
                    </p>
                    <p>
                      #{t.number} {t.horseName}
                    </p>
                    <p>
                      {t.market} @ {formatOdds(t.odds)} ·{" "}
                      {formatMoney(t.stake, currency)}
                    </p>
                    <p className="text-turf">
                      {labels["bet.potential"]}: {formatMoney(t.potentialWin, currency)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {confirmOpen && runner && activeRace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-turf-deep/50 p-4 backdrop-blur-sm"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-line bg-panel p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">
              {labels["bet.confirmTitle"]}
            </p>
            <h3 className="mt-2 font-display text-2xl text-turf">
              {labels["bet.confirm"]}
            </h3>
            <div className="mt-4 space-y-1 rounded-xl bg-canvas p-4 text-sm text-ink">
              <p>
                {activeRace.courseName} · R{activeRace.raceNumber} {activeRace.name}
              </p>
              <p>
                #{runner.number} {runner.horseName}
              </p>
              <p>
                {market === "WIN" ? labels["bet.win"] : labels["bet.place"]} @{" "}
                {formatOdds(odds)}
              </p>
              <p>
                {labels["bet.stake"].replace("{currency}", currency)}:{" "}
                {formatMoneyLocal(stakeLocal, currency)}
              </p>
              <p className="font-semibold text-turf">
                {labels["bet.potential"]}: {formatMoneyLocal(potentialLocal, currency)}
              </p>
              <p className="text-xs text-ink-muted">
                ≈ {formatMoney(stakeUsd, "USD")} ledger debit
              </p>
            </div>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm font-medium text-ink hover:bg-canvas"
              >
                {labels["bet.cancel"]}
              </button>
              <button
                type="button"
                onClick={confirmBet}
                className="flex-1 rounded-full bg-turf-mid px-4 py-2.5 text-sm font-semibold text-white hover:bg-turf-mid"
              >
                {labels["bet.confirmYes"]}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
