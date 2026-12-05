import { describe, expect, it } from "vitest";
import { papelNoTenant, papelPrincipal } from "./acesso";

describe("hierarquia e isolamento dos papéis", () => {
  it("reconhece um master mesmo quando também administra um escritório", () => {
    expect(papelPrincipal(["tenant_admin", "orkestria_admin", "client"])).toBe("orkestria_admin");
  });

  it("permite ao master agir em qualquer escritório", () => {
    expect(papelNoTenant([{ role: "orkestria_admin", tenant_id: null }], [], "tenant-b")).toBe("orkestria_admin");
  });

  it("limita o administrador ao escritório indicado no vínculo", () => {
    expect(papelNoTenant([{ role: "tenant_admin", tenant_id: "tenant-a" }], [], "tenant-b")).toBeNull();
  });

  it("não transforma um cliente em gestor por um papel legado divergente", () => {
    expect(
      papelNoTenant(
        [{ role: "tenant_admin", tenant_id: "tenant-a" }],
        [{ role: "client", tenant_id: "tenant-a" }],
        "tenant-a",
      ),
    ).toBe("client");
  });
});
