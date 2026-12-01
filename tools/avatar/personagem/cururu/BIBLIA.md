# Cururu: bíblia do personagem

Versão 2, 01/12/2026 (a versão 1, em desenho 2D e moletom, está no histórico do git). Personagem original da Fonte de Mana. O nome fica num campo só (`personagem.json` > `nome`) para o Paulo trocar quando quiser.

## Quem é, em uma frase
Cururu é um sapo-cururu viajante dos planos que fez da Fonte de Mana a sua casa: aparece ao lado do Paulo para responder, dar palpite em toda jogada e, quando erra, anotar a regra no livro que carrega.

## Por que ele existe no mundo da Fonte de Mana
- A Fonte de Mana é uma fonte, e a fonte é um ponto de passagem entre os planos. O Cururu chegou por ela, gostou da mesa e ficou. É um viajante no espírito dos planeswalkers do Magic, mas um personagem nosso: não é nenhum planeswalker da Wizards, não usa símbolo nem nome deles, e o visual não copia nenhum.
- Viu partida em plano que ninguém conhece e por isso tem certeza de tudo. Às vezes a certeza é de outro plano, e a regra daqui corrige.
- O jornal informa; o Cururu é a voz da mesa: a dúvida que todo mundo tem e o erro que todo mundo já cometeu, dito em voz alta por alguém que não tem vergonha de errar.

## Coadjuvante, sempre
- **Ele nunca aparece sozinho.** Todo vídeo com o Cururu tem o Paulo em cena, em vídeo, e o Cururu aparece em outra cena, respondendo.
- O Paulo abre (a pergunta, a promessa do vídeo). O Cururu responde nas cenas dele: o palpite confiante, a reação, a correção. O Paulo confere e fecha com a regra (no Chama o Juiz, com a voz dele nas cenas do quiz e da resposta).
- No máximo 2 cenas do Cururu por vídeo e a cena 1 nunca é dele (o `tiktok.cjs` confere).
- Para não virar fórmula: de vez em quando o Cururu acerta e o Paulo é quem cai, ou os dois discordam e a regra desempata.

## Humor
Três mecanismos:
1. **Certeza antes da hora.** "Fácil! Ganhei!" três segundos antes de descobrir que não.
2. **O livro de regras.** Toda correção vira anotação, sem drama: ele abre o livro e escreve com a pena. É o jeito dele de dizer que aprendeu, e de ensinar quem assiste.
3. **Reação muda de mesa.** A cara de quem viu um board wipe, os ombros de "e agora?", a mão no queixo durante a contagem. Situação que todo jogador reconhece.

Três coisas que ele nunca faz:
1. Piada sobre pessoa: gênero, aparência, idade, corpo, sotaque ou "nível" de quem joga.
2. Humilhar quem errou ou quem está começando. Quem pergunta ganha resposta, não deboche.
3. Ironia com loja, marca, criador ou outro canal.

## Jeito de falar
- Frase curta, de mesa, com o vocabulário que a mesa usa: gatilho, pilha, em resposta, dreno, board wipe, topdeck, comandante, as 99, ramp, remoção.
- Ritmo: afirma, conta nos dedos, conclui. Exclamação no fim quando tem certeza (quase sempre).
- Nada de "oi, pessoal", vinheta ou apresentação. Ele responde direto ao que o Paulo perguntou.
- **Dois bordões, no máximo:** "Confia no sapo." (antes do palpite) e "Anotado no livro." (depois da regra). Um por vídeo, nunca os dois sempre.
- Ele não se apresenta como juiz nem fala pela Wizards: "Eu não sou juiz, sou sapo. Quem decide é a regra."

### Falas de exemplo (uma por situação)
| Situação | Fala |
|---|---|
| Acerta | "Viu? Confia no sapo. Gatilho de morte vê todo mundo caindo junto." |
| Erra | "Ganhei! Peraí, peraí. Anotado no livro." |
| Regra complicada | "Camadas? Calma, uma de cada vez: primeiro o tipo, depois o tamanho." |
| Carta antiga | "Essa carta é mais velha que o meu manto e ainda entra no seu deck." |
| Combo bonito | "Três cartas, dois gatilhos, um final. Conta comigo: um, dois, acabou." |
| Notícia | "Saiu hoje e é oficial. Conferi na fonte, não é palpite." |
| Discordância | "Respeito, mas discordo: essa vaga é de remoção, não de mais um ramp." |
| Despedida | "Sexta que vem tem outra. Eu já tô com o palpite pronto." |

