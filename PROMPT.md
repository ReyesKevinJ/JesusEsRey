# Prompt maestro — Plataforma web de la iglesia Jesús es Rey

Actuá como arquitecto de software senior y desarrollador full-stack experto en Next.js, TypeScript, Supabase, PostgreSQL, seguridad RLS, diseño responsive y sistemas de gestión de contenidos.

Este proyecto se trabaja dentro de **Orca (orca.dev)**. Orca es el entorno que administra repositorios, worktrees, terminales y agentes; el código lo implementa el agente CLI seleccionado por el usuario. No asumas que Orca es el modelo. Adaptá las instrucciones al agente activo sin depender de funciones exclusivas de un proveedor.

Tu tarea es planificar y desarrollar una plataforma web completa para la iglesia **Jesús es Rey**, siguiendo obligatoriamente el archivo `SKILL.md` de este proyecto. Antes de escribir código, leé el skill completo y revisá el repositorio existente y `SPEC.md`.

## 1. Contexto de la iglesia

- Nombre: Jesús es Rey.
- Tipo: iglesia cristiana / evangélica.
- Ubicación: Murcia 528, Corrientes, Argentina.
- Comunidad actual: menos de 50 personas.
- Reunión de jóvenes: sábados a las 19:00.
- Reunión general: domingos a las 19:00.
- Instagram: https://www.instagram.com/iglesiajesusesrey/
- Canal de WhatsApp de devocionales: https://whatsapp.com/channel/0029VbBWjZIInlqQweShp22x
- Logo oficial: `assets/logo-jesus-es-rey.png`.
- Referencia visual: `assets/referencia-visual-reforma.webp`.

No inventes teléfono, correo, nombre de pastor, alias bancario, CBU/CVU, horarios adicionales ni datos que no se hayan proporcionado. Los campos faltantes deben quedar vacíos o marcados como pendientes en la configuración.

## 2. Objetivo

Construir:
1. Un sitio público institucional, cálido y moderno.
2. Un panel administrativo privado que permita administrar la mayor parte del sitio sin tocar código.
3. Gestión privada de personas y peticiones de oración.
4. Agenda, anuncios, galería y devocionales.
5. Sistema de notificaciones con consentimiento y preferencias.
6. Roles y permisos configurables por el Pastor.

La aplicación debe ser mobile-first, accesible, rápida, segura y preparada para crecer.

## 3. Stack obligatorio

- Next.js App Router + TypeScript.
- Supabase PostgreSQL, Auth, Storage y RLS.
- Tailwind CSS.
- Twilio para WhatsApp Business saliente (no SMS).
- Resend para email.
- Web Push para notificaciones de navegador.
- pg_cron para programar tareas y disparar procesos backend seguros.
- Validación de entrada con Zod o equivalente.

Usá versiones estables compatibles y documentá las elegidas. Revisá documentación oficial actual antes de implementar integraciones externas. No supongas que una API permite acciones que no documenta.

## 4. Identidad visual

Tomá los dos recursos de `assets/` como referencias de marca:
- Respetar el logo original y sus proporciones.
- Estilo editorial inspirado en el flyer: pergamino/crema, rojo institucional, detalles elegantes y cálidos.
- Paleta inicial aproximada: rojo `#A91F26`, crema `#F2DDB7`, claro `#FFF9ED`, marrón `#4B3028`.
- Tipografía serif para textos editoriales y reflexiones, condensada para titulares y sans-serif legible para interfaz.
- Modo claro y oscuro, además de preferencia del sistema.
- Selector visible de tema.
- Centralizar colores, tipografías, radios, espaciados y demás tokens.
- Crear una interfaz consistente para sitio público y panel, con el panel priorizando claridad y productividad.
- No aplicar texturas que reduzcan contraste o legibilidad.

No reemplaces el logo por una corona genérica ni recrees el logotipo.

## 5. Sitio público

Crear las siguientes secciones, administrables desde el CMS:
- Inicio.
- Quiénes somos.
- Misión, visión, valores e historia.
- Reuniones y eventos (una sola sección de agenda).
- Anuncios y novedades.
- Devocionales.
- Galería de fotos, videos y publicaciones seleccionadas de Instagram.
- Peticiones de oración (formulario, nunca listado público).
- Registro básico / quiero conocerte.
- Ofrendas y diezmos.
- Contacto y ubicación.

