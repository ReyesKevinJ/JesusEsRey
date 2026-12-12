---
name: jesus-es-rey
description: Guía de desarrollo para la plataforma web institucional y administrativa de la iglesia Jesús es Rey. Usar al crear, modificar, revisar o probar funcionalidades del proyecto.
---

# Skill: Jesús es Rey

## 1. Propósito y contexto

Desarrollar y mantener una plataforma web para la iglesia cristiana/evangélica **Jesús es Rey**, ubicada en Murcia 528, Corrientes, Argentina.

La plataforma comprende:
- Sitio público institucional, responsive y accesible.
- Panel administrativo para gestionar la mayor parte del contenido sin modificar código.
- Gestión privada de personas y peticiones de oración.
- Devocionales con revisión pastoral.
- Agenda unificada de reuniones y eventos.
- Galería administrada de fotografías, videos y publicaciones seleccionadas de Instagram.
- Notificaciones Push, correo electrónico y WhatsApp, siempre con consentimiento y respetando las capacidades reales de cada proveedor.

La comunidad tiene actualmente menos de 50 personas, pero la arquitectura debe poder crecer sin rediseños fundamentales.

## 2. Identidad visual

Usar como referencias obligatorias los archivos:
- `assets/logo-jesus-es-rey.png`: logo oficial proporcionado. No redibujar, deformar, recolorear ni alterar su proporción. Mantener transparencia cuando corresponda.
- `assets/referencia-visual-reforma.webp`: referencia del estilo editorial y gráfico de la iglesia.

Dirección visual:
- Rojo institucional aproximado: `#A91F26` (ajustable desde configuración).
- Crema/pergamino aproximado: `#F2DDB7`.
- Fondo claro: `#FFF9ED`.
- Marrón de texto: `#4B3028`.
- Usar serif editorial para textos reflexivos y titulares seleccionados; tipografía condensada para títulos destacados; sans-serif legible para interfaz.
- Texturas de papel/pergamino de forma sutil, sin comprometer legibilidad ni rendimiento.
- Diseño cálido, editorial y contemporáneo; evitar estética genérica de plantilla religiosa.
- Ofrecer modo claro y oscuro, con preferencia del sistema y selector manual. Mantener contraste AA como objetivo.
- No forzar fondos texturados en formularios o paneles densos.
- El logo debe verse correctamente sobre fondos claros y oscuros; si se necesita una variante, solicitarla o crear una adaptación únicamente con autorización.

Los colores anteriores son valores iniciales aproximados derivados de las referencias, no una especificación cromática oficial. Deben centralizarse como tokens configurables.

## 3. Stack y arquitectura

Stack acordado:
- Next.js con App Router y TypeScript.
- Supabase: PostgreSQL, Auth, Storage y Row Level Security (RLS).
- Twilio: WhatsApp Business Platform para mensajes salientes cuando se configure y apruebe la cuenta. **No implementar SMS.**
- Resend: correo transaccional y comunicaciones por email.
- Web Push: notificaciones del navegador mediante Service Worker y suscripciones Push.
- pg_cron: planificación de tareas; Edge Functions o endpoints backend seguros para ejecutar envíos.
- Tailwind CSS para estilos.

Usar versiones estables compatibles entre sí al iniciar el proyecto y documentarlas. No fijar versiones obsoletas ni asumir que las APIs de proveedores siguen iguales sin revisar su documentación oficial.

### Principios de arquitectura
- Separar sitio público, panel administrativo, capa de servicios e integraciones.
- Toda operación privilegiada se ejecuta en servidor.
- Nunca exponer `SUPABASE_SERVICE_ROLE_KEY`, claves de Twilio, Resend, VAPID privadas ni secretos.
- Validar datos en servidor incluso si también existe validación en cliente.
- Usar Zod o una alternativa equivalente para esquemas de validación.
- Mantener migraciones SQL versionadas.
- Crear tipos TypeScript desde el esquema de Supabase cuando sea viable.
- Usar almacenamiento privado para archivos sensibles y buckets públicos únicamente para contenido expresamente público.
- Registrar errores y resultados de tareas; no guardar secretos ni contenido sensible innecesario en logs.
- Diseñar procesos de envío idempotentes, con reintentos limitados y registro de entregas.

## 4. Reglas de privacidad y seguridad (no negociables)

Los datos de contacto, domicilio, fecha de nacimiento y especialmente las peticiones de oración son datos personales. Tratar las peticiones de oración como información de alta sensibilidad.

