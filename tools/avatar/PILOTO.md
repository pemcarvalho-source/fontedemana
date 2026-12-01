# Piloto do avatar (proposta; nada muda sem aprovação do Paulo)

## O que é
Duas semanas com o Cururu no lugar de uma peça que já existe (via `plano.json` > `trocas`), nunca como peça a mais. Uma variável por semana. Depois, o Paulo decide se fica, se muda ou se sai.

## Semana 1: avatar na cena 1 contra Paulo na cena 1
- **Peça:** o Chama o Juiz de sexta. O Cururu abre com a pergunta e o Paulo fica em voz fora do quadro, como no exemplo.
- **Comparação:** os Chama o Juiz recentes com o Paulo na cena 1 (mesmo pilar, mesmo dia e hora).
- **Carga:** até 6 falas, uns 20 s de áudio, gravados na véspera como hoje (19:15). O Paulo dubla o Cururu e faz a própria voz; não precisa aparecer em vídeo nesse dia.

## Semana 2: Chama o Juiz contra Dicionário
- **Peça:** o Dicionário de terça com o Cururu cometendo o erro comum do termo e o Paulo corrigindo; o Chama o Juiz de sexta volta ao normal.
- **Comparação:** o Dicionário com o Cururu contra o Chama o Juiz com o Cururu da semana 1, cada um contra a média do próprio pilar.

## Critério de decisão (qualitativo, na revisão de segunda)
- **Retenção no começo:** mais ou menos gente passando dos 3 primeiros segundos que a média do pilar (o print do TikTok Studio com 2 s e 6 s ajuda).
- **Envios e salvamentos:** o quiz é a peça mais repassada; o avatar não pode baixar isso.
- **Conversa:** respostas à pergunta de escolha do comentário fixado, e o tom dos comentários sobre o personagem (simpatia, estranhamento, pedido de mais).
- **Custo para o Paulo:** tempo de gravação e de dublagem, comparado ao dia normal.
- Fica se pelo menos dois dos três primeiros forem iguais ou melhores e o custo couber. Sai se a retenção do começo cair nas duas semanas.

## Se o Paulo aprovar, o que muda (ele edita o texto das tarefas agendadas; esta sessão não mexe nelas)
1. `plano.json`: `avatar.ativo` para true e uma entrada em `trocas` por dia do piloto, com `"avatar": true` (e a revisão registra no histórico da `ESTRATEGIA.md`).
2. **Tarefa da noite** (texto da tarefa agendada): acrescentar "quando o contexto mostrar a linha AVATAR, siga o parágrafo Avatar do passo 6 do `tools/pauta/LEIA.md`" e, na mensagem final, "amanhã tem o Cururu: você dubla as falas dele".
3. **Juntar a narração**: nenhum texto novo na tarefa; o `LEIA.md` já diz quando usar o `render.cjs` no lugar do `tiktok.cjs`.
4. **Ambiente das tarefas**: a voz guia não é necessária nas rotinas. O render precisa só do Playwright e do ffmpeg, que já estão lá. Se quiser a voz guia, `apt-get install -y espeak-ng mbrola mbrola-br1 mbrola-br3`.
5. **Pauta da manhã** e **jornal**: nada muda.

## Decisões que são do Paulo antes do piloto
- O nome (Cururu), o visual e se quer a versão ilustrada (`personagem/cururu/PROMPTS.md`; arte de gerador de IA pode levar o rótulo "AI content" do Instagram, a do rig por código não).
- Efeito na voz do Cururu (padrão: nenhum; dá para falar mais grave e mais devagar).
- Quais dias do piloto.
