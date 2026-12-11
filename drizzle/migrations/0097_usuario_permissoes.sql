CREATE TABLE public.usuario_permissoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  permissao text NOT NULL,
  habilitado boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, user_id, permissao)
);
ALTER TABLE public.usuario_permissoes ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.usuario_permissoes TO authenticated;
CREATE POLICY usuario_permissoes_ler ON public.usuario_permissoes FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.pode_gerenciar_tenant(tenant_id));
CREATE POLICY usuario_permissoes_gerir ON public.usuario_permissoes FOR ALL TO authenticated
  USING (public.pode_gerenciar_tenant(tenant_id))
  WITH CHECK (public.pode_gerenciar_tenant(tenant_id)
    AND EXISTS (SELECT 1 FROM public.tenant_usuarios tu WHERE tu.user_id = usuario_permissoes.user_id AND tu.tenant_id = usuario_permissoes.tenant_id));