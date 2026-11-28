"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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

type RunnerOption = {
  id: string;
  number: number;
  horseName: string;
  winOdds: number;
  placeOdds: number;
  scratched: boolean;
};

export type BetSlipLabels = {
  title: string;
  virtual: string;
  winPlace: string;
  runner: string;
  stake: string;
  potential: string;
  confirm: string;
  signIn: string;
  placing: string;
  walletNote: string;
  accepted: string;
};

export function BetSlip({
  raceId,
  runners,
  signedIn,
  currency,
  labels,
}: {
  raceId: string;
  runners: RunnerOption[];
  signedIn: boolean;
  currency: CurrencyCode;
  labels: BetSlipLabels;
}) {
  const router = useRouter();
  const meta = getCurrency(currency);
  const [runnerId, setRunnerId] = useState(runners.find((r) => !r.scratched)?.id ?? "");
  const [market, setMarket] = useState<"WIN" | "PLACE">("WIN");
  const defaultStakeLocal = Math.max(10, Math.round(fromUsd(100, currency)));
  const [stakeLocal, setStakeLocal] = useState(defaultStakeLocal);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const runner = runners.find((r) => r.id === runnerId);
  const odds = runner ? (market === "WIN" ? runner.winOdds : runner.placeOdds) : 0;
  const stakeUsd = toUsd(stakeLocal, currency);
  const potentialUsd = runner ? stakeUsd * odds : 0;

  function submit() {
    setMessage(null);
    setError(null);
    if (!signedIn) {
      router.push("/login");
      return;
    }
    startTransition(async () => {
      const result = await placeBet({
        raceId,
        runnerId,
        market,
        stakeLocal,
        currency,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      setMessage(
        labels.accepted.replace(
          "{amount}",
          formatMoney(result.potentialWin ?? potentialUsd, currency),
        ),
      );
      router.refresh();
    });
  }

  return (
    <aside className="sticky top-24 rounded-2xl border border-line bg-panel p-5 shadow-[0_12px_40px_rgba(15,61,46,0.06)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-turf">{labels.title}</h2>
        <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide   text-ink-deep">
          {labels.virtual}
        </span>
      </div>
      <p className="mt-1 text-xs text-ink-muted">{labels.winPlace}</p>

      <label className="mt-5 block text-xs font-medium uppercase tracking-wide text-ink-muted">
        {labels.runner}
        <select
          className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm text-ink outline-none focus:border-turf"
          value={runnerId}
          onChange={(e) => setRunnerId(e.target.value)}
        >
          {runners.map((r) => (
            <option key={r.id} value={r.id} disabled={r.scratched}>
              #{r.number} {r.horseName}
              {r.scratched ? " (scr)" : ""}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {(["WIN", "PLACE"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMarket(m)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
              market === m
                ? "border-silk bg-silk text-white"
                : "border-line bg-canvas text-ink hover:border-silk/40"
            }`}
          >
            {m}
            {runner ? ` ${formatOdds(m === "WIN" ? runner.winOdds : runner.placeOdds)}` : ""}
          </button>
        ))}
      </div>

      <label className="mt-4 block text-xs font-medium uppercase tracking-wide text-ink-muted">
        {labels.stake}
        <input
          type="number"
          min={1}
          step="0.01"
          value={stakeLocal}
          onChange={(e) => setStakeLocal(Number(e.target.value))}
          className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm outline-none focus:border-turf"
        />
      </label>

      <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-muted">{labels.potential}</p>
          <p className="font-display text-2xl text-turf">
            {formatMoneyLocal(stakeLocal * odds, currency)}
          </p>
        </div>
        <p className="text-sm text-ink-muted">@{formatOdds(odds)}</p>
      </div>

      <button
        type="button"
        disabled={pending || !runner}
        onClick={submit}
        className="mt-5 w-full rounded-full bg-turf-mid py-3 text-sm font-semibold text-white transition hover:bg-turf-mid disabled:opacity-60"
      >
        {pending ? labels.placing : signedIn ? labels.confirm : labels.signIn}
      </button>

      {error && <p className="mt-3 text-sm text-silk">{error}</p>}
      {message && <p className="mt-3 text-sm text-turf-mid">{message}</p>}
      <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
        {labels.walletNote
          .replace("{currencyEn}", meta.nameEn)
          .replace("{currencyZh}", meta.nameZh)}
      </p>
    </aside>
  );
}
