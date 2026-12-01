# Avatar da Fonte de Mana (o Cururu)

Personagem original em 3D que contracena com o Paulo nos vídeos, com a voz dublada por ele. Coadjuvante: nunca aparece sozinho; o Paulo aparece em vídeo numa cena e o Cururu responde em outra. Desligado nas rotinas até o Paulo aprovar (`plano.json` > `avatar.ativo`; proposta em `PILOTO.md`).

## Como usar
1. No roteiro normal do dia (`pauta/AAAA-MM-DD/tiktok/roteiro.json`), a cena 1 é do Paulo (`rosto`) e o Cururu entra em até 2 cenas `"tipo": "avatar"` (formato no cabeçalho de `clipe.cjs`). O `tiktok.cjs` confere as regras.
2. Vídeo mudo: `node tools/pauta/tiktok.cjs . AAAA-MM-DD` (a cena do avatar sai como texto).
3. Narração: para cada cena avatar, `node tools/avatar/clipe.cjs . AAAA-MM-DD <n> <áudio da cena>` gera `pauta/AAAA-MM-DD/tiktok/avatar-<n>.mp4` com a boca na voz; passe esse arquivo no lugar do áudio da cena no `--narrar` do `tiktok.cjs`.
4. Exemplo completo, de ponta a ponta: `node tools/avatar/exemplo/montar.cjs` (voz guia) ou `--audios <pasta>` (os arquivos do Paulo).
5. O motor por baixo é o `render.cjs` (roteiro de cenas com falas, cartas e balões; `--voz-guia`, `--sem-audio`, `--camadas` para o avatar com fundo transparente em WebM com alfa).
6. Folha de modelo e teste de consistência: `node tools/avatar/folha.cjs`. Prova da sincronia: `node tools/avatar/teste/sincronia.cjs [audio]`. Contact sheet: `node tools/avatar/teste/contato.cjs <video> <saida.png>`.
7. Cada cena do Cururu leva de 1 a 2 minutos para renderizar (o 3D é desenhado por software, quadro a quadro); use timeout longo.

## Dependências
Node com Playwright e o Chromium do sistema (os mesmos do `tiktok.cjs`), ffmpeg com libx264 e libvpx-vp9. O Three.js (3D) é instalado na primeira execução numa pasta temporária (`lib/three.cjs`, como o `tiktok.cjs` faz com o Playwright); nada é baixado para o repositório. Só para a voz guia: `apt-get install -y espeak-ng mbrola mbrola-br1 mbrola-br3`.

## Arquivos
- `personagem/cururu/`: `personagem.json` (nome, paleta, poses por alvo de mão, expressões, bocas), `arte3d.js` (o modelo 3D e o palco de luz), `BIBLIA.md`, `PROMPTS.md`, `folha_de_modelo.png`, `teste/consistencia.png`.
- `lib/`: `boca.cjs` (áudio para boca), `animacao.cjs` (poses, expressões, escrita, piscadas, respiração, gestos de fala, entradas), `cena.cjs` (composição do quadro), `three.cjs`, `voz.cjs` (voz guia), `valida.cjs` (regras de fala).
- `render.cjs`, `clipe.cjs`, `folha.cjs`; `exemplo/` (Chama o Juiz de amostra, `montar.cjs` e o kit de gravação `GRAVAR.md`); `teste/` (sincronia e regressão).
- `DESCOBERTA.md`, `DECISOES.md`, `LOG.md`, `PILOTO.md`.
