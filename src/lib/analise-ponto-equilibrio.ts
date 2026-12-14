// Motor de Margem de Contribuição e Ponto de Equilíbrio.
//
// Método (o mesmo da planilha de conferência do escritório):
//   Receita bruta − deduções                       = Receita líquida
//   Receita líquida − custos e despesas variáveis  = Margem de contribuição
//   Índice de MC  = MC ÷ receita líquida
//   Gastos fixos  = custos fixos + despesas fixas
//   PE contábil   = gastos fixos ÷ índice de MC          (em receita líquida)
//   PE bruto      = PE contábil × receita bruta ÷ receita líquida
//   PE financeiro = (gastos fixos − depreciação e amortização) ÷ índice de MC
//   Margem de segurança = (receita líquida − PE) ÷ receita líquida
// Outras receitas e IR/CSLL não são gasto fixo nem variável: entram só no lucro.
// Opção para empresas do Lucro Presumido: como o IR e a CSLL incidem sobre o
// faturamento, podem ser tratados como despesa variável (reduzem a MC).

import {
  classeGastoEfetivo,
  inferirAlocacaoGasto,
  tipoCustoEfetivo,
  type ClasseGasto,
  type TipoCusto,
} from "@/lib/plano/tipo-custo";

export type CategoriaGasto =
  | "custo_fixo"
  | "custo_variavel"
  | "despesa_fixa"
  | "despesa_variavel";

export type CategoriaPE =
  | "receita"
  | "deducao"
  | CategoriaGasto
  | "outras_receitas"
  | "ir_csll"
  | "sem_classificacao"
  | "fora";

export const CATEGORIAS_GASTO: readonly CategoriaGasto[] = [
  "custo_fixo",
  "custo_variavel",
  "despesa_fixa",
  "despesa_variavel",
];

export function ehCategoriaGasto(v: unknown): v is CategoriaGasto {
  return typeof v === "string" && (CATEGORIAS_GASTO as readonly string[]).includes(v);
}

export function categoriaDeGasto(classe: ClasseGasto, tipo: TipoCusto): CategoriaGasto {
  if (classe === "custo") return tipo === "fixo" ? "custo_fixo" : "custo_variavel";
  return tipo === "fixo" ? "despesa_fixa" : "despesa_variavel";
}

/** Conta de resultado já categorizada. `valor` = créditos − débitos do período. */
export interface ContaPE {
  codigo: string;
  classificacao: string;
  descricao: string;
  categoria: CategoriaPE;
  valor: number;
}

export interface DadosClassificacao {
  /** Atribuição da própria empresa para a conta: prevalece sobre tudo. */
  alocacaoEmpresa?: CategoriaGasto | null;
  /** A conta fica no bloco da receita operacional (receita bruta e deduções). */
  linhaReceitaPrincipal: boolean;
  /** Dentro do bloco da receita: conta, grupo ou linha de dedução/devolução. */
  ehDeducao: boolean;
  /** Linha de IRPJ/CSLL. */
  linhaIrCsll: boolean;
  /** Linha de distribuição de lucros: fora do resultado. */
  linhaDistribuicao: boolean;
  /** Fixo/variável do plano (da conta ou herdado do grupo). */
  tipoPlano?: TipoCusto | null;
  classePlano?: ClasseGasto | null;
  /** Sugestão automática por classificação e nome, quando o plano não marca. */
  inferido?: { classe: ClasseGasto; tipo: TipoCusto } | null;
  /** Lado da linha da DRE em que a conta está. */
  lado: "receita" | "despesa";
}

/** Categoria de uma conta: empresa > estrutura da DRE > plano > sugestão. */
export function classificarContaPE(d: DadosClassificacao): CategoriaPE {
  if (d.alocacaoEmpresa) return d.alocacaoEmpresa;
  if (d.linhaDistribuicao) return "fora";
  if (d.linhaReceitaPrincipal) return d.ehDeducao ? "deducao" : "receita";
  if (d.linhaIrCsll) return "ir_csll";
  if (d.tipoPlano) {
    const classe = d.classePlano ?? d.inferido?.classe ?? "despesa";
    return categoriaDeGasto(classe, d.tipoPlano);
  }
  if (d.inferido) return categoriaDeGasto(d.inferido.classe, d.inferido.tipo);
  return d.lado === "receita" ? "outras_receitas" : "sem_classificacao";
}

