import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";
import { getPublishedAnnouncements } from "@/lib/cms/public";

export const metadata = buildPageMetadata(
  "Novedades",
  "Anuncios y novedades de la iglesia Jesús es Rey."
);

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const items = await getPublishedAnnouncements();

  return (
    <PlaceholderPage
      eyebrow="Novedades"
      title="Anuncios y noticias"
      description="Aquí vas a encontrar las últimas novedades de la iglesia."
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
              <p className="mt-4 text-muted whitespace-pre-line">{item.excerpt || item.body}</p>
            </article>
          ))}
        </div>
      )}
    </PlaceholderPage>
  );
}
