# Contratos dos arquivos de passagem

Os agentes da Fonte de Mana (plano de 12/12/2026, em `tools/rotinas/README.md`) não conversam em tempo real. Um agente grava um arquivo, o validador confere e só então o próximo lê. Este documento diz onde fica cada arquivo, quem grava, quem lê e o que o validador exige.

**Regra de toda passagem:** quem grava roda `node tools/fdm/validar.cjs <arquivo>` antes do commit; quem lê roda de novo antes de usar. Saída diferente de 0 é passagem quebrada: o leitor não usa o arquivo e conta o erro na mensagem final (e o Supervisor registra no `estado`).

Comandos:

    node tools/fdm/validar.cjs <arquivo>     um arquivo
    node tools/fdm/validar.cjs <pasta>       todos os arquivos de passagem da pasta (fdm/, o ramo painel ou a raiz do repositório privado)
    node tools/fdm/validar.cjs --teste       autoteste (rode depois de mudar este documento, o validador ou os exemplos)

Exemplos válidos de todos os contratos em `tools/fdm/exemplos/` (o texto deles é fictício e começa com "Exemplo"). O modelo vazio do repositório privado está em `tools/fdm/modelo-privado/`.

## Cabeçalho comum

Todo arquivo JSON de passagem começa com:

| Campo | Valor |
| --- | --- |
| `contrato` | o nome do contrato (tabelas abaixo) |
| `versao` | `1` |
| `agente` | a skill que gravou: `fdm-analisar`, `fdm-planejar`, `fdm-aprender`, `fdm-canal`, `fdm-criar`, `fdm-relacionar`, `fdm-montar`, `fdm-supervisionar`, `fdm-orquestrar` ou `paulo` |
| `gerado` | data e hora de São Paulo, `2026-12-21T00:07:00-03:00` |
| `data` ou `semana` | o dia (`AAAA-MM-DD`) ou a semana ISO, de segunda a domingo (`AAAA-Www`, ex. `2026-W52`) |

A caixa de entrada (JSONL, uma pergunta por linha) e o painel completo (Markdown) não têm cabeçalho: o validador reconhece pelo caminho.

## Regras que valem para todos

- **Texto** (`tools/REGRAS.md`): nada de " · ", " – ", " — " ou "—" e nunca "Gerado pelo Claude". Ficam fora da conferência os links (`u`, `url`, `link`), os caminhos (`midia`), as mensagens de erro copiadas (`erro`, `avisos`, `detalhe`, `ref`) e a fala do seguidor como veio (`transcricao`).
- **Isca de engajamento**: textos que vão ao ar (peças e mensagens do Canal) passam pelos padrões de `tools/conteudo/plano.json` > `isca`, os mesmos do `pauta.cjs`.
- **Caminho faz parte do contrato**: o validador confere o nome do arquivo e a pasta (tabelas abaixo).
- **Arquivo público** (repositório do site): recusa campos de dado privado (`seguidores`, `ganhos`, `gasto`, `alcance`, `views`, `visualizacoes`, `impressoes`, `metricas`, `curtidas`, `comentarios`, `salvos`, `contato`, `transcricao`, `perfil`) e qualquer @ que não seja @fontedemana ou não esteja na lista `creditos` do próprio arquivo (artistas e criadores creditados no post).
- **Pastas de passagem só têm JSON, JSONL e o painel em Markdown.** Imagem e vídeo ficam em `pauta/AAAA-MM-DD/`, que tem a limpeza de 7 dias; prints de seguidores ficam na conversa.

## Onde fica cada arquivo

**Repositório público** (`pemcarvalho-source/fontedemana`, servido pelo GitHub Pages: nada de número, gasto ou dado de seguidor)

| Arquivo | Contrato | Grava | Lê | Onda |
| --- | --- | --- | --- | --- |
| `fdm/semana/AAAA-Www.json` | `semana` | Estratégia (`fdm-planejar`), domingo à noite | Paulo (aprova), Geração, Canal, Supervisor | 3 |
| `fdm/AAAA-MM-DD/radar.json` | `radar` | Estratégia (`fdm-aprender`) | Estratégia (`fdm-planejar`) | 3 |
| `fdm/AAAA-MM-DD/briefs.json` | `briefs` | Estratégia (`fdm-planejar`) | Geração | 3 |
| `fdm/AAAA-MM-DD/pecas/<id>.json` | `peca` | Geração (`fdm-criar`) | Operador | 4 |
| `pauta/AAAA-MM-DD/pauta.json` | (o de hoje, conferido pelo `tools/pauta/pauta.cjs`) | Operador | Paulo, Supervisor | já existe |
| `hoje.json` no ramo `painel` | `painel-publico` | Supervisor, 0h07 | Morning brief | 1 |

