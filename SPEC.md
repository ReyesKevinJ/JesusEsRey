# SPEC — Plataforma web Jesús es Rey

**Versión:** 1.0  
**Estado:** Requisitos iniciales consolidados  
**Idioma:** Español  
**Ubicación:** Murcia 528, Corrientes, Argentina

## 1. Visión

Jesús es Rey necesita una plataforma digital que reúna información institucional, agenda, contenido espiritual, comunicación y gestión interna. La web debe ser sencilla para visitantes y muy administrable para el equipo de la iglesia.

La solución tendrá un sitio público y un panel privado. No se contempla una aplicación móvil nativa en esta primera etapa.

## 2. Identidad y datos confirmados

| Dato | Valor |
|---|---|
| Nombre | Jesús es Rey |
| Tipo | Iglesia cristiana / evangélica |
| Comunidad actual | Menos de 50 personas |
| Dirección | Murcia 528, Corrientes, Argentina |
| Reunión de jóvenes | Sábados, 19:00 |
| Reunión general | Domingos, 19:00 |
| Instagram | https://www.instagram.com/iglesiajesusesrey/ |
| Canal WhatsApp | https://whatsapp.com/channel/0029VbBWjZIInlqQweShp22x |
| Logo | `assets/logo-jesus-es-rey.png` |
| Referencia visual | `assets/referencia-visual-reforma.webp` |
| Tema | Claro y oscuro, seleccionable y con preferencia del sistema |

No se han proporcionado teléfono, email institucional, nombre de pastor, alias, titular, CBU/CVU ni datos de cuenta. No inventarlos.

## 3. Usuarios y roles

- Pastor.
- Administrador.
- Líder de ministerio.
- Colaborador.
- Visitante/usuario público sin cuenta administrativa.

El Pastor puede modificar roles y permisos. Se requiere RBAC granular, controles de servidor y RLS. Evitar que el sistema quede sin un Pastor activo.

## 4. Mapa del sitio público

1. Inicio.
2. Quiénes somos.
3. Misión, visión, valores e historia.
4. Reuniones y eventos.
5. Anuncios y novedades.
6. Devocionales.
7. Galería.
8. Peticiones de oración (solo formulario).
9. Registro básico / quiero conocerte.
10. Ofrendas y diezmos.
11. Contacto y ubicación.

Instagram no será una sección separada del menú: aparecerá como enlace de contacto y sus publicaciones seleccionadas podrán aparecer en la galería.

## 5. Requisitos funcionales

### RF-01 — CMS y administración del sitio
El panel debe permitir editar textos, imágenes, páginas, bloques, menú, orden/visibilidad de secciones, horarios, eventos, anuncios, galería, contacto, redes, datos de ofrendas y metadatos SEO. No se requiere edición de código arbitrario.

### RF-02 — Agenda
Precargar reunión de jóvenes los sábados a las 19:00 y reunión general los domingos a las 19:00. Permitir recurrencias, eventos puntuales, imágenes, descripción, ubicación, visibilidad y recordatorios. Los horarios son editables.

### RF-03 — Anuncios
Crear, editar, programar, publicar y archivar anuncios. Los anuncios urgentes pueden activar notificaciones multicanal a personas suscritas.

### RF-04 — Galería
Administradores seleccionan qué imágenes, videos o publicaciones de Instagram aparecen. Debe soportar carga propia y enlaces/embed permitidos. La galería no puede depender de la API de Instagram para funcionar.

### RF-05 — Registro básico
Permitir registro público y carga manual desde el panel. El registro público solicita pocos datos y consentimientos claros. La información restante se completa desde el panel.

Categorías: visitante, miembro, nuevo convertido, líder, colaborador y solicitante de oración. Una persona puede tener más de una categoría.

### RF-06 — Peticiones de oración
Formulario público con nombre opcional, contacto opcional, texto de petición y consentimiento. Las peticiones son privadas por defecto y solo accesibles por el Pastor y usuarios expresamente autorizados. Nunca se listan públicamente ni se incluyen en mensajes automáticos con su contenido.

Primera versión: no se implementan estado ni notas internas. La asignación/seguimiento puede ser objeto de una iteración posterior.

### RF-07 — Devocionales
Permitir crear borradores con título, cita bíblica, reflexión, oración opcional, imagen, etiquetas y fecha de publicación. Los colaboradores pueden preparar contenido, pero la publicación requiere revisión y aprobación pastoral. Publicación inmediata o programada.

El origen habitual será el canal de WhatsApp. La carga inicial es copiar y pegar en el panel. No se presupone acceso automatizado a las publicaciones del canal.

### RF-08 — Notificaciones
Canales habilitados:
- Web Push.
- Email con Resend.
- WhatsApp con Twilio WhatsApp Business.
- SMS expresamente excluido.

Casos:
- Reuniones semanales.
- Eventos.
- Anuncios urgentes.
- Devocionales por Push/email según preferencias.

Consentimiento y preferencias por canal, baja, registro de entrega, errores, reintentos e idempotencia. Respetar políticas de WhatsApp y plantillas aprobadas cuando correspondan.

### RF-09 — Ofrendas y diezmos
Sección pública con alias, titular, entidad opcional e instrucciones. Los datos se administran desde el panel con permiso específico y auditoría. Debe haber botón copiar alias. Hasta recibir datos reales, la sección puede ocultarse o mostrar instrucciones generales sin datos inventados. No se procesan pagos ni se guardan credenciales bancarias.

