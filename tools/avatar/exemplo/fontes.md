# Fontes do exemplo (Chama o Juiz com o Cururu)

Checagem em 01/12/2026.

## A regra
Regras Abrangentes do Magic, **em vigor desde 6 de novembro de 2026** (cabeçalho do texto: "These rules are effective as of November 6, 2026").
- **101.4**: quando vários jogadores fazem escolhas ao mesmo tempo, primeiro o jogador ativo (de quem é o turno), depois os outros na ordem dos turnos. É a ordem APNAP.
- **603.3b**: se várias habilidades dispararam desde a última vez que alguém recebeu prioridade, cada jogador, em ordem APNAP, põe as suas na pilha, na ordem que quiser (processo em duas etapas nesta versão; a segunda etapa trata de habilidade que dispara por outra habilidade disparando, o que não é o caso aqui).
- **405.2 e 405.5**: cada objeto entra no topo da pilha, e o do topo (o último a entrar) resolve primeiro.
- **117.5 e 704.3**: antes de qualquer jogador receber prioridade, o jogo confere as ações baseadas em estado, então ela é conferida depois de cada habilidade resolver.
- **704.5a**: jogador com 0 ou menos de vida perde o jogo.
- **603.10a e 603.6c**: habilidade de "quando morre" olha para trás no tempo, então o Blood Artist dispara pela própria morte e pela morte do Susurian Voidborn no mesmo board wipe.

**Conclusão:** o jogador ativo põe os dois gatilhos do Blood Artist na pilha primeiro; a oponente põe o gatilho do Susurian Voidborn por cima. O dela resolve primeiro, você vai a 0, perde antes de os seus gatilhos resolverem. Resposta: letra C, ela ganha.

**Como foi lido:** o site da Wizards estava bloqueado na rede desta sessão. O texto completo foi lido do espelho público do arquivo oficial no GitHub (repositório `taw/magic-search-engine`, arquivo `data/MagicCompRules.txt`, que é a cópia do .txt da Wizards usada pelo buscador mtg.wtf). **Antes de publicar, confira os números no site oficial**: https://magic.wizards.com/en/rules

## As cartas
- **Blood Artist** (Avacyn Restored, Johannes Voss): "Whenever Blood Artist or another creature dies, target player loses 1 life and you gain 1 life." Imagem oficial do Scryfall, baixada pela rotina em 22/10/2026 (`pauta/2026-10-22`, recuperada do histórico do git).
- **Susurian Voidborn** (Edge of Eternities, Jehan Choo): "Whenever this creature or another creature or artifact you control dies, target opponent loses 1 life and you gain 1 life." Imagem oficial do Scryfall, baixada pela rotina em 13/11/2026 (`pauta/2026-11-14`, recuperada do histórico do git). A arte de fundo é o recorte da arte desta carta.
- Os textos acima foram lidos nas próprias imagens oficiais. **Rulings do Scryfall não conferidos** (rede bloqueada).

## O que não foi verificado
- Rulings oficiais das duas cartas no Scryfall ou no Gatherer.
- O texto das regras direto no site da Wizards (só no espelho do GitHub).
