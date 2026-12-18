#!/usr/bin/env node
/* Painel do dia e estado das execuções da Fonte de Mana (Supervisor, .claude/skills/fdm-supervisionar/SKILL.md).
   Uso: node tools/fdm/painel.cjs --site <repositório público> --privado <repositório privado> [--dia AAAA-MM-DD]
          [--tarefas <json>] [--prazos <json>] [--saida <pasta>] [--limpar] [--publicar]
     --dia       o dia do painel (padrão: hoje em São Paulo). O estado registra as execuções da véspera.
     --tarefas   resultado do list_triggers gravado pelo agente ({"data": [...]}, uma lista ou uma lista de páginas).
                 Sem ele, o resultado de cada fase sai só das evidências (commits, arquivos, deploy).
     --prazos    [{"data": "AAAA-MM-DD", "evento": "...", "acao": "..."}] lidos da Agenda de Eventos pelo agente.
     --saida     onde gravar o hoje.json do painel público (padrão /tmp/fdm/painel).
     --limpar    apaga as pastas de relacionamento/ mais velhas que config.json > retencao.
     --publicar  commit e push do privado (estado, painel, limpeza) e do hoje.json no ramo painel do público.
   Grava no privado estado/<véspera>.json e painel/<dia>.md, e o hoje.json na saída; todos passam pelo tools/fdm/validar.cjs.
   No repositório público, nunca escreve no main nem na pasta de trabalho: o hoje.json vai para o ramo painel por
   git hash-object, mktree e commit-tree. A identidade do commit vem de GIT_AUTHOR_NAME e GIT_AUTHOR_EMAIL (e dos
   GIT_COMMITTER_*) ou do git config. Saída 0 com o resumo; 1 com "ERRO:" e o motivo. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const V = require('./validar.cjs');

/* ---------- argumentos ---------- */
const A = { saida: '/tmp/fdm/painel' };
for (let i = 2; i < process.argv.length; i++) {
  const k = process.argv[i].replace(/^--/, '');
  if (['limpar', 'publicar'].includes(k)) A[k] = true; else A[k] = process.argv[++i];
}
const erro = m => { console.log('ERRO: ' + m); process.exit(1); };
if (!A.site || !A.privado) erro('use --site <repositório público> --privado <repositório privado>');
const SITE = path.resolve(A.site), PRIV = path.resolve(A.privado);

/* ---------- utilidades ---------- */
const hojeSP = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const maisDias = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const isoSP = s => { const t = Date.parse(s); return isNaN(t) ? null : new Date(t - 3 * 36e5).toISOString().slice(0, 19) + '-03:00'; };
const agoraSP = () => isoSP(new Date().toISOString());
const dm = d => d.slice(8, 10) + '/' + d.slice(5, 7);
const dma = d => dm(d) + '/' + d.slice(0, 4);
const corta = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, '') + '…'; };
const json = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
const existe = f => { try { return fs.statSync(f).size >= 0; } catch (e) { return false; } };
const run = (cmd, args, cwd, input) => cp.spawnSync(cmd, args, { cwd, encoding: 'utf8', input, timeout: 120000, maxBuffer: 64 * 1024 * 1024 });
const git = (repo, args, input) => { const r = run('git', args, repo, input); return r.status === 0 ? r.stdout.trim() : null; };
const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);

const D = A.dia || hojeSP();
if (!/^\d{4}-\d{2}-\d{2}$/.test(D)) erro('--dia precisa ser AAAA-MM-DD');
const ONTEM = maisDias(D, -1);
const origem = git(SITE, ['remote', 'get-url', 'origin']) || '';
if (!/pemcarvalho-source\/fontedemana(\.git)?$/.test(origem)) erro(SITE + ' não é o repositório público da Fonte de Mana (origin: ' + (origem || 'nenhum') + ')');
const origemP = git(PRIV, ['remote', 'get-url', 'origin']) || '';
if (!/pemcarvalho-source\/fontedemana-privado(\.git)?$/.test(origemP)) erro(PRIV + ' não é o repositório privado (origin: ' + (origemP || 'nenhum') + ')');
const SLUG = 'pemcarvalho-source/fontedemana';
const plano = json(path.join(SITE, 'tools/conteudo/plano.json')) || {};
const config = json(path.join(PRIV, 'config.json')) || {};
const avisosGerais = [];

