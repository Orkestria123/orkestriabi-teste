CREATE INDEX funcoes_tenant_parent_idx ON public.funcoes_acesso(tenant_id, parent_id);
CREATE INDEX usuario_funcoes_tenant_funcao_idx ON public.usuario_funcoes(tenant_id, funcao_id);
CREATE INDEX usuario_funcoes_user_tenant_idx ON public.usuario_funcoes(user_id, tenant_id);