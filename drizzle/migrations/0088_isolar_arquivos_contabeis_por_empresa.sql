DROP POLICY IF EXISTS "Tenant admins manage own sped objects" ON storage.objects;
CREATE POLICY "Tenant admins manage own sped objects" ON storage.objects
FOR ALL TO authenticated USING (
  bucket_id = 'sped-files'
  AND public.pode_gerenciar_empresa(((storage.foldername(name))[2])::uuid)
  AND (storage.foldername(name))[1] = (
    SELECT c.tenant_id::text FROM public.companies c
     WHERE c.id = ((storage.foldername(name))[2])::uuid
  )
) WITH CHECK (
  bucket_id = 'sped-files'
  AND public.pode_gerenciar_empresa(((storage.foldername(name))[2])::uuid)
  AND (storage.foldername(name))[1] = (
    SELECT c.tenant_id::text FROM public.companies c
     WHERE c.id = ((storage.foldername(name))[2])::uuid
  )
);

DROP POLICY IF EXISTS "Clients read own company sped objects" ON storage.objects;
CREATE POLICY "Clients read own company sped objects" ON storage.objects
FOR SELECT TO authenticated USING (
  bucket_id = 'sped-files'
  AND public.pode_ler_empresa(((storage.foldername(name))[2])::uuid)
  AND (storage.foldername(name))[1] = (
    SELECT c.tenant_id::text FROM public.companies c
     WHERE c.id = ((storage.foldername(name))[2])::uuid
  )
);