# Estratégia de conteúdo da Fonte de Mana

Versão 5.8, 6 nov 2026. Revisada toda segunda pela revisão semanal (`tools/conteudo/REVISAO.md`), com os dados do Metricool. As rotinas leem a parte operacional em `tools/conteudo/plano.json`; este arquivo explica o porquê. Os moldes de cada formato, e as referências de criadores que inspiraram cada um, estão em `tools/conteudo/FORMATOS.md`.

**A partir de 22 out, números de desempenho, gastos com anúncio e relatórios ficam só no documento privado da estratégia**, porque este repositório é público. Aqui ficam as decisões e o porquê, em palavras.

## Ajustes de 22 out 2026 (v5, valem para as peças a partir de 26 out)

A primeira análise com o Metricool (10 a 21 out) mostrou: seguidor orgânico chegando devagar e quase todo o crescimento vindo de posts impulsionados; o vídeo prende na capa, mas perde a maior parte do público entre o 2º e o 6º segundo; o conteúdo original é mais compartilhado que o do jornal (o quiz Chama o Juiz foi o mais repassado); o Reels do jornal com música alcança quem não segue, mas não gera conversa nem compartilhamento; no Threads, só o primeiro post de cada fio é lido; impulso com objetivo de visualizações no TikTok trouxe muita view e quase nenhum seguidor. Por isso:

1. **Molde novo do vídeo original** (`plano.json` > `video`, conferido pelo `tiktok.cjs`): 20 a 30 s, a promessa no primeiro segundo, cenas curtas com as partes entrando uma de cada vez, sem abertura, final na revelação.
2. **Reels das 19:00 = o vídeo original do dia**, o mesmo arquivo do TikTok. O vídeo do jornal com música saiu da grade.
3. **Anúncio só na peça campeã da semana**, com 72 h ou mais no ar e o gancho na meta; objetivo seguidores no TikTok e visitas ao perfil no Instagram, nunca visualizações; toda campanha registrada no documento privado (`plano.json` > `anuncio`).
4. **Threads das 15:00 num post só**, com a notícia inteira, e o tópico MTG em todo post. Responder conversas de Magic de outras contas fica à mão.
5. **Legendas**: palavra de busca e pergunta na primeira linha, até 3 hashtags (1 do assunto e 2 gerais), comentário fixado com a pergunta.
6. **Um teste por variável por semana** (`plano.json` > `testes`): TikTok às 18h de 2 a 8 nov, Reel de teste com gancho B em 4 e 10 nov, legendas sem hashtag em dias alternados de 9 a 15 nov.
7. **Revisão toda segunda** com regras fixas de cor e de decisão (`tools/conteudo/REVISAO.md`); metas até 16 nov em `plano.json` > `metas`.

## Diagnóstico (Instagram, 13 set a 13 out, conta com 4 dias de vida)

- 251 visualizações, 62 contas alcançadas, 9 seguidores, 24 curtidas, 1 comentário, 0 salvamentos, 0 compartilhamentos, 0 seguidores vindos de post.
- 71,7% das visualizações vieram de quem já segue. Posts (111) e Stories (67) quase só para seguidores. **Reels (73) foi o único formato que chegou a quem não segue**: o Reels do Corn Maze alcançou 43 contas, mais de 4 vezes o melhor carrossel.
- O único comentário veio de uma polêmica (Marvel no Commander).
- O mesmo assunto voltou em vários dias seguidos (Corn Maze em 3 posts, banimentos em 4 peças) porque não havia fato novo. Notícia repetida não é salva nem compartilhada.
- Ressalva: são 4 dias e 9 seguidores. Os números indicam direção, não certeza.

## Princípio

**A notícia informa, o original faz crescer.** Todo dia tem dois assuntos: a notícia do jornal e um conteúdo original do calendário. Os dois nunca disputam o mesmo espaço na mesma rede.

- Notícia: relevância e credibilidade. Sai sempre no site, no fio do Threads, nos Stories e no Reels do jornal.
- Original: alcance, salvamento e compartilhamento. Sai sempre no TikTok narrado e ocupa o feed do Instagram nos dias calmos.

## Força do dia (decide quem fica com o feed das 12:00)

O jornal marca cada edição como `forte` ou `calmo` no `kit.json`.

- **Forte** (desde 3/11/2026): só anúncio oficial novo que muda a mesa de quem joga Commander, publicado na janela de hoje e ainda não noticiado: banimento ou mudança de Game Changers, regra nova, ou revelação de precon ou coleção de Commander (lista, data ou preço). Até 2/11 também contavam produto com preço ou data, variação grande de preço e polêmica coberta por vários veículos; com isso, todos os dias viravam fortes e o carrossel original saía do feed.
- **Calmo**: o resto, inclusive produto que não é de Commander, variação de preço, polêmica e desdobramento de assunto que já saiu nas últimas 3 edições.
- Dia forte: feed = carrossel do jornal. Dia calmo: feed = carrossel original. Sem carrossel original pronto, o feed fica com o jornal.

## Grade diária

| Hora | Rede | Dia forte | Dia calmo |
| --- | --- | --- | --- |
| 19:15 (véspera) | Gravação | Narração do TikTok de amanhã | igual |
| 10:30 (12:30 em 7 dias alternados de 1 a 14/12, teste `threads-12h30`) | Threads | Pergunta sobre a notícia | Debate do original; regras de gancho desde 30/11 (`plano.json` > `threadsRegras`) |
| 10:45 (12:45 nos dias do teste) | Threads | Conversa: uns 10 minutos respondendo posts de Magic e Commander de outras contas (desde 30/11, `plano.json` > `threadsConversa`) | igual |
| 10:30 | Stories | Saiu da grade em 3/11/2026 (era a capa do jornal com pergunta) | igual |
| 11:30 | TikTok | Original narrado | igual |
| 12:00 | Instagram feed | Carrossel do jornal | Carrossel original |
| 12:00 | Stories | Repost do feed com enquete | igual |
| 15:00 | Threads | Saiu da grade em 3/11/2026 (era a notícia do jornal num post só; até 25 out, fio) | igual |
| 15:00 | Stories | Topdeck do Dia com link | igual |
| 19:00 | Reels | Vídeo original do dia, o mesmo do TikTok (até 25 out, vídeo do jornal com música). Aos sábados de 7 a 28 nov, às 21:00, em teste (`plano.json` > `testes`) | igual |
| 18:40 (dias de teste) | Reels | Reel de teste: o vídeo do dia com o gancho B, só para quem não segue (antes do Reels normal) | igual |
| 21:30 | Comentários | Responder e curtir os comentários de hoje e de ontem nas três redes (desde 26 out) | igual |
| Na hora do anúncio (dias marcados) | Threads, feed, TikTok e Stories | Plantão: o anúncio grande no mesmo dia (`tools/conteudo/PLANTAO.md`) | igual |