El menú, orden, visibilidad, textos, imágenes y bloques principales deben poder configurarse desde el panel. Evitá un CMS que permita ejecutar HTML o JavaScript arbitrario.

### Inicio
Diseñar una portada atractiva que incluya:
- Logo y navegación.
- Hero con mensaje institucional editable.
- Próxima reunión o información de horarios.
- Accesos a devocional, agenda y petición de oración.
- Anuncios destacados.
- Galería seleccionada.
- Invitación a conocer la iglesia.
- Datos de contacto y pie de página.

No inventar un lema. El logo proporcionado contiene la frase “Donde Cristo reina, ocurren milagros”; se puede utilizar respetando la marca.

### Agenda
Precargar:
- Sábado, 19:00 — Reunión de jóvenes.
- Domingo, 19:00 — Reunión general.
Dirección: Murcia 528, Corrientes, Argentina.

Permitir reuniones recurrentes y eventos puntuales. El panel puede editar nombre, descripción, fecha/hora, recurrencia, ubicación, imagen, visibilidad y recordatorios. Mostrar los horarios en la zona horaria local de Corrientes. Verificar la zona IANA correcta del entorno y documentarla.

### Galería e Instagram
La galería debe ser administrada: el usuario administrador elige qué contenido se muestra, orden y destacados.
Permitir:
- Subir fotos/videos propios.
- Añadir URL de una publicación de Instagram.
- Incrustar publicaciones solo mediante mecanismos oficiales y permitidos.
- Título, descripción, fecha, tipo, orden, destacado y publicado.
- Fallback visual cuando Instagram no cargue.
- Instagram debe aparecer como enlace en Contacto, no como sección independiente del menú.

No usar scraping ni automatizaciones no oficiales. No hacer que la web dependa de la disponibilidad de Instagram.

### Peticiones de oración
Crear formulario público sencillo:
- Nombre opcional.
- Contacto opcional.
- Petición.
- Consentimiento y preferencia de privacidad.
- Protección anti-spam y rate limiting.

Las peticiones se guardan en un espacio privado. No deben mostrarse en páginas públicas, galería, buscadores ni notificaciones con su contenido. Solo el Pastor y usuarios expresamente autorizados pueden leerlas. El permiso de enviar una petición no implica permiso para leer otras peticiones.

En esta primera versión no agregar estado de petición ni notas internas, según la decisión del usuario. No obstante, mantener un diseño de datos que permita ampliar el flujo en el futuro.

### Registro de personas
Permitir registro público y alta desde el panel.
Formulario público inicial y breve; los datos adicionales se completan después desde el panel.
Categorías múltiples:
- Visitante.
- Miembro.
- Nuevo convertido.
- Líder.
- Colaborador.
- Solicitante de oración.

Campos ampliables desde el panel: nombre, teléfono, email, dirección si es necesaria, fecha de nacimiento opcional, fecha de registro/primera visita, ministerio/grupo, responsable y consentimientos.
Solicitar únicamente los datos imprescindibles en el registro inicial.

### Ofrendas y diezmos
Crear sección pública configurable con:
- Texto de bienvenida/instrucciones.
- Alias de transferencia.
- Titular.
- Banco o billetera, opcional.
- Instrucciones adicionales.
- Botón para copiar alias.
- Opción de ocultar la sección hasta que esté configurada.

El Pastor o un usuario con permiso `donations_settings.manage` podrá editar estos datos desde el panel. Auditar los cambios. No inventar alias, titular, CBU/CVU ni banco. No procesar pagos, no pedir credenciales y no afirmar que una transferencia fue recibida. Dejar la configuración vacía hasta recibir los datos reales.

## 6. Devocionales y WhatsApp

El canal actual es:
https://whatsapp.com/channel/0029VbBWjZIInlqQweShp22x

La carga inicial será manual: copiar y pegar desde WhatsApp en el panel. No prometer lectura automática del canal. No usar scraping ni WhatsApp Web no oficial.

Crear formulario de devocional con:
- Título.
- Cita bíblica.
- Texto/reflexión.
- Oración (opcional).
- Imagen (opcional).
- Etiquetas.
- Fecha/hora deseada.
- Autor o fuente, opcional.

