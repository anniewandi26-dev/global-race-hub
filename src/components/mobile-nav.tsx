"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { BRAND_NAME } from "@/lib/brand";

export type MobileNavItem = {
  href: string;
  label: string;
  accent?: boolean;
};

export function MobileNav({
  items,
  menuLabel,
  closeLabel,
  accountHref,
  accountLabel,
  authHref,
  authLabel,
  prefs,
  prefsTitle,
}: {
  items: MobileNavItem[];
  menuLabel: string;
  closeLabel: string;
  accountHref?: string;
  accountLabel?: string;
  authHref: string;
  authLabel: string;
  /** Language + currency controls rendered inside the drawer */
  prefs?: ReactNode;
  prefsTitle?: string;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const panelId = useId();
  const ignoreCloseUntil = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const shell = document.querySelector(".phone-shell-scroll") as HTMLElement | null;
    const prevShell = shell?.style.overflow ?? "";
    if (shell) shell.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      if (shell) {
        if (prevShell) shell.style.overflow = prevShell;
        else shell.style.removeProperty("overflow");
      }
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function openMenu(e: React.SyntheticEvent) {
    e.preventDefault();
    e.stopPropagation();
    // Same finger/mouse up must not instantly hit the new backdrop.
    ignoreCloseUntil.current = Date.now() + 450;
    setOpen(true);
  }

  function closeMenu() {
    if (Date.now() < ignoreCloseUntil.current) return;
    setOpen(false);
  }

  const portalRoot =
    (typeof document !== "undefined" &&
      (document.querySelector(".phone-shell") as HTMLElement | null)) ||
    (typeof document !== "undefined" ? document.body : null);

  const drawer =
    open && mounted && portalRoot
      ? createPortal(
          <div
            id={panelId}
            className="absolute inset-0 z-[200]"
            role="dialog"
            aria-modal="true"
            aria-label={menuLabel}
          >
            <button
              type="button"
              className="absolute inset-0 bg-turf-deep/55"
              aria-label={closeLabel}
              onPointerUp={(e) => {
                e.preventDefault();
                closeMenu();
              }}
              onClick={(e) => {
                e.preventDefault();
                closeMenu();
              }}
            />
            <div
              className="absolute right-0 top-0 flex h-full w-[min(18rem,88%)] flex-col bg-canvas shadow-2xl"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-4">
                <p className="font-display text-lg text-turf sm:text-xl">{BRAND_NAME}</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-line bg-panel text-ink"
                  aria-label={closeLabel}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M6 6l12 12M18 6L6 18"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              {prefs ? (
                <div className="space-y-3 border-b border-line px-4 py-4">
                  {prefsTitle ? (
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                      {prefsTitle}
                    </p>
                  ) : null}
                  <div className="space-y-2">{prefs}</div>
                </div>
              ) : null}

              <nav className="flex-1 overflow-y-auto overscroll-contain px-3 py-3">
                <ul className="space-y-1">
                  {items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={clsx(
                          "block rounded-xl px-4 py-3.5 text-base font-medium touch-manipulation",
                          item.accent
                            ? "bg-silk/10 text-silk"
                            : "text-ink hover:bg-turf/5 hover:text-turf",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="space-y-2 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {accountHref && accountLabel ? (
                  <Link
                    href={accountHref}
                    onClick={() => setOpen(false)}
                    className="block rounded-full bg-turf-mid px-4 py-3.5 text-center text-sm font-semibold text-white touch-manipulation"
                  >
                    {accountLabel}
                  </Link>
                ) : (
                  <Link
                    href={authHref}
                    onClick={() => setOpen(false)}
                    className="block rounded-full bg-turf-mid px-4 py-3.5 text-center text-sm font-semibold text-white touch-manipulation"
                  >
                    {authLabel}
                  </Link>
                )}
              </div>
            </div>
          </div>,
          portalRoot,
        )
      : null;

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={menuLabel}
        onPointerDown={(e) => {
          if (!open) openMenu(e);
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (open) {
            setOpen(false);
            return;
          }
          openMenu(e);
        }}
        className="relative z-[90] inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full border border-line bg-panel text-turf shadow-sm active:bg-turf/10"
      >
        <span className="sr-only">{menuLabel}</span>
        {open ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>
      {drawer}
    </>
  );
}
