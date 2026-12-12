-- 0003_auth_rbac_functions_rls.sql

-- =========================
-- Auth profile bootstrap
-- =========================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.profiles.full_name),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================
-- RBAC helper functions
-- =========================
create or replace function public.has_role(role_key text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid()
      and r.key = role_key
  );
$$;

create or replace function public.has_permission(permission_key text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role_id = ur.role_id
    join public.permissions p on p.id = rp.permission_id
    where ur.user_id = auth.uid()
      and p.key = permission_key
  );
$$;

create or replace function public.has_permission_for_ministry(permission_key text, target_ministry_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role_id = ur.role_id
    join public.permissions p on p.id = rp.permission_id
    where ur.user_id = auth.uid()
      and p.key = permission_key
      and (ur.ministry_id is null or ur.ministry_id = target_ministry_id)
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role('pastor') or public.has_role('admin');
$$;

revoke all on function public.has_role(text) from public;
revoke all on function public.has_permission(text) from public;
revoke all on function public.has_permission_for_ministry(text, uuid) from public;
revoke all on function public.is_admin() from public;
grant execute on function public.has_role(text) to authenticated;
grant execute on function public.has_permission(text) to authenticated;
grant execute on function public.has_permission_for_ministry(text, uuid) to authenticated;
grant execute on function public.is_admin() to authenticated;

-- =========================
-- Safety guards
-- =========================
create or replace function public.prevent_last_pastor_removal()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  pastor_role_id uuid;
  pastor_count int;
  is_pastor_assignment boolean;
begin
  select id into pastor_role_id from public.roles where key = 'pastor';
  if pastor_role_id is null then
    return coalesce(new, old);
  end if;

  is_pastor_assignment := (coalesce(old.role_id, new.role_id) = pastor_role_id);
  if not is_pastor_assignment then
    return coalesce(new, old);
  end if;

  select count(*) into pastor_count from public.user_roles where role_id = pastor_role_id;
  if pastor_count <= 0 then
    raise exception 'No se puede dejar el sistema sin un Pastor activo';
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_prevent_last_pastor_removal on public.user_roles;
create trigger trg_prevent_last_pastor_removal
  after delete or update on public.user_roles
  for each row execute function public.prevent_last_pastor_removal();

create or replace function public.prevent_non_pastor_assigning_pastor()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  pastor_role_id uuid;
begin
  select id into pastor_role_id from public.roles where key = 'pastor';
  if pastor_role_id is null then
    return new;
  end if;

  if new.role_id = pastor_role_id and not public.has_role('pastor') then
    raise exception 'Solo un Pastor activo puede asignar el rol Pastor';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_non_pastor_assigning_pastor on public.user_roles;
create trigger trg_prevent_non_pastor_assigning_pastor
  before insert or update on public.user_roles
  for each row execute function public.prevent_non_pastor_assigning_pastor();

-- =========================
-- RLS enable
-- =========================
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.ministries enable row level security;
alter table public.people enable row level security;
alter table public.person_categories enable row level security;
alter table public.person_category_assignments enable row level security;
alter table public.consents enable row level security;
alter table public.prayer_requests enable row level security;
alter table public.site_settings enable row level security;
alter table public.pages enable row level security;
alter table public.page_sections enable row level security;
alter table public.announcements enable row level security;
alter table public.events enable row level security;
alter table public.gallery_items enable row level security;
alter table public.donation_settings enable row level security;
alter table public.devotionals enable row level security;
alter table public.devotional_reviews enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.notification_campaigns enable row level security;
alter table public.notification_deliveries enable row level security;
alter table public.audit_logs enable row level security;

-- Force RLS for sensitive tables (owner table owner bypass protection in normal use; service role still bypasses as intended server-side)
alter table public.prayer_requests force row level security;
alter table public.people force row level security;
alter table public.consents force row level security;
alter table public.audit_logs force row level security;

-- =========================
-- Profiles
-- =========================
drop policy if exists profiles_select_self_or_admin on public.profiles;
create policy profiles_select_self_or_admin on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.has_permission('people.read') or public.has_role('pastor') or public.has_role('admin'));

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.has_role('pastor'))
  with check (id = auth.uid() or public.has_role('pastor'));

-- =========================
-- RBAC tables
-- =========================
drop policy if exists roles_select_authenticated on public.roles;
create policy roles_select_authenticated on public.roles
  for select to authenticated
  using (true);

drop policy if exists roles_manage_pastor on public.roles;
create policy roles_manage_pastor on public.roles
  for all to authenticated
  using (public.has_permission('roles.manage') and public.has_role('pastor'))
  with check (public.has_permission('roles.manage') and public.has_role('pastor'));

