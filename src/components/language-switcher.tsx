"use client";

import { useState } from "react";
import { LOCALES, LOCALE_META, type Locale } from "@/i18n/config";

export function LanguageSwitcher({
  value,
  manual,
  label,
  autoLabel,
  compact = false,
  /** Compact chip for mobile top bar (outside the menu) */
  header = false,
  className,
}: {
  value: Locale;
  manual: boolean;
  label: string;
  autoLabel: string;
  /** Full-width select for mobile drawer */
  compact?: boolean;
  header?: boolean;
  className?: string;
}) {
  const [pending, setPending] = useState(false);
  const selectValue = manual ? value : "__auto__";
  const autoText = `${autoLabel} · ${LOCALE_META[value].native}`;
  const headerText = manual
    ? LOCALE_META[value].native
    : autoLabel.length <= 4
      ? `${autoLabel} · ${LOCALE_META[value].native}`
      : LOCALE_META[value].native;

  async function apply(next: string) {
    setPending(true);
    try {
      const res = await fetch("/api/language", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next === "__auto__" ? { auto: true } : { locale: next }),
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("language switch failed");

      const url = new URL(window.location.href);
      // Drop one-shot ?lang=auto so it cannot override the new manual cookie.
      url.searchParams.delete("lang");
      if (next === "__auto__") {
        url.searchParams.set("lang", "auto");
      }
      // Bust any stale RSC/html cache on the tunnel.
      url.searchParams.set("_", String(Date.now()));
      window.location.assign(url.toString());
    } catch {
      setPending(false);
    }
  }

  if (header) {
    return (
      <label className={`relative inline-flex min-w-0 max-w-[7.5rem] shrink ${className ?? ""}`}>
        <select
          value={selectValue}
          disabled={pending}
          aria-label={label}
          title={manual ? `${label}: ${LOCALE_META[value].native}` : autoText}
          className="w-full appearance-none truncate rounded-full border border-line bg-panel py-1.5 pl-2.5 pr-6 text-[11px] font-semibold text-ink outline-none focus:border-turf disabled:opacity-60"
          onChange={(e) => {
            void apply(e.target.value);
          }}
        >
          <option value="__auto__">{autoText}</option>
          {LOCALES.map((code) => (
            <option key={code} value={code}>
              {LOCALE_META[code].native}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-ink-muted">
          ▾
        </span>
        <span className="sr-only">{headerText}</span>
      </label>
    );
  }

  return (
    <label className={`flex min-w-0 items-center gap-1.5 text-xs text-ink-muted ${className ?? ""}`}>
      {!compact ? <span className="hidden lg:inline">{label}</span> : null}
      <select
        value={selectValue}
        disabled={pending}
        aria-label={label}
        title={
          manual
            ? `${label}: ${LOCALE_META[value].native} (manual)`
            : autoText
        }
        className={
          compact
            ? "w-full rounded-full border border-line bg-panel px-3 py-2 text-sm font-medium text-ink outline-none focus:border-turf disabled:opacity-60"
            : "max-w-[11rem] rounded-full border border-line bg-panel px-2 py-1.5 text-xs font-medium text-ink outline-none focus:border-turf disabled:opacity-60 sm:max-w-[16rem]"
        }
        onChange={(e) => {
          void apply(e.target.value);
        }}
      >
        <option value="__auto__">{autoText}</option>
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_META[code].native}
          </option>
        ))}
      </select>
    </label>
  );
}
