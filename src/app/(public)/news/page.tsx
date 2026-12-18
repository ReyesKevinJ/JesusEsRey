import { CmsSections } from "@/components/public/cms-sections";
import { PlaceholderPage } from "@/components/public/page-shell";
import { generateCmsMetadata, getPublishedAnnouncements, getPublishedPage } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

const fallbackTitle = "Novedades";
const fallbackDescription = "Anuncios y novedades de la iglesia Jesús es Rey.";

export async function generateMetadata() {
  return generateCmsMetadata("news", fallbackTitle, fallbackDescription);
}

export default async function NewsPage() {
  const [items, cms] = await Promise.all([getPublishedAnnouncements(), getPublishedPage("news")]);
  const hero = cms?.sections.find((section) => section.key === "hero" || section.key === "intro");

  return (
    <PlaceholderPage
      eyebrow={hero?.title || cms?.page.title || fallbackTitle}
      title="Anuncios y noticias"
      description={cms?.page.seo_description || "Aquí vas a encontrar las últimas novedades de la iglesia."}
    >
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-muted">
          No hay anuncios publicados por el momento.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {items.map((item) => (
            <article key={item.id} className="rounded-xl border border-border bg-surface p-6">
              {item.is_urgent ? <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">Anuncio importante</p> : null}
              <h2 className="mt-2 font-display text-2xl font-semibold text-foreground">{item.title}</h2>
              {item.published_at ? (
                <p className="mt-1 text-xs text-muted">{new Date(item.published_at).toLocaleDateString("es-AR", { dateStyle: "long" })}</p>
              ) : null}
              <p className="mt-4 whitespace-pre-line text-muted">{item.excerpt || item.body}</p>
            </article>
          ))}
        </div>
      )}
      <CmsSections sections={cms?.sections ?? []} />
    </PlaceholderPage>
  );
}
