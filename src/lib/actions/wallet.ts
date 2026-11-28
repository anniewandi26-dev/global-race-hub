"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function refreshWallet() {
  revalidatePath("/account");
  revalidatePath("/deposit");
  revalidatePath("/betting");
  revalidatePath("/", "layout");
}

/** Demo deposit — credits USD ledger + persistent WalletLedger row. */
export async function walletDeposit(amountUsd: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { ok: false as const, error: "auth" };

  const add = Math.round(Math.min(Math.max(Number(amountUsd) || 0, 10), 20000) * 100) / 100;
  const user = await prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id: session.user!.id },
      data: { balance: { increment: add } },
      select: { id: true, balance: true },
    });
    await tx.walletLedger.create({
      data: {
        userId: updated.id,
        kind: "DEPOSIT",
        amount: add,
        balanceAfter: updated.balance,
        note: "wallet_deposit",
      },
    });
    return updated;
  });
  refreshWallet();
  return { ok: true as const, added: add, balance: user.balance };
}

/** Demo withdraw — debits USD ledger + persistent WalletLedger row. */
export async function walletWithdraw(amountUsd: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { ok: false as const, error: "auth" };

  const take = Math.round(Math.min(Math.max(Number(amountUsd) || 0, 10), 20000) * 100) / 100;
  const current = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { balance: true },
  });
  if (!current || current.balance < take) {
    return { ok: false as const, error: "insufficient" };
  }

  const updated = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: session.user!.id },
      data: { balance: { decrement: take } },
      select: { id: true, balance: true },
    });
    await tx.walletLedger.create({
      data: {
        userId: user.id,
        kind: "WITHDRAW",
        amount: -take,
        balanceAfter: user.balance,
        note: "wallet_withdraw",
      },
    });
    return user;
  });
  refreshWallet();
  return { ok: true as const, taken: take, balance: updated.balance };
}
