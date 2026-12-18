import { AdminShell } from "@/components/admin/admin-shell";
import { requirePermission } from "@/lib/auth/guards";
import { createDevotionalAction, setDevotionalStatusAction, updateDevotionalAction } from "@/lib/cms/devotional-actions";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  draft: "Borrador",
  pending_review: "Pendiente de revisión",
  approved: "Aprobado",
  scheduled: "Programado",
  published: "Publicado",
  rejected: "Rechazado",
  archived: "Archivado",
};

export default async function AdminDevotionalsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; edit?: string }> }) {
  const { supabase } = await requirePermission("devotionals.create");
  const params = await searchParams;

  const [{ data: canReview }, { data: canPublish }] = await Promise.all([
    supabase.rpc("has_permission", { permission_key: "devotionals.review" }),
    supabase.rpc("has_permission", { permission_key: "devotionals.publish" }),
  ]);

  const { data: items } = await supabase
    .from("devotionals")
    .select("id,title,slug,bible_reference,body,prayer,author_name,status,published_at,created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const editing = params.edit ? (items ?? []).find((d) => d.id === params.edit) ?? null : null;

  return (
    <AdminShell title="Devocionales" description="Borradores, revisión pastoral y publicación. Nada se publica sin aprobación pastoral.">
      {params.saved ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Cambios guardados.</p> : null}
      {params.error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">No se pudo completar la acción ({params.error}).</p> : null}

      <div className="grid gap-8 xl:grid-cols-[1fr_1.1fr]">
        <div className="rounded-xl border border-border bg-surface-alt p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-foreground">{editing ? "Editar devocional" : "Nuevo devocional"}</h2>
            {editing ? <a className="text-sm underline decoration-border underline-offset-4" href="/admin/devotionals">Cancelar</a> : null}
          </div>
          {editing && !["draft", "rejected"].includes(editing.status) ? (
            <p className="mt-3 text-sm text-muted">Este devocional está en estado <strong>{statusLabels[editing.status] ?? editing.status}</strong> y no se puede editar (solo borradores o rechazados).</p>
          ) : null}
          <form action={editing ? updateDevotionalAction : createDevotionalAction} className="mt-4 space-y-4">
            {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
            <div><label className="block text-sm font-medium" htmlFor="title">Título</label><input id="title" name="title" required defaultValue={editing?.title ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium" htmlFor="slug">Slug</label><input id="slug" name="slug" required defaultValue={editing?.slug ?? ""} pattern="[a-z0-9-]+" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" placeholder="confia-en-dios" /></div>
            <div><label className="block text-sm font-medium" htmlFor="bible_reference">Cita bíblica</label><input id="bible_reference" name="bible_reference" defaultValue={editing?.bible_reference ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" placeholder="Salmos 23:1" /></div>
            <div><label className="block text-sm font-medium" htmlFor="body">Reflexión</label><textarea id="body" name="body" required rows={8} defaultValue={editing?.body ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium" htmlFor="prayer">Oración (opcional)</label><textarea id="prayer" name="prayer" rows={3} defaultValue={editing?.prayer ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium" htmlFor="author_name">Autor / fuente (opcional)</label><input id="author_name" name="author_name" defaultValue={editing?.author_name ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <button type="submit" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">{editing ? "Actualizar borrador" : "Guardar borrador"}</button>
          </form>
          <p className="mt-4 text-xs text-muted">El borrador queda pendiente de envío a revisión pastoral. No se publica ni se notifica automáticamente.</p>
        </div>

        <div>
          <h2 className="font-display text-2xl font-semibold text-foreground">Devocionales</h2>
          <div className="mt-4 space-y-3">
            {(items ?? []).length === 0 ? <p className="text-sm text-muted">No hay devocionales cargados.</p> : (items ?? []).map((d) => (
              <article key={d.id} className="rounded-xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-red">{statusLabels[d.status] ?? d.status}</p>
                    <h3 className="mt-1 font-semibold text-foreground">{d.title}</h3>
                    <p className="mt-1 text-xs text-muted">{d.bible_reference || "Sin cita"} {d.author_name ? `· ${d.author_name}` : ""}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["draft", "rejected"].includes(d.status) ? <a href={`/admin/devotionals?edit=${d.id}`} className="rounded-md border border-border px-3 py-2 text-xs hover:bg-surface-alt">Editar</a> : null}
                    {d.status === "draft" || d.status === "rejected" ? (
                      <form action={setDevotionalStatusAction}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="status" value="pending_review" /><button type="submit" className="rounded-md border border-border px-3 py-2 text-xs hover:bg-surface-alt">Enviar a revisión</button></form>
                    ) : null}
                    {d.status === "pending_review" && canReview === true ? (
                      <>
                        <form action={setDevotionalStatusAction}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="status" value="approved" /><button type="submit" className="rounded-md border border-green-200 px-3 py-2 text-xs text-green-800 hover:bg-green-50">Aprobar</button></form>
                        <form action={setDevotionalStatusAction}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="status" value="rejected" /><button type="submit" className="rounded-md border border-red-200 px-3 py-2 text-xs text-red-700 hover:bg-red-50">Rechazar</button></form>
                      </>
                    ) : null}
                    {d.status === "approved" && canPublish === true ? (
                      <form action={setDevotionalStatusAction}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="status" value="published" /><button type="submit" className="rounded-md bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground hover:opacity-90">Publicar</button></form>
                    ) : null}
                    {d.status === "published" && canPublish === true ? (
                      <form action={setDevotionalStatusAction}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="status" value="archived" /><button type="submit" className="rounded-md border border-border px-3 py-2 text-xs hover:bg-surface-alt">Archivar</button></form>
                    ) : null}
                    {d.status === "published" ? <a className="rounded-md border border-border px-3 py-2 text-xs hover:bg-surface-alt" href={`/devotionals/${d.slug}`} target="_blank" rel="noopener noreferrer">Ver</a> : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">Permisos: crear (<code>devotionals.create</code>), revisar/aprobar (<code>devotionals.review</code>), publicar (<code>devotionals.publish</code>).</p>
        </div>
      </div>
    </AdminShell>
  );
}
