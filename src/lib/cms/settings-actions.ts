"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logAudit } from "@/lib/audit/log";
import { requirePermission } from "@/lib/auth/guards";

const siteSchema = z.object({
  church_name: z.string().min(2).max(120),
  tagline: z.string().min(2).max(200),
  address: z.string().min(2).max(300),
  city: z.string().min(2).max(120),
  country: z.string().min(2).max(120),
  instagram_url: z.string().url().optional().or(z.literal("")),
  whatsapp_channel_url: z.string().url().optional().or(z.literal("")),
  contact_email: z.string().email().optional().or(z.literal("")),
  contact_phone: z.string().max(80).optional().or(z.literal("")),
  map_url: z.string().url().optional().or(z.literal("")),
});

const donationSchema = z.object({
  is_enabled: z.coerce.boolean().optional(),
  alias: z.string().max(120).optional().or(z.literal("")),
  holder_name: z.string().max(120).optional().or(z.literal("")),
  bank_name: z.string().max(120).optional().or(z.literal("")),
  instructions: z.string().max(2000).optional().or(z.literal("")),
});

function clean(value: FormDataEntryValue | null) { return typeof value === "string" ? value.trim() : ""; }

export async function updateSiteSettingsAction(formData: FormData) {
  const { supabase, user } = await requirePermission("site_settings.manage");
  const parsed = siteSchema.safeParse({
    church_name: clean(formData.get("church_name")),
    tagline: clean(formData.get("tagline")),
    address: clean(formData.get("address")),
    city: clean(formData.get("city")),
    country: clean(formData.get("country")),
    instagram_url: clean(formData.get("instagram_url")),
    whatsapp_channel_url: clean(formData.get("whatsapp_channel_url")),
    contact_email: clean(formData.get("contact_email")),
    contact_phone: clean(formData.get("contact_phone")),
    map_url: clean(formData.get("map_url")),
  });
  if (!parsed.success) redirect("/admin/settings?error=invalid");

  const payload = {
    ...parsed.data,
    instagram_url: parsed.data.instagram_url || null,
    whatsapp_channel_url: parsed.data.whatsapp_channel_url || null,
    contact_email: parsed.data.contact_email || null,
    contact_phone: parsed.data.contact_phone || null,
    map_url: parsed.data.map_url || null,
  };
  const { error } = await supabase.from("site_settings").upsert({ id: true, ...payload });
  if (error) redirect("/admin/settings?error=save");
  await logAudit({ actorUserId: user.id, action: "site_settings.update", entityType: "site_settings", entityId: null, metadata: { fields: Object.keys(payload) } });
  revalidatePath("/"); revalidatePath("/contact"); revalidatePath("/schedule"); revalidatePath("/giving");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=site");
}

export async function updateDonationSettingsAction(formData: FormData) {
  const { supabase, user } = await requirePermission("donations_settings.manage");
  const parsed = donationSchema.safeParse({
    is_enabled: formData.get("is_enabled") === "on",
    alias: clean(formData.get("alias")),
    holder_name: clean(formData.get("holder_name")),
    bank_name: clean(formData.get("bank_name")),
    instructions: clean(formData.get("instructions")),
  });
  if (!parsed.success) redirect("/admin/settings?error=invalid");

  const payload = {
    is_enabled: parsed.data.is_enabled ?? false,
    alias: parsed.data.alias || null,
    holder_name: parsed.data.holder_name || null,
    bank_name: parsed.data.bank_name || null,
    instructions: parsed.data.instructions || null,
    updated_by: user.id,
  };
  const { error } = await supabase.from("donation_settings").upsert({ id: true, ...payload });
  if (error) redirect("/admin/settings?error=save");
  await logAudit({ actorUserId: user.id, action: "donation_settings.update", entityType: "donation_settings", entityId: null, metadata: { is_enabled: payload.is_enabled, has_alias: Boolean(payload.alias) } });
  revalidatePath("/giving");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=donations");
}