Saiu da grade: o post das 19:00 no Threads com o vídeo do jornal (repetia o Reels e o Threads é rede de texto). Em 3/11/2026 saíram também o Threads das 15:00 e o Stories das 10:30, que traziam pouca gente: o tempo vai para gravar os Reels extras e responder comentários. O Threads fica com um post por dia (10:30) e, desde 30/11/2026, com uns 10 minutos de conversa em posts de outras contas (10:45); o Stories fica com dois (12:00 e 15:00). Volta se a revisão semanal mostrar o contrário: basta mudar `ativo` em `plano.json`.

## Calendário de originais (ciclo de 3 semanas)

A letra da semana vem de `ciclo` em `plano.json`: semana ISO 42 (12 a 18 out 2026) é C a partir de sexta 16, a 43 é A, a 44 é B, a 45 é C e assim por diante.

| Dia | Semana A | Semana B | Semana C (formatos novos) |
| --- | --- | --- | --- |
| Segunda | História de uma carta (bastidores de design) | Top 5 (desde 16 nov; antes, Lore em 1 minuto) | Treta das Cores (esquete das cores com regra) |
| Terça | Dicionário do Commander | Dicionário do Commander | Dicionário do Commander |
| Quarta | Deck em 40 segundos | Combo da semana | Matemática da Mesa (chance de achar as cartas) |
| Quinta | Top 5 (feito para salvar) | Top 5 | Top 5 |
| Sexta | Chama o Juiz (quiz de regra) | Chama o Juiz | Chama o Juiz |
| Sábado | Radar DC500 | Vitrine de acessórios | Qual entra? (duelo de duas cartas) |
| Domingo | Bolsa de Mana | Debate da semana (proxy x original e afins) | Toda mesa tem um (humor de mesa) |

Na segunda, desde 9 nov, o carrossel original é um segundo caso do Chama o Juiz (`plano.json` > `carrosselExtra`); o vídeo e o Threads seguem o pilar da segunda. Rota das Lojas substitui o pilar do dia quando existir `extras/lojas/AAAA-MM-DD.json` com a visita marcada. Notícia oficial da Wizards publicada depois das 6h (ban, Game Changers, regra, produto de Commander) pode tomar o lugar do original no TikTok.

Cada original sai em três formatos complementares, nunca a mesma peça repostada: vídeo narrado (TikTok), carrossel de 5 a 7 telas (Instagram) e post de debate (Threads).

## Por que a semana C (15 out)

O Paulo mandou gravações de criadores de Magic como inspiração. O que mais se repetiu nelas e falta na grade: **pergunta com resposta escondida** (quiz com contagem), **número que muda uma decisão** (probabilidade), **humor de mesa** (o post de humor tinha 7.320 envios, mais que todos os outros juntos) e **descoberta** (cartas esquecidas, com 537 envios para 1.641 curtidas). A semana C testa esses moldes sem tirar nenhum pilar que o Paulo pediu; a Regra Bizarra virou o quiz Chama o Juiz em todas as semanas, com a mesma fila.

O que medir na revisão: comentários por visualização no Chama o Juiz e no Qual entra?; salvamentos e envios na Matemática da Mesa e no Lado B; envios no humor (Treta das Cores e Toda mesa tem um).

## Datas comemorativas (15 out)

Pedido do Paulo: aproveitar as datas que todo mundo já está comentando. A lista fica em `datas` no `plano.json` e os detalhes em `FORMATOS.md`. Na janela da data, o pilar do dia pega o tema quando couber; no dia, as peças originais são do tema e algumas datas trocam o pilar. Na revisão, comparar as peças de data com as do mesmo pilar fora de data.

## Regras de engajamento em toda peça original

- Gancho nos 2 primeiros segundos ou na capa: número, pergunta ou algo que contraria o senso comum.
- Primeira linha da legenda com palavra de busca: Commander, deck, carta de Magic e o tema.
- Termina com pergunta aberta e concreta, com as opções escritas quando houver, e com um motivo para guardar.
- Séries com nome fixo, para criar hábito.
- No carrossel, uma ideia por tela e uma dúvida no fim de cada tela que obriga a arrastar.
- Nada de isca de engajamento (desde 26 out): nunca pedir comentário com palavra, letra ou emoji combinado, curtida, marcação ou envio ("comenta X", "marca quem", "manda pro amigo que..."). O Instagram deixa de recomendar a peça que pede interação assim e diz que pergunta aberta é bem-vinda. O compartilhamento vem de peça identificável ou útil.

## Fora da automação (vale fazer à mão)

- Responder comentários na primeira hora depois de postar e, às 21:30, os do dia e da véspera (aviso na pauta desde 26 out). Pergunta boa de comentário ou DM vira tema: mande na conversa do projeto.
- Postar os plantões na hora (a tarefa avisa quando o carrossel fica pronto).
- Manter o Instagram ligado à Página do Facebook da Fonte de Mana (o Metricool mostra os dois desde 15 out): é o que permite a uma loja ou marca transformar um post da Fonte de Mana em anúncio de parceria.
- Olhar de vez em quando o Painel profissional > Monetização, para saber o que já está liberado.
- Rota das Lojas sempre como post em Collab com a loja (aparece no perfil dos dois).
- Nos dias de teste, postar o Reel de teste (a pauta mostra o passo a passo).
- 15 minutos por dia respondendo posts de Magic de outras contas no Threads e comentando com conteúdo em criadores maiores de Commander. No Threads, desde 30/11/2026 isso é o aviso `threads-conversa` da pauta (uns 10 minutos, depois do post do dia); os criadores maiores seguem à mão.
- Ligar o Meta Ads ao Metricool, para o gasto e o alcance pago do Instagram virem sozinhos. Instagram, TikTok e Threads já estão ligados.
- Mandar, quando a revisão pedir, o print do TikTok Studio com a % de 2 s, 6 s e vídeo completo (o Metricool não traz).
- Contar todo impulso no dia em que começar (rede, peça, objetivo, público, dias e gasto), em qualquer conversa do projeto.

