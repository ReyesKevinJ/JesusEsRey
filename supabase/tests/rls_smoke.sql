-- supabase/tests/rls_smoke.sql
-- Smoke tests de RLS (ejecutar en SQL editor/psql con rol postgres; usa set local role).
-- NO ejecuta en producción automáticamente. Verifica deny-by-default y acceso privado.

begin;

-- Setup: crear usuarios fake en auth.users/profiles
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000001', 'pastor@example.test'),
  ('00000000-0000-0000-0000-000000000002', 'admin@example.test'),
  ('00000000-0000-0000-0000-000000000003', 'collab@example.test')
on conflict (id) do nothing;

insert into public.profiles (id, email, full_name) values
  ('00000000-0000-0000-0000-000000000001', 'pastor@example.test', 'Pastor Test'),
  ('00000000-0000-0000-0000-000000000002', 'admin@example.test', 'Admin Test'),
  ('00000000-0000-0000-0000-000000000003', 'collab@example.test', 'Colab Test')
on conflict (id) do nothing;

insert into public.user_roles (user_id, role_id)
select '00000000-0000-0000-0000-000000000001', id from public.roles where key = 'pastor'
on conflict do nothing;
insert into public.user_roles (user_id, role_id)
select '00000000-0000-0000-0000-000000000002', id from public.roles where key = 'admin'
on conflict do nothing;
insert into public.user_roles (user_id, role_id)
select '00000000-0000-0000-0000-000000000003', id from public.roles where key = 'collaborator'
on conflict do nothing;

-- Dato sensible de prueba (insertado como postgres/service context)
insert into public.prayer_requests (name, request_text, consent_privacy)
values ('Persona Test', 'Pedido confidencial de prueba', true);

-- 1) Anon NO puede leer peticiones
set local role anon;
do $$
declare c int;
begin
  select count(*) into c from public.prayer_requests;
  if c <> 0 then raise exception 'FALLO: anon pudo leer prayer_requests (%)', c; end if;
end $$;

-- 2) Colaborador autenticado NO puede leer peticiones (no tiene prayer_requests.read)
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000003';
set local request.jwt.claim.role = 'authenticated';
do $$
declare c int;
begin
  select count(*) into c from public.prayer_requests;
  if c <> 0 then raise exception 'FALLO: colaborador pudo leer prayer_requests (%)', c; end if;
end $$;

-- 3) Admin NO puede leer peticiones (no tiene prayer_requests.read)
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
do $$
declare c int;
begin
  select count(*) into c from public.prayer_requests;
  if c <> 0 then raise exception 'FALLO: admin pudo leer prayer_requests (%)', c; end if;
end $$;

-- 4) Pastor SÍ puede leer peticiones
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
do $$
declare c int;
begin
  select count(*) into c from public.prayer_requests;
  if c < 1 then raise exception 'FALLO: pastor no pudo leer prayer_requests'; end if;
end $$;

-- 5) Anon SÍ puede leer contenido público publicado
set local role anon;
do $$
declare c int;
begin
  select count(*) into c from public.events where is_published = true;
  if c < 1 then raise exception 'FALLO: anon no pudo leer eventos publicados'; end if;
end $$;

reset role;
rollback; -- no dejar datos de prueba
