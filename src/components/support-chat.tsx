"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";

type Msg = { id: string; role: "bot" | "user"; text: string };

type Labels = {
  button: string;
  title: string;
  placeholder: string;
  send: string;
  close: string;
  online: string;
  greeting: string;
  depositHint: string;
  reply: string;
};

const DEFAULTS: Labels = {
  button: "Live chat",
  title: "Customer service",
  placeholder: "Type a message…",
  send: "Send",
  close: "Close",
  online: "Online",
  greeting: "Hi — Global Race Hub support here.",
  depositHint:
    "For deposits, leave your U amount and note here. We will help credit your balance.",
  reply:
    "Please wait — it is peak time. We will reply to your message within 1–5 minutes.",
};

export function SupportChatButton({
  labels: labelOverrides,
  className,
  variant = "inline",
  open: openControlled,
  onOpenChange,
}: {
  labels?: Partial<Labels>;
  className?: string;
  /** fab = fixed bottom-right bubble (high visibility) */
  variant?: "inline" | "fab";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const labels: Labels = {
    ...DEFAULTS,
    ...Object.fromEntries(
      Object.entries(labelOverrides ?? {}).filter(
        ([, v]) => typeof v === "string" && v.length > 0,
      ),
    ),
  };
  const [openUncontrolled, setOpenUncontrolled] = useState(false);
  const open = openControlled ?? openUncontrolled;
  function setOpen(next: boolean) {
    onOpenChange?.(next);
    if (openControlled === undefined) setOpenUncontrolled(next);
  }

  const [mounted, setMounted] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setMsgs((prev) => {
      if (prev.length > 0) return prev;
      return [
        {
          id: "g1",
          role: "bot",
          text: `${labels.greeting}\n${labels.depositHint}`,
        },
      ];
    });
  }, [open, labels.greeting, labels.depositHint]);

  useEffect(() => {
    if (!open) return;
    const shell = document.querySelector(".phone-shell-scroll") as HTMLElement | null;
    const prevShell = shell?.style.overflow ?? "";
    if (shell) shell.style.overflow = "hidden";
    return () => {
      if (shell) {
        if (prevShell) shell.style.overflow = prevShell;
        else shell.style.removeProperty("overflow");
      }
    };
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);

  function send() {
    const text = input.trim();
    if (!text) return;
    const userMsg: Msg = { id: `u_${Date.now()}`, role: "user", text };
    setMsgs((prev) => [...prev, userMsg]);
    setInput("");
    window.setTimeout(() => {
      setMsgs((prev) => [
        ...prev,
        { id: `b_${Date.now()}`, role: "bot", text: labels.reply },
      ]);
    }, 450);
  }

  const trigger =
    variant === "fab" ? (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={labels.button}
        className={clsx(
          "group absolute bottom-[4.75rem] right-3 z-[180] flex items-center gap-2 rounded-full bg-turf-mid px-3.5 py-3 text-xs font-semibold text-white shadow-[0_10px_28px_rgba(15,61,46,0.45)] transition hover:bg-turf-mid active:scale-[0.98] touch-manipulation",
          open && "pointer-events-none opacity-0",
          className,
        )}
      >
        <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-panel/15">
          <span className="absolute inset-0 animate-ping rounded-full bg-gold/40" />
          <svg
            viewBox="0 0 24 24"
            className="relative h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7 8.5h10M7 12h6m-7.5 6.5 2.2-2.2A2 2 0 0 1 9.1 16H18a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9.5Z"
            />
          </svg>
        </span>
        <span className="pr-1">{labels.button}</span>
        <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white" />
      </button>
    ) : (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={clsx(
          "touch-manipulation rounded-full bg-gold px-4 py-2.5 text-sm font-semibold   text-ink-deep hover:bg-gold-light",
          className,
        )}
      >
        {labels.button}
      </button>
    );

  const shell =
    typeof document !== "undefined"
      ? document.querySelector(".phone-shell")
      : null;
  const portalRoot = shell ?? (typeof document !== "undefined" ? document.body : null);

  const panel =
    open && mounted && portalRoot
      ? createPortal(
          <div className="absolute inset-0 z-[220] flex items-end justify-center">
            <button
              type="button"
              className="absolute inset-0 bg-turf-deep/50"
              aria-label={labels.close}
              onClick={() => setOpen(false)}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-[1] flex h-[min(28rem,78%)] w-full flex-col rounded-t-3xl bg-canvas shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <div>
                  <p id={titleId} className="font-display text-lg text-turf">
                    {labels.title}
                  </p>
                  <p className="text-[11px] text-emerald-700">● {labels.online}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-panel text-ink"
                  aria-label={labels.close}
                >
                  ✕
                </button>
              </div>

              <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {msgs.map((m) => (
                  <div
                    key={m.id}
                    className={clsx(
                      "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm",
                      m.role === "user"
                        ? "ml-auto bg-turf-mid text-white"
                        : "bg-panel text-ink ring-1 ring-line",
                    )}
                  >
                    {m.text}
                  </div>
                ))}
              </div>

              <form
                className="flex gap-2 border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={labels.placeholder}
                  className="min-w-0 flex-1 rounded-full border border-line bg-panel px-4 py-2.5 text-sm outline-none focus:border-turf"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-turf-mid px-4 py-2.5 text-sm font-semibold text-white"
                >
                  {labels.send}
                </button>
              </form>
            </div>
          </div>,
          portalRoot,
        )
      : null;

  const fabPortal =
    variant === "fab" && mounted && portalRoot
      ? createPortal(trigger, portalRoot)
      : null;

  return (
    <>
      {variant === "fab" ? fabPortal : trigger}
      {panel}
    </>
  );
}
