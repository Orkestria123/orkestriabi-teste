CREATE OR REPLACE FUNCTION public.alocar_contas_diario_lote(
  _company_id uuid,
  _codigos text[],
  _classificacao_pai text
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path=public
SET statement_timeout='300s'
AS $$
DECLARE
  _tenant uuid;
  _destino text;
  _codigo text;
  _n integer := 0;
BEGIN
  SELECT tenant_id INTO _tenant FROM public.companies WHERE id=_company_id;
  IF _tenant IS NULL OR NOT public.pode_acessar_empresa(_company_id) OR NOT public.pode_gerenciar_tenant(_tenant) THEN
    RAISE EXCEPTION 'Sem permissão';
  END IF;
  IF _classificacao_pai NOT IN ('1.01.02.01.01','1.01.02.01.02','2.01.01.01.01','2.01.01.01.02') THEN
    RAISE EXCEPTION 'Grupo de participantes inválido';
  END IF;
  SELECT p.codigo INTO _destino
    FROM public.plano_contas p
   WHERE p.tenant_id=_tenant AND p.company_id IS NULL
     AND p.classificacao=_classificacao_pai AND p.ativo AND p.is_sintetica
     AND p.codigo NOT LIKE 'AGG-%'
   ORDER BY p.codigo
   LIMIT 1;
  IF _destino IS NULL THEN
    RAISE EXCEPTION 'A sintética % não foi encontrada no Plano Padrão', _classificacao_pai;
  END IF;
  FOR _codigo IN SELECT DISTINCT c FROM unnest(coalesce(_codigos,ARRAY[]::text[])) AS c ORDER BY c LOOP
    PERFORM public.alocar_conta_diario(_company_id,_codigo,_destino);
    _n:=_n+1;
  END LOOP;
  RETURN jsonb_build_object('alocadas',_n,'grupo',_classificacao_pai,'destino',_destino);
END $$;
REVOKE ALL ON FUNCTION public.alocar_contas_diario_lote(uuid,text[],text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.alocar_contas_diario_lote(uuid,text[],text) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.reprocessar_divergentes_diario(
  _company_id uuid,
  _preservar_manuais boolean DEFAULT true
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path=public
SET statement_timeout='300s'
AS $$
DECLARE
  _tenant uuid;
  _cli_nac text[];
  _cli_est text[];
  _for_nac text[];
  _for_est text[];
  _encontradas integer;
  _preservadas integer;
  _corrigidas integer;
  _r jsonb;
BEGIN
  SELECT tenant_id INTO _tenant FROM public.companies WHERE id=_company_id;
  IF _tenant IS NULL OR NOT public.pode_acessar_empresa(_company_id) OR NOT public.pode_gerenciar_tenant(_tenant) THEN
    RAISE EXCEPTION 'Sem permissão';
  END IF;

  WITH mov AS (
    SELECT DISTINCT l.conta_codigo
      FROM public.lancamentos_diario l
      JOIN public.diario_uploads u ON u.id=l.upload_id
     WHERE l.company_id=_company_id AND u.filename NOT LIKE 'ECD:%'
       AND public.tipo_participante_diario(l.conta_codigo) IS NOT NULL
  ), resolvido AS (
    SELECT m.conta_codigo,dc.ignorada,dc.observacao,
           coalesce(dc.conta_padrao_codigo,reg.conta_padrao_codigo,m.conta_codigo) dest
      FROM mov m
      LEFT JOIN public.depara_contas dc ON dc.company_id=_company_id AND dc.conta_codigo=m.conta_codigo
      LEFT JOIN LATERAL (
        SELECT r.conta_padrao_codigo
          FROM public.depara_regras r
          JOIN public.plano_contas po ON po.company_id=_company_id AND po.codigo=m.conta_codigo
         WHERE r.company_id=_company_id
           AND (r.tipo_conta IS NULL OR r.tipo_conta=po.tipo)
           AND (r.classificacao_prefixo IS NULL OR public.cls_no_prefixo(po.classificacao,r.classificacao_prefixo))
         ORDER BY length(r.classificacao_prefixo) DESC NULLS LAST LIMIT 1
      ) reg ON dc.conta_padrao_codigo IS NULL
  ), linhas AS (
    SELECT m.conta_codigo,public.tipo_participante_diario(m.conta_codigo) esperado,
           p.classificacao cls,coalesce(m.ignorada,false) ign,coalesce(m.observacao,'') obs
      FROM resolvido m
      LEFT JOIN LATERAL (
        SELECT p0.classificacao FROM public.plano_contas p0
         WHERE p0.tenant_id=_tenant AND (p0.company_id IS NULL OR p0.company_id=_company_id)
           AND p0.codigo=m.dest AND p0.ativo
         ORDER BY p0.company_id NULLS LAST LIMIT 1
      ) p ON true
  ), divergentes AS (
    SELECT l.conta_codigo,
           CASE
             WHEN l.esperado='4-Cli. Nac.' AND l.cls LIKE '2.01.01.01.02%' THEN '1.01.02.01.02'
             WHEN l.esperado='4-Cli. Nac.' THEN '1.01.02.01.01'
             WHEN l.cls LIKE '1.01.02.01.02%' THEN '2.01.01.01.02'
             ELSE '2.01.01.01.01'
           END grupo,
           (l.obs ILIKE '%manual%' OR l.obs ILIKE '%conferência%') manual
      FROM linhas l
     WHERE NOT l.ign
       AND (l.cls IS NULL OR NOT public.cls_no_prefixo(l.cls,
         CASE WHEN l.esperado='4-Cli. Nac.' THEN '1.01.02.01' ELSE '2.01.01.01' END))
  )
  SELECT
    array_agg(d.conta_codigo) FILTER (WHERE d.grupo='1.01.02.01.01' AND (NOT _preservar_manuais OR NOT d.manual)),
    array_agg(d.conta_codigo) FILTER (WHERE d.grupo='1.01.02.01.02' AND (NOT _preservar_manuais OR NOT d.manual)),
    array_agg(d.conta_codigo) FILTER (WHERE d.grupo='2.01.01.01.01' AND (NOT _preservar_manuais OR NOT d.manual)),
    array_agg(d.conta_codigo) FILTER (WHERE d.grupo='2.01.01.01.02' AND (NOT _preservar_manuais OR NOT d.manual)),
    count(*),
    count(*) FILTER (WHERE _preservar_manuais AND d.manual)
  INTO _cli_nac,_cli_est,_for_nac,_for_est,_encontradas,_preservadas
  FROM divergentes d;

  IF coalesce(array_length(_cli_nac,1),0)>0 THEN
    _r:=public.alocar_contas_diario_lote(_company_id,_cli_nac,'1.01.02.01.01');
  END IF;
  IF coalesce(array_length(_cli_est,1),0)>0 THEN
    _r:=public.alocar_contas_diario_lote(_company_id,_cli_est,'1.01.02.01.02');
  END IF;
  IF coalesce(array_length(_for_nac,1),0)>0 THEN
    _r:=public.alocar_contas_diario_lote(_company_id,_for_nac,'2.01.01.01.01');
  END IF;
  IF coalesce(array_length(_for_est,1),0)>0 THEN
    _r:=public.alocar_contas_diario_lote(_company_id,_for_est,'2.01.01.01.02');
  END IF;

  _corrigidas:=coalesce(array_length(_cli_nac,1),0)+coalesce(array_length(_cli_est,1),0)
    +coalesce(array_length(_for_nac,1),0)+coalesce(array_length(_for_est,1),0);
  RETURN jsonb_build_object('encontradas',coalesce(_encontradas,0),'corrigidas',_corrigidas,'preservadas',coalesce(_preservadas,0));
END $$;
REVOKE ALL ON FUNCTION public.reprocessar_divergentes_diario(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.reprocessar_divergentes_diario(uuid,boolean) TO authenticated,service_role;