import { permitido, type MapaPermissoes, type PermissaoKey } from "./permissoes";

export interface FuncaoAcesso {
  id: string;
  tenant_id: string;
  nome: string;
  parent_id: string | null;
  permissoes: MapaPermissoes;
}

/** Exceção individual > função atribuída > ancestrais > padrão habilitado. */
export function resolverPermissao(
  funcoes: readonly FuncaoAcesso[], funcaoId: string | null,
  individual: MapaPermissoes, key: PermissaoKey,
): { habilitado: boolean; origem: string } {
  if (typeof individual[key] === "boolean") {
    return { habilitado: permitido(individual, key), origem: "Individual" };
  }
  const vistos = new Set<string>();
  let id = funcaoId;
  let tenant: string | null = null;
  while (id) {
    if (vistos.has(id)) return { habilitado: false, origem: "Hierarquia inválida" };
    vistos.add(id);
    const funcao = funcoes.find((f) => f.id === id);
    if (!funcao || (tenant && tenant !== funcao.tenant_id)) {
      return { habilitado: false, origem: "Função indisponível" };
    }
    tenant = funcao.tenant_id;
    if (typeof funcao.permissoes[key] === "boolean") {
      return { habilitado: permitido(funcao.permissoes, key), origem: funcao.nome };
    }
    id = funcao.parent_id;
  }
  return { habilitado: true, origem: "Padrão" };
}

export function descendentes(funcoes: readonly FuncaoAcesso[], id: string): Set<string> {
  const ids = new Set([id]);
  let mudou = true;
  while (mudou) {
    mudou = false;
    for (const f of funcoes) {
      if (f.parent_id && ids.has(f.parent_id) && !ids.has(f.id)) {
        ids.add(f.id); mudou = true;
      }
    }
  }
  return ids;
}