/* ---------- tarefas agendadas (list_triggers) ---------- */
// fase de cada tarefa, pelo nome; tarefa de outra coisa fica fora
const FASE_DA_TAREFA = [
  [/^Fonte de Mana diário$/, 'jornal'], [/^Fonte de Mana: pauta do dia$/, 'pauta'], [/^Fonte de Mana: original e gravação de amanhã$/, 'noite'],
  [/^Fonte de Mana: revisão semanal/, 'revisao'], [/^Fonte de Mana: radar de eventos/, 'radar-eventos'], [/^Fonte de Mana: plantão/, 'plantao'],
  [/^Fonte de Mana: painel do dia/, 'painel'], [/^Agenda de Commander em SP para o Canal/, 'canal'], [/^Fonte de Mana/, 'outra']
];
let tarefas = null;
if (A.tarefas) {
  const t = json(A.tarefas);
  if (!t) avisosGerais.push('o arquivo de tarefas não abriu; resultados só pelas evidências');
  else {
    const paginas = Array.isArray(t) && t.length && t[0] && Array.isArray(t[0].data) ? t : [t];
    tarefas = [].concat(...paginas.map(p => Array.isArray(p) ? p : (p.data || [])))
      .filter(x => x && x.name && x.enabled !== false)
      .map(x => ({ nome: x.name, fase: (FASE_DA_TAREFA.find(([re]) => re.test(x.name)) || [])[1], cron: x.cron_expression || '', uma: x.run_once_at || '', criada: x.created_at || '', ult: x.last_run || null }))
      .filter(x => x.fase);
  }
} else avisosGerais.push('sem a lista das tarefas agendadas: resultados só pelas evidências');
const statusDe = s => /SUCCEEDED/.test(s || '') ? 'ok' : /FAILED|ERROR|CANCEL|TIMED/.test(s || '') ? 'falhou' : /RUNNING|PENDING|QUEUED|STARTED/.test(s || '') ? 'rodando' : null;
// a tarefa devia rodar na véspera? (cron "CRON_TZ=America/Sao_Paulo M H * * DOW" ou execução única)
function deviaRodar(t) {
  if (t.uma) return (isoSP(t.uma) || '').slice(0, 10) === ONTEM;
  const p = t.cron.replace(/^CRON_TZ=\S+\s+/, '').trim().split(/\s+/);
  if (p.length !== 5) return false;
  if (!/^CRON_TZ=America\/Sao_Paulo/.test(t.cron)) return false; // cron em UTC: não dá para afirmar o dia
  const dow = new Date(ONTEM + 'T12:00:00Z').getUTCDay();
  if (p[4] === '*') return p[2] === '*' || p[2].split(',').includes(String(+ONTEM.slice(8)));
  return p[4].split(',').some(x => x.includes('-') ? (dow >= +x.split('-')[0] && dow <= +x.split('-')[1]) : (+x % 7) === dow);
}

// a tarefa foi criada depois do horário em que rodaria na véspera? (então não se cobra a véspera)
function criadaDepois(t) {
  const c = Date.parse(t.criada); if (isNaN(c)) return false;
  const p = t.cron.replace(/^CRON_TZ=\S+\s+/, '').trim().split(/\s+/);
  const hm = /^\d+$/.test(p[0] || '') && /^\d+$/.test(p[1] || '') ? String(p[1]).padStart(2, '0') + ':' + String(p[0]).padStart(2, '0') : '23:59';
  return c > Date.parse(ONTEM + 'T' + hm + ':00-03:00');
}

/* ---------- evidências: commits, arquivos e deploy ---------- */
const commits = (git(SITE, ['log', 'HEAD', '--since=' + ONTEM + 'T00:00:00-03:00', '--until=' + D + 'T00:00:00-03:00', '--format=%H%x09%cI%x09%s']) || '')
  .split('\n').filter(Boolean).map(l => { const [sha, quando, ...s] = l.split('\t'); return { sha, quando, assunto: s.join('\t') }; });
const commitQue = re => commits.find(c => re.test(c.assunto)) || null;
const gh = args => { const r = run('gh', ['api'].concat(args), SITE); if (r.status !== 0) return null; try { return JSON.parse(r.stdout); } catch (e) { return null; } };
const runs = (gh(['repos/' + SLUG + '/actions/runs?per_page=60']) || {}).workflow_runs || null;
if (!runs) avisosGerais.push('deploy não conferido (sem acesso à API do GitHub)');
const pages = (runs || []).filter(r => r.name === 'pages build and deployment');
function evDeploy(c) {
  if (!c || !pages.length) return [];
  const r = pages.find(x => x.head_sha === c.sha);
  if (!r || r.status !== 'completed' || r.conclusion === 'cancelled' || r.conclusion === 'skipped') return []; // deploy juntado com um push seguinte
  return [{ tipo: 'deploy', ref: 'pages build and deployment de ' + c.sha.slice(0, 7), ok: r.conclusion === 'success' }];
}
const evCommit = (c, nome) => ({ tipo: 'commit', ref: c ? c.assunto : nome, ok: !!c });
const evArquivo = rel => ({ tipo: 'arquivo', ref: rel, ok: existe(path.join(SITE, rel)) });

