CREATE OR REPLACE FUNCTION public.proteger_escrita_filho_ecd()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _company uuid; _importacao uuid;
BEGIN
  IF auth.uid() IS NULL OR public.is_orkestria_admin() THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
  END IF;
  _importacao := CASE WHEN TG_OP = 'DELETE' THEN OLD.importacao_id ELSE NEW.importacao_id END;
  SELECT i.company_id INTO _company FROM public.ecd_importacao i WHERE i.id = _importacao;
  -- Exclusão em cascata: a importação já foi apagada após passar pela trava dela.
  IF TG_OP = 'DELETE' AND _company IS NULL THEN RETURN OLD; END IF;
  IF _company IS NULL OR NOT public.pode_gerenciar_empresa(_company) THEN
    RAISE EXCEPTION 'A alteração exige gestão da empresa da ECD';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.importacao_id IS DISTINCT FROM OLD.importacao_id THEN
    RAISE EXCEPTION 'Não é permitido transferir registros entre importações';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION public.ecd_apagar_arquivo_lote(_importacao_id uuid, _limite integer DEFAULT 5000)
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' SET statement_timeout TO '120s'
AS $function$
DECLARE _tenant uuid; _company uuid; _n int := 0; _lim int := GREATEST(1, LEAST(COALESCE(_limite, 5000), 10000));
BEGIN
  SELECT i.tenant_id, i.company_id INTO _tenant, _company FROM public.ecd_importacao i WHERE i.id = _importacao_id;
  IF _tenant IS NULL THEN RETURN 0; END IF;
  IF NOT public.pode_gerenciar_empresa(_company) OR NOT public.pode_gerenciar_tenant(_tenant) THEN
    RAISE EXCEPTION 'Sem permissão';
  END IF;
  WITH a AS (SELECT seq FROM public.ecd_lancamento WHERE importacao_id = _importacao_id LIMIT _lim)
  DELETE FROM public.ecd_lancamento l USING a WHERE l.importacao_id = _importacao_id AND l.seq = a.seq;
  GET DIAGNOSTICS _n = ROW_COUNT;
  IF _n > 0 THEN RETURN _n; END IF;
  WITH a AS (SELECT codigo, competencia FROM public.ecd_saldo WHERE importacao_id = _importacao_id LIMIT _lim)
  DELETE FROM public.ecd_saldo s USING a WHERE s.importacao_id = _importacao_id AND s.codigo = a.codigo AND s.competencia = a.competencia;
  GET DIAGNOSTICS _n = ROW_COUNT;
  RETURN _n;
END;
$function$;

REVOKE ALL ON FUNCTION public.ecd_apagar_arquivo_lote(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ecd_apagar_arquivo_lote(uuid, integer) TO authenticated;