# Roadmap — ajustes BI (25/09/2026)

## Ozelame 2025 e drill-down da DRE — 17/12
- [x] Validar o Balanço da Ozelame em 2025 contra a ECD e eliminar somente a duplicidade comprovada da conta Santa Eulalia (códigos 334 e 7551), sem alterar a ECD original. Migração 0104 corrige o retorno DELETE da trava autorizada; 12 meses reaplicados, 100 aberturas com soma zero, movimento mensal zero e 70 lançamentos apenas em 7551. Contábil e Gerencial fecham nos 12 meses; dezembro Ativo = Passivo + PL = R$ 2.313.510,38.
- [x] Limitar a largura do detalhamento da DRE, alinhá-lo à direita/sob o acumulado e conferir uma seleção de um mês, vários meses e tela estreita. Máximo 1.152 px, limite pela janela e alinhamento à esquerda abaixo de 640 px; testes reais em 12 meses, dezembro e 407 px sem erros.

## Ponto de Equilíbrio — planilha Mackerduz 14/12
- [x] Planilha "DRE - 11/2026 - MC e PE": 172 contas com saldos iguais ao BI (mês e acumulado). 134 atribuições custo/despesa fixo/variável gravadas só para a Mackerduz (alocacao_gasto_empresa, migração 0103).
- [x] Cálculo em /analise passa ao método da planilha: base na receita líquida, IR/CSLL e outras receitas fora dos gastos, PE bruto equivalente e PE financeiro. Oito testes; tela real da Mackerduz conferida: novembro PE R$ 3.354.236,62 e acumulado R$ 33.170.788,29, lucro líquido igual à planilha.
- [ ] Pedágio (conta 4986): fixa e variável caem na mesma conta do BI; mantido como variável, diferença de R$ 480,99 em novembro e R$ 3.906,48 no ano — aguarda resposta do usuário. Método para todas as empresas também aguarda confirmação.

## Carregamento ECD e grade por função — 11/12
- [x] Mangueplast: reproduzido 403 «permission denied for function ecd_marcar_encerramento» na sessão autenticada. Migração 0102 restitui execução autenticada com validação interna de gestão do tenant e empresa; anon permanece bloqueado. Etapa real da importação retornou 200 e tela ECD conferida sem erros; seis testes aprovados. Arquivo permanece em espera: não reaplicados saldos ou diário reais durante a verificação.
- [x] Grade em Usuários → Permissões com funções personalizadas, função superior, atribuição aos clientes e origem de cada permissão; exceção individual > função > ancestrais > padrão. Masters e gestão local preservados; listagem limitada ao escritório ativo.
- [x] Treze testes aprovados; gestor temporário criou duas funções, definiu hierarquia, atribuiu ao cliente pela grade e releu após atualizar. Cliente temporário confirmou herança, exceção individual, nenhuma empresa de outro escritório e escrita em funções recusada. Telas computador/celular conferidas; funções, atribuições e acessos de teste removidos.

## Auditoria RPC e isolamento real — 10/12
- [x] Revisadas 13 RPCs de consulta financeira: todas SECURITY DEFINER, search_path público fixo, execução anônima negada e checagem interna de empresa/escopo; auxiliares DFC sem execução direta por usuários e plano_escopo com autorização.
- [x] Duas contas temporárias independentes, gestores locais sem administração geral nos escritórios reais Open e Beltrami: 26 consultas próprias válidas e 26 tentativas cruzadas bloqueadas; cinco tabelas por direção sem linhas alheias; parâmetros mistos recusados. Telas autenticadas exibem balanços próprios e não abrem empresa alheia. Quatro testes de papéis aprovados; dados contábeis preservados. Evidências e limites em .lovable/reviews/auditoria-isolamento-2026-12-10.md.

## Cabeçalhos de segurança — 10/12
- [x] Aplicar CSP com hashes por resposta, bloqueio de enquadramento por terceiros e Permissions-Policy, preservando o editor e o BI.
- [x] Conferir tabelas públicas sem RLS e leituras irrestritas: nenhuma tabela sem RLS; quatro políticas de leitura autenticada apenas em catálogos de referência.
- [x] Cabeçalhos e 7 testes específicos aprovados; entrada e Balanço demonstrativo carregam sob política restrita, e script não autorizado foi bloqueado. Domínio oficial ainda depende de publicação e releitura dos cabeçalhos após publicar.