export function normalizarNome(s: string): string {
  return (s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function nomeDeDeducao(descricao: string): boolean {
  return /deduc|devoluc|cancelament|abatiment/.test(normalizarNome(descricao));
}

export function nomeDeIrCsll(descricao: string): boolean {
  return /\birpj\b|\bcsll\b|imposto de renda|contribuicao social/.test(normalizarNome(descricao));
}

export function nomeDeDistribuicao(descricao: string): boolean {
  return /distribuicao de lucros|dividendo/.test(normalizarNome(descricao));
}

function ehDepreciacaoAmortizacao(descricao: string): boolean {
  return /deprecia|amortiza/.test(normalizarNome(descricao));
}

export interface ContaPlanoPE {
  codigo: string;
  classificacao: string;
  descricao: string;
  nivel?: number | null;
  tipo_custo?: string | null;
  classe_gasto?: string | null;
}

export interface LinhaDrePE {
  prefixo: string;
  lado: "receita" | "despesa";
  linha: string;
}

function dentroDe(cls: string, prefixo: string): boolean {
  return cls === prefixo || cls.startsWith(prefixo + ".");
}

function prefixosDaClassificacao(cls: string): string[] {
  const partes = cls.split(".");
  return partes.map((_, i) => partes.slice(0, i + 1).join("."));
}

/**
 * Categoriza as contas de resultado com movimento no período.
 * Trabalha por CONTA (não por classificação): contas diferentes podem dividir
 * a mesma classificação e ter atribuições distintas na empresa.
 */
export function categorizarContasPE(entrada: {
  plano: ContaPlanoPE[];
  linhas: LinhaDrePE[];
  /** código da conta → créditos − débitos do período */
  valores: Map<string, number>;
  /** código da conta → atribuição da própria empresa */
  alocacoesEmpresa: Map<string, CategoriaGasto>;
}): ContaPE[] {
  const { plano, linhas, valores, alocacoesEmpresa } = entrada;
  const porCodigo = new Map<string, ContaPlanoPE>();
  for (const p of plano) porCodigo.set(p.codigo, p);
  const porClassif = new Map<string, ContaPlanoPE>();
  for (const p of plano) {
    const prev = porClassif.get(p.classificacao);
    if (!prev || (p.nivel ?? 99) < (prev.nivel ?? 99)) porClassif.set(p.classificacao, p);
  }

  // Bloco da receita operacional: a primeira linha de receita da DRE e as
  // linhas irmãs dela (deduções, devoluções).
  const principal = linhas
    .filter((l) => l.lado === "receita")
    .map((l) => l.prefixo)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))[0];
  let bloco = principal;
  if (principal) {
    const pai = principal.split(".").slice(0, -1).join(".");
    if (pai.split(".").length >= 2) bloco = pai;
  }

  const linhaDe = (cls: string): LinhaDrePE | null => {
    let melhor: LinhaDrePE | null = null;
    for (const l of linhas) {
      if (dentroDe(cls, l.prefixo) && (!melhor || l.prefixo.length > melhor.prefixo.length)) melhor = l;
    }
    return melhor;
  };

  const contas: ContaPE[] = [];
  for (const [codigo, valor] of valores) {
    const p = porCodigo.get(codigo);
    if (!p?.classificacao) continue;
    const cls = p.classificacao;
    const linha = linhaDe(cls);
    if (!linha) continue;
    const grupos = [
      linha.linha,
      ...prefixosDaClassificacao(cls)
        .filter((x) => x.length >= linha.prefixo.length && x !== cls)
        .map((x) => porClassif.get(x)?.descricao ?? ""),
    ];
    const noBloco = !!bloco && dentroDe(cls, bloco);
    const tipoProprio = p.tipo_custo === "fixo" || p.tipo_custo === "variavel" ? p.tipo_custo : null;
    const classePropria = p.classe_gasto === "custo" || p.classe_gasto === "despesa" ? p.classe_gasto : null;
    const categoria = classificarContaPE({
      alocacaoEmpresa: alocacoesEmpresa.get(codigo) ?? null,
      linhaReceitaPrincipal: noBloco,
      ehDeducao:
        noBloco &&
        (linha.lado === "despesa" || nomeDeDeducao(p.descricao) || grupos.some(nomeDeDeducao)),
      linhaIrCsll: grupos.some(nomeDeIrCsll),
      linhaDistribuicao: grupos.some(nomeDeDistribuicao),
      tipoPlano: tipoProprio ?? tipoCustoEfetivo(cls, plano),
      classePlano: classePropria ?? classeGastoEfetivo(cls, plano),
      inferido: inferirAlocacaoGasto(cls, p.descricao),
      lado: linha.lado,
    });
    if (categoria === "fora") continue;
    contas.push({ codigo, classificacao: cls, descricao: p.descricao, categoria, valor });
  }
  return contas;
}

export interface PontoEquilibrioResultado {
  receita_bruta: number;
  deducoes: number;
  receita_liquida: number;
  custos_variaveis: number;
  despesas_variaveis: number;
  margem_contribuicao: number;
  margem_contribuicao_pct: number; // sobre a receita líquida, 0..1
  custos_fixos: number;
  despesas_fixas: number;
  gastos_fixos: number;
  resultado_apos_fixos: number;
  nao_classificado: number;
  outras_receitas: number;
  lucro_antes_ir: number;
  ir_csll: number;
  /** IR e CSLL tratados como despesa variável (opção do Lucro Presumido). */
  ir_csll_variavel: number;
  lucro_liquido: number;
  /** (fixos + variáveis) ÷ (fixos + variáveis + não classificado). */
  cobertura_pct: number;
  ponto_equilibrio: number | null; // em receita líquida
  ponto_equilibrio_bruta: number | null;
  depreciacao_amortizacao: number;
  ponto_equilibrio_financeiro: number | null;
  margem_seguranca_pct: number | null;
  alavancagem_operacional: number | null;
  serie: Array<{ receita: number; receitaTotal: number; custoTotal: number; custoFixo: number }>;
  tem_classificacao: boolean;
}

