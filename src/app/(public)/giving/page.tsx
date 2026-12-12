import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";
import { getDonationSettings } from "@/lib/cms/public";

export const metadata = buildPageMetadata(
  "Ofrendas y diezmos",
  "Información para ofrendar y diezmar en Jesús es Rey."
);

export const dynamic = "force-dynamic";

export default async function GivingPage() {
  const g = await getDonationSettings();
  const hasData = g.is_enabled && g.alias;

  return (
    <PlaceholderPage
      eyebrow="Ofrendas y diezmos"
      title="Tu generosidad hace la diferencia"
      description="Cada ofrenda y diezmo sostiene la obra de la iglesia y ayuda a alcanzar más vidas. Gracias por tu disposición."
    >
      <div className="max-w-2xl rounded-xl border border-border bg-surface p-6">
        {hasData ? (
          <dl className="space-y-3 text-sm">
            <div><dt className="font-semibold text-foreground">Alias</dt><dd className="mt-1 text-muted">{g.alias}</dd></div>
            <div><dt className="font-semibold text-foreground">Titular</dt><dd className="mt-1 text-muted">{g.holder_name || "A confirmar"}</dd></div>
            {g.bank_name ? <div><dt className="font-semibold text-foreground">Banco/billetera</dt><dd className="mt-1 text-muted">{g.bank_name}</dd></div> : null}
            {g.instructions ? <div><dt className="font-semibold text-foreground">Instrucciones</dt><dd className="mt-1 whitespace-pre-line text-muted">{g.instructions}</dd></div> : null}
          </dl>
        ) : (
          <div>
            <p className="font-medium text-foreground">Datos de transferencia pendientes de confirmación.</p>
            <p className="mt-3 text-muted">{g.instructions || "Pronto vas a encontrar acá los datos para ofrendar o diezmar. Si necesitás ayuda, escribinos por nuestros canales de contacto."}</p>
            <p className="mt-4 text-sm text-muted">El alias y los datos de transferencia serán configurados por el equipo autorizado desde el panel (sin datos inventados).</p>
          </div>
        )}
        <p className="mt-6 text-xs text-muted">No se procesan pagos en este sitio ni se solicitan credenciales bancarias.</p>
      </div>
    </PlaceholderPage>
  );
}
