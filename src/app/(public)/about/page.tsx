import { CmsSections } from "@/components/public/cms-sections";
import { PlaceholderPage } from "@/components/public/page-shell";
import { generateCmsMetadata, getPublishedPage } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

const fallbackTitle = "Quiénes somos";
const fallbackDescription = "Conocé la historia y el corazón de Jesús es Rey, una iglesia cristiana en Corrientes.";

export async function generateMetadata() {
  return generateCmsMetadata("about", fallbackTitle, fallbackDescription);
}

export default async function AboutPage() {
  const cms = await getPublishedPage("about");
  const hero = cms?.sections.find((section) => section.key === "hero" || section.key === "intro");

  if (cms && cms.sections.length > 0) {
    return (
      <PlaceholderPage
        eyebrow={cms.page.title || fallbackTitle}
        title={hero?.title || cms.page.title || "Una comunidad con Jesús en el centro"}
        description={cms.page.seo_description || fallbackDescription}
      >
        <CmsSections sections={cms.sections} />
      </PlaceholderPage>
    );
  }

  return (
    <PlaceholderPage
      eyebrow={fallbackTitle}
      title="Una comunidad con Jesús en el centro"
      description="Jesús es Rey es una iglesia cristiana en Corrientes, Argentina. Esta sección será administrada desde el panel para compartir nuestra historia, identidad y el corazón de la casa."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold text-foreground">Nuestra historia</h2>
          <p className="mt-3 text-muted">El contenido de esta sección se podrá editar desde el panel administrativo.</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold text-foreground">Nuestra casa</h2>
          <p className="mt-3 text-muted">Murcia 528, Corrientes, Argentina. Un lugar abierto para adorar a Dios y crecer en comunidad.</p>
        </div>
      </div>
    </PlaceholderPage>
  );
}