- Las peticiones de oración nunca se muestran en el sitio público, buscadores, galerías, feeds ni páginas de miembros.
- Solo Pastor y usuarios con permiso explícito `prayer_requests.read` pueden consultarlas.
- El permiso de crear peticiones no concede permiso de leerlas.
- No incluir el texto de peticiones en emails, Push o WhatsApp salvo que exista una decisión explícita y consentimiento apropiado; por defecto, notificar solo que hay una nueva solicitud pendiente.
- No incluir notas pastorales internas en el sitio público.
- Minimizar los datos solicitados en formularios públicos. No pedir dirección completa ni fecha de nacimiento en el primer registro salvo que se justifique.
- Separar el formulario público básico del enriquecimiento administrativo posterior.
- Incluir aviso de privacidad y consentimientos separados para: registro/contacto, comunicaciones por email, WhatsApp y Push.
- Guardar fecha, versión y alcance del consentimiento; permitir revocar suscripciones.
- Implementar rate limiting, protección anti-spam/CAPTCHA y validación server-side en formularios públicos.
- No permitir que el cliente público consulte tablas privadas directamente.
- Aplicar RLS a todas las tablas expuestas por Supabase. Denegar por defecto y conceder solo lo necesario.
- No confiar en ocultar botones para proteger datos: la autorización debe verificarse en servidor y base de datos.
- No permitir que un administrador se autoeleve a Pastor.
- El Pastor puede administrar roles y permisos, pero impedir que se elimine o degrade al último Pastor activo.
- Auditar cambios de roles, permisos, datos de personas, peticiones y configuración financiera.
- Proveer exportación y eliminación/corrección de datos mediante proceso autorizado.
- Documentar política de retención y backups; probar restauraciones.

## 5. Roles y permisos

Roles iniciales:
1. **Pastor**: acceso completo y capacidad de asignar roles/permisos.
2. **Administrador**: administración general, sin acceso automático a peticiones privadas ni capacidad de otorgar rol Pastor.
3. **Líder de ministerio**: administra el ministerio asignado y sus actividades según permisos concedidos.
4. **Colaborador**: acceso limitado a tareas asignadas.

Implementar RBAC con permisos granulares y asignación por usuario. El Pastor puede modificar permisos desde el panel. No codificar autorizaciones únicamente por nombre de rol.

Permisos sugeridos:
- `dashboard.read`
- `site_settings.manage`
- `pages.manage`
- `announcements.manage`
- `events.manage`
- `gallery.manage`
- `devotionals.create`
- `devotionals.review`
- `devotionals.publish`
- `people.create`
- `people.read`
- `people.update`
- `people.export`
- `prayer_requests.create`
- `prayer_requests.read`
- `prayer_requests.assign`
- `roles.manage`
- `notifications.manage`
- `donations_settings.manage`
- `audit_logs.read`

El permiso `prayer_requests.read` se concede únicamente al Pastor y a las personas expresamente autorizadas. Las capacidades de un líder deben limitarse por ministerio cuando corresponda.

## 6. Funcionalidades del sitio público

Secciones iniciales:
- Inicio.
- Quiénes somos.
- Misión, visión, valores e historia.
- Reuniones y eventos (agenda unificada).
- Anuncios y novedades.
- Devocionales.
- Galería.
- Formulario de petición de oración.
- Registro básico / quiero conocerte.
- Ofrendas y diezmos.
- Contacto y ubicación.

El menú, orden, visibilidad y contenido de secciones deben poder administrarse desde el panel. No es necesario permitir editar código arbitrario desde el CMS.

### Agenda
Datos iniciales:
- Sábados, 19:00: reunión de jóvenes.
- Domingos, 19:00: reunión general.
- Dirección: Murcia 528, Corrientes, Argentina.

Permitir crear eventos puntuales y reuniones recurrentes, con zona horaria `America/Argentina/Cordoba` (verificar que represente la zona local de Corrientes en el runtime; si no, usar la zona IANA correcta disponible). Guardar fechas con zona horaria y mostrar horario local. Los horarios deben ser editables desde el panel.

### Galería
- El administrador selecciona qué elementos aparecen.
- Soportar imagen, video y enlace/embed de publicación de Instagram cuando sea técnicamente permitido.
- Campos: título opcional, descripción, archivo o URL, tipo, fecha, destacado, orden, publicado.
- Permitir subir medios propios y registrar enlace de una publicación.
- No depender de scraping ni de APIs no oficiales.
- Instagram también aparece como enlace en Contacto.
- Si se usa Instagram oEmbed/API, documentar requisitos, permisos, límites y fallback.
- La galería debe seguir funcionando aunque Instagram no esté disponible.