/* ---------- execuções da véspera ---------- */
const execucoes = [];
const adiantado = (plano.adiantados || []).some(x => (x.dias || []).includes(D));
function registra(fase, nomeTarefa, principais, extras, opc = {}) {
  const t = tarefas ? tarefas.find(x => x.fase === fase && (!nomeTarefa || x.nome === nomeTarefa)) : null;
  const diaUlt = t && t.ult ? (isoSP(t.ult.fired_at) || '').slice(0, 10) : '';
  const disparou = diaUlt === ONTEM, depois = diaUlt > ONTEM;
  const st = disparou ? statusDe(t.ult.status) : null;
  const ev = [], avisos = [];
  if (depois) avisos.push('a lista das tarefas já mostra a execução de ' + dm(diaUlt) + '; a de ' + dm(ONTEM) + ' foi conferida só pelas evidências');
  else if (t) ev.push({ tipo: 'tarefa', ref: disparou ? 'execução de ' + (isoSP(t.ult.fired_at) || '').slice(11, 16) + ' com status ' + String(t.ult.status || '?').replace(/^ROUTINE_RUN_STATUS_/, '') : 'sem execução em ' + dm(ONTEM), ok: disparou && st === 'ok' });
  ev.push(...principais, ...extras);
  const faltaPrincipal = principais.some(e => !e.ok), faltaExtra = extras.some(e => !e.ok);
  let resultado, erroTxt = null;
  if (st === 'falhou') { resultado = 'falhou'; erroTxt = 'a tarefa terminou com falha' + (t.ult.failure_reason && !/UNSPECIFIED/.test(t.ult.failure_reason) ? ' (' + t.ult.failure_reason.replace(/^ROUTINE_RUN_FAILURE_REASON_/, '') + ')' : ''); }
  else if (st === 'rodando') resultado = 'rodando';
  else if ((t ? !disparou && !depois && (opc.esperada || deviaRodar(t)) : opc.esperada) && principais.length && !principais.some(e => e.ok)) resultado = 'nao_rodou';
  else if (depois && !principais.length) resultado = 'parcial';
  else if (faltaPrincipal && !opc.semExigir) { resultado = 'falhou'; erroTxt = 'faltou: ' + principais.filter(e => !e.ok).map(e => e.ref).join('; '); }
  else if (faltaExtra || (faltaPrincipal && opc.semExigir)) { resultado = 'parcial'; avisos.push('faltou: ' + ev.filter(e => !e.ok && e.tipo !== 'tarefa').map(e => e.ref).join('; ')); }
  else resultado = 'ok';
  if (!t && tarefas && fase !== 'plantao') avisos.push('tarefa agendada não encontrada na lista');
  if (!tarefas) avisos.push('status da tarefa não conferido');
  if (opc.aviso) avisos.push(opc.aviso);
  execucoes.push({ fase, tarefa: t ? t.nome : (nomeTarefa || fase), inicio: disparou ? isoSP(t.ult.fired_at) : null, fim: disparou && t.ult.finished_at ? isoSP(t.ult.finished_at) : null, resultado, evidencias: ev, erro: erroTxt, avisos });
}
// jornal (5h55): edição e kit da véspera
{
  // o assunto muda de formato ("Edição 72 de 2026-12-16", "Edição 69 de 13/12/2026", "Edição 73 de 17 de dezembro de 2026"):
  // vale o commit "Edição N" da véspera, conferido pela data dentro do data/edN.js
  const ed = commits.filter(c => /^Edição \d+\b/.test(c.assunto)).find(c => {
    const f = path.join(SITE, 'data', 'ed' + c.assunto.match(/^Edição (\d+)/)[1] + '.js');
    const m = existe(f) ? fs.readFileSync(f, 'utf8').match(/"date":\s*"(\d{4}-\d{2}-\d{2})"/) : null;
    return !m || m[1] === ONTEM;
  }) || null;
  const n = ed ? ed.assunto.match(/^Edição (\d+)/)[1] : null;
  const kit = n ? commitQue(new RegExp('^Kit de Redes da edição ' + n + '\\b')) : null;
  registra('jornal', 'Fonte de Mana diário', [evCommit(ed, 'Edição N de ' + ONTEM)].concat(n ? [evArquivo('data/ed' + n + '.js')] : []),
    [evCommit(kit, 'Kit de Redes da edição ' + (n || 'N'))].concat(n ? [evArquivo('kit/ed' + n + '/index.html')] : [], evDeploy(ed), evDeploy(kit)), { esperada: true });
}
// pauta (7h20)
{
  const c = commitQue(new RegExp('^Pauta de ' + ONTEM + '$'));
  registra('pauta', 'Fonte de Mana: pauta do dia', [evCommit(c, 'Pauta de ' + ONTEM)], [evArquivo('pauta/' + ONTEM + '/pauta.json')].concat(evDeploy(c)), { esperada: true }); // a pasta já existe desde a noite: só o commit prova a pauta
}
// noite (18h21): original e gravação do dia do painel
{
  const c = commitQue(new RegExp('^Pauta de ' + D + ': original'));
  registra('noite', 'Fonte de Mana: original e gravação de amanhã', [evCommit(c, 'Pauta de ' + D + ': original e gravação'), evArquivo('pauta/' + D + '/pauta.json')], evDeploy(c),
    adiantado ? { esperada: true, semExigir: true, aviso: 'dia adiantado (plano.json > adiantados): o original foi preparado antes' } : { esperada: true });
}
// plantões marcados para a véspera
((plano.plantao || {}).eventos || []).filter(e => e.dia === ONTEM).forEach(e => {
  const c = commitQue(new RegExp('^Plantão de ' + ONTEM));
  registra('plantao', null, [evCommit(c, 'Plantão de ' + ONTEM + ' (' + e.id + ')')], [evArquivo('pauta/' + ONTEM + '/plantao/carrossel-01.jpg')].concat(evDeploy(c)), { esperada: true });
});
// semanais e outras que rodaram (ou deviam rodar) na véspera, só pelo status da tarefa
(tarefas || []).filter(t => t.fase === 'painel' && !criadaDepois(t)).forEach(t =>
  registra('painel', t.nome, [{ tipo: 'arquivo', ref: 'painel/' + ONTEM + '.md (privado)', ok: existe(path.join(PRIV, 'painel', ONTEM + '.md')) }], [], { esperada: true }));
