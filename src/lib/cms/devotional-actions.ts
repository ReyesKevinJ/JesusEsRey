"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logAudit } from "@/lib/audit/log";
import { requirePermission } from "@/lib/auth/guards";

const schema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/),
  bible_reference: z.string().max(200).optional().or(z.literal("")),
  body: z.string().min(5).max(20000),
  prayer: z.string().max(5000).optional().or(z.literal("")),
  author_name: z.string().max(120).optional().or(z.literal("")),
});
function clean(value: FormDataEntryValue | null) { return typeof value === "string" ? value.trim() : ""; }
function parse(formData: FormData) {
  return schema.safeParse({
    title: clean(formData.get("title")),
    slug: clean(formData.get("slug")),
    bible_reference: clean(formData.get("bible_reference")),
    body: clean(formData.get("body")),
    prayer: clean(formData.get("prayer")),
    author_name: clean(formData.get("author_name")),
  });
}
function payload(data: z.infer<typeof schema>) {
  return {
    title: data.title,
    slug: data.slug,
    bible_reference: data.bible_reference || null,
    body: data.body,
    prayer: data.prayer || null,
    author_name: data.author_name || null,
  };
}

export async function createDevotionalAction(formData: FormData) {
  const { supabase, user } = await requirePermission("devotionals.create");
  const parsed = parse(formData);
  if (!parsed.success) redirect("/admin/devotionals?error=invalid");

  const { data, error } = await supabase.from("devotionals").insert({
    ...payload(parsed.data),
    status: "draft",
    created_by: user.id,
  }).select("id").single();
  if (error) redirect("/admin/devotionals?error=save");

  await supabase.from("devotional_reviews").insert({
    devotional_id: data.id,
    reviewer_id: user.id,
    action: "submitted",
    notes: "Borrador creado",
  });
  await logAudit({ actorUserId: user.id, action: "devotional.create", entityType: "devotional", entityId: data.id, metadata: { slug: parsed.data.slug } });
  revalidatePath("/admin/devotionals");
  redirect("/admin/devotionals?saved=1");
}

export async function updateDevotionalAction(formData: FormData) {
  const { supabase, user } = await requirePermission("devotionals.create");
  const id = clean(formData.get("id"));
  if (!id) redirect("/admin/devotionals?error=invalid");
  const parsed = parse(formData);
  if (!parsed.success) redirect(`/admin/devotionals?edit=${id}&error=invalid`);

  const { data: existing } = await supabase.from("devotionals").select("status").eq("id", id).maybeSingle();
  if (!existing) redirect("/admin/devotionals?error=not_found");
  if (!["draft", "rejected"].includes(existing.status)) redirect(`/admin/devotionals?edit=${id}&error=not_editable`);

  const { error } = await supabase.from("devotionals").update(payload(parsed.data)).eq("id", id);
  if (error) redirect(`/admin/devotionals?edit=${id}&error=save`);
  await logAudit({ actorUserId: user.id, action: "devotional.update", entityType: "devotional", entityId: id, metadata: { slug: parsed.data.slug } });
  revalidatePath("/admin/devotionals");
  redirect("/admin/devotionals?saved=1");
}

export async function setDevotionalStatusAction(formData: FormData) {
  const id = clean(formData.get("id"));
  const status = clean(formData.get("status"));
  if (!id) redirect("/admin/devotionals?error=invalid");

  if (status === "pending_review") {
    const { supabase, user } = await requirePermission("devotionals.create");
    const { error } = await supabase.from("devotionals").update({ status: "pending_review" }).eq("id", id);
    if (error) redirect("/admin/devotionals?error=save");
    await supabase.from("devotional_reviews").insert({ devotional_id: id, reviewer_id: user.id, action: "submitted", notes: "Enviado a revisión" });
    await logAudit({ actorUserId: user.id, action: "devotional.submit", entityType: "devotional", entityId: id });
    revalidatePath("/admin/devotionals"); redirect("/admin/devotionals?saved=1");
  }

  if (status === "approved" || status === "rejected") {
    const { supabase, user } = await requirePermission("devotionals.review");
    const patch: Record<string, unknown> = { status, approved_by: status === "approved" ? user.id : null };
    const { error } = await supabase.from("devotionals").update(patch).eq("id", id);
    if (error) redirect("/admin/devotionals?error=save");
    await supabase.from("devotional_reviews").insert({ devotional_id: id, reviewer_id: user.id, action: status === "approved" ? "approved" : "rejected" });
    await logAudit({ actorUserId: user.id, action: `devotional.${status}`, entityType: "devotional", entityId: id });
    revalidatePath("/admin/devotionals"); redirect("/admin/devotionals?saved=1");
  }

  if (status === "published") {
    const { supabase, user } = await requirePermission("devotionals.publish");
    // only publish if approved/scheduled
    const { data: existing } = await supabase
      .from("devotionals")
      .select("status,title,slug,bible_reference,body")
      .eq("id", id)
      .maybeSingle();
    if (!existing || !["approved", "scheduled", "published"].includes(existing.status)) {
      redirect("/admin/devotionals?error=not_approved");
    }
    const { error } = await supabase.from("devotionals").update({ status: "published", published_at: new Date().toISOString(), published_by: user.id }).eq("id", id);
    if (error) redirect("/admin/devotionals?error=save");
    await supabase.from("devotional_reviews").insert({ devotional_id: id, reviewer_id: user.id, action: "published" });

    // Prepare (do not auto-send) a push campaign for subscribers. Dispatch is manual/cron.
    const { data: existingCampaign } = await supabase
      .from("notification_campaigns")
      .select("id")
      .contains("payload", { devotionalId: id })
      .maybeSingle();
    if (!existingCampaign) {
      await supabase.from("notification_campaigns").insert({
        title: `Devocional: ${existing.title}`,
        channel: "push",
        topic: "devotionals",
        status: "draft",
        subject: existing.title,
        body: existing.bible_reference ? `${existing.bible_reference} — ${existing.body.slice(0, 140)}` : existing.body.slice(0, 160),
        payload: { devotionalId: id, url: `/devotionals/${existing.slug}`, tag: `devotional-${id}` },
        created_by: user.id,
      });
    }

    await logAudit({ actorUserId: user.id, action: "devotional.publish", entityType: "devotional", entityId: id, metadata: { slug: existing.slug } });
    revalidatePath("/devotionals"); revalidatePath(`/devotionals/${existing.slug}`); revalidatePath("/admin/devotionals"); redirect("/admin/devotionals?saved=1");
  }

  if (status === "archived") {
    const { supabase, user } = await requirePermission("devotionals.publish");
    const { error } = await supabase.from("devotionals").update({ status: "archived" }).eq("id", id);
    if (error) redirect("/admin/devotionals?error=save");
    await logAudit({ actorUserId: user.id, action: "devotional.archive", entityType: "devotional", entityId: id });
    revalidatePath("/devotionals"); revalidatePath("/admin/devotionals"); redirect("/admin/devotionals?saved=1");
  }

  redirect("/admin/devotionals?error=invalid");
}
