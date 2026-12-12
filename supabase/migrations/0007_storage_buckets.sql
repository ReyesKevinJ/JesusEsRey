-- 0007_storage_buckets.sql
-- Buckets de Storage. Ejecutar en Supabase (requiere extensión/storage schema disponible).

insert into storage.buckets (id, name, public)
values
  ('public-media', 'public-media', true),
  ('private-documents', 'private-documents', false)
on conflict (id) do nothing;

-- Lectura pública de media pública
drop policy if exists public_media_read on storage.objects;
create policy public_media_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'public-media');

-- Gestión de media pública solo con permisos
drop policy if exists public_media_insert on storage.objects;
create policy public_media_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'public-media'
    and (public.has_permission('gallery.manage') or public.has_permission('pages.manage') or public.has_permission('site_settings.manage') or public.is_admin())
  );

drop policy if exists public_media_update on storage.objects;
create policy public_media_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'public-media'
    and (public.has_permission('gallery.manage') or public.has_permission('pages.manage') or public.has_permission('site_settings.manage') or public.is_admin())
  );

drop policy if exists public_media_delete on storage.objects;
create policy public_media_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'public-media'
    and (public.has_permission('gallery.manage') or public.has_permission('pages.manage') or public.has_permission('site_settings.manage') or public.is_admin())
  );

-- Documentos privados: solo admin/pastor (o permisos futuros específicos)
drop policy if exists private_documents_read on storage.objects;
create policy private_documents_read on storage.objects
  for select to authenticated
  using (bucket_id = 'private-documents' and (public.is_admin() or public.has_role('pastor')));

drop policy if exists private_documents_write on storage.objects;
create policy private_documents_write on storage.objects
  for insert to authenticated
  with check (bucket_id = 'private-documents' and (public.is_admin() or public.has_role('pastor')));

drop policy if exists private_documents_update on storage.objects;
create policy private_documents_update on storage.objects
  for update to authenticated
  using (bucket_id = 'private-documents' and (public.is_admin() or public.has_role('pastor')));

drop policy if exists private_documents_delete on storage.objects;
create policy private_documents_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'private-documents' and (public.is_admin() or public.has_role('pastor')));