drop policy if exists permissions_select_authenticated on public.permissions;
create policy permissions_select_authenticated on public.permissions
  for select to authenticated
  using (true);

drop policy if exists permissions_manage_pastor on public.permissions;
create policy permissions_manage_pastor on public.permissions
  for all to authenticated
  using (public.has_permission('roles.manage') and public.has_role('pastor'))
  with check (public.has_permission('roles.manage') and public.has_role('pastor'));

drop policy if exists role_permissions_select_authenticated on public.role_permissions;
create policy role_permissions_select_authenticated on public.role_permissions
  for select to authenticated
  using (true);

drop policy if exists role_permissions_manage_pastor on public.role_permissions;
create policy role_permissions_manage_pastor on public.role_permissions
  for all to authenticated
  using (public.has_permission('roles.manage') and public.has_role('pastor'))
  with check (public.has_permission('roles.manage') and public.has_role('pastor'));

drop policy if exists user_roles_select_self_or_manager on public.user_roles;
create policy user_roles_select_self_or_manager on public.user_roles
  for select to authenticated
  using (user_id = auth.uid() or public.has_permission('roles.manage') or public.has_role('pastor') or public.has_role('admin'));

drop policy if exists user_roles_manage_pastor on public.user_roles;
create policy user_roles_manage_pastor on public.user_roles
  for insert to authenticated
  with check (public.has_permission('roles.manage') and public.has_role('pastor'));

drop policy if exists user_roles_update_pastor on public.user_roles;
create policy user_roles_update_pastor on public.user_roles
  for update to authenticated
  using (public.has_permission('roles.manage') and public.has_role('pastor'))
  with check (public.has_permission('roles.manage') and public.has_role('pastor'));

drop policy if exists user_roles_delete_pastor on public.user_roles;
create policy user_roles_delete_pastor on public.user_roles
  for delete to authenticated
  using (public.has_permission('roles.manage') and public.has_role('pastor'));

-- =========================
-- Ministries
-- =========================
drop policy if exists ministries_select_authenticated on public.ministries;
create policy ministries_select_authenticated on public.ministries
  for select to authenticated
  using (true);

drop policy if exists ministries_manage on public.ministries;
create policy ministries_manage on public.ministries
  for all to authenticated
  using (public.has_permission('site_settings.manage') or public.has_role('pastor') or public.has_role('admin'))
  with check (public.has_permission('site_settings.manage') or public.has_role('pastor') or public.has_role('admin'));

-- =========================
-- People (PRIVATE)
-- =========================
drop policy if exists people_select_authorized on public.people;
create policy people_select_authorized on public.people
  for select to authenticated
  using (
    public.has_permission('people.read')
    and (public.is_admin() or public.has_role('pastor') or ministry_id is null or public.has_permission_for_ministry('people.read', ministry_id))
  );

drop policy if exists people_insert_authorized on public.people;
create policy people_insert_authorized on public.people
  for insert to authenticated
  with check (
    public.has_permission('people.create')
    and (public.is_admin() or public.has_role('pastor') or ministry_id is null or public.has_permission_for_ministry('people.create', ministry_id))
  );

drop policy if exists people_update_authorized on public.people;
create policy people_update_authorized on public.people
  for update to authenticated
  using (
    public.has_permission('people.update')
    and (public.is_admin() or public.has_role('pastor') or ministry_id is null or public.has_permission_for_ministry('people.update', ministry_id))
  )
  with check (
    public.has_permission('people.update')
    and (public.is_admin() or public.has_role('pastor') or ministry_id is null or public.has_permission_for_ministry('people.update', ministry_id))
  );

drop policy if exists people_delete_admin on public.people;
create policy people_delete_admin on public.people
  for delete to authenticated
  using (public.has_role('pastor') or public.has_role('admin'));

drop policy if exists person_categories_select_auth on public.person_categories;
create policy person_categories_select_auth on public.person_categories for select to authenticated using (true);
drop policy if exists person_categories_manage on public.person_categories;
create policy person_categories_manage on public.person_categories for all to authenticated
  using (public.has_permission('people.update') or public.is_admin())
  with check (public.has_permission('people.update') or public.is_admin());

drop policy if exists person_category_assignments_select_auth on public.person_category_assignments;
create policy person_category_assignments_select_auth on public.person_category_assignments for select to authenticated
  using (public.has_permission('people.read'));
