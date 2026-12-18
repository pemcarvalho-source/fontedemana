# Rotinas da Fonte de Mana: estrutura e refatoração

Este arquivo é o mapa da reorganização das rotinas em skills sob um orquestrador, aprovada pelo Paulo em 16/10/2026 e ampliada para um time de 7 agentes em 12/12/2026 (seção "Agentes"). Toda sessão que mexer na estrutura atualiza a seção "Andamento".

## Onde queremos chegar

As skills ficam em `.claude/skills/`, versionadas junto com os scripts. Scripts fazem o trabalho mecânico; a IA decide e escreve. Cada etapa grava um arquivo e um validador confere esse arquivo antes da próxima começar.

| Skill | Faz | Grava |
| --- | --- | --- |
| `fdm-planejar` | Decide o que criar para site, Instagram, TikTok e Threads: força do dia, pilar, tema e peças por rede | `fdm/semana/AAAA-Www.json` e `fdm/DATA/briefs.json` |
| `fdm-aprender` | Pesquisa do dia (notícias, regras, combos, história, vocabulário) e base de conhecimento com diretrizes de criação | `fdm/DATA/radar.json` e `conhecimento/` |
| `fdm-criar` | Arte e texto de cada peça: edição do site, carrosséis, vídeos, legendas e Threads | `fdm/DATA/pecas/` |
| `fdm-montar` | Distribui as peças por rede e horário e junta arte com texto (o `manha.cjs` evoluído) | `pauta/DATA/pauta.json` |
| `fdm-analisar` | Lê o Metricool, avalia desempenho por peça, rede e horário e grava recomendações | `desempenho/recomendacoes.json` (repositório privado) |
| `fdm-orquestrar` | Ordem das fases, publicação, conferência e aviso | `estado/AAAA-MM-DD.json` (repositório privado, a partir da onda 5) |
| `fdm-supervisionar` | Painel do dia e conferência das execuções de ontem (só lê a produção), pelo `tools/fdm/painel.cjs` | `estado/` e `painel/` (privado) e `hoje.json` (ramo `painel`) |
| `fdm-relacionar` | Rascunhos de resposta a comentários e DMs na voz do Paulo, sob demanda (quem envia é ele) | `relacionamento/` e `caixa/entrada.jsonl` (privado) |

Tarefas agendadas no fim da migração: madrugada (jornal e pauta numa execução só), noite (original e gravação de amanhã) e domingo (análise completa; mudança de estratégia vai para o Paulo aprovar). A narração continua sob demanda. A grade completa, com os agentes novos, está na seção "Agentes".

Os caminhos dos arquivos de passagem e o que cada um exige estão em `tools/fdm/CONTRATOS.md` (validador: `node tools/fdm/validar.cjs <arquivo>`).

## Agentes (plano de 12/12/2026)

Com o crescimento da Fonte de Mana, o Paulo aprovou em 12/12/2026 um time de agentes que dirige o dia a dia e a semana. Cada agente é uma skill; roda dentro de uma tarefa agendada ou sob demanda numa conversa e conversa com os outros por arquivos de passagem (um grava, o validador confere, o próximo lê). **Regra número 1: o fluxo atual de produção e postagem não para em nenhum momento.**

| Agente | Skill | Recebe | Entrega | Base atual |
| --- | --- | --- | --- | --- |
| 1. Performance | `fdm-analisar` | Metricool (marca fontedemana8), vidIQ, números do Paulo | Resultado por peça, rede e horário e recomendações (repositório privado) | Fase `revisao` |
| 2. Estratégia | `fdm-planejar` e `fdm-aprender` | Notícias, rumores (rotulados), lore, combos, eventos, ilustradores, desempenho, caixa de entrada | Plano da semana para aprovação e briefs diários para a Geração | Fases `noite` e `plantao` e o radar de eventos |
| 3. Canal | `fdm-canal` (nova) | Plano da semana, perguntas dos seguidores, achados de acessórios | Rascunhos da semana do Canal do Instagram (segunda alerta, quarta enquete, quinta onde jogar, sexta achados, aviso de Live), com #publi nas ofertas | Novo |
| 4. Geração | `fdm-criar` | Briefs da Estratégia | Peças prontas (artes no Picsart, carrosséis, vídeos, legendas, áudio) | Fase `noite` e scripts de `tools/pauta/` |
| 5. Relacionamento | `fdm-relacionar` (nova) | Prints de comentários e DMs que o Paulo manda na conversa | Interpretação e rascunho de resposta no jeito do Paulo (quem envia é ele); dúvidas recorrentes vão para a caixa de entrada | Novo |
| 6. Operador | `fdm-montar` e fases `jornal` e `pauta` | Plano e peças | Jornal publicado, pauta com alarmes, conferência do deploy | Fases `jornal` e `pauta` |
| 7. Supervisor | `fdm-supervisionar` (nova) | Estado de cada execução e das tarefas agendadas | Painel do dia, alertas de erro ou passagem quebrada, sugestão de ajustes | Novo, acima do `fdm-orquestrar` |

