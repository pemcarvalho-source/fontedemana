# Formatos de conteúdo da Fonte de Mana

Versão 3, 22 nov 2026 (versão 2: 16 out 2026). Nasceu das gravações de criadores que o Paulo mandou como inspiração (registro no fim). A tarefa da noite lê este arquivo quando o `contexto.cjs` mostra uma linha **Formato**. O pilar diz o assunto; o formato diz o molde da peça em cada rede.

**Regra de ouro:** a referência inspira o molde, nunca o conteúdo. Não copiar roteiro, frase, piada, tema, arte nem o visual de outro criador. Toda peça usa fatos próprios conferidos com `tools/REGRAS.md` e o visual da Fonte de Mana.

## O que as referências ensinam (vale para qualquer pilar)

- **Pergunta com letras puxa comentário.** Quem vê responde A, B ou C antes da resposta aparecer. Comentário é o sinal que mais empurra o alcance. A tela mostra as opções e pergunta "qual é a certa?"; desde 26 out a fala não manda comentar (ver "Pergunta aberta" abaixo).
- **Tensão tela a tela.** No carrossel, cada tela deixa uma dúvida que obriga a arrastar ("Então é só pôr mais?" e na tela seguinte "Calma."). Uma ideia por tela.
- **Número que assusta na capa.** Uma porcentagem, um preço ou uma contagem no título.
- **Série com nome e número**, e de vez em quando um "lembra do..." que liga a um post anterior da própria Fonte de Mana.
- **O compartilhamento vem do conteúdo, não do pedido.** A peça é identificável ("é o meu amigo", "sou eu") ou útil para guardar. Desde 26 out 2026, nada de "manda pro amigo que...": o Instagram não recomenda peça que pede envio, marcação ou comentário combinado.
- **A carta de verdade na tela.** A imagem da carta (Scryfall) ocupa o centro; o texto explica o que ela faz na mesa.
- **Legenda em linhas curtas** com os dados duros primeiro (bracket, preço, arquétipo) e o resto depois.
- **Humor de situação reconhecível.** A piada é sobre o que acontece na mesa, ligada a uma regra ou carta real. Nunca sobre pessoa real, loja, criador, aparência, gênero ou qualquer grupo.
- **A tensão do tema numa frase, numa tela só.** Ex.: "o comandante quer uma coisa, o deck entrega outra". É a tela que a pessoa lembra e manda para os amigos.
- **Um dado duro em destaque.** Custo médio de mana, porcentagem, número de decks no EDHREC: um número grande na tela, com a fonte embaixo.
- **Pergunta aberta, com as opções na tela.** "Qual entra no seu deck?" com as duas cartas escritas. Nunca "comenta X ou Y", "comenta a letra", "marca quem" ou "segue para a parte 2": o Instagram trata como isca de engajamento e deixa de recomendar a peça, e diz que pergunta aberta é bem-vinda.
- **Arte de carta, não arte gerada.** O Instagram marca imagem gerada por IA com o rótulo "AI content". A Fonte de Mana usa a arte das cartas (Scryfall), que é o visual que o Paulo quer.
- **Música que combina com o tema** quando o carrossel vai com música do Instagram (dica para o Paulo na hora de postar).

## Vídeo: o molde de 26 out 2026

A primeira análise das redes (22 out) mostrou que a capa do vídeo prende, mas a maior parte do público vai embora entre o 2º e o 6º segundo, no TikTok e no Reels. A cena 1 ficava uns 8 s parada e a fala abria com estatística. A partir dos roteiros de 26 out, todo vídeo original (TikTok e Reels das 19:00) segue `plano.json` > `video`, e o `tiktok.cjs` confere:

- **20 a 30 s** de fala (Deck e Combo até 45 s), de 3 a 7 cenas curtas.
- **A promessa no primeiro segundo**, na tela e na voz: o resultado, a resposta ou o número que o vídeo entrega ("10 de dano com 5 manas. A ordem importa."). Estatística e contexto depois.
- **Uma ideia por cena**, fala de até 110 caracteres (gancho até 90). O vídeo revela as partes uma de cada vez (título, subtítulo, cada linha, cada opção, cada carta), então nada fica parado mais de 3,5 s.
- **Sem abertura**: nada de vinheta, apresentação ou chamada do site no começo. Site na legenda e no comentário fixado.
- **Final na revelação**. A cta é opcional e curta, uma pergunta aberta ("Qual goblin não sai do seu deck?").
- **Combo**: continua com as cartas, a ordem de jogar e a sequência dos gatilhos, em cenas mais curtas.
- **Reel de teste** (dias em `plano.json` > `testes`): o mesmo vídeo com outro gancho (`ganchoB`), postado só para quem não segue. O gancho que ganhar vira referência para os próximos.

## O que o próprio Instagram recomenda (out 2026)

As melhores práticas de criação do Instagram (Ferramentas profissionais), e como cada uma entra aqui:

