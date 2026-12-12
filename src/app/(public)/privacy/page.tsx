import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";

export const metadata = buildPageMetadata(
  "Privacidad",
  "Información sobre el tratamiento de datos personales en el sitio de Jesús es Rey."
);

export default function PrivacyPage() {
  return (
    <PlaceholderPage
      eyebrow="Privacidad"
      title="Cuidado de tus datos"
      description="Valoramos tu confianza. Esta página describe de forma general cómo se tratan los datos enviados por este sitio. El texto definitivo será revisado antes de producción."
    >
      <div className="prose-like max-w-3xl space-y-4 rounded-xl border border-border bg-surface p-6 text-muted">
        <p>Los datos que envíes a través de formularios (contacto, pedidos de oración o registro) se usan únicamente para los fines indicados en cada formulario.</p>
        <p>Los pedidos de oración son tratados como información sensible y solo son accesibles por el Pastor y personas expresamente autorizadas.</p>
        <p>No compartimos tus datos con terceros con fines comerciales. Los servicios técnicos (alojamiento, correo o mensajería) se usarán solo cuando sean necesarios y con las configuraciones adecuadas.</p>
        <p>Podés solicitar la corrección o eliminación de tus datos a través de los canales oficiales de la iglesia.</p>
      </div>
    </PlaceholderPage>
  );
}