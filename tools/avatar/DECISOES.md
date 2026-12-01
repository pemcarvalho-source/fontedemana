# Avatar da Fonte de Mana: decisões

Uma entrada por decisão: o que foi decidido, por quê e o que ficou de fora. Ninguém respondeu durante a execução, então tudo aqui foi decidido sem consulta e pode ser revisto pelo Paulo.

## Processo e ambiente

1. **Ramo `claude/gracious-gates-vt0314`**, não `avatar/inicio`. A sessão exige esse ramo; o briefing aceita "nome parecido". Nada vai para a main.
2. **Rota A (rig 2D por código).** Não existe `avatar-entrada/`: sem imagem, áudio ou MP4 do Paulo. A arte foi escrita em SVG e desenhada no Chromium pelo Playwright, o mesmo caminho do `personagens.cjs` da Treta das Cores. Descartadas: Rota B (sem arte de partida e sem gerador de imagem gratuito confiável nesta sessão), 3D e avatar por IA de vídeo (o briefing desaconselha).
3. **Sincronia labial pelo plano B, reforçado.** O Rhubarb Lip Sync baixou do GitHub, mas a política de segurança da sessão bloqueou a execução do binário baixado; não contornei. O `lib/boca.cjs` mede por quadro o volume, os cruzamentos por zero e a parte grave da energia e escolhe entre 6 bocas (fechada, entreaberta, aberta, bem aberta, redonda, F e V), com limiares relativos à própria fala, histerese de 2 quadros e boca fechada em pausa de 120 ms ou mais. O mapa do Rhubarb (A a H e X para as 6 bocas) já está no `personagem.json` para quando ele puder rodar. Prova: `teste/sincronia.png`, atraso medido de 0 quadro.
4. **Voz guia local:** espeak-ng com as vozes MBROLA do português do Brasil, instaladas pelo apt. Avatar na `mb-br3` com o tom um pouco abaixado; Paulo na `mb-br1`. É robótica de propósito: só serve para medir tempo e testar a boca, e o vídeo leva a etiqueta "voz guia". Sem gasto e sem serviço externo.
5. **Rede bloqueada para Scryfall, Wizards, EDHREC e LigaMagic.** As cartas do exemplo (Blood Artist e Susurian Voidborn, imagens `large` oficiais do Scryfall) foram recuperadas do histórico do git: a rotina as baixou em 22/10 e 13/11. A regra foi conferida no texto completo das Regras Abrangentes em vigor desde 6/11/2026, lido de um espelho público no GitHub (repositório magic-search-engine, arquivo `data/MagicCompRules.txt`). Os rulings do Scryfall não foram conferidos. Ver `exemplo/fontes.md`.
6. **Nada pago, nada publicado.** Canva, Picsart, vidIQ e Metricool estavam conectados e não foram usados. Nenhuma tarefa agendada, nenhum artifact e nenhuma rede foram tocados.

## Personagem

