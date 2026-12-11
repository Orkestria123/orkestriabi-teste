CREATE OR REPLACE FUNCTION public.ecd_marcar_encerramento(_importacao_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
SET statement_timeout TO '300s'
AS $function$
DECLARE _n integer := 0; _tenant uuid; _company uuid;
BEGIN
  SELECT i.tenant_id, i.company_id INTO _tenant, _company
  FROM public.ecd_importacao i WHERE i.id = _importacao_id;
  IF _tenant IS NULL THEN RAISE EXCEPTION 'Importação não encontrada'; END IF;
  IF auth.uid() IS NULL OR NOT public.pode_gerenciar_tenant(_tenant)
     OR NOT public.pode_gerenciar_empresa(_company) THEN
    RAISE EXCEPTION 'Sem permissão' USING ERRCODE = '42501';
  END IF;
  SELECT count(*) INTO _n FROM public.ecd_lancamento l
  WHERE l.importacao_id = _importacao_id AND l.encerramento;
  RETURN _n;
END;
$function$;
REVOKE ALL ON FUNCTION public.ecd_marcar_encerramento(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ecd_marcar_encerramento(uuid) TO authenticated, service_role;
NOTIFY pgrst, 'reload schema';