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
        .rpc("minhas_permissoes_efetivas");
      if (error) throw error;
      return (data ?? {}) as MapaPermissoes;
    },
  });
  return (key: PermissaoKey) => (ativo ? data !== undefined && permitido(data, key) : true);
}