O ramo `painel` só tem o `hoje.json` e não é servido pelo site: gravar nele não dispara deploy nem encosta nos arquivos da produção. O brief lê com `curl -sS https://raw.githubusercontent.com/pemcarvalho-source/fontedemana/painel/hoje.json`.

O modo sombra grava as mesmas pastas debaixo de `fdm/sombra/`, no ramo `sombra`, nunca no `main`.

**Repositório privado** (`fontedemana-privado`, só dados; regras no README dele)

| Arquivo | Contrato | Grava | Lê | Onda |
| --- | --- | --- | --- | --- |
| `estado/AAAA-MM-DD.json` | `estado` | Supervisor (nas ondas 1 a 4, reconstruído pelas evidências; na onda 5, cada fase grava o seu) | Supervisor, Paulo | 1 |
| `painel/AAAA-MM-DD.md` | `painel` | Supervisor | Paulo | 1 |
| `relacionamento/AAAA-MM-DD/NN.json` | `relacionamento` | Relacionamento | Paulo | 1 |
| `caixa/entrada.jsonl` | `caixa` | Relacionamento (e Canal ou Live, quando chega pergunta por lá) | Estratégia, Canal | 1 |
| `convidados.json` | `convidados` | Estratégia propõe, Relacionamento redige a abordagem | Paulo | 1 e 2 |
| `canal/AAAA-Www.json` | `canal` | Canal | Paulo | 2 |
| `desempenho/AAAA-MM-DD.json` | `desempenho` | Performance | Estratégia, Supervisor | 2 |
| `desempenho/recomendacoes.json` | `recomendacoes` | Performance | Estratégia | 2 |
| `config.json` | `config` | Paulo | Canal, Supervisor, validador | 0 |

## Contratos públicos

### `semana`: plano da semana

`semana`, `de` (a segunda), `ate` (o domingo), `status` (`rascunho`, `aguardando`, `aprovado` ou `recusado`), `aprovacao`, `dias`, `lives`, `canal`, `mudancas`.

- `dias`: 7 itens, de segunda a domingo, cada um com `data`, `pilar`, `tema`, `rosto` (true ou false), `plantao` (null ou o id do plantão), `site` (null ou o que vai no site) e `pecas` (`id` único na semana, `rede`, `formato`, `hora` HH:MM, `resumo`).
- Redes aceitas: `instagram`, `stories`, `tiktok`, `threads`, `site`, `canal`, `live`.
- `lives`: `data`, `hora`, `tema`, `convidado`, `anunciado`. O nome do convidado só entra com `anunciado: true`; antes disso fica em `convidados.json`, no privado.
- `canal`: só os horários da semana (`data` e `tipo`); o texto fica no privado.
- `mudancas`: mudança de estratégia que pede o ok do Paulo (`id`, `oQue`, `motivo`), sem número de desempenho.
- `aprovacao` só existe com `status` `aprovado`: `{ "em": "<data e hora>", "itens": ["plano", "m1"], "nota": "..." }`, em que cada item é `plano` (o plano inteiro) ou o id de uma mudança. Quem grava a aprovação é o agente, na conversa em que o Paulo aprovou.

### `radar`: pesquisa do dia

`data` e `itens`. Cada item: `id`, `tipo` (`noticia`, `rumor`, `lore`, `combo`, `evento`, `ilustrador`, `regra`, `preco`, `carta`, `deck` ou `outro`), `titulo`, `resumo`, `rotulo` e `fontes` (`[{ "t", "u" }]`).

- `FATO`: precisa de fonte primária (magic.wizards.com, wpn.wizards.com, magic.gg ou ligamagic.com.br; para `preco`, também mtgstocks.com e scryfall.com; para `carta`, scryfall.com; para `combo`, commanderspellbook.com; para `deck`, edhrec.com) ou de duas fontes de sites diferentes. Evento anunciado pela própria loja: `"primaria": "loja"`.
- `RUMOR`: uma fonte basta, mas com `pista` e `contra` (o contra-argumento), como manda o `tools/REGRAS.md`.
- `DESEJO`: lista de desejos, sem pista; `fontes` pode ficar vazia.

