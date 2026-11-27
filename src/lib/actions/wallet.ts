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

/** Demo deposit — credits USD ledger. */
export async function walletDeposit(amountUsd: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { ok: false as const, error: "auth" };

  const add = Math.round(Math.min(Math.max(Number(amountUsd) || 0, 10), 20000) * 100) / 100;
  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: { balance: { increment: add } },
    select: { balance: true },
  });
  refreshWallet();
  return { ok: true as const, added: add, balance: user.balance };
}

/** Demo withdraw — debits USD ledger. */
export async function walletWithdraw(amountUsd: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { ok: false as const, error: "auth" };

  const take = Math.round(Math.min(Math.max(Number(amountUsd) || 0, 10), 20000) * 100) / 100;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { balance: true },
  });
  if (!user || user.balance < take) {
    return { ok: false as const, error: "insufficient" };
  }
  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: { balance: { decrement: take } },
    select: { balance: true },
  });
  refreshWallet();
  return { ok: true as const, taken: take, balance: updated.balance };
}
