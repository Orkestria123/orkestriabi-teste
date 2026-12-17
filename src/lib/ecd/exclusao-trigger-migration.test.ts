import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync(
  new URL("../../../drizzle/migrations/0104_corrigir_retorno_exclusao_trigger.sql", import.meta.url),
  "utf8",
);

describe("trava de escrita por empresa", () => {
  it("devolve OLD depois de autorizar um DELETE", () => {
    expect(sql).toContain("IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;\n  RETURN NEW;");
    expect(sql).toContain("_novo := CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END;");
  });

  it("mantém a validação de gestão antes da exclusão", () => {
    expect(sql.indexOf("public.pode_gerenciar_empresa(_company)"))
      .toBeLessThan(sql.lastIndexOf("IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;"));
    expect(sql).toContain("RAISE EXCEPTION 'A alteração exige gestão da empresa'");
    expect(sql).toContain("RAISE EXCEPTION 'Não é permitido transferir registros entre empresas ou escritórios'");
  });
});