- **Reels para chegar a quem não segue**: as contas que mais crescem postam 10 ou mais por mês. A partir de 26 out, o vídeo original vai para o Reels todo dia.
- **Carrossel com texto de contexto na primeira tela**: a capa sempre diz o assunto e o número ou a pergunta que faz arrastar.
- **Os 3 primeiros segundos**: algo engraçado, identificável ou inesperado, e motivo para ficar até o fim. É o molde de 26 out.
- **Ser o primeiro em acontecimentos**: postar no dia, com o nome do evento na primeira linha e na hashtag do assunto.
- **Legenda ligada ao conteúdo, chamando para participar**: a pergunta de uma palavra e o comentário fixado.
- **Local e hashtags relevantes**: a hashtag do assunto entre as 3; a loja marcada como local na Rota das Lojas.
- **Som em alta**: no Reels (por baixo da voz) e no carrossel.
- **Qualidade**: luz boa, 720p ou mais e 30 quadros por segundo (os vídeos da Fonte de Mana saem em 1080x1920 a 30).

As outras abas (Engajamento, Alcance, Reels de teste, Canais, Monetização, Anúncios de parceria e Diretrizes), gravadas pelo Paulo em 23 out:

- **Isca de engajamento**: peça que pede curtida, comentário com palavra combinada, marcação ou envio para inflar o engajamento é mostrada para menos gente. Daí a regra da pergunta aberta (acima) e a frase nova no fim do carrossel do jornal ("Salva para lembrar das datas"). Desde 26 out, o `tiktok.cjs`, o `original.cjs`, o `gerar.cjs` e o `plantao.cjs` recusam esses pedidos (padrões em `plano.json` > `isca`).
- **Identificável a ponto de compartilhar**: "é literalmente eu" é o que faz a pessoa mandar. Humor de mesa e Toda mesa tem um cumprem isso sem pedir.
- **Responder em até 2 dias**: curtir e responder comentários puxa conversa e mais alcance. Aviso diário às 21:30 na pauta, desde 26 out. Comentário e DM viram ideia de tema.
- **Reels de teste**: usar com frequência, com história completa e gancho forte, e com conteúdo novo (Reel de teste de algo que a conta já postou perde alcance). Por isso o Reel de teste sai às 18:40, antes do Reels das 19:00, e o sucesso se mede contra as views de não seguidores dos Reels normais.
- **Marca d'água**: Reel com marca d'água de outro app não é recomendado. O Reels usa o arquivo do site, nunca o vídeo baixado do TikTok.
- **Copiar não**: repostar Reel ou post de outra conta tira a peça da recomendação. Tudo aqui é feito do zero, com a arte da carta creditada.
- **Até 3 minutos**: Reel mais longo não é recomendado (os da Fonte de Mana têm de 20 a 45 s).
- **Alcance varia**: o seguidor cresce no longo prazo. A revisão compara janelas de semana, nunca um dia.
- **Postar quando os seguidores estão ativos**: o horário vem dos Insights e do Metricool (teste do TikTok às 18h).
- **Parceria com criadores e lojas**: post em Collab chega ao público dos dois. Na Rota das Lojas, a loja marcada pode transformar o post em anúncio de parceria, o primeiro contrato possível; para isso, a conta precisa estar ligada a uma Página do Facebook.
- **Monetização**: três caminhos (fãs, marcas e o próprio Instagram); as ferramentas aparecem no painel profissional quando a conta fica elegível.
- **Aparecer na câmera**: o Instagram diz que rosto cria vínculo e mais interação. Desde 26 out, o Paulo aparece nos vídeos de alguns pilares (seção "Com o Paulo no vídeo", abaixo).
- **Canais de transmissão**: canal com mensagem 3 vezes por semana segura membros. Fica como proposta, se o recurso aparecer na conta.

## Com o Paulo no vídeo (desde 26 out 2026)

Pedido do Paulo em 23 out, a partir das melhores práticas do Instagram (rosto na câmera cria vínculo). Vale nos pilares de `plano.json` > `rosto`: Dicionário (toda terça), Termômetro, Debate, Toda mesa tem um e Vitrine. Os outros, inclusive o Chama o Juiz, seguem sem rosto, para a revisão comparar.

