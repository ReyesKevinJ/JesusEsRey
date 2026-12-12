-- 0005_public_prayer_request_rpc.sql
-- Inserción pública de pedidos de oración mediante RPC con validación server-side.
-- La tabla prayer_requests NO tiene policy INSERT para anon/authenticated.

create or replace function public.submit_prayer_request(
  p_name text,
  p_contact text,
  p_request_text text,
  p_share_identity boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_name text := nullif(trim(p_name), '');
  v_contact text := nullif(trim(p_contact), '');
  v_text text := trim(coalesce(p_request_text, ''));
begin
  if char_length(v_text) < 5 or char_length(v_text) > 5000 then
    raise exception 'El pedido de oración debe tener entre 5 y 5000 caracteres';
  end if;
  if v_name is not null and char_length(v_name) > 120 then
    raise exception 'Nombre demasiado largo';
  end if;
  if v_contact is not null and char_length(v_contact) > 200 then
    raise exception 'Contacto demasiado largo';
  end if;

  insert into public.prayer_requests (name, contact, request_text, is_anonymous, share_identity, consent_privacy, source)
  values (v_name, v_contact, v_text, v_name is null, coalesce(p_share_identity, false), true, 'web')
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.submit_prayer_request(text, text, text, boolean) from public;
grant execute on function public.submit_prayer_request(text, text, text, boolean) to anon, authenticated;
