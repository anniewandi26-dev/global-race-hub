"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { APP_READY_EVENT } from "@/components/register-promo";

const DURATION_MS = 10_000;
const STORAGE_KEY = "grh_splash_done";
const COVER_SRC = "/racing/cover-splash-hd.gif";

function signalAppReady() {
  try {
    window.dispatchEvent(new Event(APP_READY_EVENT));
  } catch {
    /* ignore */
  }
}

export function EntrySplash({
  startLabel,
  loadingLabel,
  enterLabel,
}: {
  startLabel: string;
  loadingLabel: string;
  enterLabel: string;
}) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [running, setRunning] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setMounted(true);
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === "1") {
        // Defer so RegisterPromo can attach its listener first.
        window.setTimeout(() => signalAppReady(), 0);
        return;
      }
    } catch {
      window.setTimeout(() => signalAppReady(), 0);
      return;
    }

    // Fresh entry — previous visitor gone: balances → 0, logged out
    (async () => {
      try {
        await fetch("/api/demo-reset", { method: "POST", cache: "no-store" });
      } catch {
        /* ignore */
      }
      try {
        await signOut({ redirect: false });
      } catch {
        /* ignore */
      }
      router.refresh();
    })();

    setVisible(true);
  }, [router]);

  useEffect(() => {
    const shell = document.querySelector(".phone-shell-scroll") as HTMLElement | null;
    const unlock = () => {
      if (shell) {
        shell.style.removeProperty("overflow");
        shell.style.removeProperty("touch-action");
      }
    };

    if (!visible) {
      unlock();
      return;
    }

    if (shell) {
      shell.style.overflow = "hidden";
      shell.style.touchAction = "none";
    }
    return unlock;
  }, [visible]);

  useEffect(() => {
    if (!visible || !running) return;

    const started = performance.now();
    let raf = 0;
    let leaveTimer = 0;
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
        const shell = document.querySelector(".phone-shell-scroll") as HTMLElement | null;
        if (shell) {
          shell.style.removeProperty("overflow");
          shell.style.removeProperty("touch-action");
        }
        leaveTimer = window.setTimeout(() => {
          setVisible(false);
          signalAppReady();
        }, 420);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      if (leaveTimer) window.clearTimeout(leaveTimer);
    };
  }, [visible, running]);

  if (!mounted || !visible) return null;

  const pct = Math.floor(progress);

  return createPortal(
    <div
      className={`absolute inset-0 z-[300] bg-black transition-opacity duration-500 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      data-splash="1"
      aria-label={running ? loadingLabel : startLabel}
    >
      <div className="flex h-full w-full flex-col overflow-hidden bg-black">
        <div className="splash-media-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={COVER_SRC}
            alt=""
            width={1080}
            height={959}
            decoding="async"
            fetchPriority="high"
            className="splash-cover-fit"
            draggable={false}
          />
        </div>

        <div className="splash-cta-slot splash-panel-in">
          {!running ? (
            <button
              type="button"
              onClick={() => {
                setProgress(0);
                setRunning(true);
              }}
              className="w-full max-w-[22rem] touch-manipulation active:scale-[0.98]"
              style={{
                borderRadius: 9999,
                border: "1px solid rgba(226, 200, 120, 0.55)",
                padding: "14px 16px",
                fontSize: 16,
                fontWeight: 800,
                letterSpacing: "0.04em",
                color: "#fff8e7",
                background:
                  "linear-gradient(90deg, rgba(154,122,53,0.45) 0%, rgba(198,167,94,0.5) 45%, rgba(226,200,120,0.48) 100%)",
                boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              }}
            >
              {startLabel}
            </button>
          ) : (
            <div className="w-full max-w-[22rem]">
              <div
                className="relative overflow-hidden rounded-full"
                style={{
                  border: "1px solid rgba(198,167,94,0.4)",
                  background: "rgba(0,0,0,0.35)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                }}
              >
                <div
                  className="absolute inset-y-0 left-0 transition-[width] duration-100 ease-linear"
                  style={{
                    width: `${progress}%`,
                    background:
                      "linear-gradient(90deg, rgba(154,122,53,0.7), rgba(198,167,94,0.75), rgba(226,200,120,0.7))",
                  }}
                />
                <div className="relative flex items-center justify-between gap-2 px-4 py-3">
                  <span className="text-sm font-semibold" style={{ color: "#fff" }}>
                    {loadingLabel}
                  </span>
                  <span className="font-display text-lg tabular-nums" style={{ color: "#fff" }}>
                    {pct}%
                  </span>
                </div>
              </div>
              {pct >= 100 ? (
                <p className="mt-2 text-center text-xs" style={{ color: "#e2c878" }}>
                  {enterLabel}
                </p>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>,
    (typeof document !== "undefined" &&
      document.querySelector(".phone-shell")) ||
      document.body,
  );
}
