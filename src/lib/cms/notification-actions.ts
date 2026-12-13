"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logAudit } from "@/lib/audit/log";
import { requirePermission } from "@/lib/auth/guards";
import { dispatchPendingCampaigns } from "@/lib/notifications/dispatch";

const schema = z.object({
  title: z.string().min(2).max(200),
  channel: z.enum(["email", "whatsapp", "push"]),
  topic: z.enum(["devotionals", "events", "announcements", "general"]),
  subject: z.string().max(200).optional().or(z.literal("")),
  body: z.string().min(2).max(5000),
  url: z.string().max(500).optional().or(z.literal("")),
  contentSid: z.string().max(200).optional().or(z.literal("")),
});
function clean(v: FormDataEntryValue | null) { return typeof v === "string" ? v.trim() : ""; }

export async function createNotificationCampaignAction(formData: FormData) {
  const { supabase, user } = await requirePermission("notifications.manage");
  const parsed = schema.safeParse({
    title: clean(formData.get("title")),
    channel: clean(formData.get("channel")),
    topic: clean(formData.get("topic")),
    subject: clean(formData.get("subject")),
    body: clean(formData.get("body")),
    url: clean(formData.get("url")),
    contentSid: clean(formData.get("contentSid")),
  });
  if (!parsed.success) redirect("/admin/notifications?error=invalid");

  const payload: Record<string, string> = {};
  if (parsed.data.url) payload.url = parsed.data.url;
  if (parsed.data.contentSid) payload.contentSid = parsed.data.contentSid;

  const { data, error } = await supabase.from("notification_campaigns").insert({
    title: parsed.data.title,
    channel: parsed.data.channel,
    topic: parsed.data.topic,
    subject: parsed.data.subject || null,
    body: parsed.data.body,
    payload,
    status: "draft",
    created_by: user.id,
  }).select("id").single();
  if (error) redirect("/admin/notifications?error=save");

  await logAudit({ actorUserId: user.id, action: "notification_campaign.create", entityType: "notification_campaign", entityId: data.id, metadata: { channel: parsed.data.channel, topic: parsed.data.topic } });
  revalidatePath("/admin/notifications");
  redirect("/admin/notifications?saved=1");
}

export async function scheduleCampaignNowAction(formData: FormData) {
  const { supabase, user } = await requirePermission("notifications.manage");
  const id = clean(formData.get("id"));
  if (!id) redirect("/admin/notifications?error=invalid");
  const { error } = await supabase.from("notification_campaigns").update({ status: "scheduled", scheduled_for: new Date().toISOString() }).eq("id", id).in("status", ["draft", "scheduled"]);
  if (error) redirect("/admin/notifications?error=save");
  await logAudit({ actorUserId: user.id, action: "notification_campaign.schedule", entityType: "notification_campaign", entityId: id });
  revalidatePath("/admin/notifications");
  redirect("/admin/notifications?saved=1");
}

export async function dispatchCampaignsAction() {
  const { user } = await requirePermission("notifications.manage");
  const result = await dispatchPendingCampaigns();
  await logAudit({ actorUserId: user.id, action: "notification_campaign.dispatch", entityType: "notification_campaign", metadata: result as unknown as Record<string, unknown> });
  revalidatePath("/admin/notifications");
  redirect(`/admin/notifications?dispatched=${result.sent}&failed=${result.failed}&skipped=${result.skipped}`);
}
