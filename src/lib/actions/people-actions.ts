"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logAudit } from "@/lib/audit/log";
import { requirePermission } from "@/lib/auth/guards";

const schema = z.object({
  full_name: z.string().min(2).max(120),
  phone: z.string().max(80).optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  notes: z.string().max(2000).optional().or(z.literal("")),
});

function clean(value: FormDataEntryValue | null) { return typeof value === "string" ? value.trim() : ""; }

export async function createPersonAction(formData: FormData) {
  const { supabase, user } = await requirePermission("people.create");
  const parsed = schema.safeParse({
    full_name: clean(formData.get("full_name")),
    phone: clean(formData.get("phone")),
    email: clean(formData.get("email")),
    notes: clean(formData.get("notes")),
  });
  if (!parsed.success) redirect("/admin/people?error=invalid");

  const { data, error } = await supabase.from("people").insert({
    full_name: parsed.data.full_name,
    phone: parsed.data.phone || null,
    email: parsed.data.email || null,
    notes: parsed.data.notes || null,
    created_by: user.id,
  }).select("id").single();

  if (error) redirect("/admin/people?error=save");
  await logAudit({ actorUserId: user.id, action: "person.create", entityType: "person", entityId: data.id });
  revalidatePath("/admin/people");
  redirect("/admin/people?saved=1");
}
