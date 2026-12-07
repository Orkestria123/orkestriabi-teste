DO $$
DECLARE _nome text; _def text;
BEGIN
  FOREACH _nome IN ARRAY ARRAY['plano_padrao_resumo','saude_ocupacao','sinteticas_do_plano_padrao'] LOOP
    SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
     WHERE n.nspname='public' AND p.proname=_nome;
    IF _def IS NULL THEN RAISE EXCEPTION 'Rotina não encontrada: %', _nome; END IF;
    _def := replace(_def,
      'public.is_orkestria_admin() OR public.get_my_tenant_id() = _tenant_id',
      'public.pode_gerenciar_tenant(_tenant_id)');
    IF _def NOT ILIKE '%pode_gerenciar_tenant(_tenant_id)%' THEN
      RAISE EXCEPTION 'Falha ao proteger %', _nome;
    END IF;
    EXECUTE _def;
  END LOOP;

  SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname='public' AND p.proname='plano_grupos_destino';
  _def := replace(_def,
    'LEFT JOIN public.dfc_catalogo cat ON cat.codigo = r.codigo_dfc;',
    'LEFT JOIN public.dfc_catalogo cat ON cat.codigo = r.codigo_dfc
  WHERE public.pode_ler_escopo(_tenant_id, _company_id);');
  IF _def NOT ILIKE '%pode_ler_escopo(_tenant_id, _company_id)%' THEN
    RAISE EXCEPTION 'Falha ao proteger plano_grupos_destino';
  END IF;
  EXECUTE _def;
END;
$$;