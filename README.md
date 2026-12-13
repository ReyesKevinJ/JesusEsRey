# Jesús es Rey — Plataforma web

Plataforma web para la iglesia **Jesús es Rey** (Murcia 528, Corrientes, Argentina). Incluye un sitio público institucional y un panel administrativo privado para gestionar contenido y operaciones internas con seguridad por roles (RBAC) y Row Level Security (RLS) en Supabase.

> Proyecto en desarrollo activo por fases. No se inventan datos faltantes (teléfono/correo/pastor/alias bancario): quedan pendientes de confirmación.

## Qué incluye

### Sitio público
- Inicio, Quiénes somos, Nuestra fe (misión/visión/valores), Agenda (reuniones/eventos), Novedades, Devocionales, Galería, Pedido de oración, Quiero conocer la iglesia, Ofrendas y diezmos, Contacto y Privacidad.
- Horarios precargados: **Sábados 19:00 (jóvenes)** y **Domingos 19:00 (reunión general)**.
- Agenda, anuncios, galería, ofrendas y contacto leen datos desde Supabase (con fallback seguro).
- Formulario de **pedido de oración** (privado) y **quiero conocer la iglesia** (registro básico) con validación server-side, honeypot anti-spam y rate-limit básico.
- Modo claro/oscuro/sistema, mobile-first, identidad visual basada en el logo oficial.

### Panel administrativo (privado)
- Acceso por login (Supabase Auth) y middleware que protege `/admin`.
- Módulos activos: Resumen, Agenda, Anuncios, Galería, Personas, Peticiones de oración (privadas), Configuración (sitio + ofrendas).
- Permisos granulares (RBAC) verificados en servidor y en base de datos (RLS). Auditoría de acciones sensibles.

### Seguridad y privacidad
- **Peticiones de oración**: datos sensibles. Se guardan vía RPC server-side; **sin lectura pública**; solo usuarios con permiso `prayer_requests.read` pueden verlas en el panel. RLS + force RLS activo.
- Roles iniciales: `pastor`, `admin`, `leader`, `collaborator`. Admin no tiene `prayer_requests.read` ni `roles.manage`; el Pastor gestiona roles. Guardas contra autoasignación de Pastor y contra dejar el sistema sin Pastor activo.
- Service role key **solo en servidor** (`src/lib/supabase/admin.ts`), nunca en cliente. Secretos en `.env.local` (ignorado por git).
- No se exponen datos personales en logs/notificaciones.

## Stack
- **Next.js 15 (App Router) + TypeScript**
- **Tailwind CSS v4** (tokens de marca en `src/app/globals.css`)
- **Supabase**: Postgres, Auth, Storage, RLS (migraciones en `supabase/migrations/`)
- **Zod** para validación
- Planeado: Resend (email), Twilio WhatsApp Business (sin SMS), Web Push, pg_cron. Ver `SPEC.md`.

## Estructura del proyecto
```text
src/
  app/
    (public)/           # sitio público (home, about, beliefs, schedule, news, devotionals, gallery, prayer-request, connect, giving, contact, privacy)
    (auth)/login/       # acceso
    admin/              # panel (events, news, gallery, people, prayer-requests, settings, ...)
    auth/               # callback/signout
  components/           # ui, public, admin, forms
  lib/
    actions/            # server actions (formularios públicos, personas)
    audit/              # registro de auditoría
    auth/               # sesión y guards RBAC
    cms/                # lecturas públicas y acciones CMS
    supabase/           # clients (browser/server/admin/middleware) y env
    validators/         # esquemas Zod
    site.ts             # config/datos públicos por defecto
supabase/
  migrations/           # 0001-0007 SQL versionado (schema, RLS/RBAC, seed, RPC, storage)
  tests/                # smoke tests RLS
assets/                 # logo oficial y referencia visual (fuente)
public/brand/           # logo para uso web
```

## Requisitos
- Node.js 20+ y npm.
- Proyecto Supabase (para auth/DB).

