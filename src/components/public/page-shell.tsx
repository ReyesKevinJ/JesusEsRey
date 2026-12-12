import type { Metadata } from "next";

export function buildPageMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: { title, description, locale: "es_AR", type: "website" },
  };
}

export function PlaceholderPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-pad">
      <div className="container-page">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-red">{eyebrow}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-foreground sm:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">{description}</p>
        {children ? <div className="mt-10">{children}</div> : null}
      </div>
    </div>
  );
}
