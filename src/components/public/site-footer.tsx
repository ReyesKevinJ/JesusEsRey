import Link from "next/link";
import { getSiteSettings } from "@/lib/cms/public";
import { siteConfig } from "@/lib/site";

export async function SiteFooter() {
  const settings = await getSiteSettings();
  const contacts = [
    settings.contact_phone ? `Teléfono: ${settings.contact_phone}` : "Teléfono: por confirmar",
    settings.contact_email ? `Correo: ${settings.contact_email}` : "Correo: por confirmar",
  ];

  return (
    <footer className="border-t border-border bg-surface-alt">
      <div className="container-page grid gap-8 section-pad md:grid-cols-3">
        <div>
          <p className="font-display text-xl font-semibold text-brand-red">{settings.church_name}</p>
          <p className="mt-2 font-editorial text-muted">{settings.tagline}</p>
          <p className="mt-4 text-sm text-muted">{settings.address}</p>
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
            {settings.instagram_url ? (
              <li>
                <a className="underline decoration-border underline-offset-4 hover:text-foreground" href={settings.instagram_url} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
            ) : null}
            {settings.whatsapp_channel_url ? (
              <li>
                <a className="underline decoration-border underline-offset-4 hover:text-foreground" href={settings.whatsapp_channel_url} target="_blank" rel="noopener noreferrer">
                  Canal de WhatsApp
                </a>
              </li>
            ) : null}
            {contacts.map((contact) => <li key={contact}><span>{contact}</span></li>)}
            <li><Link className="underline decoration-border underline-offset-4 hover:text-foreground" href="/privacy">Privacidad</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted">
        <p>© {new Date().getFullYear()} {settings.church_name}. {settings.address}.</p>
      </div>
    </footer>
  );
}