## Balanço Beltrami e Aramdos Masutti Copat — 07/12
- [x] Somente o Passivo da Beltrami recua para o nível 2; Ativo permanece no nível 3. Testes e tela real da Rota Inox confirmaram a diferença de expansão.
- [x] Aramdos: diferença fixa de R$ 481.762,23 causada por abertura incompleta. Reaplicação autorizada gravou 250 aberturas com soma zero; 11 meses equilibrados nas visões Contábil, Gerencial e Comparativa. Novembro: Ativo = Passivo + PL = R$ 7.746.592,21.

## Segurança e administradores masters — 05/12
- [x] Administração geral limitada às contas confirmadas de Georg, Marcos e Marina; gestão local dos demais administradores preservada.
- [x] Autoelevação removida e campos de acesso do próprio perfil protegidos pelos vínculos oficiais; tentativas reais recusadas.
- [x] Escritas contábeis, De-Para, DFC, plano, indicadores e agregações exigem gestão, com segunda trava nas tabelas; 16 rotinas apontadas revisadas.
- [x] Leituras financeiras validam empresa, escritório e vínculo; cliente temporário leu somente a Rota Inox e não leu outra empresa.
- [x] Cadastros, IA e busca de imagens restritos; destinos internos e redirecionamentos bloqueados, com testes.
- [x] Logotipos separados por escritório e links de relatórios válidos por 60 segundos; caminhos irmãos revisados.
- [x] Verificação básica sem problemas e 25 achados profundos resolvidos; testes de gestor, cliente, master e arquivos concluídos.

## Conferência do diário — fornecedores e lote 30/11
- [x] Corrigidas 12 contas automáticas de fornecedores no Ativo (11 Pipeor e 1 Benfatto) e 1 cliente sob Fornecedores na Transpio; códigos e nomes preservados, todos na classificação individual correta.
- [x] Seleção por página ou acumulada entre páginas e alocação em lote em Clientes/Fornecedores Nacionais ou Estrangeiros; fluxo real Pipeor conferido.
- [x] Reprocessamento de todas as divergências automáticas da empresa preservando manuais e nacional/estrangeiro, sem incluir contas sem alocação; nenhuma divergência restante no Open e Balanços Pipeor/Benfatto/Transpio equilibrados em todos os meses e visões.

## Capital de Giro — exportações 29/11
- [x] Exportar a tabela consultada em Excel e relatório completo em PDF, respeitando empresa, períodos e identidade do escritório; quatro testes e downloads reais da Alumiconte conferidos, com PDF de quatro páginas inspecionado.

## Participantes ECD e Natursuc — 28/11
- [x] Revisadas 52 ECDs de 17 empresas; 30.435 contas preservadas individualmente em 12 empresas, nenhum vínculo analítico ECD para AGG e nenhuma colisão restante; classificações individuais preservadas. Rotina idempotente com código de origem completo; 26 testes aprovados.
- [x] Natursuc: abertura de 31/07/2025 já incorpora resultado jan–jul; corrigido resultado duplicado de R$ 2.523.556,86 sem alterar originais. Reaplicados 36 meses, todos equilibrados nas duas visões; dezembro R$ 66.355.062,20, conta individual e celular conferidos, sem erros de execução.
- [ ] Concluir atualização e releitura de saldos/diários das demais empresas corrigidas — chamadas de atualização ultrapassaram o prazo do serviço; operação conjunta de diário não foi confirmada e foi interrompida sem resultado. Natursuc concluída; saldos Alumiconte reaplicados em 72 meses, mas conferência final das demais não concluída. Não declarar todas as empresas conciliadas.

## Dalmobile e consistência de balanços — 25/11
- [x] Dalmobile ECD: corrigidas as contrapartidas derivadas de encerramento de dezembro/2024 (R$ 9.678.261,52) e dezembro/2025 (R$ 6.862.505,16); registros originais preservados, diário e saldos fechados.
- [x] Dalmobile Gerencial 2026: abertura ECD não descarta ajustes anteriores; os 34 meses de 2024–2026 fecham em ambas as visões, dezembro/2025 e outubro/2026 conferidos na tela.
- [x] Consistência rígida em todas as empresas: meses e visões independentes, diferenças de um centavo em vermelho, totais ausentes/duplicados inválidos, ajustes completos e sem descarte silencioso; testes e computador/celular/demo conferidos.
- [x] Auditoria da sessão Open: 34 empresas, 26 com dados, 676 meses; 23 empresas com dados equilibradas e diferenças identificadas em Nicolini (3 meses), Bio (dezembro/2025) e Mackerduz (12 meses/2025), sem forçar saldos. Oito empresas sem dados não foram consideradas aprovadas. Outros escritórios não foram consultados nesta sessão.

