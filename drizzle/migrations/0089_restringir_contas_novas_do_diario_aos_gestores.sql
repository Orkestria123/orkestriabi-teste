CREATE OR REPLACE FUNCTION public.contas_novas_do_diario(_tenant_id uuid, _limite integer DEFAULT 300)
 RETURNS TABLE(codigo text, movimento numeric, lancamentos bigint, historico_exemplo text, empresas text, primeira_competencia date, ultima_competencia date)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.pode_gerenciar_tenant(_tenant_id) THEN RETURN; END IF;
  RETURN QUERY
  WITH empresas_padrao AS (
    SELECT c.id, c.name FROM public.companies c
     WHERE c.tenant_id = _tenant_id AND COALESCE(c.plano_tipo,'padrao') = 'padrao'
  ), mov AS (
    SELECT l.conta_codigo, SUM(l.debito - l.credito) AS movimento, COUNT(*) AS lancamentos,
      MIN(l.competencia) AS primeira, MAX(l.competencia) AS ultima,
      MIN(NULLIF(btrim(l.historico), '')) AS historico, string_agg(DISTINCT e.name, ', ') AS empresas
      FROM public.lancamentos_diario l JOIN empresas_padrao e ON e.id = l.company_id
     WHERE l.tenant_id = _tenant_id GROUP BY l.conta_codigo
  )
  SELECT m.conta_codigo, m.movimento, m.lancamentos, m.historico, m.empresas, m.primeira, m.ultima
    FROM mov m
   WHERE NOT EXISTS (
     SELECT 1 FROM public.plano_contas p WHERE p.tenant_id = _tenant_id AND p.company_id IS NULL AND p.codigo = m.conta_codigo
   ) AND NOT EXISTS (
     SELECT 1 FROM public.plano_contas_descartadas d WHERE d.tenant_id = _tenant_id AND d.codigo = m.conta_codigo
   )
   ORDER BY abs(m.movimento) DESC LIMIT GREATEST(_limite, 1);
END;
$function$;