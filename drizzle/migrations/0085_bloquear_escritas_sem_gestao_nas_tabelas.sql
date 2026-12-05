CREATE OR REPLACE FUNCTION public.proteger_escrita_tenant_empresa()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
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
  RETURN NEW;
END;
$$;

DO $$
DECLARE _t text;
BEGIN
  FOREACH _t IN ARRAY ARRAY[
    'account_balances','ajustes_gerenciais','analise_configs','backup_alocacao_removida',
    'chart_of_accounts','companies','contas_gerenciais','dashboard_config',
    'depara_contas','depara_regras','dfc_config','dfc_linha_contas','dfc_vinculo',
    'diario_uploads','dre_linhas_config','ecd_importacao','financial_statements',
    'fiscal_invoices','fiscal_participants','grupos_economicos','indicador_alocacao',
    'indicador_config_empresa','indicadores_empresa','indicator_configs','lancamentos_diario',
    'logs_auditoria','mascara_classificacao','orcamento_cenario_valores','orcamento_cenarios',
    'orcamento_itens','orcamento_valores','orcamentos','plano_atualizacoes','plano_contas',
    'plano_contas_descartadas','relatorio_envios','relatorio_modelos','relatorios_executivos',
    'saldo_inicial_uploads','saldos_abertura','saldos_mensais','segmentos',
    'sistemas_contabeis','sped_files'
  ] LOOP
    EXECUTE format(
      'CREATE TRIGGER seguranca_escrita_tenant_empresa BEFORE INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.proteger_escrita_tenant_empresa()',
      _t
    );
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.proteger_escrita_filho_ecd()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE _company uuid; _importacao uuid;
BEGIN
  IF auth.uid() IS NULL OR public.is_orkestria_admin() THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
  END IF;
  _importacao := CASE WHEN TG_OP = 'DELETE' THEN OLD.importacao_id ELSE NEW.importacao_id END;
  SELECT i.company_id INTO _company FROM public.ecd_importacao i WHERE i.id = _importacao;
  IF _company IS NULL OR NOT public.pode_gerenciar_empresa(_company) THEN
    RAISE EXCEPTION 'A alteração exige gestão da empresa da ECD';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.importacao_id IS DISTINCT FROM OLD.importacao_id THEN
    RAISE EXCEPTION 'Não é permitido transferir registros entre importações';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$$;
CREATE TRIGGER seguranca_escrita_ecd_conta BEFORE INSERT OR UPDATE OR DELETE ON public.ecd_conta
FOR EACH ROW EXECUTE FUNCTION public.proteger_escrita_filho_ecd();
CREATE TRIGGER seguranca_escrita_ecd_lancamento BEFORE INSERT OR UPDATE OR DELETE ON public.ecd_lancamento
FOR EACH ROW EXECUTE FUNCTION public.proteger_escrita_filho_ecd();
CREATE TRIGGER seguranca_escrita_ecd_saldo BEFORE INSERT OR UPDATE OR DELETE ON public.ecd_saldo
FOR EACH ROW EXECUTE FUNCTION public.proteger_escrita_filho_ecd();