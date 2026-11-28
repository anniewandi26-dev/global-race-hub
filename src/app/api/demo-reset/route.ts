import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Shared-demo reset: next visitor enters with balances at 0.
 * Called when a fresh splash visit starts.
 */
export async function POST() {
  await prisma.user.updateMany({ data: { balance: 0 } });
  return NextResponse.json({ ok: true });
}
