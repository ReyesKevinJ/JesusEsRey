"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logAudit } from "@/lib/audit/log";
import { requirePermission } from "@/lib/auth/guards";

const schema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/),
  excerpt: z.string().max(400).optional().or(z.literal("")),
  body: z.string().min(2).max(10000),
  is_urgent: z.coerce.boolean().optional(),
  status: z.enum(["draft", "published", "archived"]),
});

function clean(value: FormDataEntryValue | null) { return typeof value === "string" ? value.trim() : ""; }

export async function createAnnouncementAction(formData: FormData) {
  const { supabase, user } = await requirePermission("announcements.manage");
  const parsed = schema.safeParse({
    title: clean(formData.get("title")),
    slug: clean(formData.get("slug")),
    excerpt: clean(formData.get("excerpt")),
    body: clean(formData.get("body")),
    is_urgent: formData.get("is_urgent") === "on",
    status: clean(formData.get("status")) || "draft",
  });
  if (!parsed.success) redirect("/admin/news?error=invalid");

  const payload = {
    ...parsed.data,
    excerpt: parsed.data.excerpt || null,
    published_at: parsed.data.status === "published" ? new Date().toISOString() : null,
    created_by: user.id,
  };
  const { data, error } = await supabase.from("announcements").insert(payload).select("id").single();
  if (error) redirect("/admin/news?error=save");
  await logAudit({ actorUserId: user.id, action: "announcement.create", entityType: "announcement", entityId: data.id, metadata: { slug: payload.slug, status: payload.status, urgent: payload.is_urgent } });
  revalidatePath("/news");
  revalidatePath("/admin/news");
  redirect("/admin/news?saved=1");
}

export async function setAnnouncementStatusAction(formData: FormData) {
  const { supabase, user } = await requirePermission("announcements.manage");
  const id = clean(formData.get("id"));
  const status = clean(formData.get("status"));
  if (!id || !["draft", "published", "archived"].includes(status)) redirect("/admin/news?error=invalid");
  const patch: Record<string, unknown> = { status };
  if (status === "published") patch.published_at = new Date().toISOString();
  const { error } = await supabase.from("announcements").update(patch).eq("id", id);
  if (error) redirect("/admin/news?error=save");
  await logAudit({ actorUserId: user.id, action: "announcement.status", entityType: "announcement", entityId: id, metadata: { status } });
  revalidatePath("/news");
  revalidatePath("/admin/news");
  redirect("/admin/news?saved=1");
}

export async function deleteAnnouncementAction(formData: FormData) {
  const { supabase, user } = await requirePermission("announcements.manage");
  const id = clean(formData.get("id"));
  if (!id) redirect("/admin/news?error=invalid");
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) redirect("/admin/news?error=delete");
  await logAudit({ actorUserId: user.id, action: "announcement.delete", entityType: "announcement", entityId: id });
  revalidatePath("/news");
  revalidatePath("/admin/news");
  redirect("/admin/news?deleted=1");
}
