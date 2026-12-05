CREATE OR REPLACE FUNCTION public.proteger_masters_orkestria()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NEW.role = 'orkestria_admin' AND NEW.user_id NOT IN (
    '1e23295e-4e69-47ac-8fa0-0349639ba86f'::uuid,
    'd22718fc-6e3d-4971-a5dd-523501d7039d'::uuid,
    '0ae55713-cc45-407e-8a4f-a2789a65f871'::uuid
  ) THEN
    RAISE EXCEPTION 'Administração geral restrita aos três usuários masters cadastrados';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER user_roles_protege_masters
BEFORE INSERT OR UPDATE ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.proteger_masters_orkestria();

CREATE OR REPLACE FUNCTION public.proteger_campos_acesso_perfil()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE _papel public.app_role; _tipo text;
BEGIN
  IF auth.uid() IS NULL OR OLD.id <> auth.uid() OR public.is_orkestria_admin() THEN
    RETURN NEW;
  END IF;
  IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id
     OR NEW.tipo_usuario IS DISTINCT FROM OLD.tipo_usuario
     OR NEW.company_id IS DISTINCT FROM OLD.company_id THEN
    _papel := public.papel_no_tenant(NEW.tenant_id);
    IF _papel IS NULL THEN
      RAISE EXCEPTION 'Você não pode alterar os campos que controlam seu acesso';
    END IF;
    _tipo := CASE WHEN _papel = 'tenant_admin' THEN 'admin_escritorio' ELSE 'cliente' END;
    IF NEW.tipo_usuario IS DISTINCT FROM _tipo THEN
      RAISE EXCEPTION 'O tipo de usuário deve corresponder ao vínculo do escritório';
    END IF;
    IF NEW.company_id IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.usuario_empresas ue
       WHERE ue.user_id = auth.uid() AND ue.company_id = NEW.company_id
    ) THEN
      RAISE EXCEPTION 'A empresa do perfil deve estar vinculada ao usuário';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER profiles_protege_campos_acesso
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.proteger_campos_acesso_perfil();

DROP POLICY IF EXISTS "Tenant admins manage tenant profiles" ON public.profiles;
CREATE POLICY "Tenant admins manage tenant profiles" ON public.profiles
FOR ALL TO authenticated
USING (public.pode_gerenciar_tenant(tenant_id))
WITH CHECK (public.pode_gerenciar_tenant(tenant_id));
DROP POLICY IF EXISTS "Tenant admins view tenant profiles" ON public.profiles;
CREATE POLICY "Tenant admins view tenant profiles" ON public.profiles
FOR SELECT TO authenticated
USING (public.pode_gerenciar_tenant(tenant_id));