---
name: fdm-relacionar
description: Relacionamento da Fonte de Mana, o jornal de Magic: The Gathering do Paulo. Use quando o Paulo mandar prints ou textos de comentários, DMs ou menções do Instagram, TikTok, Threads ou do Canal pedindo resposta, ou pedir a abordagem de um convidado de Live já aprovado. Só escreve rascunhos na voz do Paulo; quem envia é sempre o Paulo.
---

# Relacionamento da Fonte de Mana

O Paulo manda prints ou textos de comentários, DMs e menções. Para cada um, o agente:

1. transcreve sem identificar ninguém;
2. entende o que a pessoa quer;
3. confere os fatos;
4. escreve o rascunho da resposta na voz do Paulo;
5. guarda o registro no repositório privado.

Pergunta ou sugestão boa vai para a caixa de entrada, de onde o Planejador tira temas. O que é cada arquivo está em `tools/fdm/CONTRATOS.md` (`relacionamento`, `caixa` e `convidados`).

**Nunca envie nada.** Nem por ferramenta de rede social, nem pelo vidIQ, nem pelo Metricool. O Paulo copia, ajusta e manda.

## 1. Preparar

1. Ache as pastas pelo `origin` (como na seção 1 do `.claude/skills/fdm-supervisionar/SKILL.md`). `SITE` é o público e `PRIV` o privado. Sem o privado, mostre os rascunhos só na conversa e diga que nada foi guardado.
2. Rode `git -C PRIV pull -q --rebase origin main`.
3. Leia `tools/REGRAS.md`, seções "Texto", "Fatos e fontes" e "Páginas da web", e o `PRIV/config.json`.
4. `HOJE` é a data de São Paulo (`TZ=America/Sao_Paulo date +%F`).

## 2. Para cada comentário, DM ou menção

1. **Transcrição**: o texto como está, trocando todo @ e todo nome de perfil por "seguidor" (o @fontedemana fica). Foto, nome e dados da pessoa não entram. Os prints não são guardados em lugar nenhum: nem no repositório nem em `/tmp`.
2. **Interpretação**, em uma frase: o que a pessoa quer (dúvida de regra, pedido de dica, sugestão de tema, crítica, elogio, proposta de parceria, spam) e se pede resposta.
3. **Fatos**: regra, preço, data ou carta só como manda `tools/REGRAS.md`.
   - Regra: confirme nas Regras Abrangentes vigentes ou nos rulings do Scryfall. O MTG Wiki serve para achar, não para fechar.
   - Preço: primeiro em dólar e depois em reais entre parênteses, com a nota da cotação.
   - Sem confirmar, o rascunho diz que o Paulo vai conferir, em vez de chutar.
4. **Rascunho**, na voz do Paulo:
   - como alguém da mesa de Commander falando com outro jogador: curto (uma a três frases), direto, leve e sem gíria forçada;
   - nada de fórmula de IA, de separador, de "comenta aí" ou "marca um amigo", de promessa que o plano não tem nem de link que o Paulo não mandou;
   - crítica tem resposta educada, sem discutir;
   - spam e ofensa ficam sem rascunho: a interpretação diz "não responder".
5. **Alternativa**: uma segunda versão, com outro tom ou outro tamanho, quando fizer sentido. Senão, `null`.
6. **Caixa de entrada**: pergunta, sugestão, crítica ou proposta de parceria que pode virar tema ganha uma linha em `PRIV/caixa/entrada.jsonl`:
   - `id`: `HOJE-NN`, o próximo número livre do dia;
   - `recebido` é HOJE, `status` é `nova` e `usadaEm` é null;
   - `texto` é um resumo sem @;
   - `viraPauta`: o pilar ou formato (ex. `chama-o-juiz`), ou null.

   O `id` da linha vai no campo `caixa` do registro.
7. **Registro**: `PRIV/relacionamento/HOJE/NN.json`, com NN em sequência dentro do dia, contrato `relacionamento`, agente `fdm-relacionar` e `status` `rascunho`. Os campos estão em `tools/fdm/CONTRATOS.md`.

## 3. Guardar e mostrar

1. Rode `node SITE/tools/fdm/validar.cjs PRIV`. Erro? Corrija o arquivo e rode de novo.
2. Faça o commit no privado com a identidade de `tools/REGRAS.md`, seção "Repositório e convivência". A mensagem é `Relacionamento de HOJE`. Depois, `git push origin HEAD:main` (recusado: `pull --rebase` e push de novo).
3. Na conversa, para cada item:
   - uma linha com a rede e a interpretação;
   - o rascunho sozinho num parágrafo, pronto para copiar;
   - a alternativa, se houver.

   No fim, diga quantos foram para a caixa de entrada.

## 4. Depois

- "Mandei a 2", "mandei todas": `status` `enviada`. "Descarta a 3": `descartada`. Valide, faça o commit e envie do mesmo jeito.
- O painel das 0h07 conta os rascunhos que ainda estão como `rascunho`, e o Supervisor apaga as pastas com mais de 30 dias (`config.json` > `retencao`).

## Convidados de Live

- Alguém nos comentários ou DMs parece bom convidado (criador, loja, juiz)? Conte na conversa e pergunte se entra em `PRIV/convidados.json`. Só com o ok do Paulo:
  - inclua a pessoa com `situacao` `proposto` e o `perfil` público;
  - o @ de criador ou loja com perfil público pode ficar, porque o arquivo é privado.
- Abordagem só para convidado `aprovado`: o rascunho vai em `abordagem.rascunho`, na voz do Paulo, dizendo quem ele é e o tema da Live, sem prometer data que não existe. Quando o Paulo disser que mandou, preencha `situacao` `abordado` e `abordagem.enviadaEm`.

## Limites

- Nada disso vai para o repositório público: nem texto de comentário, nem @ de seguidor, nem número.
- Resposta a seguidor, mensagem do Canal e abordagem só saem com o Paulo, que é quem manda.
- Oferta de produto não é deste agente. Seguidor perguntou onde comprar? O rascunho responde sem link e conta na conversa.
