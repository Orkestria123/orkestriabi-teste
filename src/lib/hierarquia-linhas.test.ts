import { describe, expect, it } from "vitest";
import { nivelPadraoDaLinha } from "./hierarquia-linhas";

describe("visualização padrão do Balanço", () => {
  it("recua somente o Passivo da Beltrami para o nível 2", () => {
    expect(nivelPadraoDaLinha({ lado: "ativo" }, 3, 2)).toBe(3);
    expect(nivelPadraoDaLinha({ lado: "passivo" }, 3, 2)).toBe(2);
  });

  it("mantém os dois lados no mesmo nível quando não há exceção", () => {
    expect(nivelPadraoDaLinha({ lado: "ativo" }, 3)).toBe(3);
    expect(nivelPadraoDaLinha({ lado: "passivo" }, 3)).toBe(3);
  });
});
