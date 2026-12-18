import { AdminShell } from "@/components/admin/admin-shell";
import { requirePermission } from "@/lib/auth/guards";
import { createPageAction, createSectionAction, updatePageAction, updateSectionAction } from "@/lib/cms/page-actions";


export const dynamic = "force-dynamic";

export default async function AdminPagesPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; page?: string }> }) {
  const { supabase } = await requirePermission("pages.manage");
  const params = await searchParams;

  const { data: pages } = await supabase
    .from("pages")
    .select("id,slug,title,status,seo_title,seo_description,updated_at")
    .order("slug", { ascending: true });

  const selectedId = params.page || (pages?.[0]?.id ?? "");
  const selected = (pages ?? []).find((p) => p.id === selectedId) ?? (pages ?? [])[0] ?? null;

  const { data: sections } = selected
    ? await supabase.from("page_sections").select("id,key,type,title,content,sort_order,is_visible").eq("page_id", selected.id).order("sort_order", { ascending: true })
    : { data: [] as Array<{ id: string; key: string; type: string; title: string | null; content: Record<string, unknown>; sort_order: number; is_visible: boolean }> };

  return (
    <AdminShell title="Páginas" description="Editar páginas y secciones del sitio público (sin exponer datos privados).">
      {params.saved ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Cambios guardados.</p> : null}
      {params.error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">No se pudo completar la acción ({params.error}).</p> : null}
      <p className="mb-4 rounded-md border border-border bg-surface-alt px-3 py-2 text-sm text-muted">
        Dirección, teléfono, correo, Instagram, WhatsApp y datos de ofrendas se administran en {" "}
        <a className="font-semibold text-brand-red underline decoration-border underline-offset-4" href="/admin/settings">Configuración</a>.
        Los cambios se reflejan en el encabezado, pie, contacto, devocionales, galería y ofrendas.
      </p>


      <div className="grid gap-8 xl:grid-cols-[280px_1fr]">
        <aside className="rounded-xl border border-border bg-surface-alt p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Páginas</h2>
          <ul className="mt-3 space-y-1">
            {(pages ?? []).map((p) => (
              <li key={p.id}>
                <a href={`/admin/pages?page=${p.id}`} className={`block rounded-md px-3 py-2 text-sm ${p.id === selected?.id ? "bg-background font-medium text-foreground" : "text-muted hover:bg-background hover:text-foreground"}`}>
                  {p.title} <span className="text-xs">/{p.slug}</span>
                </a>
              </li>
            ))}
            {(pages ?? []).length === 0 ? <li className="px-3 py-2 text-sm text-muted">No hay páginas cargadas.</li> : null}
          </ul>
          <form action={createPageAction} className="mt-5 space-y-3 border-t border-border pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Nueva página</p>
            <input name="slug" required pattern="[a-z0-9-]+" placeholder="slug" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
            <input name="title" required placeholder="Título" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
            <select name="status" defaultValue="draft" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
              <option value="draft">Borrador</option>
              <option value="published">Publicado</option>
              <option value="archived">Archivado</option>
            </select>
            <button type="submit" className="w-full rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:opacity-90">Crear página</button>
          </form>
        </aside>


        <div className="space-y-6">
          {!selected ? (
            <div className="rounded-xl border border-dashed border-border bg-surface-alt p-8 text-sm text-muted">No hay página seleccionada.</div>
          ) : (
            <>
              <div className="rounded-xl border border-border bg-surface-alt p-5">
                <h2 className="font-display text-2xl font-semibold text-foreground">Página: /{selected.slug}</h2>
                <form action={updatePageAction} className="mt-4 grid gap-4 sm:grid-cols-2">
                  <input type="hidden" name="id" value={selected.id} />
                  <input type="hidden" name="slug" value={selected.slug} />
                  <div>
                    <label className="block text-sm font-medium" htmlFor="title">Título</label>

                    <input id="title" name="title" required defaultValue={selected.title} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium" htmlFor="status">Estado</label>
                    <select id="status" name="status" defaultValue={selected.status} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2">
                      <option value="draft">Borrador</option>
                      <option value="published">Publicado</option>
                      <option value="archived">Archivado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium" htmlFor="seo_title">SEO título</label>
                    <input id="seo_title" name="seo_title" defaultValue={selected.seo_title ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium" htmlFor="seo_description">SEO descripción</label>
                    <input id="seo_description" name="seo_description" defaultValue={selected.seo_description ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">Guardar página</button>
                  </div>
                </form>
              </div>

              <div className="rounded-xl border border-border bg-background p-5">
                <h2 className="font-display text-2xl font-semibold text-foreground">Secciones</h2>
                <div className="mt-4 space-y-4">
                  {(sections ?? []).map((s) => {
                    const body = typeof s.content?.body === "string" ? (s.content.body as string) : "";
                    return (
                      <form key={s.id} action={updateSectionAction} className="rounded-lg border border-border bg-surface-alt p-4 space-y-3">
                        <input type="hidden" name="id" value={s.id} />
                        <input type="hidden" name="page_id" value={selected.id} />
                        <input type="hidden" name="page_slug" value={selected.slug} />

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs font-semibold uppercase tracking-wider text-brand-red">{s.key} <span className="text-muted">({s.type})</span></p>
                          <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" name="is_visible" defaultChecked={s.is_visible} /> Visible</label>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
                          <div>
                            <label className="block text-sm font-medium" htmlFor={`title-${s.id}`}>Título de sección</label>
                            <input id={`title-${s.id}`} name="title" defaultValue={s.title ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium" htmlFor={`order-${s.id}`}>Orden</label>
                            <input id={`order-${s.id}`} name="sort_order" type="number" defaultValue={s.sort_order} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium" htmlFor={`body-${s.id}`}>Contenido (texto)</label>
                          <textarea id={`body-${s.id}`} name="body" rows={4} defaultValue={body} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
                        </div>
                        <button type="submit" className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-background">Guardar sección</button>
                      </form>
                    );
                  })}
                  {(sections ?? []).length === 0 ? <p className="text-sm text-muted">Esta página no tiene secciones.</p> : null}
                </div>

                <div className="mt-6 border-t border-border pt-5">
                  <h3 className="font-semibold text-foreground">Agregar sección</h3>
                  <form action={createSectionAction} className="mt-3 grid gap-3 sm:grid-cols-4">
                    <input type="hidden" name="page_id" value={selected.id} />
                    <input type="hidden" name="page_slug" value={selected.slug} />
                    <div><label className="block text-sm font-medium" htmlFor="new-key">Clave</label><input id="new-key" name="key" required pattern="[a-z0-9_-]+" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" placeholder="hero" /></div>

                    <div><label className="block text-sm font-medium" htmlFor="new-type">Tipo</label><input id="new-type" name="type" defaultValue="text" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
                    <div className="sm:col-span-2"><label className="block text-sm font-medium" htmlFor="new-title">Título</label><input id="new-title" name="title" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
                    <div className="sm:col-span-4"><button type="submit" className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-surface-alt">Crear sección</button></div>
                  </form>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
