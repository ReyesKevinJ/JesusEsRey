import Image from "next/image";
import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";
import { getPublishedGallery } from "@/lib/cms/public";

export const metadata = buildPageMetadata(
  "Galería",
  "Fotos y momentos de la comunidad Jesús es Rey."
);

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const items = await getPublishedGallery();

  return (
    <PlaceholderPage
      eyebrow="Galería"
      title="Momentos que compartimos"
      description="Una selección de fotos y momentos de nuestra comunidad. El contenido de la galería es elegido y administrado por el equipo de la iglesia."
    >
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-muted">
          La galería estará disponible pronto. Las publicaciones de Instagram se mostrarán aquí solo cuando el equipo las seleccione.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-xl border border-border bg-surface">
              {item.media_type === "image" && (item.media_url || item.thumbnail_url) ? (
                <div className="relative aspect-[4/3] bg-surface-alt">
                  <Image src={(item.media_url || item.thumbnail_url) as string} alt={item.title || "Foto de la comunidad"} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                </div>
              ) : item.media_type === "instagram" ? (
                <div className="flex aspect-[4/3] items-center justify-center bg-surface-alt p-6 text-center">
                  <div>
                    <p className="font-medium text-foreground">Publicación de Instagram</p>
                    {item.instagram_url ? (
                      <a className="mt-3 inline-flex text-sm font-semibold text-brand-red underline decoration-border underline-offset-4" href={item.instagram_url} target="_blank" rel="noopener noreferrer">Ver en Instagram</a>
                    ) : <p className="mt-2 text-sm text-muted">Enlace no disponible.</p>}
                  </div>
                </div>
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-surface-alt p-6 text-muted">Contenido multimedia</div>
              )}
              {(item.title || item.description) ? (
                <div className="p-4">
                  {item.title ? <h2 className="font-display text-xl font-semibold text-foreground">{item.title}</h2> : null}
                  {item.description ? <p className="mt-2 text-sm text-muted">{item.description}</p> : null}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </PlaceholderPage>
  );
}
