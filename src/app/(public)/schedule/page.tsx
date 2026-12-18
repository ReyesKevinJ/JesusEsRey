import { CmsSections } from "@/components/public/cms-sections";
import { PlaceholderPage } from "@/components/public/page-shell";
import { dayName, formatTime, generateCmsMetadata, getPublishedEvents, getPublishedPage, getSiteSettings } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

const fallbackTitle = "Reuniones y eventos";
const fallbackDescription = "Horarios de reuniones y próximos eventos de Jesús es Rey en Corrientes.";

export async function generateMetadata() {
  return generateCmsMetadata("schedule", fallbackTitle, fallbackDescription);
}

export default async function SchedulePage() {
  const [events, settings, cms] = await Promise.all([getPublishedEvents(), getSiteSettings(), getPublishedPage("schedule")]);
  const recurring = events.filter((e) => e.event_type === "recurring");
  const special = events.filter((e) => e.event_type === "special");
  const hero = cms?.sections.find((section) => section.key === "hero" || section.key === "intro");

  return (
    <PlaceholderPage
      eyebrow={hero?.title || cms?.page.title || "Agenda"}
      title="Reuniones y eventos"
      description={cms?.page.seo_description || `Encontrá nuestros horarios habituales y los próximos eventos. Horario local (${settings.city}, ${settings.country}).`}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {recurring.length === 0 ? (
          <p className="text-muted">No hay reuniones cargadas por el momento.</p>
        ) : (
          recurring.map((item) => (
            <article key={item.id} className="rounded-xl border border-border bg-surface p-6">
              <p className="text-sm font-semibold uppercase tracking-wider text-brand-red">
                {dayName(item.day_of_week)}{item.starts_at ? ` · ${formatTime(item.starts_at)}` : ""}
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-foreground">{item.title}</h2>
              {item.description ? <p className="mt-3 text-muted">{item.description}</p> : null}
              <p className="mt-4 text-sm text-muted">{item.location}</p>
            </article>
          ))
        )}
      </div>

      <div className="mt-10 rounded-xl border border-border bg-surface-alt p-6">
        <h2 className="font-display text-2xl font-semibold text-foreground">Próximos eventos</h2>
        {special.length === 0 ? (
          <p className="mt-3 text-muted">Los eventos puntuales y especiales se publicarán aquí desde el panel administrativo.</p>
        ) : (
          <div className="mt-4 grid gap-4">
            {special.map((item) => (
              <article key={item.id} className="rounded-lg border border-border bg-surface p-4">
                <p className="text-sm font-semibold uppercase tracking-wider text-brand-red">
                  {item.start_datetime ? new Date(item.start_datetime).toLocaleString("es-AR", { dateStyle: "full", timeStyle: "short" }) : "Fecha a confirmar"}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-foreground">{item.title}</h3>
                {item.description ? <p className="mt-2 text-sm text-muted">{item.description}</p> : null}
                <p className="mt-2 text-sm text-muted">{item.location}</p>
              </article>
            ))}
          </div>
        )}
      </div>
      <CmsSections sections={cms?.sections ?? []} />
    </PlaceholderPage>
  );
}
