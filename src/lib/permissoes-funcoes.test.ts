import { describe, expect, it } from "vitest";
import { descendentes, resolverPermissao, type FuncaoAcesso } from "./permissoes-funcoes";

const funcoes: FuncaoAcesso[] = [
  { id: "diretoria", tenant_id: "open", nome: "Diretoria", parent_id: null, permissoes: { exportar: false, balanco: true } },
  { id: "financeiro", tenant_id: "open", nome: "Financeiro", parent_id: "diretoria", permissoes: { balanco: false } },
  { id: "consulta", tenant_id: "open", nome: "Consulta", parent_id: "financeiro", permissoes: {} },
];
describe("hierarquia de permissões por função", () => {
  it("herda a proibição de exportação da função superior", () => {
    expect(resolverPermissao(funcoes, "consulta", {}, "exportar")).toEqual({ habilitado: false, origem: "Diretoria" });
  });
  it("a função mais próxima substitui a função superior", () => {
    expect(resolverPermissao(funcoes, "consulta", {}, "balanco")).toEqual({ habilitado: false, origem: "Financeiro" });
  });
  it("a exceção individual tem precedência sobre a função", () => {
    expect(resolverPermissao(funcoes, "consulta", { exportar: true }, "exportar")).toEqual({ habilitado: true, origem: "Individual" });
  });
  it("sem definição mantém o padrão habilitado", () => {
    expect(resolverPermissao(funcoes, null, {}, "dre").habilitado).toBe(true);
  });
  it("não herda permissões de outro escritório", () => {
    const estrangeira = { id: "alheia", tenant_id: "beltrami", nome: "Alheia", parent_id: null, permissoes: { exportar: true } };
    expect(resolverPermissao([...funcoes, estrangeira, { ...funcoes[2], id: "erro", tenant_id: "open", nome: "Erro", parent_id: "alheia", permissoes: {} }], "erro", {}, "exportar").habilitado).toBe(false);
  });
  it("bloqueia ciclos e identifica descendentes para impedir atribuição circular", () => {
    expect([...descendentes(funcoes, "diretoria")]).toEqual(["diretoria", "financeiro", "consulta"]);
    const ciclo: FuncaoAcesso[] = [{ id: "a", tenant_id: "open", nome: "A", parent_id: "a", permissoes: {} }];
    expect(resolverPermissao(ciclo, "a", {}, "exportar").habilitado).toBe(false);
  });
});