O Supervisor não substitui o `fdm-orquestrar`: o orquestrador continua técnico (ordem das fases, publicação, conferência); o Supervisor audita e organiza a agenda do Paulo, sem publicar nada.

**Repositório privado** `fontedemana-privado`: métricas, gastos, comentários, @ de seguidores, convidados, rascunhos do Canal e o estado dos agentes. Nada disso entra neste repositório, que é o site. Estrutura no modelo `tools/fdm/modelo-privado/`.

**Painel no Morning brief.** O brief é montado de madrugada (em 16/12/2026 rodou das 0h32 às 0h41, 8 horas antes do horário da tarefa, 8h32) e o horário de silêncio segura a entrega até umas 6h30. Por isso o Supervisor roda à 0h07: grava o painel completo no repositório privado e a versão enxuta (só contagens, sem número, gasto ou @) no `hoje.json` do ramo `painel` deste repositório, que o brief lê com `curl`. A falha da manhã (jornal, pauta) continua chegando pela notificação das próprias tarefas. Peças: skill `fdm-supervisionar`, script `tools/fdm/painel.cjs` e o texto da tarefa e da seção do brief em `tools/rotinas/tarefas/painel-do-dia.md`.

**Ondas de implantação**

| Onda | O que entra | Risco para a produção |
| --- | --- | --- |
| 0 | Contratos e validador dos arquivos de passagem (`tools/fdm/`), estrutura do repositório privado, este plano | Nenhum |
| 1 | Supervisor só leitura (painel e checagem das execuções) e Relacionamento sob demanda | Nenhum: só lê |
| 2 | Canal (rascunhos semanais e achados) e Performance com um pulso diário leve | Nenhum: saídas novas |
| 3 | Estratégia: plano da semana no domingo, em sombra, comparado com o que a fase `noite` decide hoje; a revisão semanal migra de segunda para domingo | Baixo: sombra |
| 4 | Geração separada da fase `noite`, em sombra | Médio: sombra e régua |
| 5 | Operador consolidado (jornal e pauta numa execução só na madrugada); as fases passam a gravar o próprio `estado`. Tarefas antigas ficam desligadas 7 dias antes de apagar | Médio: só depois das ondas 3 e 4 limpas |

Grade final: madrugada (Operador), 0h07 (painel do Supervisor, entregue pelo Morning brief às 6h30), 18h21 (Geração para amanhã), domingo à noite (radar de eventos, Performance e Estratégia, com o plano da semana para aprovação) e Relacionamento sob demanda.

**Garantias**

1. Nada nas tarefas atuais muda até a substituta provar que funciona. Desenvolvimento em ramo próprio com PR; as tarefas publicam do `main`.
2. Toda peça que substitui algo roda 2 ou 3 dias em `fdm/sombra/` (ramo `sombra`) e só assume quando a régua sai igual ou melhor.
3. Primeiro o que só soma (ondas 1 e 2), depois o que substitui.
4. Uma troca por vez, com o texto antigo da tarefa em `tools/rotinas/legado/` e volta pelo `git revert`.
5. Este repositório nunca recebe métricas, gastos, comentários ou @ de seguidores (o validador recusa nos arquivos públicos).
6. Mudança de estratégia, gasto com anúncio, mensagem do Canal e resposta a seguidor só saem com o ok do Paulo. Postagem no Instagram continua manual, com os alarmes da pauta.
7. Ninguém mexe em `index.html`, `CNAME`, `lands/` e nos arquivos das fases das 5h55 e 7h20 enquanto elas podem estar rodando, nem trabalha no `main` entre 5h50 e 7h40.
8. O Claude Code não cria, altera nem apaga tarefas agendadas: o Paulo faz isso na conversa do projeto, com o texto pronto que a sessão entrega.

