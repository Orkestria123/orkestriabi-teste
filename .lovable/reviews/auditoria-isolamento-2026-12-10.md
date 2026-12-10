# Auditoria de consultas e isolamento — 10/12/2026

## Resultado

Nenhuma leitura entre escritórios foi obtida nos cenários testados. Não foi necessária alteração das funções nem dos dados contábeis.

## Definições conferidas no banco em uso

As 13 funções abaixo são SECURITY DEFINER, fixam search_path em public e negam execução a anon. A autorização é aplicada internamente, não apenas na tela.

| Função | Checagem interna |
| --- | --- |
| drilldown_contas | pode_acessar_empresa |
| drilldown_saldo_mensal | pode_acessar_empresa na consulta |
| indicadores_da_empresa | pode_acessar_empresa na consulta |
| depara_traducao | pode_acessar_empresa |
| depara_traducao_pagina | pode_acessar_empresa |
| dfc_efetivo | pode_ler_escopo |
| dfc_exportar | pode_ler_escopo |
| dfc_exportar_contas | pode_ler_escopo |
| dfc_mapa | pode_acessar_empresa |
| dfc_cobertura | pode_ler_escopo |
| dfc_analiticas_sem_codigo | pode_ler_escopo |
| dfc_sinteticas_pendentes | pode_ler_escopo |
| escopo_plano_empresa | pode_acessar_empresa |

pode_acessar_empresa delega a pode_ler_empresa: exige escritório ativo coincidente e papel oficial; clientes precisam de empresa vinculada. Masters são a exceção autorizada. pode_ler_escopo também confere que a empresa pertence ao escritório informado; consulta sem empresa exige gestão do escritório. dfc_resolucao e dfc_efetivo_escopo são auxiliares sem execução direta por authenticated ou anon; plano_escopo valida pode_ler_empresa.

## Testes autenticados contra os escritórios reais

Foram criadas duas contas temporárias independentes, cada uma com tenant_admin somente em um escritório, sem orkestria_admin. Nenhuma conta de pessoa real foi usada.

- Beltrami: Balanço da Rota Inox carregou. Drilldown retornou 701 contas, indicadores 19 e DFC 240 linhas. As 13 tentativas de consulta da Aramados/Open foram recusadas ou retornaram vazio/autorizado=false.
- Open: Balanço da Aramados carregou. Drilldown retornou 617 contas, indicadores 21 e DFC 584 linhas. As 13 tentativas de consulta da Rota Inox/Beltrami foram recusadas ou retornaram vazio/autorizado=false.
- Os 13 pedidos próprios em cada direção responderam normalmente; funções sem itens naquele filtro retornaram vazio legítimo, não foram contabilizadas como prova positiva de conteúdo.
- Parâmetros mistos (escritório próprio com empresa alheia) foram bloqueados nas funções que recebem os dois identificadores.
- companies, saldos_mensais, saldos_abertura, lancamentos_diario e relatorios_executivos: nenhuma linha alheia em ambas as direções. Leituras próprias de empresas/saldos/diário foram positivas; relatórios próprios foram positivos na Open e vazios na Beltrami.
- Alterar manualmente a empresa na URL não abriu a empresa alheia: a tela permaneceu na empresa autorizada, confirmada por captura e texto renderizado.
- Os quatro testes existentes de hierarquia e isolamento de papéis passaram.

## Limites

Esta revisão cobre as 13 funções listadas, suas checagens auxiliares e duas sessões de gestão local nos escritórios reais; não é certificação de ausência de todas as vulnerabilidades, teste de invasão de infraestrutura ou auditoria de toda função existente. A lista externa completa de 13 nomes não foi fornecida; esta lista inclui os dois nomes citados e as consultas financeiras relacionadas. O portal cliente foi verificado na revisão anterior, não repetido aqui. A ativação dos cabeçalhos no domínio publicado continua dependendo da publicação/releitura descrita no roadmap.

As permissões temporárias são removidas ao concluir. Nenhum registro contábil foi criado, alterado ou apagado.