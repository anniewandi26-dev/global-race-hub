"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

type Tab = {
  href: string;
  label: string;
  match?: (path: string) => boolean;
  icon: "home" | "bet" | "deposit" | "account" | "more";
};

function TabIcon({ name, active }: { name: Tab["icon"]; active: boolean }) {
  const stroke = active ? "currentColor" : "currentColor";
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
  };
  switch (name) {
    case "home":
      return (
        <svg {...common}>
          <path
            d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "bet":
      return (
        <svg {...common}>
          <path
            d="M5 19V8.5L12 4l7 4.5V19M9 19v-5h6v5"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.2" stroke={stroke} strokeWidth="1.7" />
        </svg>
      );
    case "deposit":
      return (
        <svg {...common}>
          <rect
            x="4"
            y="6"
            width="16"
            height="12"
            rx="2"
            stroke={stroke}
            strokeWidth="1.7"
          />
          <path d="M4 10h16" stroke={stroke} strokeWidth="1.7" />
          <path
            d="M12 12.5v4M10 14.5h4"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "account":
      return (
        <svg {...common}>
          <circle cx="12" cy="9" r="3.2" stroke={stroke} strokeWidth="1.7" />
          <path
            d="M5.5 19c1.4-3 3.8-4.5 6.5-4.5S17.1 16 18.5 19"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "more":
      return (
        <svg {...common}>
          <path
            d="M5 7h14M5 12h14M5 17h10"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function MobileTabBar({
  homeLabel,
  betLabel,
  depositLabel,
  accountLabel,
  moreLabel,
}: {
  homeLabel: string;
  betLabel: string;
  depositLabel: string;
  accountLabel: string;
  moreLabel: string;
}) {
  const path = usePathname() || "/";

  const tabs: Tab[] = [
    {
      href: "/",
      label: homeLabel,
      icon: "home",
      match: (p) => p === "/",
    },
    {
      href: "/betting",
      label: betLabel,
      icon: "bet",
      match: (p) => p.startsWith("/betting") || p.startsWith("/race"),
    },
    {
      href: "/deposit",
      label: depositLabel,
      icon: "deposit",
      match: (p) => p.startsWith("/deposit"),
    },
    {
      href: "/account",
      label: accountLabel,
      icon: "account",
      match: (p) => p.startsWith("/account") || p.startsWith("/login"),
    },
    {
      href: "/races",
      label: moreLabel,
      icon: "more",
      match: (p) =>
        p.startsWith("/races") ||
        p.startsWith("/calendar") ||
        p.startsWith("/news") ||
        p.startsWith("/jockeys") ||
        p.startsWith("/trainers") ||
        p.startsWith("/desk") ||
        p.startsWith("/regions"),
    },
  ];

  return (
    <nav
      className="mobile-tab-bar"
      aria-label="Primary"
    >
      {tabs.map((tab) => {
        const active = tab.match ? tab.match(path) : path === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={clsx(
              "flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-1.5 text-[10px] font-semibold touch-manipulation",
              active ? "text-turf" : "text-ink-muted",
            )}
          >
            <TabIcon name={tab.icon} active={active} />
            <span className="truncate">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