7. **Arquétipo: o veterano de mesa confiante, que dá palpite.** Era a hipótese favorita do briefing e responde ao pedido do Paulo de um parceiro que opina. O erro dele é sempre a dúvida comum da mesa, dito com simpatia, e a correção vira ensinamento ("Anotado no caderninho"). Descartados: o veterano calmo (seguro, mas sem graça para o quiz) e o novato curioso (opina pouco; o tom acolhedor ficou dentro do veterano, que nunca debocha de quem está começando).
8. **Espécie: sapo-cururu.** Por quê: (a) a marca é uma fonte, e fonte tem sapo; (b) é bicho do Brasil e do folclore; (c) na mesa de jogo, quem assiste e dá palpite é o "sapo", que é exatamente o papel dele (este sentido da palavra é de memória: a busca rápida não achou o verbete; o personagem funciona sem o trocadilho); (d) sapo de voz grave combina com a voz do Paulo sem efeito; (e) a boca larga lê muito bem a sincronia; (f) não se parece com os personagens humanos de fantasia da Treta das Cores nem com o mago do teste de 01/11. Descartados: capivara (mascote da moda e parecida com a Kapibara-san), gota d'água (Zé Gotinha), coruja (Duolingo), dado de 20 faces (lembra D&D, que é da Wizards), goblin (tribo do Magic), deckbox animado (pouca expressão no rosto), mago humano (repetiria o teste e a Treta).
9. **Cuidados de semelhança:** olhos redondos com pupila e brilho, sem pálpebra caída triste e sem boca de lábio vermelho (para não lembrar o Pepe); pele oliva com verrugas, sem o verde de feltro nem a gola de pontas (Kermit); roupa de hoje, moletom e bermuda, nada de túnica, capa ou equipamento medieval (para não lembrar os bichos de Bloomburrow).
10. **Nome: Cururu.** Candidatos: Cururu, Palpite e Tito. Cururu é o nome popular do sapo, fácil de dublar e sem conflito encontrado na busca rápida (existe um estúdio pequeno "Cururu Games", de outra área). Palpite confunde na frase; Tito não tem ligação com a marca. O nome fica só no `personagem.json` > `nome` e na bíblia.
11. **Assinatura visual:** o moletom turquesa (a cor de acento) com a fonte bordada no peito, e o caderninho de regras com cinco abas. As cinco cores do Magic aparecem só nessas abas e nas gotinhas do bordado, em fila, nunca em círculo nem como símbolo de mana. Os olhos usam o ouro da marca. O emblema da fonte foi desenhado aqui (não havia arquivo da camiseta).
12. **Turquesa como acento**, e não ouro ou vermelho: contrasta com a pele oliva e com o fundo escuro, lê bem em miniatura e não identifica o personagem com uma cor do Magic. Verde com amarelo foi evitado de propósito (leitura política no Brasil).
13. **Gesto de apontar com o dedo da lateral e em diagonal.** No primeiro teste, um dedo do meio esticado com os outros dobrados lia como gesto obsceno. A mão agora só estica o dedo da lateral (indicador) e as poses apontam para o lado da carta, nunca para cima.
14. **Arte 100% por código.** Nenhum gerador de imagem por IA foi usado, então não há metadado de proveniência a preservar e o vídeo não deve receber o rótulo "AI content" por causa da arte. Se o Paulo gerar a versão ilustrada com o `PROMPTS.md`, essa versão sim pode ser rotulada pelo Instagram.
15. **Vista 3/4 aproximada.** O rig gira o rosto (olhos, boca e contorno da cabeça) e um pouco o corpo, mas não é um 3/4 de verdade. Bom o bastante para virar o rosto para a carta e para o Paulo; um 3/4 real fica para a Rota B.

## Vídeo de exemplo

