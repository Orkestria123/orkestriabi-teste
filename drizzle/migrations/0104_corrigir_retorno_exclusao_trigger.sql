CREATE OR REPLACE FUNCTION public.proteger_escrita_tenant_empresa()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _novo jsonb; _antigo jsonb; _tenant uuid; _company uuid; _tenant_empresa uuid;
BEGIN
  IF auth.uid() IS NULL OR public.is_orkestria_admin() THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
  END IF;
  _novo := CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END;
  _antigo := CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE to_jsonb(OLD) END;
  _tenant := NULLIF(_novo->>'tenant_id', '')::uuid;
  _company := NULLIF(_novo->>'company_id', '')::uuid;
  IF _company IS NOT NULL THEN
    SELECT c.tenant_id INTO _tenant_empresa FROM public.companies c WHERE c.id = _company;
    IF _tenant_empresa IS NULL OR (_tenant IS NOT NULL AND _tenant_empresa <> _tenant) THEN
      RAISE EXCEPTION 'Empresa e escritório do registro não correspondem';
    END IF;
    IF NOT public.pode_gerenciar_empresa(_company) THEN
      RAISE EXCEPTION 'A alteração exige gestão da empresa';
    END IF;
  ELSIF _tenant IS NOT NULL THEN
    IF NOT public.pode_gerenciar_tenant(_tenant) THEN
      RAISE EXCEPTION 'A alteração exige gestão do escritório';
    END IF;
  ELSE
    RAISE EXCEPTION 'Registro sem escritório ou empresa para validar a alteração';
  END IF;
  IF TG_OP = 'UPDATE' AND (
    (_novo->>'tenant_id') IS DISTINCT FROM (_antigo->>'tenant_id') OR
    (_novo->>'company_id') IS DISTINCT FROM (_antigo->>'company_id')
  ) THEN
    RAISE EXCEPTION 'Não é permitido transferir registros entre empresas ou escritórios';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$function$;