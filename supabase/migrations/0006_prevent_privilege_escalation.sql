-- 0006_prevent_privilege_escalation.sql
-- Refuerzo: solo Pastor puede asignar/quitar roles de sistema sensibles; admin no puede autoasignarse pastor.

create or replace function public.prevent_non_pastor_assigning_pastor()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_role_key text;
  actor_is_pastor boolean;
begin
  select key into target_role_key from public.roles where id = new.role_id;
  actor_is_pastor := public.has_role('pastor');

  if target_role_key = 'pastor' and not actor_is_pastor then
    raise exception 'Solo un Pastor activo puede asignar el rol Pastor';
  end if;

  -- Nadie puede asignarse a sí mismo el rol pastor mediante flujo normal
  if target_role_key = 'pastor' and new.user_id = auth.uid() and not actor_is_pastor then
    raise exception 'No está permitido autoasignarse el rol Pastor';
  end if;

  -- Solo pastor gestiona asignaciones de rol pastor en general
  if target_role_key = 'pastor' and not actor_is_pastor then
    raise exception 'Operación no permitida';
  end if;

  return new;
end;
$$;
