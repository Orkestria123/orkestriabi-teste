import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import type { CapitalGiroEstrutura } from "@/components/analise/analises-dinamicas";
import {
  gerarCapitalGiroXlsx,
  montarWorkbookCapitalGiro,
  resumirCapitalGiro,
} from "./capital-giro-export";

const dados: CapitalGiroEstrutura = {
  carregando: false,
  nome: "Necessidade de Capital de Giro",
  descricao: "Clientes e estoques menos fornecedores",
  periodos: ["2026-01-01", "2026-02-01"],
  linhas: [
    { label: "Clientes", sinal: "+", valores: [1000, 1200] },
    { label: "Fornecedores", sinal: "-", valores: [-400, -500] },
  ],
  total: [600, 700],
};

describe("exportação de Capital de Giro", () => {
  it("gera somente a tabela, com todas as contas, sinais, períodos e o total", () => {
    const wb = montarWorkbookCapitalGiro(dados);
    expect(wb.SheetNames).toEqual(["Capital de Giro"]);
    const ws = wb.Sheets["Capital de Giro"];
    expect(ws).toBeDefined();
    const linhas = XLSX.utils.sheet_to_json<(string | number)[]>(ws!, { header: 1 });
    expect(linhas).toEqual([
      ["Conta", "Sinal", "01/2026", "02/2026"],
      ["Clientes", "+", 1000, 1200],
      ["Fornecedores", "-", -400, -500],
      ["(=) Capital de Giro", "=", 600, 700],
    ]);
    expect(ws!.C2?.z).toContain("(R$");
  });

  it("mantém células sem valor identificadas sem convertê-las em zero", () => {
    const wb = montarWorkbookCapitalGiro({
      ...dados,
      linhas: [{ label: "Estoques", sinal: "+", valores: [null, 250] }],
      total: [null, 250],
    });
    const ws = wb.Sheets["Capital de Giro"]!;
    expect(XLSX.utils.sheet_to_json<(string | number)[]>(ws, { header: 1 })[1]).toEqual([
      "Estoques",
      "+",
      "—",
      250,
    ]);
  });

  it("calcula a variação percentual sobre o valor absoluto do período anterior", () => {
    const resumo = resumirCapitalGiro({
      ...dados,
      linhas: [],
      total: [-100, -50],
    });
    expect(resumo.variacao).toBe(50);
    expect(resumo.variacaoPercentual).toBe(50);
    expect(resumo.atual).toBe(-50);
    expect(resumo.periodoAtual).toBe("02/2026");
  });

  it("produz um arquivo XLSX válido para download", async () => {
    const blob = gerarCapitalGiroXlsx(dados);
    expect(blob.type).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    expect(blob.size).toBeGreaterThan(1000);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const wb = XLSX.read(bytes, { type: "array" });
    expect(wb.SheetNames).toEqual(["Capital de Giro"]);
  });
});
