import type { StatementView } from "@/lib/statement-view";
import { createFileRoute } from "@tanstack/react-router";
import { usePersistente } from "@/hooks/use-persistente";
import { useDashboardCompany } from "@/components/dashboard-context";
import { useFilters } from "@/components/filter-bar";
import { useMonthlyStatement } from "@/hooks/use-financial-data";
import { StatementTable, type StatementRow } from "@/components/statement-table";
import { ExportMenu } from "@/components/export-menu";
import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";
import { VisaoBadge } from "@/components/visao-toggle";
import { useVisaoGerencial } from "@/hooks/use-visao-gerencial";
import { useAuth } from "@/hooks/use-auth";
import { conferirTotaisBalanco } from "@/lib/diario/consistencia-balanco";
import { ConsistenciaBalanco } from "@/components/consistencia-balanco";

function buildRows(data: any[]): StatementRow[] {
  const map = new Map<string, StatementRow>();
  const hasComparativo = data.some((r) => r.valor_gerencial !== undefined);
  for (const r of data) {
    const identity = r.codigo_conta ?? `sub:${r.descricao}`;
    const key = `${r.linha_ordem}|${identity}`;

    if (!map.has(key)) map.set(key, {
      descricao: r.descricao,
      codigo_conta: r.codigo_conta ?? null,
      nivel: r.nivel ?? 0,
      is_subtotal: r.is_subtotal ?? false,
      values: {},
      valuesGer: hasComparativo ? {} : undefined,
      linha_ordem: r.linha_ordem ?? 0,
    });
    const row = map.get(key);
    if (!row) continue;
    row.values[r.periodo] = Number(r.valor) || 0;
    if (row.valuesGer) row.valuesGer[r.periodo] = Number(r.valor_gerencial) || 0;
  }
  return Array.from(map.values()).sort((a, b) => a.linha_ordem - b.linha_ordem);
}

export const Route = createFileRoute("/dashboard/balanco")({ component: Page, head: () => ({ meta: [
    { title: "Balanço Patrimonial — Orkestria BI" }, { name: "description", content: "Ativo, passivo e patrimônio nas visões contábil, gerencial e comparativa." },
    { property: "og:title", content: "Balanço Patrimonial — Orkestria BI" }, { property: "og:description", content: "Consulte e exporte o balanço da empresa." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }) });

// O Passivo da Beltrami abre um nível mais recolhido, inclusive quando um master consulta a empresa.
const BELTRAMI_TENANT_ID = "e2096fbe-f527-4180-8e0b-6937db909920";

export function Page() {
  const { tenant } = useAuth();
  const [exportView, setExportView] = useState<StatementView>();
  const { companyId, company } = useDashboardCompany();
  const { periodos } = useFilters();
  const { visao } = useVisaoGerencial();
  const [showAV, setShowAV] = usePersistente("bp:av", false);
  const [showAH, setShowAH] = usePersistente("bp:ah", false);
  // O balanço é uma foto da empresa numa data, não um acumulado do período.
  // Por isso mostra só o mês mais recente selecionado; quem quiser ver a
  // evolução liga "Todos os meses".
  const [todosMeses, setTodosMeses] = usePersistente("bp:todos", false);

  const periodosBp = useMemo(
    () => (todosMeses ? periodos : periodos.slice(-1)),
    [periodos, todosMeses],
  );

  const ativoQuery = useMonthlyStatement(companyId, "BP_ATIVO", periodos);
  const passivoQuery = useMonthlyStatement(companyId, "BP_PASSIVO", periodos);
  const ativo = ativoQuery.data;
  const passivo = passivoQuery.data;
  const ativoRows = useMemo(() => buildRows((ativo ?? []).filter((r) => periodosBp.includes(r.periodo))), [ativo, periodosBp]);
  const passivoRows = useMemo(() => buildRows((passivo ?? []).filter((r) => periodosBp.includes(r.periodo))), [passivo, periodosBp]);
  const consistencia = useMemo(() => visao === "comparativo"
    ? [...conferirTotaisBalanco(ativo ?? [], passivo ?? [], periodos, "contabil"),
       ...conferirTotaisBalanco(ativo ?? [], passivo ?? [], periodos, "gerencial", "valor_gerencial")]
    : conferirTotaisBalanco(ativo ?? [], passivo ?? [], periodos, visao), [ativo, passivo, periodos, visao]);
  const bpRows = useMemo(() => {
    const desloc = 1_000_000;
    return [
      ...ativoRows.map((r) => ({ ...r, lado: "ativo" as const })),
      ...passivoRows.map((r) => ({ ...r, lado: "passivo" as const, linha_ordem: r.linha_ordem + desloc })),
    ];
  }, [ativoRows, passivoRows]);


  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-2xl font-semibold tracking-tight">Balanço Patrimonial</h2>
          <VisaoBadge />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="sm"
            variant={todosMeses ? "default" : "outline"}
            disabled={periodos.length < 2}
            title={
              periodos.length < 2
                ? "Selecione mais de um mês no filtro para ver a evolução."
                : "O balanço mostra o mês mais recente; ative para ver todos os meses selecionados."
            }
            onClick={() => setTodosMeses((v) => !v)}
          >
            Todos os meses
          </Button>
          <Button size="sm" variant={showAV ? "default" : "outline"} onClick={() => setShowAV((v) => !v)}>AV%</Button>
          <Button
            size="sm"
            variant={showAH ? "default" : "outline"}
            disabled={periodosBp.length < 2}
            title={
              periodosBp.length < 2
                ? "A análise horizontal compara períodos — ative 'Todos os meses' e selecione pelo menos dois meses."
                : "Variação por coluna (período anterior ou base fixa, selecionável na tabela)"
            }
            onClick={() => setShowAH((v) => !v)}
          >AH%</Button>
          <ExportMenu
              view={exportView}
            rows={bpRows}
            periods={periodosBp}
            filename={`BP-${company?.name ?? "empresa"}`}
            title="Balanço Patrimonial"
            subtitle={company?.razao_social ?? company?.name}
          />
        </div>
      </div>

      <ConsistenciaBalanco resultados={consistencia} carregando={ativoQuery.isPending || passivoQuery.isPending} erro={ativoQuery.isError || passivoQuery.isError} />

      <StatementTable
            onViewChange={setExportView}
        rows={bpRows}
        periods={periodosBp}
        showAV={showAV}
        showAH={showAH && periodosBp.length > 1}
        basePeriod={periodosBp[0]}
        avBaseCodigo="Total do Ativo"
        variante="bp"
        padraoMaxNivel={3}
        padraoMaxNivelPassivo={tenant?.slug === "beltrami" || company?.tenant_id === BELTRAMI_TENANT_ID ? 2 : 3}
        lados
      />

    </div>
  );
}
