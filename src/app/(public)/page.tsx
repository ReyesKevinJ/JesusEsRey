import Image from "next/image";
import Link from "next/link";
import { CmsSections } from "@/components/public/cms-sections";
import { siteConfig } from "@/lib/site";
import { dayName, formatTime, generateCmsMetadata, getPublishedEvents, getPublishedPage, getSiteSettings } from "@/lib/cms/public";


export const dynamic = "force-dynamic";

export function generateMetadata() {
  return generateCmsMetadata(
    "home",
    "Jesús es Rey",
    "Iglesia cristiana en Corrientes, Argentina. Un lugar para conocer a Jesús y caminar juntos."
  );
}

function SectionHeading({

  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-red">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-semibold text-foreground sm:text-4xl">{title}</h2>
      {text ? <p className="mt-4 text-base text-muted">{text}</p> : null}
    </div>
  );
}

export default async function HomePage() {
  const [events, settings, cms] = await Promise.all([getPublishedEvents(), getSiteSettings(), getPublishedPage("home")]);

  const recurring = events.filter((e) => e.event_type === "recurring").slice(0, 2);
  const schedule = recurring.length > 0 ? recurring : siteConfig.schedule.map((s) => ({
    id: s.id, title: s.name, description: s.description, day_of_week: s.day === "Sábados" ? 6 : 0, starts_at: "19:00", location: siteConfig.location.full,
  }));

  return (
    <>
      <section className="border-b border-border bg-surface-alt">
        <div className="container-page grid gap-10 section-pad lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-red">
              Iglesia en {settings.city}
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl lg:text-6xl">
              Un lugar para conocer a Jesús y caminar juntos.
            </h1>
            <p className="mt-6 max-w-xl font-editorial text-lg text-muted sm:text-xl">
              Somos {settings.church_name}, una comunidad cristiana en {settings.city}. Queremos recibirte
              con los brazos abiertos y compartir la esperanza que encontramos en Cristo.
            </p>
            <p className="mt-4 font-display text-2xl text-brand-red">{settings.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/schedule" className="inline-flex items-center rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">
                Ver reuniones
              </Link>
              <Link href="/prayer-request" className="inline-flex items-center rounded-md border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground hover:bg-background">
                Pedir oración
              </Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-sm">
            <Image src="/brand/logo-jesus-es-rey.png" alt={`Logo de ${settings.church_name}`} width={420} height={420} priority className="mx-auto h-auto w-full max-w-[320px]" />
            <p className="mt-6 text-center font-editorial text-lg text-muted">“{settings.tagline}”</p>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <SectionHeading eyebrow="Nuestras reuniones" title="Te esperamos esta semana" text="Tenemos espacios para compartir, adorar y aprender de la Palabra. Todos son bienvenidos." />
          <div className="grid gap-4 sm:grid-cols-2">
            {schedule.map((item) => (
              <article key={item.id} className="rounded-xl border border-border bg-surface p-6">
                <p className="text-sm font-semibold uppercase tracking-wider text-brand-red">{dayName(item.day_of_week as number | null)}</p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-3xl font-semibold text-foreground">{formatTime(item.starts_at as string | null)}</p>
                {item.description ? <p className="mt-3 text-sm text-muted">{item.description}</p> : null}
                <p className="mt-4 text-sm text-muted">{item.location}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface-alt section-pad">
        <div className="container-page">
          <SectionHeading eyebrow="Bienvenido" title="Una iglesia cerca tuyo" text="Creemos en una fe viva, cercana y centrada en Jesús. No importa de dónde vengas: hay un lugar para vos." />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { title: "Conocer a Jesús", text: "Queremos que cada persona pueda experimentar el amor y la gracia de Cristo.", href: "/beliefs", cta: "Nuestra fe" },
              { title: "Comunidad", text: "Caminamos juntos, nos cuidamos y celebramos lo que Dios hace en nuestras vidas.", href: "/about", cta: "Quiénes somos" },
              { title: "Acompañarte", text: "Si necesitás oración o querés dar un primer paso, estamos para escucharte.", href: "/prayer-request", cta: "Pedir oración" },
            ].map((card) => (
              <article key={card.title} className="rounded-xl border border-border bg-surface p-6">
                <h3 className="font-display text-2xl font-semibold text-foreground">{card.title}</h3>
                <p className="mt-3 text-sm text-muted">{card.text}</p>
                <Link className="mt-5 inline-flex text-sm font-semibold text-brand-red underline decoration-border underline-offset-4" href={card.href}>{card.cta}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page grid gap-8 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-surface p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-red">Devocionales</p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-foreground">Palabra para tu día</h2>
            <p className="mt-3 text-sm text-muted">Pronto vas a encontrar aquí devocionales y reflexiones para fortalecer tu fe.</p>
            <Link className="mt-5 inline-flex text-sm font-semibold text-brand-red underline decoration-border underline-offset-4" href="/devotionals">Ver devocionales</Link>
          </div>
          <div className="rounded-xl border border-border bg-surface p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-red">Novedades</p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-foreground">Lo que está pasando</h2>
            <p className="mt-3 text-sm text-muted">Anuncios, actividades y noticias de la iglesia, en un solo lugar.</p>
            <Link className="mt-5 inline-flex text-sm font-semibold text-brand-red underline decoration-border underline-offset-4" href="/news">Ver novedades</Link>
          </div>
          <div className="rounded-xl border border-border bg-surface p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-red">Galería</p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-foreground">Momentos que compartimos</h2>
            <p className="mt-3 text-sm text-muted">Fotos y momentos de nuestra comunidad. La galería será administrada por el equipo.</p>
            <Link className="mt-5 inline-flex text-sm font-semibold text-brand-red underline decoration-border underline-offset-4" href="/gallery">Ver galería</Link>
          </div>
        </div>
      </section>

      {cms && cms.sections.length > 0 ? (
        <section className="section-pad">
          <div className="container-page">
            <CmsSections sections={cms.sections} />
          </div>
        </section>
      ) : null}

      <section className="border-t border-border bg-brand-red text-brand-parchment">

        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-semibold">¿Primera vez por acá?</h2>
            <p className="mt-2 max-w-xl text-brand-parchment/90">Nos encantaría conocerte. Podés acercarte a una reunión o dejarnos un mensaje.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/connect" className="inline-flex rounded-md bg-brand-parchment px-5 py-3 text-sm font-semibold text-brand-brown hover:bg-white">Quiero conocer la iglesia</Link>
            <Link href="/contact" className="inline-flex rounded-md border border-brand-parchment/50 px-5 py-3 text-sm font-semibold text-brand-parchment hover:bg-brand-red-dark">Contacto</Link>
          </div>
        </div>
      </section>
    </>
  );
}
