CREATE OR REPLACE FUNCTION public.pode_ler_escopo(_tenant_id uuid, _company_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT CASE
    WHEN _tenant_id IS NULL THEN false
    WHEN _company_id IS NULL THEN public.pode_gerenciar_tenant(_tenant_id)
    ELSE public.pode_ler_empresa(_company_id) AND EXISTS (
      SELECT 1 FROM public.companies c WHERE c.id = _company_id AND c.tenant_id = _tenant_id
    )
  END;
$$;
REVOKE EXECUTE ON FUNCTION public.pode_ler_escopo(uuid,uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.pode_ler_escopo(uuid,uuid) TO authenticated, service_role;

DO $$
DECLARE _nome text; _def text;
BEGIN
  FOREACH _nome IN ARRAY ARRAY[
    'dfc_efetivo','dfc_exportar','dfc_exportar_contas','dfc_analiticas_sem_codigo',
    'dfc_cobertura','dfc_sinteticas_pendentes'
  ] LOOP
    SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
     WHERE n.nspname='public' AND p.proname=_nome;
    IF _def IS NULL THEN RAISE EXCEPTION 'Rotina não encontrada: %', _nome; END IF;
    _def := replace(_def, 'public.pode_tenant(_tenant_id)', 'public.pode_ler_escopo(_tenant_id, _company_id)');
    _def := replace(_def,
      'public.is_orkestria_admin() OR public.get_my_tenant_id() = _tenant_id',
      'public.pode_ler_escopo(_tenant_id, _company_id)');
    IF _def NOT ILIKE '%pode_ler_escopo%' THEN
      _def := replace(_def, 'BEGIN
', 'BEGIN
  IF NOT public.pode_ler_escopo(_tenant_id, _company_id) THEN RETURN; END IF;
');
    END IF;
    IF _def NOT ILIKE '%pode_ler_escopo%' THEN RAISE EXCEPTION 'Falha ao proteger %', _nome; END IF;
    EXECUTE _def;
  END LOOP;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.dfc_efetivo_escopo(uuid,uuid,uuid,boolean) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.dfc_resolucao(uuid,uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.dfc_efetivo_escopo(uuid,uuid,uuid,boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.dfc_resolucao(uuid,uuid) TO service_role;
REVOKE EXECUTE ON FUNCTION public.coletar_metricas_db() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.coletar_metricas_db() TO service_role;

CREATE OR REPLACE FUNCTION public.get_my_role()
 RETURNS public.app_role LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT CASE WHEN public.is_orkestria_admin() THEN 'orkestria_admin'::public.app_role
    ELSE public.papel_no_tenant(public.get_my_tenant_id()) END;
$function$;

CREATE OR REPLACE FUNCTION public.emails_com_acesso_empresa(_company_id uuid)
 RETURNS TABLE(user_id uuid, nome text, email text)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT DISTINCT p.id, p.full_name, p.email
  FROM public.profiles p JOIN public.companies c ON c.id = _company_id
   WHERE public.pode_gerenciar_empresa(_company_id)
    AND p.tenant_id = c.tenant_id AND p.email IS NOT NULL AND p.tipo_usuario = 'cliente'
    AND (p.company_id = _company_id OR EXISTS (
      SELECT 1 FROM public.usuario_empresas ue WHERE ue.user_id = p.id AND ue.company_id = _company_id))
$function$;

DO $$
DECLARE _def text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname='public' AND p.proname='plano_escopo';
  _def := replace(_def, 'BEGIN
', 'BEGIN
  IF NOT public.pode_ler_empresa(_company_id) THEN RETURN; END IF;
');
  EXECUTE _def;
  SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname='public' AND p.proname='prefixo_empresa';
  _def := replace(_def, 'WHERE c.id = _company_id', 'WHERE c.id = _company_id AND public.pode_ler_empresa(_company_id)');
  EXECUTE _def;
END;
$$;