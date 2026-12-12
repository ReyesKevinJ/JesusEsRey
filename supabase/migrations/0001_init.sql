-- 0001_init.sql
-- Jesús es Rey - esquema inicial (Fase 2)
-- Principios: deny-by-default RLS, service role solo en servidor, sin acceso público a datos privados.

create extension if not exists pgcrypto;

-- =========================
-- Helpers
-- =========================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================
-- RBAC
-- =========================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  description text,
  is_system boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint roles_key_format check (key ~ '^[a-z][a-z0-9_]*$')
);

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  description text not null,
  created_at timestamptz not null default now(),
  constraint permissions_key_format check (key ~ '^[a-z][a-z0-9_.]*$')
);

create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (role_id, permission_id)
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  ministry_id uuid null, -- FK added after ministries table
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(id),
  constraint user_roles_unique_global unique nulls not distinct (user_id, role_id, ministry_id)
);

create index if not exists user_roles_user_id_idx on public.user_roles(user_id);
create index if not exists user_roles_role_id_idx on public.user_roles(role_id);

-- =========================
-- Ministries / People
-- =========================
create table if not exists public.ministries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_roles
  add constraint user_roles_ministry_id_fkey
  foreign key (ministry_id) references public.ministries(id) on delete cascade;

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text,
  email text,
  address text,
  birth_date date,
  first_visit_date date,
  notes text, -- interno, no público
  ministry_id uuid references public.ministries(id) on delete set null,
  responsible_user_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint people_contact_present check (phone is not null or email is not null or full_name is not null)
);

create index if not exists people_ministry_id_idx on public.people(ministry_id);
create index if not exists people_responsible_user_id_idx on public.people(responsible_user_id);
create index if not exists people_full_name_idx on public.people(full_name);

create table if not exists public.person_categories (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.person_category_assignments (
  person_id uuid not null references public.people(id) on delete cascade,
  category_id uuid not null references public.person_categories(id) on delete cascade,
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(id) on delete set null,
  primary key (person_id, category_id)
);

create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  person_id uuid references public.people(id) on delete cascade,
  channel text not null check (channel in ('email', 'whatsapp', 'push', 'contact')),
  scope text not null,
  granted boolean not null,
  policy_version text not null default 'v1',
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  source text not null default 'web',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists consents_person_id_idx on public.consents(person_id);
create index if not exists consents_channel_idx on public.consents(channel);

-- =========================
-- Prayer requests (PRIVATE - SENSITIVE)
-- =========================
create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  name text,
  contact text,
  request_text text not null,
  is_anonymous boolean not null default false,
  share_identity boolean not null default false,
  consent_privacy boolean not null default false,
  source text not null default 'web',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint prayer_requests_text_len check (char_length(request_text) between 5 and 5000)
);

create index if not exists prayer_requests_created_at_idx on public.prayer_requests(created_at desc);

-- =========================
-- CMS / Public content
-- =========================
create table if not exists public.site_settings (
  id boolean primary key default true check (id = true),
  church_name text not null default 'Jesús es Rey',
  tagline text not null default 'Donde Cristo reina, ocurren milagros',
  address text not null default 'Murcia 528, Corrientes, Argentina',
  city text not null default 'Corrientes',
  country text not null default 'Argentina',
  instagram_url text not null default 'https://www.instagram.com/iglesiajesusesrey/',
  whatsapp_channel_url text not null default 'https://whatsapp.com/channel/0029VbBWjZIInlqQweShp22x',
  contact_email text,
  contact_phone text,
  map_url text,
  timezone text not null default 'America/Argentina/Cordoba',
  theme_primary text not null default '#A91F26',
  theme_accent text not null default '#F2DDB7',
  logo_url text not null default '/brand/logo-jesus-es-rey.png',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  seo_title text,
  seo_description text,
  social_image_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages(id) on delete cascade,
  key text not null,
  type text not null,
  title text,
  content jsonb not null default '{}'::jsonb,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (page_id, key)
);

create index if not exists page_sections_page_id_idx on public.page_sections(page_id, sort_order);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  body text not null,
  excerpt text,
  image_url text,
  is_urgent boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published', 'archived')),
  published_at timestamptz,
  scheduled_for timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists announcements_status_published_idx on public.announcements(status, published_at desc);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  event_type text not null default 'special' check (event_type in ('recurring', 'special')),
  day_of_week int check (day_of_week between 0 and 6), -- 0=domingo
  starts_at time,
  ends_at time,
  start_datetime timestamptz,
  end_datetime timestamptz,
  recurrence_rule text, -- RRULE simple o texto controlado
  location text not null default 'Murcia 528, Corrientes, Argentina',
  image_url text,
  is_published boolean not null default true,
  is_featured boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_published_idx on public.events(is_published, event_type, start_datetime);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text,
  description text,
  media_type text not null check (media_type in ('image', 'video', 'instagram')),
  media_url text,
  storage_path text,
  thumbnail_url text,
  instagram_url text,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  sort_order int not null default 0,
  taken_at date,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint gallery_source_present check (media_url is not null or storage_path is not null or instagram_url is not null)
);

create index if not exists gallery_published_idx on public.gallery_items(is_published, is_featured, sort_order);

create table if not exists public.donation_settings (
  id boolean primary key default true check (id = true),
  is_enabled boolean not null default false,
  alias text,
  holder_name text,
  bank_name text,
  cbu_cvu text, -- opcional, sensible operacionalmente; no exponer si no se desea
  instructions text,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
