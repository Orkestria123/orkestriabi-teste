CREATE OR REPLACE FUNCTION public.plano_agregadoras(_tenant_id uuid)
 RETURNS TABLE(classificacao text, participantes integer)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT p.classificacao, count(*)::int FROM public.plano_contas p
   WHERE p.tenant_id = _tenant_id AND p.company_id IS NULL AND p.is_participante
     AND public.pode_ler_tenant(_tenant_id)
   GROUP BY p.classificacao;
$function$;

REVOKE EXECUTE ON FUNCTION public.ecd_marcar_encerramento(uuid) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.ecd_resumo_natureza(uuid) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.ecd_conta_classificar_tg() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.plano_agregadoras_tg() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ecd_marcar_encerramento(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.ecd_resumo_natureza(uuid) TO service_role;