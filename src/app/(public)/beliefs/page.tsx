import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";

export const metadata = buildPageMetadata(
  "Nuestra fe",
  "Misión, visión, valores e historia de la iglesia Jesús es Rey."
);

const values = [
  { title: "Misión", text: "Contenido editable desde el panel." },
  { title: "Visión", text: "Contenido editable desde el panel." },
  { title: "Valores", text: "Contenido editable desde el panel." },
];

export default function BeliefsPage() {
  return (
    <PlaceholderPage
      eyebrow="Nuestra fe"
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