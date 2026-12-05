// Card de indicador (visão do cliente) com gráfico de evolução em destaque.
// 1 período  -> número grande e limpo.
// 2+ períodos -> AreaChart com gradiente, hover, último ponto destacado
//                e (opcional) faixa saudável como banda de fundo.
// Análise em linguagem clara gerada por IA (cache por indicador+série).

import { useId, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useBiQuery as useQuery } from "@/lib/demo/query";
import { useIsDemo } from "@/lib/demo/context";
import { useServerFn } from "@tanstack/react-start";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  formatarValor,
  formulaParaTexto,
  type FaixaChave,
  type Faixas,
  type IndicadorEmpresa,
  type ModoAnalise,
  type SeriePonto,
  type Token,
} from "@/lib/indicadores/engine";
import { labelLinha } from "@/lib/indicadores/linhas";
import { explicarIndicador } from "@/lib/api/indicador-explicacao.functions";
import { Sparkles, ChevronDown, ChevronRight, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPercentuaisTexto } from "@/lib/format";

interface Props {
  companyId: string | undefined;
  ind: IndicadorEmpresa;
  serie: SeriePonto[]; // já no modo de exibição (aplicarModo) — visão contábil (ou única)
  valor: number | null;
  faixa: FaixaChave;
  onClick?: () => void;
  /** Etapa 6: quando o seletor global está em "comparativo", o card recebe */
  /* também a série gerencial e exibe as duas lado a lado. */
  visao?: "contabil" | "gerencial" | "comparativo";
  serieGerencial?: SeriePonto[];
  valorGerencial?: number | null;
  faixaGerencial?: FaixaChave;
  termos?: { label: string; valor: number | null; origem: string }[];
  /** Contas citadas na fórmula que não existem no plano desta empresa —
   *  valiam zero em silêncio e distorciam o indicador. */
  contasFaltantes?: string[];

}

const FAIXA_COLOR: Record<FaixaChave, string> = {
  otimo: "var(--success, #10b981)",
  bom: "#22c55e",
  atencao: "var(--warning, #f59e0b)",
  critico: "var(--destructive)",
  neutro: "var(--primary)",
};

const FAIXA_LABEL: Record<FaixaChave, string> = {
  otimo: "Ótimo",
  bom: "Bom",
  atencao: "Atenção",
  critico: "Crítico",
  neutro: "—",
};

const FAIXA_BADGE: Record<FaixaChave, string> = {
  otimo: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  bom: "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-300",
  atencao: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  critico: "border-destructive/40 bg-destructive/10 text-destructive",
  neutro: "border-border bg-muted text-muted-foreground",
};

function formatMes(periodo: string) {
  // "YYYY-MM-01" -> "Jan/25"
  const [y, m] = periodo.split("-");
  const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  return `${meses[Number(m) - 1] ?? m}/${y.slice(2)}`;
}

/** Escala faixas para a mesma unidade da série plotada. */
function faixasNoMesmoEscalar(faixas: Faixas | null | undefined, modo: ModoAnalise): Faixas | null {
  if (!faixas) return null;
  const mul = modo === "percentual" ? 100 : 1;
  return {
    direcao: faixas.direcao ?? "maior_melhor",
    otimo: faixas.otimo != null ? faixas.otimo * mul : null,
    bom: faixas.bom != null ? faixas.bom * mul : null,
    atencao: faixas.atencao != null ? faixas.atencao * mul : null,
    critico: faixas.critico != null ? faixas.critico * mul : null,
  };
}

