"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import {
  formatMoney,
  getCurrency,
  isCurrencyCode,
  toUsd,
  type CurrencyCode,
} from "@/lib/currency";
import { prisma } from "@/lib/prisma";

export async function placeBet(input: {
  raceId: string;
  runnerId: string;
  market: "WIN" | "PLACE";
  stakeLocal: number;
  currency: CurrencyCode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { error: "Sign in to place a virtual bet." };
  }

  if (!isCurrencyCode(input.currency)) {
    return { error: "Unsupported currency." };
  }

  const stakeLocal = Number(input.stakeLocal);
  if (!Number.isFinite(stakeLocal) || stakeLocal <= 0) {
    return { error: "Enter a valid stake." };
  }

  const stake = Number(toUsd(stakeLocal, input.currency).toFixed(4));
  if (stake < 0.5) {
    return { error: `Minimum stake is about ${formatMoney(0.5, input.currency)}.` };
  }
  if (stake > 5000) {
    return { error: `Maximum stake is ${formatMoney(5000, input.currency)} per bet.` };
  }

  const race = await prisma.race.findUnique({
    where: { id: input.raceId },
    include: { runners: true, meeting: true },
  });
  if (!race) return { error: "Race not found." };
  if (race.status === "FT") return { error: "This race is already final." };
  if (race.status === "live") return { error: "Betting closed — race is live." };

  const runner = race.runners.find((r) => r.id === input.runnerId);
  if (!runner || runner.scratched) return { error: "Runner unavailable." };

  const odds = input.market === "WIN" ? runner.winOdds : runner.placeOdds;
  const potentialWin = Number((stake * odds).toFixed(2));
  const meta = getCurrency(input.currency);

  let betId = "";
  try {
    betId = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: session.user.id } });
      if (!user || user.balance < stake) {
        throw new Error("INSUFFICIENT");
      }
      await tx.user.update({
        where: { id: user.id },
        data: { balance: { decrement: stake }, currency: input.currency },
      });
      const bet = await tx.bet.create({
        data: {
          userId: user.id,
          raceId: race.id,
          runnerId: runner.id,
          market: input.market,
          stake,
          odds,
          potentialWin,
          status: "PENDING",
        },
      });
      return bet.id;
    });
  } catch (e) {
    if (e instanceof Error && e.message === "INSUFFICIENT") {
      return { error: `Insufficient ${meta.nameZh} balance.` };
    }
    throw e;
  }

  revalidatePath("/account");
  revalidatePath("/betting");
  revalidatePath(`/race/${input.raceId}`);
  return {
    ok: true,
    potentialWin,
    ticket: {
      id: betId,
      market: input.market,
      stake,
      odds,
      potentialWin,
      horseName: runner.horseName,
      number: runner.number,
      raceNumber: race.raceNumber,
      raceName: race.name,
      courseName: race.meeting.courseName,
      region: race.meeting.region,
      date: race.meeting.date,
    },
  };
}

export async function topUpVirtual(amountUsd = 5000) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in required." };
  const add = Math.min(Math.max(amountUsd, 100), 20000);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { balance: { increment: add } },
  });
  revalidatePath("/account");
  revalidatePath("/betting");
  revalidatePath("/", "layout");
  return { ok: true, added: add };
}

/** Demo cashier withdraw — decrements USD ledger balance. */
export async function withdrawVirtual(amountUsd: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Sign in required." };
  const take = Math.min(Math.max(amountUsd, 10), 20000);
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { balance: true },
  });
  if (!user || user.balance < take) {
    return { error: "insufficient" as const };
  }
  await prisma.user.update({
    where: { id: session.user.id },
    data: { balance: { decrement: take } },
  });
  revalidatePath("/account");
  revalidatePath("/betting");
  revalidatePath("/", "layout");
  return { ok: true as const, taken: take };
}
