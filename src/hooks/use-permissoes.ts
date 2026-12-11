import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useIsDemo } from "@/lib/demo/context";
import { permitido, type MapaPermissoes, type PermissaoKey } from "@/lib/permissoes";

/** Permissões do usuário logado. Equipe do escritório tem tudo liberado. */
export function usePermissoes() {
  const { userId, tenant, isCliente } = useAuth();
  const demo = useIsDemo();
  const ativo = !demo && isCliente && !!userId && !!tenant?.id;
  const { data } = useQuery({
    queryKey: ["minhas-permissoes", userId, tenant?.id],
    enabled: ativo,
    queryFn: async (): Promise<MapaPermissoes> => {
      const { data, error } = await supabase
        .from("usuario_permissoes")
        .select("permissao, habilitado")
        .eq("user_id", userId!)
        .eq("tenant_id", tenant!.id);
      if (error) throw error;
      return Object.fromEntries((data ?? []).map((r) => [r.permissao, r.habilitado]));
    },
  });
  return (key: PermissaoKey) => (ativo ? permitido(data, key) : true);
}
