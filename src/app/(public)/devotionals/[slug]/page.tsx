import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";
import { getPublishedDevotionalBySlug } from "@/lib/cms/devotionals";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await getPublishedDevotionalBySlug(slug);
  if (!d) return buildPageMetadata("Devocional", "Devocional de Jesús es Rey.");
  return buildPageMetadata(d.title, d.bible_reference || d.body.slice(0, 140));
}

export default async function DevotionalDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await getPublishedDevotionalBySlug(slug);
  if (!d) notFound();

  return (
    <PlaceholderPage
      eyebrow={d.bible_reference || "Devocional"}
      title={d.title}
      description={d.published_at ? new Date(d.published_at).toLocaleDateString("es-AR", { dateStyle: "long" }) : "Devocional"}
    >
      <article className="max-w-3xl rounded-xl border border-border bg-surface p-6 sm:p-8">
        <div className="whitespace-pre-line text-foreground leading-8">{d.body}</div>
        {d.prayer ? (
          <div className="mt-8 rounded-lg bg-surface-alt p-5">
            <h2 className="font-display text-xl font-semibold text-foreground">Oración</h2>
            <p className="mt-3 whitespace-pre-line text-muted">{d.prayer}</p>
          </div>
        ) : null}
        {d.author_name ? <p className="mt-6 text-sm text-muted">— {d.author_name}</p> : null}
      </article>
    </PlaceholderPage>
  );
}