- **Híbrido**: a cena 1 é o Paulo falando o gancho para a câmera (tipo `rosto`), e há no máximo mais 2 cenas rosto onde a pessoa importa: a opinião, a reação, o acessório na mão, o fecho. Cartas, listas e números continuam em cenas geradas, com a voz dele por baixo.
- **Na tela**: o vídeo dele em tela cheia, com o kicker e o título numa caixa no alto, acima da cabeça (desde 10 dez 2026, pedido do Paulo: na altura do peito a caixa ficava na cara dele). O rosto fica livre.
- **Fala de conversa**: frases curtas, do jeito que ele diria na mesa, sem cara de leitura. Desde 29 out, cena 1 com o rosto até 60 caracteres (uns 3 a 4 s) e as outras até 80, porque no mana dork (27 out) a cena 1 com o rosto durou 7 s e foi onde quase todo mundo saiu; quem chegou à carta ficou até o fim. A tela troca para a carta ou a lista logo depois.
- **`gravar`**: o que ele faz e mostra. A carta física na mão é o melhor recurso (é dele, é real); na Vitrine, o acessório em uso, que é o que o Instagram pede em anúncio de parceria.
- **Por pilar**: no Dicionário, ele diz a frase de mesa com o termo ("segura que vou dar ramp") e pergunta se você sabe o que é, sem dar a definição (ela vem na cena seguinte, com a carta); no Termômetro e no Debate, a opinião dele no fecho; no Toda mesa tem um, ele imita o tipo de jogador no gancho; na Vitrine, o acessório na mão.
- **Gravação**: celular na vertical, câmera da frente, rosto no meio da tela, com um palmo de espaço acima da cabeça (o título entra no alto), luz de frente, Vídeo HDR desligado, um vídeo por cena com meio segundo de silêncio nas pontas. O script corta o silêncio, ajusta a cor e põe o título.
- **Sem o vídeo dele**, a cena rosto sai como cena de texto e o vídeo mudo continua postável.

## Formatos com ferramenta pronta

### Chama o Juiz (pilar `regra`)

Quiz de regra. A situação em uma frase, a pergunta, 3 respostas, 5 segundos de contagem e a resposta com o número da regra.

- **Respostas erradas plausíveis**: o que a mesa costuma achar. Só uma certa, e a letra certa varia de um episódio para o outro (não deixe sempre na A). Para achar a regra e montar as respostas erradas, comece pelo MTG Wiki (ver `tools/REGRAS.md`); depois confirme nas Regras Abrangentes vigentes e cite o número na `fonte` da cena resposta.
- **TikTok** (`roteiro.json`): 4 cenas.

      {"tipo": "gancho", "cor": "U", "chip": "Chama o Juiz #1", "kicker": (40), "titulo": a situação (64), "narracao": ...}
      {"tipo": "quiz", "cor": "U", "chip": "Valendo", "kicker": "Chama o Juiz", "titulo": a pergunta (64),
       "opcoes": ["texto A" (40), "texto B", "texto C"], "contagem": 5,
       "narracao": a pergunta lida e "qual é a certa? Cinco segundos"}
      {"tipo": "resposta", "cor": "U", "chip": "Resposta", "kicker": "Chama o Juiz", "titulo": o veredito curto (64),
       "opcoes": as mesmas do quiz, na mesma ordem, "certa": "A", "sub": o porquê (140),
       "fonte": "Regras Abrangentes, <número>", "narracao": "Letra A. ..."}
      {"tipo": "cta", ...}

  A cena quiz ganha sozinha a contagem de 5 a 1 com "A, B ou C?" depois da fala (até 25 out, "Comenta: A, B ou C?"). Na gravação, o Paulo lê a pergunta e para; o silêncio da contagem já está no vídeo.
- **Carrossel**: capa com a situação; tela com a pergunta e as três opções nos itens (`<b>A)</b> ...`), com a nota "pensa na sua antes de arrastar"; tela com a resposta e a regra; tela com a carta envolvida e o erro comum. CTA final: "você teria acertado de primeira?".
- **Threads**: a pergunta com as três opções e "qual é a certa?". Em `obs`, a resposta em uma frase para o Paulo responder no próprio post à tarde.

### Matemática da Mesa (pilar `matematica`)

Uma decisão de deck explicada com a chance real. **Todo número sai de `node tools/conteudo/chance.cjs`**; nunca escreva porcentagem de cabeça.

    node tools/conteudo/chance.cjs --copias 1,5,10 --vistas 7      chance de ter pelo menos 1 na mão inicial
    node tools/conteudo/chance.cjs --copias 3 --vistas 7,10,11     a mesma carta até o turno 3 ou 4
    node tools/conteudo/chance.cjs --terrenos 36,38 --vistas 7 --exato 3

Deck de Commander: 99 cartas no grimório (o comandante fica na zona de comando). Cartas vistas = 7 da mão + 1 por compra. Em mesa de 3 ou mais jogadores ninguém pula a compra do primeiro turno; no 1x1 quem começa pula. Diga sempre que a conta é sem mulligan.

- **Carrossel** (5 telas no meio): capa com a pergunta e o número; o problema ("é só pôr mais?"); a conta em barras; o custo da escolha (vaga no deck, mana, preço); a conclusão prática. Tela de barras:

      {"cor": "U", "titulo": (34), "barras": [{"rotulo": "Só o Sol Ring" (22), "valor": 7.1, "texto": "7,1%" (8)}, ...],
       "destaque": índice da barra da resposta, "itens": [1 ou 2 itens explicando o que as barras medem], "fonte": "Conta hipergeométrica, deck de 99"}

  `valor` e `texto` vêm da linha "Para o carrossel (barras)" que o `chance.cjs` imprime. 2 a 4 barras, sem carta e sem nota na mesma tela.