export function IndicadorCardCliente({
  companyId,
  ind,
  serie,
  valor,
  faixa,
  onClick,
  visao = "contabil",
  serieGerencial,
  valorGerencial,
  faixaGerencial,
  termos: termosProp,
  contasFaltantes,

}: Props) {
  const uid = useId().replace(/:/g, "");
  const demo = useIsDemo();
  const isComparativo = visao === "comparativo" && !!serieGerencial;
  const cor = FAIXA_COLOR[faixa];
  const corGer = FAIXA_COLOR[faixaGerencial ?? "neutro"];
  
  // Estados para expandir valores e trocar base de AV%
  const [showValues, setShowValues] = useState(false);

  const pontos = useMemo(
    () =>
      serie.map((p, i) => ({
        periodo: p.periodo,
        mes: formatMes(p.periodo),
        contabil: p.valor == null || !isFinite(p.valor) ? null : p.valor,
        gerencial:
          isComparativo && serieGerencial
            ? (() => {
                const g = serieGerencial[i]?.valor;
                return g == null || !isFinite(g) ? null : g;
              })()
            : null,
        valor: p.valor == null || !isFinite(p.valor) ? null : p.valor,
      })),
    [serie, serieGerencial, isComparativo],
  );
  const ultimoIdx = pontos.length - 1;
  const temSerie = pontos.filter((p) => p.valor != null).length >= 2;
  const faixasEsc = faixasNoMesmoEscalar(ind.faixas, ind.modo_analise);
  const formulaTexto = formulaParaTexto(ind.formula, () => "", labelLinha);

  const explicarFn = useServerFn(explicarIndicador);
  const serieParaAnalise =
    isComparativo && serieGerencial ? serieGerencial : serie;
  const faixaParaAnalise =
    isComparativo && faixaGerencial ? faixaGerencial : faixa;
  const nomeParaAnalise =
    visao === "gerencial"
      ? `${ind.nome} (ótica gerencial, com ajustes)`
      : visao === "comparativo"
        ? `${ind.nome} (ótica gerencial, com ajustes; contábil disponível para comparação)`
        : ind.nome;
  const chaveSerie = serieParaAnalise
    .map((p) => `${p.periodo.slice(0, 7)}:${p.valor == null ? "-" : p.valor.toFixed(4)}`)
    .join("|");
  const { data: analise, isLoading: analiseLoading } = useQuery({
    queryKey: ["indic-explicacao", companyId, ind.id, faixaParaAnalise, chaveSerie, visao],
    enabled: !demo && !!companyId && serieParaAnalise.some((p) => p.valor != null && isFinite(p.valor)),
    staleTime: 24 * 60 * 60_000,
    gcTime: 24 * 60 * 60_000,
    retry: 0,
    queryFn: () =>
      explicarFn({
        data: {
          companyId: companyId!,
          nome: nomeParaAnalise,
          categoria: ind.categoria,
          formulaTexto,
          modo: ind.modo_analise,
          faixa: faixaParaAnalise,
          serie: serieParaAnalise.map((p) => ({ periodo: p.periodo, valor: p.valor })),
        },
      }),
  });

  // Banda saudável (só quando faixas configuradas com bom/otimo)
  let band: { y1: number; y2: number } | null = null;
  if (faixasEsc && faixasEsc.bom != null && faixasEsc.otimo != null) {
    const dir = faixasEsc.direcao ?? "maior_melhor";
    if (dir === "maior_melhor") {
      band = { y1: Math.min(faixasEsc.bom, faixasEsc.otimo), y2: Math.max(faixasEsc.bom, faixasEsc.otimo) };
    } else {
      band = { y1: Math.min(faixasEsc.otimo, faixasEsc.bom), y2: Math.max(faixasEsc.otimo, faixasEsc.bom) };
    }
  }

  const termos = termosProp ?? [];

  return (
    <Card
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden p-4 transition-all",
        onClick && "cursor-pointer hover:shadow-[var(--shadow-elegant)] hover:-translate-y-0.5",
      )}
    >
      {/* barra lateral da faixa */}
      <span
        aria-hidden
        className="absolute left-0 top-0 h-full w-1"
        style={{ background: cor }}
      />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {ind.categoria}
          </p>
          <h4 className="mt-0.5 text-sm font-semibold leading-tight truncate">{ind.nome}</h4>
        </div>
        <div className="flex items-center gap-1">
          {faixa !== "neutro" && (
            <Badge
              variant="outline"
              className={cn("shrink-0 text-[10px] font-semibold", FAIXA_BADGE[faixa])}
            >
              {FAIXA_LABEL[faixa]}
            </Badge>
          )}
        </div>
      </div>

      {temSerie ? (
        <div className="mt-3 -mx-1">
          <div className="mb-1 flex items-baseline justify-between px-1 gap-2 flex-wrap">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Evolução
            </span>
            {isComparativo ? (
              <div className="flex items-baseline gap-2 text-[11px]">
                <span className="text-muted-foreground">Cont.</span>
                <span className="font-semibold tabular-nums" style={{ color: cor }}>
                  {formatarValor(valor, ind.modo_analise)}
                </span>
                <span className="text-muted-foreground">Ger.</span>
                <span className="font-semibold tabular-nums" style={{ color: corGer }}>
                  {formatarValor(valorGerencial ?? null, ind.modo_analise)}
                </span>
              </div>
            ) : (
              <span className="text-sm font-semibold tabular-nums" style={{ color: cor }}>
                {formatarValor(valor, ind.modo_analise)}
              </span>
            )}
          </div>
          
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart
              data={pontos}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id={`grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={cor} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={cor} stopOpacity={0} />
                </linearGradient>
                <linearGradient id={`gradg-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={corGer} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={corGer} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} opacity={0.5} />
              <XAxis
                dataKey="mes"
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis hide domain={["auto", "auto"]} />
              {band && (
                <ReferenceArea
                  y1={band.y1}
                  y2={band.y2}
                  fill="var(--success, #10b981)"
                  fillOpacity={0.08}
                  stroke="none"
                />
              )}
              <Tooltip
                cursor={{ stroke: cor, strokeDasharray: "3 3", strokeOpacity: 0.5 }}
                contentStyle={{
                  borderRadius: 10,
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--card)",
                  boxShadow: "var(--shadow-elegant)",
                  fontSize: 12,
                  padding: "8px 12px",
                }}
                labelStyle={{ color: "var(--muted-foreground)", fontSize: 11 }}
                formatter={(_v: any, name: any, item: any) => {
                  const row = item?.payload;
                  const bruto =
                    isComparativo && name === "gerencial"
                      ? row?.gerencial
                      : row?.valor ?? row?.contabil;
                  const label =
                    isComparativo
                      ? name === "gerencial"
                        ? `${ind.nome} — Gerencial`
                        : `${ind.nome} — Contábil`
                      : ind.nome;
                  return [formatarValor(bruto ?? null, ind.modo_analise), label];
                }}
                labelFormatter={(l: any) => String(l)}
              />
              <Area
                type="monotone"
                dataKey={isComparativo ? "contabil" : "valor"}
                name={isComparativo ? "contabil" : ind.nome}
                stroke={cor}
                strokeWidth={isComparativo ? 2 : 2.5}
                strokeDasharray={isComparativo ? "4 4" : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={isComparativo ? "transparent" : `url(#grad-${uid})`}
                isAnimationActive
                animationDuration={600}
                animationEasing="ease-out"
                connectNulls
                dot={(props: any) => {
                  const isLast = props.index === ultimoIdx;
                  return (
                    <circle
                      key={props.index}
                      cx={props.cx}
                      cy={props.cy}
                      r={isLast ? 5 : 2.5}
                      fill={cor}
                      stroke="var(--card)"
                      strokeWidth={isLast ? 2 : 1}
                    />
                  );
                }}
                activeDot={{
                  r: 6,
                  fill: cor,
                  stroke: "var(--card)",
                  strokeWidth: 2,
                }}
              />
              {isComparativo && (
                <Area
                  type="monotone"
                  dataKey="gerencial"
                  name="gerencial"
                  stroke={corGer}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill={`url(#gradg-${uid})`}
                  isAnimationActive
                  animationDuration={600}
                  animationEasing="ease-out"
                  connectNulls
                  activeDot={{ r: 6, fill: corGer, stroke: "var(--card)", strokeWidth: 2 }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-start">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {pontos[0]?.mes ?? "Valor atual"}
          </span>
          {isComparativo ? (
            <div className="mt-1 flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] text-muted-foreground w-14">Contábil</span>
                <span className="text-2xl font-semibold tabular-nums" style={{ color: cor }}>
                  {formatarValor(valor, ind.modo_analise)}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] text-muted-foreground w-14">Gerencial</span>
                <span className="text-2xl font-semibold tabular-nums" style={{ color: corGer }}>
                  {formatarValor(valorGerencial ?? null, ind.modo_analise)}
                </span>
              </div>
            </div>
          ) : (
            <span
              className="mt-1 text-4xl font-semibold tabular-nums tracking-tight"
              style={{ color: cor }}
            >
              {formatarValor(valor, ind.modo_analise)}
            </span>
          )}
        </div>
      )}

      <p className="mt-3 truncate font-mono text-[10px] text-muted-foreground/80" title={formulaTexto}>
        {formulaTexto}
      </p>

      {/* Botão para mostrar/ocultar valores */}
      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowValues(!showValues);
          }}
          className="text-[10px] text-muted-foreground hover:text-foreground underline flex items-center gap-1"
        >
          {showValues ? (
            <>
              <EyeOff className="h-3 w-3" /> Ocultar valores
            </>
          ) : (
            <>
              <Eye className="h-3 w-3" /> Ver valores utilizados
            </>
          )}
        </button>
      </div>

      {/* Valores dos termos */}
      {showValues && termos.length > 0 && (
        <div className="mt-2 rounded-md border bg-muted/20 p-2 text-xs space-y-0.5">
          <div className="font-medium text-[9px] uppercase tracking-wider text-muted-foreground">
            Composição do cálculo
          </div>
          {termos.map((termo, i) => (
            <div key={i} className="flex justify-between py-0.5 border-b border-border/30 last:border-0">
              <span className="truncate max-w-[65%] text-[10px]">{termo.label}</span>
              <span className="font-mono tabular-nums text-[10px]">
                {termo.valor != null ? formatarValor(termo.valor, "reais") : "—"}
              </span>
            </div>
          ))}
          <div className="pt-0.5 mt-0.5 border-t border-border/50 flex justify-between font-medium text-[10px]">
            <span>Resultado</span>
            <span className="font-mono tabular-nums" style={{ color: cor }}>
              {formatarValor(valor, ind.modo_analise)}
            </span>
          </div>
        </div>
      )}

      {contasFaltantes && contasFaltantes.length > 0 && (
        <div className="mt-2 flex items-start gap-1.5 rounded-md border border-[var(--warning,#f59e0b)]/40 bg-[var(--warning,#f59e0b)]/10 p-2">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-[var(--warning,#f59e0b)]" />
          <p className="text-[11px] leading-snug text-muted-foreground">
            A fórmula usa conta{contasFaltantes.length > 1 ? "s" : ""} que esta empresa
            não possui ({contasFaltantes.slice(0, 4).join(", ")}
            {contasFaltantes.length > 4 ? "…" : ""}), então entrou como zero no
            cálculo. Ajuste a fórmula do indicador para esta empresa.
          </p>
        </div>
      )}



      <div className="mt-2 flex items-start gap-1.5 rounded-md border border-border/60 bg-muted/30 p-2">
        <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
        <p className="text-[11px] leading-snug text-muted-foreground">
          {analiseLoading && !analise
            ? "Analisando…"
            : formatPercentuaisTexto(analise?.texto ?? ind.descricao ?? "—")}
        </p>
      </div>
    </Card>
  );
}