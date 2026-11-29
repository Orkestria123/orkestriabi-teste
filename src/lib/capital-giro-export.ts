import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { CapitalGiroEstrutura } from "@/components/analise/analises-dinamicas";
import { formatBRL, formatBRLCompact, formatBRLPlain } from "@/lib/format";
import headingFont from "@/assets/report-fonts/Poppins-SemiBold.ttf?url";
import bodyFont from "@/assets/report-fonts/PublicSans-Regular.ttf?url";

export interface CapitalGiroExportMeta {
  empresa: string;
  periodo: string;
  escritorio: string;
  corPrimaria?: string | null;
  logoUrl?: string | null;
  geradoEm?: Date;
}

export interface ResumoCapitalGiro {
  atual: number | null;
  anterior: number | null;
  variacao: number | null;
  variacaoPercentual: number | null;
  periodoAtual: string;
  menor: { valor: number; periodo: string } | null;
  maior: { valor: number; periodo: string } | null;
}

const MIME_XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const PDF_W = 841.89;
const PDF_H = 595.28;
const PDF_M = 42;
const PERIODOS_POR_TABELA = 8;

type RGB = [number, number, number];

export function labelPeriodoCapitalGiro(periodo: string): string {
  if (/^\d{4}$/.test(periodo)) return periodo;
  const data = new Date(`${periodo}T00:00:00Z`);
  if (Number.isNaN(data.getTime())) return periodo;
  return `${String(data.getUTCMonth() + 1).padStart(2, "0")}/${data.getUTCFullYear()}`;
}

function percentual(valor: number | null): string {
  if (valor == null) return "—";
  const abs = Math.abs(valor).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return valor < 0 ? `(${abs}%)` : `${abs}%`;
}

function valorValido(valor: number | null | undefined): valor is number {
  return valor != null && Number.isFinite(valor);
}

export function resumirCapitalGiro(dados: CapitalGiroEstrutura): ResumoCapitalGiro {
  const ultimoIndice = Math.max(0, dados.total.length - 1);
  const atual = dados.total[ultimoIndice] ?? null;
  const anterior = ultimoIndice > 0 ? (dados.total[ultimoIndice - 1] ?? null) : null;
  const variacao = valorValido(atual) && valorValido(anterior) ? atual - anterior : null;
  const variacaoPercentual =
    valorValido(atual) && valorValido(anterior) && Math.abs(anterior) > 1e-9
      ? ((atual - anterior) / Math.abs(anterior)) * 100
      : null;

  let menor: ResumoCapitalGiro["menor"] = null;
  let maior: ResumoCapitalGiro["maior"] = null;
  dados.total.forEach((valor, indice) => {
    if (!valorValido(valor)) return;
    const periodo = labelPeriodoCapitalGiro(dados.periodos[indice] ?? "");
    if (!menor || valor < menor.valor) menor = { valor, periodo };
    if (!maior || valor > maior.valor) maior = { valor, periodo };
  });

  return {
    atual: valorValido(atual) ? atual : null,
    anterior: valorValido(anterior) ? anterior : null,
    variacao,
    variacaoPercentual,
    periodoAtual: labelPeriodoCapitalGiro(dados.periodos[ultimoIndice] ?? ""),
    menor,
    maior,
  };
}

export function montarWorkbookCapitalGiro(dados: CapitalGiroEstrutura): XLSX.WorkBook {
  const cabecalho = [
    "Conta",
    "Sinal",
    ...dados.periodos.map(labelPeriodoCapitalGiro),
  ];
  const linhas = dados.linhas.map((linha) => [
    linha.label,
    linha.sinal,
    ...linha.valores.map((valor) => (valorValido(valor) ? valor : "—")),
  ]);
  const total = [
    "(=) Capital de Giro",
    "=",
    ...dados.total.map((valor) => (valorValido(valor) ? valor : "—")),
  ];
  const planilha = XLSX.utils.aoa_to_sheet([cabecalho, ...linhas, total]);
  planilha["!cols"] = [
    { wch: 58 },
    { wch: 8 },
    ...dados.periodos.map(() => ({ wch: 20 })),
  ];
  planilha["!autofilter"] = {
    ref: XLSX.utils.encode_range({
      s: { r: 0, c: 0 },
      e: { r: linhas.length + 1, c: cabecalho.length - 1 },
    }),
  };

  for (let linha = 1; linha <= linhas.length + 1; linha += 1) {
    for (let coluna = 2; coluna < cabecalho.length; coluna += 1) {
      const celula = planilha[XLSX.utils.encode_cell({ r: linha, c: coluna })];
      if (celula && celula.t === "n") {
        celula.z = 'R$ #,##0.00;[Red](R$ #,##0.00);"-"';
      }
    }
  }

  const workbook = XLSX.utils.book_new();
  workbook.Props = {
    Title: "Capital de Giro",
    Subject: dados.nome,
    Author: "Orkestria BI",
  };
  XLSX.utils.book_append_sheet(workbook, planilha, "Capital de Giro");
  return workbook;
}

