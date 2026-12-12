import { AdminShell } from "@/components/admin/admin-shell";
import { requirePermission } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function AdminPrayerRequestsPage() {
  const { supabase } = await requirePermission("prayer_requests.read");

  const { data: requests, error } = await supabase
    .from("prayer_requests")
    .select("id,name,contact,request_text,is_anonymous,created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <AdminShell title="Peticiones de oración" description="Bandeja privada. Solo visible para usuarios con permiso explícito. No compartir fuera del equipo autorizado.">
      {error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">No se pudieron cargar las peticiones.</p> : null}
      <div className="space-y-4">
        {(requests ?? []).length === 0 ? (
          <p className="text-sm text-muted">No hay peticiones registradas.</p>
        ) : (requests ?? []).map((r) => (
          <article key={r.id} className="rounded-xl border border-border bg-background p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-red">Pedido privado</p>
                <h2 className="mt-1 font-semibold text-foreground">{r.name || (r.is_anonymous ? "Anónimo" : "Sin nombre")}</h2>
                {r.contact ? <p className="mt-1 text-sm text-muted">Contacto: {r.contact}</p> : null}
              </div>
              <p className="text-xs text-muted">{new Date(r.created_at).toLocaleString("es-AR")}</p>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm text-foreground">{r.request_text}</p>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
