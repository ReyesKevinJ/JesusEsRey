import { CmsSections } from "@/components/public/cms-sections";
import { PlaceholderPage } from "@/components/public/page-shell";
import { generateCmsMetadata, getPublishedPage } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

const fallbackTitle = "Nuestra fe";
const fallbackDescription = "Misión, visión, valores e historia de la iglesia Jesús es Rey.";

export async function generateMetadata() {
  return generateCmsMetadata("beliefs", fallbackTitle, fallbackDescription);
}

export default async function BeliefsPage() {
  const cms = await getPublishedPage("beliefs");
  const hero = cms?.sections.find((section) => section.key === "hero" || section.key === "intro");

  if (cms && cms.sections.length > 0) {
    return (
      <PlaceholderPage
        eyebrow={cms.page.title || fallbackTitle}
        title={hero?.title || cms.page.title || "Misión, visión y valores"}
        description={cms.page.seo_description || fallbackDescription}
      >
        <CmsSections sections={cms.sections} />
      </PlaceholderPage>
    );
  }

  const values = [
    { title: "Misión", text: "Contenido editable desde el panel." },
    { title: "Visión", text: "Contenido editable desde el panel." },
    { title: "Valores", text: "Contenido editable desde el panel." },
  ];

  return (
    <PlaceholderPage
      eyebrow={fallbackTitle}
      title="Misión, visión y valores"
      description="Creemos en Jesús y en el poder de su Palabra. Aquí compartiremos la misión, visión, valores e historia de la iglesia."
    >
      <div className="grid gap-6 md:grid-cols-3">
        {values.map((item) => (
          <article key={item.title} className="rounded-xl border border-border bg-surface p-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">{item.title}</h2>
            <p className="mt-3 text-muted">{item.text}</p>
          </article>
        ))}
      </div>
    </PlaceholderPage>
  );
}
