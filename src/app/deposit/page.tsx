import Link from "next/link";
import { redirect } from "next/navigation";
import { WalletCashier } from "@/components/wallet-cashier";
import { getLocaleContext } from "@/i18n/get-locale";
import type { MessageKey } from "@/i18n/messages/en";
import { prisma } from "@/lib/prisma";
import { getDisplayCurrency, getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const CASHIER_KEYS = [
  "account.deposit",
  "account.withdraw",
  "account.balance",
  "account.amount",
  "account.processing",
  "account.depositOk",
  "account.depositFail",
  "account.depositContactSupport",
  "account.withdrawOk",
  "account.withdrawFail",
  "account.cryptoAddress",
  "account.cryptoCopied",
  "account.cryptoSend",
  "account.walletAddress",
  "account.minAmount",
  "account.uOnly",
  "account.copy",
  "support.button",
  "support.title",
  "support.placeholder",
  "support.send",
  "support.close",
  "support.online",
  "support.greeting",
  "support.depositHint",
  "support.reply",
] as const satisfies readonly MessageKey[];

export default async function DepositPage() {
  const [session, currency, { t }] = await Promise.all([
    getSession(),
    getDisplayCurrency(),
    getLocaleContext(),
  ]);
  if (!session?.user?.id) redirect("/login?next=/deposit");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { balance: true },
  });
  if (!user) redirect("/login?next=/deposit");

  const cashierLabels = Object.fromEntries(
    CASHIER_KEYS.map((key) => [key, t(key)]),
  ) as Record<string, string>;

  return (
    <div className="mx-auto max-w-lg px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold">
            {t("deposit.eyebrow")}
          </p>
          <h1 className="mt-2 font-display text-3xl text-turf">{t("deposit.title")}</h1>
          <p className="mt-1 text-sm text-ink-muted">{t("deposit.subtitle")}</p>
        </div>
        <Link
          href="/betting"
          className="shrink-0 rounded-full border border-line bg-white px-3 py-2 text-xs font-semibold text-turf"
        >
          {t("deposit.toBet")}
        </Link>
      </div>

      <WalletCashier
        balanceUsd={user.balance}
        currency={currency}
        labels={cashierLabels}
      />
    </div>
  );
}
