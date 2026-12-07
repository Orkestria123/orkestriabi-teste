DO $$
DECLARE _nome text; _def text;
BEGIN
  FOREACH _nome IN ARRAY ARRAY[
    'agregar_saldos_competencia','alocar_conta_diario','alocar_contas_diario_lote',
    'apagar_lote_lancamentos','apagar_lote_plano_contas','aplicar_depara_em_lote',
    'aprovar_contas_diario_empresa','atualizar_plano_padrao','depara_carregar_origem',
    'depara_pendencias','ecd_alocar_automatico','ecd_alocar_por_grupo',
    'ecd_gravar_lancamentos','ecd_gravar_referencias','ecd_sugerir_depara',
    'fechar_upload_diario','finalizar_upload_diario','indicador_alocar',
    'marcar_participantes_origem','reprocessar_divergentes_diario',
    'reverter_saldos_competencia'
  ] LOOP
    SELECT pg_get_functiondef(p.oid) INTO _def
      FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
     WHERE n.nspname='public' AND p.proname=_nome;
    IF _def IS NULL THEN RAISE EXCEPTION 'Rotina não encontrada: %', _nome; END IF;
    _def := replace(_def, 'public.pode_acessar_empresa', 'public.pode_gerenciar_empresa');
    EXECUTE _def;
  END LOOP;
END;
$$;

DO $$
DECLARE _nome text; _def text;
BEGIN
  FOREACH _nome IN ARRAY ARRAY[
    'aplicar_dfc_padrao','definir_dfc_sintetica','dfc_importar_vinculos',
    'herdar_dfc_da_sintetica','revincular_dfc','semear_indicadores_globais',
    'semear_indicadores_padrao','semear_plano_padrao'
  ] LOOP
    SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
     WHERE n.nspname='public' AND p.proname=_nome;
    IF _def IS NULL THEN RAISE EXCEPTION 'Rotina não encontrada: %', _nome; END IF;
    _def := replace(_def,
      'public.is_orkestria_admin() OR public.get_my_tenant_id() = _tenant_id',
      'public.pode_gerenciar_tenant(_tenant_id)');
    EXECUTE _def;
  END LOOP;
END;
$$;

DO $$
DECLARE _nome text; _def text;
BEGIN
  FOREACH _nome IN ARRAY ARRAY['definir_dfc_classificacao','dfc_alocar_automatico'] LOOP
    SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
     WHERE n.nspname='public' AND p.proname=_nome;
    _def := replace(_def, 'public.pode_tenant(_tenant_id)', 'public.pode_gerenciar_tenant(_tenant_id)');
    EXECUTE _def;
  END LOOP;
END;
$$;

DO $$
DECLARE _def text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname='public' AND p.proname='agregar_saldos_mensais';
  _def := replace(_def, 'DECLARE
  _agregado boolean;', 'DECLARE
  _agregado boolean;
  _company uuid;');
  _def := replace(_def, 'SELECT agregado INTO _agregado', 'SELECT agregado, company_id INTO _agregado, _company');
  _def := replace(_def, '  IF _agregado THEN',
    '  IF NOT public.pode_gerenciar_empresa(_company) THEN
    RAISE EXCEPTION ''Sem permissão para agregar os saldos desta empresa'';
  END IF;

  IF _agregado THEN');
  IF _def NOT ILIKE '%pode_gerenciar_empresa(_company)%' THEN
    RAISE EXCEPTION 'Não foi possível proteger agregar_saldos_mensais';
  END IF;
  EXECUTE _def;

  SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname='public' AND p.proname='dfc_normalizar';
  _def := replace(_def, 'BEGIN
', 'BEGIN
  IF NOT public.pode_gerenciar_tenant(_tenant_id) THEN
    RAISE EXCEPTION ''Sem permissão'';
  END IF;
');
  EXECUTE _def;
END;
$$;