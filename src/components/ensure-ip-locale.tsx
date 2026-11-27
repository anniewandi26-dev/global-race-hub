"use client";

import { useEffect, useRef } from "react";

/**
 * When language is in Auto (IP) mode, heal mismatches:
 * - stale RSC/tunnel HTML showing the wrong lang
 * - cookie locale drifting from the live /api/geo IP match
 */
export function EnsureIpLocale({
  manual,
  locale,
}: {
  manual?: boolean;
  locale?: string;
  country?: string | null;
}) {
  const tried = useRef(false);

  useEffect(() => {
    if (manual || tried.current) return;
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    // Avoid loops after an explicit auto refresh.
    if (params.get("lang") === "auto" || params.has("_ipheal")) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/geo", { cache: "no-store", credentials: "same-origin" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          locale?: string | null;
          manual?: boolean;
        };
        if (cancelled || data.manual) return;
        const live = data.locale;
        if (!live || !locale || live === locale) return;
        // Live IP locale disagrees with the HTML we rendered — hard reload into auto.
        tried.current = true;
        const url = new URL(window.location.href);
        url.searchParams.set("lang", "auto");
        url.searchParams.set("_ipheal", "1");
        window.location.replace(url.toString());
      } catch {
        /* ignore */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [manual, locale]);

  return null;
}
