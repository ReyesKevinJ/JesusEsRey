import { AdminShell } from "@/components/admin/admin-shell";
import { requirePermission } from "@/lib/auth/guards";
import { assignRoleAction, removeRoleAction } from "@/lib/admin/role-actions";

export const dynamic = "force-dynamic";

type ProfileRow = { id: string; full_name: string | null; email: string | null; is_active: boolean };
type RoleRow = { id: string; key: string; name: string; description: string | null; is_system: boolean };
type AssignmentRow = { id: string; user_id: string; role_id: string; ministry_id: string | null };
type PermissionRow = { role_id: string; permissions: { key: string } | { key: string }[] | null };

const errorMessages: Record<string, string> = {
  invalid: "Datos inválidos.",
  duplicate: "Ese usuario ya tiene el rol asignado.",
  save: "No se pudo guardar el cambio. Verificá permisos y reglas de seguridad.",
  forbidden: "No tenés permisos para administrar roles.",
};

export default async function AdminRolesPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const { supabase } = await requirePermission("roles.manage");
  const params = await searchParams;

  const [profilesResult, rolesResult, assignmentsResult, permissionsResult] = await Promise.all([
    supabase.from("profiles").select("id,full_name,email,is_active").order("email", { ascending: true }),
    supabase.from("roles").select("id,key,name,description,is_system").order("name", { ascending: true }),
    supabase.from("user_roles").select("id,user_id,role_id,ministry_id"),
    supabase.from("role_permissions").select("role_id,permissions(key)"),
  ]);

  const profiles = (profilesResult.data ?? []) as ProfileRow[];
  const roles = (rolesResult.data ?? []) as RoleRow[];
  const assignments = (assignmentsResult.data ?? []) as AssignmentRow[];
  const permissionRows = (permissionsResult.data ?? []) as PermissionRow[];

  const permissionsByRole = new Map<string, string[]>();
  for (const row of permissionRows) {
    const value = row.permissions;
    const key = Array.isArray(value) ? value[0]?.key : value?.key;
    if (!key) continue;
    const current = permissionsByRole.get(row.role_id) ?? [];
    current.push(key);
    permissionsByRole.set(row.role_id, current);
  }

  const roleById = new Map(roles.map((role) => [role.id, role]));
  const assignmentsByUser = new Map<string, AssignmentRow[]>();
  for (const assignment of assignments) {
    const current = assignmentsByUser.get(assignment.user_id) ?? [];
    current.push(assignment);
    assignmentsByUser.set(assignment.user_id, current);
  }

  const loadError = profilesResult.error || rolesResult.error || assignmentsResult.error || permissionsResult.error;

  return (
    <AdminShell title="Roles y permisos" description="Asignar roles a usuarios. Las reglas de seguridad impiden que un no Pastor asigne el rol Pastor." >
      {params.saved ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Roles actualizados.</p> : null}
      {params.error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{errorMessages[params.error] || "No se pudo completar la acción."}</p> : null}
      {loadError ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">No se pudieron cargar todos los datos de Roles y Permisos.</p> : null}

      <div className="grid gap-8 xl:grid-cols-[340px_1fr]">
        <section className="rounded-xl border border-border bg-surface-alt p-5">
          <h2 className="font-display text-2xl font-semibold text-foreground">Roles del sistema</h2>
          <div className="mt-4 space-y-3">
            {roles.map((role) => (
              <article key={role.id} className="rounded-lg border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-foreground">{role.name}</h3>
                  {role.is_system ? <span className="rounded-full bg-surface-alt px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">Sistema</span> : null}
                </div>
                <p className="mt-1 font-mono text-xs text-brand-red">{role.key}</p>
                {role.description ? <p className="mt-2 text-sm text-muted">{role.description}</p> : null}
                <p className="mt-2 text-xs text-muted">{(permissionsByRole.get(role.id) ?? []).length} permisos: {(permissionsByRole.get(role.id) ?? []).join(", ") || "sin permisos"}</p>
              </article>
            ))}
            {roles.length === 0 ? <p className="text-sm text-muted">No hay roles cargados.</p> : null}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-background p-5">
          <h2 className="font-display text-2xl font-semibold text-foreground">Usuarios</h2>
          <div className="mt-4 space-y-4">
            {profiles.map((profile) => {
              const userAssignments = assignmentsByUser.get(profile.id) ?? [];
              return (
                <article key={profile.id} className="rounded-xl border border-border bg-surface-alt p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-foreground">{profile.full_name || "Sin nombre"}</h3>
                      <p className="text-sm text-muted">{profile.email || "Sin correo"}</p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${profile.is_active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {profile.is_active ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {userAssignments.map((assignment) => (
                      <form key={assignment.id} action={removeRoleAction} className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2">
                        <input type="hidden" name="id" value={assignment.id} />
                        <span className="text-sm text-foreground">{roleById.get(assignment.role_id)?.name || "Rol desconocido"}</span>
                        <button type="submit" className="text-xs font-semibold text-brand-red hover:underline">Quitar</button>
                      </form>
                    ))}
                    {userAssignments.length === 0 ? <p className="text-sm text-muted">Sin roles asignados.</p> : null}
                  </div>

                  <form action={assignRoleAction} className="mt-4 flex flex-wrap items-end gap-3 border-t border-border pt-4">
                    <input type="hidden" name="user_id" value={profile.id} />
                    <div className="min-w-[220px] flex-1">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted" htmlFor={`role-${profile.id}`}>Asignar rol</label>
                      <select id={`role-${profile.id}`} name="role_id" required defaultValue="" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                        <option value="" disabled>Seleccionar rol</option>
                        {roles.map((role) => (
                          <option key={role.id} value={role.id}>{role.name}</option>
                        ))}
                      </select>
                    </div>
                    <button type="submit" className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:opacity-90">Asignar</button>
                  </form>
                </article>
              );
            })}
            {profiles.length === 0 ? <p className="text-sm text-muted">No hay usuarios registrados.</p> : null}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
