/** Catálogo de permissões dos clientes do BI, agrupado por finalidade. */
export type PermissaoKey =
  | "dre" | "balanco" | "fluxo" | "indicadores"
  | "orcamento" | "analise" | "consolidado"
  | "relatorios"
  | "visao_gerencial"
  | "exportar";

export interface BlocoPermissao {
  titulo: string;
  descricao: string;
  itens: { key: PermissaoKey; label: string }[];
}

export const BLOCOS_PERMISSAO: BlocoPermissao[] = [
  { titulo: "Demonstrações", descricao: "Consultas contábeis principais", itens: [
    { key: "dre", label: "DRE" },
    { key: "balanco", label: "Balanço Patrimonial" },
    { key: "fluxo", label: "Fluxo de Caixa" },
    { key: "indicadores", label: "Indicadores" },
  ] },
  { titulo: "Planejamento e análise", descricao: "Orçamento e análises gerenciais", itens: [
    { key: "orcamento", label: "Orçamento" },
    { key: "analise", label: "Análise" },
    { key: "consolidado", label: "Consolidado Empresas" },
  ] },
  { titulo: "Relatórios", descricao: "Relatórios executivos disponibilizados", itens: [
    { key: "relatorios", label: "Relatório Executivo" },
  ] },
  { titulo: "Visões e exportação", descricao: "Como os dados podem ser vistos e levados", itens: [
    { key: "visao_gerencial", label: "Visões Gerencial e Comparativo" },
    { key: "exportar", label: "Exportar Excel / PDF" },
  ] },
];

export type MapaPermissoes = Partial<Record<PermissaoKey, boolean>>;

/** Sem registro, a atividade fica habilitada (padrão atual dos clientes). */
export function permitido(mapa: MapaPermissoes | null | undefined, key: PermissaoKey): boolean {
  return mapa?.[key] ?? true;
}

const ROTAS: [string, PermissaoKey][] = [
  ["/dre", "dre"], ["/balanco", "balanco"], ["/fluxo-de-caixa", "fluxo"],
  ["/indicadores", "indicadores"], ["/orcamento", "orcamento"], ["/analise", "analise"],
  ["/comparativo-empresas", "consolidado"], ["/relatorios", "relatorios"],
];

/** Permissão exigida por uma página do BI (/dashboard/... ou /demo/...). */
export function permissaoDaRota(pathname: string): PermissaoKey | null {
  const m = /^\/(?:dashboard|demo)(\/[^/]+)/.exec(pathname);
  if (!m) return null;
  const achado = ROTAS.find(([seg]) => seg === m[1]);
  return achado ? achado[1] : null;
}
