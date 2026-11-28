import Link from "next/link";
import { regionsForHome } from "@/lib/geo-preferences";
import type { RegionCode } from "@/lib/regions";
import clsx from "clsx";

export function RegionTabs({
  active,
  guideLabel,
  homeRegion,
  allLabel = "All",
}: {
  active?: string;
  guideLabel?: string;
  homeRegion?: RegionCode | null;
  allLabel?: string;
}) {
  const regions = regionsForHome(homeRegion);
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href="/races"
        className={clsx(
          "rounded-full border px-3 py-1.5 text-sm transition",
          !active
            ? "border-turf bg-turf-mid text-white"
            : "border-line bg-panel text-ink hover:border-turf/40",
        )}
      >
        {allLabel}
      </Link>
      {regions.map((region) => (
        <Link
          key={region.code}
          href={`/races?region=${region.code}`}
          className={clsx(
            "rounded-full border px-3 py-1.5 text-sm transition",
            active === region.code
              ? "border-turf bg-turf-mid text-white"
              : "border-line bg-panel text-ink hover:border-turf/40",
          )}
        >
          {region.flag} {region.label}
        </Link>
      ))}
      {active && guideLabel && (
        <Link
          href={`/regions/${active}`}
          className="rounded-full border border-gold/50 bg-gold/15 px-3 py-1.5 text-sm font-medium   text-ink-deep hover:bg-gold/25"
        >
          {guideLabel}
        </Link>
      )}
    </div>
  );
}