### RF-10 — Contacto
Mostrar dirección Murcia 528, Corrientes, Argentina; Instagram y otros medios cuando sean proporcionados. Permitir editar todo desde el panel. Se puede agregar mapa o enlace de indicaciones.

## 6. Requisitos no funcionales

- Responsive y mobile-first.
- Accesibilidad WCAG AA como objetivo.
- SEO en contenido público.
- No indexar panel ni datos privados.
- Buen rendimiento y optimización de imágenes.
- RLS en tablas expuestas.
- Secretos solo en servidor.
- Formularios protegidos contra abuso.
- Consentimiento verificable y revocable.
- Backups y restauración documentados.
- Auditoría para acciones sensibles.
- Pruebas de permisos y aislamiento de peticiones de oración.

## 7. Entorno de desarrollo

El entorno elegido es **Orca (orca.dev)**, un IDE de desarrollo asistido que permite abrir repositorios, crear worktrees Git y ejecutar agentes de programación CLI. Orca no sustituye al agente/modelo: el usuario seleccionará uno de los agentes compatibles disponibles en su instalación. La documentación del proyecto debe mantenerse independiente del proveedor.

Reglas operativas: trabajar inicialmente en un único worktree; usar permisos Manual; revisar diffs antes de integrar; no tratar los worktrees como sandboxes; no hacer deploy, migraciones de producción, push, merge ni envíos reales sin autorización explícita. La ejecución paralela de agentes queda reservada para tareas independientes y sin archivos compartidos críticos.

## 8. Stack

- Next.js App Router + TypeScript.
- Supabase PostgreSQL, Auth, Storage, RLS.
- Tailwind CSS.
- Twilio WhatsApp Business (sin SMS).
- Resend.
- Web Push.
- pg_cron y funciones backend seguras.
- Zod o validación equivalente.

## 9. Modelo de datos conceptual

Tablas a evaluar y normalizar:
- `profiles`
- `roles`, `permissions`, `role_permissions`, `user_roles`
- `ministries`
- `people`, `person_categories`, `person_category_assignments`
- `consents`
- `prayer_requests`
- `site_settings`, `pages`, `page_sections`
- `announcements`, `events`, `gallery_items`
- `devotionals`, `devotional_reviews`
- `notification_preferences`, `push_subscriptions`
- `notification_campaigns`, `notification_deliveries`
- `donation_settings`
- `audit_logs`

Las políticas RLS deben garantizar que una cuenta sin `prayer_requests.read` no pueda consultar peticiones aunque manipule requests desde el navegador.

## 10. Reglas de seguridad

1. Denegar por defecto.
2. No usar la service role key en cliente.
3. No exponer peticiones de oración.
4. No confiar en controles visuales como autorización.
5. Consentimiento separado por canal de notificación.
6. Minimizar datos personales.
7. Registrar auditoría de permisos y datos financieros.
8. No enviar texto de peticiones en Push, email o WhatsApp.
9. No permitir autoasignación de rol Pastor.
10. Proteger formularios públicos con rate limiting y anti-spam.

## 11. Flujos principales

### Registro
Visitante → formulario básico → validación servidor → registro pendiente/lead en base → confirmación apropiada → equipo completa información desde panel.

### Petición de oración
Visitante → formulario privado → validación y anti-spam → almacenamiento privado → notificación genérica a usuarios autorizados → consulta dentro del panel.

### Devocional
Colaborador crea borrador → Pastor revisa → aprueba → se publica inmediatamente o en fecha programada → se notifican suscriptores según preferencias.

### Recordatorio de reunión
Evento recurrente → tarea programada → seleccionar destinatarios con consentimiento → generar envíos por canal → registrar entrega/fallo y evitar duplicados.

### Actualización de ofrendas
Pastor/usuario autorizado edita alias e instrucciones → validación → confirmación → auditoría → actualización pública.

## 12. Criterios de aceptación

- El sitio se visualiza correctamente en celular, tablet y escritorio.
- El usuario puede alternar modo claro y oscuro.
- Los horarios precargados aparecen correctamente y se pueden editar.
- El panel puede modificar la mayoría de los contenidos públicos sin código.
- La galería solo muestra elementos seleccionados y sigue funcionando sin Instagram.
- El formulario de oración funciona y sus datos no son accesibles públicamente.
- Un usuario sin permiso no puede leer peticiones mediante API directa.
- El devocional no se publica sin aprobación pastoral.
- El sistema no envía SMS.
- Las notificaciones respetan preferencias y consentimiento.
- El alias de ofrendas puede cambiarse desde el panel y copiarse desde la web.
- No aparecen datos bancarios ficticios.
- Los cambios sensibles quedan auditados.

## 13. Pendientes antes de producción

- Confirmar teléfono y correo institucional.
- Confirmar nombre y datos públicos del pastor si desean mostrarlos.
- Proporcionar alias, titular y entidad para ofrendas/diezmos.
- Confirmar si se publicará la dirección exacta y agregar enlace de mapa.
- Definir cuenta y número de WhatsApp Business para Twilio.
- Configurar dominio verificado en Resend.
- Configurar claves VAPID y Push.
- Crear proyecto Supabase y definir entorno de hosting.
- Revisar textos de privacidad y consentimientos antes de publicar.
- Confirmar política de retención de datos y quiénes pueden acceder a peticiones.
