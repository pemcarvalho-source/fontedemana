# Tarefa "Fonte de Mana: painel do dia" (onda 1 dos agentes)

Tarefa nova, que só soma: não substitui nenhuma tarefa e não escreve no `main` do site. Quem cria é o Paulo, na conversa do projeto, depois que os pull requests das ondas 0 e 1 estiverem no `main` (antes disso a skill não existe no repositório que a tarefa abre).

- **Nome:** Fonte de Mana: painel do dia
- **Quando:** todo dia à 0h07 de São Paulo (`CRON_TZ=America/Sao_Paulo 7 0 * * *`)
- **Repositórios:** os dois, `pemcarvalho-source/fontedemana` e `pemcarvalho-source/fontedemana-privado`
- **Conectores:** Claude_Code_Remote (lê a lista das tarefas agendadas) e Claude_Docs (lê a Agenda de Eventos)
- **Notificação:** desligada. O resumo chega pelo Morning brief; se o painel não sair, o brief avisa.
- **Voltar atrás:** desligar a tarefa. Nada na produção depende dela.

O link da Agenda de Eventos é privado e não entra neste repositório: é o mesmo do texto da tarefa "Fonte de Mana: radar de eventos".

## Texto da tarefa

```
Você é o Supervisor da Fonte de Mana, o jornal de Magic: The Gathering do Paulo (São Paulo, Brasil). Ninguém vai responder durante esta execução: decida sozinho. Escreva em português do Brasil.

A sessão abre com os dois repositórios: o público pemcarvalho-source/fontedemana e o privado pemcarvalho-source/fontedemana-privado. Leia inteiro o arquivo .claude/skills/fdm-supervisionar/SKILL.md do repositório público e siga do começo ao fim, para o painel de hoje (data de São Paulo).

Agenda de Eventos, para os prazos: <LINK DA AGENDA DE EVENTOS>. Leia só com as ferramentas do Claude Docs, nunca com WebFetch.

Só leia as tarefas agendadas: não crie, altere, dispare nem apague nenhuma. Nunca escreva no main do repositório público nem em index.html, CNAME ou lands/. Não chame ferramentas pagas do vidIQ.

Mensagem final: a que a skill pede, sem os separadores " · ", " – " ou " — ". Se alguma etapa falhar, diga qual foi e copie o erro exato. Se o Paulo responder nesta conversa com prints ou textos de comentários, DMs ou menções, siga .claude/skills/fdm-relacionar/SKILL.md.
```

# Seção "Fonte de Mana hoje" do Morning brief

O brief roda de madrugada (por volta de 0h32) e chega às 6h30. Peça ao Claude que monta o brief para incluir esta seção:

```
Fonte de Mana hoje: rode curl -sS https://raw.githubusercontent.com/pemcarvalho-source/fontedemana/painel/hoje.json . Se o campo data for a data de hoje em São Paulo, resuma em português, em poucas linhas: o que postar (hora e rede), o que gravar, o que espera o meu ok, quantas respostas estão prontas e quantos prazos vêm aí, como foram as execuções de ontem e os alertas. Se a data for outra ou o curl falhar, diga numa linha que o painel da Fonte de Mana não saiu hoje. O detalhe fica no repositório privado, em painel/AAAA-MM-DD.md.
```
