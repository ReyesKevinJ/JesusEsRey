-- 0004_seed.sql
-- Seed mínimo (datos públicos / configuración base). NO datos personales, NO secretos, NO datos bancarios inventados.

insert into public.roles (key, name, description, is_system) values
  ('pastor', 'Pastor', 'Acceso completo y gestión de roles/permisos.', true),
  ('admin', 'Administrador', 'Administración general según permisos asignados.', true),
  ('leader', 'Líder de ministerio', 'Gestiona su ministerio según permisos asignados.', true),
  ('collaborator', 'Colaborador', 'Acceso limitado a tareas asignadas.', true)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.permissions (key, description) values
  ('dashboard.read', 'Ver panel de resumen'),
  ('site_settings.manage', 'Gestionar configuración del sitio'),
  ('pages.manage', 'Gestionar páginas y secciones'),
  ('announcements.manage', 'Gestionar anuncios'),
  ('events.manage', 'Gestionar agenda y eventos'),
  ('gallery.manage', 'Gestionar galería'),
  ('devotionals.create', 'Crear devocionales'),
  ('devotionals.review', 'Revisar/aprobar devocionales'),
  ('devotionals.publish', 'Publicar devocionales'),
  ('people.create', 'Crear personas'),
  ('people.read', 'Ver personas'),
  ('people.update', 'Editar personas'),
  ('people.export', 'Exportar datos de personas'),
  ('prayer_requests.create', 'Registrar pedidos de oración'),
  ('prayer_requests.read', 'Ver pedidos de oración privados'),
  ('prayer_requests.assign', 'Asignar pedidos de oración'),
  ('roles.manage', 'Gestionar roles y permisos'),
  ('notifications.manage', 'Gestionar notificaciones'),
  ('donations_settings.manage', 'Gestionar datos de ofrendas'),
  ('audit_logs.read', 'Ver auditoría')
on conflict (key) do update set description = excluded.description;

-- Pastor: todos los permisos
insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r cross join public.permissions p
where r.key = 'pastor'
on conflict do nothing;

-- Administrador: general, SIN prayer_requests.read y SIN roles.manage
insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key in (
  'dashboard.read','site_settings.manage','pages.manage','announcements.manage','events.manage','gallery.manage',
  'devotionals.create','devotionals.review','devotionals.publish',
  'people.create','people.read','people.update','people.export',
  'prayer_requests.create',
  'notifications.manage','donations_settings.manage','audit_logs.read'
)
where r.key = 'admin'
on conflict do nothing;

-- Líder: limitado (sin gestión global ni lectura de peticiones privadas)
insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key in (
  'dashboard.read','announcements.manage','events.manage','gallery.manage',
  'devotionals.create','people.create','people.read','people.update','prayer_requests.create'
)
where r.key = 'leader'
on conflict do nothing;

-- Colaborador: mínimo
insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key in (
  'dashboard.read','devotionals.create','people.create','prayer_requests.create'
)
where r.key = 'collaborator'
on conflict do nothing;

insert into public.person_categories (key, name) values
  ('visitor', 'Visitante'),
  ('member', 'Miembro'),
  ('new_convert', 'Nuevo convertido'),
  ('leader', 'Líder'),
  ('collaborator', 'Colaborador'),
  ('prayer_requester', 'Solicitante de oración')
on conflict (key) do update set name = excluded.name;

insert into public.site_settings (id) values (true) on conflict (id) do nothing;

insert into public.donation_settings (id, is_enabled, alias, holder_name, bank_name, instructions)
values (
  true,
  false,
  null,
  null,
  null,
  'Datos de transferencia pendientes de confirmación. Configurar alias/titular desde el panel.'
)
on conflict (id) do nothing;

-- Eventos recurrentes base (editables desde panel)
insert into public.events (title, slug, description, event_type, day_of_week, starts_at, location, is_published, is_featured)
values
  ('Reunión de jóvenes', 'reunion-de-jovenes', 'Un espacio para jóvenes que buscan conocer a Dios y crecer en comunidad.', 'recurring', 6, '19:00', 'Murcia 528, Corrientes, Argentina', true, true),
  ('Reunión general', 'reunion-general', 'Nuestra reunión familiar para adorar a Dios y compartir su Palabra.', 'recurring', 0, '19:00', 'Murcia 528, Corrientes, Argentina', true, true)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  day_of_week = excluded.day_of_week,
  starts_at = excluded.starts_at,
  location = excluded.location;
