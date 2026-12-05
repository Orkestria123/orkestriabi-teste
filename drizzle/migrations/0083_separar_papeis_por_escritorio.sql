CREATE OR REPLACE FUNCTION public.papel_no_tenant(_tenant_id uuid)
RETURNS public.app_role
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE _papel public.app_role;
BEGIN
  IF _tenant_id IS NULL OR auth.uid() IS NULL THEN RETURN NULL; END IF;
  SELECT tu.role INTO _papel FROM public.tenant_usuarios tu
   WHERE tu.user_id = auth.uid() AND tu.tenant_id = _tenant_id;
  IF FOUND THEN RETURN _papel; END IF;
  SELECT ur.role INTO _papel FROM public.user_roles ur
   WHERE ur.user_id = auth.uid() AND ur.tenant_id = _tenant_id
     AND ur.role <> 'orkestria_admin' LIMIT 1;
  RETURN _papel;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.papel_no_tenant(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.papel_no_tenant(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.pode_tenant(_tenant_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT COALESCE(public.is_orkestria_admin() OR (
    _tenant_id IS NOT NULL AND public.get_my_tenant_id() = _tenant_id
    AND public.papel_no_tenant(_tenant_id) IS NOT NULL), false);
$$;

CREATE OR REPLACE FUNCTION public.pode_gerenciar_tenant(_tenant_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT COALESCE(public.is_orkestria_admin() OR (
    _tenant_id IS NOT NULL AND public.get_my_tenant_id() = _tenant_id
    AND public.papel_no_tenant(_tenant_id) = 'tenant_admin'), false);
$$;

CREATE OR REPLACE FUNCTION public.sou_cliente()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT NOT public.is_orkestria_admin()
     AND public.papel_no_tenant(public.get_my_tenant_id()) = 'client';
$$;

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
    RETURN EXISTS (SELECT 1 FROM public.usuario_empresas ue
      WHERE ue.user_id = auth.uid() AND ue.company_id = _company_id);
  END IF;
  RETURN _papel = 'tenant_admin';
END;
$$;

REVOKE EXECUTE ON FUNCTION public.papel_no_tenant(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.papel_no_tenant(uuid) TO authenticated, service_role;