(tarefas || []).filter(t => ['revisao', 'radar-eventos', 'canal', 'outra'].includes(t.fase))
  .filter(t => (deviaRodar(t) && !criadaDepois(t)) || (t.ult && (isoSP(t.ult.fired_at) || '').slice(0, 10) === ONTEM))
  .forEach(t => registra(t.fase, t.nome, [], [], {}));

/* ---------- passagens: validador nos arquivos de passagem ---------- */
const passagens = [], alertas = [];
const DE_PARA = { caixa: ['fdm-relacionar', 'fdm-planejar'], relacionamento: ['fdm-relacionar', 'paulo'], canal: ['fdm-canal', 'paulo'], convidados: ['fdm-planejar', 'fdm-relacionar'],
  desempenho: ['fdm-analisar', 'fdm-planejar'], recomendacoes: ['fdm-analisar', 'fdm-planejar'], semana: ['fdm-planejar', 'paulo'], radar: ['fdm-aprender', 'fdm-planejar'], briefs: ['fdm-planejar', 'fdm-criar'], peca: ['fdm-criar', 'fdm-montar'] };
function confere(raiz, prefixo) {
  if (!fs.existsSync(raiz)) return;
  V.arquivosDe(raiz).forEach(f => {
    const rel = path.relative(raiz, f).split(path.sep).join('/');
    if (/^(estado|painel)\//.test(rel) && !prefixo) return; // do próprio Supervisor: conferidos no fim
    const r = V.validarArquivo(f); if (!r) return;
    const dp = DE_PARA[r.contrato];
    if (r.erros.length) {
      passagens.push({ de: dp ? dp[0] : '?', para: dp ? dp[1] : '?', arquivo: prefixo + rel, validador: 'falhou', detalhe: r.erros.slice(0, 3).join('; ') });
      alertas.push('Passagem quebrada: ' + corta(prefixo + rel, 80) + ' não passa no validador');
    } else if (dp && (r.contrato === 'caixa' || [ONTEM, D, V.semanaISO(D)].some(x => rel.includes(x)))) {
      passagens.push({ de: dp[0], para: dp[1], arquivo: prefixo + rel, validador: 'ok', detalhe: '' });
    }
  });
}
confere(PRIV, '');
confere(path.join(SITE, 'fdm'), 'fdm/');

/* ---------- limpeza do relacionamento (retenção) ---------- */
const limpeza = [];
{
  const dias = ((config.retencao || {}).relacionamentoDias) || 30, limite = maisDias(D, -dias), rel = path.join(PRIV, 'relacionamento');
  if (fs.existsSync(rel)) fs.readdirSync(rel).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && d < limite).forEach(d => {
    if (A.limpar) fs.rmSync(path.join(rel, d), { recursive: true, force: true });
    limpeza.push('relacionamento/' + d + '/' + (A.limpar ? ' apagada' : ' passou de ' + dias + ' dias (rode com --limpar)'));
  });
}

