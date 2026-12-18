import { CmsSections } from "@/components/public/cms-sections";
import { PlaceholderPage } from "@/components/public/page-shell";
import { generateCmsMetadata, getPublishedPage, getSiteSettings } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

const fallbackTitle = "Contacto";
const fallbackDescription = "Dirección y canales de contacto de Jesús es Rey en Corrientes.";

export async function generateMetadata() {
  return generateCmsMetadata("contact", fallbackTitle, fallbackDescription);
}

export default async function ContactPage() {
  const [s, cms] = await Promise.all([getSiteSettings(), getPublishedPage("contact")]);
  const hero = cms?.sections.find((section) => section.key === "hero" || section.key === "intro");

  return (
    <PlaceholderPage
      eyebrow={hero?.title || cms?.page.title || fallbackTitle}
      title="Estamos cerca"
      description={cms?.page.seo_description || "Queremos escucharte. Podés visitarnos en nuestras reuniones o escribirnos por nuestros canales."}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold text-foreground">Dirección</h2>
          <p className="mt-3 text-muted">{s.address}</p>
          {s.map_url ? (
            <a className="mt-4 inline-flex text-sm font-semibold text-brand-red underline decoration-border underline-offset-4" href={s.map_url} target="_blank" rel="noopener noreferrer">Ver en el mapa</a>
          ) : (
            <p className="mt-4 text-sm text-muted">El enlace al mapa se agregará cuando se confirme la ubicación exacta en mapas.</p>
          )}
        </div>
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold text-foreground">Canales</h2>
          <ul className="mt-3 space-y-3 text-muted">
            <li>
              <span className="font-medium text-foreground">Instagram: </span>
              {s.instagram_url ? (
                <a className="underline decoration-border underline-offset-4 hover:text-foreground" href={s.instagram_url} target="_blank" rel="noopener noreferrer">Instagram</a>
              ) : "por confirmar"}
            </li>
            <li>
              <span className="font-medium text-foreground">Canal de WhatsApp: </span>
              {s.whatsapp_channel_url ? (
                <a className="underline decoration-border underline-offset-4 hover:text-foreground" href={s.whatsapp_channel_url} target="_blank" rel="noopener noreferrer">Devocionales</a>
              ) : "por confirmar"}
            </li>
            <li><span className="font-medium text-foreground">Teléfono:</span> {s.contact_phone || "por confirmar"}</li>
            <li><span className="font-medium text-foreground">Correo:</span> {s.contact_email || "por confirmar"}</li>
          </ul>
        </div>
      </div>
      <CmsSections sections={cms?.sections ?? []} />
    </PlaceholderPage>
  );
}
