DROP POLICY IF EXISTS "tenant_logos_read_authenticated" ON storage.objects;
CREATE POLICY "tenant_logos_read_authenticated" ON storage.objects
FOR SELECT TO authenticated USING (
  bucket_id = 'tenant-logos' AND EXISTS (
    SELECT 1 FROM public.tenants t WHERE t.logo_url = name
      AND (public.is_orkestria_admin() OR t.id = public.get_my_tenant_id())
  )
);

DROP POLICY IF EXISTS "relatorios escritorio escreve" ON storage.objects;
CREATE POLICY "relatorios escritorio escreve" ON storage.objects
FOR ALL TO authenticated USING (
  bucket_id = 'relatorios'
  AND public.pode_gerenciar_empresa(((storage.foldername(name))[2])::uuid)
  AND (storage.foldername(name))[1] = (
    SELECT c.tenant_id::text FROM public.companies c
     WHERE c.id = ((storage.foldername(name))[2])::uuid
  )
) WITH CHECK (
  bucket_id = 'relatorios'
  AND public.pode_gerenciar_empresa(((storage.foldername(name))[2])::uuid)
  AND (storage.foldername(name))[1] = (
    SELECT c.tenant_id::text FROM public.companies c
     WHERE c.id = ((storage.foldername(name))[2])::uuid
  )
);

DROP POLICY IF EXISTS "escritorio gerencia relatorios" ON public.relatorios_executivos;
CREATE POLICY "escritorio gerencia relatorios" ON public.relatorios_executivos
FOR ALL TO authenticated
USING (public.pode_gerenciar_empresa(company_id))
WITH CHECK (public.pode_gerenciar_empresa(company_id));
DROP POLICY IF EXISTS "escritorio gerencia modelo" ON public.relatorio_modelos;
CREATE POLICY "escritorio gerencia modelo" ON public.relatorio_modelos
FOR ALL TO authenticated
USING (public.pode_gerenciar_tenant(tenant_id))
WITH CHECK (public.pode_gerenciar_tenant(tenant_id));
DROP POLICY IF EXISTS "escritorio gerencia envios" ON public.relatorio_envios;
CREATE POLICY "escritorio gerencia envios" ON public.relatorio_envios
FOR ALL TO authenticated
USING (public.pode_gerenciar_tenant(tenant_id))
WITH CHECK (public.pode_gerenciar_tenant(tenant_id));