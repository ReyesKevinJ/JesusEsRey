-- 0002_devotionals_notifications_audit.sql

-- =========================
-- Devotionals
-- =========================
create table if not exists public.devotionals (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  bible_reference text,
  body text not null,
  prayer text,
  image_url text,
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'pending_review', 'approved', 'scheduled', 'published', 'rejected', 'archived')),
  author_name text,
  source text not null default 'manual',
  scheduled_for timestamptz,
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  published_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists devotionals_status_idx on public.devotionals(status, scheduled_for desc, published_at desc);

create table if not exists public.devotional_reviews (
  id uuid primary key default gen_random_uuid(),
  devotional_id uuid not null references public.devotionals(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('submitted', 'approved', 'rejected', 'published', 'unpublished', 'comment')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists devotional_reviews_devotional_id_idx on public.devotional_reviews(devotional_id, created_at desc);

-- =========================
-- Notifications
-- =========================
create table if not exists public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  person_id uuid references public.people(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade,
  channel text not null check (channel in ('email', 'whatsapp', 'push')),
  topic text not null check (topic in ('devotionals', 'events', 'announcements', 'general')),
  enabled boolean not null default false,
  consent_id uuid references public.consents(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notification_preferences_owner_present check (person_id is not null or profile_id is not null)
);

create index if not exists notification_preferences_owner_idx on public.notification_preferences(person_id, profile_id, channel, topic);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  person_id uuid references public.people(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  is_active boolean not null default true,
  consent_id uuid references public.consents(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_seen_at timestamptz
);

create table if not exists public.notification_campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  channel text not null check (channel in ('email', 'whatsapp', 'push')),
  topic text not null check (topic in ('devotionals', 'events', 'announcements', 'general')),
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'sending', 'sent', 'failed', 'cancelled')),
  subject text,
  body text not null,
  payload jsonb not null default '{}'::jsonb,
  audience_filter jsonb not null default '{}'::jsonb,
  scheduled_for timestamptz,
  sent_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notification_campaigns_status_idx on public.notification_campaigns(status, scheduled_for desc);

create table if not exists public.notification_deliveries (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.notification_campaigns(id) on delete cascade,
  channel text not null check (channel in ('email', 'whatsapp', 'push')),
  recipient_type text not null default 'person' check (recipient_type in ('person', 'profile', 'subscription')),
  recipient_id uuid,
  recipient_address text, -- email/phone/endpoint hash o valor mínimo necesario
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'skipped')),
  provider text,
  provider_message_id text,
  error_summary text,
  idempotency_key text not null unique,
  attempt_count int not null default 0,
  last_attempt_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notification_deliveries_campaign_idx on public.notification_deliveries(campaign_id, status);

-- =========================
-- Audit log
-- =========================
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  severity text not null default 'info' check (severity in ('info', 'warning', 'critical')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_at_idx on public.audit_logs(created_at desc);
create index if not exists audit_logs_entity_idx on public.audit_logs(entity_type, entity_id);

-- =========================
-- updated_at triggers
-- =========================
drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists set_roles_updated_at on public.roles;
create trigger set_roles_updated_at before update on public.roles for each row execute function public.set_updated_at();
drop trigger if exists set_ministries_updated_at on public.ministries;
create trigger set_ministries_updated_at before update on public.ministries for each row execute function public.set_updated_at();
drop trigger if exists set_people_updated_at on public.people;
create trigger set_people_updated_at before update on public.people for each row execute function public.set_updated_at();
drop trigger if exists set_prayer_requests_updated_at on public.prayer_requests;
create trigger set_prayer_requests_updated_at before update on public.prayer_requests for each row execute function public.set_updated_at();
drop trigger if exists set_site_settings_updated_at on public.site_settings;
create trigger set_site_settings_updated_at before update on public.site_settings for each row execute function public.set_updated_at();
drop trigger if exists set_pages_updated_at on public.pages;
create trigger set_pages_updated_at before update on public.pages for each row execute function public.set_updated_at();
drop trigger if exists set_page_sections_updated_at on public.page_sections;
create trigger set_page_sections_updated_at before update on public.page_sections for each row execute function public.set_updated_at();
drop trigger if exists set_announcements_updated_at on public.announcements;
create trigger set_announcements_updated_at before update on public.announcements for each row execute function public.set_updated_at();
drop trigger if exists set_events_updated_at on public.events;
create trigger set_events_updated_at before update on public.events for each row execute function public.set_updated_at();
drop trigger if exists set_gallery_items_updated_at on public.gallery_items;
create trigger set_gallery_items_updated_at before update on public.gallery_items for each row execute function public.set_updated_at();
drop trigger if exists set_donation_settings_updated_at on public.donation_settings;
create trigger set_donation_settings_updated_at before update on public.donation_settings for each row execute function public.set_updated_at();
drop trigger if exists set_devotionals_updated_at on public.devotionals;
create trigger set_devotionals_updated_at before update on public.devotionals for each row execute function public.set_updated_at();
drop trigger if exists set_notification_preferences_updated_at on public.notification_preferences;
create trigger set_notification_preferences_updated_at before update on public.notification_preferences for each row execute function public.set_updated_at();
drop trigger if exists set_push_subscriptions_updated_at on public.push_subscriptions;
create trigger set_push_subscriptions_updated_at before update on public.push_subscriptions for each row execute function public.set_updated_at();
drop trigger if exists set_notification_campaigns_updated_at on public.notification_campaigns;
create trigger set_notification_campaigns_updated_at before update on public.notification_campaigns for each row execute function public.set_updated_at();
