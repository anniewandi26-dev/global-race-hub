"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BRAND_NAME } from "@/lib/brand";

const DURATION_MS = 10_000;
const STORAGE_KEY = "grh_splash_done";
const COVER_SRC = "/racing/cover-splash-hd.gif";

export function EntrySplash({
  startLabel,
  loadingLabel,
  enterLabel,
}: {
  startLabel: string;
  loadingLabel: string;
  enterLabel: string;
}) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [running, setRunning] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setMounted(true);
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      /* private mode */
    }
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || !running) return;

    const started = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(100, ((now - started) / DURATION_MS) * 100);
      setProgress(p);
      if (p < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        try {
          sessionStorage.setItem(STORAGE_KEY, "1");
        } catch {
          /* ignore */
        }
        setLeaving(true);
        window.setTimeout(() => setVisible(false), 520);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
    };
  }, [visible, running]);

  if (!mounted || !visible) return null;

  const pct = Math.floor(progress);

  return createPortal(
    <div
      className={`fixed inset-0 z-[300] flex items-center justify-center bg-[#142016] transition-opacity duration-500 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={running ? loadingLabel : startLabel}
    >
      <div className="relative h-[100dvh] w-full max-w-[430px] overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.5)]">
        {/* Race art stretches downward into the former green box */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={COVER_SRC}
          alt=""
          width={1080}
          height={959}
          decoding="async"
          fetchPriority="high"
          className="splash-cover-stretch absolute inset-0 h-full w-full object-cover object-[center_35%]"
          draggable={false}
        />

        {/* Soft readability veil only — no solid green slab */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[radial-gradient(ellipse_at_bottom,rgba(198,167,94,0.22),transparent_72%)]" />

        {/* Brand + CTA sit on the stretched area */}
        <div className="splash-panel-in absolute inset-x-0 bottom-0 z-[1] px-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-4">
          <div className="rounded-2xl border border-white/15 bg-black/25 px-4 py-3.5 backdrop-blur-[6px]">
            <p className="text-center font-display text-[1.2rem] font-semibold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              {BRAND_NAME}
            </p>
            <p className="mt-1 text-center text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-light">
              LIVE · BET · WIN
            </p>

            {!running ? (
              <button
                type="button"
                onClick={() => {
                  setProgress(0);
                  setRunning(true);
                }}
                className="mt-3.5 w-full rounded-full bg-gradient-to-r from-[#9a7a35] via-gold to-[#e2c878] px-4 py-3 text-sm font-bold tracking-wide text-[#1a120a] shadow-[0_8px_24px_rgba(198,167,94,0.4)] transition hover:brightness-110 active:scale-[0.98] touch-manipulation"
              >
                {startLabel}
              </button>
            ) : (
              <>
                <div className="relative mt-3.5 overflow-hidden rounded-full border border-gold/30 bg-black/45">
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#9a7a35] via-gold to-[#e2c878] transition-[width] duration-100 ease-linear"
                    style={{ width: `${progress}%` }}
                  />
                  <div className="relative flex items-center justify-between gap-2 px-4 py-2.5">
                    <span className="text-xs font-semibold text-white">{loadingLabel}</span>
                    <span className="font-display text-lg tabular-nums text-white">{pct}%</span>
                  </div>
                </div>
                {pct >= 100 ? (
                  <p className="mt-2 text-center text-[11px] text-gold-light/90">{enterLabel}</p>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