## Alumiconte — 19/11
- [x] Incluir ALU-0039 no EBITDA somente da Alumiconte; fórmula, quatro testes e EBITDA dezembro/2025 R$ 1.412.679,76 conferidos na tela.
- [x] Conferir Ativo e Passivo de 2020 a 2025: todos fecham, mas ALU-0005 e ALU-0006 estão nos lados opostos à ECD. Diferenças: 2020 R$ 103.176,64; 2021 R$ 220.697,07; 2022 R$ 386.510,20; 2023 R$ 147.209,70; 2024 R$ 256.919,82; 2025 R$ 222.134,50.
- [x] Reclassificar ALU-0005 para Ativo e ALU-0006 para Passivo — confirmado e executado conforme ECD na tarefa anterior; Alumiconte revalidada nesta auditoria em 72 meses.

## Gebb Work — arquivos 18/11
- [x] Entregar julho, agosto e setembro/2026 da ECD em três planilhas com códigos e descrições do de-para, preservando a origem; 260/261/263 contas, todos os vínculos e valores conferidos, sem alterar a contabilidade.

## Supriaço — 18/11
- [x] Corrigir criação individual nas ferramentas do Diário/conferência e 131 vínculos da Supriaço; gravação, lote idempotente, contas individuais e 12 testes conferidos
- [x] Exceções 556653/556654/551481 confirmadas e reclassificadas como Clientes Nacionais somente na Supriaço; Fornecedores outubro/2026 R$ 540.505,22 conferidos na tela, BP equilibrado em R$ 5.790.558,32; cinco testes aprovados

## Alumiconte — 17/11
- [x] Corrigir tradução duplicada dos saldos ECD e aberturas pelo de-para do Diário, usando origem_ecd; oito testes aprovados, receita 2025 R$ 235.452.711,27 conferida na tela
- [x] Conferir 2020–2025: resultados DRE iguais à ECD e Balanços de dezembro equilibrados. Em 2025, lucro R$ 7.032.027,94, BP R$ 123.625.030,78; saldos aplicados iguais ao diário ECD sem encerramento. Diferenças de alocação entre grupos documentadas, sem alterar o plano/vínculos do usuário

## Diário e abertura — 09/11
- [x] Incluir filtros Clientes/Fornecedores e somente divergentes antes da paginação, com alteração direta por empresa no Diário; gravação e releitura pela tela conferidas, seis testes aprovados
- [x] Validar Rota Inox dezembro/2025: 17 fornecedores realocados só nesta empresa, diferença R$ 166.442,35; Clientes Nacionais R$ 5.221.853,40, Fornecedores Nacionais R$ 3.395.796,50; motor do BP fecha em R$ 28.110.079,28
- [x] Conferir e corrigir saldo inicial da Rota Inox (Beltrami): abertura CSV sem resultado já encerrado no PL; carimbo inclui aberturas e planos; BP janeiro/2019 fecha em R$ 5.022.493,62 e dezembro/2025 em R$ 27.942.783,53, sem alterar saldos de origem
- [x] Classificar clientes 100000–499999 e fornecedores a partir de 500000 nas sugestões do diário, preservando códigos ECD; limites testados
- [x] Validar clientes/fornecedores e visualizar alocação das contas do diário: período, busca, destino, débitos/créditos, divergências e paginação; conferência real da Rota Inox e fornecedor 506941/2025 testados; sete testes aprovados

## Ludfor Energia Gestora — 31/10
- [x] Reaplicar dezembro/2024 com o diário completo: encerramento excluído da DRE; lucro dezembro R$ 3.299.811,29 e anual R$ 46.593.061,82 conferidos na ECD e tela; BP fecha em R$ 14.776.147,86. Sem alterar contas/vínculos ou regras globais.

