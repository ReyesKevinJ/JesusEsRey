import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";
import { siteConfig } from "@/lib/site";

export const metadata = buildPageMetadata(
  "Devocionales",
  "Devocionales y reflexiones para fortalecer tu fe."
);

export default function DevotionalsPage() {
  return (
    <PlaceholderPage
      eyebrow="Devocionales"
      title="Palabra para tu día"
      description="Reflexiones bíblicas para acompañar tu caminar con Dios. Los devocionales son preparados por el equipo y publicados tras revisión pastoral."
    >
      <div className="rounded-xl border border-border bg-surface p-6">
        <p className="text-muted">Todavía no hay devocionales publicados.</p>
        <p className="mt-4 text-sm text-muted">
          También podés seguir nuestro canal de WhatsApp: {" "}
          <a className="font-medium text-brand-red underline decoration-border underline-offset-4" href={siteConfig.contact.whatsappChannel} target="_blank" rel="noopener noreferrer">
            canal de devocionales
          </a>.
        </p>
      </div>
    </PlaceholderPage>
  );
}