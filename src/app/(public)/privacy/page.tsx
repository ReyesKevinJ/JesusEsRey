import { CmsSections } from "@/components/public/cms-sections";
import { PlaceholderPage } from "@/components/public/page-shell";
import { generateCmsMetadata, getPublishedPage } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

const fallbackTitle = "Privacidad";
const fallbackDescription = "Información sobre el tratamiento de datos personales en el sitio de Jesús es Rey.";

export async function generateMetadata() {
  return generateCmsMetadata("privacy", fallbackTitle, fallbackDescription);
}

export default async function PrivacyPage() {
  const cms = await getPublishedPage("privacy");
  const hero = cms?.sections.find((section) => section.key === "hero" || section.key === "intro");

  if (cms && cms.sections.length > 0) {
    return (
      <PlaceholderPage
        eyebrow={cms.page.title || fallbackTitle}
        title={hero?.title || cms.page.title || "Cuidado de tus datos"}
        description={cms.page.seo_description || fallbackDescription}
      >
        <CmsSections sections={cms.sections} />
      </PlaceholderPage>
    );
  }

  return (
    <PlaceholderPage
      eyebrow={fallbackTitle}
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