## Configuración local
1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Crear `.env.local` (no commitear) a partir de `.env.example`:
   ```env
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...        # o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
   SUPABASE_SERVICE_ROLE_KEY=...             # SOLO servidor, nunca NEXT_PUBLIC_
   ```
3. Aplicar migraciones en orden en Supabase SQL Editor: `supabase/migrations/0001` → `0007` (incluye seed público).
4. Crear el usuario Pastor en Supabase Auth y asignarle el rol `pastor` en `user_roles`.
5. Levantar el proyecto:
   ```bash
   npm run dev
   ```
   Abrir http://localhost:3000 (sitio) y http://localhost:3000/login (panel).

## Scripts
- `npm run dev` — desarrollo
- `npm run build` — build de producción
- `npm run start` — servir build
- `npm run lint` — ESLint
- `npm test` — pruebas unitarias (Vitest)

## Notificaciones (Fase 6)
- Panel: `/admin/notifications` (permiso `notifications.manage`). Las campañas se crean como borrador y **no se envían solas**.
- Publicar un devocional prepara (no envía) una campaña push para `/devotionals/<slug>`.
- Web Push: opt-in público en `/devotionals` (service worker `public/sw.js` + `POST /api/push/subscribe`). Requiere `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.
- Email: Resend (`RESEND_API_KEY`, `EMAIL_FROM`). WhatsApp: Twilio con **plantillas aprobadas** (`TWILIO_*` + `ContentSid`).
- Entrega idempotente con `notification_deliveries.idempotency_key`. Disparo manual desde el panel o por cron:
  ```bash
  curl -X POST "$NEXT_PUBLIC_SITE_URL/api/cron/dispatch-notifications" \
    -H "Authorization: Bearer $CRON_SECRET"
  ```
- Sin credenciales, los canales quedan como `skipped` (no se envía nada real).

## Base de datos y migraciones
- `0001` esquema base (personas, ministerios, eventos, anuncios, galería, devocionales, notificaciones, auditoría, etc.)
- `0002` devocionales/notificaciones/auditoría
- `0003` Auth+RBAC+RLS (funciones `has_role/has_permission`, políticas deny-by-default)
- `0004` seed público (roles, permisos, categorías, settings, horarios base)
- `0005` RPC `submit_prayer_request` (inserción pública validada, sin policy insert directa)
- `0006` endurecimiento anti-escalada de privilegios
- `0007` buckets/policies de Storage

Pruebas RLS (entorno dev): `supabase/tests/rls_smoke.sql` y `supabase/tests/rls_smoke_node.mjs`.

## Estado por fases
- [x] Fase 1 — Fundaciones (layout, tokens, tema, rutas base)
- [x] Fase 2 — Supabase/Auth/RBAC/RLS/migraciones
- [x] Fase 3 — Sitio + CMS base (agenda, anuncios, galería, ofrendas, contacto, settings)
- [x] Fase 4 — Personas y pedidos de oración privados (formularios reales, validación, anti-spam)
- [x] Fase 5 — Devocionales (borrador → revisión pastoral → publicación/aprobación)
- [x] Fase 6 — Notificaciones (Web Push, Resend, Twilio WhatsApp) + cron/idempotencia
- [ ] Fase 7 — Calidad, pruebas, hardening y despliegue (SEO/tests/docs listos; despliegue productivo pendiente)

Ver [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) para despliegue, backups y restauración.

## Pendientes antes de producción
- Confirmar teléfono/correo institucional y datos públicos del pastor.
- Confirmar alias/titular/banco para ofrendas (hoy oculto a propósito).
- Confirmar enlace de mapa exacto.
- Configurar Resend (dominio verificado), Twilio WhatsApp Business + plantillas, VAPID push, hosting.
- Revisar textos de privacidad/consentimientos y política de retención.

## Documentación
- `SPEC.md` — especificación funcional/técnica
- `PROMPT.md` — prompt maestro
- `SKILL.md` — guía de desarrollo/seguridad
