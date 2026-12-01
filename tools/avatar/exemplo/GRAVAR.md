# Kit de gravação: Chama o Juiz com o Cururu

Seis falas curtas, umas 20 s de áudio no total. Você faz as duas vozes: a sua (fora do quadro) e a do Cururu (dublagem). Cada fala é um áudio separado.

## Como gravar
- Lugar silencioso, celular a uns 20 cm da boca (um palmo), Gravador do iPhone ou o app de vídeo, tanto faz: o render usa só o som.
- Meio segundo de silêncio antes e depois de cada fala. O render corta as pontas sozinho.
- Sem música e sem efeito. Um arquivo por fala, com o nome exato da tabela: `cena_1`, `cena_2`... (a extensão pode ser qualquer uma: m4a, mov, wav).
- **A voz do Cururu** é a sua, sem efeito. Ajuda falar um pouco mais grave, mais devagar e sorrindo: ele tem certeza de tudo. Nada de voz caricata; ele é um veterano de mesa, não um desenho infantil.
- Leia como você falaria na mesa, não como texto. Se travar, grave a fala de novo inteira.

## As falas
| Arquivo | Quem | Fala | Uns | Entonação |
|---|---|---|---|---|
| `cena_1` | Cururu | Os dois a 1 de vida, um dreno cada. Quem ganha? | 3 s | Pergunta de quem acha que já sabe a resposta, animado, rápido. É a primeira coisa do vídeo: sem "oi". |
| `cena_2` | Paulo | É seu turno. Você joga um board wipe e as duas criaturas morrem. | 3 s | Narrador calmo, montando a cena. |
| `cena_3` | Cururu | Fácil! Meu turno, meu dreno resolve primeiro. Ganhei! | 3,5 s | Convencido, quase cantando o "Ganhei!". |
| `cena_4` | Paulo | Os dois drenos disparam juntos. Quem ganha? Cinco segundos. | 3,5 s | Pergunta de quiz, com uma pausa curta antes de "Cinco segundos". Depois, silêncio: a contagem já está no vídeo. |
| `cena_5` | Paulo | Letra C, ela. Quem está no turno empilha primeiro e resolve por último. | 4 s | Firme e didático, sem pressa. |
| `cena_6` | Cururu | Então o meu dreno chega atrasado. Anotado no caderninho. | 3 s | Sem graça no começo, rindo de si mesmo no "anotado". |

## Para refazer o vídeo com a sua voz
1. Ponha os seis áudios numa pasta, por exemplo `avatar-entrada/audios/` (essa pasta fica fora do git).
2. Na raiz do repositório:

```
node tools/avatar/render.cjs tools/avatar/exemplo/roteiro.json avatar-entrada/audios tools/avatar/exemplo --nome amostra_chama_o_juiz_paulo --legendas-sem-audio
```

Leva uns 4 minutos. Sai `tools/avatar/exemplo/amostra_chama_o_juiz_paulo.mp4` (com a sua voz, sem a etiqueta "voz guia"), a versão só com legendas e o `amostra_chama_o_juiz_paulo.json` com o tempo de cada fala e o atraso medido entre a voz e a boca (tem que dar entre -2 e 2 quadros).

Ou mande os seis áudios ao Claude no projeto MGT strategy dizendo "áudios do Cururu", que ele roda o comando.

## Se uma fala passar do tempo
O vídeo inteiro precisa ficar entre 24 e 30 s. Com a voz guia, deu 27,4 s; se as suas falas ficarem bem mais longas, o render avisa no `.json` (campo `duracao`). Fale um pouco mais rápido nas falas do Paulo, nunca na pergunta do começo.
