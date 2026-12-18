"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logAudit } from "@/lib/audit/log";
import { requirePermission } from "@/lib/auth/guards";

function clean(v: FormDataEntryValue | null) {
  return typeof v === "string" ? v.trim() : "";
}

const assignmentSchema = z.object({
  user_id: z.string().uuid(),
  role_id: z.string().uuid(),
});

export async function assignRoleAction(formData: FormData) {
  const { supabase, user } = await requirePermission("roles.manage");
  const parsed = assignmentSchema.safeParse({
    user_id: clean(formData.get("user_id")),
    role_id: clean(formData.get("role_id")),
  });
  if (!parsed.success) redirect("/admin/roles?error=invalid");

  const { data: existing } = await supabase
    .from("user_roles")
    .select("id")
    .eq("user_id", parsed.data.user_id)
    .eq("role_id", parsed.data.role_id)
    .is("ministry_id", null)
    .maybeSingle();
  if (existing) redirect("/admin/roles?error=duplicate");

  const { data, error } = await supabase
    .from("user_roles")
    .insert({ ...parsed.data, ministry_id: null, created_by: user.id })
    .select("id")
    .single();
  if (error) redirect("/admin/roles?error=save");

  await logAudit({
    actorUserId: user.id,
    action: "role.assign",
    entityType: "user_role",
    entityId: data.id,
    severity: "critical",
    metadata: parsed.data,
  });
  revalidatePath("/admin/roles");
  redirect("/admin/roles?saved=1");
}

export async function removeRoleAction(formData: FormData) {
  const { supabase, user } = await requirePermission("roles.manage");
  const id = clean(formData.get("id"));
  if (!id) redirect("/admin/roles?error=invalid");

  const { data: assignment } = await supabase
    .from("user_roles")
    .select("user_id,role_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("user_roles").delete().eq("id", id);
  if (error) redirect("/admin/roles?error=save");

  await logAudit({
    actorUserId: user.id,
    action: "role.remove",
    entityType: "user_role",
    entityId: id,
    severity: "critical",
    metadata: assignment ? { user_id: assignment.user_id, role_id: assignment.role_id } : {},
  });
  revalidatePath("/admin/roles");
  redirect("/admin/roles?saved=1");
}