16. **Tema: a ordem APNAP com dois drenos** (Blood Artist contra Susurian Voidborn, board wipe com os dois a 1 de vida). É dúvida real de mesa, o texto das cartas não responde, não está na lista de publicados nem na fila do pilar `regra` (a fila não foi consumida). Sementes descartadas: o clone do comandante (perto demais do Chama o Juiz #1, comandante roubado e dano) e a manland (fica para outro episódio). Se o Paulo publicar o exemplo, vale acrescentar o tema à fila como usado.
17. **1 contra 1 na pergunta.** No multiplayer a ordem é a mesma, mas "quem ganha?" só fecha no duelo; e o DC500, que o Paulo joga, é 1 contra 1.
18. **Fundo com a arte do Susurian Voidborn**, não a do Blood Artist: a arte do Blood Artist tem uma pintura de corpo que pode ser lida como nu, e a regra é nada de arte sexualizada.
19. **Seis falas, quatro do Paulo e do avatar alternadas**: a pergunta (avatar), a situação (Paulo), o palpite errado (avatar), o quiz (Paulo), a resposta com a regra (Paulo) e a correção (avatar). A tabela do briefing punha o Paulo na cena 5; com o teto de 6 falas, a cena 5 ficou com a correção do avatar e a pergunta de escolha escrita na tela, terminando na revelação.
20. **O Paulo é voz fora do quadro**, com legenda em caixa escura, borda dourada e "Paulo" com microfone; o avatar fala em balão claro com rabicho apontando para a boca. As duas legendas ficam acima de y 1560.
21. **Layout:** avatar de corpo inteiro à esquerda, com 50% da altura do quadro e os pés em y 1700, em cima de uma mesa; marca, título e coluna de cartas, opções e regra no alto e à direita (x de 560 a 984). As cartas e o texto não passam por baixo dos botões laterais do TikTok.
22. **Comentário fixado com escolha entre duas opções** ("conferem a ordem da pilha ou resolvem tudo junto?") e a promessa da série, como pede o briefing. Na prática atual o Chama o Juiz repete as opções A, B e C; o piloto pode comparar.
23. **Duas versões do mesmo vídeo**, com voz guia e sem áudio (faixa de áudio muda, só legendas), feitas dos mesmos quadros.

## Integração

24. **Comando próprio, `tools/avatar/render.cjs`**, em vez de mexer no miolo do `tiktok.cjs`. O avatar ocupa metade do quadro e muda o layout das cenas, o que não cabe nos tipos de cena atuais. Para o pipeline do dia, o caminho é o mesmo do `personagens.cjs`: um tipo de cena `avatar` que recebe o vídeo composto da cena (ver `README.md` e a Fase 5).
25. **Saída modular:** com `--camadas`, o render entrega um WebM VP9 com transparência por cena, na posição do quadro final, para sobrepor a qualquer fundo.

## Régua de qualidade do personagem (nota de 1 a 5; refazer abaixo de 4)

Iterações, sempre renderizando e olhando as imagens: (1) primeiro sapo, com olhos que pareciam óculos de proteção, pernas finas de "pessoa com máscara", mãos em cacho e traço trêmulo demais; (2) pernas curtas com joelho para fora, pés grandes, grão e tremor suavizados; (3) domos dos olhos unidos à cabeça num contorno só, mãos de quatro dedos com ponta redonda, pálpebra de veterano; (4) mão refeita depois do gesto de apontar que lia como obsceno, e vista 3/4; (5) expressões e bocas conferidas de perto, boca F e V refeita; (6) no vídeo: avatar menor para não encostar nas cartas, caderno aberto na frente da mão, ícone da cor M, punch-in na revelação.

| Critério | Nota | Por quê |
|---|---|---|
| Silhueta | 4 | Cabeça larga com dois domos, moletom e pernas arqueadas: reconhecível só pelo contorno (`personagem/cururu/teste/consistencia.png`). |
| Legibilidade pequena | 4 | Em 360 e 180 px de largura, rosto, gesto e cor seguem claros; em 180 px os detalhes do bordado somem (esperado). |
| Consistência entre poses | 5 | É um rig: o mesmo desenho em todas as poses e cenas, por construção. |
| Expressividade | 4 | Sete expressões e seis bocas lidas sem legenda; o corpo atua por pose, sem animação de rosto desenhada à mão. |
| Harmonia com a paleta | 4 | Base escura da marca na bermuda e no fundo, ouro nos olhos e no bordado, turquesa como acento único. |
| Originalidade | 4 | Sapo de desenho é categoria comum, mas o conjunto (cururu de moletom com caderninho) não lembra nenhum personagem conhecido; conferido contra Kermit, Pepe e os bichos de Bloomburrow. |
| Simpatia e acolhimento | 5 | Sorriso de repouso, bochecha corada, olhos grandes, erro dito com graça. |
| Cara de mesa de Magic, sem IP | 4 | Caderninho de regras com as cinco abas, mesa com dado, vocabulário de mesa; sem nenhuma marca da Wizards no personagem. |

## Integração (continuação)

26. **Episódio com avatar mora no próprio `pauta/AAAA-MM-DD/tiktok/roteiro.json`**, com `"avatar": true` no topo, porque a pauta da manhã lê dali a legenda, o comentário e o pilar. O `tiktok.cjs` recusa esse roteiro com um aviso para usar o `render.cjs`; roteiros sem a marca não passam por esse caminho.
27. **Com o avatar ligado, a cena 1 pode ser do avatar** nos pilares em que hoje o Paulo abre o vídeo (`rosto.soCena1`). É a variável da semana 1 do piloto. Desligado, a regra do rosto continua exatamente como era.
28. **Prova de que nada mudou:** com o avatar desligado, o `tiktok.cjs` novo gerou os mesmos quadros, o mesmo roteiro e o mesmo vídeo mudo (byte a byte) que o original em 30/11 e 1/12; o `contexto.cjs` gerou a mesma saída para 2/12 e 4/12; a regressão do repositório saiu igual à linha de base (`teste/regressao_antes.txt` e `teste/regressao_depois.txt`).
29. **Volume em duas passadas no `render.cjs`.** A passada única do loudnorm (a do `tiktok.cjs`) deixou o exemplo em -15,7 LUFS por causa dos 5 s de contagem em silêncio; com duas passadas, -13,9 LUFS e pico de -2,4 dBFS. O `tiktok.cjs` não foi mexido nisso.

## Versão 2 (pedido do Paulo, 01/12/2026, depois de ver a versão 1)

Pedidos: menos cara de desenho, mais 3D e mais movimento; escrever no caderno de um jeito natural; roupa que combine com Magic, inspirada nos planeswalkers; e o avatar nunca sozinho, sempre coadjuvante, aparecendo numa cena para responder ao Paulo que aparece em outra.

30. **3D de verdade, feito por código.** O Cururu virou um modelo 3D em Three.js (`arte3d.js`), desenhado no mesmo Chromium do pipeline, com luz de estúdio (chave, recorte turquesa e dourado, preenchimento), sombra no chão, material com relevo na pele e brilho nos olhos. Descartados: sombreado falso em SVG (continuaria parecendo desenho), Meshy e outros geradores 3D (créditos pagos e modelo sem rig para a boca), modelo baixado (licença e IP incertos). O desenho 2D da versão 1 saiu do repositório (fica no histórico do git, commit 4602391).
31. **Boca de dobradiça.** A cabeça é crânio mais mandíbula articulada: a fala abre a boca de verdade (interior escuro e língua), o redondo aperta os cantos e o sorriso sobe os cantos do lábio e as bochechas. A sincronia continua a mesma (`lib/boca.cjs`), agora movendo a mandíbula.
32. **Braços por cinemática inversa.** Cada pose diz onde a mão vai (no espaço do tronco) e o ombro e o cotovelo se resolvem sozinhos. Daí vêm a mão no queixo, apontar a carta, dar de ombros e, principalmente, escrever: o livro aberto fica apoiado numa mão, na frente do peito, e a outra mão segura a pena e corre pela linha, desce de linha e volta, com a cabeça e os olhos baixos. As transições entre poses interpolam os alvos, então o movimento sai contínuo.
33. **Mais movimento:** o corpo gira de verdade (vista 3/4 real), troca o peso entre os pés, balança enquanto fala, a mão livre acompanha as sílabas, entra andando ou pulando, dá pulinhos na comemoração; os pontinhos de luz dourada orbitam o tempo todo.
34. **Traje de viajante dos planos.** Túnica longa azul-noite com barra de losangos e ondas dourados (símbolos originais, sem nada que pareça letra ou símbolo de mana), filete dourado, cinto de couro com bolsinha, manto curto turquesa com ombreiras de borda dourada, gola alta, capa, broche dourado com a fonte da Fonte de Mana e mangas largas de punho dourado. É inspirado no arquétipo do planeswalker (o mago viajante com manto e ornamentos), mas não copia nenhum planeswalker da Wizards, não usa o símbolo de planeswalker e o nome "Planeswalker" fica fora do nome e do visual. Na bíblia ele é "viajante dos planos". Cuidado com os sapos de Bloomburrow (bichos da Wizards em roupa de aventura): o traje evita folhas, bolotas e o estilo de livro infantil, e vai para o lado épico (ouro, ombreiras, gola alta).
35. **Coadjuvante, sempre (regra no `tiktok.cjs`).** O formato agora é o vídeo normal da rotina: o Paulo em vídeo na cena 1 e o Cururu em até 2 cenas do tipo `avatar`, respondendo. O `tiktok.cjs` recusa vídeo com cena avatar sem cena rosto do Paulo, mais de 2 cenas do avatar ou o avatar na cena 1. O caminho de "episódio só do avatar" (o roteiro com `"avatar": true` que o `render.cjs` montava sozinho) foi abandonado: o `tiktok.cjs` recusa esse roteiro com uma explicação. O `render.cjs` continua como motor das cenas do Cururu (`clipe.cjs`).
36. **Na cena do Cururu:** título no alto (o `tiktok.cjs` põe), o Cururu à esquerda em pé na mesa, e à direita as cartas da jogada ou o balão com a fala dele. O balão fica: é ele falando, e ajuda quem assiste sem som.
37. **Exemplo montado pelo caminho real.** O `exemplo/montar.cjs` faz numa cópia temporária do repositório o que a rotina faria com o avatar ligado: `tiktok.cjs` para o vídeo, `clipe.cjs` para as cenas do Cururu e `tiktok.cjs --narrar`. Sem o vídeo do Paulo, a cena 1 sai como a rotina já faz (texto) e o exemplo marca "Cena do Paulo: aqui entra o seu vídeo".
38. **Desempenho.** O 3D é desenhado por software (sem placa de vídeo), uns 0,7 s por quadro com o canvas só na metade de baixo do quadro, sombra simples e resolução 1:1 com antisserrilhado. Uma cena de 4 s do Cururu leva perto de 1,5 minuto. Para a rotina isso cabe no timeout longo que ela já usa.
39. **Three.js fora do git.** `lib/three.cjs` instala o three@0.155.0 pelo npm numa pasta temporária na primeira execução (o mesmo jeito do `tiktok.cjs` com o Playwright).

## Régua de qualidade, versão 2 (3D)

Iterações: (1) primeiro modelo, com braços escondidos na túnica, íris virada para o lado, pele áspera demais, manto de abajur e símbolos que pareciam letras; (2) olhos, pele mais lisa, manto curto, símbolos abstratos; (3) túnica mais esguia, ombreiras, mãos maiores, mandíbula menor; (4) mãos à mostra, borda da boca limpa; (5) sobrancelhas presas ao olho, olho de alegria; (6) braços por cinemática inversa e a pose de escrever; (7) no vídeo: margem à esquerda e canvas mais leve.

| Critério | Nota | Por quê |
|---|---|---|
| Silhueta | 4 | Cabeça larga com os dois olhos no alto, ombreiras e túnica em sino: reconhecível de longe. |
| Legibilidade pequena | 4 | Em 180 px o rosto e o gesto seguem claros (`teste/consistencia.png`). |
| Consistência entre poses | 5 | Um único modelo; poses e expressões são parâmetros. |
| Expressividade | 4 | Boca de verdade, pálpebras, sobrancelhas e corpo inteiro atuando; o rosto ainda é mais de boneco que de filme. |
| Harmonia com a paleta | 4 | Azul-noite e ouro conversam com o fundo escuro e o dourado da marca; turquesa de acento. |
| Originalidade | 4 | Sapo mago é um arquétipo conhecido; o conjunto (cururu de túnica azul, manto turquesa, ombreiras, broche da fonte, livro de abas) não lembra um personagem específico. |
| Simpatia e acolhimento | 4 | Olhos grandes e sorriso; a pele com verrugas é de sapo de verdade, então o tom vem da expressão e do jeito. |
| Cara de mesa de Magic, sem IP | 5 | Mago viajante com livro de regras de cinco abas, de pé na mesa ao lado das cartas reais, sem nenhuma marca da Wizards. |