## Biamar — 23/10
- [x] Comparar levantamento 2021–2025: 2021–2023 conferem nos totais principais; despesa de R$ 29.533,33 omitida em 2024 corrigida e resultado R$ 14.937.019,72 conferido na tela; BP/DFC validados nos 60 meses
- [x] Concluir ECD 2025: recuperadas 107.064 partidas (total 600.664), 12 meses reaplicados com encerramento integral excluído; BP dezembro R$ 190.579.648,77 equilibrado, lucro anual R$ 18.385.462,58 e DFC conciliada em 12 meses; dividendos R$ 30 milhões em BIA-0041 no não circulante. Tela real conferida. Diferenças planilha vs ECD explicadas: lucro R$ 174.934,40 e ativo R$ 2.769,98; não forçar igualdade documental.

## Dal Mobile e fórmulas de custos — 22/10
- [x] Validar e corrigir diferenças gerenciais de janeiro/fevereiro (R$ 310.300,00): conta específica resolvida, balanços reais equilibrados e botão Atualizar Demonstrações conferido
- [x] Fórmulas editáveis de linhas calculadas, categoria própria e exceções por empresa com visibilidade; CPV específico da Dal Mobile incluído, fórmula salva pela tela e valores reais conferidos
- [x] Reconferir Aquafast dezembro/2025: na prévia Ativo = Passivo + PL = R$ 80.460.082,24; diferença de R$ 383.613,28 não reproduzida na tela atual

## Percentuais — 19/10
- [x] Padronizar indicadores percentuais com duas casas em todas as telas, Dashboard e exportações; sete testes e Dashboard/Indicadores reais conferidos sem erros

## Capital de Giro — 19/10
- [x] Fórmula da Open inclui Adiantamento Diversos e Créditos Diversos sem duplicidade; agosto conferido no BI: R$ 26.510.294,05; três testes aprovados

## Comparativo no relatório executivo — 19/10
- [x] Gerar relatório em Comparativo quando houver Contábil e Gerencial, com diferenças destacadas; 32 testes e PDF real Dal Mobile/demo conferidos sem salvar ou enviar relatórios

## Rentabilidade mensal — 18/10
- [x] Revisar relatório executivo: contas BP/DRE, destaques independentes, DFC sem fornecedores duplicados, caixa nominal, EBIT e retirada das notas; testes e PDF real Casa do Vidro conferidos
- [x] Corrigir ROA/ROE mensais para lucro da DRE do próprio mês sobre Ativo/PL do mesmo mês e validar com testes e consulta real

## Demonstração pública — 18/10
- [x] Criar base estática descaracterizada da empresa de referência, sem identificação ou acesso às bases privadas
- [x] Demo aberta com visão do cliente, demonstrações, análise, indicadores e Consolidado Empresas compartilhados
- [x] Relatório executivo Modelo Ltda. e exportações; verificar navegação anônima e privacidade

## Comparativo e exportações — 18/10
- [x] Acrescentar e conferir a visão Sintéticas nos links do PDF
- [x] Comparativo Contábil/Gerencial lado a lado e diferença em vermelho
- [x] PDF e Excel da visão consultada, incluindo análises e totalizadores
- [x] PDF com todas as colunas e navegação entre detalhamentos; consulta real e downloads conferidos na Beltrami

- [x] ECD: DRE em meses com encerramento (causa: diário da ECD gravado pela metade → mês caía no saldo I155)
- [x] ECD: histórico (drill-down agora acha contas específicas da empresa; envio do diário com repetição)
- [x] Renomear aba para "ECD"
- [x] PE: valores líquidos com sinal + fixo/variável inferido quando não marcado
- [ ] Reaplicar ECD jan–set/2025 da Mackerduz ("Reler arquivo" + "Aplicar") — depende do usuário
- [x] Alocação de contas do diário (quadro volta, só da empresa, sem ECD)
- [x] Upload .xlsx grande de diário (lotes com repetição, prazos maiores, índice)

## Contas específicas / de-para (set/2026)
- [x] Conta específica só via sintética do Padrão, código automático PREFIXO-NNNN, DFC e custo/despesa
- [x] Excluir conta criada (zera vínculos do de-para)
- [x] Contas criadas aparecem como destino no de-para
- [x] Revinculação atualiza demonstrações (cache + botão "Atualizar demonstrações" na ECD)
- [x] Aviso de encerramento removido da ECD
- [x] Mais tempo para cargas grandes (120s geral, 300s nas etapas da ECD/diário)