### Peticiones de oración
- Formulario público con nombre opcional, medio de contacto opcional, petición y consentimiento.
- La persona puede pedir que su identidad no se comparta; la petición sigue siendo privada en todos los casos.
- La petición se almacena en una tabla privada.
- El panel permite ver, asignar responsable y agregar seguimiento interno si el permiso correspondiente lo permite.
- No añadir estado ni notas internas en la primera versión salvo que el equipo decida posteriormente incorporarlos.
- No crear página pública de peticiones.

### Registro de personas
- Formulario público básico y breve.
- Registrar nombre, medio de contacto elegido y consentimientos relevantes.
- Los datos adicionales se completan luego desde el panel: teléfono, email, dirección si es necesaria, fecha de nacimiento opcional, tipo de persona, ministerio/grupo, fecha de primera visita y responsable de seguimiento.
- Categorías múltiples: visitante, miembro, nuevo convertido, líder, colaborador y solicitante de oración. No asumir que son mutuamente excluyentes.
- El público no puede consultar ni enumerar registros.

### Ofrendas y diezmos
- Página o sección pública con explicación y alias de transferencia.
- Alias, titular, entidad/banco opcional, instrucciones y visibilidad editables desde el panel.
- No inventar alias, CBU/CVU ni titular. Dejar valores vacíos hasta que la iglesia los proporcione.
- Botón para copiar alias y confirmación de copia.
- No almacenar datos de tarjetas, credenciales ni comprobantes en la primera versión.
- No procesar pagos ni afirmar que una transferencia fue recibida.
- Restringir la edición de estos datos con `donations_settings.manage` y auditar cambios.

## 7. Devocionales y revisión pastoral

Origen inicial: el canal de WhatsApp `https://whatsapp.com/channel/0029VbBWjZIInlqQweShp22x`.

El contenido se incorporará manualmente al panel mediante copiar y pegar. No asumir que la API de WhatsApp Channels permite leer publicaciones automáticamente. No usar scraping, automatización de WhatsApp Web ni métodos no oficiales.

Flujo:
1. Colaborador o administrador crea un borrador copiando texto del canal.
2. Puede añadir título, cita bíblica, reflexión, oración, imagen, fecha deseada y etiquetas.
3. El contenido queda pendiente de revisión.
4. Solo un usuario con `devotionals.review` (inicialmente Pastor) puede aprobar o rechazar.
5. Solo un usuario con `devotionals.publish` puede publicar.
6. Publicación inmediata o programada.
7. Al publicar, se puede generar Push/email según las preferencias y consentimientos de cada suscriptor.
8. Registrar quién creó, revisó, aprobó, programó y publicó.

No enviar notificaciones antes de la aprobación y publicación.

## 8. Notificaciones

Canales permitidos:
- Web Push.
- Email mediante Resend.
- WhatsApp mediante Twilio, una vez configurada la cuenta de WhatsApp Business, plantillas aprobadas cuando sean necesarias y opt-in del destinatario.
- No implementar SMS.

Tipos:
- Recordatorios de reuniones semanales.
- Eventos.
- Anuncios urgentes.
- Devocionales mediante Push/email según preferencias.
- Confirmaciones de formularios cuando corresponda.

Reglas:
- Preferencias y consentimiento por canal.
- Baja sencilla y funcional.
- Respetar ventanas y políticas de WhatsApp.
- WhatsApp Business API no equivale a leer o publicar automáticamente en un WhatsApp Channel.
- No enviar a contactos sin consentimiento válido.
- Registrar intentos, resultado, proveedor, fecha y error resumido.
- Evitar duplicados mediante claves idempotentes.
- Permitir vista previa, envío de prueba y programación desde el panel.
- Los anuncios urgentes pueden ofrecer Push, email y WhatsApp a destinatarios con consentimiento; nunca SMS.
- No enviar el texto de peticiones de oración por canales de notificación.

## 9. Panel administrativo y CMS