/* ---------- o dia do painel ---------- */
// prévia da pauta: o manha.cjs numa cópia leve (tools, data, kit do dia se existir e pauta do dia), sem tocar no repositório
let postar = [], previa = '';
{
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'fdm-painel-'));
  try {
    fs.mkdirSync(path.join(T, 'pauta'));
    ['tools', 'data'].forEach(d => fs.cpSync(path.join(SITE, d), path.join(T, d), { recursive: true }));
    if (fs.existsSync(path.join(SITE, 'pauta', D))) fs.cpSync(path.join(SITE, 'pauta', D), path.join(T, 'pauta', D), { recursive: true });
    const idx = fs.readFileSync(path.join(SITE, 'data/index.js'), 'utf8').match(/"n":\s*(\d+)[^}]*"date":\s*"(\d{4}-\d{2}-\d{2})"/);
    if (idx && idx[2] === D && fs.existsSync(path.join(SITE, 'kit', 'ed' + idx[1]))) fs.mkdirSync(path.join(T, 'kit'), { recursive: true }), fs.cpSync(path.join(SITE, 'kit', 'ed' + idx[1]), path.join(T, 'kit', 'ed' + idx[1]), { recursive: true });
    const r = run(process.execPath, [path.join(T, 'tools/pauta/manha.cjs'), T, D], T);
    const p = json(path.join(T, 'pauta', D, 'pauta.json'));
    if (r.status === 0 && p) {
      postar = (p.avisos || []).filter(a => !a.dia || a.dia === D).filter(a => a.hora && a.rede && a.rede !== 'Gravação')
        .map(a => ({ hora: a.hora, rede: a.rede, peca: corta(String(a.titulo || a.id).replace(/@/g, ''), 90) })).sort((a, b) => a.hora.localeCompare(b.hora));
      previa = idx && idx[2] === D ? 'pauta montada com o jornal de hoje' : 'prévia antes do jornal das 5h55 e da pauta das 7h20, que podem trocar o feed e as legendas';
    } else previa = 'sem prévia: ' + corta((r.stdout || r.stderr || '').split('\n').find(l => /ERRO|nada/.test(l)) || 'o manha.cjs não montou a pauta', 140);
  } catch (e) { previa = 'sem prévia: ' + e.message; }
  fs.rmSync(T, { recursive: true, force: true });
}
// gravações marcadas para o dia (avisos de Gravação com dia = hoje, inclusive dos dias adiantados)
const gravar = [];
fs.readdirSync(path.join(SITE, 'pauta')).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= D && d <= maisDias(D, 21)).forEach(d => {
  ((json(path.join(SITE, 'pauta', d, 'pauta.json')) || {}).avisos || []).filter(a => a.rede === 'Gravação' && a.dia === D && a.hora)
    .forEach(a => gravar.push({ hora: a.hora, oQue: corta(String(a.titulo || 'Gravação').replace(/@/g, '') + (d !== maisDias(D, 1) ? ' (para ' + dm(d) + ')' : ''), 120) }));
});
gravar.sort((a, b) => a.hora.localeCompare(b.hora));
// TikTok do dia ainda sem narração
{
  const p = json(path.join(SITE, 'pauta', D, 'pauta.json'));
  if (p && (p.avisos || []).some(a => a.id === 'tiktok') && !existe(path.join(SITE, 'pauta', D, 'tiktok/tiktok-narrado.mp4')))
    alertas.push('TikTok de hoje ainda sem narração: mande os áudios ou vídeos das cenas na conversa da tarefa da noite, ou ele sai mudo');
}
// aprovar: PRs abertos, plano da semana, Canal, convidados, recomendações
const aprovarPub = [], aprovarPriv = [];
const prs = gh(['repos/' + SLUG + '/pulls?state=open&per_page=20']);
(prs || []).forEach(p => { const t = 'PR ' + p.number + ' do site: ' + corta(String(p.title).replace(/@/g, ''), 80); aprovarPub.push(t); aprovarPriv.push(t + ' (' + p.html_url + ')'); });
if (fs.existsSync(path.join(SITE, 'fdm/semana'))) fs.readdirSync(path.join(SITE, 'fdm/semana')).filter(f => f.endsWith('.json')).forEach(f => {
  const s = json(path.join(SITE, 'fdm/semana', f)); if (s && s.status === 'aguardando') { aprovarPub.push('Plano da semana ' + s.semana); aprovarPriv.push('Plano da semana ' + s.semana + ' (fdm/semana/' + f + ')'); }
});
[V.semanaISO(D), V.semanaISO(maisDias(D, 7))].forEach(w => {
  const c = json(path.join(PRIV, 'canal', w + '.json')); if (!c) return;
  const r = (c.mensagens || []).filter(m => m.status === 'rascunho').length;
  if (r) { aprovarPub.push('Canal da semana ' + w + ': ' + plural(r, 'rascunho', 'rascunhos')); aprovarPriv.push('Canal da semana ' + w + ': ' + plural(r, 'rascunho', 'rascunhos') + ' (canal/' + w + '.json)'); }
  if ((c.mensagens || []).some(m => m.oferta) && !((config.canal || {}).regraLinkConfirmada)) { const t = 'Confirmar a regra de link do Canal antes da primeira oferta'; if (!aprovarPub.includes(t)) { aprovarPub.push(t); aprovarPriv.push(t + ' (config.json > canal.regraLinkConfirmada)'); } }
});
{
  const cv = ((json(path.join(PRIV, 'convidados.json')) || {}).convidados || []).filter(c => c.situacao === 'proposto');
  if (cv.length) { aprovarPub.push(plural(cv.length, 'convidado de Live para aprovar', 'convidados de Live para aprovar')); aprovarPriv.push('Convidados de Live para aprovar: ' + cv.map(c => c.nome).join(', ')); }
  const rc = ((json(path.join(PRIV, 'desempenho/recomendacoes.json')) || {}).recomendacoes || []).filter(r => r.status === 'proposta');
  if (rc.length) { aprovarPub.push(plural(rc.length, 'recomendação de desempenho', 'recomendações de desempenho')); aprovarPriv.push('Recomendações de desempenho: ' + rc.map(r => r.id + ' ' + corta(r.oQue, 60)).join('; ')); }
}
// responder: rascunhos do Relacionamento ainda não enviados
const responder = [];
{
  const rel = path.join(PRIV, 'relacionamento');
  if (fs.existsSync(rel)) fs.readdirSync(rel).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().forEach(d =>
    fs.readdirSync(path.join(rel, d)).filter(f => /^\d{2}\.json$/.test(f)).forEach(f => {
      const r = json(path.join(rel, d, f)); if (r && r.status === 'rascunho') responder.push(`${r.rede}, ${r.origem}: ${corta(r.interpretacao, 90)} (relacionamento/${d}/${f})`);
    }));
}
// prazos: Agenda de Eventos (pelo agente) nos próximos 7 dias e plantões nos próximos 3
const prazos = [];
if (A.prazos) {
  const p = json(A.prazos);
  if (!Array.isArray(p)) avisosGerais.push('o arquivo de prazos não abriu');
  else p.filter(x => x && /^\d{4}-\d{2}-\d{2}$/.test(x.data) && x.data >= D && x.data <= maisDias(D, 7)).sort((a, b) => a.data.localeCompare(b.data))
    .forEach(x => prazos.push(`${dm(x.data)}: ${corta(x.evento, 80)}${x.acao ? ', ' + corta(x.acao, 80) : ''}`));
}
((plano.plantao || {}).eventos || []).filter(e => e.dia >= D && e.dia <= maisDias(D, 3)).forEach(e => prazos.push(`${dm(e.dia)}: plantão ${e.id} às ${e.hora} (${corta(e.evento, 70)})`));
// tamanho do site (o GitHub Pages aceita até 1 GB)
{
  const t = git(SITE, ['ls-tree', '-r', '-l', 'HEAD']);
  if (t) { const mb = Math.round(t.split('\n').reduce((s, l) => s + (parseInt(l.split(/\s+/)[3], 10) || 0), 0) / 1048576); if (mb > 800) alertas.push(`Site com ${mb} MB: o GitHub Pages aceita até 1 GB (README, Problemas conhecidos)`); }
}
// último deploy do site
{
  const ult = pages.find(r => r.status === 'completed' && r.conclusion !== 'cancelled' && r.conclusion !== 'skipped');
  if (ult && ult.conclusion !== 'success') alertas.push('O último deploy do site falhou (' + ult.head_sha.slice(0, 7) + '): confira o Pages no GitHub');
}
const NOME = { jornal: 'Jornal (5h55)', pauta: 'Pauta (7h20)', noite: 'Noite (18h21)', plantao: 'Plantão', revisao: 'Revisão semanal', 'radar-eventos': 'Radar de eventos', canal: 'Agenda do Canal', painel: 'Painel', outra: 'Outra tarefa' };
alertas.unshift(...execucoes.filter(x => x.resultado === 'falhou' || x.resultado === 'nao_rodou').map(x => `${NOME[x.fase] || x.fase} de ontem: ${x.resultado === 'falhou' ? 'falhou' : 'não rodou'} (detalhe no estado, no privado)`));

