import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "./email";
import { sendWhatsAppTemplate } from "./whatsapp";
import { sendPush } from "./push";

type DispatchResult = { processed: number; sent: number; failed: number; skipped: number };

export async function dispatchPendingCampaigns(limit = 20): Promise<DispatchResult> {
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const { data: campaigns } = await admin
    .from("notification_campaigns")
    .select("id,channel,topic,status,subject,body,payload,scheduled_for")
    .eq("status", "scheduled")
    .or(`scheduled_for.is.null,scheduled_for.lte.${now}`)
    .order("created_at", { ascending: true })
    .limit(limit);

  const result: DispatchResult = { processed: 0, sent: 0, failed: 0, skipped: 0 };
  for (const c of campaigns ?? []) {
    // mark sending
    await admin.from("notification_campaigns").update({ status: "sending" }).eq("id", c.id);
    let cSent = 0; let cFailed = 0; let cSkipped = 0;

    if (c.channel === "push") {
      const { data: subs } = await admin.from("push_subscriptions").select("id,endpoint,p256dh,auth").eq("is_active", true);
      for (const s of subs ?? []) {
        const idempotencyKey = `campaign:${c.id}:push:${s.id}`;
        const { data: existing } = await admin.from("notification_deliveries").select("id,status").eq("idempotency_key", idempotencyKey).maybeSingle();
        if (existing?.status === "sent") { cSkipped++; continue; }

        const payload = (c.payload ?? {}) as { url?: string; tag?: string };
        const res = await sendPush({ endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth }, { title: c.subject || "Jesús es Rey", body: c.body, url: payload.url, tag: payload.tag || `campaign-${c.id}` });

        const delivery = {
          campaign_id: c.id,
          channel: "push",
          recipient_type: "subscription",
          recipient_id: s.id,
          recipient_address: s.endpoint.slice(0, 120),
          status: res.ok ? "sent" : (res.skipped ? "skipped" : "failed"),
          provider: res.provider,
          provider_message_id: res.ok ? res.id : null,
          error_summary: res.ok ? null : res.error?.slice(0, 300),
          idempotency_key: idempotencyKey,
          attempt_count: 1,
          last_attempt_at: new Date().toISOString(),
          sent_at: res.ok ? new Date().toISOString() : null,
        };
        if (existing) await admin.from("notification_deliveries").update(delivery).eq("id", existing.id);
        else await admin.from("notification_deliveries").insert(delivery);

        if (res.ok) cSent++; else if (res.skipped) cSkipped++; else cFailed++;

        // deactivate dead subscriptions
        const statusCode = (res as { statusCode?: number }).statusCode;
        if (!res.ok && (statusCode === 404 || statusCode === 410)) {
          await admin.from("push_subscriptions").update({ is_active: false }).eq("id", s.id);
        }
      }
    }

    if (c.channel === "email") {
      const { data: prefs } = await admin
        .from("notification_preferences")
        .select("id,person_id,people(email,full_name)")
        .eq("channel", "email").eq("topic", c.topic).eq("enabled", true);
      for (const p of prefs ?? []) {
        const person = (p as unknown as { people?: { email?: string | null; full_name?: string | null } }).people;
        const email = person?.email;
        if (!email) { cSkipped++; continue; }
        const idempotencyKey = `campaign:${c.id}:email:${p.person_id}`;
        const { data: existing } = await admin.from("notification_deliveries").select("id,status").eq("idempotency_key", idempotencyKey).maybeSingle();
        if (existing?.status === "sent") { cSkipped++; continue; }

        const res = await sendEmail({ to: email, subject: c.subject || "Jesús es Rey", text: c.body });
        const delivery = {
          campaign_id: c.id,
          channel: "email",
          recipient_type: "person",
          recipient_id: p.person_id,
          recipient_address: email,
          status: res.ok ? "sent" : (res.skipped ? "skipped" : "failed"),
          provider: res.provider,
          provider_message_id: res.ok ? res.id : null,
          error_summary: res.ok ? null : res.error?.slice(0, 300),
          idempotency_key: idempotencyKey,
          attempt_count: 1,
          last_attempt_at: new Date().toISOString(),
          sent_at: res.ok ? new Date().toISOString() : null,
        };
        if (existing) await admin.from("notification_deliveries").update(delivery).eq("id", existing.id);
        else await admin.from("notification_deliveries").insert(delivery);
        if (res.ok) cSent++; else if (res.skipped) cSkipped++; else cFailed++;
      }
    }

    if (c.channel === "whatsapp") {
      // WhatsApp requires approved templates (ContentSid). We only attempt when payload contains contentSid.
      const payload = (c.payload ?? {}) as { contentSid?: string; contentVariables?: Record<string, string> };
      if (!payload.contentSid) {
        await admin.from("notification_campaigns").update({ status: "failed" }).eq("id", c.id);
        cFailed++; result.processed++; result.failed += cFailed; continue;
      }
      const { data: prefs } = await admin
        .from("notification_preferences")
        .select("id,person_id,people(phone,full_name)")
        .eq("channel", "whatsapp").eq("topic", c.topic).eq("enabled", true);
      for (const p of prefs ?? []) {
        const person = (p as unknown as { people?: { phone?: string | null } }).people;
        const phone = person?.phone;
        if (!phone) { cSkipped++; continue; }
        const idempotencyKey = `campaign:${c.id}:whatsapp:${p.person_id}`;
        const { data: existing } = await admin.from("notification_deliveries").select("id,status").eq("idempotency_key", idempotencyKey).maybeSingle();
        if (existing?.status === "sent") { cSkipped++; continue; }
        const res = await sendWhatsAppTemplate({ to: phone, contentSid: payload.contentSid, contentVariables: payload.contentVariables });
        const delivery = {
          campaign_id: c.id, channel: "whatsapp", recipient_type: "person", recipient_id: p.person_id, recipient_address: phone,
          status: res.ok ? "sent" : (res.skipped ? "skipped" : "failed"), provider: res.provider,
          provider_message_id: res.ok ? res.id : null, error_summary: res.ok ? null : res.error?.slice(0, 300),
          idempotency_key: idempotencyKey, attempt_count: 1, last_attempt_at: new Date().toISOString(), sent_at: res.ok ? new Date().toISOString() : null,
        };
        if (existing) await admin.from("notification_deliveries").update(delivery).eq("id", existing.id);
        else await admin.from("notification_deliveries").insert(delivery);
        if (res.ok) cSent++; else if (res.skipped) cSkipped++; else cFailed++;
      }
    }

    const finalStatus = cFailed > 0 && cSent === 0 ? "failed" : "sent";
    await admin.from("notification_campaigns").update({ status: finalStatus, sent_at: new Date().toISOString() }).eq("id", c.id);
    result.processed++; result.sent += cSent; result.failed += cFailed; result.skipped += cSkipped;
  }

  return result;
}
