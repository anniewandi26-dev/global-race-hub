"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { BRAND_NAME } from "@/lib/brand";

/** Fired by EntrySplash when the visitor is inside the real site. */
export const APP_READY_EVENT = "grh:app-ready";

const DELAY_MS = 10_000;

/**
 * $100 offer: timer starts only after the visitor is on `/` and the splash
 * is gone — not when the link is first clicked / tunnel loads.
 */
export function RegisterPromo({
  eyebrow,
  title,
  amountLabel,
  amountHint,
  body,
  step1,
  step2,
  step3,
  cta,
  later,
  closeLabel,
}: {
  signedIn?: boolean;
  eyebrow: string;
  title: string;
  amountLabel: string;
  amountHint: string;
  body: string;
  step1: string;
  step2: string;
  step3: string;
  cta: string;
  later: string;
  closeLabel: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [portalEl, setPortalEl] = useState<Element | null>(null);

  useEffect(() => {
    setMounted(true);
    setPortalEl(document.querySelector(".phone-shell") || document.body);
  }, []);

  useEffect(() => {
    setOpen(false);

    if (pathname !== "/") return;

    let cancelled = false;
    let delayTimer = 0;
    let pollTimer = 0;
    let armed = false;

    const splashUp = () => Boolean(document.querySelector('[data-splash="1"]'));

    /** Home is "entered" once splash is gone on `/`. */
    const homeEntered = () => !splashUp();

    const show = () => {
      if (cancelled || pathname !== "/" || splashUp()) return;
      setOpen(true);
    };

    const arm = () => {
      if (cancelled || armed || !homeEntered()) return;
      armed = true;
      delayTimer = window.setTimeout(show, DELAY_MS);
    };

    const tryArm = () => {
      if (homeEntered()) arm();
    };

    window.addEventListener(APP_READY_EVENT, tryArm);
    tryArm();
    pollTimer = window.setInterval(() => {
      if (cancelled || armed) {
        window.clearInterval(pollTimer);
        return;
      }
      tryArm();
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(delayTimer);
      window.clearInterval(pollTimer);
      window.removeEventListener(APP_READY_EVENT, tryArm);
    };
  }, [pathname]);

  if (!mounted || !open || pathname !== "/" || !portalEl) return null;

  const steps = [step1, step2, step3];

  function claim() {
    setOpen(false);
    router.push("/register");
  }

  return createPortal(
    <div
      className="absolute inset-0 z-[10060] flex items-center justify-center px-3"
      style={{
        paddingTop: `max(0.75rem, env(safe-area-inset-top, 0px))`,
        paddingBottom: `max(5.5rem, calc(env(safe-area-inset-bottom, 0px) + 4.25rem))`,
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reg-promo-title"
      data-register-promo="1"
    >
      <button
        type="button"
        aria-label={closeLabel}
        className="absolute inset-0 bg-black/80"
        onClick={() => setOpen(false)}
      />

      <div
        className="relative z-[1] flex w-full max-w-[19.5rem] max-h-full flex-col overflow-hidden rounded-2xl border border-gold/50"
        style={{
          background:
            "linear-gradient(165deg, #1c3026 0%, #0b1210 55%, #080e0c 100%)",
          boxShadow: "0 16px 40px rgba(0,0,0,0.7)",
        }}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={closeLabel}
          className="absolute right-2 top-2 z-[2] inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white"
        >
          <span className="text-base leading-none">×</span>
        </button>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-1 pt-3.5">
          <p className="pr-8 text-center text-[9px] font-bold uppercase tracking-[0.24em] text-gold-light">
            {eyebrow}
          </p>
          <p
            id="reg-promo-title"
            className="mt-1 text-center font-display text-[1.2rem] font-semibold leading-snug text-white"
          >
            {title}
          </p>

          <div className="mx-auto mt-2.5 flex w-full max-w-[13rem] flex-col items-center rounded-xl border border-gold/45 bg-black/45 px-3 py-2.5">
            <span className="rounded-full border border-gold/45 bg-gold/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-gold-light">
              {amountHint}
            </span>
            <p className="mt-0.5 font-display text-[2.4rem] font-semibold leading-none tracking-tight text-gold-light">
              {amountLabel}
            </p>
            <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/65">
              {BRAND_NAME}
            </p>
          </div>

          <p className="mt-2 text-center text-[11px] leading-snug text-white/70">{body}</p>

          <ol className="mt-2 space-y-1.5 border-t border-white/10 pt-2">
            {steps.map((label, i) => (
              <li key={label} className="flex items-start gap-2 text-[11px] leading-snug text-white/88">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-gold/15 font-display text-[11px] text-gold-light">
                  {i + 1}
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="shrink-0 space-y-1.5 border-t border-white/10 px-4 pb-3 pt-2.5">
          <button
            type="button"
            onClick={claim}
            className="w-full rounded-full px-3 py-2.5 text-center text-sm font-extrabold tracking-wide active:scale-[0.98]"
            style={{
              color: "#1a120a",
              background: "linear-gradient(90deg, #9a7a35 0%, #c6a75e 45%, #e2c878 100%)",
              boxShadow: "0 6px 16px rgba(198,167,94,0.35)",
            }}
          >
            {cta}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full py-1 text-center text-[11px] font-semibold text-white/55"
          >
            {later}
          </button>
        </div>
      </div>
    </div>,
    portalEl,
  );
}
