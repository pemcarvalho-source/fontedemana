# Piloto do avatar (proposta; nada muda sem aprovação do Paulo)

## O que é
Duas semanas com o Cururu no lugar de uma peça que já existe (via `plano.json` > `trocas`), nunca como peça a mais. Uma variável por semana. Depois, o Paulo decide se fica, se muda ou se sai.

## Semana 1: com o Cururu contra sem o Cururu
- **Peça:** o Chama o Juiz de sexta, como no exemplo: o Paulo abre em vídeo na cena 1, o Cururu responde com o palpite errado na cena 2, quiz e resposta com a voz do Paulo, e o Cururu fecha anotando no livro.
- **Comparação:** os Chama o Juiz recentes, que têm o Paulo na cena 1 e nenhum personagem (mesmo pilar, mesmo dia e hora).
- **Carga:** o mesmo vídeo da cena 1 de sempre, mais duas falas curtas dubladas (uns 7 s de áudio), gravadas na véspera como hoje (19:15).

## Semana 2: Chama o Juiz contra Dicionário
- **Peça:** o Dicionário de terça: o Paulo diz a frase de mesa com o termo, o Cururu comete o erro comum e o Paulo corrige; o Chama o Juiz de sexta volta ao normal.
- **Comparação:** o Dicionário com o Cururu contra o Chama o Juiz com o Cururu da semana 1, cada um contra a média do próprio pilar.

## Critério de decisão (qualitativo, na revisão de segunda)
- **Retenção no começo:** mais ou menos gente passando dos 3 primeiros segundos que a média do pilar (o print do TikTok Studio com 2 s e 6 s ajuda).
- **Envios e salvamentos:** o quiz é a peça mais repassada; o avatar não pode baixar isso.
- **Conversa:** respostas à pergunta de escolha do comentário fixado, e o tom dos comentários sobre o personagem (simpatia, estranhamento, pedido de mais).
- **Custo para o Paulo:** tempo de gravação e de dublagem, comparado ao dia normal.
- Fica se pelo menos dois dos três primeiros forem iguais ou melhores e o custo couber. Sai se a retenção do começo cair nas duas semanas.

## Se o Paulo aprovar, o que muda (ele edita o texto das tarefas agendadas; esta sessão não mexe nelas)
1. `plano.json`: `avatar.ativo` para true e uma entrada em `trocas` por dia do piloto, com `"avatar": true` (e a revisão registra no histórico da `ESTRATEGIA.md`).
2. **Tarefa da noite** (texto da tarefa agendada): acrescentar "quando o contexto mostrar a linha AVATAR, siga o parágrafo Avatar do `tools/pauta/LEIA.md`" e, na mensagem final, "amanhã tem o Cururu: você dubla as falas dele".
3. **Juntar a narração**: acrescentar "para cada cena avatar, rode o `tools/avatar/clipe.cjs` antes do `--narrar`, como diz o `LEIA.md`", com timeout longo (cada cena do Cururu leva de 1 a 2 minutos).
4. **Ambiente das tarefas**: o render precisa do Playwright e do ffmpeg, que já estão lá, e instala o Three.js sozinho pelo npm na primeira vez. A voz guia não é necessária nas rotinas.
5. **Pauta da manhã** e **jornal**: nada muda.

## Decisões que são do Paulo antes do piloto
- O nome (Cururu), o visual 3D e o traje de viajante dos planos; se quiser outra versão, os prompts estão em `personagem/cururu/PROMPTS.md` (imagem de gerador de IA pode levar o rótulo "AI content" do Instagram; o modelo feito por código não usa IA).
- Efeito na voz do Cururu (padrão: nenhum; dá para falar mais grave e mais devagar).
- Quais dias do piloto.
