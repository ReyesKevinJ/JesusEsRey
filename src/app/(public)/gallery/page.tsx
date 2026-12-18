import Image from "next/image";
import { CmsSections } from "@/components/public/cms-sections";
import { PlaceholderPage } from "@/components/public/page-shell";
import { siteConfig } from "@/lib/site";
import { generateCmsMetadata, getPublishedGallery, getPublishedPage } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

const fallbackTitle = "Galería";
const fallbackDescription = "Fotos y momentos de la comunidad Jesús es Rey.";

export async function generateMetadata() {
  return generateCmsMetadata("gallery", fallbackTitle, fallbackDescription);
}

function instagramEmbedUrl(url: string) {
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    const kind = parts[0];
    const code = parts[1];
    if ((kind === "p" || kind === "reel") && code) {
      return `https://www.instagram.com/${kind}/${code}/embed/captioned/`;
    }
  } catch {
    return null;
  }
  return null;
}

export default async function GalleryPage() {
  const [items, cms] = await Promise.all([getPublishedGallery(), getPublishedPage("gallery")]);
  const hero = cms?.sections.find((section) => section.key === "hero" || section.key === "intro");

  return (
    <PlaceholderPage
      eyebrow={hero?.title || cms?.page.title || fallbackTitle}
      title="Momentos que compartimos"
      description={cms?.page.seo_description || "Una selección de fotos y momentos de nuestra comunidad. Las publicaciones de Instagram se muestran aquí solo cuando el equipo las selecciona."}
    >
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-muted">
          <p>La galería estará disponible pronto.</p>
          <p className="mt-3 text-sm">
            Mientras tanto podés ver nuestro perfil: {" "}
            <a className="font-medium text-brand-red underline decoration-border underline-offset-4" href={siteConfig.contact.instagram} target="_blank" rel="noopener noreferrer">Instagram de Jesús es Rey</a>.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const embed = item.media_type === "instagram" && item.instagram_url ? instagramEmbedUrl(item.instagram_url) : null;
            return (
              <article key={item.id} className="overflow-hidden rounded-xl border border-border bg-surface">
                {item.media_type === "image" && (item.media_url || item.thumbnail_url) ? (
                  <div className="relative aspect-[4/3] bg-surface-alt">
                    <Image src={(item.media_url || item.thumbnail_url) as string} alt={item.title || "Foto de la comunidad"} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                  </div>
                ) : embed ? (
                  <div className="bg-surface-alt">
                    <iframe
                      src={embed}
                      title={item.title || "Publicación de Instagram"}
                      className="h-[420px] w-full"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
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
            );
          })}
        </div>
      )}
      <CmsSections sections={cms?.sections ?? []} />
    </PlaceholderPage>
  );
}
