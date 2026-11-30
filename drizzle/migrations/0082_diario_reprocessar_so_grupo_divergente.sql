DO $migration$
DECLARE definicao text;
BEGIN
  SELECT pg_get_functiondef(oid) INTO definicao
    FROM pg_proc
   WHERE pronamespace='public'::regnamespace
     AND proname='reprocessar_divergentes_diario';
  IF position('AND (l.cls IS NULL OR NOT public.cls_no_prefixo' in definicao)=0 THEN
    RAISE EXCEPTION 'Definição inesperada';
  END IF;
  definicao:=replace(definicao,
$old$WHERE NOT l.ign
       AND (l.cls IS NULL OR NOT public.cls_no_prefixo(l.cls,
         CASE WHEN l.esperado='4-Cli. Nac.' THEN '1.01.02.01' ELSE '2.01.01.01' END))$old$,
$new$WHERE NOT l.ign AND l.cls IS NOT NULL
       AND NOT public.cls_no_prefixo(l.cls,
         CASE WHEN l.esperado='4-Cli. Nac.' THEN '1.01.02.01' ELSE '2.01.01.01' END)$new$);
  EXECUTE definicao;
END;
$migration$;