import { describe, expect, it } from "vitest";
import { grupoCorrecaoParticipante } from "./alocacao-lote";

describe("correção em lote de participantes", () => {
  it("move o fornecedor 524651 do Ativo para Fornecedores Nacionais", () => {
    expect(grupoCorrecaoParticipante("524651", "1.01.02.01.01.01")).toBe("2.01.01.01.01");
  });

  it("move o fornecedor 608499487 do Ativo para Fornecedores Nacionais", () => {
    expect(grupoCorrecaoParticipante("608499487", "1.01.02.01.01.01")).toBe("2.01.01.01.01");
  });

  it("preserva fornecedor estrangeiro ao corrigir o lado do Balanço", () => {
    expect(grupoCorrecaoParticipante("500000", "1.01.02.01.02.01")).toBe("2.01.01.01.02");
  });

  it("preserva cliente estrangeiro ao corrigir o lado do Balanço", () => {
    expect(grupoCorrecaoParticipante("100000", "2.01.01.01.02.01")).toBe("1.01.02.01.02");
  });

  it("não reprocessa contas fora das faixas de participantes", () => {
    expect(grupoCorrecaoParticipante("99999", "1.01.01.01.01")).toBeNull();
    expect(grupoCorrecaoParticipante("LAT-11101001", "1.01.01.01.01")).toBeNull();
  });

  it("não reprocessa conta sem alocação como se fosse grupo divergente", () => {
    expect(grupoCorrecaoParticipante("500000", null)).toBeNull();
  });
});
