import { NextResponse } from "next/server";
import { dispatchPendingCampaigns } from "@/lib/notifications/dispatch";

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const result = await dispatchPendingCampaigns();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "dispatch_failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
