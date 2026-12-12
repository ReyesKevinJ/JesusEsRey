
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthContext = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  user: { id: string; email?: string };
};

export async function requireUser(): Promise<AuthContext> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");
  return { supabase, user: { id: data.user.id, email: data.user.email ?? undefined } };
}

export async function requirePermission(permissionKey: string): Promise<AuthContext> {
  const ctx = await requireUser();
  const { data, error } = await ctx.supabase.rpc("has_permission", { permission_key: permissionKey });
  if (error || data !== true) {
    redirect("/admin?error=forbidden");
  }
  return ctx;
}

export async function getMyPermissions(): Promise<string[]> {
  try {
    const { supabase, user } = await requireUser();
    // Read role_permissions via user's roles; RLS allows select of role_permissions to authenticated.
    const { data: roleRows } = await supabase.from("user_roles").select("role_id").eq("user_id", user.id);
    const roleIds = (roleRows ?? []).map((r: { role_id: string }) => r.role_id);
    if (roleIds.length === 0) return [];
    const { data: permRows } = await supabase
      .from("role_permissions")
      .select("permissions(key)")
      .in("role_id", roleIds);
    const keys = (permRows ?? [])
      .map((r: { permissions: { key: string } | { key: string }[] | null }) => {
        const p = r.permissions;
        if (!p) return null;
        if (Array.isArray(p)) return p[0]?.key ?? null;
        return p.key;
      })
      .filter((k): k is string => Boolean(k));
    return Array.from(new Set(keys));
  } catch {
    return [];
  }
}
