import Link from "next/link";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface-alt">
      <div className="container-page grid gap-8 section-pad md:grid-cols-3">
        <div>
          <p className="font-display text-xl font-semibold text-brand-red">{siteConfig.name}</p>
          <p className="mt-2 font-editorial text-muted">{siteConfig.tagline}</p>
          <p className="mt-4 text-sm text-muted">{siteConfig.location.full}</p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-foreground">Reuniones</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {siteConfig.schedule.map((item) => (
              <li key={item.id}>
                <span className="font-medium text-foreground">{item.name}:</span> {item.day} {item.time}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-foreground">Contacto</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <a className="underline decoration-border underline-offset-4 hover:text-foreground" href={siteConfig.contact.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <a className="underline decoration-border underline-offset-4 hover:text-foreground" href={siteConfig.contact.whatsappChannel} target="_blank" rel="noopener noreferrer">
                Canal de WhatsApp
              </a>
            </li>
            <li><span className="text-muted">Teléfono / correo: por confirmar</span></li>
            <li><Link className="underline decoration-border underline-offset-4 hover:text-foreground" href="/privacy">Privacidad</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted">
        <p>© {new Date().getFullYear()} {siteConfig.name}. Murcia 528, Corrientes, Argentina.</p>
      </div>
    </footer>
  );
}
