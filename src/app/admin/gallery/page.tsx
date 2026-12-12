import { AdminShell } from "@/components/admin/admin-shell";
import { requirePermission } from "@/lib/auth/guards";
import { createGalleryItemAction, deleteGalleryItemAction, toggleGalleryPublishAction } from "@/lib/cms/gallery-actions";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; deleted?: string }> }) {
  const { supabase } = await requirePermission("gallery.manage");
  const params = await searchParams;
  const { data: items } = await supabase.from("gallery_items").select("id,title,media_type,media_url,instagram_url,is_published,is_featured,sort_order,created_at").order("sort_order", { ascending: true }).order("created_at", { ascending: false }).limit(100);

  return (
    <AdminShell title="Galería" description="Administrá fotos, videos y publicaciones seleccionadas de Instagram. Solo se muestra lo publicado.">
      {params.saved ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Cambios guardados.</p> : null}
      {params.deleted ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Elemento eliminado.</p> : null}
      {params.error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">No se pudo completar la acción ({params.error}).</p> : null}

      <div className="grid gap-8 xl:grid-cols-[1fr_1.1fr]">
        <div className="rounded-xl border border-border bg-surface-alt p-5">
          <h2 className="font-display text-2xl font-semibold text-foreground">Nuevo elemento</h2>
          <form action={createGalleryItemAction} className="mt-4 space-y-4">
            <div><label className="block text-sm font-medium text-foreground" htmlFor="title">Título (opcional)</label><input id="title" name="title" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium text-foreground" htmlFor="media_type">Tipo</label>
              <select id="media_type" name="media_type" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2">
                <option value="image">Imagen (URL)</option>
                <option value="video">Video (URL)</option>
                <option value="instagram">Publicación de Instagram (URL)</option>
              </select>
            </div>
            <div><label className="block text-sm font-medium text-foreground" htmlFor="media_url">URL de imagen/video (si aplica)</label><input id="media_url" name="media_url" type="url" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium text-foreground" htmlFor="instagram_url">URL de Instagram (si aplica)</label><input id="instagram_url" name="instagram_url" type="url" placeholder="https://www.instagram.com/p/..." className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium text-foreground" htmlFor="description">Descripción</label><textarea id="description" name="description" rows={3} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label className="block text-sm font-medium text-foreground" htmlFor="sort_order">Orden</label><input id="sort_order" name="sort_order" type="number" defaultValue="0" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
              <label className="mt-8 inline-flex items-center gap-2 text-sm"><input type="checkbox" name="is_published" /> Publicado</label>
              <label className="mt-8 inline-flex items-center gap-2 text-sm"><input type="checkbox" name="is_featured" /> Destacado</label>
            </div>
            <button type="submit" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">Guardar elemento</button>
          </form>
          <p className="mt-4 text-xs text-muted">La subida a Storage se agrega en una iteración siguiente; por ahora usar URLs públicas/propias o enlace de Instagram.</p>
        </div>

        <div>
          <h2 className="font-display text-2xl font-semibold text-foreground">Elementos</h2>
          <div className="mt-4 space-y-3">
            {(items ?? []).length === 0 ? <p className="text-sm text-muted">No hay elementos cargados.</p> : (items ?? []).map((item) => (
              <article key={item.id} className="rounded-xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-red">{item.media_type} {item.is_published ? "· Publicado" : "· Oculto"} {item.is_featured ? "· Destacado" : ""}</p>
                    <h3 className="mt-1 font-semibold text-foreground">{item.title || "(Sin título)"}</h3>
                    <p className="mt-1 break-all text-xs text-muted">{item.instagram_url || item.media_url || "Sin URL"}</p>
                  </div>
                  <div className="flex gap-2">
                    <form action={toggleGalleryPublishAction}><input type="hidden" name="id" value={item.id} /><input type="hidden" name="next" value={item.is_published ? "false" : "true"} /><button type="submit" className="rounded-md border border-border px-3 py-2 text-xs hover:bg-surface-alt">{item.is_published ? "Ocultar" : "Publicar"}</button></form>
                    <form action={deleteGalleryItemAction}><input type="hidden" name="id" value={item.id} /><button type="submit" className="rounded-md border border-red-200 px-3 py-2 text-xs text-red-700 hover:bg-red-50">Eliminar</button></form>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted"><a className="underline decoration-border underline-offset-4" href="/gallery" target="_blank" rel="noopener noreferrer">Ver galería pública</a></p>
        </div>
      </div>
    </AdminShell>
  );
}