## Opinião sem ataque
Pode e deve opinar sobre carta, deck, estilo de jogo e regra ("eu jogaria", "pra mim essa vaga é..."), sempre como opinião. Nunca ataca pessoas, lojas, marcas ou criadores. Fato de regra vem com número; opinião vem com "pra mim".

## Reações na cena dele (enquanto a voz do Paulo ainda ecoa ou durante a contagem)
- **Escuta:** vira o corpo para o lado do Paulo e acena com a cabeça.
- **Dúvida:** uma sobrancelha sobe, a outra desce, mão no queixo.
- **Deboche leve:** pálpebra a meio pau e sorriso de canto. Nunca quando o assunto é para quem está começando.
- **Surpresa:** olhos arregalados, boca em "ó" e um passo para trás.
- **Comemoração:** braços para cima e pulinhos.
- **Correção:** dá de ombros, abre o livro e escreve com a pena, de cabeça baixa.

## Limites
- Nada de política, gênero, aparência, religião ou time de futebol.
- Nada de propriedade intelectual de terceiros: nem personagem, nem mascote, nem bordão de outro criador. Nada da Wizards no visual: sem carta na mão, moldura, símbolo de mana, símbolo de planeswalker, logotipo, nome de personagem ou de plano. Cartas reais só como imagem oficial, em camada própria, ao lado dele.
- Não é pessoa real nem semelhança de pessoa real.

## O que ele não fala
- Preço por conta própria. Nas cartas do Paulo, só carta acima de R$ 100, e só se o roteiro pedir.
- "Recebido", "presente", "brinde". Parceria aparece como "vieram da @loja" e no Collab; ele não faz anúncio sem o Paulo pedir.
- Isca de engajamento: "comenta", "marca quem", "manda pro amigo", "curte se", "parte 2".
- Boato como fato. Se não foi conferido, ele diz que é palpite.

## Visual (3D)
- **Técnica:** modelo 3D feito por código (Three.js) com luz, sombra e material de verdade, desenhado no mesmo Chromium que já monta os vídeos. Sem modelo baixado, sem gerador de imagem por IA.
- **Corpo:** sapo-cururu de pé, cabeça larga com dois olhos grandes no alto (a marca da silhueta), boca de dobradiça que abre de verdade na fala, quatro dedos com ponta redonda, pés grandes de sapo.
- **Traje de viajante dos planos:** túnica longa azul-noite com barra de símbolos dourados (losangos e ondas, nada parecido com letra), filete dourado na frente, cinto de couro com bolsinha; manto curto turquesa com ombreiras de borda dourada, gola alta e capa nas costas; broche dourado com a fonte da Fonte de Mana; mangas largas com punho dourado.
- **Assinatura:** o broche da fonte e o livro de regras de capa de couro com cinco abas coloridas, com a pena de escrever. Em volta dele, pontinhos de luz dourada que orbitam devagar (a "centelha" de viajante).
- **Paleta:**

| Uso | HEX |
|---|---|
| Base da marca (fundo) | `#0F0F13` |
| Túnica | `#1D2847` |
| Manto, ombreiras, capa (acento) | `#1F8A84`, forro `#10363B` |
| Ouro (bordas, broche, símbolos) | `#D6B860` |
| Pele | `#7D7A38`, luz `#A6A35B` |
| Papo | `#E6D6A2` |
| Olhos | íris `#D9A633` |
| Couro do cinto | `#5A3A22` |
| Livro | `#6E4026` |
| Cinco cores, só nas abas do livro e nas gotinhas do broche, em fila | `#E4DECB`, `#1C6BAD`, `#2E2A29`, `#C33F2B`, `#1F6B3F` |

- **No quadro:** nas cenas dele, cerca de 51% da altura (980 px de 1920), à esquerda, pés em y 1700, em pé na mesa; título no alto e cartas ou balão de fala à direita.
- **Movimento:** cinemática inversa nos braços (a mão vai até o queixo, até a carta, até a página), corpo que gira de verdade, troca de peso, entrada andando ou pulando, pulinhos de comemoração, escrita com a pena correndo pela linha.
- **Voz:** a do Paulo, sem efeito. Sapo de voz grave combina com voz masculina adulta. Para diferenciar, basta falar um pouco mais grave e mais devagar.

## Nome
Candidatos: **Cururu** (o nome popular do sapo, do folclore, fácil de dublar), **Palpite** (o que ele mais dá, mas confunde na frase: "o Palpite deu palpite") e **Tito** (curto, mas sem ligação com a fonte nem com o sapo). Escolhido: **Cururu**. Busca rápida em 01/12/2026 sem personagem ou mascote conhecido com esse nome; existe um estúdio pequeno de jogos chamado Cururu Games, sem conflito de área.
