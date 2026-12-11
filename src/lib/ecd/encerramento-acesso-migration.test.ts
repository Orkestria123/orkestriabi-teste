import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync(new URL("../../../drizzle/migrations/0102_ecd_encerramento_acesso_autorizado.sql", import.meta.url), "utf8");

describe("acesso à etapa de encerramento da ECD", () => {
  it("permite a chamada autenticada usada pela aplicação sem abrir acesso anônimo", () => {
    expect(sql).toContain("TO authenticated, service_role");
    expect(sql).toContain("FROM PUBLIC, anon");
  });

  it("verifica gestão do escritório e da empresa antes de consultar os lançamentos", () => {
    const guard = sql.indexOf("IF auth.uid() IS NULL OR NOT public.pode_gerenciar_tenant(_tenant)");
    expect(guard).toBeGreaterThan(-1);
    expect(sql).toContain("OR NOT public.pode_gerenciar_empresa(_company)");
    expect(sql.indexOf("SELECT count(*) INTO _n")).toBeGreaterThan(guard);
    expect(sql).toContain("USING ERRCODE = '42501'");
  });
});