### `briefs`: o que a Geração vai criar no dia

`data`, `semana`, `pilar`, `tema`, `forca` (a força do dia), `rosto` e `pecas`. Cada peça: `id`, `rede`, `formato`, `hora`, `gancho`, `pontos` (lista), `fontes`, `radar` (ids do `radar.json` do mesmo dia) e `cuidado`.

Peça que usa item `RUMOR` ou `DESEJO` do radar precisa de `cuidado` dizendo como rotular. Chama `briefs.json`, e não `plano.json`, para não confundir com `tools/conteudo/plano.json`.

### `peca`: peça pronta

`data`, `id` (igual ao nome do arquivo), `brief` (o id no `briefs.json`), `rede`, `formato`, `hora`, `textos` (pelo menos um entre `legenda`, `comentario`, `telas`, `falas` e `threads`), `midia` (caminhos em `pauta/AAAA-MM-DD/`), `fontes` e `creditos` (lista de @ creditados no post).

O aviso de Fan Content não entra no arquivo: os scripts acrescentam.

### `painel-publico`: o que o Morning brief lê

`data`, `postar` (`hora`, `rede`, `peca`), `gravar` (`hora`, `oQue`), `aprovar` (nomes dos itens), `responder` e `prazos` (só contagens), `execucoes` (`tarefa` e `resultado`, sem o texto do erro) e `alertas` (até 160 caracteres cada).

## Contratos privados

### `estado`: registro das execuções

`data`, `execucoes` e `passagens`. O `data` (e o nome do arquivo) é o dia das execuções: o painel de 17/12 grava `estado/2026-12-16.json`. Nas ondas 1 a 4 quem grava é o `tools/fdm/painel.cjs`, a partir do status das tarefas agendadas, dos commits, dos arquivos e do deploy.

- Cada execução tem: `fase`, `tarefa` (nome da tarefa agendada ou "sob demanda"), `inicio`, `fim`, `resultado`, `evidencias`, `erro` e `avisos`.
  - Fases aceitas: `jornal`, `pauta`, `noite`, `narracao`, `revisao`, `plantao`, `radar-eventos`, `painel`, `canal`, `performance`, `estrategia`, `geracao`, `operador`, `relacionamento` ou `outra`.
  - `resultado`: `ok`, `parcial`, `falhou`, `nao_rodou` ou `rodando`.
  - `evidencias`: `tipo` (`commit`, `arquivo`, `deploy`, `mensagem` ou `tarefa`), `ref` e `ok`.
  - `falhou` exige o `erro` exato; `ok` não tem erro (use `parcial` e `avisos`).
- Cada passagem tem: `de`, `para`, `arquivo`, `validador` (`ok`, `falhou` ou `ausente`) e `detalhe`, obrigatório quando quebrou.

### `painel`: painel completo (Markdown)

`painel/AAAA-MM-DD.md`, com o título `# Painel de DD/MM/AAAA` na primeira linha. Seções: Postar hoje, Gravar, Aprovar, Responder, Prazos, Execuções de ontem e Alertas (e Limpeza e Avisos do Supervisor, quando houver). Gravado pelo `tools/fdm/painel.cjs`, com o mesmo conteúdo do `hoje.json` e mais os detalhes que não podem ir para o público (links dos rascunhos, nomes de convidados, erros).

### `relacionamento`: comentário ou DM com rascunho

`data`, `id` (`AAAA-MM-DD-NN`, igual à pasta e ao arquivo `NN.json`), `rede`, `origem` (`comentario`, `dm`, `mencao`, `resposta` ou `outra`), `post` (a que post se refere), `transcricao`, `interpretacao`, `rascunho`, `alternativa`, `status` e `caixa`.

- `status`: `rascunho`, `enviada` (o Paulo mandou) ou `descartada`.
- `caixa`: null ou o id da linha em `caixa/entrada.jsonl`.
- Nenhum @ que não seja @fontedemana: troque por "seguidor".

### `caixa`: caixa de entrada (JSONL)

