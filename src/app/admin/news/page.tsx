import { AdminShell } from "@/components/admin/admin-shell";
import { requirePermission } from "@/lib/auth/guards";
import { createAnnouncementAction, deleteAnnouncementAction, setAnnouncementStatusAction } from "@/lib/cms/announcement-actions";

export const dynamic = "force-dynamic";

export default async function AdminNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string; deleted?: string }>;
}) {
  const { supabase } = await requirePermission("announcements.manage");
  const params = await searchParams;
  const { data: items } = await supabase
    .from("announcements")
    .select("id,title,slug,status,is_urgent,published_at,created_at,excerpt")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <AdminShell title="Anuncios" description="Crear, publicar y archivar anuncios y novedades.">
      {params.saved ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Cambios guardados.</p> : null}
      {params.deleted ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Anuncio eliminado.</p> : null}
      {params.error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">No se pudo completar la acción ({params.error}).</p> : null}

      <div className="grid gap-8 xl:grid-cols-[1fr_1.1fr]">
        <div className="rounded-xl border border-border bg-surface-alt p-5">
          <h2 className="font-display text-2xl font-semibold text-foreground">Nuevo anuncio</h2>
          <form action={createAnnouncementAction} className="mt-4 space-y-4">
            <div><label className="block text-sm font-medium text-foreground" htmlFor="title">Título</label><input id="title" name="title" required className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium text-foreground" htmlFor="slug">Slug</label><input id="slug" name="slug" required pattern="[a-z0-9-]+" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium text-foreground" htmlFor="excerpt">Resumen (opcional)</label><input id="excerpt" name="excerpt" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium text-foreground" htmlFor="body">Contenido</label><textarea id="body" name="body" required rows={6} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="block text-sm font-medium text-foreground" htmlFor="status">Estado</label>
                <select id="status" name="status" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2">
                  <option value="draft">Borrador</option>
                  <option value="published">Publicado</option>
                  <option value="archived">Archivado</option>
                </select>
              </div>
              <label className="mt-8 inline-flex items-center gap-2 text-sm"><input type="checkbox" name="is_urgent" /> Marcar como urgente</label>
            </div>
            <button type="submit" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">Guardar anuncio</button>
          </form>
        </div>

        <div>
          <h2 className="font-display text-2xl font-semibold text-foreground">Anuncios cargados</h2>
          <div className="mt-4 space-y-3">
            {(items ?? []).length === 0 ? <p className="text-sm text-muted">No hay anuncios cargados.</p> : (items ?? []).map((item) => (
              <article key={item.id} className="rounded-xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-red">{item.status}{item.is_urgent ? " · Urgente" : ""}</p>
                    <h3 className="mt-1 font-semibold text-foreground">{item.title}</h3>
                    {item.excerpt ? <p className="mt-1 text-sm text-muted">{item.excerpt}</p> : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {item.status !== "published" ? (
                      <form action={setAnnouncementStatusAction}><input type="hidden" name="id" value={item.id} /><input type="hidden" name="status" value="published" /><button type="submit" className="rounded-md border border-border px-3 py-2 text-xs hover:bg-surface-alt">Publicar</button></form>
                    ) : (
                      <form action={setAnnouncementStatusAction}><input type="hidden" name="id" value={item.id} /><input type="hidden" name="status" value="archived" /><button type="submit" className="rounded-md border border-border px-3 py-2 text-xs hover:bg-surface-alt">Archivar</button></form>
                    )}
                    <form action={deleteAnnouncementAction}><input type="hidden" name="id" value={item.id} /><button type="submit" className="rounded-md border border-red-200 px-3 py-2 text-xs text-red-700 hover:bg-red-50">Eliminar</button></form>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted"><a className="underline decoration-border underline-offset-4" href="/news" target="_blank" rel="noopener noreferrer">Ver novedades públicas</a></p>
        </div>
      </div>
    </AdminShell>
  );
}
