import Link from "next/link";
import { CmsSections } from "@/components/public/cms-sections";
import { PlaceholderPage } from "@/components/public/page-shell";
import { PushOptIn } from "@/components/public/push-opt-in";
import { getPublishedDevotionals } from "@/lib/cms/devotionals";
import { generateCmsMetadata, getPublishedPage, getSiteSettings } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

const fallbackTitle = "Devocionales";
const fallbackDescription = "Devocionales y reflexiones para fortalecer tu fe.";

export async function generateMetadata() {
  return generateCmsMetadata("devotionals", fallbackTitle, fallbackDescription);
}

export default async function DevotionalsPage() {
  const [devotionals, cms, settings] = await Promise.all([getPublishedDevotionals(), getPublishedPage("devotionals"), getSiteSettings()]);
  const hero = cms?.sections.find((section) => section.key === "hero" || section.key === "intro");

  return (
    <PlaceholderPage
      eyebrow={hero?.title || cms?.page.title || fallbackTitle}
      title="Palabra para tu día"
      description={cms?.page.seo_description || "Reflexiones bíblicas para acompañar tu caminar con Dios. Los devocionales son preparados por el equipo y publicados tras revisión pastoral."}
    >
      <div className="mb-8 max-w-xl">
        <PushOptIn />
      </div>
      {devotionals.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-6">
          <p className="text-muted">Todavía no hay devocionales publicados.</p>
          <p className="mt-4 text-sm text-muted">
            También podés seguir nuestro canal de WhatsApp: {" "}
            <a className="font-medium text-brand-red underline decoration-border underline-offset-4" href={settings.whatsapp_channel_url || "#"} target="_blank" rel="noopener noreferrer">
              canal de devocionales
            </a>.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {devotionals.map((d) => (
            <article key={d.id} className="rounded-xl border border-border bg-surface p-6">
              {d.bible_reference ? <p className="text-sm font-semibold uppercase tracking-wider text-brand-red">{d.bible_reference}</p> : null}
              <h2 className="mt-2 font-display text-2xl font-semibold text-foreground">{d.title}</h2>
              {d.published_at ? <p className="mt-1 text-xs text-muted">{new Date(d.published_at).toLocaleDateString("es-AR", { dateStyle: "long" })}</p> : null}
              <p className="mt-4 text-muted">{d.body.slice(0, 220)}{d.body.length > 220 ? "…" : ""}</p>
              <Link className="mt-5 inline-flex text-sm font-semibold text-brand-red underline decoration-border underline-offset-4" href={`/devotionals/${d.slug}`}>Leer devocional</Link>
            </article>
          ))}
        </div>
      )}
      <CmsSections sections={cms?.sections ?? []} />
    </PlaceholderPage>
  );
}
