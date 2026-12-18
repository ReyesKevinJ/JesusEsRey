import Link from "next/link";
import { getSiteSettings } from "@/lib/cms/public";
import { adminNav } from "@/lib/site";

export async function AdminShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">{settings.church_name}</p>
            <p className="font-display text-xl font-semibold text-foreground">Panel administrativo</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" className="text-muted underline decoration-border underline-offset-4 hover:text-foreground">Ver sitio</Link>
            <form action="/auth/signout" method="post">
              <button type="submit" className="rounded-md border border-border px-3 py-2 text-muted hover:bg-surface-alt hover:text-foreground">
                Salir
              </button>
            </form>
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[240px_1fr]">
        <aside className="rounded-xl border border-border bg-surface p-4">
          <nav aria-label="Panel">
            <ul className="space-y-1">
              {adminNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="block rounded-md px-3 py-2 text-sm text-muted hover:bg-surface-alt hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-6 px-3 text-xs text-muted">El acceso por rol/permiso se aplica en servidor y RLS (Fase 2+).</p>
        </aside>
        <section className="rounded-xl border border-border bg-surface p-6">
          <h1 className="font-display text-3xl font-semibold text-foreground">{title}</h1>
          <p className="mt-2 max-w-3xl text-muted">{description}</p>
          <div className="mt-8">{children}</div>
        </section>
      </div>
    </div>
  );
}