drop policy if exists person_category_assignments_manage on public.person_category_assignments;
create policy person_category_assignments_manage on public.person_category_assignments for all to authenticated
  using (public.has_permission('people.update') or public.is_admin())
  with check (public.has_permission('people.update') or public.is_admin());

drop policy if exists consents_select_auth on public.consents;
create policy consents_select_auth on public.consents for select to authenticated
  using (public.has_permission('people.read') or public.has_permission('notifications.manage') or public.is_admin());
drop policy if exists consents_manage on public.consents;
create policy consents_manage on public.consents for all to authenticated
  using (public.has_permission('people.update') or public.has_permission('notifications.manage') or public.is_admin())
  with check (public.has_permission('people.update') or public.has_permission('notifications.manage') or public.is_admin());

-- =========================
-- PRAYER REQUESTS (STRICT PRIVATE)
-- No anon/authenticated public insert policy: inserts go through server endpoint using service role after validation/rate-limit.
-- =========================
drop policy if exists prayer_requests_select_authorized on public.prayer_requests;
create policy prayer_requests_select_authorized on public.prayer_requests
  for select to authenticated
  using (public.has_permission('prayer_requests.read'));

drop policy if exists prayer_requests_insert_authorized on public.prayer_requests;
create policy prayer_requests_insert_authorized on public.prayer_requests
  for insert to authenticated
  with check (public.has_permission('prayer_requests.create') or public.has_permission('prayer_requests.read'));

drop policy if exists prayer_requests_update_authorized on public.prayer_requests;
create policy prayer_requests_update_authorized on public.prayer_requests
  for update to authenticated
  using (public.has_permission('prayer_requests.read'))
  with check (public.has_permission('prayer_requests.read'));

drop policy if exists prayer_requests_delete_pastor on public.prayer_requests;
create policy prayer_requests_delete_pastor on public.prayer_requests
  for delete to authenticated
  using (public.has_role('pastor') or public.is_admin());

-- =========================
-- Public content
-- =========================
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings for select to anon, authenticated using (true);
drop policy if exists site_settings_manage on public.site_settings;
create policy site_settings_manage on public.site_settings for all to authenticated
  using (public.has_permission('site_settings.manage') or public.is_admin())
  with check (public.has_permission('site_settings.manage') or public.is_admin());

drop policy if exists pages_public_read on public.pages;
create policy pages_public_read on public.pages for select to anon, authenticated using (status = 'published');
drop policy if exists pages_manage on public.pages;
create policy pages_manage on public.pages for all to authenticated
  using (public.has_permission('pages.manage') or public.is_admin())
  with check (public.has_permission('pages.manage') or public.is_admin());

drop policy if exists page_sections_public_read on public.page_sections;
create policy page_sections_public_read on public.page_sections for select to anon, authenticated
  using (is_visible = true and exists (select 1 from public.pages p where p.id = page_id and p.status = 'published'));
drop policy if exists page_sections_manage on public.page_sections;
create policy page_sections_manage on public.page_sections for all to authenticated
  using (public.has_permission('pages.manage') or public.is_admin())
  with check (public.has_permission('pages.manage') or public.is_admin());

drop policy if exists announcements_public_read on public.announcements;
create policy announcements_public_read on public.announcements for select to anon, authenticated
  using (status = 'published' and (published_at is null or published_at <= now()));
drop policy if exists announcements_manage on public.announcements;
create policy announcements_manage on public.announcements for all to authenticated
  using (public.has_permission('announcements.manage') or public.is_admin())
  with check (public.has_permission('announcements.manage') or public.is_admin());

drop policy if exists events_public_read on public.events;
create policy events_public_read on public.events for select to anon, authenticated using (is_published = true);
drop policy if exists events_manage on public.events;
create policy events_manage on public.events for all to authenticated
  using (public.has_permission('events.manage') or public.is_admin())
  with check (public.has_permission('events.manage') or public.is_admin());

drop policy if exists gallery_public_read on public.gallery_items;
create policy gallery_public_read on public.gallery_items for select to anon, authenticated using (is_published = true);
drop policy if exists gallery_manage on public.gallery_items;
create policy gallery_manage on public.gallery_items for all to authenticated
  using (public.has_permission('gallery.manage') or public.is_admin())
  with check (public.has_permission('gallery.manage') or public.is_admin());

drop policy if exists donation_settings_public_read on public.donation_settings;
create policy donation_settings_public_read on public.donation_settings for select to anon, authenticated using (true);
drop policy if exists donation_settings_manage on public.donation_settings;
create policy donation_settings_manage on public.donation_settings for all to authenticated
  using (public.has_permission('donations_settings.manage') or public.is_admin())
  with check (public.has_permission('donations_settings.manage') or public.is_admin());