/* ---------- gravar ---------- */
const estado = { contrato: 'estado', versao: 1, agente: 'fdm-supervisionar', gerado: agoraSP(), data: ONTEM, execucoes, passagens };
const publico = {
  contrato: 'painel-publico', versao: 1, agente: 'fdm-supervisionar', gerado: agoraSP(), data: D,
  postar, gravar, aprovar: aprovarPub, responder: responder.length, prazos: prazos.length,
  execucoes: execucoes.map(x => ({ tarefa: NOME[x.fase] || x.fase, resultado: x.resultado })),
  alertas: alertas.map(a => corta(a, 160))
};
const RES = { ok: 'ok', parcial: 'parcial', falhou: 'falhou', nao_rodou: 'não rodou', rodando: 'rodando' };
const lista = (itens, vazio) => itens.length ? itens.map(x => '- ' + x).join('\n') : '- ' + vazio;
const md = [
  `# Painel de ${dma(D)}`, '',
  `Gerado às ${publico.gerado.slice(11, 16)} pelo Supervisor. Estado da véspera em estado/${ONTEM}.json.`, '',
  '## Postar hoje', `(${previa})`, '', lista(postar.map(p => `${p.hora} ${p.rede}: ${p.peca}`), 'nada na pauta'), '',
  '## Gravar', lista(gravar.map(g => `${g.hora} ${g.oQue}`), 'nada marcado ainda; o roteiro da gravação de amanhã chega com a tarefa das 18h21'), '',
  '## Aprovar', lista(aprovarPriv, 'nada esperando você'), '',
  '## Responder', lista(responder, 'nenhum rascunho pendente'), '',
  '## Prazos', lista(prazos, A.prazos ? 'nada nos próximos 7 dias' : 'Agenda de Eventos não lida nesta execução'), '',
  '## Execuções de ontem', lista(execucoes.map(x => `${NOME[x.fase] || x.fase}: ${RES[x.resultado]}${x.erro ? ' (' + x.erro + ')' : ''}${x.avisos.length ? '; ' + x.avisos.join('; ') : ''}`), 'nenhuma execução esperada'), '',
  '## Alertas', lista(alertas, 'nenhum'),
].concat(limpeza.length ? ['', '## Limpeza', lista(limpeza, '')] : [], avisosGerais.length ? ['', '## Avisos do Supervisor', lista(avisosGerais, '')] : []).join('\n') + '\n';

