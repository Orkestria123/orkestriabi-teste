import { describe, expect, it } from "vitest";
import { permitido, permissaoDaRota } from "./permissoes";

describe("permissões do cliente", () => {
  it("atividade sem registro fica habilitada", () => {
    expect(permitido({}, "dre")).toBe(true);
  });
  it("atividade desabilitada é bloqueada", () => {
    expect(permitido({ exportar: false }, "exportar")).toBe(false);
  });
  it("páginas do BI exigem a permissão correspondente", () => {
    expect(permissaoDaRota("/dashboard/balanco")).toBe("balanco");
    expect(permissaoDaRota("/dashboard/comparativo-empresas")).toBe("consolidado");
    expect(permissaoDaRota("/dashboard")).toBeNull();
  });
});
