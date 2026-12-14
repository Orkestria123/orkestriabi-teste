import { describe, expect, it } from "vitest";
import {
  calcularPontoEquilibrio,
  ehLucroPresumido,
  classificarContaPE,
  type CategoriaPE,
  type ContaPE,
  type DadosClassificacao,
} from "./analise-ponto-equilibrio";

const conta = (categoria: CategoriaPE, valor: number, descricao = "Conta"): ContaPE => ({
  codigo: `${categoria}-${descricao}`, classificacao: "3", descricao, categoria, valor,
});

// Totais de novembro/2026 da planilha "DRE - 11/2026 - MC e PE" (Mackerduz).
const novembro: ContaPE[] = [
  conta("receita", 4816784.11),
  conta("deducao", -926744.29),
  conta("custo_variavel", -1557933.88),
  conta("despesa_variavel", -732092.74),
  conta("custo_fixo", -111410.13, "DEPRECIACOES"),
  conta("custo_fixo", -667042.19),
  conta("despesa_fixa", -22917.19, "DEPRECIACOES"),
  conta("despesa_fixa", -223.73, "AMORTIZACOES"),
  conta("despesa_fixa", -578104.87),
  conta("outras_receitas", 8018.73),
  conta("ir_csll", -147111.04),
];

describe("ponto de equilíbrio pelo método da planilha", () => {
  const r = calcularPontoEquilibrio(novembro);

  it("parte da receita líquida e separa custos e despesas", () => {
    expect(r.receita_liquida).toBeCloseTo(3890039.82, 2);
    expect(r.margem_contribuicao).toBeCloseTo(1600013.2, 2);
    expect(r.margem_contribuicao_pct).toBeCloseTo(0.411310237, 8);
    expect(r.gastos_fixos).toBeCloseTo(1379698.11, 2);
  });

  it("calcula os pontos de equilíbrio contábil, bruto e financeiro", () => {
    expect(r.ponto_equilibrio).toBeCloseTo(3354397.69, 2);
    expect(r.ponto_equilibrio_bruta).toBeCloseTo(4153533.19, 2);
    expect(r.depreciacao_amortizacao).toBeCloseTo(134551.05, 2);
    expect(r.ponto_equilibrio_financeiro).toBeCloseTo(3027269.8, 2);
    expect(r.margem_seguranca_pct).toBeCloseTo(0.137695795, 8);
  });

  it("deixa outras receitas e IR/CSLL fora dos gastos e fecha no lucro líquido", () => {
    expect(r.lucro_antes_ir).toBeCloseTo(228333.82, 2);
    expect(r.lucro_liquido).toBeCloseTo(81222.78, 2);
    expect(r.cobertura_pct).toBe(1);
  });

  it("não calcula equilíbrio sem margem de contribuição positiva", () => {
    const s = calcularPontoEquilibrio([conta("receita", 100), conta("custo_variavel", -120), conta("despesa_fixa", -10)]);
    expect(s.ponto_equilibrio).toBeNull();
    expect(s.margem_seguranca_pct).toBeNull();
  });
});

describe("categoria de cada conta", () => {
  const base: DadosClassificacao = {
    linhaReceitaPrincipal: false, ehDeducao: false, linhaIrCsll: false,
    linhaDistribuicao: false, lado: "despesa",
  };

  it("a atribuição da empresa prevalece sobre o plano do escritório", () => {
    expect(classificarContaPE({ ...base, alocacaoEmpresa: "custo_fixo", tipoPlano: "variavel", classePlano: "custo" })).toBe("custo_fixo");
  });

  it("separa receita bruta das deduções na linha da receita", () => {
    expect(classificarContaPE({ ...base, lado: "receita", linhaReceitaPrincipal: true })).toBe("receita");
    expect(classificarContaPE({ ...base, lado: "receita", linhaReceitaPrincipal: true, ehDeducao: true })).toBe("deducao");
  });

  it("IR/CSLL não vira gasto variável mesmo marcado assim no plano", () => {
    expect(classificarContaPE({ ...base, linhaIrCsll: true, tipoPlano: "variavel", classePlano: "despesa" })).toBe("ir_csll");
  });

  it("usa o plano, depois a sugestão automática, depois o lado da linha", () => {
    expect(classificarContaPE({ ...base, tipoPlano: "fixo", classePlano: "despesa" })).toBe("despesa_fixa");
    expect(classificarContaPE({ ...base, lado: "receita", inferido: { classe: "despesa", tipo: "variavel" } })).toBe("despesa_variavel");
    expect(classificarContaPE({ ...base, lado: "receita" })).toBe("outras_receitas");
    expect(classificarContaPE(base)).toBe("sem_classificacao");
    expect(classificarContaPE({ ...base, lado: "receita", linhaDistribuicao: true })).toBe("fora");
  });
});

describe("IR e CSLL como despesa variável (Lucro Presumido)", () => {
  const r = calcularPontoEquilibrio(novembro, { irCsllVariavel: true });

  it("reduz a margem de contribuição e eleva o ponto de equilíbrio", () => {
    expect(r.ir_csll_variavel).toBeCloseTo(147111.04, 2);
    expect(r.ir_csll).toBe(0);
    expect(r.margem_contribuicao).toBeCloseTo(1600013.2 - 147111.04, 2);
    expect(r.ponto_equilibrio).toBeCloseTo((1379698.11 * 3890039.82) / (1600013.2 - 147111.04), 2);
    expect(r.gastos_fixos).toBeCloseTo(1379698.11, 2);
  });

  it("não altera o lucro líquido", () => {
    expect(r.lucro_liquido).toBeCloseTo(81222.78, 2);
    expect(r.lucro_antes_ir).toBeCloseTo(81222.78, 2);
  });

  it("vale só para empresas do Lucro Presumido", () => {
    expect(ehLucroPresumido("Lucro Presumido")).toBe(true);
    expect(ehLucroPresumido("lucro_presumido")).toBe(true);
    expect(ehLucroPresumido("Lucro Real")).toBe(false);
    expect(ehLucroPresumido("Simples Nacional")).toBe(false);
    expect(ehLucroPresumido(null)).toBe(false);
  });
});