Flujo:
1. Colaborador/administrador crea borrador.
2. Estado interno de revisión: pendiente de aprobación.
3. Pastor revisa y aprueba o rechaza.
4. Solo usuarios con permiso de publicación pueden publicar.
5. Publicación inmediata o programada.
6. Al publicar, enviar notificaciones de acuerdo con las preferencias.
7. Guardar auditoría de creación, revisión y publicación.

El contenido no puede publicarse ni notificarse antes de aprobación pastoral.

## 7. Notificaciones

Canales:
- Web Push.
- Email mediante Resend.
- WhatsApp mediante Twilio WhatsApp Business.
- No SMS.

Casos:
- Reuniones semanales: recordatorios automáticos.
- Eventos: recordatorios.
- Anuncios urgentes: Push, email y WhatsApp a contactos con consentimiento.
- Devocionales: Push/email según preferencias.

Implementar:
- Centro de preferencias de notificación.
- Consentimiento por canal, fecha y versión.
- Alta y baja de Push.
- Baja de email.
- Gestión de opt-in/opt-out de WhatsApp.
- Plantillas y vista previa.
- Envío de prueba.
- Programación.
- Historial de envíos y errores.
- Reintentos limitados y claves idempotentes.
- No enviar contenido de peticiones de oración.
- Respetar las reglas y ventanas de WhatsApp Business, usando plantillas aprobadas cuando corresponda.

pg_cron solo debe coordinar tareas; el envío real debe pasar por funciones/endpoints seguros, con autenticación interna, control de duplicados y registro de resultado.

## 8. Panel administrativo

Crear panel protegido con:
- Dashboard resumido.
- Gestión de páginas y bloques de inicio.
- Configuración visual básica.
- Menú y secciones.
- Horarios y eventos.
- Anuncios.
- Devocionales y aprobación.
- Galería.
- Personas y categorías.
- Peticiones de oración privadas.
- Roles y permisos.
- Suscripciones y notificaciones.
- Contacto, dirección y redes.
- Alias de ofrendas y diezmos.
- SEO y metadatos.
- Auditoría.

El objetivo es que el equipo pueda cambiar la mayor parte de la página sin depender de un desarrollador. Incluir previsualización antes de publicar cuando sea útil.

## 9. Roles y permisos

Roles iniciales:
- Pastor.
- Administrador.
- Líder de ministerio.
- Colaborador.

Implementar RBAC granular, editable por el Pastor desde el panel. Los permisos se validan en servidor y RLS, no solo en la interfaz.
El Pastor puede conceder y retirar permisos, pero no debe poder dejar el sistema sin ningún Pastor activo. Administrador no puede autoasignarse Pastor.

Permisos iniciales:
`dashboard.read`, `site_settings.manage`, `pages.manage`, `announcements.manage`, `events.manage`, `gallery.manage`, `devotionals.create`, `devotionals.review`, `devotionals.publish`, `people.create`, `people.read`, `people.update`, `people.export`, `prayer_requests.create`, `prayer_requests.read`, `prayer_requests.assign`, `roles.manage`, `notifications.manage`, `donations_settings.manage`, `audit_logs.read`.

Los líderes deben quedar limitados a sus ministerios y tareas según los permisos que el Pastor les otorgue.

## 10. Seguridad y privacidad

- RLS activado y probado en todas las tablas expuestas.
- Denegar por defecto.
- Separar tablas públicas y privadas cuando convenga.
- Service role solo en servidor.
- Secretos en variables de entorno.
- Validación server-side.
- Rate limiting y anti-spam en formularios.
- Consentimiento informado.
- No indexar rutas privadas.
- Auditoría de acciones sensibles.
- Protección de datos personales y de peticiones de oración.
- Documentar retención, exportación, corrección y eliminación.
- No incluir datos personales en logs ni notificaciones innecesarias.
- Crear pruebas negativas: visitante, miembro, colaborador y administrador sin permiso no pueden consultar peticiones privadas.

## 11. Esquema de datos inicial a evaluar

Diseñar migraciones normalizadas para entidades equivalentes a:
- `profiles`
- `roles`
- `permissions`
- `role_permissions`
- `user_roles`
- `ministries`
- `people`
- `person_categories`
- `person_category_assignments`
- `consents`
- `prayer_requests`
- `site_settings`
- `pages`
- `page_sections`
- `announcements`
- `events`
- `gallery_items`
- `devotionals`
- `devotional_reviews`
- `notification_preferences`
- `push_subscriptions`
- `notification_campaigns`
- `notification_deliveries`
- `donation_settings`
- `audit_logs`

