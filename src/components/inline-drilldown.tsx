import { Fragment, useMemo, useState } from "react";
import { useDashboardCompany } from "@/components/dashboard-context";
import { useFiltersOptional } from "@/components/filter-bar";
import { useLancamentosDrilldown } from "@/hooks/use-drilldown";
import { formatBRLPlain, tituloConta } from "@/lib/format";
import { ChevronDown, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  codigoConta: string; // classificação do plano, ou código da DFC
  descricao: string;
  periods: string[];
  colSpanLeft: number;
  colSpanRight: number;
  extraMiddleCols?: number;
  variante?: "dre" | "bp" | "dfc";
  emMilhares?: boolean;
  filtroConta?: string;
}


function formatData(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function InlineDrilldown({
  codigoConta,
  descricao,
  periods,
  colSpanLeft,
  colSpanRight,
  extraMiddleCols = 0,
  variante = "dre",
  emMilhares = false,
  filtroConta = "",
}: Props) {
  const { companyId } = useDashboardCompany();
  const filter = useFiltersOptional();
  const usePeriods = periods.length > 0 ? periods : (filter?.periodos ?? []);
  const { data, isLoading } = useLancamentosDrilldown(
    companyId,
    codigoConta,
    usePeriods,
    {
      incluirSaldoInicial: variante === "bp",
      chaveDfc: variante === "dfc",
    },
    true,
  );

  const scale = emMilhares ? 1000 : 1;
  const digits = emMilhares ? 1 : 2;
  const fmt = (n: number) =>
    n === 0 ? "—" : formatBRLPlain(n, { digits, scale });
  const fmtValor = (n: number) => formatBRLPlain(n, { digits, scale });

  const totalCols = colSpanLeft + periods.length + extraMiddleCols + colSpanRight;

  // Filtra as entradas pelo texto do filtro
  const entriesFiltradas = useMemo(() => {
    if (!data?.entries || !filtroConta?.trim()) return data?.entries ?? [];
    const termo = filtroConta.trim().toLowerCase();
    return data.entries.filter((e) =>
      e.conta_codigo.toLowerCase().includes(termo) ||
      (e.historico && e.historico.toLowerCase().includes(termo))
    );
  }, [data?.entries, filtroConta]);

  const ajustesFiltrados = useMemo(() => {
    if (!data?.ajustes || !filtroConta?.trim()) return data?.ajustes ?? [];
    const termo = filtroConta.trim().toLowerCase();
    return data.ajustes.filter((a) =>
      a.conta_codigo.toLowerCase().includes(termo) ||
      a.descricao.toLowerCase().includes(termo)
    );
  }, [data?.ajustes, filtroConta]);

  const totalDeb = entriesFiltradas.reduce((a, r) => a + r.debito, 0);
  const totalCre = entriesFiltradas.reduce((a, r) => a + r.credito, 0);
  
  const saldoInicialTotal = data?.saldoInicial.reduce((a, r) => a + r.saldo, 0) ?? 0;
  const ajustesDeb = ajustesFiltrados.reduce((a, r) => a + r.debito, 0);
  const ajustesCre = ajustesFiltrados.reduce((a, r) => a + r.credito, 0);
  const ajustesAnteriores = ajustesFiltrados.filter((a) => a.isAnterior);
  const ajustesPeriodo = ajustesFiltrados.filter((a) => !a.isAnterior);
  const ajustesAntTotal =
    ajustesAnteriores.reduce((a, r) => a + r.debito - r.credito, 0);

  const totalGeral =
    totalDeb -
    totalCre +
    (variante === "bp" ? saldoInicialTotal : 0) +
    (ajustesDeb - ajustesCre);

  return (
    <tr className="bg-muted/20">
      <td colSpan={totalCols} className="p-0">
        <div className="px-6 py-2 border-l-2 border-primary/40 bg-muted/30">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
            Drill-down · {descricao}
            {data && data.contasEncontradas > 0 && (
              <span className="ml-2 text-muted-foreground/70 normal-case tracking-normal">
                {data.contasEncontradas} conta{data.contasEncontradas > 1 ? "s" : ""} ·{" "}
                {entriesFiltradas.length} lançamento{entriesFiltradas.length === 1 ? "" : "s"}
                {filtroConta && ` · filtrado por "${filtroConta}"`}
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center gap-2 py-4 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> Carregando lançamentos…
            </div>
          ) : !data || data.contasEncontradas === 0 ? (
            <div className="py-3 text-xs text-muted-foreground">
              Nenhuma conta analítica encontrada no plano de contas para esta classificação.
            </div>
          ) : entriesFiltradas.length === 0 && data.saldoInicial.length === 0 && ajustesFiltrados.length === 0 ? (
            <div className="py-3 text-xs text-muted-foreground">
              {filtroConta
                ? `Nenhum lançamento encontrado com o filtro "${filtroConta}" para as ${data.contasEncontradas} conta(s) desta linha.`
                : `Sem lançamentos no período selecionado para as ${data.contasEncontradas} conta(s) desta linha.`
              }
            </div>
          ) : (
            <DrilldownTable
              data={data}
              entriesFiltradas={entriesFiltradas}
              ajustesFiltrados={ajustesFiltrados}
              variante={variante}
              fmt={fmt}
              fmtValor={fmtValor}
              showConta={data.contasEncontradas > 1}
            />
          )}
        </div>
      </td>
    </tr>
  );
}

function DrilldownTable({
  data,
  entriesFiltradas,
  ajustesFiltrados,
  variante,
  fmt,
  fmtValor,
  showConta,
}: {
  data: NonNullable<ReturnType<typeof useLancamentosDrilldown>["data"]>;
  entriesFiltradas: any[];
  ajustesFiltrados: any[];
  variante: "dre" | "bp" | "dfc";
  fmt: (n: number) => string;
  fmtValor: (n: number) => string;
  showConta: boolean;
}) {
  const totalDeb = entriesFiltradas.reduce((a, r) => a + r.debito, 0);
  const totalCre = entriesFiltradas.reduce((a, r) => a + r.credito, 0);

  const saldoInicialTotal = data.saldoInicial.reduce((a, r) => a + r.saldo, 0);
  const ajustesDeb = ajustesFiltrados.reduce((a, r) => a + r.debito, 0);
  const ajustesCre = ajustesFiltrados.reduce((a, r) => a + r.credito, 0);
  const ajustesAnteriores = ajustesFiltrados.filter((a) => a.isAnterior);
  const ajustesPeriodo = ajustesFiltrados.filter((a) => !a.isAnterior);
  const ajustesAntTotal =
    ajustesAnteriores.reduce((a, r) => a + r.debito - r.credito, 0);

  const totalGeral =
    totalDeb -
    totalCre +
    (variante === "bp" ? saldoInicialTotal : 0) +
    (ajustesDeb - ajustesCre);

  // Quando a linha reúne várias contas (clientes, fornecedores…), a lista
  // corrida mistura todas elas. Por padrão agrupa por conta: uma linha por
  // cliente/fornecedor, que abre os lançamentos daquela conta.
  const [agrupar, setAgrupar] = useState(showConta);
  const [abertas, setAbertas] = useState<Set<string>>(new Set());

  const grupos = useMemo(() => {
    const map = new Map<
      string,
      { codigo: string; entries: any[]; ajustes: any[]; debito: number; credito: number }
    >();
    const pega = (codigo: string) => {
      let g = map.get(codigo);
      if (!g) {
        g = { codigo, entries: [], ajustes: [], debito: 0, credito: 0 };
        map.set(codigo, g);
      }
      return g;
    };
    for (const e of entriesFiltradas) {
      const g = pega(e.conta_codigo);
      g.entries.push(e);
      g.debito += e.debito;
      g.credito += e.credito;
    }
    for (const a of ajustesPeriodo) {
      const g = pega(a.conta_codigo);
      g.ajustes.push(a);
      g.debito += a.debito;
      g.credito += a.credito;
    }
    return Array.from(map.values()).sort(
      (a, b) =>
        Math.abs(b.debito - b.credito) - Math.abs(a.debito - a.credito) ||
        a.codigo.localeCompare(b.codigo),
    );
  }, [entriesFiltradas, ajustesPeriodo]);

  const nomeConta = (codigo: string) =>
    tituloConta(data.contasMap[codigo]?.descricao ?? "");

  const toggleConta = (codigo: string) =>
    setAbertas((prev) => {
      const next = new Set(prev);
      if (next.has(codigo)) next.delete(codigo);
      else next.add(codigo);
      return next;
    });

  const colunasDeConta = showConta && !agrupar;

  const linhaLancamento = (r: any, indent = false) => {
    const valor = r.debito - r.credito;
    return (
      <tr key={r.id} className="border-b last:border-0 hover:bg-accent/40">
        <td
          className="px-2 py-1 whitespace-nowrap text-muted-foreground"
          style={indent ? { paddingLeft: 24 } : undefined}
        >
          {formatData(r.data)}
        </td>
        {colunasDeConta && (
          <td className="px-2 py-1 whitespace-nowrap font-mono text-[10px] text-muted-foreground">
            {r.conta_codigo}
            <span className="ml-1 font-sans text-muted-foreground/70">
              {nomeConta(r.conta_codigo)}
            </span>
          </td>
        )}
        <td className="px-2 py-1">
          {r.historico && r.historico.trim() !== ""
            ? r.historico
            : <span className="text-muted-foreground/60">Sem histórico no arquivo</span>}
        </td>
        <td className={cn("px-2 py-1 text-right tabular-nums", r.debito === 0 && "text-muted-foreground/40")}>
          {fmt(r.debito)}
        </td>
        <td className={cn("px-2 py-1 text-right tabular-nums", r.credito === 0 && "text-muted-foreground/40")}>
          {fmt(r.credito)}
        </td>
        <td className={cn("px-2 py-1 text-right tabular-nums font-medium", valor < 0 && "text-destructive")}>
          {fmtValor(valor)}
        </td>
      </tr>
    );
  };

  const linhaAjuste = (a: any, indent = false) => {
    const valor = a.debito - a.credito;
    return (
      <tr key={a.id} className="border-b last:border-0 bg-amber-500/5 hover:bg-amber-500/10">
        <td
          className="px-2 py-1 whitespace-nowrap text-muted-foreground"
          style={indent ? { paddingLeft: 24 } : undefined}
        >
          {formatData(a.competencia)}
        </td>
        {colunasDeConta && (
          <td className="px-2 py-1 whitespace-nowrap font-mono text-[10px] text-muted-foreground">
            {a.conta_codigo}
            <span className="ml-1 font-sans text-muted-foreground/70">
              {nomeConta(a.conta_codigo)}
            </span>
          </td>
        )}
        <td className="px-2 py-1">
          <GerencialBadge /> {a.descricao}
          <span className="ml-1 text-muted-foreground/70">
            (contrapartida: {a.contraconta})
          </span>
        </td>
        <td className={cn("px-2 py-1 text-right tabular-nums", a.debito === 0 && "text-muted-foreground/40")}>
          {fmt(a.debito)}
        </td>
        <td className={cn("px-2 py-1 text-right tabular-nums", a.credito === 0 && "text-muted-foreground/40")}>
          {fmt(a.credito)}
        </td>
        <td className={cn("px-2 py-1 text-right tabular-nums font-medium", valor < 0 && "text-destructive")}>
          {fmtValor(valor)}
        </td>
      </tr>
    );
  };

  return (
    // Não acompanha o número de meses da demonstração: no desktop fica sob o
    // acumulado, à direita; na tela estreita ocupa o espaço disponível e a
    // rolagem horizontal fica contida na própria tabela.
    <div data-testid="drilldown-table" className="ml-0 w-[min(72rem,100%,calc(100vw-3.5rem))] min-w-[min(40rem,100%,calc(100vw-3.5rem))] rounded border bg-card sm:ml-auto">
      {showConta && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-2 py-1.5 text-[10px]">
          <span className="text-muted-foreground">
            {grupos.length} conta{grupos.length === 1 ? "" : "s"} com movimento
          </span>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setAgrupar(true)}
              className={cn(
                "rounded px-2 py-0.5 font-medium uppercase tracking-wider",
                agrupar ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent",
              )}
            >
              Por conta
            </button>
            <button
              type="button"
              onClick={() => setAgrupar(false)}
              className={cn(
                "rounded px-2 py-0.5 font-medium uppercase tracking-wider",
                !agrupar ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent",
              )}
            >
              Lista
            </button>
            {agrupar && (
              <button
                type="button"
                onClick={() =>
                  setAbertas((prev) =>
                    prev.size > 0 ? new Set() : new Set(grupos.map((g) => g.codigo)),
                  )
                }
                className="rounded px-2 py-0.5 font-medium uppercase tracking-wider text-muted-foreground hover:bg-accent"
              >
                {abertas.size > 0 ? "Recolher" : "Expandir tudo"}
              </button>
            )}
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-[11px]">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="text-left font-medium text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1.5 whitespace-nowrap">
                {agrupar && showConta ? "Conta / Data" : "Data"}
              </th>
              {colunasDeConta && (
                <th className="text-left font-medium text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1.5 whitespace-nowrap">
                  Conta
                </th>
              )}
              <th className="text-left font-medium text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1.5">
                Histórico
              </th>
              <th className="text-right font-medium text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1.5 whitespace-nowrap">
                Débito
              </th>
              <th className="text-right font-medium text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1.5 whitespace-nowrap">
                Crédito
              </th>
              <th className="text-right font-medium text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1.5 whitespace-nowrap">
                Valor
              </th>
            </tr>
          </thead>
          <tbody>
            {variante === "bp" && data.saldoInicial.length > 0 && (
              <tr className="border-b bg-muted/10 font-medium">
                <td className="px-2 py-1 whitespace-nowrap text-muted-foreground">
                  {formatData(data.saldoInicial[0].data_referencia)}
                </td>
                {colunasDeConta && <td className="px-2 py-1">—</td>}
                <td className="px-2 py-1 italic text-muted-foreground">
                  Saldo inicial
                </td>
                <td className="px-2 py-1 text-right tabular-nums text-muted-foreground">—</td>
                <td className="px-2 py-1 text-right tabular-nums text-muted-foreground">—</td>
                <td className="px-2 py-1 text-right tabular-nums font-medium">
                  {fmtValor(saldoInicialTotal)}
                </td>
              </tr>
            )}
            {variante === "bp" && ajustesAnteriores.length > 0 && (
              <tr className="border-b bg-amber-500/5 font-medium">
                <td className="px-2 py-1 whitespace-nowrap text-muted-foreground">
                  {formatData(ajustesAnteriores[ajustesAnteriores.length - 1].competencia)}
                </td>
                {colunasDeConta && <td className="px-2 py-1">—</td>}
                <td className="px-2 py-1 italic text-muted-foreground">
                  <GerencialBadge /> Ajustes acumulados de competências anteriores ({ajustesAnteriores.length})
                </td>
                <td className="px-2 py-1 text-right tabular-nums text-muted-foreground">—</td>
                <td className="px-2 py-1 text-right tabular-nums text-muted-foreground">—</td>
                <td className="px-2 py-1 text-right tabular-nums font-medium">
                  {fmtValor(ajustesAntTotal)}
                </td>
              </tr>
            )}

            {agrupar && showConta
              ? grupos.map((g) => {
                  const aberta = abertas.has(g.codigo);
                  const qtd = g.entries.length + g.ajustes.length;
                  return (
                    <Fragment key={g.codigo}>
                      <tr
                        className="border-b bg-muted/20 font-medium hover:bg-accent/40 cursor-pointer"
                        onClick={() => toggleConta(g.codigo)}
                      >
                        <td className="px-2 py-1 whitespace-nowrap" colSpan={2}>
                          <span className="inline-flex items-center gap-1">
                            {aberta ? (
                              <ChevronDown className="h-3 w-3 shrink-0" />
                            ) : (
                              <ChevronRight className="h-3 w-3 shrink-0" />
                            )}
                            <span className="font-mono text-[10px] text-muted-foreground">
                              {g.codigo}
                            </span>
                            <span>{nomeConta(g.codigo)}</span>
                            <span className="text-muted-foreground/70">
                              · {qtd} lançamento{qtd === 1 ? "" : "s"}
                            </span>
                          </span>
                        </td>
                        <td className="px-2 py-1 text-right tabular-nums">{fmt(g.debito)}</td>
                        <td className="px-2 py-1 text-right tabular-nums">{fmt(g.credito)}</td>
                        <td
                          className={cn(
                            "px-2 py-1 text-right tabular-nums font-semibold",
                            g.debito - g.credito < 0 && "text-destructive",
                          )}
                        >
                          {fmtValor(g.debito - g.credito)}
                        </td>
                      </tr>
                      {aberta && g.entries.map((r) => linhaLancamento(r, true))}
                      {aberta && g.ajustes.map((a) => linhaAjuste(a, true))}
                    </Fragment>
                  );
                })
              : (
                  <>
                    {entriesFiltradas.map((r) => linhaLancamento(r))}
                    {ajustesPeriodo.map((a) => linhaAjuste(a))}
                  </>
                )}
          </tbody>
          {(entriesFiltradas.length > 0 || ajustesPeriodo.length > 0) && (
            <tfoot>
              <tr className="border-t bg-muted/30 font-semibold">
                <td className="px-2 py-1" colSpan={colunasDeConta ? 3 : 2}>
                  Total ({entriesFiltradas.length + ajustesPeriodo.length} lançamento{entriesFiltradas.length + ajustesPeriodo.length === 1 ? "" : "s"})
                </td>
                <td className="px-2 py-1 text-right tabular-nums">{fmtValor(totalDeb + ajustesDeb)}</td>
                <td className="px-2 py-1 text-right tabular-nums">{fmtValor(totalCre + ajustesCre)}</td>
                <td className="px-2 py-1 text-right tabular-nums">
                  {fmtValor(totalGeral)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

function GerencialBadge() {
  return (
    <span className="inline-flex items-center rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 ring-1 ring-amber-500/30 mr-1">
      Gerencial
    </span>
  );
}