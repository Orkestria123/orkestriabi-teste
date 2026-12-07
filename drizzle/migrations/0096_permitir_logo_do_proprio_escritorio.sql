DROP POLICY IF EXISTS "tenant_logos_read_authenticated" ON storage.objects;
CREATE POLICY "tenant_logos_read_authenticated" ON storage.objects
FOR SELECT TO authenticated USING (
  bucket_id = 'tenant-logos'
  AND (
    public.is_orkestria_admin()
    OR (storage.foldername(name))[1] = public.get_my_tenant_id()::text
  )
);