## Como migrar sem parar a produção

1. **Fase 0, preparar.** Desenvolvimento em ramo próprio com pull request; as tarefas publicam do `main`. Textos das tarefas guardados em `tools/rotinas/legado/`. Régua de regressão em `tools/testes/regressao.cjs`.
2. **Fase 1, orquestrador casca.** `.claude/skills/fdm-orquestrar/SKILL.md` padroniza preparar, executar e encerrar, chamando os guias de hoje sem mudar o que fazem. A pauta troca primeiro; jornal e noite depois de 2 dias limpos.
3. **Fase 2, extrair as skills**, uma por vez, do menor para o maior risco: montar, criar, planejar, aprender, analisar. Cada skill nova roda 2 ou 3 dias na sombra (`fdm/sombra/`, no ramo `sombra`, sem publicar e fora do `main`, para não ir ao site nem disparar deploy) e só substitui a peça antiga quando a régua sair igual ou melhor.
4. **Fase 3, juntar jornal e pauta** na execução da madrugada. Tarefas antigas ficam desligadas 7 dias antes de serem apagadas.
5. **Fase 4, recursos novos**: animação das artes (Chromium + ffmpeg, sem ferramenta paga), ciclo semanal de feedback com o Metricool, base de conhecimento.

**Voltar atrás** a qualquer momento: colar o texto de `tools/rotinas/legado/<tarefa>.md` na tarefa agendada e, se preciso, `git revert` do commit da mudança.

## Régua de regressão

`node tools/testes/regressao.cjs . [dias]` copia o repositório para uma pasta temporária, roda os scripts de produção sobre os últimos dias e compara com o que foi publicado (validador do jornal, páginas do kit e `pauta.json`). Saída 0 = tudo igual, 1 = script falhou, 2 = diferença. Não altera nada no repositório.

Linha de base: em 16/10/2026 a régua sai igual para ed11, ed10 e a pauta de 16/10. As diferenças de 14/10, 15/10 e da página do kit ed9 vêm de mudanças de código e do plano feitas depois daquelas publicações, e são esperadas.

## Problemas conhecidos (para as próximas fases)

- **Pauta depende do jornal terminar a tempo** (espera de até 30 minutos às 7h20). Resolve na fase 3.
- **Regras repetidas** no texto das tarefas, nos LEIA e no REGRAS; **três validadores** com checagens iguais (separadores, moeda). Unificar na fase 2.
- **Repositório crescendo**: 129 MB em 49 commits (16/10), porque imagens e vídeos ficam no histórico. A limpeza de 7 dias apaga do site, não do histórico. Tirar a mídia do histórico antes de chegar perto de 1 GB.
- **Tamanho do site publicado**: o GitHub Pages aceita até 1 GB e cancela o deploy que passa de 10 minutos. Em 11/12/2026 o site chegou a 0,95 GB e o deploy da edição 67 falhou por tempo. Desde então o `tools/kit/gerar.cjs` guarda imagens e vídeo só dos últimos 8 kits (como a pauta faz com 7 dias); se voltar a crescer, a próxima candidata é a mídia da pauta, que passou de 20 MB por dia em dezembro.
- **WebFetch em execução agendada** só abre link vindo de WebSearch da mesma execução (resolvido em 18/10 com busca antes de abrir).
- **Conectores**: Metricool não está ligado na tarefa do jornal; Spotify e Docs estão ligados sem uso.
- **Tarefa antiga desligada** ("Fonte de Mana diário (antiga, desligada)") ainda existe, com o fluxo do artifact.
- **Calendário muda a cada execução**: o `.ics` grava a hora da geração (DTSTAMP), então rodar a pauta de novo sempre gera um commit, mesmo sem mudança real.
- **Ligar post a resultado** para a análise: cada post precisa de um identificador (código curto na legenda ou casamento por data e hora). O contrato `desempenho` já reserva o campo `pauta` para essa ligação.

## Andamento