/** O regime do cadastro da empresa é Lucro Presumido (aceita as duas grafias gravadas). */
export function ehLucroPresumido(regime: string | null | undefined): boolean {
  return /presumido/.test(normalizarNome(regime ?? ""));
}

export interface OpcoesPontoEquilibrio {
  /** Trata IR e CSLL como despesa variável (apenas Lucro Presumido). */
  irCsllVariavel?: boolean;
}

export function calcularPontoEquilibrio(
  contas: ContaPE[],
  opcoes: OpcoesPontoEquilibrio = {},
): PontoEquilibrioResultado {
  const soma: Record<CategoriaPE, number> = {
    receita: 0, deducao: 0, custo_fixo: 0, custo_variavel: 0, despesa_fixa: 0,
    despesa_variavel: 0, outras_receitas: 0, ir_csll: 0, sem_classificacao: 0, fora: 0,
  };
  let depAmort = 0;
  for (const c of contas) {
    soma[c.categoria] += c.valor;
    if ((c.categoria === "custo_fixo" || c.categoria === "despesa_fixa") && ehDepreciacaoAmortizacao(c.descricao)) {
      depAmort -= c.valor;
    }
  }
  // Gastos e deduções em valor positivo (débitos − créditos).
  const receita_bruta = soma.receita;
  const deducoes = -soma.deducao;
  const receita_liquida = receita_bruta - deducoes;
  const custos_variaveis = -soma.custo_variavel;
  const despesas_variaveis = -soma.despesa_variavel;
  const custos_fixos = -soma.custo_fixo;
  const despesas_fixas = -soma.despesa_fixa;
  const nao_classificado = -soma.sem_classificacao;
  const outras_receitas = soma.outras_receitas;
  const ir_csll_total = -soma.ir_csll;
  const ir_csll_variavel = opcoes.irCsllVariavel ? ir_csll_total : 0;
  const ir_csll = ir_csll_total - ir_csll_variavel;

  const variaveis = custos_variaveis + despesas_variaveis + ir_csll_variavel;
  const gastos_fixos = custos_fixos + despesas_fixas;
  const mc = receita_liquida - variaveis;
  const mc_pct = receita_liquida > 0 ? mc / receita_liquida : 0;
  const resultado_apos_fixos = mc - gastos_fixos;
  const lucro_antes_ir = resultado_apos_fixos - nao_classificado + outras_receitas;
  const lucro_liquido = lucro_antes_ir - ir_csll;

  const classificado = gastos_fixos + variaveis;
  const totalGasto = classificado + Math.max(0, nao_classificado);
  const cobertura_pct = totalGasto > 0 ? Math.max(0, classificado) / totalGasto : 0;

  const pe = mc_pct > 0 ? gastos_fixos / mc_pct : null;
  const pe_bruta = pe != null && receita_liquida > 0 ? (pe * receita_bruta) / receita_liquida : null;
  const pe_fin = mc_pct > 0 ? (gastos_fixos - depAmort) / mc_pct : null;
  const margem_seg = pe != null && receita_liquida > 0 ? (receita_liquida - pe) / receita_liquida : null;
  const gao = resultado_apos_fixos !== 0 ? mc / resultado_apos_fixos : null;

  const xMax = Math.max(receita_liquida, pe ?? 0) * 1.3 || 100;
  const passos = 20;
  const serie = Array.from({ length: passos + 1 }, (_, i) => {
    const x = (xMax * i) / passos;
    const variavelProporcional = receita_liquida > 0 ? variaveis * (x / receita_liquida) : 0;
    return { receita: x, receitaTotal: x, custoTotal: gastos_fixos + variavelProporcional, custoFixo: gastos_fixos };
  });

  return {
    receita_bruta, deducoes, receita_liquida, custos_variaveis, despesas_variaveis,
    margem_contribuicao: mc, margem_contribuicao_pct: mc_pct,
    custos_fixos, despesas_fixas, gastos_fixos, resultado_apos_fixos, nao_classificado,
    outras_receitas, lucro_antes_ir, ir_csll, ir_csll_variavel, lucro_liquido, cobertura_pct,
    ponto_equilibrio: pe, ponto_equilibrio_bruta: pe_bruta,
    depreciacao_amortizacao: depAmort, ponto_equilibrio_financeiro: pe_fin,
    margem_seguranca_pct: margem_seg, alavancagem_operacional: gao, serie,
    tem_classificacao: contas.some((c) => ehCategoriaGasto(c.categoria)),
  };
}
