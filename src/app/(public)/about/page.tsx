import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";

export const metadata = buildPageMetadata(
  "Quiénes somos",
  "Conocé la historia y el corazón de Jesús es Rey, una iglesia cristiana en Corrientes."
);

export default function AboutPage() {
  return (
    <PlaceholderPage
      eyebrow="Quiénes somos"
      title="Una comunidad con Jesús en el centro"
      description="Jesús es Rey es una iglesia cristiana en Corrientes, Argentina. Esta sección será administrada desde el panel para compartir nuestra historia, identidad y el corazón de la casa."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold text-foreground">Nuestra historia</h2>
          <p className="mt-3 text-muted">El contenido de esta sección se podrá editar desde el panel administrativo (Fase 3).</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold text-foreground">Nuestra casa</h2>
          <p className="mt-3 text-muted">Murcia 528, Corrientes, Argentina. Un lugar abierto para adorar a Dios y crecer en comunidad.</p>
        </div>
      </div>
    </PlaceholderPage>
  );
}