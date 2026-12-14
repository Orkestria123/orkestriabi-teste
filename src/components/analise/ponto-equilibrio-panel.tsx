import { Card } from "@/components/ui/card";
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
  Legend,
} from "recharts";
import { formatBRLCompact, formatBRL } from "@/lib/format";
import { PontoEquilibrioResultado } from "@/lib/analise-ponto-equilibrio";
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_STYLE } from "@/lib/chart-config";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, Settings2 } from "lucide-react";

interface Props {
  resultado: PontoEquilibrioResultado;
  labelPeriodo: string;
  /** IR e CSLL estão sendo tratados como despesa variável. */
  irVariavel?: boolean;
}

const pct = (v: number) => `${(v * 100).toFixed(2).replace(".", ",")}%`;

export function PontoEquilibrioPanel({ resultado, labelPeriodo, irVariavel = false }: Props) {
  const r = resultado;
  const {
    receita_liquida,
    custos_fixos,
    despesas_fixas,
    custos_variaveis,
    despesas_variaveis,
    nao_classificado,
    cobertura_pct,
    margem_contribuicao_pct,
    ponto_equilibrio: ponto_equilibrio_receita,
    margem_seguranca_pct,
    alavancagem_operacional,
    serie,
  } = r;

  const baixaCobertura = cobertura_pct < 0.6;
  const semClassificacao = !r.tem_classificacao;

  const linhas: { rotulo: string; valor: number; destaque?: boolean }[] = [
    { rotulo: "Receita bruta", valor: r.receita_bruta },
    { rotulo: "(−) Deduções da receita", valor: -r.deducoes },
    { rotulo: "Receita líquida", valor: receita_liquida, destaque: true },
    { rotulo: "(−) Custos variáveis", valor: -custos_variaveis },
    { rotulo: "(−) Despesas variáveis", valor: -despesas_variaveis },
    ...(irVariavel ? [{ rotulo: "(−) IR e CSLL (como despesa variável)", valor: -r.ir_csll_variavel }] : []),
    { rotulo: "Margem de contribuição", valor: r.margem_contribuicao, destaque: true },
    { rotulo: "(−) Custos fixos", valor: -custos_fixos },
    { rotulo: "(−) Despesas fixas", valor: -despesas_fixas },
    { rotulo: "Resultado após gastos fixos", valor: r.resultado_apos_fixos, destaque: true },
    ...(Math.abs(nao_classificado) >= 0.005
      ? [{ rotulo: "(−) Gastos sem classificação", valor: -nao_classificado }]
      : []),
    { rotulo: "(+) Outras receitas (financeiras e recuperações)", valor: r.outras_receitas },
    ...(irVariavel
      ? []
      : [
          { rotulo: "Lucro antes do IR e CSLL", valor: r.lucro_antes_ir, destaque: true },
          { rotulo: "(−) IR e CSLL", valor: -r.ir_csll },
        ]),
    { rotulo: "Lucro líquido", valor: r.lucro_liquido, destaque: true },
  ];

  if (semClassificacao) {
    return (
      <Card className="p-8 text-center space-y-3">
        <Settings2 className="h-8 w-8 mx-auto text-muted-foreground" />
        <p className="text-sm font-medium">
          Nenhuma despesa classificada como Fixo ou Variável.
        </p>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          O Ponto de Equilíbrio precisa que cada grupo de custo/despesa esteja
          marcado como Fixo ou Variável no Plano de Contas.
        </p>
        <Link
          to="/admin/plano-padrao"
          className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <Settings2 className="h-4 w-4" /> Abrir Plano de Contas
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {baixaCobertura && (
        <Card className="p-3 bg-warning/10 border-warning/40 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <div className="text-xs text-muted-foreground">
            Apenas <strong>{(cobertura_pct * 100).toFixed(2).replace(".", ",")}%</strong> das despesas estão
            classificadas. Os resultados ficam mais precisos conforme você completa a
            classificação no Plano de Contas.
          </div>
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Kpi
          label="Ponto de Equilíbrio"
          value={ponto_equilibrio_receita != null ? formatBRL(ponto_equilibrio_receita) : "—"}
          sub="Receita líquida mínima para empatar"
        />
        <Kpi
          label="Margem de Contribuição"
          value={`${(margem_contribuicao_pct * 100).toFixed(2).replace(".", ",")}%`}
          sub={
            irVariavel
              ? "Sobre a receita líquida, após gastos variáveis e IR/CSLL"
              : "Sobre a receita líquida, após gastos variáveis"
          }
        />
        <Kpi
          label="Margem de Segurança"
          value={
            margem_seguranca_pct != null
              ? `${(margem_seguranca_pct * 100).toFixed(2).replace(".", ",")}%`
              : "—"
          }
          sub={
            margem_seguranca_pct != null && margem_seguranca_pct >= 0
              ? "Quanto a receita pode cair antes do prejuízo"
              : "Operando abaixo do equilíbrio"
          }
          tone={
            margem_seguranca_pct == null
              ? "neutral"
              : margem_seguranca_pct >= 0.2
              ? "positive"
              : margem_seguranca_pct >= 0
              ? "warning"
              : "negative"
          }
        />
        <Kpi
          label="Alavancagem Operacional"
          value={
            alavancagem_operacional != null
              ? alavancagem_operacional.toFixed(2).replace(".", ",") + "×"
              : "—"
          }
          sub="Cada 1% de receita → variação no lucro"
        />
      </div>

      <Card className="p-4">
        <p className="text-sm font-medium mb-2">Receita × Custos — {labelPeriodo}</p>
        <p className="text-xs text-muted-foreground mb-4">
          A linha da receita líquida cruza a do custo total no Ponto de Equilíbrio.
          Acima desse ponto, a empresa dá lucro.
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={serie} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis
                dataKey="receita"
                type="number"
                tickFormatter={(v) => formatBRLCompact(v)}
                {...AXIS_PROPS}
              />
              <YAxis tickFormatter={(v) => formatBRLCompact(v)} {...AXIS_PROPS} />
              <Tooltip
                formatter={(v: any) => formatBRL(Number(v))}
                labelFormatter={(v) => `Receita: ${formatBRL(Number(v))}`}
                contentStyle={TOOLTIP_STYLE}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="receitaTotal" name="Receita" stroke="var(--success)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="custoTotal" name="Custo Total (Fixo + Variável)" stroke="var(--destructive)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="custoFixo" name="Custo Fixo" stroke="var(--muted-foreground)" strokeWidth={1} strokeDasharray="4 4" dot={false} />
              {ponto_equilibrio_receita != null && (
                <ReferenceDot
                  x={ponto_equilibrio_receita}
                  y={ponto_equilibrio_receita}
                  r={6}
                  fill="var(--primary)"
                  stroke="white"
                  strokeWidth={2}
                  label={{ value: "PE", position: "top", fontSize: 11, fill: "var(--foreground)" }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Mini label="Gastos fixos (custos + despesas)" value={r.gastos_fixos} />
        <Mini
          label="PE em receita bruta equivalente"
          value={r.ponto_equilibrio_bruta}
        />
        <Mini
          label="PE financeiro (sem depreciação e amortização)"
          value={r.ponto_equilibrio_financeiro}
        />
      </div>

      <Card className="p-4">
        <p className="text-sm font-medium mb-3">
          Margem de contribuição — {labelPeriodo}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="text-left font-medium py-2">Linha</th>
                <th className="text-right font-medium py-2">Valor</th>
                <th className="text-right font-medium py-2 w-24">% RL</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr
                  key={l.rotulo}
                  className={`border-b border-border/50 last:border-0 ${l.destaque ? "font-semibold bg-muted/40" : ""}`}
                >
                  <td className="py-1.5 pr-3">{l.rotulo}</td>
                  <td className={`py-1.5 text-right tabular-nums whitespace-nowrap ${l.valor < 0 ? "text-destructive" : ""}`}>
                    {formatBRL(l.valor)}
                  </td>
                  <td className="py-1.5 text-right tabular-nums text-muted-foreground">
                    {receita_liquida !== 0 ? pct(l.valor / receita_liquida) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">
          Depreciação e amortização incluídas nos gastos fixos: {formatBRL(r.depreciacao_amortizacao)}.
        </p>
      </Card>
    </div>
  );
}

function Kpi({
  label,
  value,
  sub,
  tone = "neutral",
}: {
  label: string;
  value: string;
  sub: string;
  tone?: "positive" | "negative" | "warning" | "neutral";
}) {
  const toneCls =
    tone === "positive"
      ? "text-success"
      : tone === "negative"
      ? "text-destructive"
      : tone === "warning"
      ? "text-warning"
      : "text-foreground";
  return (
    <Card className="p-4">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`mt-1.5 text-xl font-semibold tabular-nums ${toneCls}`}>{value}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{sub}</p>
    </Card>
  );
}

function Mini({ label, value, tone = "neutral" }: { label: string; value: number | null; tone?: "warning" | "neutral" }) {
  return (
    <Card className="p-3 flex items-center justify-between">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={`text-sm font-semibold tabular-nums ${tone === "warning" ? "text-warning" : ""}`}>
        {value != null ? formatBRL(value) : "—"}
      </span>
    </Card>
  );
}