- **TikTok**: gancho com o número; cena `lista` com as situações e as porcentagens (nome = situação, valor = "31,2%"); cena texto com a conclusão; CTA.
- **Threads**: "chuta antes de abrir: qual a chance de ...?" e a resposta em `obs`.

**Como mostrar os números** (desde 3 nov 2026, a partir de *Storytelling com Dados*, de Cole Knaflic, aprovado pelo Paulo). A referência muda a mensagem e o foco, nunca a identidade: cores de mana, fontes, moldura e arte de carta seguem iguais.

- **A grande ideia primeiro.** Antes de escrever, uma frase-tese de até 15 palavras (ex.: "O número de terrenos não muda a mão média, muda o desastre."). Capa, gancho e conclusão saem dela.
- **Título de ação.** O título de cada tela é a conclusão que a pessoa deve tirar ("38 terrenos salvam 3 mãos em cada 100"), nunca o nome do gráfico ("Mão com 2 ou mais terrenos").
- **A forma pelo número de dados.** Um ou dois números: texto grande, sem gráfico (capa, gancho, cena `texto` do TikTok). Comparar duas situações: duas barras, uma cinza e a da resposta em destaque. Três ou quatro: barras, com o destaque na que responde à pergunta. Nada de número que não tem papel na história (ex.: um 33 que ninguém pediu).
- **A métrica da decisão.** Mostre o lado que o jogador sente: o risco (mão travada, mão afogada, não achar a peça) em vez do complemento abstrato ("82,9% de ter 2 ou mais"). Todo valor continua saindo do `chance.cjs`.
- **Frequência quando o número fecha redondo.** "De cada 100 mãos, 20 travam" na fala e no título; a porcentagem exata fica na barra ou na fonte.
- **Diferença pequena também é história.** Se a conclusão é "quase igual", as barras iguais mostram isso de propósito e o título diz. Se a conclusão é "muda", a tela mostra a métrica onde a mudança aparece.
- **Destaque na resposta.** A barra em `destaque` é a que a tela defende no título, não a do meio por padrão.
- **Arco do carrossel:** capa (pergunta e número), o problema, o dado que vira a história, o custo, a conclusão como ação. Uma ideia por tela.

### Treta das Cores (pilar `treta`)

Padrão desde 23/11/2026 (pedido do Paulo em 22/11): o Paulo abre o tema com o rosto, dois personagens animados, cada um de uma cor, discutem uma jogada na mesa vista de cima, e o Paulo volta no fim com o veredito e a regra de verdade.

- Os personagens são as cores, com o jeito de cada uma no color pie: azul anula tudo e pensa três turnos à frente; verde quer bicho grande e atacar; preto paga qualquer preço; branco tem regra e taxa para tudo; vermelho resolve na pancada e agora.
- **TikTok**: cena 1 `rosto`, o Paulo apresenta a treta em forma de pergunta olhando para a câmera (até 60 caracteres). Depois, uma cena `texto` por fala com `"personagem"` e `"mesa"` (cor da cena = cor de quem fala, `chip` com o nome da cor, até 80 caracteres, no máximo 3 falas), com `"mesa"` no roteiro (o comandante de cada lado). Jogadas animadas: `equipar` (a carta vai para baixo do comandante e aparece o escudo com o `rotulo`) e `wipe` (a carta voa para o centro, o `dano` aparece em cada criatura e elas morrem; o equipamento fica solto na mesa). Jogada que ainda não tem animação: os personagens falam na mesa sem `jogada`, a carta entra numa cena `carta`, e a mensagem final avisa o Paulo. Se couber, uma cena `carta` com a carta-chave, o que ela faz e o preço. Última cena `rosto`: o Paulo dá o veredito (kicker com o número da regra, até 80 caracteres). Depois do `tiktok.cjs` sem erros, rode `node tools/pauta/personagens.cjs . AMANHA` para o vídeo mudo com os personagens. O Paulo grava as vozes mudando o tom; avise isso nos passos da gravação.
- **Duplas**: varie a dupla de cores a cada Treta, só com personagens desenhados (Preto, Branco e Vermelho; Azul e Verde ainda não existem, o Paulo pede numa conversa). #1 foi Preto e Branco; #2, Branco e Vermelho.
- **Carrossel**: o diálogo nos itens, cada item com a cor de quem fala (a bolinha de mana vira o rosto do personagem); tela final com a regra.
- **Threads**: a melhor fala e "você já ouviu isso na mesa?".

### Top 5 Lado B (pilar `ladob`)

Cinco cartas de uma cor que quase ninguém joga no Commander e que funcionam. Mesmo molde do Top 5 (uma carta por tela). A prova de que é lado B é o número baixo de decks no EDHREC; a prova de que funciona é o que ela faz na mesa e com qual comandante brilha. Prefira impressão de moldura antiga quando existir. Chip "Top 5 Lado B".

### Qual entra? (pilar `qualentra`)

Duas cartas, uma vaga. Mesmo papel e custo parecido. Os números lado a lado (decks no EDHREC, preço), quando cada uma ganha e a enquete decide. A Fonte de Mana não escolhe pelo público.

