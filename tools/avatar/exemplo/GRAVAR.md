# Kit de gravação: Chama o Juiz com o Cururu

Cinco arquivos, umas 20 s de fala no total. Você aparece em vídeo na cena 1 e faz a sua voz nas cenas do quiz e da resposta; nas duas cenas do Cururu, você dubla a voz dele (só o áudio). O Cururu nunca aparece sozinho: ele responde a você.

## Como gravar
- **Cena 1 (vídeo):** celular na vertical, câmera da frente, na altura dos olhos, a um braço de distância; rosto na metade de cima da tela (o título entra embaixo, na altura do peito); luz de frente; Vídeo HDR desligado.
- **As outras (áudio):** lugar silencioso, celular a um palmo da boca, Gravador do iPhone ou vídeo, tanto faz: só o som é usado.
- Meio segundo de silêncio antes e depois de cada fala; o script corta as pontas. Sem música e sem efeito.
- Um arquivo por cena, com o nome exato da tabela: `cena_1`, `cena_2`... (qualquer extensão: mov, mp4, m4a, wav).
- **A voz do Cururu** é a sua, sem efeito. Ajuda falar um pouco mais grave, mais devagar e sorrindo: ele tem certeza de tudo. Nada de voz caricata; ele é um veterano de mesa que viajou por muitos planos, não um desenho infantil.

## As falas
| Arquivo | Quem e como | Fala | Uns | Entonação |
|---|---|---|---|---|
| `cena_1` | Você, em vídeo | Os dois a 1 de vida, um dreno cada. Quem ganha? | 3 s | Pergunta de mesa, direto para a câmera, sem "oi". Se tiver as duas cartas, mostre. |
| `cena_2` | Cururu (você dubla) | Fácil! É o meu turno, então o meu dreno resolve primeiro. Ganhei! | 4 s | Convencido, quase cantando o "Ganhei!". |
| `cena_3` | Você, só a voz | Seu turno, board wipe, os dois drenos disparam juntos. Quem ganha? Cinco segundos. | 5 s | Pergunta de quiz, pausa curta antes de "Cinco segundos". Depois, silêncio: a contagem já está no vídeo. |
| `cena_4` | Você, só a voz | Letra C, ela. Quem está no turno empilha primeiro e resolve por último. | 4 s | Firme e didático, sem pressa. |
| `cena_5` | Cururu (você dubla) | Então o meu dreno chega atrasado. Anotado no livro. | 3 s | Sem graça no começo, rindo de si mesmo no "anotado". |

## Para refazer o vídeo com os seus arquivos
1. Ponha os cinco arquivos numa pasta, por exemplo `avatar-entrada/audios/` (essa pasta fica fora do git).
2. Na raiz do repositório:

```
node tools/avatar/exemplo/montar.cjs --audios avatar-entrada/audios --nome amostra_chama_o_juiz_paulo
```

Leva uns 5 minutos (o Cururu é desenhado em 3D quadro a quadro). Sai `tools/avatar/exemplo/amostra_chama_o_juiz_paulo.mp4`, com o seu vídeo na cena 1, a sua voz e o Cururu com a boca na sua dublagem, e a versão sem áudio. O script roda o mesmo caminho que a rotina usaria com o avatar ligado: `tiktok.cjs` para o vídeo e `clipe.cjs` para as cenas do Cururu.

Ou mande os cinco arquivos ao Claude no projeto MGT strategy dizendo "arquivos do Cururu", que ele roda o comando.

## Se passar do tempo
O vídeo precisa ficar entre 24 e 30 s (a contagem do quiz soma 5 s). Se ficar longo, fale um pouco mais rápido nas cenas 3 e 4, nunca na pergunta do começo.
