"use client";

import { formatOdds } from "@/lib/format";

type Runner = {
  id: string;
  number: number;
  horseName: string;
  jockeyName: string | null;
  trainerName: string | null;
  draw: number | null;
  form: string | null;
  winOdds: number;
  placeOdds: number;
  finishPos: number | null;
  scratched: boolean;
};

export function RunnerTable({
  runners,
  status,
  onSelect,
}: {
  runners: Runner[];
  status: string;
  onSelect?: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line bg-canvas/80 text-xs uppercase tracking-wide text-ink-muted">
          <tr>
            <th className="px-4 py-3">No.</th>
            <th className="px-4 py-3">Horse</th>
            <th className="px-4 py-3">Jockey / Trainer</th>
            <th className="px-4 py-3">Draw</th>
            <th className="px-4 py-3">Form</th>
            <th className="px-4 py-3">Win</th>
            <th className="px-4 py-3">Place</th>
            {status === "FT" && <th className="px-4 py-3">Pos</th>}
          </tr>
        </thead>
        <tbody>
          {runners
            .slice()
            .sort((a, b) => a.number - b.number)
            .map((runner) => (
              <tr
                key={runner.id}
                className={`border-b border-line/70 last:border-0 ${
                  runner.scratched ? "opacity-45" : "hover:bg-turf/[0.03]"
                }`}
                onClick={() => !runner.scratched && onSelect?.(runner.id)}
              >
                <td className="px-4 py-3 font-semibold text-turf">{runner.number}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{runner.horseName}</p>
                  {runner.scratched && (
                    <span className="text-xs uppercase text-silk">Scratched</span>
                  )}
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  <p>{runner.jockeyName ?? "—"}</p>
                  <p className="text-xs">{runner.trainerName ?? ""}</p>
                </td>
                <td className="px-4 py-3">{runner.draw ?? "—"}</td>
                <td className="px-4 py-3 font-mono text-xs">{runner.form ?? "—"}</td>
                <td className="px-4 py-3">
                  <span className="odds-flash inline-block rounded-md bg-gold/15 px-2 py-1 font-semibold   text-ink-deep">
                    {formatOdds(runner.winOdds)}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium text-ink-muted">
                  {formatOdds(runner.placeOdds)}
                </td>
                {status === "FT" && (
                  <td className="px-4 py-3 font-display text-lg text-turf">
                    {runner.finishPos ?? "—"}
                  </td>
                )}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