- **TikTok**: gancho com as duas cartas; `lista` com 2 a 3 linhas de comparação (ex.: "Swords, decks" e o número); texto com quando cada uma ganha; CTA "vota nos comentários".
- **Carrossel**: capa com o duelo, uma tela por carta com a imagem, tela de comparação, CTA. **Enquete** dos Stories com o nome das duas.

### Toda mesa tem um (pilar `todamesa`)

Humor de observação sobre tipos de jogador de Commander. Cada peça: as frases que esse tipo sempre diz, a carta que ele adora (real, do Scryfall) e uma dica de etiqueta no fim, para a piada virar conselho.

- **TikTok**: gancho "toda mesa de Commander tem um..."; 2 cenas texto com as frases; cena com a carta e a dica; cta opcional "quem é esse na sua mesa?", sem pedir marcação.
- **Carrossel**: um tipo só em passos, ou quatro tipos com uma carta cada.
- **Threads**: "qual desses mais aparece na sua mesa?" com opções.

## Formatos novos de 22 nov 2026 (inovar sem perder a identidade)

Pedido do Paulo em 22/11: variar os tipos de peça (vídeo, animação, mistura de gravação real com imagem de carta), com equilíbrio. **Regra de equilíbrio:** no máximo dois formatos novos por semana, sempre dentro de um pilar que já existe; o resto da semana segue o molde. Toda peça nova mantém a marca no alto, as fontes e as cores do kit, só imagem e arte de carta real (Scryfall, nunca imagem gerada) e a fonte de todo número que aparece na tela.

### Carta cheia (carrossel)

A carta grande no alto da tela (790 px de altura) e, embaixo, a placa com o título e até 2 linhas curtas (até 80 caracteres): o dado (decks no EDHREC, preço) e o porquê. No `original.json`, a tela leva `"cheia": true` e `"carta"`. Padrão do Top 5 e do Top 5 Lado B desde 22/11: a carta é o que a pessoa salva e manda. Ferramenta: `tools/extras/carrossel.cjs`.

### Chuva de cartas (vídeo)

Fundo de uma cena clipe: cartas reais entram uma depois da outra, cada vez mais rápido, até encher a tela, com a voz do Paulo e o título por cima. Serve de fecho para tema amplo (as coleções de Universes Beyond, as cartas de uma mecânica). Ferramenta: `python3 tools/pauta/colagem.py cartas.json saida.mp4 [segundos]` (lista de 8 a 24 cartas `{"nome", "set"}`); a cena vira `"tipo": "clipe"` com `"video"` apontando para o mp4. Estreia: cena final de 22/11/2026.

### Cartas ao lado do rosto (vídeo)

Na cena rosto, o Paulo aponta para um lado e a carta aparece ali. Estreia: cena 1 de 22/11/2026 (Avengers Assemble e Federation Fleet). Na gravação: rosto no centro, com espaço dos dois lados, e o gesto na hora da palavra. Depois da narração, cada carta entra por cima do vídeo narrado no instante em que ele aponta (PNG 1080x1920 transparente com a carta e o nome embaixo, `ffmpeg` overlay com fade de 0,15 s, até a troca de cena). Ainda é feito à mão: anote lado, carta e tempos no `roteiro.json`, campo `"apontar"` da cena.

### Mesa real (vídeo)

As mãos do Paulo na mesa, filmadas de cima, com a carta física e os marcadores (dados) de verdade, intercaladas com as cenas geradas da carta. Entra como cena clipe. Pedido de gravação: celular de cima e deitado (vídeo na horizontal, para enquadrar todas as cartas no playmat), sem rosto. Desde 3/12/2026 (pedido do Paulo), o vídeo horizontal entra inteiro no meio da tela vertical, com fundo desfocado em cima e embaixo (comando em `tools/pauta/LEIA.md`, Juntar a narração). No vídeo mudo, a cena da mesa usa uma chuva de cartas (`colagem.py`) em `pauta/AMANHA/tiktok/mesa.mp4` até o vídeo dele chegar. Combina com Top 5 de mecânica (o marcador dobrando na mesa), Combo e Do zero à mesa. Só com cartas que o Paulo tem: pergunte antes de pôr no roteiro.

### Série por mecânica: Lado B e Lado A (Top 5)

Uma mecânica em duas peças. **Lado B**: as 5 subestimadas, com poucos decks do tema no EDHREC (número e percentual na tela), preço baixo e um motivo claro para entrar. **Lado A**: as 5 mais jogadas do tema no EDHREC. A segunda peça lembra a primeira ("lembra das subestimadas?"). Começa com marcadores +1/+1 (filas do `plano.json`); depois fichas, sacrifício, landfall e proliferar, com aprovação do Paulo. "Subestimada" e "mais jogada" sempre com o número do EDHREC, nunca opinião solta, e o texto da carta conferido no Scryfall. Cartas de carrossel de referência não entram (regra de ouro).

## Picsart no acabamento (pedido do Paulo em 6/12/2026)

