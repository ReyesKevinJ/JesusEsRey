import type { PageSectionRow } from "@/lib/cms/public";

function textFromContent(content: Record<string, unknown>): string {
  for (const key of ["body", "text", "description"]) {
    const value = content[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return "";
}

type CmsItem = { title: string; body: string };

function itemsFromContent(content: Record<string, unknown>): CmsItem[] {
  const raw = content.items;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const item = entry as Record<string, unknown>;
    const title = typeof item.title === "string" ? item.title : "";
    const body = textFromContent(item);
    if (!title && !body) return [];
    return [{ title, body }];
  });
}

export function CmsSections({ sections }: { sections: PageSectionRow[] }) {
  if (sections.length === 0) return null;

  return (
    <div className="mt-10 space-y-8">
      {sections.map((section) => {
        const body = textFromContent(section.content);
        const items = itemsFromContent(section.content);
        if (!section.title && !body && items.length === 0) return null;

        return (
          <section key={section.id} className="rounded-xl border border-border bg-surface p-6">
            {section.title ? <h2 className="font-display text-2xl font-semibold text-foreground">{section.title}</h2> : null}
            {body ? <p className="mt-3 whitespace-pre-line text-muted">{body}</p> : null}
            {items.length > 0 ? (
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {items.map((item, index) => (
                  <article key={`${section.id}-${index}`} className="rounded-lg border border-border bg-background p-4">
                    {item.title ? <h3 className="font-semibold text-foreground">{item.title}</h3> : null}
                    {item.body ? <p className="mt-2 whitespace-pre-line text-sm text-muted">{item.body}</p> : null}
                  </article>
                ))}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
