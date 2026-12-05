DROP POLICY IF EXISTS "perfil_imagens_insert" ON storage.objects;
CREATE POLICY "perfil_imagens_insert" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'perfil-imagens' AND (
  public.is_orkestria_admin() OR public.pode_gerenciar_tenant(((storage.foldername(name))[1])::uuid)
));

DROP POLICY IF EXISTS "perfil_imagens_update" ON storage.objects;
CREATE POLICY "perfil_imagens_update" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'perfil-imagens' AND (
  public.is_orkestria_admin() OR public.pode_gerenciar_tenant(((storage.foldername(name))[1])::uuid)
)) WITH CHECK (bucket_id = 'perfil-imagens' AND (
  public.is_orkestria_admin() OR public.pode_gerenciar_tenant(((storage.foldername(name))[1])::uuid)
));

DROP POLICY IF EXISTS "perfil_imagens_delete" ON storage.objects;
CREATE POLICY "perfil_imagens_delete" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'perfil-imagens' AND (
  public.is_orkestria_admin() OR public.pode_gerenciar_tenant(((storage.foldername(name))[1])::uuid)
));