## Rodada 29/09
- [x] Atualizar demonstrações após revincular (só refaz diário das contas tocadas)
- [x] DFC com contas criadas por empresa (Mackerduz MAC-0001 a partir de 06/2026)
- [x] Duplicar ajuste gerencial
- [x] Conta transitória "Ajustes Gerenciais" (AJG) fora de BP/DRE, só na visão gerencial
- [x] Lançamentos gerenciais: contas criadas da empresa no seletor (lista + busca RPC)
- [x] Editar contas criadas (Pencil em Contas específicas de empresa)
- [x] DFC Casa do Vidro: fechamento conferido no banco (Σ movimento = 0 em todos os meses)
- [x] DRE: "Custo de Materiais dos Produtos" logo abaixo de "Custo dos Produtos Vendidos" (e equivalente p/ mercadorias)

## Rodada 02/10
- [x] Capital de Giro: fornecedores/clientes próprios da empresa entram no cálculo (e cliente com várias empresas lê os dados)
- [x] DRE: Deduções exibidas dentro da Receita Bruta (só visual)
- [x] DRE: Custo de Materiais logo após o bloco do CPV/CMV também quando o bloco tem uma linha só
- [x] DFC Casa do Vidro: depreciação contada duas vezes (DRE + Balanço) — agora fecha

## Rodada 10/10
- [x] Replicar estrutura Open → Beltrami conferida (1.250 contas, 74 vínculos DFC, 19 indicadores); publicado
- [x] PDF de exemplo Casa do Vidro (ago/26) entregue para validação
- [x] Relatório executivo no app: configuração geral (engrenagem) + escolha por empresa, botão no BI, capa/tenant/empresa/demonstrações/indicadores/comparativo, cores Open, texto por IA

## Revisão do modelo executivo — 11/10
- [x] PDF v4: recuperar visual v2, ampliar notas explicativas e validar todos os destinos do sumário
- [x] PDF v4: usar logo cadastrado da Open e imagem do cadastro/perfil da Casa do Vidro
- [x] PDF v3 Casa do Vidro: DFC conciliada, detalhamento inspirado na IBE, fórmulas, prazos, notas, sumário clicável, glossário de uma página e texto formal justificado; 18 páginas inspecionadas
- [ ] Completar faturamento de 12 meses — depende da importação de setembro a dezembro/2025 da Casa do Vidro; versão v3 identifica esses meses como N/D

- [x] Relatório Executivo no app (padrão na engrenagem, gerar/editar por empresa, disponibilizar no BI + e-mail com confirmação) — textos pela Perplexity
- [ ] Envio dos e-mails do relatório — aguarda o domínio de e-mail do escritório

## Fidelidade ao relatório V4 — 12/10
- [x] Reproduzir apresentação V4: BP lado a lado, DRE sintética com acumulado, custos, caixa, PL, indicadores agrupados e notas ampliadas
- [x] Faturamento V4: tabela RB/RL de 12 meses, cobertura, totais e gráfico compacto; ausências como N/D
- [x] Conferir PDF real da Casa do Vidro e links internos sem disponibilizar ou enviar e-mails

## Caixa das linhas do relatório — 19/10
- [x] Linhas em CAIXA ALTA do plano (Gastos…) apresentadas em título como as demais; siglas preservadas; testes e PDF real conferidos

- [x] DRE: linha calculada de Custo de Materiais/Mercadorias logo após a sintética de custos, antes das analíticas
- [x] Aquafast 2025: encerramento da ECD sem diário (contrapartida em Lucros Acumulados) e reclassificações mensais
- [x] Lançamentos gerenciais: botão "Atualizar Demonstrações" e marcação "Movimenta a DFC" (desmarcado = fora só da DFC); testes e painel conferidos na tela

## Painel Banco de dados — 23/10
- [x] Resumo do custo estimado no painel: por hora ativa, por dia (24 h) e por mês (30 dias), com cenário de uso parcial; testes e painel conferidos na tela
- [ ] Publicar o painel do Dashboard (custo, consumo, picos e monitoramento) para valer em bi.orkestria.app.br
