import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  endpoint: z.string().url(),
  keys: z.object({ p256dh: z.string().min(10), auth: z.string().min(10) }),
  topic: z.enum(["devotionals", "events", "announcements", "general"]).default("devotionals"),
  consent: z.boolean(),
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success || !parsed.data.consent) {
    return NextResponse.json({ error: "invalid_or_no_consent" }, { status: 400 });
  }

  let admin;
  try { admin = createAdminClient(); } catch { return NextResponse.json({ error: "server_not_configured" }, { status: 500 }); }

  const { data: consent, error: consentError } = await admin.from("consents").insert({
    channel: "push",
    scope: parsed.data.topic,
    granted: true,
    source: "web_push_subscribe",
    metadata: { topic: parsed.data.topic },
  }).select("id").single();
  if (consentError || !consent) return NextResponse.json({ error: "consent_failed" }, { status: 500 });

  const { error } = await admin.from("push_subscriptions").upsert({
    endpoint: parsed.data.endpoint,
    p256dh: parsed.data.keys.p256dh,
    auth: parsed.data.keys.auth,
    user_agent: request.headers.get("user-agent"),
    is_active: true,
    consent_id: consent.id,
    last_seen_at: new Date().toISOString(),
  }, { onConflict: "endpoint" });
  if (error) return NextResponse.json({ error: "save_failed" }, { status: 500 });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const json = await request.json().catch(() => null);
  const endpoint = typeof json?.endpoint === "string" ? json.endpoint : "";
  if (!endpoint) return NextResponse.json({ error: "invalid" }, { status: 400 });
  let admin;
  try { admin = createAdminClient(); } catch { return NextResponse.json({ error: "server_not_configured" }, { status: 500 }); }
  await admin.from("push_subscriptions").update({ is_active: false }).eq("endpoint", endpoint);
  return NextResponse.json({ ok: true });
}