"Com o intuito de melhorar a qualidade artística (frames, imagens, edições, composição) dos conteúdos conectei o Picsart. Ele sempre deve ser usado para elaboração dos conteúdos." A identidade continua a mesma: cores, selo e tom da Fonte de Mana.
- **Fundo por cena (pedido do Paulo em 9 dez 2026):** cada cena de texto do vídeo tem o fundo do fato que ela narra (a arte da carta ou da coleção citada, a foto da carta com erro, o print do anúncio oficial), com crédito. Passo a passo em `tools/pauta/LEIA.md`, passo 5.
- **Vídeo (Reels e TikTok):** a montagem final é uma cena da Picsart. As partes narradas pelo `tiktok.cjs` entram como clipes; títulos, selos, transições e legendas animadas vêm do catálogo da Picsart (`picsart_scene_capabilities`, `picsart_scene_templates`; categorias title_card, editorial, motion_graphics, typography). Antes de entregar: `picsart_scene_validate` e `picsart_scene_contact_sheet`.
- **Carrossel:** a capa e as telas de destaque (como os selos do Termômetro) são compostas numa cena da Picsart com a arte da carta; as outras telas continuam no `carrossel.cjs`, para manter a identidade.
- **Custo:** montar, validar, ver quadros e exportar (`picsart_scene_export`) são grátis. Geração por IA gasta crédito: só com o ok do Paulo, e nunca para imagem com produto da Wizards (Fan Content).
- **Mídia:** a cena só aceita URL pública: arquivos já publicados em fontedemana.com.br/pauta/... e imagens do Scryfall (cards.scryfall.io).
- **Como foi feito no Termômetro de 10/12 (molde, `tools/pauta/picsart/acabamento-exemplo.py`):** o `tiktok-narrado.mp4` sobe pelo `picsart_upload_local_files`; `picsart_media_transcribe` em `pt`, sem `text`, e só a grafia corrigida ("The Edge" virou "de Edge"); legendas em blocos de 2 a 4 palavras, na Crimson Pro da marca (a Picsart só carrega fonte `.ttf` ou `.otf`: converta o `.woff2` de `tools/kit/fonts` com o fontTools e suba o `.ttf`), tamanho 76, contorno escuro com `order: fill-over-stroke` (com `stroke-over-fill` a letra some), palavra falada em dourado #D6B860, a uns 540 px abaixo do centro; selos FATO e FAKE como carimbo animado em cima da arte das cenas de texto. Valide, veja quadros com `picsart_scene_contact_sheet` e exporte.
- **Transições e fundos (pedido do Paulo em 10/12/2026, vale para todo vídeo):** a montagem na Picsart leva uma transição em cada troca de cena, escolhida pelo assunto (`zoom_through` saindo do gancho, `glitch_cut` em FAKE e RUMOR, `light_leak_burst` no anúncio oficial, `blur_dissolve` antes do fecho), selo animado em cada cena de texto (FATO, FAKE, RUMOR, PALPITE) e o fundo de cada cena casando com o fato narrado. Nas cenas com o Paulo, quando o assunto pede (a data de lançamento, o produto, a coleção), o fundo atrás dele vira a imagem oficial do tema, com a pessoa recortada localmente; nunca logo ou marca da Wizards. Moldes: `tools/pauta/picsart/acabamento-transicoes-exemplo.py` (trilha com um clipe por cena e a voz à parte, para a transição não tirar a voz do lugar) e `tools/pauta/picsart/fundo-atras-do-rosto.py` (recorte).
- **Arquivo final:** desde 9/12/2026 o download de gcdn.picsart.com funciona: baixe o MP4 exportado, recomprima (`-c:v libx264 -preset veryfast -crf 20 -c:a copy -movflags +faststart`) e grave como `pauta/AAAA-MM-DD/tiktok/tiktok-narrado.mp4`. Guarde também o vídeo e a cena no Picsart Drive, numa pasta com a data. Se o proxy voltar a bloquear, o vídeo fica só no Drive e o aviso da pauta diz o caminho. Imagem em alta para o repositório: `picsart_scene_contact_sheet` de uma cena com crop, até 1000 px por bloco, emendados localmente.
- **Transcrição:** a da Picsart erra os tempos em vídeo longo; transcreva em blocos de 20 s.
- **Fonte de texto:** se uma fonte da marca não carregar na Picsart, avise; não troque por outra.
- **Sem as ferramentas da Picsart na sessão** (tarefa agendada, por exemplo): monte como sempre e escreva "acabamento Picsart pendente" no aviso e na mensagem final. A conversa que juntar a narração faz o acabamento.

## Formatos dos pilares que já existiam

