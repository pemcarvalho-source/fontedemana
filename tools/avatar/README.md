# Avatar da Fonte de Mana (o Cururu)

Personagem original de corpo inteiro que aparece com o Paulo nos vídeos, com a voz dublada por ele. Desligado nas rotinas até o Paulo aprovar (`plano.json` > `avatar.ativo`; proposta em `PILOTO.md`).

## Como usar
1. Escreva o roteiro no formato de `exemplo/roteiro.json` (cenas, falas com `quem`, `texto` e `arquivo` cena_N) e confira: `node tools/avatar/lib/valida.cjs <roteiro.json>`.
2. Vídeo mudo, para ver o tempo: `node tools/avatar/render.cjs <roteiro.json> --sem-audio <pasta-de-saida>`.
3. Teste com voz guia (fala sintética local, etiqueta "voz guia"): `node tools/avatar/render.cjs <roteiro.json> --voz-guia <pasta> --legendas-sem-audio`.
4. Com a voz do Paulo (um arquivo por fala, cena_1, cena_2..., qualquer formato): `node tools/avatar/render.cjs <roteiro.json> <pasta-dos-audios> <pasta-de-saida> --nome <base>`.
5. `--camadas` também gera o avatar sozinho, com fundo transparente (WebM VP9 com alfa, um por cena), para sobrepor a outro vídeo.
6. Uma cena com o avatar dentro de um vídeo normal do `tiktok.cjs`: cena `"tipo": "avatar"` e `node tools/avatar/clipe.cjs . AAAA-MM-DD <n> [audio]` (só com o avatar ligado).
7. Folha de modelo e teste de consistência: `node tools/avatar/folha.cjs`. Prova da sincronia: `node tools/avatar/teste/sincronia.cjs [audio]`. Contact sheet: `node tools/avatar/teste/contato.cjs <video> <saida.png>`.
8. Leva de 4 a 5 minutos para um vídeo de 30 s (o Chromium desenha cada quadro); use timeout longo.

## Dependências
Node com Playwright e o Chromium do sistema (os mesmos do `tiktok.cjs`), ffmpeg com libx264 e libvpx-vp9. Só para a voz guia: `apt-get install -y espeak-ng mbrola mbrola-br1 mbrola-br3`. Nada pago, nada baixado em tempo de render.

## Arquivos
- `personagem/cururu/`: `personagem.json` (nome, paleta, poses, expressões, bocas), `arte.js` (o rig em SVG), `BIBLIA.md`, `PROMPTS.md` (versão ilustrada em outro gerador), `folha_de_modelo.png`, `teste/consistencia.png`.
- `lib/`: `boca.cjs` (áudio para boca), `animacao.cjs` (poses, expressões, piscadas, respiração, reações), `cena.cjs` (composição do quadro), `voz.cjs` (voz guia), `valida.cjs` (regras de fala).
- `render.cjs`, `clipe.cjs`, `folha.cjs`; `exemplo/` (Chama o Juiz de amostra e o kit de gravação `GRAVAR.md`); `teste/` (sincronia e regressão).
- `DESCOBERTA.md`, `DECISOES.md`, `LOG.md`, `PILOTO.md`.
