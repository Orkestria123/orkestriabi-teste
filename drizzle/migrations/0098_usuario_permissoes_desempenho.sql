CREATE INDEX ON public.usuario_permissoes (user_id);
DROP POLICY usuario_permissoes_ler ON public.usuario_permissoes;
DROP POLICY usuario_permissoes_gerir ON public.usuario_permissoes;
CREATE POLICY usuario_permissoes_select ON public.usuario_permissoes FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR public.pode_gerenciar_tenant(tenant_id));
CREATE POLICY usuario_permissoes_insert ON public.usuario_permissoes FOR INSERT TO authenticated
  WITH CHECK (public.pode_gerenciar_tenant(tenant_id) AND EXISTS (SELECT 1 FROM public.tenant_usuarios tu WHERE tu.user_id = usuario_permissoes.user_id AND tu.tenant_id = usuario_permissoes.tenant_id));
CREATE POLICY usuario_permissoes_update ON public.usuario_permissoes FOR UPDATE TO authenticated
  USING (public.pode_gerenciar_tenant(tenant_id))
  WITH CHECK (public.pode_gerenciar_tenant(tenant_id) AND EXISTS (SELECT 1 FROM public.tenant_usuarios tu WHERE tu.user_id = usuario_permissoes.user_id AND tu.tenant_id = usuario_permissoes.tenant_id));
CREATE POLICY usuario_permissoes_delete ON public.usuario_permissoes FOR DELETE TO authenticated
  USING (public.pode_gerenciar_tenant(tenant_id));