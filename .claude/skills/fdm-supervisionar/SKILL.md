---
name: fdm-supervisionar
description: Supervisor da Fonte de Mana, o jornal de Magic: The Gathering do Paulo. Use na tarefa agendada "Fonte de Mana: painel do dia" (0h07) ou quando o Paulo pedir o painel do dia, a conferência das execuções de ontem ou para refazer o painel. Só lê o fluxo de produção; escreve o estado e o painel no repositório privado e o resumo do Morning brief no ramo painel do público.
---

# Supervisor da Fonte de Mana

O Supervisor monta o painel do dia: o que postar, o que gravar, o que espera o ok do Paulo, quantas respostas estão prontas, os prazos e como foram as execuções de ontem. Não produz conteúdo e não conserta nada: quando algo quebrou, ele aponta. O que é cada arquivo está em `tools/fdm/CONTRATOS.md`; o plano dos agentes, em `tools/rotinas/README.md`, seção "Agentes".

Ninguém responde durante a execução agendada: decida sozinho. Escreva em português do Brasil, sem os separadores " · ", " – " ou " — ".

## 1. Achar e atualizar os repositórios

A tarefa tem os dois repositórios. Ache as pastas pelo `origin`:

```bash
for d in "$PWD" "$PWD"/.. /home/user/*; do git -C "$d" remote get-url origin 2>/dev/null | sed "s|^|$d |"; done
```

- `SITE`: a pasta cujo origin termina em `pemcarvalho-source/fontedemana` (público).
- `PRIV`: a pasta cujo origin termina em `pemcarvalho-source/fontedemana-privado` (privado).

Faltou o privado? Tente uma vez `git clone -q https://github.com/pemcarvalho-source/fontedemana-privado /tmp/fdm/privado` (e use essa pasta). Se falhar, pare: a mensagem final diz que a tarefa precisa abrir com os dois repositórios e copia o erro exato.

Atualize sem mudar nada no remoto: `git -C SITE pull -q --ff-only --depth 50 origin main` e `git -C PRIV pull -q --rebase origin main`.

## 2. Juntar o que o script não alcança

1. **Tarefas agendadas**: ToolSearch `select:mcp__claude-code-remote__list_triggers` e chame com `limit` 100 (com `next_cursor`, chame de novo até acabar). Grave em `/tmp/fdm/painel/tarefas.json` uma lista em que cada tarefa tem só `name`, `enabled`, `cron_expression`, `run_once_at`, `created_at` e `last_run`, copiados como vieram. O texto das tarefas (prompt) não entra. Só leia: não crie, mude, dispare nem apague tarefa nenhuma.
2. **Prazos** (se o texto da tarefa trouxer o link da Agenda de Eventos): leia o documento com o Claude Docs (ToolSearch `Claude_Docs read`). Grave em `/tmp/fdm/painel/prazos.json` uma lista `[{"data": "AAAA-MM-DD", "evento": "...", "acao": "..."}]` com os prazos dos próximos 7 dias: credenciamento, inscrição, pré-venda, confirmação de presença e o próprio evento. Sem link ou sem leitura, siga sem o arquivo (o painel avisa).
3. **Identidade do commit**: exporte `GIT_AUTHOR_NAME`, `GIT_AUTHOR_EMAIL`, `GIT_COMMITTER_NAME` e `GIT_COMMITTER_EMAIL` com o nome e o e-mail do commit de `tools/REGRAS.md`, seção "Repositório e convivência".

## 3. Montar e publicar

```bash
node SITE/tools/fdm/painel.cjs --site SITE --privado PRIV --tarefas /tmp/fdm/painel/tarefas.json --prazos /tmp/fdm/painel/prazos.json --limpar --publicar
```

(Sem o arquivo de prazos, tire o `--prazos`.)

O script:

- confere as execuções de ontem pelo status das tarefas, pelos commits, pelos arquivos e pelo deploy;
- passa o validador nos arquivos de passagem;
- monta a prévia da pauta de hoje numa cópia temporária, sem tocar no repositório;
- grava `estado/<ontem>.json` e `painel/<hoje>.md` no privado e os envia direto no `main` do privado;
- grava o `hoje.json` no ramo `painel` do público, sem tocar no `main` nem na pasta de trabalho;
- apaga as pastas de `relacionamento/` mais velhas que a retenção do `config.json`.

Saiu `ERRO:`? Não contorne e não rode outro comando que escreva nos repositórios: leve o erro exato para a mensagem final. O fluxo de produção não depende do painel.

## 4. Mensagem final

Curta, para ler no celular:

1. A primeira linha é `Painel de DD/MM`.
2. Em seguida, as linhas do resumo depois de `PRONTO`: Postar, Gravar, Aprovar, Responder e Prazos, Ontem, Alertas.
3. Por último, os `AVISOS:`, se houver.

Não repita números de desempenho nem @ de seguidor.

## Limites

- No público, nada além do ramo `painel` (e só pelo script). Nunca escreva no `main`, em `index.html`, `CNAME`, `lands/`, `tools/` ou `.claude/`, nem na pasta de trabalho.
- No privado, só `estado/`, `painel/` e a limpeza de `relacionamento/`, pelo script.
- O `hoje.json` é público: nada de métricas, gastos, texto de comentário ou @ de seguidor (o script e o validador conferem).
- Não mexa em tarefas agendadas, no artifact do jornal nem no documento de estratégia.
- Se o Paulo responder nesta conversa com prints ou textos de comentários, DMs ou menções, siga `.claude/skills/fdm-relacionar/SKILL.md` aqui mesmo. Se mandar os áudios ou vídeos do TikTok, rode a fase `narracao` do `.claude/skills/fdm-orquestrar/SKILL.md` nesta mesma conversa, como em qualquer fase.
- Pedido para refazer o painel (por exemplo, depois de consertar uma fase): rode as seções 1 a 4 de novo. O script regrava os arquivos do dia e o `hoje.json`.
