"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logAudit } from "@/lib/audit/log";
import { requirePermission } from "@/lib/auth/guards";

const eventSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/),
  description: z.string().max(5000).optional().or(z.literal("")),
  event_type: z.enum(["recurring", "special"]),
  day_of_week: z.coerce.number().int().min(0).max(6).optional().nullable(),
  starts_at: z.string().optional().or(z.literal("")),
  location: z.string().min(2).max(300),
  is_published: z.coerce.boolean().optional(),
  is_featured: z.coerce.boolean().optional(),
});

function clean(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function buildPayload(parsed: z.infer<typeof eventSchema>, userId: string) {
  return {
    title: parsed.title,
    slug: parsed.slug,
    description: parsed.description || null,
    event_type: parsed.event_type,
    day_of_week: parsed.event_type === "recurring" ? (parsed.day_of_week ?? null) : null,
    starts_at: parsed.event_type === "recurring" && parsed.starts_at ? parsed.starts_at : null,
    location: parsed.location,
    is_published: parsed.is_published ?? false,
    is_featured: parsed.is_featured ?? false,
    created_by: userId,
  };
}

export async function createEventAction(formData: FormData) {
  const { supabase, user } = await requirePermission("events.manage");
  const parsed = eventSchema.safeParse({
    title: clean(formData.get("title")),
    slug: clean(formData.get("slug")),
    description: clean(formData.get("description")),
    event_type: clean(formData.get("event_type")) || "special",
    day_of_week: clean(formData.get("day_of_week")) || null,
    starts_at: clean(formData.get("starts_at")),
    location: clean(formData.get("location")),
    is_published: formData.get("is_published") === "on",
    is_featured: formData.get("is_featured") === "on",
  });
  if (!parsed.success) redirect("/admin/events?error=invalid");

  const payload = buildPayload(parsed.data, user.id);
  const { data, error } = await supabase.from("events").insert(payload).select("id").single();
  if (error) redirect("/admin/events?error=save");
  await logAudit({ actorUserId: user.id, action: "event.create", entityType: "event", entityId: data.id, metadata: { slug: payload.slug } });
  revalidatePath("/schedule");
  revalidatePath("/");
  revalidatePath("/admin/events");
  redirect("/admin/events?saved=1");
}

export async function updateEventAction(formData: FormData) {
  const { supabase, user } = await requirePermission("events.manage");
  const id = clean(formData.get("id"));
  if (!id) redirect("/admin/events?error=invalid");
  const parsed = eventSchema.safeParse({
    title: clean(formData.get("title")),
    slug: clean(formData.get("slug")),
    description: clean(formData.get("description")),
    event_type: clean(formData.get("event_type")) || "special",
    day_of_week: clean(formData.get("day_of_week")) || null,
    starts_at: clean(formData.get("starts_at")),
    location: clean(formData.get("location")),
    is_published: formData.get("is_published") === "on",
    is_featured: formData.get("is_featured") === "on",
  });
  if (!parsed.success) redirect(`/admin/events?edit=${id}&error=invalid`);

  const payload = buildPayload(parsed.data, user.id);
  // don't overwrite created_by on update
  const { created_by: _createdBy, ...updatePayload } = payload;
  void _createdBy;
  const { error } = await supabase.from("events").update(updatePayload).eq("id", id);
  if (error) redirect(`/admin/events?edit=${id}&error=save`);
  await logAudit({ actorUserId: user.id, action: "event.update", entityType: "event", entityId: id, metadata: { slug: updatePayload.slug } });
  revalidatePath("/schedule");
  revalidatePath("/");
  revalidatePath("/admin/events");
  redirect("/admin/events?saved=1");
}

export async function deleteEventAction(formData: FormData) {
  const { supabase, user } = await requirePermission("events.manage");
  const id = clean(formData.get("id"));
  if (!id) redirect("/admin/events?error=invalid");
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) redirect("/admin/events?error=delete");
  await logAudit({ actorUserId: user.id, action: "event.delete", entityType: "event", entityId: id });
  revalidatePath("/schedule");
  revalidatePath("/");
  revalidatePath("/admin/events");
  redirect("/admin/events?deleted=1");
}

export async function toggleEventPublishAction(formData: FormData) {
  const { supabase, user } = await requirePermission("events.manage");
  const id = clean(formData.get("id"));
  const next = clean(formData.get("next")) === "true";
  if (!id) redirect("/admin/events?error=invalid");
  const { error } = await supabase.from("events").update({ is_published: next }).eq("id", id);
  if (error) redirect("/admin/events?error=save");
  await logAudit({ actorUserId: user.id, action: "event.publish_toggle", entityType: "event", entityId: id, metadata: { is_published: next } });
  revalidatePath("/schedule");
  revalidatePath("/");
  revalidatePath("/admin/events");
  redirect("/admin/events?saved=1");
}