## Plantão (23 out)

Anúncio grande com data marcada (lista de precon, ban, produto com preço, painel de evento) ganha cobertura no mesmo dia: carrossel curto no feed, as mesmas imagens no modo foto do TikTok, post do Threads com a capa e repost nos Stories com enquete. Uma tarefa agendada avulsa dispara na hora do anúncio, confere a fonte primária (tenta a cada 20 minutos até o limite do evento), monta tudo e põe os avisos na pauta do dia. Eventos em `plano.json` > `plantao.eventos`; passo a passo em `tools/conteudo/PLANTAO.md`. Os primeiros: as quatro listas dos precons de Star Trek (26 a 29 out) e o anúncio de banimentos de 30 nov. A revisão de segunda mede cada plantão contra a mediana do mesmo formato e propõe os próximos a partir da agenda do jornal; o Paulo aprova. No jornal do dia seguinte, o assunto do plantão conta como desdobramento na força do dia, para o feed não repetir a notícia.

## Paulo no vídeo (23 out, vale a partir de 26 out)

Nos pilares em que a pessoa importa (Dicionário, Termômetro, Debate, Toda mesa tem um e Vitrine; `plano.json` > `rosto`), o Paulo aparece no vídeo: a cena 1 é ele falando o gancho para a câmera e há até mais 2 cenas com ele; cartas, listas e números continuam em cenas geradas, com a voz dele. São uns 7 vídeos a cada 3 semanas, um terço do total. A noite manda o roteiro com o que gravar em cada cena (aviso de gravação das 19:15 e mensagem final), ele grava um vídeo por cena e manda; o `tiktok.cjs` corta, ajusta a cor, põe o título por cima e monta o vídeo, que vai para o TikTok e o Reels como sempre. Sem o vídeo dele, a cena sai como texto. A revisão compara os vídeos com e sem rosto, e os outros pilares seguem sem rosto para servir de comparação. No dia de Reel de teste com rosto (10 nov), o teste vira rosto contra sem rosto: o gancho B é gerado. Desde 5 nov (Top 5) e 6 nov (Chama o Juiz), o Paulo também abre esses dois pilares, só na cena 1 (`rosto.soCena1`, conferido pelo `tiktok.cjs`): na primeira semana do molde novo, os Reels com ele tiveram bem mais views e mais gente passando dos 3 segundos que os sem rosto. Desde 10 nov, Matemática da Mesa e Treta das Cores entram do mesmo jeito, só na cena 1 (revisão de 9 nov). Desde 23 nov (pedido do Paulo em 22 nov), a Treta das Cores tem o Paulo na cena 1 (apresenta a treta) e na última (o veredito), com os personagens animados discutindo na mesa vista de cima no meio.

## Propostas que esperam o Paulo

Do próprio Instagram (abas Engajamento, Alcance e Canais, 23 out), fora da regra por enquanto (aparecer na câmera foi aprovado e virou a v5.3):

- **Canal de transmissão do Instagram**: mensagens pelo menos 3 dias por semana, com conteúdo que só sai lá (o Sussurro do dia, a enquete da semana), divulgado nos Stories com sticker. Só se o recurso aparecer na conta.
- **Collab com criador de Commander**: post ou Reel em Collab chega ao público dos dois (ex.: um Chama o Juiz a dois).

## Revisão semanal

Toda segunda às 8h58, pela tarefa agendada "Fonte de Mana: revisão semanal", seguindo `tools/conteudo/REVISAO.md`:

1. O Metricool alimenta o `tools/conteudo/revisao.cjs`, que separa o pago do orgânico e monta o placar: seguidores orgânicos, views por vídeo no TikTok e no Reels, % que sai nos 3 primeiros segundos, compartilhamentos + salvamentos por mil contas alcançadas (original e jornal), comentários por mil views e seguidores por mil views. Peças só entram com 72 h ou mais no ar.
2. Cor por indicador contra a média das duas semanas anteriores: verde (20% ou mais acima), amarelo, vermelho (20% ou mais abaixo). O veredito olha seguidores orgânicos e views: verde mantém e acelera o que ganhou, amarelo ajusta uma variável, vermelho troca formato ou pilar.
3. Pilar no topo por 2 revisões ganha mais um dia; no fim por 2 revisões, troca de formato ou sai. Se o carrossel original de dia calmo ganhar do carrossel do jornal, o critério de dia forte fica mais exigente; se perder, mais flexível.
4. No máximo três decisões por semana, cada uma mexendo numa variável. O relatório e as decisões vão para o documento privado; o Paulo aprova na conversa e só então o `plano.json` muda, com uma linha no histórico abaixo.

## Linha de base

Números de antes da estratégia nova, para comparar nas revisões.

**Instagram** (prints, 13 set a 13 out): 251 visualizações, 28,3% de não seguidores, 62 contas alcançadas, 24 curtidas, 1 comentário, 0 salvamentos, 0 compartilhamentos, 9 seguidores. Reels: 73 visualizações em 2 vídeos. Ainda sem conexão no Metricool.

**Instagram** (Metricool, conectado em 15 out, medido às 17h30):
- Carrosséis do jornal (11 a 14 out, 6 posts): 17 a 25 visualizações e 5 a 10 contas alcançadas cada, 1 a 2 curtidas, 0 salvamentos, 0 seguidores vindos de post.
- Reels: o vídeo do jornal de 13 out (bans e 24 precons) teve 72 visualizações e 60 contas alcançadas; o do Corn Maze, 56 e 43; o de 12 out, 10 e 7. Um Reel alcança de 6 a 10 vezes mais contas que um carrossel.
- Carrossel original de 15 out (Top 5 Elementais de Ashling): 4 visualizações nas primeiras 5 horas, ainda sincronizando. Comparar com os do jornal na revisão de segunda.
- A divisão seguidores x não seguidores ainda não veio pelo Metricool.

