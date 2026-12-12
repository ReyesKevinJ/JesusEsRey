import { AdminShell } from "@/components/admin/admin-shell";
import { requirePermission } from "@/lib/auth/guards";
import { updateDonationSettingsAction, updateSiteSettingsAction } from "@/lib/cms/settings-actions";
import { getDonationSettings, getSiteSettings } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  // Requiere permiso de configuración del sitio; donaciones se muestra/valida aparte en action.
  const { supabase } = await requirePermission("site_settings.manage");
  const params = await searchParams;
  const [site, donations] = await Promise.all([getSiteSettings(), getDonationSettings()]);

  // Ver si también puede gestionar donaciones (para mostrar sección)
  const { data: canDonations } = await supabase.rpc("has_permission", { permission_key: "donations_settings.manage" });

  return (
    <AdminShell title="Configuración" description="Datos públicos de la iglesia y configuración de ofrendas. Los cambios sensibles quedan auditados.">
      {params.saved === "site" ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Configuración del sitio guardada.</p> : null}
      {params.saved === "donations" ? <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">Datos de ofrendas guardados.</p> : null}
      {params.error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">No se pudo guardar ({params.error}).</p> : null}

      <div className="grid gap-8 xl:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface-alt p-5">
          <h2 className="font-display text-2xl font-semibold text-foreground">Sitio y contacto</h2>
          <form action={updateSiteSettingsAction} className="mt-4 space-y-4">
            <div><label className="block text-sm font-medium" htmlFor="church_name">Nombre</label><input id="church_name" name="church_name" defaultValue={site.church_name} required className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium" htmlFor="tagline">Lema / frase</label><input id="tagline" name="tagline" defaultValue={site.tagline} required className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium" htmlFor="address">Dirección</label><input id="address" name="address" defaultValue={site.address} required className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="block text-sm font-medium" htmlFor="city">Ciudad</label><input id="city" name="city" defaultValue={site.city} required className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
              <div><label className="block text-sm font-medium" htmlFor="country">País</label><input id="country" name="country" defaultValue={site.country} required className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            </div>
            <div><label className="block text-sm font-medium" htmlFor="instagram_url">Instagram (URL)</label><input id="instagram_url" name="instagram_url" type="url" defaultValue={site.instagram_url ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div><label className="block text-sm font-medium" htmlFor="whatsapp_channel_url">Canal WhatsApp (URL)</label><input id="whatsapp_channel_url" name="whatsapp_channel_url" type="url" defaultValue={site.whatsapp_channel_url ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="block text-sm font-medium" htmlFor="contact_email">Email de contacto</label><input id="contact_email" name="contact_email" type="email" defaultValue={site.contact_email ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" placeholder="por confirmar" /></div>
              <div><label className="block text-sm font-medium" htmlFor="contact_phone">Teléfono</label><input id="contact_phone" name="contact_phone" defaultValue={site.contact_phone ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" placeholder="por confirmar" /></div>
            </div>
            <div><label className="block text-sm font-medium" htmlFor="map_url">Enlace de mapa (opcional)</label><input id="map_url" name="map_url" type="url" defaultValue={site.map_url ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
            <button type="submit" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">Guardar configuración</button>
          </form>
        </div>

        <div className="rounded-xl border border-border bg-surface-alt p-5">
          <h2 className="font-display text-2xl font-semibold text-foreground">Ofrendas y diezmos</h2>
          <p className="mt-2 text-sm text-muted">Datos sensibles operativos. Solo usuarios con permiso <code>donations_settings.manage</code> pueden guardarlos. No se procesan pagos.</p>
          {canDonations === true ? (
            <form action={updateDonationSettingsAction} className="mt-4 space-y-4">
              <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" name="is_enabled" defaultChecked={donations.is_enabled} /> Mostrar sección con datos de transferencia</label>
              <div><label className="block text-sm font-medium" htmlFor="alias">Alias</label><input id="alias" name="alias" defaultValue={donations.alias ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" placeholder="(vacío hasta confirmar)" /></div>
              <div><label className="block text-sm font-medium" htmlFor="holder_name">Titular</label><input id="holder_name" name="holder_name" defaultValue={donations.holder_name ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
              <div><label className="block text-sm font-medium" htmlFor="bank_name">Banco / billetera (opcional)</label><input id="bank_name" name="bank_name" defaultValue={donations.bank_name ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
              <div><label className="block text-sm font-medium" htmlFor="instructions">Instrucciones</label><textarea id="instructions" name="instructions" rows={4} defaultValue={donations.instructions ?? ""} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2" /></div>
              <button type="submit" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">Guardar ofrendas</button>
            </form>
          ) : (
            <div className="mt-4 rounded-md border border-border bg-background p-4 text-sm text-muted">
              No tenés permiso para editar los datos de ofrendas. Podés ver la configuración general del sitio.
              <p className="mt-3">Estado actual: {donations.is_enabled ? "habilitado" : "oculto"} · alias {donations.alias ? "configurado" : "pendiente"}.</p>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
