import { createClient } from "@/lib/supabase/server";

export async function hasPermission(permissionKey: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("has_permission", {
    permission_key: permissionKey,
  });
  if (error) return false;
  return data === true;
}

export async function hasRole(roleKey: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("has_role", { role_key: roleKey });
  if (error) return false;
  return data === true;
}
