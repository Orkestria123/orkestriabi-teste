// Capital de Giro em formato de planilha (como a DFC): uma linha por conta
// da fórmula configurada pelo escritório, uma coluna por período, e um único
// gráfico com a evolução período a período.
import { useState } from "react";
import { FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatBRL, formatBRLCompact } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_STYLE } from "@/lib/chart-config";
import type { CapitalGiroEstrutura } from "@/components/analise/analises-dinamicas";

interface CapitalGiroEstruturalProps {
  dados: CapitalGiroEstrutura;
  empresa: string;
  periodo: string;
  escritorio: string;
  corPrimaria?: string | null;
  logoUrl?: string | null;
}

function labelPeriodo(p: string): string {
  if (/^\d{4}$/.test(p)) return p;
  const d = new Date(`${p}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return p;
  return `${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
}

function celula(v: number | null): string {
  if (v == null) return "—";
  return formatBRL(v);
}

function nomeArquivo(empresa: string, periodos: string[], extensao: "xlsx" | "pdf"): string {
  const empresaLimpa = empresa
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "empresa";
  const primeiro = periodos[0]?.slice(0, 10) ?? "periodo";
  const ultimo = periodos[periodos.length - 1]?.slice(0, 10) ?? primeiro;
  return `capital-de-giro-${empresaLimpa}-${primeiro}_${ultimo}.${extensao}`;
}

function baixar(blob: Blob, arquivo: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = arquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function CapitalGiroEstrutural({
  dados,
  empresa,
  periodo,
  escritorio,
  corPrimaria,
  logoUrl,
}: CapitalGiroEstruturalProps) {
  const { periodos, linhas, total, nome, descricao } = dados;
  const [exportando, setExportando] = useState<"xlsx" | "pdf" | null>(null);
  const serie = periodos.map((p, i) => ({
    periodo: labelPeriodo(p),
    valor: total[i] ?? null,
  }));

  const exportar = async (formato: "xlsx" | "pdf") => {
    if (exportando) return;
    setExportando(formato);
    try {
      const modulo = await import("@/lib/capital-giro-export");
      const arquivo = nomeArquivo(empresa, periodos, formato);
      if (formato === "xlsx") {
        baixar(modulo.gerarCapitalGiroXlsx(dados), arquivo);
      } else {
        const blob = await modulo.gerarCapitalGiroPdf(dados, {
          empresa,
          periodo,
          escritorio,
          corPrimaria: corPrimaria ?? null,
          logoUrl: logoUrl ?? null,
        });
        baixar(blob, arquivo);
      }
      toast.success(formato === "xlsx" ? "Excel exportado com sucesso." : "PDF exportado com sucesso.");
    } catch (erro) {
      console.error("Falha ao exportar Capital de Giro", erro);
      toast.error(`Não foi possível exportar o ${formato === "xlsx" ? "Excel" : "PDF"}. Tente novamente.`);
    } finally {
      setExportando(null);
    }
  };

  const semDados = periodos.length === 0 || linhas.length === 0;

  return (
    <div className="space-y-5">
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold">{nome}</h3>
            {descricao && (
              <p className="text-xs text-muted-foreground mt-0.5">{descricao}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2"
              disabled={semDados || exportando !== null}
              onClick={() => void exportar("xlsx")}
              aria-label="Exportar Capital de Giro para Excel"
            >
              {exportando === "xlsx" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
              {exportando === "xlsx" ? "Gerando…" : "Exportar Excel"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2"
              disabled={semDados || exportando !== null}
              onClick={() => void exportar("pdf")}
              aria-label="Exportar relatório de Capital de Giro em PDF"
            >
              {exportando === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              {exportando === "pdf" ? "Gerando…" : "Exportar PDF"}
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 text-muted-foreground">
                <th className="text-left font-medium px-4 py-2 sticky left-0 bg-muted/50 min-w-[260px]">
                  Conta
                </th>
                {periodos.map((p) => (
                  <th key={p} className="text-right font-medium px-4 py-2 whitespace-nowrap">
                    {labelPeriodo(p)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhas.map((l, idx) => (
                <tr key={`${l.label}-${idx}`} className="border-t hover:bg-muted/30">
                  <td className="px-4 py-2 sticky left-0 bg-background">
                    <span className="text-muted-foreground mr-1">
                      ({l.sinal})
                    </span>
                    {l.label}
                  </td>
                  {l.valores.map((v, i) => (
                    <td
                      key={i}
                      className={cn(
                        "px-4 py-2 text-right tabular-nums whitespace-nowrap",
                        v != null && v < 0 && "text-destructive",
                      )}
                    >
                      {celula(v)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t-2 bg-muted/40 font-semibold">
                <td className="px-4 py-2.5 sticky left-0 bg-muted/40">
                  (=) Capital de Giro
                </td>
                {total.map((v, i) => (
                  <td
                    key={i}
                    className={cn(
                      "px-4 py-2.5 text-right tabular-nums whitespace-nowrap",
                      v != null && v < 0 && "text-destructive",
                    )}
                  >
                    {celula(v)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="text-sm font-semibold mb-1">Evolução do Capital de Giro</h3>
        <p className="text-xs text-muted-foreground mb-4">
          Resultado da planilha em cada período selecionado.
        </p>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={serie} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
            <CartesianGrid {...GRID_PROPS} />
            <XAxis dataKey="periodo" {...AXIS_PROPS} />
            <YAxis tickFormatter={(v) => formatBRLCompact(Number(v))} width={90} {...AXIS_PROPS} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: any) => formatBRL(Number(v))} />
            <Line
              type="monotone"
              dataKey="valor"
              stroke="var(--chart-1)"
              strokeWidth={2}
              dot={{ r: 3 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
