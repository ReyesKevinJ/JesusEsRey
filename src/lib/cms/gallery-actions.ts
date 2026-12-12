"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logAudit } from "@/lib/audit/log";
import { requirePermission } from "@/lib/auth/guards";

const schema = z.object({
  title: z.string().max(200).optional().or(z.literal("")),
  description: z.string().max(1000).optional().or(z.literal("")),
  media_type: z.enum(["image", "video", "instagram"]),
  media_url: z.string().url().optional().or(z.literal("")),
  instagram_url: z.string().url().optional().or(z.literal("")),
  is_published: z.coerce.boolean().optional(),
  is_featured: z.coerce.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).max(9999).optional(),
});
function clean(value: FormDataEntryValue | null) { return typeof value === "string" ? value.trim() : ""; }

export async function createGalleryItemAction(formData: FormData) {
  const { supabase, user } = await requirePermission("gallery.manage");
  const parsed = schema.safeParse({
    title: clean(formData.get("title")),
    description: clean(formData.get("description")),
    media_type: clean(formData.get("media_type")) || "image",
    media_url: clean(formData.get("media_url")),
    instagram_url: clean(formData.get("instagram_url")),
    is_published: formData.get("is_published") === "on",
    is_featured: formData.get("is_featured") === "on",
    sort_order: clean(formData.get("sort_order")) || "0",
  });
  if (!parsed.success) redirect("/admin/gallery?error=invalid");
  const payload = {
    title: parsed.data.title || null,
    description: parsed.data.description || null,
    media_type: parsed.data.media_type,
    media_url: parsed.data.media_url || null,
    instagram_url: parsed.data.instagram_url || null,
    is_published: parsed.data.is_published ?? false,
    is_featured: parsed.data.is_featured ?? false,
    sort_order: parsed.data.sort_order ?? 0,
    created_by: user.id,
  };
  const { data, error } = await supabase.from("gallery_items").insert(payload).select("id").single();
  if (error) redirect("/admin/gallery?error=save");
  await logAudit({ actorUserId: user.id, action: "gallery.create", entityType: "gallery_item", entityId: data.id, metadata: { media_type: payload.media_type } });
  revalidatePath("/gallery"); revalidatePath("/admin/gallery"); redirect("/admin/gallery?saved=1");
}

export async function toggleGalleryPublishAction(formData: FormData) {
  const { supabase, user } = await requirePermission("gallery.manage");
  const id = clean(formData.get("id"));
  const next = clean(formData.get("next")) === "true";
  if (!id) redirect("/admin/gallery?error=invalid");
  const { error } = await supabase.from("gallery_items").update({ is_published: next }).eq("id", id);
  if (error) redirect("/admin/gallery?error=save");
  await logAudit({ actorUserId: user.id, action: "gallery.publish_toggle", entityType: "gallery_item", entityId: id, metadata: { is_published: next } });
  revalidatePath("/gallery"); revalidatePath("/admin/gallery"); redirect("/admin/gallery?saved=1");
}

export async function deleteGalleryItemAction(formData: FormData) {
  const { supabase, user } = await requirePermission("gallery.manage");
  const id = clean(formData.get("id"));
  if (!id) redirect("/admin/gallery?error=invalid");
  const { error } = await supabase.from("gallery_items").delete().eq("id", id);
  if (error) redirect("/admin/gallery?error=delete");
  await logAudit({ actorUserId: user.id, action: "gallery.delete", entityType: "gallery_item", entityId: id });
  revalidatePath("/gallery"); revalidatePath("/admin/gallery"); redirect("/admin/gallery?deleted=1");
}