- **Top 5**: uma carta por tela com imagem, decks no EDHREC e preço; número no título da capa; CTA com motivo para salvar.
- **Deck em 40 segundos**: sempre o bracket esperado, o preço aproximado e o plano em três passos.
- **Debate**: os dois lados com o mesmo espaço; a enquete mostra as duas opções frente a frente. Fecho com o Paulo (pedido dele em 12/12/2026, estreia no "nave ou dragão" de 13/12): o fundo atrás dele mostra uma carta de cada lado do debate, inteiras, no alto, ao lado da cabeça e acima dos ombros, logo abaixo da caixa do título (nunca escondidas atrás dele). Ferramenta: `tools/pauta/picsart/fundo-cartas-lados.py` (cartas em `image_uris.large` do Scryfall), rodada no vídeo da cena antes do `--narrar`; se o texto da carta na mão dele sair ao contrário, use `--espelhar`; se o vão ao lado da cabeça for estreito, diminua `--largura` e ajuste `--esq`/`--dir`. Abra os quadros antes de seguir. Peça no aviso de gravação que ele grave o fecho com espaço livre dos dois lados da cabeça.

## Datas comemorativas

O `plano.json` tem uma lista `datas` com janelas de dias (Halloween e Dia do Saci, Finados, Sexta-feira 13, Black Friday, Natal, Réveillon, Carnaval, Dia do Gato, Páscoa, Dia das Mães, Dia dos Namorados, Festa Junina, Aniversário do Magic, Dia dos Pais, Dia do Folclore e Dia das Crianças). O `contexto.cjs` mostra a data ativa com o tema, o ângulo para o pilar do dia, buscas prontas no Scryfall e cartas já conferidas.

- **Na janela**: o pilar do dia continua com o seu molde e pega o tema quando couber (um Top 5 de vampiros no Halloween, um Qual entra? de presentes no Natal). Pelo menos uma peça da janela usa o tema.
- **No dia**: TikTok, carrossel e Threads são do tema. Algumas datas trocam o pilar do calendário (`pilarNoDia`): Halloween vira Chama o Juiz de terror, Natal vira Top 5 de Natal, Black Friday vira Bolsa de Mana, Carnaval vira Lore de Rakdos, Páscoa vira Top 5 de coelhos e ovos, Aniversário do Magic vira História de uma carta da Alpha.
- **Sempre**: as cartas citadas existem (confira no Scryfall), o tema não libera repetir carta ou assunto, e datas de luto ou religiosas (Finados, Páscoa) têm tom respeitoso.
- **Datas que mudam de dia** (Carnaval, Páscoa, Black Friday, Mães, Pais, Sexta-feira 13) estão com o ano no `plano.json` e precisam ser renovadas a cada ano.

## No jornal

- **Topdeck do Dia**: além de variar cor, tipo e raridade, alterne o perfil da carta na semana: staple conhecida, carta nova, carta antiga com história e um Lado B (pouco jogada no EDHREC, mas forte no papel dela). Em data comemorativa, prefira uma carta do tema.
- **Produtos licenciados** (joias, roupas, acessórios oficiais de Magic) entram como notícia quando têm data e fonte primária, na cor W ou G conforme o assunto.

## Ideias que esperam ferramenta ou o Paulo

- **Nota da Mesa**: review de precon ou de deck com uma nota própria da Fonte de Mana, de critérios públicos (terrenos, rampa, compra, remoções, board wipes, custo médio de mana e quantas cartas conversam com o comandante) e faixas com nome. Telas: o plano em uma linha e as cores, as melhores cartas, onde é forte, a frase de tensão, onde perde pontos com o custo médio em destaque, a pergunta de uma palavra e a nota. Combina com dia forte de revelação de precon e com os decks do Paulo. Falta um script que classifique as cartas da lista (tags do Scryfall como otag:ramp, otag:draw, otag:removal e otag:board-wipe) e a regra da nota publicada no site.

- **Decks da casa**: os decks reais do Paulo (ex.: Edgar Markov) em carrossel de grade 3x3 com as 99, bracket, preço e o relatório das partidas. Falta o layout de grade no `carrossel.cjs` e a lista do deck em `extras/decks/`.
- **E se fosse carta?**: cartas fan-made com moldura própria da Fonte de Mana (nunca imitando a moldura oficial), em temas de domínio público como o folclore brasileiro (Saci, Curupira, Iara, Boitatá), com a mecânica contando a história. Falta um gerador de carta e arte com crédito; sempre com o aviso de carta não oficial.
- **Do fichário**: foto da carta física na mão do Paulo, sem rosto, com o título por cima. Depende de fotos dele.
- **Marcador animado**: a carta real com o marcador +1/+1 (ou o dado) entrando e o número subindo (1, 2, 4), para mostrar a mecânica dobrando sem precisar explicar. Falta a animação (no `tiktok.cjs` ou no `colagem.py`).
- **Mata-mata da semana**: oito cartas de um papel (ex.: mana rocks), uma enquete por dia nos Stories, final no domingo. Falta a sequência de enquetes na pauta da manhã.

## Registro de referências

Uma linha por referência. A análise completa de cada lote fica no projeto MGT strategy (doc `claude/referencias-de-criadores.md`). Números vistos na gravação, na hora em que foi feita.

