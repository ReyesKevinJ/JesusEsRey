import { AdminShell } from "@/components/admin/admin-shell";
import { requirePermission } from "@/lib/auth/guards";
import { createNotificationCampaignAction, dispatchCampaignsAction, scheduleCampaignNowAction } from "@/lib/cms/notification-actions";
import { isEmailConfigured, isPushConfigured, isWhatsAppConfigured } from "@/lib/notifications/env";

export const dynamic = "force-dynamic";

const labels: Record<string, string> = { email: "Email", whatsapp: "WhatsApp", push: "Push", devotionals: "Devocionales", events: "Eventos", announcements: "Novedades", general: "General" };

export default async function AdminNotificationsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; dispatched?: string; failed?: string; skipped?: string }> }) {
  const { supabase } = await requirePermission("notifications.manage");
  const params = await searchParams;
  const { data: campaigns } = await supabase.from("notification_campaigns").select("id,title,channel,topic,status,subject,body,scheduled_for,sent_at,created_at").order("created_at", { ascending: false }).limit(50);
  const { data: deliveries } = await supabase.from("notification_deliveries").select("id,channel,status,provider,error_summary,created_at").order("created_at", { ascending: false }).limit(20);

  return (
    <AdminShell title="Notificaciones" description="Campañas y entregas. El envío requiere consentimiento, configuración de proveedor y acción manual (sin envíos automáticos).">
      {params.saved ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Guardado.</p> : null}
      {params.error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">Error ({params.error}).</p> : null}
      {params.dispatched !== undefined ? <p className="mb-4 rounded-md border border-border bg-surface-alt px-3 py-2 text-sm">Dispatch: enviados={params.dispatched} fallidos={params.failed} omitidos={params.skipped}</p> : null}

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface-alt p-4 text-sm"><p className="font-medium">Push</p><p className={isPushConfigured() ? "text-green-700" : "text-muted"}>{isPushConfigured() ? "Configurado" : "No configurado (VAPID)"}</p></div>
        <div className="rounded-lg border border-border bg-surface-alt p-4 text-sm"><p className="font-medium">Email (Resend)</p><p className={isEmailConfigured() ? "text-green-700" : "text-muted"}>{isEmailConfigured() ? "Configurado" : "No configurado"}</p></div>
        <div className="rounded-lg border border-border bg-surface-alt p-4 text-sm"><p className="font-medium">WhatsApp (Twilio)</p><p className={isWhatsAppConfigured() ? "text-green-700" : "text-muted"}>{isWhatsAppConfigured() ? "Configurado" : "No configurado"}</p><p className="mt-1 text-xs text-muted">Requiere plantillas aprobadas (ContentSid).</p></div>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1fr_1.1fr]">
        <div className="rounded-xl border border-border bg-surface-alt p-5">
          <h2 className="font-display text-2xl font-semibold text-foreground">Nueva campaña</h2>
          <form action={createNotificationCampaignAction} className="mt-4 space-y-4">
            <div><label className="block text-sm font-medium" htmlFor="title">Título interno</label><input id="title" name="title" required className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="block text-sm font-medium" htmlFor="channel">Canal</label><select id="channel" name="channel" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2"><option value="push">Push</option><option value="email">Email</option><option value="whatsapp">WhatsApp</option></select></div>
              <div><label className="block text-sm font-medium" htmlFor="topic">Tema</label><select id="topic" name="topic" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2"><option value="devotionals">Devocionales</option><option value="events">Eventos</option><option value="announcements">Novedades</option><option value="general">General</option></select></div>
            </div>
            <div><label className="block text-sm font-medium" htmlFor="subject">Asunto / título (push/email)</label><input id="subject" name="subject" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium" htmlFor="body">Mensaje</label><textarea id="body" name="body" required rows={5} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium" htmlFor="url">URL (push, opcional)</label><input id="url" name="url" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" placeholder="/devotionals/mi-devocional" /></div>
            <div><label className="block text-sm font-medium" htmlFor="contentSid">Twilio Content SID (WhatsApp plantilla)</label><input id="contentSid" name="contentSid" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" placeholder="HX..." /></div>
            <button type="submit" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">Crear borrador</button>
          </form>
          <form action={dispatchCampaignsAction} className="mt-4 border-t border-border pt-4">
            <button type="submit" className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-background">Procesar campañas pendientes ahora</button>
            <p className="mt-2 text-xs text-muted">También se puede disparar por cron con POST a <code>/api/cron/dispatch-notifications</code> (Authorization: Bearer CRON_SECRET).</p>
          </form>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-foreground">Campañas</h2>
            <div className="mt-4 space-y-3">
              {(campaigns ?? []).length === 0 ? <p className="text-sm text-muted">Sin campañas.</p> : (campaigns ?? []).map((c) => (
                <article key={c.id} className="rounded-xl border border-border bg-background p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-brand-red">{labels[c.channel] ?? c.channel} · {labels[c.topic] ?? c.topic} · {c.status}</p>
                      <h3 className="mt-1 font-semibold text-foreground">{c.title}</h3>
                      <p className="mt-1 text-sm text-muted">{c.subject || c.body.slice(0, 80)}</p>
                    </div>
                    {c.status === "draft" || c.status === "scheduled" ? (
                      <form action={scheduleCampaignNowAction}><input type="hidden" name="id" value={c.id} /><button type="submit" className="rounded-md border border-border px-3 py-2 text-xs hover:bg-surface-alt">Programar/Enviar ahora</button></form>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold text-foreground">Últimas entregas</h2>
            <div className="mt-3 space-y-2">
              {(deliveries ?? []).map((d) => (
                <div key={d.id} className="rounded-md border border-border bg-surface-alt px-3 py-2 text-xs text-muted">
                  <span className="font-medium text-foreground">{d.channel}</span> · {d.status} · {d.provider || "—"} {d.error_summary ? `· ${d.error_summary}` : ""}
                </div>
              ))}
              {(deliveries ?? []).length === 0 ? <p className="text-sm text-muted">Sin entregas todavía.</p> : null}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