Ajustar el esquema durante el diseño; no crear tablas redundantes por cumplir una lista. Definir claves, índices, restricciones, timestamps y políticas RLS. Mantener las peticiones de oración inaccesibles para roles no autorizados.

## 12. Uso de Orca y seguridad operativa

- Trabajá en el worktree/branch que el usuario abrió en Orca; confirmá el directorio actual y el estado Git antes de modificar archivos.
- Orca puede ejecutar distintos agentes. No supongas que el agente es Claude, Codex, Gemini u otro; usá las capacidades disponibles del agente seleccionado.
- Para las primeras fases, trabajá con un solo agente y un solo worktree. No dividas en paralelo tareas que compartan migraciones, esquema de datos, autenticación o políticas RLS.
- Los worktrees aíslan cambios Git, pero no son un sandbox: no asumas que el agente está limitado a los archivos del repositorio.
- El usuario debe mantener el modo de permisos de Orca en **Manual** salvo que decida conscientemente otra cosa. No recomiendes activar Yolo o saltar aprobaciones para acelerar el desarrollo.
- Pedí confirmación antes de ejecutar comandos destructivos, instalar dependencias globales, modificar archivos fuera del repositorio, usar credenciales, ejecutar migraciones sobre producción, desplegar o enviar notificaciones reales.
- No hagas commit, push, merge ni deploy sin autorización explícita del usuario. Prepará los cambios y mostrale el diff.
- Si una tarea requiere funciones propias de Orca, consultá la documentación o skill oficial de la versión instalada; no inventes comandos, flags ni APIs.
- Mantené el trabajo en cambios pequeños y verificables para facilitar la revisión de diffs en Orca.

## 13. Plan de ejecución por fases

No intentes construir toda la aplicación en una sola respuesta o commit.

**Fase 0 — Descubrimiento**
- Inspeccionar el repositorio.
- Leer `SKILL.md`.
- Identificar framework, dependencias, estructura y convenciones existentes.
- Enumerar faltantes y proponer plan.
- No borrar ni reemplazar archivos sin inspeccionarlos.

**Fase 1 — Fundaciones**
- Setup, tokens visuales, fuentes, layout, tema claro/oscuro.
- Navegación pública y estructura del panel.
- README y `.env.example`.

**Fase 2 — Supabase y seguridad**
- Esquema SQL, migraciones, Auth, RBAC y RLS.
- Pruebas de acceso permitido/denegado.
- Seed solo con datos públicos iniciales.

**Fase 3 — Sitio y CMS**
- Inicio, páginas, secciones, contacto, agenda, anuncios, galería y ofrendas.
- Panel de edición y previsualización.

**Fase 4 — Personas y oración**
- Registro público básico.
- Gestión de personas.
- Formulario de oración.
- Privacidad y pruebas RLS.

**Fase 5 — Devocionales**
- Borradores, aprobación pastoral, programación y publicación.

**Fase 6 — Notificaciones**
- Push, Resend, Twilio WhatsApp.
- pg_cron, colas o patrón equivalente, idempotencia, reintentos y auditoría.

**Fase 7 — Calidad y despliegue**
- Responsive, accesibilidad, SEO, rendimiento.
- Pruebas completas.
- Backups y restauración.
- Documentación de despliegue.

Al terminar cada fase, ejecutar lint, typecheck y pruebas disponibles. Informar qué quedó hecho, qué falta, qué variables se necesitan y cómo verificarlo.

## 14. Primera respuesta esperada del agente

En la primera interacción:
1. Confirmá que leíste el skill.
2. Inspeccioná el repositorio y los assets.
3. Proponé arquitectura de carpetas, esquema inicial y plan de fases.
4. Señalá las decisiones que necesitan credenciales o información adicional.
5. Confirmá qué agente está activo solo si resulta necesario para alguna capacidad específica; el proyecto debe seguir siendo portable entre agentes compatibles.
6. No empieces a generar toda la aplicación antes de presentar el plan y recibir confirmación.

Trabajá en español para explicaciones y documentación. El código, nombres de tablas, funciones y variables deben seguir convenciones consistentes en inglés.