| Lote | Criador | Formato | Engajamento visto | Virou |
| --- | --- | --- | --- | --- |
| 15 out | edhplay (Reels) | Quiz de regra com cartas animadas, 3 opções, contagem e a regra | sem número visível | Chama o Juiz |
| 15 out | moxemporium (carrossel, 9 telas) | "Magic com matemática": tensão tela a tela, gráfico de chance, CTA para mandar ao parceiro de formato | recém-postado | Matemática da Mesa |
| 15 out | rafaelfanganiello (Reels) | Esquete de uma pessoa em dois papéis, uma cor contra a outra, a piada ensina uma regra | sem número visível | Treta das Cores |
| 15 out | rafaelfanganiello (Stories) | Enquete "vota em quem?" com duas cartas do mesmo artista lado a lado | 67% x 33% | Qual entra?, Debate |
| 15 out | realmboxstore (carrossel) | "5 cartas pretas que você nunca ouviu falar", carta física na mão, série por cor | 1.641 curtidas, 69 comentários, 537 envios | Top 5 Lado B, Do fichário |
| 15 out | commanderlvl17 (carrossel) | Deck completo em grade 3x3, legenda com arquétipo, bracket, preço e plano | 2.225 curtidas, 31 comentários, 378 envios | Deck em 40 segundos, Decks da casa |
| 15 out | dracommander (carrossel) | "E se... fosse Magic": 5 cartas fan-made com a mecânica contando a história | 66 curtidas, 6 comentários | E se fosse carta? |
| 15 out | joeyimitatesart (Reels) | Humor de mesa de Commander ("baseado em fatos reais") | 23,2 mil curtidas, 355 comentários, 7.320 envios | Toda mesa tem um |
| 15 out | rocklovejewelry e Magic (carrossel) | Coleção de joias Mox, cada peça ao lado da carta original, lançamento com data | 2.172 curtidas, 1.122 envios | Produtos licenciados no jornal |
| 15 out | Stories de mtgbrasilofc, moxvault.tcg, magicfinderapp, the_dianatavares | Repost de seguidor, visita à loja, "qual loja vocês indicam?", "Tinder MTG" das cores | sem número visível | Ideias de Stories para a Rota das Lojas |
| 16 out | manafloodedbr (carrossel, 8 telas) | Review de precon com nota própria e faixa: plano, melhores cartas, pontos fortes e fracos, custo médio de mana, frase de tensão, "comente X ou Y"; arte gerada por IA (com rótulo) e música no carrossel | recém-postado | Nota da Mesa (ideia), comentário de uma palavra, dado duro, frase de tensão |
| 22 nov | cassiusmarsh (carrossel, 10 telas) | "The most underrated +1/+1 counter cards in Commander": capa com o título por cima da primeira carta, depois uma carta inteira por tela, sem texto; a explicação fica na legenda | 634 curtidas, 4 comentários, 224 envios (post de 12 nov) | Carta cheia, série por mecânica (Lado B e Lado A) |

## Experimento de formato (28/12/2026 a 26/1/2027, avaliação em 27/1/2027)
Aprovado pelo Paulo em 20/12/2026, a partir do artigo do Instagram Creators sobre a Kitty Lever ("construa um mundo, não um post"; grave na velocidade da ideia; Stories como semente) e da tela de Trial Reels do Instagram. As regras do dia aparecem no `contexto.cjs` como **EXPERIMENTO DE FORMATO** (fonte: `plano.json` > `experimento`):
- **Trial Reels** às terças e sábados: o Paulo grava e posta no mesmo dia, sem roteiro fechado; só não seguidores veem; compara-se Trial com Trial; o vencedor pode ir ao perfil e virar candidato a anúncio. Nunca com conteúdo já publicado.
- **Roteiro em tópicos** na Treta, no Debate, no Termômetro e no Toda mesa tem um: tópicos na fala do aviso de gravação, a primeira gravação boa vale. Fatos, preços e regras seguem conferidos.
- **Toda mesa tem um com elenco fixo** (O Combeiro, O Leitor, O Político, O Arqueólogo), um episódio por domingo na janela, com o lore registrado em `experimento.todamesaLore`.
- **Série do deck da Grist**: um capítulo por quarta (30/12, 6/1, 13/1, 20/1) contando a construção do deck que o Paulo já montou (plano, cartas-chave, compras, deck pronto), sem enquete (ajuste do Paulo em 20/12).
- **Semente da semana**: caixinha de pergunta nos Stories de domingo; uma resposta vira tema de um pilar da semana seguinte.
Ao fim, cada mudança fica ou volta ao formato anterior pela decisão do Paulo na avaliação (critérios em `experimento.mede` e `experimento.reverte`; números só no projeto privado).

- **Aquecimento de Nauctis** (pedido do Paulo em 20/12/2026): Lore em 5/1, Top 5 das Lotus em 7/1, os 4 precons em 16/1, Debate do God Pack em 25/1 e as cartas para Commander em 30/1, além das peças que já estavam no plano (19/1, 26/1, 29/1 e 31/1). O tema esquenta até a estreia de 5/2; as prévias entram como plantão.
