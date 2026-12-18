import { AdminShell } from "@/components/admin/admin-shell";
import { requirePermission } from "@/lib/auth/guards";
import { createEventAction, deleteEventAction, toggleEventPublishAction, updateEventAction } from "@/lib/cms/event-actions";

export const dynamic = "force-dynamic";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default async function AdminEventsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string; deleted?: string; edit?: string }>;
}) {
  const { supabase } = await requirePermission("events.manage");
  const params = await searchParams;
  const { data: events } = await supabase
    .from("events")
    .select("id,title,slug,description,event_type,day_of_week,starts_at,location,is_published,is_featured")
    .order("event_type", { ascending: true })
    .order("day_of_week", { ascending: true })
    .order("created_at", { ascending: false });

  const editing = params.edit ? (events ?? []).find((e) => e.id === params.edit) ?? null : null;

  return (
    <AdminShell
      title="Agenda"
      description="Gestioná reuniones recurrentes y eventos puntuales. Los cambios se reflejan en el sitio público."
    >
      {params.saved ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Cambios guardados.</p> : null}
      {params.deleted ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Evento eliminado.</p> : null}
      {params.error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">No se pudo completar la acción ({params.error}).</p> : null}

      <div className="grid gap-8 xl:grid-cols-[1fr_1.1fr]">
        <div className="rounded-xl border border-border bg-surface-alt p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-foreground">{editing ? "Editar evento" : "Nuevo evento / reunión"}</h2>
            {editing ? <a className="text-sm underline decoration-border underline-offset-4" href="/admin/events">Cancelar</a> : null}
          </div>
          <form action={editing ? updateEventAction : createEventAction} className="mt-4 space-y-4">
            {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
            <div>
              <label className="block text-sm font-medium text-foreground" htmlFor="title">Título</label>
              <input id="title" name="title" required defaultValue={editing?.title ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground" htmlFor="slug">Slug (URL)</label>
              <input id="slug" name="slug" required defaultValue={editing?.slug ?? ""} placeholder="reunion-de-jovenes" pattern="[a-z0-9-]+" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
              <p className="mt-1 text-xs text-muted">Minúsculas, números y guiones.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground" htmlFor="event_type">Tipo</label>
                <select id="event_type" name="event_type" defaultValue={editing?.event_type ?? "recurring"} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2">
                  <option value="recurring">Reunión recurrente</option>
                  <option value="special">Evento especial</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground" htmlFor="day_of_week">Día (recurrente)</label>
                <select id="day_of_week" name="day_of_week" defaultValue={editing?.day_of_week ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2">
                  <option value="">-</option>
                  <option value="0">Domingo</option>
                  <option value="1">Lunes</option>
                  <option value="2">Martes</option>
                  <option value="3">Miércoles</option>
                  <option value="4">Jueves</option>
                  <option value="5">Viernes</option>
                  <option value="6">Sábado</option>
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground" htmlFor="starts_at">Hora (HH:MM)</label>
                <input id="starts_at" name="starts_at" type="time" defaultValue={editing?.starts_at ? String(editing.starts_at).slice(0, 5) : ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground" htmlFor="location">Ubicación</label>
                <input id="location" name="location" defaultValue={editing?.location ?? "Murcia 528, Corrientes, Argentina"} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground" htmlFor="description">Descripción</label>
              <textarea id="description" name="description" rows={3} defaultValue={editing?.description ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" />
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="inline-flex items-center gap-2"><input type="checkbox" name="is_published" defaultChecked={editing ? editing.is_published : true} /> Publicado</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" name="is_featured" defaultChecked={editing?.is_featured ?? false} /> Destacado</label>
            </div>
            <button type="submit" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">{editing ? "Actualizar evento" : "Guardar evento"}</button>
          </form>
          <p className="mt-4 text-xs text-muted">Sugerencia de slug: {slugify("Reunión de jóvenes")}</p>
        </div>

        <div>
          <h2 className="font-display text-2xl font-semibold text-foreground">Eventos cargados</h2>
          <div className="mt-4 space-y-3">
            {(events ?? []).length === 0 ? (
              <p className="text-sm text-muted">No hay eventos cargados.</p>
            ) : (
              (events ?? []).map((event) => (
                <article key={event.id} className="rounded-xl border border-border bg-background p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-brand-red">
                        {event.event_type === "recurring" ? "Recurrente" : "Especial"} {event.is_published ? "· Publicado" : "· Oculto"}
                      </p>
                      <h3 className="mt-1 font-semibold text-foreground">{event.title}</h3>
                      <p className="mt-1 text-sm text-muted">{event.location}{event.starts_at ? ` · ${String(event.starts_at).slice(0, 5)}` : ""}</p>
                    </div>
                    <div className="flex gap-2">
                      <a href={`/admin/events?edit=${event.id}`} className="rounded-md border border-border px-3 py-2 text-xs text-foreground hover:bg-surface-alt">Editar</a>
                      <form action={toggleEventPublishAction}>
                        <input type="hidden" name="id" value={event.id} />
                        <input type="hidden" name="next" value={event.is_published ? "false" : "true"} />
                        <button type="submit" className="rounded-md border border-border px-3 py-2 text-xs text-foreground hover:bg-surface-alt">
                          {event.is_published ? "Ocultar" : "Publicar"}
                        </button>
                      </form>
                      <form action={deleteEventAction}>
                        <input type="hidden" name="id" value={event.id} />
                        <button type="submit" className="rounded-md border border-red-200 px-3 py-2 text-xs text-red-700 hover:bg-red-50">Eliminar</button>
                      </form>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
          <p className="mt-4 text-xs text-muted"><a className="underline decoration-border underline-offset-4" href="/schedule" target="_blank" rel="noopener noreferrer">Ver agenda pública</a></p>
        </div>
      </div>
    </AdminShell>
  );
}