**TikTok** (Metricool, 12 a 14 out, medido em 14 out às 19h): 3 vídeos, 332 visualizações (média de 111 por vídeo), 10 curtidas, 4 comentários, 0 compartilhamentos.
- 13 out, Wort volta depois de 19 anos sem reimpressão (história da carta): 173 visualizações, 4 curtidas, 2 comentários.
- 12 out, Corn Maze Superdrop (notícia): 102 visualizações, 4 curtidas, 1 comentário.
- 14 out, Dicionário: o que quer dizer EDH (original): 57 visualizações, 2 curtidas, 1 comentário, com só umas 7 horas no ar.
- O Metricool ainda não trouxe alcance, origem (Para Você, busca) nem tempo assistido. Conferir de novo na revisão.

**Threads** (Metricool, 11 a 14 out): 20 posts, 846 visualizações, 11 interações.
- Mais vistos: o primeiro post do fio dos banimentos (253), o post de estreia (159), os nomes dos precons de Darkhold (144), a pergunta sobre a janela de banimentos (94, 1 resposta).
- No fio, os posts depois do primeiro despencam: 253 no primeiro, depois 23, 22, 4 e 0. Quase ninguém abre a sequência.
- As perguntas puxam resposta (cada uma teve 1), os posts informativos quase não.

**Hipóteses para a primeira revisão** (dados de 3 dias, ainda não viraram regra):
- Por vídeo, o TikTok já alcança bem mais que o Reels. Se continuar assim, ele é a rede de alcance e o original narrado tem que ser a peça mais caprichada do dia.
- História de carta foi o vídeo que mais rodou. Bom sinal para os pilares História e Lore.
- No Threads, o primeiro post do fio carrega tudo. Testar fio de 3 posts, com a notícia inteira no primeiro.

## Histórico de ajustes