Uma linha por pergunta ou sugestão: `id` (`AAAA-MM-DD-NN`, único), `recebido`, `origem`, `tipo`, `tema`, `texto`, `viraPauta`, `status` e `usadaEm`.

- `origem`: `instagram-comentario`, `instagram-dm`, `tiktok-comentario`, `threads`, `canal`, `live`, `paulo` ou `outra`.
- `tipo`: `pergunta`, `sugestao`, `critica`, `elogio`, `parceria` ou `outro`.
- `texto`: resumo, sem @.
- `viraPauta`: null ou o pilar ou formato (ex. `chama-o-juiz`).
- `status`: `nova`, `usada` (com `usadaEm`) ou `descartada`.

### `convidados`: candidatos a convidado de Live

`data` (última atualização) e `convidados`. Cada um tem: `id`, `nome`, `perfil` (o @ público), `porQue`, `tema`, `fonte`, `situacao`, `abordagem` (`rascunho` e `enviadaEm`), `proximoPasso` e `atualizado`.

- `situacao`: `ideia`, `proposto`, `aprovado`, `abordado`, `confirmado`, `recusou` ou `sem-resposta`.
- A abordagem só existe depois do ok do Paulo no convidado (`aprovado` em diante).
- De `abordado` em diante, precisa de `enviadaEm`: quem manda é o Paulo.

### `canal`: semana do Canal do Instagram

`semana` e `mensagens`. Cada mensagem tem: `id`, `data` (dentro da semana), `tipo`, `texto`, `opcoes` (enquete, pelo menos 2), `oferta`, `produtos` e `status` (`rascunho`, `aprovada` ou `enviada`).

- Tipos: `alerta` (segunda), `enquete` (quarta), `onde-jogar` (quinta, que hoje vem da tarefa "Agenda de Commander em SP para o Canal"), `achados` (sexta), `aviso-live` ou `outro`.
- Regras da semana, com os números em `config.json` > `canal`:
  - no máximo 3 ofertas;
  - pelo menos 2 mensagens úteis para cada oferta;
  - toda oferta com #publi no texto;
  - produto só das categorias de acessório de TCG (playmat, dados, contadores, tokens, deckbox, mochila) e das lojas da lista (shopee, amazon).
- Cada produto tem: `nome`, `categoria`, `loja`, `termos` (termos de busca), `faixa` (`min` e `max` em reais) e `link`.
- O `link` fica `null` até o Paulo gerar no app. Oferta que passa de `rascunho` precisa do link e de `config.json` > `canal.regraLinkConfirmada` igual a `true` (a regra de link em canal de transmissão confirmada).

### `desempenho` e `recomendacoes`

- **`desempenho`**: `data`, `fonte` (`metricool`, `vidiq`, `paulo`, `instagram` ou `tiktok`), `janela` (`de`, `ate`), `pecas` e `contas`.
  - Cada peça tem: `rede`, `formato`, `publicado`, `pauta` (null ou a referência do aviso, ex. `pauta/2026-12-20#tiktok`), `titulo` e `metricas` (número ou null em cada métrica).
  - Cada conta tem: `rede`, `seguidores` e `ganhos` (inteiros ou null).
- **`recomendacoes`**: `data` e `recomendacoes`. Cada uma tem: `id`, `tipo`, `oQue`, `porQue`, `confianca` e `status`.
  - `tipo`: `horario`, `formato`, `pilar`, `gancho`, `legenda`, `anuncio` ou `outro`.
  - `confianca`: `alta`, `media` ou `baixa`.
  - `status`: `proposta`, `aprovada`, `recusada` ou `aplicada`.
  - Há ainda `validaAte` (null ou data).

### `config`

`canal` (`regraLinkConfirmada`, `maxOfertasSemana`, `uteisPorOferta`, `categorias`, `lojas`) e `retencao` (`relacionamentoDias`). Só o Paulo muda, ou um agente com o ok dele na conversa.

## Mudar um contrato

No mesmo PR, mude este documento, o validador, o exemplo em `tools/fdm/exemplos/` e, se for o caso, o modelo em `tools/fdm/modelo-privado/`. Rode `node tools/fdm/validar.cjs --teste`. Mudança que quebra arquivo já gravado sobe a `versao` e o validador passa a aceitar as duas até os arquivos antigos saírem de uso.
