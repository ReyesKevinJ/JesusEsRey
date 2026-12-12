import { AdminShell } from "@/components/admin/admin-shell";
import { requirePermission } from "@/lib/auth/guards";
import { createPersonAction } from "@/lib/actions/people-actions";

export const dynamic = "force-dynamic";

export default async function AdminPeoplePage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const { supabase } = await requirePermission("people.read");
  const params = await searchParams;
  const canCreate = (await supabase.rpc("has_permission", { permission_key: "people.create" })).data === true;

  const { data: people } = await supabase
    .from("people")
    .select("id,full_name,phone,email,created_at,person_category_assignments(person_categories(name))")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <AdminShell title="Personas" description="Registro y seguimiento de personas. Datos privados, acceso según permisos.">
      {params.saved ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Persona guardada.</p> : null}
      {params.error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">No se pudo guardar ({params.error}).</p> : null}

      <div className="grid gap-8 xl:grid-cols-[1fr_1.2fr]">
        <div className="rounded-xl border border-border bg-surface-alt p-5">
          <h2 className="font-display text-2xl font-semibold text-foreground">Nueva persona</h2>
          {canCreate ? (
            <form action={createPersonAction} className="mt-4 space-y-4">
              <div><label className="block text-sm font-medium" htmlFor="full_name">Nombre completo</label><input id="full_name" name="full_name" required className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="block text-sm font-medium" htmlFor="phone">Teléfono</label><input id="phone" name="phone" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
                <div><label className="block text-sm font-medium" htmlFor="email">Email</label><input id="email" name="email" type="email" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
              </div>
              <div><label className="block text-sm font-medium" htmlFor="notes">Notas internas</label><textarea id="notes" name="notes" rows={3} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
              <button type="submit" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">Guardar persona</button>
            </form>
          ) : (
            <p className="mt-4 text-sm text-muted">No tenés permiso para crear personas.</p>
          )}
        </div>

        <div>
          <h2 className="font-display text-2xl font-semibold text-foreground">Personas registradas</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-muted">
                <tr><th className="py-2 pr-3">Nombre</th><th className="py-2 pr-3">Contacto</th><th className="py-2 pr-3">Categorías</th><th className="py-2">Fecha</th></tr>
              </thead>
              <tbody>
                {(people ?? []).length === 0 ? (
                  <tr><td className="py-4 text-muted" colSpan={4}>No hay personas registradas.</td></tr>
                ) : (people ?? []).map((p) => {
                  const cats = (p.person_category_assignments as unknown as Array<{ person_categories: { name: string } | null }>)?.map((a) => a.person_categories?.name).filter(Boolean).join(", ");
                  return (
                    <tr key={p.id} className="border-b border-border/60 align-top">
                      <td className="py-2 pr-3 font-medium text-foreground">{p.full_name}</td>
                      <td className="py-2 pr-3 text-muted">{p.email || p.phone || "-"}</td>
                      <td className="py-2 pr-3 text-muted">{cats || "-"}</td>
                      <td className="py-2 text-muted">{new Date(p.created_at).toLocaleDateString("es-AR")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