El panel debe permitir gestionar, como mínimo:
- Inicio y bloques de contenido.
- Páginas institucionales.
- Logo y datos de identidad (respetando el logo original).
- Colores configurables con validación de contraste.
- Horarios y eventos.
- Anuncios.
- Devocionales y flujo de aprobación.
- Galería y publicaciones destacadas.
- Personas y categorías.
- Peticiones privadas con permisos específicos.
- Roles y permisos.
- Suscripciones y campañas de notificación.
- Datos de contacto y redes sociales.
- Dirección y enlace de mapa.
- Alias e instrucciones de ofrendas/diezmos.
- SEO básico: título, descripción, imagen social y slug.
- Visibilidad y orden de secciones.
- Historial de auditoría.

Incluir previsualización de cambios y confirmación antes de publicar configuraciones sensibles. No implementar un editor de HTML/JS arbitrario.

## 10. Calidad, pruebas y entrega

- Mobile-first, responsive y accesible.
- Optimizar imágenes, fuentes y carga.
- SEO para páginas públicas.
- No indexar panel, formularios privados ni páginas de datos personales.
- Pruebas unitarias para validaciones y permisos.
- Pruebas de integración para formularios, publicación y notificaciones.
- Pruebas RLS que demuestren que usuarios no autorizados no pueden leer peticiones.
- Probar expiración/revocación de Push y consentimientos.
- Probar fallos de proveedores y reintentos.
- Entregar `.env.example` sin secretos, migraciones, seed de datos públicos no sensibles y documentación de instalación/despliegue.
- No inventar credenciales ni datos reales.
- Mantener `README.md` actualizado.

## 11. Entorno de trabajo: Orca

Orca (`orca.dev`) es el entorno de desarrollo y orquestación, no el modelo/agente que escribe el código. El proyecto puede trabajarse con cualquiera de los agentes CLI compatibles instalados en Orca (por ejemplo Claude Code, Codex, Gemini CLI u OpenCode). No asumir qué agente está seleccionado: adaptar las instrucciones al agente activo y mantener el flujo independiente del proveedor.

- Abrir el repositorio en Orca y trabajar inicialmente en un único worktree/branch para evitar conflictos mientras se definen arquitectura, esquema SQL y políticas RLS.
- Los worktrees de Orca son checkouts Git aislados, no sandboxes de seguridad. El agente conserva los permisos de archivos, terminal y red de su proceso.
- Recomendar permisos **Manual** en `Settings → Agents → Agent Permissions`; no habilitar Yolo ni flags de bypass salvo decisión consciente del usuario para una tarea acotada.
- Revisar los diffs en Orca antes de aceptar cambios, hacer commit o integrar ramas. No hacer merge automático de cambios de agentes sin revisión.
- No ejecutar despliegues, migraciones destructivas, cambios de producción, rotación de secretos, compras ni envíos reales sin autorización explícita.
- No iniciar varios agentes en paralelo sobre migraciones, autenticación, permisos, RLS o contratos compartidos. La paralelización solo se permite en tareas independientes, con archivos/áreas claramente asignados y revisión posterior.
- Mantener `SKILL.md`, `PROMPT.md` y `SPEC.md` como fuente de verdad del proyecto. Si se instala el skill en el directorio de skills del agente, conservar la copia del repositorio y sincronizar los cambios.
- Antes de usar funciones propias de Orca (CLI, worktrees, orchestration, browser o computer use), consultar la documentación/skills oficiales disponibles para la versión instalada; no inventar comandos ni flags.

## 12. Forma de trabajo del agente

Antes de implementar:
1. Inspeccionar el repositorio y respetar decisiones existentes.
2. Presentar un plan por etapas y detectar información faltante.
3. No sobrescribir código existente sin revisar.
4. Separar cambios en entregas pequeñas y verificables.

Orden sugerido:
1. Setup, diseño base y tokens.
2. Esquema Supabase, Auth, RLS y RBAC.
3. CMS y sitio público.
4. Personas y peticiones privadas.
5. Agenda, anuncios y galería.
6. Devocionales y aprobación pastoral.
7. Push, Resend y Twilio WhatsApp.
8. Auditoría, pruebas, hardening y despliegue.

Al finalizar cada etapa:
- Ejecutar lint, typecheck y pruebas disponibles.
- Revisar seguridad y accesibilidad.
- Informar archivos modificados, decisiones y tareas pendientes.
- No declarar terminada una integración sin credenciales y prueba real.

## 13. Criterio de aceptación principal

Una persona sin conocimientos de programación debe poder, desde el panel y con los permisos adecuados, actualizar textos, imágenes, horarios, eventos, anuncios, galería, devocionales, datos de contacto, alias de ofrendas y la mayoría de los contenidos visibles sin editar código. Los datos privados deben permanecer privados por diseño y por RLS.