export function gerarCapitalGiroXlsx(dados: CapitalGiroEstrutura): Blob {
  const workbook = montarWorkbookCapitalGiro(dados);
  const bytes = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
    compression: true,
  });
  return new Blob([bytes], { type: MIME_XLSX });
}

async function carregarFontes(doc: jsPDF): Promise<void> {
  await Promise.all(
    [
      [headingFont, "Poppins"],
      [bodyFont, "PublicSans"],
    ].map(async ([url, nome]) => {
      if (!url || !nome) return;
      const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
      let binario = "";
      for (const byte of bytes) binario += String.fromCharCode(byte);
      doc.addFileToVFS(`${nome}.ttf`, btoa(binario));
      doc.addFont(`${nome}.ttf`, nome, "normal");
      doc.addFont(`${nome}.ttf`, nome, "bold");
    }),
  );
}

async function imagemDataUrl(url?: string | null): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith("data:")) return url;
  try {
    const blob = await (await fetch(url)).blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function rgb(hex?: string | null): RGB {
  const normalizado = hex?.trim().replace("#", "") ?? "";
  if (/^[0-9a-f]{6}$/i.test(normalizado)) {
    return [
      Number.parseInt(normalizado.slice(0, 2), 16),
      Number.parseInt(normalizado.slice(2, 4), 16),
      Number.parseInt(normalizado.slice(4, 6), 16),
    ];
  }
  return [62, 64, 149];
}

function compacto(valor: number): string {
  const texto = formatBRLCompact(Math.abs(valor));
  return valor < 0 ? `(${texto})` : texto;
}

function preencher(doc: jsPDF, cor: RGB): void {
  doc.setFillColor(cor[0], cor[1], cor[2]);
}

function traco(doc: jsPDF, cor: RGB): void {
  doc.setDrawColor(cor[0], cor[1], cor[2]);
}

function texto(
  doc: jsPDF,
  tamanho: number,
  cor: RGB,
  estilo: "normal" | "bold" = "normal",
): void {
  doc.setFont(estilo === "bold" ? "Poppins" : "PublicSans", "normal");
  doc.setFontSize(tamanho);
  doc.setTextColor(cor[0], cor[1], cor[2]);
}

export async function gerarCapitalGiroPdf(
  dados: CapitalGiroEstrutura,
  meta: CapitalGiroExportMeta,
): Promise<Blob> {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  await carregarFontes(doc);
  const logo = await imagemDataUrl(meta.logoUrl);
  const resumo = resumirCapitalGiro(dados);
  const primaria = rgb(meta.corPrimaria);
  const tinta: RGB = [30, 34, 48];
  const secundaria: RGB = [103, 108, 126];
  const linha: RGB = [224, 227, 235];
  const fundo: RGB = [247, 248, 251];
  const branco: RGB = [255, 255, 255];
  const negativo: RGB = [190, 38, 48];
  const geradoEm = meta.geradoEm ?? new Date();
  const dataGeracao = geradoEm.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

  doc.setProperties({
    title: `Capital de Giro — ${meta.empresa}`,
    subject: `${dados.nome} — ${meta.periodo}`,
    author: meta.escritorio,
    creator: "Orkestria BI",
  });

  const adicionarLogo = (x: number, y: number, largura: number, altura: number) => {
    if (!logo) return;
    try {
      const propriedades = doc.getImageProperties(logo);
      const escala = Math.min(largura / propriedades.width, altura / propriedades.height);
      const w = propriedades.width * escala;
      const h = propriedades.height * escala;
      doc.addImage(logo, x + (largura - w) / 2, y + (altura - h) / 2, w, h);
    } catch {
      // O relatório permanece completo mesmo se a imagem externa não puder ser lida.
    }
  };

  const cabecalho = (titulo: string, subtitulo: string) => {
    preencher(doc, primaria);
    doc.rect(0, 0, PDF_W, 5, "F");
    texto(doc, 8, primaria, "bold");
    doc.text(meta.escritorio.toUpperCase(), PDF_M, 29);
    texto(doc, 20, tinta, "bold");
    doc.text(titulo, PDF_M, 58);
    texto(doc, 9, secundaria);
    doc.text(subtitulo, PDF_M, 78, { maxWidth: PDF_W - PDF_M * 2 - 100 });
    adicionarLogo(PDF_W - PDF_M - 82, 18, 82, 55);
    traco(doc, linha);
    doc.setLineWidth(0.6);
    doc.line(PDF_M, 91, PDF_W - PDF_M, 91);
  };

  // Página 1 — identificação, resumo executivo e evolução.
  cabecalho("Relatório de Capital de Giro", `${meta.empresa}  |  ${meta.periodo}`);
  texto(doc, 9, secundaria);
  doc.text(dados.nome, PDF_M, 112);
  if (dados.descricao) {
    doc.text(dados.descricao, PDF_M, 127, { maxWidth: PDF_W - PDF_M * 2 });
  }

  const cardsY = 143;
  const cardsGap = 10;
  const cardW = (PDF_W - PDF_M * 2 - cardsGap * 3) / 4;
  const cards = [
    { titulo: `Capital de Giro · ${resumo.periodoAtual}`, valor: formatBRL(resumo.atual) },
    {
      titulo: "Variação sobre o período anterior",
      valor: formatBRL(resumo.variacao),
      detalhe: percentual(resumo.variacaoPercentual),
    },
    {
      titulo: `Menor saldo${resumo.menor ? ` · ${resumo.menor.periodo}` : ""}`,
      valor: formatBRL(resumo.menor?.valor),
    },
    {
      titulo: `Maior saldo${resumo.maior ? ` · ${resumo.maior.periodo}` : ""}`,
      valor: formatBRL(resumo.maior?.valor),
    },
  ];
  cards.forEach((card, indice) => {
    const x = PDF_M + indice * (cardW + cardsGap);
    preencher(doc, fundo);
    doc.roundedRect(x, cardsY, cardW, 66, 5, 5, "F");
    texto(doc, 7.5, secundaria, "bold");
    doc.text(card.titulo, x + 11, cardsY + 17, { maxWidth: cardW - 22 });
    texto(doc, 12.5, tinta, "bold");
    doc.text(card.valor, x + 11, cardsY + 42, { maxWidth: cardW - 22 });
    if (card.detalhe) {
      texto(doc, 8, secundaria);
      doc.text(card.detalhe, x + 11, cardsY + 57);
    }
  });

  texto(doc, 12, tinta, "bold");
  doc.text("Evolução no período", PDF_M, 239);
  texto(doc, 8, secundaria);
  doc.text("Resultado da fórmula configurada · valores em R$", PDF_M, 254);

  const chart = { x: PDF_M + 58, y: 272, w: PDF_W - PDF_M * 2 - 78, h: 210 };
  const valores = dados.total.map((valor, indice) => ({
    valor: valorValido(valor) ? valor : null,
    periodo: labelPeriodoCapitalGiro(dados.periodos[indice] ?? ""),
  }));
  const numeros = valores.flatMap((item) => (item.valor == null ? [] : [item.valor]));
  if (numeros.length > 0) {
    let minimo = Math.min(0, ...numeros);
    let maximo = Math.max(0, ...numeros);
    if (Math.abs(maximo - minimo) < 1e-9) {
      maximo += 1;
      minimo -= 1;
    }
    const margem = (maximo - minimo) * 0.08;
    maximo += margem;
    minimo -= margem;
    const yValor = (valor: number) =>
      chart.y + chart.h - ((valor - minimo) / (maximo - minimo)) * chart.h;
    const xIndice = (indice: number) =>
      chart.x + (valores.length <= 1 ? chart.w / 2 : (indice / (valores.length - 1)) * chart.w);

    for (let indice = 0; indice <= 4; indice += 1) {
      const valor = minimo + ((maximo - minimo) * indice) / 4;
      const y = yValor(valor);
      traco(doc, Math.abs(valor) < (maximo - minimo) / 100 ? secundaria : linha);
      doc.setLineWidth(Math.abs(valor) < (maximo - minimo) / 100 ? 0.8 : 0.4);
      doc.line(chart.x, y, chart.x + chart.w, y);
      texto(doc, 7, secundaria);
      doc.text(compacto(valor), chart.x - 8, y + 2.5, { align: "right" });
    }

    traco(doc, primaria);
    doc.setLineWidth(2);
    for (let indice = 1; indice < valores.length; indice += 1) {
      const anterior = valores[indice - 1];
      const atual = valores[indice];
      if (anterior?.valor == null || atual?.valor == null) continue;
      doc.line(xIndice(indice - 1), yValor(anterior.valor), xIndice(indice), yValor(atual.valor));
    }
    valores.forEach((item, indice) => {
      if (item.valor == null) return;
      preencher(doc, primaria);
      doc.circle(xIndice(indice), yValor(item.valor), 2.6, "F");
    });

    const salto = Math.max(1, Math.ceil(valores.length / 12));
    valores.forEach((item, indice) => {
      if (indice % salto !== 0 && indice !== valores.length - 1) return;
      texto(doc, 7, secundaria);
      doc.text(item.periodo, xIndice(indice), chart.y + chart.h + 17, { align: "center" });
    });
  } else {
    texto(doc, 10, secundaria);
    doc.text("Não há valores calculados para os períodos selecionados.", chart.x, chart.y + 70);
  }

  // Páginas seguintes — a tabela integral, dividida em blocos para preservar a leitura.
  const blocos: number[][] = [];
  for (let inicio = 0; inicio < dados.periodos.length; inicio += PERIODOS_POR_TABELA) {
    blocos.push(
      Array.from(
        { length: Math.min(PERIODOS_POR_TABELA, dados.periodos.length - inicio) },
        (_, deslocamento) => inicio + deslocamento,
      ),
    );
  }

  blocos.forEach((indices, blocoIndice) => {
    doc.addPage("a4", "landscape");
    const primeiro = labelPeriodoCapitalGiro(dados.periodos[indices[0] ?? 0] ?? "");
    const ultimo = labelPeriodoCapitalGiro(dados.periodos[indices[indices.length - 1] ?? 0] ?? "");
    const intervalo = primeiro === ultimo ? primeiro : `${primeiro} a ${ultimo}`;
    const subtitulo = `${meta.empresa}  |  ${intervalo}  |  Valores em R$${blocos.length > 1 ? `  |  Parte ${blocoIndice + 1} de ${blocos.length}` : ""}`;
    const corpo = [
      ...dados.linhas.map((item) => [
        item.label,
        `(${item.sinal})`,
        ...indices.map((indice) => formatBRLPlain(item.valores[indice])),
      ]),
      [
        "(=) Capital de Giro",
        "(=)",
        ...indices.map((indice) => formatBRLPlain(dados.total[indice])),
      ],
    ];
    const larguraNumerica = (PDF_W - PDF_M * 2 - 282) / Math.max(1, indices.length);

    autoTable(doc, {
      startY: 108,
      margin: { top: 108, bottom: 45, left: PDF_M, right: PDF_M },
      tableWidth: PDF_W - PDF_M * 2,
      head: [["Conta", "Sinal", ...indices.map((indice) => labelPeriodoCapitalGiro(dados.periodos[indice] ?? ""))]],
      body: corpo,
      rowPageBreak: "avoid",
      styles: {
        font: "PublicSans",
        fontSize: 7.5,
        cellPadding: 4,
        overflow: "linebreak",
        textColor: tinta,
        lineColor: linha,
        lineWidth: 0.35,
      },
      headStyles: { fillColor: primaria, textColor: branco, font: "Poppins", fontStyle: "normal" },
      columnStyles: {
        0: { cellWidth: 246, halign: "left" },
        1: { cellWidth: 36, halign: "center" },
        ...Object.fromEntries(indices.map((_, indice) => [indice + 2, { cellWidth: larguraNumerica, halign: "center" }])),
      },
      didParseCell: (event) => {
        if (event.section === "head") {
          event.cell.styles.halign = event.column.index === 0 ? "left" : "center";
        }
        if (event.section !== "body") return;
        const ultimaLinha = event.row.index === corpo.length - 1;
        if (ultimaLinha) {
          event.cell.styles.font = "Poppins";
          event.cell.styles.fillColor = fundo;
        }
        if (event.column.index >= 2) {
          event.cell.styles.halign = "center";
          const valor = ultimaLinha
            ? dados.total[indices[event.column.index - 2] ?? -1]
            : dados.linhas[event.row.index]?.valores[indices[event.column.index - 2] ?? -1];
          if (valorValido(valor) && valor < 0) event.cell.styles.textColor = negativo;
        }
      },
      didDrawPage: () => cabecalho("Composição do Capital de Giro", subtitulo),
    });
  });

  // Encerramento — critérios e rastreabilidade do cálculo.
  doc.addPage("a4", "landscape");
  cabecalho("Metodologia e notas", `${meta.empresa}  |  ${meta.periodo}`);
  const notas = [
    {
      titulo: "Base de cálculo",
      texto: `${dados.nome}. O resultado de cada período é obtido pela fórmula configurada pelo escritório, aplicada aos saldos contábeis efetivamente utilizados nas demonstrações.`,
    },
    {
      titulo: "Sinais e apresentação",
      texto: "Os sinais (+) e (−) identificam como cada conta participa da fórmula. Valores negativos aparecem entre parênteses. O traço (—) indica ausência de valor calculado para o período.",
    },
    {
      titulo: "Leitura do resultado",
      texto: "A linha Capital de Giro reúne o resultado final de cada período. A variação do resumo compara o último período com o imediatamente anterior; a variação percentual usa o valor absoluto do período anterior como base.",
    },
    {
      titulo: "Escopo deste relatório",
      texto: `Visão contábil. Empresa: ${meta.empresa}. Períodos apresentados: ${meta.periodo}. Este documento reproduz a análise exibida no Orkestria BI e não substitui as demonstrações contábeis completas.`,
    },
  ];
  notas.forEach((nota, indice) => {
    const coluna = indice % 2;
    const linhaNota = Math.floor(indice / 2);
    const x = PDF_M + coluna * ((PDF_W - PDF_M * 2) / 2 + 8);
    const y = 122 + linhaNota * 142;
    const w = (PDF_W - PDF_M * 2) / 2 - 8;
    preencher(doc, fundo);
    doc.roundedRect(x, y, w, 116, 5, 5, "F");
    texto(doc, 11, primaria, "bold");
    doc.text(nota.titulo, x + 15, y + 23);
    texto(doc, 9, tinta);
    const paragrafo = doc.splitTextToSize(nota.texto, w - 30);
    doc.text(paragrafo, x + 15, y + 43, { lineHeightFactor: 1.45 });
  });
  texto(doc, 8, secundaria);
  doc.text(`Relatório gerado em ${dataGeracao} pelo Orkestria BI.`, PDF_M, 440);

  const totalPaginas = doc.getNumberOfPages();
  for (let pagina = 1; pagina <= totalPaginas; pagina += 1) {
    doc.setPage(pagina);
    traco(doc, linha);
    doc.setLineWidth(0.5);
    doc.line(PDF_M, PDF_H - 32, PDF_W - PDF_M, PDF_H - 32);
    texto(doc, 7.5, secundaria);
    doc.text(`${meta.escritorio} · Orkestria BI · Material privado e confidencial`, PDF_M, PDF_H - 17);
    doc.text(`${pagina} / ${totalPaginas}`, PDF_W - PDF_M, PDF_H - 17, { align: "right" });
  }

  return doc.output("blob");
}