fs.mkdirSync(path.join(PRIV, 'estado'), { recursive: true });
fs.mkdirSync(path.join(PRIV, 'painel'), { recursive: true });
fs.mkdirSync(A.saida, { recursive: true });
const fEstado = path.join(PRIV, 'estado', ONTEM + '.json'), fPainel = path.join(PRIV, 'painel', D + '.md'), fHoje = path.join(A.saida, 'hoje.json');
fs.writeFileSync(fEstado, JSON.stringify(estado, null, 2) + '\n');
fs.writeFileSync(fPainel, md);
fs.writeFileSync(fHoje, JSON.stringify(publico, null, 2) + '\n');
const ruins = [fEstado, fPainel, fHoje].map(f => [f, V.validarArquivo(f)]).filter(([, r]) => r && r.erros.length);
if (ruins.length) erro('o que o Supervisor gravou não passa no validador:\n' + ruins.map(([f, r]) => '  ' + f + ': ' + r.erros.join('; ')).join('\n'));

/* ---------- publicar ---------- */
const publicado = [];
if (A.publicar) {
  // privado: estado, painel e limpeza, direto no main (repositório só de dados)
  const alvos = ['estado', 'painel', 'relacionamento'].filter(d => fs.existsSync(path.join(PRIV, d)) || git(PRIV, ['ls-files', d]));
  if (git(PRIV, ['add', '-A', '--'].concat(alvos)) === null) erro('git add no privado falhou');
  if (git(PRIV, ['diff', '--cached', '--name-only'])) {
    if (git(PRIV, ['commit', '-q', '-m', 'Painel de ' + D]) === null) erro('commit no privado falhou (identidade do git? veja o cabeçalho deste script)');
    let ok = git(PRIV, ['push', '-q', 'origin', 'HEAD:main']) !== null;
    if (!ok) { git(PRIV, ['pull', '-q', '--rebase', 'origin', 'main']); ok = git(PRIV, ['push', '-q', 'origin', 'HEAD:main']) !== null; }
    if (!ok) erro('push do privado recusado duas vezes: ' + (run('git', ['push', 'origin', 'HEAD:main'], PRIV).stderr || '').trim().slice(-300));
    publicado.push('privado ' + git(PRIV, ['rev-parse', '--short', 'HEAD']));
  } else publicado.push('privado sem mudança');
  // público: hoje.json no ramo painel, sem tocar no main nem na pasta de trabalho
  const pai = run('git', ['fetch', '-q', '--depth', '1', 'origin', 'painel'], SITE).status === 0 ? git(SITE, ['rev-parse', 'FETCH_HEAD']) : null;
  const blob = git(SITE, ['hash-object', '-w', fHoje]);
  const arvore = blob && git(SITE, ['mktree'], '100644 blob ' + blob + '\thoje.json\n');
  const novo = arvore && git(SITE, ['commit-tree', arvore].concat(pai ? ['-p', pai] : [], ['-m', 'Painel de ' + D]));
  if (!novo) erro('não consegui montar o commit do ramo painel (identidade do git? veja o cabeçalho deste script)');
  let r = run('git', ['push', '-q', 'origin', novo + ':refs/heads/painel'], SITE);
  if (r.status !== 0) { // alguém empurrou no meio: refaz em cima do novo topo, uma vez
    const pai2 = run('git', ['fetch', '-q', '--depth', '1', 'origin', 'painel'], SITE).status === 0 ? git(SITE, ['rev-parse', 'FETCH_HEAD']) : null;
    const novo2 = git(SITE, ['commit-tree', arvore].concat(pai2 ? ['-p', pai2] : [], ['-m', 'Painel de ' + D]));
    r = run('git', ['push', '-q', 'origin', novo2 + ':refs/heads/painel'], SITE);
  }
  if (r.status !== 0) erro('push do ramo painel recusado: ' + (r.stderr || '').trim().slice(-300));
  publicado.push('ramo painel ' + git(SITE, ['rev-parse', '--short', novo]));
}

/* ---------- resumo ---------- */
console.log('PRONTO');
console.log(`Painel de ${dma(D)} (${previa})`);
console.log('Postar: ' + (postar.length ? postar.map(p => `${p.hora} ${p.rede}`).join(', ') : 'nada na pauta'));
console.log('Gravar: ' + (gravar.length ? gravar.map(g => `${g.hora} ${g.oQue}`).join('; ') : 'nada marcado'));
console.log('Aprovar: ' + (aprovarPub.length ? aprovarPub.join('; ') : 'nada'));
console.log('Responder: ' + responder.length + '. Prazos: ' + prazos.length);
console.log('Ontem: ' + (execucoes.map(x => `${NOME[x.fase] || x.fase} ${RES[x.resultado]}`).join(', ') || 'nada esperado'));
console.log('Alertas: ' + (alertas.length ? alertas.join(' | ') : 'nenhum'));
if (limpeza.length) console.log('Limpeza: ' + limpeza.join('; '));
if (avisosGerais.length) console.log('AVISOS:\n  ' + avisosGerais.join('\n  '));
console.log('Arquivos: ' + [fEstado, fPainel, fHoje].join(', '));
if (publicado.length) console.log('Publicado: ' + publicado.join(', '));
