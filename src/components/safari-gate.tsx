"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BRAND_NAME } from "@/lib/brand";
import { DEVICE } from "@/lib/device";
import {
  isAppleTouchDevice,
  isSafariBrowser,
  safariPrimaryHref,
  tryOpenInSafari,
} from "@/lib/safari";

const SAFARI_OK_KEY = "grh_safari_ok";
const BG_SRC = "/racing/safari-gate-bg.gif";

export function SafariGate({ cta: initialCta }: { cta: string }) {
  const [mounted, setMounted] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [portalEl, setPortalEl] = useState<Element | null>(null);
  const [cta, setCta] = useState(initialCta);
  const [openHref, setOpenHref] = useState("#");

  useEffect(() => {
    setCta(initialCta);
  }, [initialCta]);

  useEffect(() => {
    setMounted(true);
    setPortalEl(document.querySelector(".phone-shell") || document.body);
    setOpenHref(safariPrimaryHref() || window.location.href);

    if (isSafariBrowser()) {
      try {
        localStorage.setItem(SAFARI_OK_KEY, "1");
      } catch {
        /* ignore */
      }
      setBlocked(false);
      return;
    }

    // Auto hand-off only on iPhone / iPad — never break desktop tabs with x-safari-*.
    if (isAppleTouchDevice()) {
      tryOpenInSafari();
    }

    setBlocked(true);

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/geo", {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          labels?: { "safari.cta"?: string };
        };
        const live = data.labels?.["safari.cta"]?.trim();
        if (live) setCta(live);
      } catch {
        /* keep SSR CTA */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!mounted || !blocked || !portalEl) return null;

  return createPortal(
    <div
      className="absolute inset-0 z-[10050] flex items-center justify-center overflow-hidden"
      style={{
        width: "100%",
        height: "100%",
        maxWidth: DEVICE.width,
        maxHeight: DEVICE.height,
        paddingTop: `max(0.75rem, ${DEVICE.safeTop * 0.35}px, env(safe-area-inset-top, 0px))`,
        paddingBottom: `max(1.25rem, ${DEVICE.safeBottom}px, env(safe-area-inset-bottom, 0px))`,
        paddingLeft: 12,
        paddingRight: 12,
        WebkitUserSelect: "none",
        userSelect: "none",
      }}
      role="alertdialog"
      aria-modal="true"
      aria-label={cta}
      data-safari-gate="1"
      data-device={DEVICE.id}
    >
      <div className="absolute inset-0 overflow-hidden bg-black" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={BG_SRC}
          alt=""
          width={DEVICE.pixels.width}
          height={DEVICE.pixels.height}
          className="h-full w-full"
          style={{
            objectFit: "cover",
            objectPosition: "center 35%",
            WebkitTouchCallout: "none",
          }}
          draggable={false}
        />
        <div className="absolute inset-0 bg-[#020814]/40" />
      </div>

      <div
        className="relative z-[1] w-full overflow-hidden rounded-2xl"
        style={{
          maxWidth: Math.min(320, DEVICE.width - 32),
          background: "rgba(6, 16, 36, 0.38)",
          border: "1px solid rgba(120, 220, 255, 0.45)",
          boxShadow:
            "0 0 0 1px rgba(80, 200, 255, 0.12) inset, 0 16px 40px rgba(0,0,0,0.45)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
        }}
      >
        <div className="px-4 pb-2 pt-5">
          <div
            className="mx-auto flex w-full max-w-[13rem] flex-col items-center rounded-xl px-3 py-2.5"
            style={{
              background: "rgba(0, 20, 40, 0.32)",
              border: "1px solid rgba(120, 220, 255, 0.35)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
          >
            <p
              className="font-display text-lg font-semibold tracking-tight"
              style={{ color: "#7ef0c0" }}
            >
              Safari
            </p>
            <p
              className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: "rgba(200, 240, 255, 0.7)" }}
            >
              {BRAND_NAME}
            </p>
          </div>
        </div>

        <div className="px-4 pb-4 pt-3">
          <a
            href={openHref}
            onClick={(e) => {
              // Prefer scheme hand-off on iOS; keep <a> for long-press / fallback.
              if (isAppleTouchDevice()) {
                e.preventDefault();
                tryOpenInSafari();
              }
            }}
            className="block w-full rounded-full px-3 py-3 text-center text-sm font-extrabold tracking-wide active:scale-[0.98]"
            style={{
              color: "#e8fbff",
              textDecoration: "none",
              background:
                "linear-gradient(90deg, rgba(40,160,220,0.35) 0%, rgba(80,220,200,0.4) 50%, rgba(120,230,255,0.38) 100%)",
              border: "1px solid rgba(140, 230, 255, 0.55)",
              boxShadow: "0 6px 18px rgba(40, 180, 255, 0.25)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            {cta}
          </a>
        </div>
      </div>
    </div>,
    portalEl,
  );
}
