"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logAudit } from "@/lib/audit/log";
import { requirePermission } from "@/lib/auth/guards";

function clean(v: FormDataEntryValue | null) { return typeof v === "string" ? v.trim() : ""; }

function revalidateCmsPage(slug: string) {
  const paths: Record<string, string> = {
    home: "/",
    about: "/about",
    beliefs: "/beliefs",
    contact: "/contact",
    giving: "/giving",
    news: "/news",
    schedule: "/schedule",
    gallery: "/gallery",
    devotionals: "/devotionals",
    privacy: "/privacy",
  };
  revalidatePath(paths[slug] || `/${slug}`);
  revalidatePath("/admin/pages");
}

const createPageSchema = z.object({
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/, "slug inválido"),
  title: z.string().min(2).max(200),
  status: z.enum(["draft", "published", "archived"]),
  seo_title: z.string().max(200).optional().or(z.literal("")),
  seo_description: z.string().max(500).optional().or(z.literal("")),
});

export async function createPageAction(formData: FormData) {
  const { supabase, user } = await requirePermission("pages.manage");
  const parsed = createPageSchema.safeParse({
    slug: clean(formData.get("slug")),
    title: clean(formData.get("title")),
    status: clean(formData.get("status")) || "draft",
    seo_title: clean(formData.get("seo_title")),
    seo_description: clean(formData.get("seo_description")),
  });
  if (!parsed.success) redirect("/admin/pages?error=invalid");

  const { data, error } = await supabase.from("pages").insert({
    slug: parsed.data.slug,
    title: parsed.data.title,
    status: parsed.data.status,
    seo_title: parsed.data.seo_title || null,
    seo_description: parsed.data.seo_description || null,
    published_at: parsed.data.status === "published" ? new Date().toISOString() : null,
  }).select("id").single();
  if (error) redirect("/admin/pages?error=save");

  await logAudit({ actorUserId: user.id, action: "page.create", entityType: "page", entityId: data.id, metadata: { slug: parsed.data.slug } });
  revalidateCmsPage(parsed.data.slug);
  redirect(`/admin/pages?page=${data.id}&saved=1`);
}

const pageSchema = z.object({

  title: z.string().min(2).max(200),
  status: z.enum(["draft", "published", "archived"]),
  seo_title: z.string().max(200).optional().or(z.literal("")),
  seo_description: z.string().max(500).optional().or(z.literal("")),
});

export async function updatePageAction(formData: FormData) {
  const { supabase, user } = await requirePermission("pages.manage");
  const id = clean(formData.get("id"));
  const parsed = pageSchema.safeParse({
    title: clean(formData.get("title")),
    status: clean(formData.get("status")) || "draft",
    seo_title: clean(formData.get("seo_title")),
    seo_description: clean(formData.get("seo_description")),
  });
  if (!id || !parsed.success) redirect(`/admin/pages?page=${encodeURIComponent(id)}&error=invalid`);

  const slug = clean(formData.get("slug"));
  const { error } = await supabase.from("pages").update({
    title: parsed.data.title,
    status: parsed.data.status,
    seo_title: parsed.data.seo_title || null,
    seo_description: parsed.data.seo_description || null,
    published_at: parsed.data.status === "published" ? new Date().toISOString() : null,
  }).eq("id", id);
  if (error) redirect(`/admin/pages?page=${id}&error=save`);
  await logAudit({ actorUserId: user.id, action: "page.update", entityType: "page", entityId: id, metadata: { slug } });
  revalidateCmsPage(slug);
  redirect(`/admin/pages?page=${id}&saved=1`);

}

const sectionSchema = z.object({
  title: z.string().max(200).optional().or(z.literal("")),
  body: z.string().max(10000).optional().or(z.literal("")),
  sort_order: z.coerce.number().int().min(0).max(9999).optional(),
  is_visible: z.coerce.boolean().optional(),
});

export async function updateSectionAction(formData: FormData) {
  const { supabase, user } = await requirePermission("pages.manage");
  const id = clean(formData.get("id"));
  const pageId = clean(formData.get("page_id"));
  const pageSlug = clean(formData.get("page_slug"));
  const parsed = sectionSchema.safeParse({

    title: clean(formData.get("title")),
    body: clean(formData.get("body")),
    sort_order: clean(formData.get("sort_order")) || "0",
    is_visible: formData.get("is_visible") === "on",
  });
  if (!id || !pageId || !parsed.success) redirect(`/admin/pages?page=${pageId}&error=invalid`);

  // preserve existing content keys, update body/title-ish fields
  const { data: existing } = await supabase.from("page_sections").select("content").eq("id", id).maybeSingle();
  const content = (existing?.content && typeof existing.content === "object") ? { ...(existing.content as Record<string, unknown>) } : {};
  if (parsed.data.body !== undefined) content.body = parsed.data.body;

  const { error } = await supabase.from("page_sections").update({
    title: parsed.data.title || null,
    content,
    sort_order: parsed.data.sort_order ?? 0,
    is_visible: parsed.data.is_visible ?? true,
  }).eq("id", id);
  if (error) redirect(`/admin/pages?page=${pageId}&error=save`);
  await logAudit({ actorUserId: user.id, action: "page_section.update", entityType: "page_section", entityId: id, metadata: { pageId, pageSlug } });
  revalidateCmsPage(pageSlug);
  redirect(`/admin/pages?page=${pageId}&saved=1`);

}

export async function createSectionAction(formData: FormData) {
  const { supabase, user } = await requirePermission("pages.manage");
  const pageId = clean(formData.get("page_id"));
  const pageSlug = clean(formData.get("page_slug"));
  const key = clean(formData.get("key")).toLowerCase().replace(/[^a-z0-9_-]/g, "-");

  const type = clean(formData.get("type")) || "text";
  const title = clean(formData.get("title"));
  if (!pageId || !key) redirect(`/admin/pages?page=${pageId}&error=invalid`);
  const { data, error } = await supabase.from("page_sections").insert({
    page_id: pageId,
    key,
    type,
    title: title || null,
    content: { body: "" },
    sort_order: 0,
    is_visible: true,
  }).select("id").single();
  if (error) redirect(`/admin/pages?page=${pageId}&error=save`);
  await logAudit({ actorUserId: user.id, action: "page_section.create", entityType: "page_section", entityId: data.id, metadata: { pageId, pageSlug, key } });
  revalidateCmsPage(pageSlug);
  redirect(`/admin/pages?page=${pageId}&saved=1`);

}
