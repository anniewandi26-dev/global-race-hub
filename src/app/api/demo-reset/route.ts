import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Shared-demo reset: next visitor enters with balances at 0.
 * Called when a fresh splash visit starts.
 *
 * PRODUCTION SAFE: only runs when DEMO_MODE=1.
 * Never wipe real customer balances on the live domain.
 */
export async function POST() {
  if (process.env.DEMO_MODE !== "1") {
    return NextResponse.json({ ok: true, skipped: true });
  }

  await prisma.user.updateMany({ data: { balance: 0 } });
  return NextResponse.json({ ok: true });
}