-- =========================
-- Devotionals
-- =========================
drop policy if exists devotionals_public_read on public.devotionals;
create policy devotionals_public_read on public.devotionals for select to anon, authenticated
  using (status = 'published' and (published_at is null or published_at <= now()));

drop policy if exists devotionals_select_auth on public.devotionals;
create policy devotionals_select_auth on public.devotionals for select to authenticated
  using (
    public.has_permission('devotionals.create') or public.has_permission('devotionals.review')
    or public.has_permission('devotionals.publish') or public.is_admin()
  );

drop policy if exists devotionals_insert on public.devotionals;
create policy devotionals_insert on public.devotionals for insert to authenticated
  with check (public.has_permission('devotionals.create') or public.has_permission('devotionals.publish') or public.is_admin());

drop policy if exists devotionals_update on public.devotionals;
create policy devotionals_update on public.devotionals for update to authenticated
  using (public.has_permission('devotionals.create') or public.has_permission('devotionals.review') or public.has_permission('devotionals.publish') or public.is_admin())
  with check (public.has_permission('devotionals.create') or public.has_permission('devotionals.review') or public.has_permission('devotionals.publish') or public.is_admin());

drop policy if exists devotionals_delete on public.devotionals;
create policy devotionals_delete on public.devotionals for delete to authenticated
  using (public.has_permission('devotionals.publish') or public.is_admin());

drop policy if exists devotional_reviews_select on public.devotional_reviews;
create policy devotional_reviews_select on public.devotional_reviews for select to authenticated
  using (public.has_permission('devotionals.review') or public.has_permission('devotionals.publish') or public.is_admin());
drop policy if exists devotional_reviews_insert on public.devotional_reviews;
create policy devotional_reviews_insert on public.devotional_reviews for insert to authenticated
  with check (public.has_permission('devotionals.review') or public.has_permission('devotionals.publish') or public.is_admin());

-- =========================
-- Notifications / audit
-- =========================
drop policy if exists notification_preferences_select on public.notification_preferences;
create policy notification_preferences_select on public.notification_preferences for select to authenticated
  using (public.has_permission('notifications.manage') or public.is_admin() or profile_id = auth.uid());
drop policy if exists notification_preferences_manage on public.notification_preferences;
create policy notification_preferences_manage on public.notification_preferences for all to authenticated
  using (public.has_permission('notifications.manage') or public.is_admin() or profile_id = auth.uid())
  with check (public.has_permission('notifications.manage') or public.is_admin() or profile_id = auth.uid());

drop policy if exists push_subscriptions_select on public.push_subscriptions;
create policy push_subscriptions_select on public.push_subscriptions for select to authenticated
  using (public.has_permission('notifications.manage') or public.is_admin() or profile_id = auth.uid());
drop policy if exists push_subscriptions_manage on public.push_subscriptions;
create policy push_subscriptions_manage on public.push_subscriptions for all to authenticated
  using (public.has_permission('notifications.manage') or public.is_admin() or profile_id = auth.uid())
  with check (public.has_permission('notifications.manage') or public.is_admin() or profile_id = auth.uid());

drop policy if exists notification_campaigns_manage on public.notification_campaigns;
create policy notification_campaigns_manage on public.notification_campaigns for all to authenticated
  using (public.has_permission('notifications.manage') or public.is_admin())
  with check (public.has_permission('notifications.manage') or public.is_admin());
drop policy if exists notification_campaigns_select on public.notification_campaigns;
create policy notification_campaigns_select on public.notification_campaigns for select to authenticated
  using (public.has_permission('notifications.manage') or public.is_admin());

drop policy if exists notification_deliveries_select on public.notification_deliveries;
create policy notification_deliveries_select on public.notification_deliveries for select to authenticated
  using (public.has_permission('notifications.manage') or public.is_admin());
drop policy if exists notification_deliveries_manage on public.notification_deliveries;
create policy notification_deliveries_manage on public.notification_deliveries for all to authenticated
  using (public.has_permission('notifications.manage') or public.is_admin())
  with check (public.has_permission('notifications.manage') or public.is_admin());

drop policy if exists audit_logs_select on public.audit_logs;
create policy audit_logs_select on public.audit_logs for select to authenticated
  using (public.has_permission('audit_logs.read') or public.has_role('pastor'));
drop policy if exists audit_logs_insert on public.audit_logs;
create policy audit_logs_insert on public.audit_logs for insert to authenticated
  with check (auth.uid() is not null);
-- no update/delete policies: append-only for normal roles
