import { participantePorCodigo } from "./validacao-contas";

export const GRUPOS_PARTICIPANTES = [
  { valor: "1.01.02.01.01", rotulo: "Clientes Nacionais" },
  { valor: "1.01.02.01.02", rotulo: "Clientes Estrangeiros" },
  { valor: "2.01.01.01.01", rotulo: "Fornecedores Nacionais" },
  { valor: "2.01.01.01.02", rotulo: "Fornecedores Estrangeiros" },
] as const;

export type GrupoParticipante = (typeof GRUPOS_PARTICIPANTES)[number]["valor"];

/** Mantém a distinção nacional/estrangeiro ao corrigir o lado do Balanço. */
export function grupoCorrecaoParticipante(
  codigo: string,
  classificacaoAtual: string | null,
): GrupoParticipante | null {
  const participante = participantePorCodigo(codigo);
  if (!participante || !classificacaoAtual) return null;
  const cls = classificacaoAtual;
  if (participante === "Cliente") {
    return cls.startsWith("2.01.01.01.02") ? "1.01.02.01.02" : "1.01.02.01.01";
  }
  return cls.startsWith("1.01.02.01.02") ? "2.01.01.01.02" : "2.01.01.01.01";
}
