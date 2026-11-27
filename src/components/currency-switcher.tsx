"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setCurrency } from "@/lib/actions/currency";
import {
  CURRENCIES,
  currencyDisplayName,
  type CurrencyCode,
} from "@/lib/currency";

export function CurrencySwitcher({
  value,
  locale,
  compact = false,
  className,
}: {
  value: CurrencyCode;
  locale?: string | null;
  /** Code-only options for tight bars / drawers */
  compact?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label className={`flex min-w-0 items-center gap-1.5 text-xs text-ink-muted ${className ?? ""}`}>
      {!compact ? <span className="hidden sm:inline">Currency</span> : null}
      <select
        value={value}
        disabled={pending}
        aria-label="Currency"
        className={
          compact
            ? "w-full rounded-full border border-line bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-turf disabled:opacity-60"
            : "max-w-[5.75rem] rounded-full border border-line bg-white px-2 py-1 text-xs font-medium text-ink outline-none focus:border-turf disabled:opacity-60 sm:max-w-[9rem]"
        }
        onChange={(e) => {
          const next = e.target.value;
          startTransition(async () => {
            await setCurrency(next);
            router.refresh();
          });
        }}
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {compact
              ? c.code
              : `${c.code} · ${currencyDisplayName(c.code, locale)}`}
          </option>
        ))}
      </select>
    </label>
  );
}
