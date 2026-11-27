"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import clsx from "clsx";
import { setCurrency } from "@/lib/actions/currency";
import {
  CURRENCIES,
  USD_RATES,
  currencyDisplayName,
  type CurrencyCode,
} from "@/lib/currency";

export function CurrencyPicker({
  value,
  locale,
}: {
  value: CurrencyCode;
  locale?: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <ul className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
      {CURRENCIES.map((c) => (
        <li key={c.code}>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (c.code === value) return;
              startTransition(async () => {
                await setCurrency(c.code);
                router.refresh();
              });
            }}
            className={clsx(
              "w-full rounded-lg border px-2 py-2 text-left transition disabled:opacity-60",
              c.code === value
                ? "border-turf bg-turf/5 font-semibold text-turf"
                : "border-line text-ink-muted hover:border-turf/40 hover:text-ink",
            )}
          >
            {c.code} {currencyDisplayName(c.code, locale)}
            <span className="mt-0.5 block opacity-70">1 USD = {USD_RATES[c.code]}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
