import { NextResponse } from "next/server";
import { syncRacingData } from "@/lib/racing/sync";
import { settleAllFinished } from "@/lib/racing/settle";

export async function POST(request: Request) {
  const secret = request.headers.get("x-cron-secret") ?? "";
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await syncRacingData();
    const settled = await settleAllFinished();
    return NextResponse.json({ ok: true, ...result, settled });
  } catch (error) {
    const message = error instanceof Error ? error.message : "sync failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return POST(request);
}
