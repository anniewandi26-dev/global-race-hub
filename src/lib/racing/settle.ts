import { prisma } from "@/lib/prisma";

function placePositions(fieldSize: number) {
  if (fieldSize <= 4) return 1;
  if (fieldSize <= 7) return 2;
  return 3;
}

export async function settleBetsForRace(raceId: string) {
  const race = await prisma.race.findUnique({
    where: { id: raceId },
    include: { runners: true, bets: { where: { status: "PENDING" } } },
  });
  if (!race || race.status !== "FT") return 0;

  const activeRunners = race.runners.filter((r) => !r.scratched);
  const places = placePositions(activeRunners.length);
  let settled = 0;

  for (const bet of race.bets) {
    const runner = race.runners.find((r) => r.id === bet.runnerId);
    if (!runner || runner.finishPos == null) continue;

    let won = false;
    if (bet.market === "WIN") won = runner.finishPos === 1;
    if (bet.market === "PLACE") won = runner.finishPos <= places;

    const payout = won ? bet.stake * bet.odds : 0;

    await prisma.$transaction(async (tx) => {
      await tx.bet.update({
        where: { id: bet.id },
        data: {
          status: won ? "WON" : "LOST",
          payout,
          settledAt: new Date(),
        },
      });
      if (payout > 0) {
        await tx.user.update({
          where: { id: bet.userId },
          data: { balance: { increment: payout } },
        });
      }
    });
    settled += 1;
  }

  return settled;
}

export async function settleAllFinished() {
  const races = await prisma.race.findMany({
    where: { status: "FT", bets: { some: { status: "PENDING" } } },
    select: { id: true },
  });
  let total = 0;
  for (const race of races) {
    total += await settleBetsForRace(race.id);
  }
  return total;
}