- 16/10/2026: fase 0 e fase 1 entregues no ramo `refatoracao`. A tarefa da pauta passa a usar o orquestrador quando o ramo entrar no `main` (até lá, segue o fluxo antigo). Jornal e noite trocam depois de 2 execuções limpas da pauta. Correção junto: o resumo da pauta saía com ponto duplo quando a força do dia terminava em ponto.
- 18/10/2026: WebFetch passa a abrir só links que voltaram numa WebSearch da mesma execução (endereço digitado ou montado pedia confirmação ao Paulo e expirava de madrugada). Nova seção "Páginas da web" em `tools/REGRAS.md`; radar, Topdeck e cotação do jornal buscam antes de abrir; cotação só pela PTAX em dois veículos (o frankfurter não aparece na busca); conferência da publicação pelo GitHub (`origin/main` e "pages build and deployment"), sem WebFetch no site. Texto da tarefa do jornal e legado atualizados. Ao trocar o texto do jornal para o orquestrador, mantenha o parágrafo "Páginas da web" da tarefa (está também em `tools/rotinas/legado/jornal.md`); a antiga lista de endereços do WebFetch não volta.
- 22/10/2026: estratégia v5 depois do diagnóstico das redes (detalhes em `tools/conteudo/ESTRATEGIA.md`). Mudanças com data de vigência em `plano.json` (peças a partir de 26/10; antes disso tudo sai como antes): molde novo do vídeo no `tiktok.cjs` (revelação progressiva, limites de fala, versão de teste com `ganchoB`), Reels das 19:00 com o vídeo original, Threads das 15:00 num post só (`threadsPost`, opcional no `gerar.cjs`), até 3 hashtags e tópico MTG no `manha.cjs`, testes datados (`plano.testes`). Fase nova `revisao` no orquestrador e no `preparar.cjs`, com `tools/conteudo/REVISAO.md` e `tools/conteudo/revisao.cjs`; tarefa agendada "Fonte de Mana: revisão semanal" às segundas, 8h58. O repositório é público: números e gastos da revisão ficam só no documento privado, nunca aqui.
- 23/10/2026: estratégia v5.2 e plantão. Fase nova `plantao` no orquestrador e no `preparar.cjs`, com `tools/conteudo/PLANTAO.md` e `tools/conteudo/plantao.cjs` (`--qual` mostra o evento do dia; sem a opção, confere o `plantao.json`, gera o carrossel e põe os avisos `plantao-*` na pauta). Eventos em `plano.json` > `plantao.eventos`, cada um com uma tarefa agendada avulsa; a revisão de segunda propõe os próximos e, com a aprovação do Paulo, cria a tarefa (única exceção à regra de não mexer em tarefas agendadas). `contexto.cjs` lista os plantões entre os publicados e o `revisao.cjs` separa as peças de plantão. Junto, a partir de 26/10: sem isca de engajamento (regras em `plano.json`, contagem do quiz no `tiktok.cjs`, frase final do carrossel do jornal no `gerar.cjs`), Reel de teste às 18:40 e aviso diário de comentários às 21:30 no `manha.cjs` (rede nova "Comentários" no `pauta.cjs`).
- 23/10/2026: v5.3, Paulo no vídeo (pedido dele). `plano.json` > `rosto` (pilares Dicionário, Termômetro, Debate, Toda mesa tem um e Vitrine, a partir de 26/10); cena nova `rosto` no `tiktok.cjs`: no vídeo mudo sai como texto, na narração aceita vídeo (corta o silêncio das pontas, corrige HDR, corta para 1080x1920 e põe o título por cima com `cena-N-rosto.png`) e marca `rostoGravado` no roteiro. Na narração, cada arquivo pode ser áudio ou vídeo. `pauta.cjs` aceita `como` nas linhas do roteiro de gravação; `contexto.cjs` mostra as regras no dia; `revisao.cjs` compara com e sem rosto.
- 25/10/2026: alarmes da pauta. O calendário estava certo, mas não chegava ao iPhone: o link era `https://` (o iPhone importa uma cópia fixa, sem os dias seguintes) e o aviso de gravação das 18:30 era enviado entre 18:26 e 18:33, antes de o celular buscar. A página `pauta/` passa a assinar por `webcal://` e explica a instalação (Remover Alarmes desligado, Obter Novos Dados a cada 15 minutos); a gravação passa para 19:15, e todo aviso fica pelo menos 30 minutos depois do envio que o cria (`tools/pauta/LEIA.md`).
- 28/10/2026: v5.6 (cena rosto curta: 60 caracteres na cena 1 e 80 nas outras desde 29/10, `plano.json` > `rosto.fala`, conferido no `tiktok.cjs`; em Dicionário e Chama o Juiz a primeira fala é a pergunta). Correção no `pauta.cjs`: a cobrança do real entre parênteses passou a ser por aviso e só nos avisos que já convertem algum valor. Antes, quando o original da noite tinha cotação e a edição do dia não, os avisos do kit (só em dólar, como manda a regra) travavam a pauta da manhã e eram corrigidos à mão (27 e 28/10).
- 29/10/2026: Termômetro da Mesa no jornal (pedido do Paulo). Campo novo `mesa` na edição (os 5 comandantes mais montados no EDHREC na semana, `edhrec.com/commanders/week`), painel azul no `index.html` acima do Termômetro das Redes e um quadrinho no topo, conferido no `validar.cjs`. Sai todo dia, sem crédito; cobre os dias em que o vidIQ fica sem crédito (`tools/jornal/LEIA.md`, seção 2c). Edições antigas sem `mesa` seguem iguais.
- 29/10/2026: v5.6.1, troca de pilar num dia (`plano.json` > `trocas`, pedido do Paulo). O `contexto.cjs` põe a troca acima do calendário e da data comemorativa e mostra a linha TROCA DO DIA (motivo, material, fotos, sugestão e cuidado); com `rosto: true`, mostra a linha Paulo no vídeo e o `tiktok.cjs` exige a cena 1 rosto. Primeira troca: 31/10 Radar DC500 (o Ashling no torneio da MTG Brasil, com o Paulo no vídeo) e a Vitrine em 14/11. Números de desempenho tirados do `ESTRATEGIA.md`, do `plano.json` e do `REVISAO.md` (ficam só no documento privado).
- 04/11/2026: v5.7 (aprovada pelo Paulo). P1 a P6 do ramo proposta/meta-novembro aplicadas por cherry-pick; decisões da revisão de 2/11 e do recap de outubro: `engajamento` aceita item com `desde` e `ate` (o `contexto.cjs` filtra pela data), `rosto.pilaresDesde` e `rosto.soCena1` (Top 5 e Chama o Juiz só com a cena 1 rosto, conferido pelo `tiktok.cjs`), `carrosselExtra` (segundo Chama o Juiz no carrossel de segunda, linha CARROSSEL DO DIA no contexto), teste `reels-21h-sabado` (o `manha.cjs` troca a hora do Reels pelo `hora` do teste e o resumo diz "Reels às 21:00") e plantão `magiccon-atlanta` (13/11).
- 06/11/2026: v5.8. Cena `clipe` no `tiktok.cjs` (trecho de vídeo do repositório no fundo, a partir de `inicio`, recortado para 1080x1920, com o overlay da cena rosto; dura a fala e recomeça se a fala for mais longa; no vídeo mudo entra sem som, na narração com a voz do áudio da cena). O `contexto.cjs` mostra os `clipes` da troca do dia, e a linha CARROSSEL DO DIA cede o Threads à troca quando ela diz outra coisa. Pilar `zero` (Do zero à mesa) e trocas de 9, 14 e 15/11; 8 trechos do lote em `extras/lote/` (720x1280, sem som).
- 06/11/2026: v5.8.1. Trocas de 14/11 (Radar DC500 com o Vito 500, rosto, linha de resultado a atualizar antes da noite de 13/11) e 21/11 (Vitrine do double sleeve).
- 08/11/2026: v5.9. Série Do zero à mesa sem conteúdo de valor de carta e com o Corte Carmesim no centro; Vito 500 renomeado Rosa Sedenta; troca nova em 11/11 (Corte Carmesim) e 15/11 passa de Bolsa de Mana a `zero` (o que tem de bom no lote).
- 22/11/2026: personagem Vermelho e cena de mesa vista de cima no `personagens.cjs` (os dois personagens em medalhões, um de cada lado, e a jogada da cena: `equipar` ou `wipe`); cenas de personagem marcadas `personagemVideo` não contam como cenas do Paulo no `tiktok.cjs`; chiado do vídeo mudo mais alto para o corte de silêncio não encurtar cenas. Troca de 23/11 (Treta #2 com o Paulo nas cenas 1 e 5).
- 22/11/2026: Treta das Cores com o Paulo na cena 1 e na última (veredito) e os personagens na mesa vista de cima como padrão, a partir de 23/11 (pedido do Paulo): `treta` sai de `rosto.soCena1`; `oQue`, `gancho` e `formato` do pilar, FORMATOS, ESTRATEGIA e LEIA (passo 6 com o `personagens.cjs`) atualizados.
- 11/12/2026: limpeza dos kits antigos no `tools/kit/gerar.cjs` (`GUARDA_KITS = 8`): depois de gerar o kit do dia, apaga `.jpg`, `.png` e `.mp4` dos kits com mais de 7 edições e refaz a página deles só com os textos. Não roda com `--pagina`, então a régua da regressão não muda. A primeira limpeza tirou 553 MB (ed5 a ed59) e o site caiu de 930 MB para uns 400 MB. A mídia continua no histórico do git (último commit com tudo: 4ab2dda).
- 16/12/2026: onda 0 dos agentes (plano de 12/12, seção "Agentes"). `tools/fdm/CONTRATOS.md` com os 14 contratos dos arquivos de passagem (5 públicos, 9 no repositório privado), `tools/fdm/validar.cjs` (um arquivo ou uma pasta; `--teste` roda os exemplos de `tools/fdm/exemplos/`, o modelo `tools/fdm/modelo-privado/` e os casos que precisam falhar), modelo do repositório privado; o `fontedemana-privado` foi criado pelo Paulo (privado, ramo `main`) e iniciado com esse modelo, que o validador aprova. Ajustes aprovados pelo Paulo: `briefs.json` no lugar de `fdm/DATA/plano.json`; mídia das peças continua em `pauta/`; sombra no ramo `sombra`; Canal e convidados em JSON; prints de seguidores não são guardados e `relacionamento/` guarda 30 dias; painel do brief à 0h07 no ramo `painel`. Nenhum script, guia, skill ou tarefa da produção mudou; a régua saiu igual antes e depois (as diferenças das pautas adiantadas de 26/12, 30/12 e 1/1 já vinham do `main`).
- 16/12/2026: onda 1 dos agentes. Supervisor só leitura: `.claude/skills/fdm-supervisionar/SKILL.md` e `tools/fdm/painel.cjs`, que confere as execuções da véspera (status das tarefas pelo `list_triggers`, commits "Edição", "Kit de Redes", "Pauta de" e "Plantão de", arquivos e o deploy do Pages), passa o validador nos arquivos de passagem, monta a prévia da pauta do dia com o `manha.cjs` numa cópia temporária, junta o que espera aprovação (PRs, plano da semana, Canal, convidados, recomendações), os rascunhos do Relacionamento, os prazos da Agenda de Eventos e os plantões, e grava `estado/<véspera>.json` e `painel/<dia>.md` no privado e o `hoje.json` no ramo `painel` (por `commit-tree`, sem tocar no `main` nem na pasta de trabalho). Relacionamento sob demanda: `.claude/skills/fdm-relacionar/SKILL.md`. Texto da tarefa nova (0h07) e da seção do Morning brief em `tools/rotinas/tarefas/painel-do-dia.md`; a tarefa só entra depois que os PRs das ondas 0 e 1 estiverem no `main`. Primeira rodada real em 16/12 às 21h51 (painel de 17/12): ramo `painel` criado, estado e painel no privado, jornal, pauta e noite de 16/12 ok. Os deploys do Pages saem só do `main` (100 de 100 execuções), então o ramo `painel` não dispara deploy. Nenhum script, guia, skill ou tarefa da produção mudou.
- 18/12/2026: primeira execução agendada do painel (0h07, tarefa "Fonte de Mana: painel do dia", criada a pedido do Paulo em 17/12). Alarme falso: o jornal de 17/12 saiu às 6h05, mas o painel disse que não rodou, porque o commit veio como "Edição 73 de 17 de dezembro de 2026" e o `painel.cjs` só aceitava a data no formato 2026-12-17 ou 17/12/2026. Agora vale qualquer commit "Edição N" da véspera, conferido pela data do `data/edN.js`. A tarefa roda sem o status das tarefas agendadas e sem a Agenda de Eventos: as duas ferramentas não chegam às sessões dela, e o painel avisa.
