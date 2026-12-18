import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getSiteSettings } from "@/lib/cms/public";
import { publicNav } from "@/lib/site";

export async function SiteHeader() {
  const settings = await getSiteSettings();

  return (
    <header className="border-b border-border bg-surface/95 backdrop-blur">
      <div className="container-page flex items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/brand/logo-jesus-es-rey.png"
            alt={`Logo de ${settings.church_name}`}
            width={56}
            height={56}
            priority
            className="h-12 w-12 object-contain sm:h-14 sm:w-14"
          />
          <div className="leading-tight">
            <p className="font-display text-lg font-semibold tracking-wide text-brand-red">
              {settings.church_name}
            </p>
            <p className="hidden font-editorial text-sm text-muted sm:block">
              {settings.tagline}
            </p>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-alt sm:inline-flex"
          >
            Acceso
          </Link>
        </div>
      </div>
      <nav aria-label="Principal" className="border-t border-border/70">
        <ul className="container-page flex gap-1 overflow-x-auto py-2 text-sm">
          {publicNav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="inline-flex whitespace-nowrap rounded-md px-3 py-2 text-muted hover:bg-surface-alt hover:text-foreground"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