- 23 out 2026, v5.1, a partir das melhores práticas do próprio Instagram (Ferramentas profissionais, aba Criação, que o Paulo gravou): gancho dos 3 primeiros segundos de um de três tipos (engraçado, identificável ou inesperado); das 3 hashtags, 1 é do assunto ou do evento e a pauta mantém essa ao cortar; notícia com o nome do evento na primeira linha; música em alta no carrossel e no Reels narrado (`plano.json` > `audio`); Rota das Lojas com a loja marcada como local, luz boa e vídeo em 1080p a 30 quadros. As outras práticas já estavam na estratégia: 10 ou mais Reels por mês (a partir de 26 out são uns 30), texto de contexto na capa do carrossel, legenda que chama a participar, qualidade mínima de 720p e 30 quadros (os vídeos saem em 1080x1920 a 30). Fica como proposta, esperando o Paulo: plantão nos dias de anúncio grande, para ser o primeiro a cobrir.
- 23 out 2026, v5.2, a partir das outras abas das melhores práticas do Instagram (Reels de teste, Engajamento, Canais, Alcance, Monetização, Anúncios de parceria e Diretrizes) e da aprovação do plantão: (1) plantão nos dias de anúncio grande (`tools/conteudo/PLANTAO.md`), começando pelas listas dos precons de Star Trek de 26 a 29 out e pelo ban de 30 nov; (2) nada de isca de engajamento a partir de 26 out: a chamada vira pergunta aberta, sem "comenta X", "marca quem" ou "manda pro amigo" (a contagem do quiz passa a mostrar "A, B ou C?", a frase final do carrossel do jornal vira "Salva para lembrar das datas" e os scripts do TikTok, do original, do kit e do plantão recusam isca, com os padrões em `plano.json` > `isca`); (3) Reel de teste às 18:40, antes do Reels normal, nunca publicado para todos depois, comparado com as views de não seguidores do Reels normal, porque o Instagram corta o alcance de Reel de teste com conteúdo já postado; (4) aviso diário às 21:30 para responder os comentários de hoje e de ontem (`plano.json` > `conversa`); (5) Rota das Lojas com a loja marcada para virar anúncio de parceria, com a conta ligada à Página do Facebook. Ficam como proposta: rosto na câmera, canal de transmissão e collab com criador.
- 23 out 2026, v5.3, pedido do Paulo: ele aparece nos vídeos dos pilares Dicionário, Termômetro, Debate, Toda mesa tem um e Vitrine a partir de 26 out (`plano.json` > `rosto`; cena `rosto` no `tiktok.cjs`, que aceita vídeo na narração, corta o silêncio, corrige o HDR e põe o título por cima). A noite manda o roteiro com o que gravar; a revisão compara com e sem rosto.
- 26 out 2026, v5.4, revisão semanal aprovada pelo Paulo: (1) Chama o Juiz, o pilar que mais rendeu no Instagram em duas revisões seguidas, passa a sair toda sexta (a sexta da semana B deixa o Termômetro); (2) Top 5, o que mais rendeu no TikTok em duas revisões seguidas, passa a sair toda quinta (a quinta da semana C deixa o Lado B); (3) anúncio só no Instagram, com objetivo visitas ao perfil, até o gancho do TikTok chegar à meta de 6 s (`plano.json` > `anuncio`).
- 24 out 2026, leitura das análises do próprio TikTok (Creator Assistant e o aviso de views extras por post útil): nada muda na estratégia. A queda de curtidas e comentários por view veio dos impulsos de visualização (confirma a regra de não impulsionar por views); as três peças "de topo" do assistente foram impulsionadas; o pedido de mais chamada para comentar segue como pergunta aberta (regra da isca); o horário já está em teste. O Deck em 40 s (Krenko) ganhou views extras do TikTok por ter sido achado útil, sinal a favor dos formatos que ensinam. Mudança operacional: a revisão avisa quando o Metricool para de trazer os seguidores de uma rede (o do TikTok parou em 22/10) e pede o número do perfil.
- 27 out 2026, v5.5, a partir do Insights do Instagram que o Paulo gravou (30 dias até 26/10; os números ficam no documento privado): os horários da grade já caem nos picos (meio-dia e começo da noite, e o sábado é o dia mais ativo), então nada muda; Reels às 21h fica como teste candidato depois de 15/11. Os seguidores são quase só homens, a maioria de 25 a 44 anos, e quase todo seguidor novo veio dos posts impulsionados; post orgânico quase não traz seguidor e quase não tem comentário. Cerca de 30% de quem joga Magic são mulheres (estimativa da Wizards), então há público que a página não alcança; o que a pesquisa aponta como barreira é ambiente hostil, humor de mau gosto, falta de representação e não saber por onde começar. Mudanças: regra "mesa para todo mundo" e uma peça por semana para quem está começando ou voltando (`plano.json` > `engajamento`), itens novos na fila do Top 5 (cartas antigas que voltaram a valer, precons para começar, comandantes de Bloomburrow e de Lorwyn Eclipsed), Rota das Lojas avaliando se a loja acolhe iniciantes e jogadoras, e a revisão passa a mostrar a parte de mulheres entre os seguidores (Metricool IGAG). Nada de conteúdo "para mulheres" à parte.
- Correção de 27 out: com a v5.4, a sexta da semana B virou Chama o Juiz, então o Termômetro saiu do calendário e o vídeo com rosto de 30/10 não acontece; os dias com rosto são Dicionário (terça), Debate e Vitrine (semana B) e Toda mesa tem um (semana C).
- 28 out 2026, v5.6, a partir do TikTok Studio do primeiro vídeo com o Paulo (Dicionário #3, mana dork, 27/10; os números ficam no documento privado): o vídeo rodou bem mais que os orgânicos recentes, trouxe mais seguidores e mais mulheres entre quem viu, quase tudo pelo Para Você. A maior parte do público saiu dentro da cena 1 com o rosto, que durou 7 s; depois que a carta entra, a retenção fica quase plana. Mudanças: cena rosto curta (60 caracteres na cena 1 e 80 nas outras, desde 29/10, conferido pelo `tiktok.cjs`); em Dicionário e Chama o Juiz, a primeira fala é a pergunta e a resposta vem depois da primeira troca de tela (a cena 1 do mana dork deu a definição de cara). O rosto fica: o vídeo rodou mais que os orgânicos recentes e as curtidas se concentraram nos primeiros segundos, quando o Paulo aparece.
- 29 out 2026, v5.6.1, pedido do Paulo: troca de pilar num dia combinada com ele (`plano.json` > `trocas`, lida pelo `contexto.cjs`; vale acima do calendário e da data comemorativa, abaixo de visita marcada). Com `rosto: true`, ele aparece no vídeo mesmo fora de `rosto.pilares`. Primeira troca: o sábado 31/10 vira Radar DC500 com o deck de Ashling que ele levou ao torneio de Duel Commander 500 da loja MTG Brasil em 28/10, com ele no vídeo; a Vitrine vai para 14/11. As fotos dele ficam em `extras/lojas/mtg-brasil/2026-10-28/`, sem a localização do arquivo. Os números de desempenho das versões 5.5 e 5.6 saíram deste arquivo, do `plano.json` e do `REVISAO.md`: ficam só no documento privado.
- 4 nov 2026, v5.7, aprovado pelo Paulo para acelerar a meta de 1.000 seguidores no Instagram até 30 nov (propostas de 31 out, revisão de 2 nov e recap de outubro do Instagram; os números ficam no documento privado): (P1) Reel de teste com gancho B também em 5 e 6 nov, o Reel extra da semana; (P2) Top 5 no sábado 7 nov, no lugar do Qual entra?, que volta em 28 nov; (P3) força do dia mais exigente: forte só com ban ou Game Changers, regra nova ou revelação de precon ou coleção de Commander, e o feed volta para o carrossel original nos outros dias; (P4) saem o Threads das 15:00 e o Stories das 10:30; (P5) até 30 nov, anúncio pelo marco da semana (abaixo do marco, o Reel com mais views entre os de pulo abaixo de 50% e 72 h no ar, visitas ao perfil, com teto semanal); (P6) promessa da série no comentário fixado; comentário fixado com pergunta de escolha entre duas opções de 5 a 11 nov (`engajamento` com `desde` e `ate`); segundo Chama o Juiz por semana, no carrossel de segunda, desde 9 nov (`carrosselExtra`, mostrado pelo `contexto.cjs` como CARROSSEL DO DIA); Top 5 (desde 5 nov) e Chama o Juiz (desde 6 nov) com o Paulo só na cena 1 (`rosto.pilaresDesde` e `rosto.soCena1`); Reels de sábado às 21:00 de 7 a 28 nov (teste `reels-21h-sabado`; pelo recap, sábado das 21h à meia-noite é o horário mais ativo dos seguidores); plantão do painel de prévias da MagicCon: Atlanta em 13 nov.
- 6 nov 2026, v5.8, aprovado pelo Paulo (ele mandou os 7 vídeos das cartas): série Do zero à mesa (pilar `zero`, só por troca), com as cartas que ele comprou no exterior e as 323 que vieram de proteção, como plástico bolha. Em 9 nov, a abertura do lote, com o Paulo e os trechos que ele gravou, no lugar da História de uma carta; em 14 nov, a Vitrine do double sleeve com as sleeves do pacote; em 15 nov, a Bolsa de Mana de quanto vale o lote. The List entra na fila do Dicionário (17 nov), e a Black Friday ganha o ângulo de compra consciente (estado, edição, piso de preço), sem comparar loja brasileira com carta trazida do exterior. Cena nova `clipe` no `tiktok.cjs`: um trecho gravado pelo Paulo no fundo, com o título por cima e a voz da narração; os trechos ficam em `extras/lote/`.
- 6 nov 2026, v5.8.1: o Paulo estreia o Vito 500 no DC500 da MTG Brasil em 11 nov, então o sábado 14 nov volta a ser Radar DC500 (o pilar do calendário) com o Vito 500, com o Paulo no vídeo e o resultado do torneio quando ele contar; a Vitrine do double sleeve vai para 21 nov, o sábado de Vitrine do calendário.
- 8 nov 2026, v5.9, pedido do Paulo: a série Do zero à mesa sai do valor das cartas. A compra foi para montar o Corte Carmesim, e o deck de Duel Commander 500 (agora Rosa Sedenta, antes Vito 500) nasceu depois, quando ele viu as cartas do lote. Nenhuma carta do lote passa de R$ 100, então as cartas aparecem pela história ou pelo papel num deck; o valor total do lote só entra como gancho. A série fica em cinco peças: #1 em 9 nov (a abertura, refeita com o Corte Carmesim no centro), #2 em 11 nov (o Corte Carmesim, no lugar do Deck em 40 segundos), #3 em 14 nov (o Rosa Sedenta depois da estreia no DC500), #4 em 15 nov (o que tem de bom no lote, no lugar da Bolsa de Mana) e #5 em 21 nov (o double sleeve).
- 9 nov 2026, v5.10, revisão semanal aprovada pelo Paulo (os números ficam no documento privado): (1) a segunda da semana B troca Lore em 1 minuto por Top 5, a partir de 16 nov: o Lore ficou no fim do valor do Instagram (compartilhamentos e salvamentos por alcance) em duas revisões seguidas, e o Top 5 fez a campeã da semana; o Lore continua na lista de pilares para datas comemorativas e trocas; (2) Matemática da Mesa e Treta das Cores entram na lista de rosto, só na cena 1, a partir de 10 nov (`rosto.pilares`, `rosto.pilaresDesde` e `rosto.soCena1`): os Reels com o Paulo seguiram com bem mais views e menos gente saindo nos 3 primeiros segundos, e os Reels sem rosto da semana eram desses dois pilares. O teto do anúncio não muda: o Paulo ajusta o orçamento a partir do alcance que a revisão indica. Teste do Reel de teste (4 e 5 nov): o gancho do Reels normal ganhou nos dois dias, então nenhum gancho B vira molde.
- 13 nov 2026, v5.10.1, pedido do Paulo: Sussurro avulso do vazamento dos 4 precons de Nauctis (Threads 8h30, feed 10h, TikTok em modo foto 10h05 e Stories 10h15 com enquete e contagem para o painel), antes do painel das 15h. Vazamento entra só como Sussurro, dizendo que não é oficial (tools/REGRAS.md), e nunca como plantão. O plantão `magiccon-atlanta` ganhou `angulo` para confirmar ou corrigir o Sussurro sem repetir nomes e cores como novidade. Sem hashtag, por causa do teste sem-hashtag do dia.
- 16 nov 2026, v5.11, pedido do Paulo: parceria em Collab com a loja Mulligan Jogos (@mulliganjogos) em duas trocas, sem pesar sobre os pilares: em 25/11, no lugar da Matemática da Mesa e na semana da Black Friday, o Deck em 40 segundos abrindo o precon Prismari Artistry; em 12/12, a Vitrine do próprio calendário com as sleeves e o deckbox da Viper depois de duas semanas de uso. A Black Friday de 27/11 continua com a Bolsa de Mana. Regra das duas trocas: nada de recebido, presente, brinde ou prêmio; a origem é "vieram da @mulliganjogos" e a parceria aparece no Collab.
- 16 nov 2026, v5.11.1, ajuste do Paulo para não espaçar tanto: Stories em 17/11, abertura do precon em 20/11 (no lugar do Chama o Juiz, que segue no carrossel de segunda; o Top 5 de quinta fica) e o kit para começar no Commander com as sleeves e o deckbox da Viper em 25/11, na semana da Black Friday, no lugar da Matemática da Mesa. A Vitrine de 12/12 volta a ser do calendário.
- 16 nov 2026, v5.11.2: o precon esgotou na Mulligan (preço médio na LigaMagic de R$ 438,53 em 16/11), então a peça de 25/11 deixa de ser o kit para começar e vira a proteção do deck: as sleeves e o deckbox da Viper com o preço da Mulligan, perguntando se um deck desse preço merece a proteção. O gancho de 20/11 passa a ser o precon esgotado.
- 17 nov 2026, v5.11.3, pedido do Paulo: ele não grava de 20 a 22/11, então os originais desses três dias (precon Prismari com a Mulligan, Do zero à mesa #4 e Debate da semana #2) foram preparados em 17/11 e ele grava tudo na noite de 19/11 (19:15, 19:45 e 20:15 no calendário). Mecanismo novo: `plano.json` > `adiantados`; o `contexto.cjs` mostra a linha ADIANTADO e a tarefa da noite não refaz o que já existe (`tools/pauta/LEIA.md`, passo 2). Os posts saem nos dias certos pela pauta da manhã, como sempre.
- 19 nov 2026, v5.11.4, pedido do Paulo: o Debate da semana #2 (22/11) trocou o proxy por "Universes Beyond no Commander" (da fila), porque ele não tem proxy para gravar. O proxy foi para o fim da fila do Debate, e "Sol Ring deveria sair do formato?" saiu da fila (Sol Ring e mana rocks já foram tema em 19/10 e 19/11).
- 22 nov 2026, pedido do Paulo: a série Planeswalker (Netflix, estreia em 2027, anunciada em 13/11 na MagicCon Atlanta) entra no radar fixo do jornal até a estreia (`tools/jornal/LEIA.md`, item 9), mesmo fora do escopo Commander. Os conteúdos sobre ela seguem a proposta da conversa de 22/11 e só entram no calendário com aprovação do Paulo.
- 22 nov 2026, v5.11.5, aprovado pelo Paulo: Stories (3 imagens, enquete) e Threads sobre Planeswalker em 22/11, sem gravação (pauta/2026-11-22/netflix/); o Dicionário de 24/11 vira "o que é planeswalker" (troca); a fila do Lore ganha Chandra e Ajani no topo, e "Planeswalker" entra na fila do Dicionário. Os conteúdos dos produtos da Mulligan não mudam.
- 22 nov 2026, v5.12, pedido do Paulo (referência: carrossel de cartas de marcador +1/+1 subestimadas): formatos novos com regra de equilíbrio (até dois por semana) em `tools/conteudo/FORMATOS.md`: carta cheia (padrão do Top 5 e do Lado B), chuva de cartas (`tools/pauta/colagem.py`), cartas ao lado do rosto e mesa real. Série por mecânica no Top 5: marcadores +1/+1 Lado B (3/12) e Lado A (7/12).
- 25 nov 2026, v5.12.2, aprovado pelo Paulo: a rotação do Standard (29/1/2027) não é assunto de Commander e não vira notícia, mas rende o Dicionário "o que é rotação" (26/1/2027) e a Bolsa de Mana dos terrenos de Commander que saem (31/1/2027), com fotografias de preço em `extras/precos/rotacao-standard-2027.json` (`tools/extras/precos.py`; 25/11/2026 e 28/1/2027). O jornal ganha no radar o MTG Insider e o WeeklyMTG (`tools/jornal/LEIA.md`, itens 10 e 11).
- 29 nov 2026, v5.14, aprovado pelo Paulo depois da avaliação do Threads de novembro (os números ficam no documento privado). Vale a partir de 30/11: (1) regras de gancho do post das 10:30 (`plano.json` > `threadsRegras`, lidas pelo `contexto.cjs` e citadas no `tools/kit/LEIA.md`): número ou preço, ou opinião que divide a mesa, na primeira linha; pergunta que se responde pela experiência na última frase; o quiz de opções A, B e C do Chama o Juiz e o acessório ou a estatística seca sozinhos não vão para o Threads; (2) teste `threads-12h30`: em 7 dias alternados de 1 a 14/12, o post sai às 12:30 em vez de 10:30, porque o pico de público do Threads é de segunda a quinta, das 12h às 15h; (3) aviso novo `threads-conversa` (`plano.json` > `threadsConversa`, `tools/pauta/manha.cjs`): uns 10 minutos respondendo posts de Magic e Commander de outras contas, 15 minutos depois do post; (4) teste `threads-topico`: de 1 a 7/12 o tópico é "Magic the Gathering" em vez de MTG (o plantão segue com o do plano). Fica como opção manual, fora da pauta automática, um post à noite com a capa para uma notícia de marca grande (série, Universes Beyond, data de venda), no máximo uma vez por semana, quando o Paulo pedir. Sem mudança no volume: 1 post por dia, sem fio, sem notícia às 15:00 e sem anúncio. A revisão de 21/12 decide, com a base do documento privado: se a mediana de views dos posts e os seguidores novos do Threads não subirem, o Threads passa para 3 posts por semana ou sai da grade.
- 9 dez 2026, pedido do Paulo: abertura do Collector Booster de Marvel Super Heroes comprado na CCXP como Reels e TikTok extras de Natal (25/12, às 10h e às 12h), com gravação em 21/12, ou 22/12 se não der (`pauta/2026-12-21` e `-25`).
- 8 dez 2026, v5.21, plano de Star Wars no Magic aprovado pelo Paulo (teaser oficial #MTGxStarWars de 8/12, 14h): plantão avulso no mesmo dia (Threads e Stories na hora, carrossel e TikTok às 17h, `pauta/2026-12-08/plantao/`). Qui 10/12, o Termômetro vira a linha do tempo "o que era boato e o que é real" (era o carrossel de checagem do plano). Dom 13/12, Debate "compra ou passa?", sem tomar partido. Seg 14/12, Treta das Cores "Vader é preto ou vermelho?", com o veredito do Rosewater. Qui 17/12, Top 5 de personagens como comandante (era 10/12), com o comandante de Magic que joga parecido. Plantões marcados: 14/12 (atualização do Commander) e 15/12 (live com as datas de 2027). Regra nova em `tools/REGRAS.md`: nada de IA com marca parceira.
- 7 dez 2026, v5.20, pedido do Paulo: semana de Natal de 21 a 25/12 com conteúdo de Magic ligado ao Natal, para engajamento. A data `natal` de `plano.json` agora vai de 21 a 25/12, com `todos: true` (todo dia da janela usa o tema; o `contexto.cjs` passou a ler o campo) e um ângulo por pilar: seg, as cartas de Natal da Wizards (História de uma carta); ter, Gift (Dicionário); qua, comandante de elfos (Deck em 40 segundos); qui, Hogwarts × Strixhaven, que fica (Lore); sex, Top 5 de Natal. Há também um Stories de engajamento por dia, às 13h (`pauta/2026-12-21` a `-25`).
- 7 dez 2026, pedido do Paulo (vai à LigaFest nos dois dias, meio período): #3 da série "As cartas da Nathanna" gravado na LigaFest, com perguntas que não repetem a CCXP. Sai como Reels e TikTok extras no domingo 13/12; o Debate continua. Na segunda 14/12, carrossel extra "4 cartas, 4 ilustradores da LigaFest" (Nathanna Érica, Marina Banker, Matheus Graef e Caio Monteiro). Os avisos estão em `pauta/2026-12-12`, `-13` e `-14`.
- 6 dez 2026, v5.19, pedido do Paulo: série "As cartas da Nathanna", com as duas cartas que a Nathanna Érica ilustrou na Special Guests, para surfar a CCXP e chegar na LigaFest (12 e 13/12), onde ela é presença especial. São dois História de uma carta: ter 8/12 Goblin Chieftain (no lugar do Dicionário) e sex 11/12 Faerie Macabre, com a cópia autografada do Paulo (no lugar do Chama o Juiz). Entra também um Stories no sábado 12/12 às 10h, no dia da LigaFest.
- 6 dez 2026, v5.18, pedido do Paulo: a peça Hogwarts × Strixhaven não foi gravada na CCXP. Sai a versão com imagens do evento; a peça fica, como Lore em 1 minuto só com a voz, na quinta 24/12, véspera da estreia da série de Harry Potter na HBO Max (25/12). Ela entra no lugar do Top 5 de quinta, porque o Natal já põe um Top 5 na sexta.
- 6 dez 2026, v5.17, pedido do Paulo (matéria da Draftsim sobre o pré-lançamento de Nauctis): sem urgência, a pauta vai para perto da data. Ter 19/1/2027, Dicionário "Pré-lançamento", dez dias antes, a tempo de reservar vaga; sex 29/1, Chama o Juiz da evasão nova de Nauctis (se as Release Notes já tiverem saído) e Stories de "começou hoje". Os dois são o pilar do dia, só com o tema fixado (trocas em `plano.json`).
- 6 dez 2026, v5.16, pedido do Paulo: (1) rumor de coleção vira conteúdo, com rótulo: FATO só com anúncio da Wizards ou duas fontes; antes disso, RUMOR ou DESEJO (`tools/REGRAS.md`; radar do jornal, item 12). Primeira peça: Termômetro de qui 10/12, "Universes Beyond 2027: fato ou boato", no lugar do Top 5 de quinta (troca em `plano.json`). (2) Picsart no acabamento de todo conteúdo (`tools/conteudo/FORMATOS.md`, seção Picsart).
- 3 dez 2026, aprovado pelo Paulo: CCXP26 (3 a 6/12, São Paulo Expo) como peça extra, sem mexer na grade. O Paulo visita no sábado 5/12: Stories ao vivo (avisos `ccxp-gravar`, `ccxp-stories` e `ccxp-enviar` em `pauta/2026-12-05/pauta.json`). No domingo 6/12, a Bolsa de Mana segue e entram de extra o Reels e TikTok "Fui à CCXP atrás de Magic", montado com as gravações de sábado, e o carrossel "Brasileiros que desenham Magic" (Lucas Werneck e Nathanna Érica no estande da Hasbro; `pauta/2026-12-06/ccxp/`). O que vem de uma fonte só (estande, autógrafos, introdução com deck) vale pelo que o Paulo viu no sábado. A peça do MagicFinder de 5/12 não muda.
- 30 nov 2026, v5.15, revisão semanal aprovada pelo Paulo no mesmo dia (os números ficam no documento privado): (1) o Reels de sábado sai às 21:00 de vez, porque o teste `reels-21h-sabado` ganhou nos quatro sábados de novembro (`plano.json` > `grade` > `porDia`, lido pelo `manha.cjs`); (2) o Radar DC500 deixa de ir para o TikTok e o vídeo fica só no Reels (`plano.json` > `pilares` > `dc500` > `semTiktok`, desde 1/12; o `contexto.cjs` avisa a noite e o `manha.cjs` tira o TikTok da pauta); (3) o carrossel extra de segunda passa do Chama o Juiz, no fim do valor do Instagram por três revisões, para o Toda mesa tem um, no topo nas duas últimas (`plano.json` > `carrosselExtra`). O Chama o Juiz de sexta continua.
- 28 nov 2026, v5.13, aprovado pelo Paulo: parceria de indicação com o MagicFinder (`plano.json` > `parcerias`). O app entra como ferramenta dentro dos pilares, no máximo uma peça a cada 15 dias (5/12 no DC500: a nota da IA para o Rosa Sedenta; 12/12 na vitrine: o fichário escaneado), mais um Stories por semana (quarta, 18h, ideias em rodízio, montado pelo `manha.cjs`) e a página fontedemana.com.br/ferramentas/. Sempre com "Publi" visível (guia do Conar de maio de 2026), o que é grátis e o que gasta crédito, e nenhum número do app sem conferência.
- 25 nov 2026, v5.12.3, aprovado pelo Paulo, para testar: o Reels narrado e o Reel de teste levam só música da aba Royalty free do Instagram (Meta Sound Collection, liberada para anúncios), com volume baixo, a partir de 26/11 (`plano.json` > `reelsMusicaLivre`; `tools/pauta/manha.cjs`). Motivo: o Instagram não deixa impulsionar Reel com música licenciada em alta, e trocar a música no anúncio apaga a narração. O carrossel segue com música em alta (`plano.json` > `audio`). Para conferir, logo depois de publicar o Paulo toca em Impulsionar, sem confirmar: se o Instagram pedir outro áudio, a música não serviu. A revisão de segunda vê se algum Reel foi barrado.
- 24 nov 2026, v5.12.1, pedido do Paulo: a Vitrine da Mulligan sai do preço e vai para a qualidade do produto e o encaixe com o deck (referências: destaque Reviews da @viperacessorios). A peça foi dividida em duas: 25/11 só as sleeves Shield Matte Azul Sombrio e 28/11 só o Deckbox Premium 100+ (troca no lugar do Qual entra?), as duas gravadas na noite de 24/11 (`plano.json` > `adiantados`).

- 22 out 2026, v5 (aprovada pelo Paulo depois do diagnóstico das redes; vale para as peças a partir de 26 out): molde novo do vídeo com revelação progressiva e gancho B (`tiktok.cjs`), Reels das 19:00 com o vídeo original, Threads das 15:00 num post só (`threadsPost` no kit), até 3 hashtags e tópico MTG, testes datados, regra de anúncio, metas até 16 nov e a revisão semanal agendada (`REVISAO.md` e `revisao.cjs`). Números e gastos passam a ficar só no documento privado.

- 17 out 2026: vídeos do TikTok e Reels do jornal com o texto dentro da zona segura do celular (entre x 120 e 880 e acima de y 1560 no quadro de 1080x1920), depois que o Paulo viu o TikTok cortando a esquerda num iPhone. O app amplia o vídeo para preencher a tela e corta as laterais.

- 16 out 2026, v4: lote 2 de referências (review de precon com nota própria); lembretes de engajamento em `plano.json` (engajamento), mostrados pelo `contexto.cjs` em todo pilar; ideia Nota da Mesa registrada em `FORMATOS.md`.

- 15 out 2026, v3: calendário de datas comemorativas (16 datas, de Halloween e Dia do Saci a Dia das Crianças), com tema, ângulo por pilar, buscas e cartas conferidas no Scryfall; o jornal também vê a data e prefere um Topdeck do tema.

- 15 out 2026, v2 (aprovada pelo Paulo depois de ver um exemplo de cada formato; começa na sexta 16): ciclo de 3 semanas com a semana C de formatos novos (Treta das Cores, Matemática da Mesa, Top 5 Lado B, Qual entra?, Toda mesa tem um), Regra Bizarra vira o quiz Chama o Juiz, campo `formato` nos pilares, `FORMATOS.md` com os moldes e as referências, `chance.cjs` para as contas, cena quiz com contagem no TikTok e tela de barras no carrossel.

- 15 out 2026: linha de base do Instagram pelo Metricool.
- 14 out 2026: linha de base de TikTok e Threads registrada a partir do Metricool.
- 14 out 2026, v1: mix notícia + original, força do dia decide o feed, calendário de 7 pilares em semanas A e B, Threads das 19:00 sai da grade.
