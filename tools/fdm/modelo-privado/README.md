# Fonte de Mana: quadro privado

Repositório privado dos agentes da Fonte de Mana. Guarda o que não pode ir para o repositório público `pemcarvalho-source/fontedemana`, que é o site: métricas, gastos, comentários e mensagens de seguidores, candidatos a convidado de Live, rascunhos do Canal e o estado de cada execução.

Este repositório só tem dados. Os formatos (contratos) e o validador ficam no repositório público, porque são código sem dado: `tools/fdm/CONTRATOS.md` e `tools/fdm/validar.cjs`. Este README nasceu do modelo `tools/fdm/modelo-privado/` de lá.

## Pastas

| Pasta ou arquivo | Quem grava | Quem lê | O que guarda |
| --- | --- | --- | --- |
| `estado/AAAA-MM-DD.json` | Supervisor | Supervisor e Paulo | Cada execução do dia (fase, início, fim, resultado, evidências, erro) e as passagens entre agentes |
| `painel/AAAA-MM-DD.md` | Supervisor | Paulo | O painel completo do dia. A versão enxuta, sem dado sensível, vai para o ramo `painel` do repositório público, que o Morning brief lê |
| `relacionamento/AAAA-MM-DD/NN.json` | Relacionamento | Paulo | Transcrição do comentário ou da DM, interpretação e rascunho de resposta. Quem responde é o Paulo |
| `caixa/entrada.jsonl` | Relacionamento | Estratégia e Canal | Perguntas e sugestões dos seguidores, uma por linha, que podem virar pauta |
| `convidados.json` | Estratégia (propõe) e Relacionamento (abordagem) | Paulo | Candidatos a convidado de Live e a situação do contato |
| `canal/AAAA-Www.json` | Canal | Paulo | Rascunhos da semana do Canal do Instagram e os achados de acessórios |
| `desempenho/AAAA-MM-DD.json` e `desempenho/recomendacoes.json` | Performance | Estratégia e Supervisor | Resultado por peça, rede e horário, e as recomendações |
| `config.json` | Paulo | Canal, Supervisor e validador | Regras que mudam com o tempo (regra de link do Canal, retenção) |

## Regras

1. Nada daqui vai para o repositório público. O painel público leva só contagens ("2 respostas para revisar"), nunca texto, número de desempenho, gasto ou @.
2. Prints não são guardados: ficam na conversa. Guardamos a transcrição, com o @ trocado por "seguidor". A caixa guarda só o resumo da pergunta.
3. `relacionamento/` guarda 30 dias (`config.json` > `retencao`). O Supervisor apaga as pastas mais antigas.
4. Quem grava roda o validador antes do commit; quem lê roda de novo antes de usar. Um arquivo: `node <site>/tools/fdm/validar.cjs <arquivo>`. O repositório inteiro: `node <site>/tools/fdm/validar.cjs .` (`<site>` é a pasta do repositório público).
5. Mensagem do Canal, resposta a seguidor e abordagem de convidado só saem com o ok do Paulo, e quem envia é ele.
6. Nenhuma oferta no Canal enquanto `config.json` > `canal.regraLinkConfirmada` for `false`. O link de afiliado só o Paulo gera, no app da loja.
7. Commit com a mesma identidade das rotinas (`tools/REGRAS.md` do repositório público).
