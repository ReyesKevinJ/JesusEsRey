# Despliegue, backups y restauración

Documento operativo para publicar «Jesús es Rey» y resguardar sus datos.
No ejecutar pasos de producción sin autorización explícita.

## 1. Requisitos

- Node.js 20+ y npm.
- Proyecto Supabase (Postgres + Auth + Storage).
- Dominio con HTTPS (las notificaciones push y las cookies seguras lo requieren).
- Credenciales (solo servidor): service role de Supabase, Resend, Twilio WhatsApp, claves VAPID.

## 2. Variables de entorno

Copiar `.env.example` a `.env.local` (desarrollo) o cargarlas en el proveedor de hosting (producción).
Nunca exponer `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PRIVATE_KEY`, `RESEND_API_KEY`, `TWILIO_AUTH_TOKEN` ni `CRON_SECRET` en el cliente.

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL pública (metadata, sitemap, redirects) |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` o `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo servidor (bypassa RLS) |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Web Push |
| `RESEND_API_KEY` / `EMAIL_FROM` | Email |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_WHATSAPP_FROM` | WhatsApp Business |
| `CRON_SECRET` | Autoriza el endpoint interno de despacho |

Generar claves VAPID:

```bash
npx web-push generate-vapid-keys
```

## 3. Base de datos

Aplicar migraciones en orden en el SQL Editor de Supabase:

```
0001_init.sql
0002_devotionals_notifications_audit.sql
0003_auth_rbac_functions_rls.sql
0004_seed.sql
0005_public_prayer_request_rpc.sql
0006_prevent_privilege_escalation.sql
0007_storage_buckets.sql
```

Verificación opcional de RLS (entorno de desarrollo): `supabase/tests/rls_smoke.sql` y `supabase/tests/rls_smoke_node.mjs`.

Crear el usuario Pastor en Supabase Auth y asignarle el rol `pastor` en `public.user_roles` (sin esto no hay acceso administrativo completo). Los roles `admin`, `leader` y `collaborator` no incluyen `prayer_requests.read` ni `roles.manage`.

## 4. Build y publicación

```bash
npm ci
npm run lint
npm run build
npm run start
```

Hosting sugerido: Vercel (Node runtime para las rutas de API). Mantener la región cercana a los usuarios y HTTPS obligatorio.

## 5. Cron de notificaciones

El envío real siempre pasa por un endpoint autenticado e idempotente:

```bash
curl -X POST "$NEXT_PUBLIC_SITE_URL/api/cron/dispatch-notifications" \
  -H "Authorization: Bearer $CRON_SECRET"
```

- Programar con pg_cron + `pg_net` o un cron externo (cada 5–15 min).
- Solo se procesan campañas en estado `scheduled`; los borradores no se envían.
- Cada entrega usa `notification_deliveries.idempotency_key` para evitar duplicados.
- Reintentos: reejecutar el dispatch; no reenvía entregas ya marcadas `sent`.

## 6. Backups

- Activar backups automáticos diarios del proyecto Supabase (plan de pago) y verificar su retención.
- Backup lógico adicional (manual o programado):

```bash
pg_dump "$SUPABASE_DB_URL" --no-owner --no-privileges -Fc -f backup_$(date +%Y%m%d).dump
```

- Resguardar también los archivos de Storage (gallery/eventos) según la política del proyecto.
- Guardar los backups cifrados fuera del proveedor y probar la restauración periódicamente.

## 7. Restauración

1. Crear (o aislar) un proyecto Supabase de destino.
2. Aplicar el esquema con las migraciones `0001`–`0007`.
3. Restaurar los datos:

```bash
pg_restore --no-owner --no-privileges -d "$SUPABASE_DB_URL" backup_YYYYMMDD.dump
```

4. Recrear el usuario Pastor en Auth y reasignar `public.user_roles` (Auth no siempre viaja en el dump lógico).
5. Restaurar objetos de Storage y verificar políticas de los buckets.
6. Validar: login, lectura pública (devocionales/anuncios/eventos), pedidos de oración privados y permisos por rol.

## 8. Checklist antes de producción

- [ ] Datos institucionales confirmados (teléfono, correo, pastor, mapa, ofrendas).
- [ ] Migraciones aplicadas y RLS verificado.
- [ ] Usuario Pastor creado con rol asignado.
- [ ] `NEXT_PUBLIC_SITE_URL` apunta al dominio real (HTTPS).
- [ ] Proveedores de notificación configurados y plantillas de WhatsApp aprobadas.
- [ ] Backups automáticos activos y restauración probada.
- [ ] `npm run lint`, `npm run build` y `npm test` en verde.
