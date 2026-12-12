import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata(
  "Devocional",
  "Devocional de Jesús es Rey."
);

export default async function DevotionalDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // Publicación real se habilita en Fase 5 (solo devocionales publicados).
  if (!slug) notFound();
  return (
    <PlaceholderPage
      eyebrow="Devocional"
      title="Devocional"
      description="El contenido de devocionales publicados se mostrará aquí en la Fase 5, luego de la revisión y aprobación pastoral."
    >
      <p className="text-sm text-muted">Referencia: {slug}</p>
      <p className="mt-4 text-sm text-muted">
        Mientras tanto, podés seguir el canal de WhatsApp de devocionales: {" "}
        <a className="font-medium text-brand-red underline decoration-border underline-offset-4" href={siteConfig.contact.whatsappChannel} target="_blank" rel="noopener noreferrer">
          abrir canal
        </a>.
      </p>
    </PlaceholderPage>
  );
}
