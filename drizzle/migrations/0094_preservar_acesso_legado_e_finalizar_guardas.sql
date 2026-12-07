CREATE OR REPLACE FUNCTION public.pode_ler_empresa(_company_id uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE _tenant uuid; _papel public.app_role;
BEGIN
  IF _company_id IS NULL THEN RETURN false; END IF;
  IF public.is_orkestria_admin() THEN RETURN true; END IF;
  SELECT c.tenant_id INTO _tenant FROM public.companies c WHERE c.id = _company_id;
  IF _tenant IS NULL OR _tenant IS DISTINCT FROM public.get_my_tenant_id() THEN RETURN false; END IF;
  _papel := public.papel_no_tenant(_tenant);
  IF _papel = 'client' THEN
    RETURN public.get_my_company_id() = _company_id OR EXISTS (
      SELECT 1 FROM public.usuario_empresas ue
       WHERE ue.user_id = auth.uid() AND ue.company_id = _company_id
    );
  END IF;
  RETURN _papel = 'tenant_admin';
END;
$$;

DROP POLICY IF EXISTS "dre_linhas_escrita" ON public.dre_linhas_config;
CREATE POLICY "dre_linhas_escrita" ON public.dre_linhas_config
FOR ALL TO authenticated
USING (public.pode_gerenciar_tenant(tenant_id))
WITH CHECK (public.pode_gerenciar_tenant(tenant_id));

DO $$
DECLARE _def text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname='public' AND p.proname='atualizar_plano_padrao';
  _def := replace(_def,
    'public.is_orkestria_admin() OR public.get_my_tenant_id() = _tenant_id',
    'public.pode_gerenciar_tenant(_tenant_id)');
  EXECUTE _def;
  SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname='public' AND p.proname='apagar_lote_plano_contas';
  _def := replace(_def,
    'public.is_orkestria_admin() OR public.get_my_tenant_id() IS NOT DISTINCT FROM _tenant_id',
    'public.pode_gerenciar_tenant(_tenant_id)');
  EXECUTE _def;
END;
$$;