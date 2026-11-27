import { NextResponse } from "next/server";
import { syncRacingData } from "@/lib/racing/sync";
import { settleAllFinished } from "@/lib/racing/settle";

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  const url = new URL(request.url);
  const querySecret = url.searchParams.get("secret");
  const cronSecret = process.env.CRON_SECRET;
  const ok =
    Boolean(cronSecret) &&
    (auth === `Bearer ${cronSecret}` || querySecret === cronSecret);

  if (!ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await syncRacingData();
    const settled = await settleAllFinished();
    return NextResponse.json({ ok: true, ...result, settled });
  } catch (error) {
    const message = error instanceof Error ? error.message : "cron failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
