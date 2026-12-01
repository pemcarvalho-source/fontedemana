# Descoberta: a voz e o vídeo da Fonte de Mana, para o avatar

Lido em 01/12/2026: `ESTRATEGIA.md` (v5.15), `FORMATOS.md` (v3), `plano.json`, `tools/pauta/LEIA.md`, `tiktok.cjs`, `personagens.cjs`, `REGRAS.md`, `kit/LEIA.md` e os roteiros de 13/11 a 01/12 (Chama o Juiz, Dicionário, Toda mesa tem um, Top 5, História).

## Voz praticada nas pautas
- Fala de mesa, frase curta, sujeito e verbo. Uma ideia por cena; a cena seguinte corta a anterior.
- A primeira fala é a promessa; no quiz, a pergunta. A resposta só depois da primeira troca de tela.
- Revelação seca e com número: "Letra C." e o porquê em uma frase; a fonte vai no rodapé da tela, não na voz.
- Humor por observação e por arremate curto no fim da fala ("Quando lembra.").
- Nada de separador " · ", " – ", " — "; vírgula, "e" ou frase nova. Nada de "oi, pessoal" ou "segue a página".
- Chamada é pergunta aberta com as opções escritas; o comentário fixado repete a pergunta e promete a série ("Toda sexta tem uma regra nova no Chama o Juiz").

## 15 frases reais que calibram o tom
1. "Toda mesa tem um que esquece os próprios gatilhos."
2. "Volta, volta, esqueci o upkeep. Com o oponente já atacando."
3. "Ban é cirurgia: tira uma carta que quebrou o formato."
4. "Rotação é calendário: a coleção inteira sai, com data marcada."
5. "No Commander, nada roda."
6. "Ontem saiu ban. Ano que vem tem rotação. Qual a diferença?"
7. "Anularam minha mágica. O Elim Garak drena ou não?"
8. "Letra C. O dilema é na escolha do modo. Anular depois não muda nada."
9. "Dois modos de uma vez? Um dilema só. Drena 2, não 4."
10. "Cinco comandantes fortes por menos de dez reais."
11. "Junta dez elfos e cada oponente perde dez."
12. "E pode ser atacado. Cada dano tira lealdade. Zerou, morreu."
13. "Nem todo planeswalker vira comandante. Só se a carta disser."
14. "A carta que ele ama: Bitterblossom. Quando lembra."
15. "Dica: um dado em cima da carta com gatilho."

## Constantes de vídeo (do `tiktok.cjs` e do `plano.json`)
- 1080x1920, 30 fps, H.264 `veryfast` CRF 21, `yuv420p`, `+faststart`; áudio AAC 192k 48 kHz com `loudnorm=I=-14:TP=-1.5:LRA=11`.
- Zona segura do texto: x de 120 a 880 e acima de y 1560 (medida no iPhone em 17/10). Marca "Fonte de Mana" e chip em y 300 (y 140 com `caixa: topo`); caixa de título por cima de vídeo em y 390 (clipe) ou de 1040 a 1560 (rosto).
- Fontes do kit: Cinzel 700 (`CZ`, títulos), Cinzel Decorative 900 (`CD`, números), Crimson Pro 400 e 600 (`CP`, texto). Cores: fundo `#0F0F13`, ouro `#C8A345` e `#D6B860`, tinta `#F3EEE2`, cinza `#B9B2A3`, W `#E4DECB`, U `#1C6BAD`, B `#2E2A29`, R `#C33F2B`, G `#1F6B3F`. Fundo das cenas: arte da carta ou o terreno básico da cor.
- Molde: 3 a 7 cenas, 20 a 30 s de fala (Deck e Combo 45), fala até 110 caracteres (gancho 90, cta 60, Paulo no rosto 60 na cena 1 e 80 nas outras), nada parado mais de 3,5 s, contagem do quiz de 3 a 5 s depois da fala, fade de 0,4 s entre cenas, zoom lento contínuo em cada quadro. Tempo estimado da fala: palavras / 2,7 + 0,6 s.

## Como o `tiktok.cjs` monta e onde o avatar entra
1. Valida o roteiro (tamanhos, isca, separadores, moeda, limites de rosto).
2. Desenha cada cena em HTML no Chromium (Playwright) e tira um JPG por parte revelada (`cena-N-pK.jpg`); cenas `rosto` e `clipe` ganham um PNG transparente só com o título (`cena-N-rosto.png`).
3. Monta o vídeo no ffmpeg: partes em corte seco, zoom contínuo, contagem, fade entre cenas. Com `--narrar`, corta o silêncio de cada áudio, cada cena dura a fala, e o vídeo do Paulo entra no lugar do quadro nas cenas `rosto`.
- Precedente direto: o `personagens.cjs` (Treta das Cores) já faz personagem dublado pelo Paulo. Ele desenha o personagem em SVG no navegador, gera um MP4 por cena com a boca no volume da voz e passa esse vídeo ao `tiktok.cjs` como se fosse uma cena `rosto` (`personagemVideo: true`, que não conta no limite de cenas do Paulo).
- Encaixe do avatar: o mesmo caminho. O renderer do avatar gera, por cena, o clipe do personagem (fundo transparente) e a cena composta; o `tiktok.cjs` recebe a cena composta como vídeo, com o título por cima. Assim nenhum molde, transição ou volume muda.

## Divergências entre o briefing e o repositório
- Ramo: a sessão exige `claude/gracious-gates-vt0314`; o briefing sugeria `avatar/inicio`. Vale o da sessão.
- Treta das Cores: o briefing diz "duas vozes do Paulo, sem rosto". Desde 23/11 ela tem personagens animados (O Preto, O Branco, O Vermelho) e o Paulo na primeira e na última cena.
- Chama o Juiz: desde 6/11 o Paulo abre o pilar na cena 1 (`rosto.soCena1`). O exemplo troca essa cena pelo avatar, como pede o briefing; é exatamente uma das variáveis do piloto.
- Comentário fixado do Chama o Juiz: na prática repete as opções A, B e C e promete a série. O briefing pede escolha entre duas opções; o exemplo segue o briefing, sem perder a promessa da série.
- Zona segura: o repositório usa x 120 a 880 e y até 1560, não o padrão de mercado citado no briefing.
- Horários: noite às 18:21, gravação às 19:15, jornal às 5:55, manhã às 7:20 (confere com o briefing, aproximado).
- Pilares: o Lore saiu da segunda da semana B em 16/11 (virou Top 5) e o Termômetro saiu do calendário em 27/10.
- Scryfall bloqueado nesta sessão: as cartas do exemplo vieram de imagens oficiais já baixadas pelas rotinas e guardadas no histórico do git.
