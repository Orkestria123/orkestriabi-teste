CREATE TABLE public.funcoes_acesso (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 tenant_id uuid NOT NULL REFERENCES public.tenants(id),
 nome text NOT NULL CHECK (length(btrim(nome)) BETWEEN 1 AND 80),
 parent_id uuid,
 permissoes jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(permissoes) = 'object'),
 UNIQUE (tenant_id, id), UNIQUE (tenant_id, nome),
 FOREIGN KEY (tenant_id, parent_id) REFERENCES public.funcoes_acesso(tenant_id, id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.funcoes_acesso TO authenticated;
GRANT ALL ON public.funcoes_acesso TO service_role;
ALTER TABLE public.funcoes_acesso ENABLE ROW LEVEL SECURITY;
CREATE POLICY funcoes_select ON public.funcoes_acesso FOR SELECT TO authenticated USING (public.pode_gerenciar_tenant(tenant_id));
CREATE POLICY funcoes_insert ON public.funcoes_acesso FOR INSERT TO authenticated WITH CHECK (public.pode_gerenciar_tenant(tenant_id));
CREATE POLICY funcoes_update ON public.funcoes_acesso FOR UPDATE TO authenticated USING (public.pode_gerenciar_tenant(tenant_id)) WITH CHECK (public.pode_gerenciar_tenant(tenant_id));
CREATE POLICY funcoes_delete ON public.funcoes_acesso FOR DELETE TO authenticated USING (public.pode_gerenciar_tenant(tenant_id));
CREATE INDEX funcoes_parent_idx ON public.funcoes_acesso(parent_id);
CREATE TABLE public.usuario_funcoes (
 tenant_id uuid NOT NULL REFERENCES public.tenants(id),
 user_id uuid NOT NULL REFERENCES public.profiles(id),
 funcao_id uuid NOT NULL,
 PRIMARY KEY (tenant_id, user_id),
 FOREIGN KEY (tenant_id, funcao_id) REFERENCES public.funcoes_acesso(tenant_id, id),
 FOREIGN KEY (user_id, tenant_id) REFERENCES public.tenant_usuarios(user_id, tenant_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.usuario_funcoes TO authenticated;
GRANT ALL ON public.usuario_funcoes TO service_role;
ALTER TABLE public.usuario_funcoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY usuario_funcoes_select ON public.usuario_funcoes FOR SELECT TO authenticated USING (user_id = (select auth.uid()) OR public.pode_gerenciar_tenant(tenant_id));
CREATE POLICY usuario_funcoes_insert ON public.usuario_funcoes FOR INSERT TO authenticated WITH CHECK (public.pode_gerenciar_tenant(tenant_id));
CREATE POLICY usuario_funcoes_update ON public.usuario_funcoes FOR UPDATE TO authenticated USING (public.pode_gerenciar_tenant(tenant_id)) WITH CHECK (public.pode_gerenciar_tenant(tenant_id));
CREATE POLICY usuario_funcoes_delete ON public.usuario_funcoes FOR DELETE TO authenticated USING (public.pode_gerenciar_tenant(tenant_id));
CREATE INDEX usuario_funcoes_user_idx ON public.usuario_funcoes(user_id);
CREATE INDEX usuario_funcoes_funcao_idx ON public.usuario_funcoes(funcao_id);
CREATE OR REPLACE FUNCTION public.validar_funcao_acesso() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $fn$
DECLARE _ancestrais uuid[]; _chave text; _valor jsonb;
BEGIN
 IF auth.uid() IS NOT NULL AND NOT public.pode_gerenciar_tenant(NEW.tenant_id) THEN RAISE EXCEPTION 'A alteração exige gestão do escritório'; END IF;
 IF TG_OP = 'UPDATE' AND NEW.tenant_id IS DISTINCT FROM OLD.tenant_id THEN RAISE EXCEPTION 'Não é permitido transferir funções entre escritórios'; END IF;
 PERFORM 1 FROM public.tenants WHERE id = NEW.tenant_id FOR UPDATE;
 FOR _chave, _valor IN SELECT key, value FROM jsonb_each(NEW.permissoes) LOOP
  IF NOT (_chave = ANY(ARRAY['dre','balanco','fluxo','indicadores','orcamento','analise','consolidado','relatorios','visao_gerencial','exportar'])) OR jsonb_typeof(_valor) <> 'boolean' THEN RAISE EXCEPTION 'Permissão inválida'; END IF;
 END LOOP;
 IF NEW.parent_id IS NOT NULL THEN
  IF NOT EXISTS(SELECT 1 FROM public.funcoes_acesso WHERE id=NEW.parent_id AND tenant_id=NEW.tenant_id) THEN RAISE EXCEPTION 'Função superior de outro escritório ou inexistente'; END IF;
  WITH RECURSIVE cadeia AS (
   SELECT id, parent_id, ARRAY[id] caminho FROM public.funcoes_acesso WHERE id=NEW.parent_id AND tenant_id=NEW.tenant_id
   UNION ALL
   SELECT f.id, f.parent_id, c.caminho || f.id FROM public.funcoes_acesso f JOIN cadeia c ON f.id=c.parent_id WHERE f.tenant_id=NEW.tenant_id AND NOT f.id=ANY(c.caminho)
  ) SELECT array_agg(id) INTO _ancestrais FROM cadeia;
  IF NEW.id=ANY(_ancestrais) THEN RAISE EXCEPTION 'A hierarquia não pode conter ciclos'; END IF;
 END IF;
 RETURN NEW;
END; $fn$;
CREATE TRIGGER validar_funcao_acesso BEFORE INSERT OR UPDATE ON public.funcoes_acesso FOR EACH ROW EXECUTE FUNCTION public.validar_funcao_acesso();
CREATE OR REPLACE FUNCTION public.validar_usuario_funcao() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $fn$
BEGIN
 IF auth.uid() IS NOT NULL AND NOT public.pode_gerenciar_tenant(NEW.tenant_id) THEN RAISE EXCEPTION 'A alteração exige gestão do escritório'; END IF;
 IF TG_OP='UPDATE' AND (NEW.tenant_id IS DISTINCT FROM OLD.tenant_id OR NEW.user_id IS DISTINCT FROM OLD.user_id) THEN RAISE EXCEPTION 'Não é permitido transferir atribuições'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.tenant_usuarios WHERE tenant_id=NEW.tenant_id AND user_id=NEW.user_id AND role='client') THEN RAISE EXCEPTION 'A função de consulta só pode ser atribuída a clientes vinculados ao escritório'; END IF;
 RETURN NEW;
END; $fn$;
CREATE TRIGGER validar_usuario_funcao BEFORE INSERT OR UPDATE ON public.usuario_funcoes FOR EACH ROW EXECUTE FUNCTION public.validar_usuario_funcao();
CREATE OR REPLACE FUNCTION public.minhas_permissoes_efetivas() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO public AS $fn$
DECLARE _tenant uuid := public.get_my_tenant_id(); _funcao uuid; _chave text; _valor boolean; _resultado jsonb := '{}'::jsonb; _individual jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.tenant_usuarios WHERE user_id=auth.uid() AND tenant_id=_tenant) THEN RAISE EXCEPTION 'Sem vínculo com o escritório ativo'; END IF;
 SELECT funcao_id INTO _funcao FROM public.usuario_funcoes WHERE user_id=auth.uid() AND tenant_id=_tenant;
 SELECT COALESCE(jsonb_object_agg(permissao, habilitado), '{}'::jsonb) INTO _individual FROM public.usuario_permissoes WHERE user_id=auth.uid() AND tenant_id=_tenant;
 FOR _chave IN SELECT unnest(ARRAY['dre','balanco','fluxo','indicadores','orcamento','analise','consolidado','relatorios','visao_gerencial','exportar']) LOOP
  _valor := NULL;
  IF _individual ? _chave THEN _valor := (_individual->>_chave)::boolean;
  ELSIF _funcao IS NOT NULL THEN
   WITH RECURSIVE cadeia AS (
    SELECT id, parent_id, permissoes, 0 profundidade, ARRAY[id] caminho FROM public.funcoes_acesso WHERE id=_funcao AND tenant_id=_tenant
    UNION ALL
    SELECT f.id, f.parent_id, f.permissoes, c.profundidade+1, c.caminho || f.id FROM public.funcoes_acesso f JOIN cadeia c ON f.id=c.parent_id WHERE f.tenant_id=_tenant AND NOT f.id=ANY(c.caminho)
   ) SELECT (permissoes->>_chave)::boolean INTO _valor FROM cadeia WHERE permissoes ? _chave ORDER BY profundidade LIMIT 1;
  END IF;
  _resultado := _resultado || jsonb_build_object(_chave, COALESCE(_valor, true));
 END LOOP;
 RETURN _resultado;
END; $fn$;
REVOKE ALL ON FUNCTION public.minhas_permissoes_efetivas() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.minhas_permissoes_efetivas() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.validar_funcao_acesso(), public.validar_usuario_funcao() FROM PUBLIC, anon, authenticated;
COMMENT ON TABLE public.funcoes_acesso IS 'Funções de consulta: herança de permissões do BI, sem concessão de papéis administrativos ou acesso a novas empresas.';