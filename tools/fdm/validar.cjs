#!/usr/bin/env node
/* Validador dos arquivos de passagem dos agentes da Fonte de Mana. Contratos em tools/fdm/CONTRATOS.md.
   Uso:
     node tools/fdm/validar.cjs <arquivo>    confere um arquivo (o contrato vem do cabeçalho; caixa/entrada.jsonl e painel/*.md pelo caminho)
     node tools/fdm/validar.cjs <pasta>      confere todos os arquivos de passagem da pasta (fdm/ do site, o ramo painel ou a raiz do repositório privado)
     node tools/fdm/validar.cjs --teste      autoteste: exemplos, modelo do repositório privado e casos que precisam falhar
   O próximo agente só lê um arquivo depois que este validador sai 0. Saída 0 com "RESULTADO: tudo certo", 1 com os erros.
   Não altera nada. Não guarda dado nenhum: vale para o repositório público e para o privado. */
'use strict';
const fs = require('fs'), path = require('path');

const SITE = path.resolve(__dirname, '../..');
const SEPS = [' · ', ' – ', ' — ', '—'];
const AGENTES = ['fdm-analisar', 'fdm-planejar', 'fdm-aprender', 'fdm-canal', 'fdm-criar', 'fdm-relacionar', 'fdm-montar', 'fdm-supervisionar', 'fdm-orquestrar', 'paulo'];
const PUBLICOS = ['semana', 'radar', 'briefs', 'peca', 'painel-publico'];
const REDES = ['instagram', 'stories', 'tiktok', 'threads', 'site', 'canal', 'live'];
const TIPOS_CANAL = ['alerta', 'enquete', 'onde-jogar', 'achados', 'aviso-live', 'outro'];
const RESULTADOS = ['ok', 'parcial', 'falhou', 'nao_rodou', 'rodando'];
const FASES = ['jornal', 'pauta', 'noite', 'narracao', 'revisao', 'plantao', 'radar-eventos', 'painel', 'canal', 'performance', 'estrategia', 'geracao', 'operador', 'relacionamento', 'outra'];
// campos que denunciam dado privado; não podem aparecer em arquivo público
const CHAVES_PRIVADAS = new Set(['seguidores', 'ganhos', 'gasto', 'gastos', 'alcance', 'views', 'visualizacoes', 'impressoes', 'metricas', 'curtidas', 'comentarios', 'salvos', 'contato', 'transcricao', 'perfil']);
// campos fora da conferência de texto (links, caminhos, mensagens de erro copiadas e a fala do seguidor como veio)
const SEM_TEXTO = new Set(['u', 'url', 'link', 'ref', 'erro', 'avisos', 'detalhe', 'midia', 'transcricao']);
// fontes que valem sozinhas (tools/REGRAS.md, Fatos e fontes); por tipo, as que valem sozinhas só para aquele dado
const PRIMARIAS = ['magic.wizards.com', 'wpn.wizards.com', 'magic.gg', 'ligamagic.com.br'];
const PRIMARIAS_POR_TIPO = { preco: ['mtgstocks.com', 'scryfall.com'], carta: ['scryfall.com'], combo: ['commanderspellbook.com'], deck: ['edhrec.com', 'edhrecstatic.com'] };
const CONFIG_PADRAO = {
  canal: { regraLinkConfirmada: false, maxOfertasSemana: 3, uteisPorOferta: 2, categorias: ['playmat', 'dados', 'contadores', 'tokens', 'deckbox', 'mochila'], lojas: ['shopee', 'amazon'] },
  retencao: { relacionamentoDias: 30 }
};

/* ---------- utilidades ---------- */
const ehData = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T12:00:00Z')) && new Date(s + 'T12:00:00Z').toISOString().slice(0, 10) === s;
const ehHora = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const ehGerado = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?-03:00$/.test(s) && ehData(s.slice(0, 10));
const ehTexto = s => typeof s === 'string' && s.trim().length > 0;
const ehLink = s => typeof s === 'string' && /^https:\/\/\S+$/.test(s);
const ehInteiro = (n, min) => Number.isInteger(n) && (min === undefined || n >= min);
const ehNumeroOuNulo = n => n === null || (typeof n === 'number' && Number.isFinite(n));
const lista = v => Array.isArray(v) ? v : [];
const maisDias = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const hostDe = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const doDominio = (h, ds) => !!h && ds.some(d => h === d || h.endsWith('.' + d));
const hojeSP = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

// semana ISO (segunda a domingo) de uma data AAAA-MM-DD, no formato AAAA-Www
function semanaISO(d) {
  const t = new Date(d + 'T12:00:00Z');
  t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 6) % 7 + 3); // quinta da mesma semana
  const ano = t.getUTCFullYear(), jan4 = new Date(Date.UTC(ano, 0, 4, 12));
  const n = 1 + Math.round(((t - jan4) / 864e5 - 3 + (jan4.getUTCDay() + 6) % 7) / 7);
  return ano + '-W' + String(n).padStart(2, '0');
}
// segunda-feira da semana AAAA-Www
function segundaDaSemana(s) {
  const m = /^(\d{4})-W(\d{2})$/.exec(s || ''); if (!m) return null;
  const jan4 = new Date(Date.UTC(+m[1], 0, 4, 12));
  const seg = maisDias(jan4.toISOString().slice(0, 10), -((jan4.getUTCDay() + 6) % 7) + (+m[2] - 1) * 7);
  return semanaISO(seg) === s ? seg : null;
}

function cadaTexto(v, fn, chave = '', cam = '') {
  if (typeof v === 'string') { if (!SEM_TEXTO.has(chave)) fn(v, cam || '(raiz)'); return; }
  if (Array.isArray(v)) return v.forEach((x, i) => cadaTexto(x, fn, chave, cam + '[' + i + ']'));
  if (v && typeof v === 'object') Object.keys(v).forEach(k => cadaTexto(v[k], fn, k, cam ? cam + '.' + k : k));
}
function cadaChave(v, fn, cam = '') {
  if (Array.isArray(v)) v.forEach((x, i) => cadaChave(x, fn, cam + '[' + i + ']'));
  else if (v && typeof v === 'object') Object.keys(v).forEach(k => { const c = cam ? cam + '.' + k : k; fn(k, c); cadaChave(v[k], fn, c); });
}
const ARROBA = () => /(^|[^\w@./])@([A-Za-z0-9_](?:[A-Za-z0-9_.]*[A-Za-z0-9_])?)/g;
function arrobas(s) { const out = [], re = ARROBA(); let m; while ((m = re.exec(String(s || '')))) out.push(m[2]); return out; }

let ISCA = null, ISCA_ERRO = '';
function padroesIsca() {
  if (ISCA) return ISCA;
  try { ISCA = lista((JSON.parse(fs.readFileSync(path.join(SITE, 'tools/conteudo/plano.json'), 'utf8')).isca || {}).padroes).map(x => new RegExp(x, 'im')); }
  catch (e) { ISCA = []; ISCA_ERRO = 'plano.json ilegível para conferir isca: ' + e.message; }
  return ISCA;
}
function semIsca(pares, E) {
  const res = padroesIsca(); if (ISCA_ERRO) E.push(ISCA_ERRO);
  pares.forEach(([cam, t]) => res.forEach(re => { const m = String(t || '').match(re); if (m) E.push(`${cam}: isca de engajamento ("${m[0].trim()}"); troque por pergunta aberta (plano.json > isca)`); }));
}
function textoLimpo(o, E) {
  cadaTexto(o, (s, cam) => {
    const sep = SEPS.find(x => s.includes(x));
    if (sep) E.push(`${cam}: separador proibido "${sep}"`);
    if (/Gerado pelo Claude/i.test(s)) E.push(`${cam}: "Gerado pelo Claude" não pode aparecer`);
  });
}
function guardaPublico(o, E) {
  cadaChave(o, (k, cam) => { if (CHAVES_PRIVADAS.has(k.toLowerCase())) E.push(`${cam}: campo de dado privado no repositório público (vai para o repositório privado)`); });
  const ok = new Set(['fontedemana'].concat(lista(o.creditos).map(c => String(c).replace(/^@/, '').toLowerCase())));
  cadaTexto(o, (s, cam) => arrobas(s).forEach(a => { if (!ok.has(a.toLowerCase())) E.push(`${cam}: @${a} no repositório público (só @fontedemana ou quem está em "creditos")`); }));
}
function fontes(v, cam, E, obrigatoria) {
  if (!Array.isArray(v)) return E.push(cam + ' precisa ser lista de {t, u}');
  if (obrigatoria && !v.length) E.push(cam + ' precisa de pelo menos uma fonte');
  v.forEach((f, i) => { if (!f || !ehTexto(f.t) || !ehLink(f.u)) E.push(`${cam}[${i}] precisa de t (nome) e u (link https)`); });
}
function unico(ids, id, cam, E) { if (!ehTexto(id)) E.push(cam + '.id faltando'); else if (ids.has(id)) E.push(cam + ': id repetido ' + id); else ids.add(id); }
function naSemana(d, de, cam, E) { if (!ehData(d) || !de || d < de || d > maisDias(de, 6)) E.push(`${cam}: data ${d} fora da semana (${de} a ${de ? maisDias(de, 6) : '?'})`); }

/* ---------- contratos ---------- */
const C = {};

C.semana = (o, E) => {
  if (!/^\d{4}-W\d{2}$/.test(o.semana || '')) E.push('semana precisa estar no formato AAAA-Www');
  const de = segundaDaSemana(o.semana);
  if (o.de !== de) E.push('de precisa ser a segunda-feira da semana ' + o.semana + (de ? ' (' + de + ')' : ''));
  if (de && o.ate !== maisDias(de, 6)) E.push('ate precisa ser o domingo, ' + maisDias(de, 6));
  if (!['rascunho', 'aguardando', 'aprovado', 'recusado'].includes(o.status)) E.push('status precisa ser rascunho, aguardando, aprovado ou recusado');
  const mud = new Set();
  lista(o.mudancas).forEach((m, i) => { unico(mud, m && m.id, 'mudancas[' + i + ']', E); if (!m || !ehTexto(m.oQue) || !ehTexto(m.motivo)) E.push(`mudancas[${i}] precisa de oQue e motivo`); });
  if (o.status === 'aprovado') {
    const a = o.aprovacao;
    if (!a || !ehGerado(a.em) || !Array.isArray(a.itens) || !a.itens.length) E.push('status aprovado precisa de aprovacao {em, itens} com o ok do Paulo');
    else a.itens.forEach(x => { if (x !== 'plano' && !mud.has(x)) E.push('aprovacao.itens: "' + x + '" não é "plano" nem id de mudanca'); });
  } else if (o.status !== 'recusado' && o.aprovacao != null) E.push('aprovacao só existe depois do ok do Paulo (status aprovado)');
  if (!Array.isArray(o.dias) || o.dias.length !== 7) E.push('dias precisa ter 7 itens, de segunda a domingo');
  const ids = new Set();
  lista(o.dias).forEach((d, i) => {
    const cam = 'dias[' + i + ']';
    if (de && d.data !== maisDias(de, i)) E.push(cam + '.data precisa ser ' + maisDias(de, i));
    if (!ehTexto(d.pilar) || !ehTexto(d.tema)) E.push(cam + ' precisa de pilar e tema');
    if (typeof d.rosto !== 'boolean') E.push(cam + '.rosto precisa ser true ou false');
    if (d.plantao != null && !ehTexto(d.plantao)) E.push(cam + '.plantao precisa ser null ou o id do plantão');
    if (d.site != null && !ehTexto(d.site)) E.push(cam + '.site precisa ser null ou o que vai no site');
    if (!Array.isArray(d.pecas)) E.push(cam + '.pecas precisa ser lista');
    lista(d.pecas).forEach((p, j) => {
      const cp = cam + '.pecas[' + j + ']';
      unico(ids, p && p.id, cp, E);
      if (!REDES.includes(p.rede)) E.push(cp + '.rede fora da lista: ' + p.rede);
      if (!ehTexto(p.formato) || !ehHora(p.hora) || !ehTexto(p.resumo)) E.push(cp + ' precisa de formato, hora (HH:MM) e resumo');
    });
  });
  lista(o.lives).forEach((l, i) => {
    const cam = 'lives[' + i + ']';
    naSemana(l.data, de, cam, E);
    if (!ehHora(l.hora) || !ehTexto(l.tema)) E.push(cam + ' precisa de hora e tema');
    if (l.convidado != null && l.anunciado !== true) E.push(cam + ': convidado só aparece aqui depois de anunciado (antes, fica em convidados.json, no privado)');
  });
  lista(o.canal).forEach((c, i) => { naSemana(c.data, de, 'canal[' + i + ']', E); if (!TIPOS_CANAL.includes(c.tipo)) E.push(`canal[${i}].tipo fora da lista: ${c.tipo}`); });
};

C.radar = (o, E) => {
  if (!ehData(o.data)) E.push('data faltando');
  if (!Array.isArray(o.itens)) return E.push('itens precisa ser lista');
  const TIPOS = ['noticia', 'rumor', 'lore', 'combo', 'evento', 'ilustrador', 'regra', 'preco', 'carta', 'deck', 'outro'], ids = new Set();
  o.itens.forEach((x, i) => {
    const cam = 'itens[' + i + ']';
    unico(ids, x.id, cam, E);
    if (!TIPOS.includes(x.tipo)) E.push(cam + '.tipo fora da lista: ' + x.tipo);
    if (!ehTexto(x.titulo) || !ehTexto(x.resumo)) E.push(cam + ' precisa de titulo e resumo');
    if (!['FATO', 'RUMOR', 'DESEJO'].includes(x.rotulo)) return E.push(cam + '.rotulo precisa ser FATO, RUMOR ou DESEJO');
    fontes(x.fontes, cam + '.fontes', E, x.rotulo !== 'DESEJO');
    if (x.rotulo === 'FATO') {
      if (x.tipo === 'rumor') E.push(cam + ': tipo rumor não pode ter rótulo FATO');
      const fs_ = lista(x.fontes), aceitas = PRIMARIAS.concat(PRIMARIAS_POR_TIPO[x.tipo] || []);
      const primaria = fs_.some(f => doDominio(hostDe(f && f.u), aceitas)) || (x.tipo === 'evento' && x.primaria === 'loja');
      if (!primaria && new Set(fs_.map(f => hostDe(f && f.u))).size < 2) E.push(cam + ': FATO precisa de fonte primária ou de duas fontes independentes; com uma só, é RUMOR');
    }
    if (x.rotulo === 'RUMOR' && (!ehTexto(x.pista) || !ehTexto(x.contra))) E.push(cam + ': RUMOR precisa de pista e contra (o contra-argumento)');
  });
};

C.briefs = (o, E, ctx) => {
  if (!ehData(o.data)) E.push('data faltando');
  else if (o.semana !== semanaISO(o.data)) E.push('semana precisa ser ' + semanaISO(o.data));
  if (!ehTexto(o.pilar) || !ehTexto(o.tema) || !ehTexto(o.forca)) E.push('precisa de pilar, tema e forca (a força do dia)');
  if (typeof o.rosto !== 'boolean') E.push('rosto precisa ser true ou false');
  if (!Array.isArray(o.pecas) || !o.pecas.length) return E.push('pecas precisa ter pelo menos uma peça');
  const radar = ctx.irmao('radar.json'), doRadar = radar ? new Map(lista(radar.itens).map(x => [x.id, x])) : null, ids = new Set();
  o.pecas.forEach((p, i) => {
    const cam = 'pecas[' + i + ']';
    unico(ids, p.id, cam, E);
    if (!REDES.includes(p.rede)) E.push(cam + '.rede fora da lista: ' + p.rede);
    if (!ehTexto(p.formato) || !ehHora(p.hora) || !ehTexto(p.gancho)) E.push(cam + ' precisa de formato, hora (HH:MM) e gancho');
    if (!Array.isArray(p.pontos) || !p.pontos.length || !p.pontos.every(ehTexto)) E.push(cam + '.pontos precisa de pelo menos um ponto');
    fontes(p.fontes, cam + '.fontes', E, false);
    if (p.cuidado != null && !ehTexto(p.cuidado)) E.push(cam + '.cuidado precisa ser texto');
    lista(p.radar).forEach(r => {
      if (!doRadar) return;
      const x = doRadar.get(r);
      if (!x) E.push(`${cam}.radar: "${r}" não existe no radar.json do dia`);
      else if (x.rotulo !== 'FATO' && !ehTexto(p.cuidado)) E.push(`${cam}: usa ${x.rotulo} do radar ("${r}") e precisa de cuidado dizendo como rotular`);
    });
  });
};

C.peca = (o, E, ctx) => {
  if (!ehData(o.data)) E.push('data faltando');
  if (!ehTexto(o.id) || !ehTexto(o.brief)) E.push('precisa de id e brief (o id da peça no briefs.json)');
  if (!REDES.includes(o.rede)) E.push('rede fora da lista: ' + o.rede);
  if (!ehTexto(o.formato) || !ehHora(o.hora)) E.push('precisa de formato e hora (HH:MM)');
  const t = o.textos || {}, pares = [];
  if (t.legenda != null) { if (!ehTexto(t.legenda)) E.push('textos.legenda precisa ser texto'); else pares.push(['textos.legenda', t.legenda]); }
  if (t.comentario != null) { if (!ehTexto(t.comentario)) E.push('textos.comentario precisa ser texto'); else pares.push(['textos.comentario', t.comentario]); }
  ['telas', 'falas', 'threads'].forEach(k => {
    if (t[k] == null) return;
    if (!Array.isArray(t[k]) || !t[k].every(ehTexto)) E.push(`textos.${k} precisa ser lista de textos`);
    else t[k].forEach((s, i) => pares.push([`textos.${k}[${i}]`, s]));
  });
  if (!pares.length) E.push('textos precisa de pelo menos um entre legenda, comentario, telas, falas e threads');
  semIsca(pares, E);
  if (!Array.isArray(o.midia)) E.push('midia precisa ser lista (pode ser vazia)');
  lista(o.midia).forEach((m, i) => { if (typeof m !== 'string' || !/^pauta\/\d{4}-\d{2}-\d{2}\//.test(m) || m.includes('..')) E.push(`midia[${i}]: a mídia fica em pauta/AAAA-MM-DD/ (com a limpeza de 7 dias), nunca em fdm/`); });
  fontes(o.fontes, 'fontes', E, false);
  if (o.creditos != null && (!Array.isArray(o.creditos) || !o.creditos.every(c => /^@[A-Za-z0-9_.]+$/.test(c)))) E.push('creditos precisa ser lista de @ (artistas e criadores creditados no post)');
  const briefs = ctx.irmao('../briefs.json');
  if (briefs && !lista(briefs.pecas).some(p => p.id === o.brief)) E.push(`brief "${o.brief}" não existe no briefs.json do dia`);
};

C['painel-publico'] = (o, E) => {
  if (!ehData(o.data)) E.push('data faltando');
  lista(o.postar).forEach((p, i) => { if (!ehHora(p.hora) || !ehTexto(p.rede) || !ehTexto(p.peca)) E.push(`postar[${i}] precisa de hora, rede e peca`); });
  lista(o.gravar).forEach((g, i) => { if (!ehHora(g.hora) || !ehTexto(g.oQue)) E.push(`gravar[${i}] precisa de hora e oQue`); });
  ['postar', 'gravar', 'aprovar', 'execucoes', 'alertas'].forEach(k => { if (!Array.isArray(o[k])) E.push(k + ' precisa ser lista (pode ser vazia)'); });
  lista(o.aprovar).forEach((a, i) => { if (!ehTexto(a)) E.push(`aprovar[${i}] precisa ser texto`); });
  if (!ehInteiro(o.responder, 0) || !ehInteiro(o.prazos, 0)) E.push('responder e prazos são só contagens (inteiros), sem nome nem texto');
  lista(o.execucoes).forEach((x, i) => { if (!ehTexto(x.tarefa) || !RESULTADOS.includes(x.resultado)) E.push(`execucoes[${i}] precisa de tarefa e resultado (${RESULTADOS.join(', ')})`); if (x.erro !== undefined) E.push(`execucoes[${i}]: o texto do erro fica só no estado, no privado`); });
  lista(o.alertas).forEach((a, i) => { if (!ehTexto(a) || a.length > 160) E.push(`alertas[${i}] precisa ser texto de até 160 caracteres`); });
};

C.estado = (o, E) => {
  if (!ehData(o.data)) E.push('data faltando');
  if (!Array.isArray(o.execucoes)) E.push('execucoes precisa ser lista');
  lista(o.execucoes).forEach((x, i) => {
    const cam = 'execucoes[' + i + ']';
    if (!FASES.includes(x.fase)) E.push(cam + '.fase fora da lista: ' + x.fase);
    if (!ehTexto(x.tarefa)) E.push(cam + '.tarefa faltando (nome da tarefa agendada ou "sob demanda")');
    if (!RESULTADOS.includes(x.resultado)) E.push(cam + '.resultado precisa ser ' + RESULTADOS.join(', '));
    ['inicio', 'fim'].forEach(k => { if (x[k] != null && !ehGerado(x[k])) E.push(`${cam}.${k} precisa ser null ou data e hora de São Paulo`); });
    if (ehGerado(x.inicio) && ehGerado(x.fim) && Date.parse(x.fim) < Date.parse(x.inicio)) E.push(cam + ': fim antes do início');
    if (x.resultado === 'falhou' && !ehTexto(x.erro)) E.push(cam + ': resultado falhou precisa do erro exato');
    if (x.resultado === 'ok' && x.erro != null) E.push(cam + ': resultado ok não tem erro (use parcial e avisos)');
    if (!Array.isArray(x.evidencias)) E.push(cam + '.evidencias precisa ser lista');
    lista(x.evidencias).forEach((v, j) => { if (!['commit', 'arquivo', 'deploy', 'mensagem', 'tarefa'].includes(v.tipo) || !ehTexto(v.ref) || typeof v.ok !== 'boolean') E.push(`${cam}.evidencias[${j}] precisa de tipo (commit, arquivo, deploy, mensagem ou tarefa), ref e ok`); });
    if (x.avisos != null && !Array.isArray(x.avisos)) E.push(cam + '.avisos precisa ser lista');
  });
  lista(o.passagens).forEach((p, i) => {
    const cam = 'passagens[' + i + ']';
    if (!ehTexto(p.de) || !ehTexto(p.para) || !ehTexto(p.arquivo)) E.push(cam + ' precisa de de, para e arquivo');
    if (!['ok', 'falhou', 'ausente'].includes(p.validador)) E.push(cam + '.validador precisa ser ok, falhou ou ausente');
    if (p.validador !== 'ok' && !ehTexto(p.detalhe)) E.push(cam + ': passagem quebrada precisa de detalhe');
  });
};

C.relacionamento = (o, E, ctx) => {
  if (!ehData(o.data)) E.push('data faltando');
  if (typeof o.id !== 'string' || !/^\d{4}-\d{2}-\d{2}-\d{2}$/.test(o.id) || o.id.slice(0, 10) !== o.data) E.push('id precisa ser AAAA-MM-DD-NN, com a data do arquivo');
  if (!['instagram', 'tiktok', 'threads', 'canal', 'youtube', 'outra'].includes(o.rede)) E.push('rede fora da lista: ' + o.rede);
  if (!['comentario', 'dm', 'mencao', 'resposta', 'outra'].includes(o.origem)) E.push('origem precisa ser comentario, dm, mencao, resposta ou outra');
  ['post', 'transcricao', 'interpretacao', 'rascunho'].forEach(k => { if (!ehTexto(o[k])) E.push(k + ' faltando'); });
  if (o.alternativa != null && !ehTexto(o.alternativa)) E.push('alternativa precisa ser null ou texto');
  if (!['rascunho', 'enviada', 'descartada'].includes(o.status)) E.push('status precisa ser rascunho, enviada (o Paulo mandou) ou descartada');
  if (o.caixa != null && !ehTexto(o.caixa)) E.push('caixa precisa ser null ou o id da linha em caixa/entrada.jsonl');
  ['transcricao', 'interpretacao', 'rascunho', 'alternativa'].forEach(k => arrobas(o[k]).forEach(a => { if (a.toLowerCase() !== 'fontedemana') E.push(`${k}: troque @${a} por "seguidor" (guardamos o mínimo de dado de quem escreveu)`); }));
};

C.convidados = (o, E) => {
  if (!ehData(o.data)) E.push('data faltando (dia da última atualização)');
  if (!Array.isArray(o.convidados)) return E.push('convidados precisa ser lista');
  const SIT = ['ideia', 'proposto', 'aprovado', 'abordado', 'confirmado', 'recusou', 'sem-resposta'], DEPOIS = ['abordado', 'confirmado', 'recusou', 'sem-resposta'], ids = new Set();
  o.convidados.forEach((c, i) => {
    const cam = 'convidados[' + i + ']';
    unico(ids, c.id, cam, E);
    if (!ehTexto(c.nome) || !ehTexto(c.porQue) || !ehTexto(c.tema) || !ehTexto(c.proximoPasso)) E.push(cam + ' precisa de nome, porQue, tema e proximoPasso');
    if (c.perfil != null && !/^@[A-Za-z0-9_.]+$/.test(c.perfil)) E.push(cam + '.perfil precisa ser null ou o @ público');
    if (c.fonte != null) fontes([c.fonte], cam + '.fonte', E, true);
    if (!SIT.includes(c.situacao)) E.push(cam + '.situacao precisa ser ' + SIT.join(', '));
    const a = c.abordagem;
    if (a != null && (!ehTexto(a.rascunho) || (a.enviadaEm != null && !ehData(a.enviadaEm)))) E.push(cam + '.abordagem precisa de rascunho e enviadaEm (null ou data)');
    if (a != null && ['ideia', 'proposto'].includes(c.situacao)) E.push(cam + ': abordagem só depois do ok do Paulo no convidado (situacao aprovado)');
    if (DEPOIS.includes(c.situacao) && !(a && ehData(a.enviadaEm))) E.push(`${cam}: situacao ${c.situacao} precisa de abordagem.enviadaEm (o dia em que o Paulo mandou)`);
    if (c.situacao === 'aprovado' && a && a.enviadaEm != null) E.push(cam + ': abordagem enviada, a situacao passa para abordado');
    if (!ehData(c.atualizado)) E.push(cam + '.atualizado precisa ser data');
  });
};

C.canal = (o, E, ctx) => {
  const cfg = ctx.config().canal, de = segundaDaSemana(o.semana);
  if (!de) E.push('semana precisa estar no formato AAAA-Www');
  if (!Array.isArray(o.mensagens)) return E.push('mensagens precisa ser lista');
  const ids = new Set(); let ofertas = 0, uteis = 0;
  o.mensagens.forEach((m, i) => {
    const cam = 'mensagens[' + i + ']';
    unico(ids, m.id, cam, E);
    naSemana(m.data, de, cam, E);
    if (!TIPOS_CANAL.includes(m.tipo)) E.push(cam + '.tipo fora da lista: ' + m.tipo);
    if (!ehTexto(m.texto)) E.push(cam + '.texto faltando');
    if (!['rascunho', 'aprovada', 'enviada'].includes(m.status)) E.push(cam + '.status precisa ser rascunho, aprovada ou enviada');
    if (typeof m.oferta !== 'boolean') E.push(cam + '.oferta precisa ser true ou false');
    if (m.tipo === 'enquete' && (!Array.isArray(m.opcoes) || m.opcoes.length < 2 || !m.opcoes.every(ehTexto))) E.push(cam + ': enquete precisa de pelo menos 2 opcoes');
    if (m.oferta === true) {
      ofertas++;
      if (!/#publi\b/i.test(m.texto || '')) E.push(cam + ': oferta sem #publi no texto');
      if (!Array.isArray(m.produtos) || !m.produtos.length) E.push(cam + ': oferta precisa de produtos');
      lista(m.produtos).forEach((p, j) => {
        const cp = cam + '.produtos[' + j + ']';
        if (!ehTexto(p.nome)) E.push(cp + '.nome faltando');
        if (!cfg.categorias.includes(p.categoria)) E.push(`${cp}.categoria "${p.categoria}" fora da lista (só acessório de TCG: ${cfg.categorias.join(', ')})`);
        if (!cfg.lojas.includes(p.loja)) E.push(`${cp}.loja fora da lista: ${p.loja}`);
        if (!Array.isArray(p.termos) || !p.termos.length || !p.termos.every(ehTexto)) E.push(cp + '.termos precisa dos termos de busca');
        if (!p.faixa || typeof p.faixa.min !== 'number' || typeof p.faixa.max !== 'number' || p.faixa.min <= 0 || p.faixa.min > p.faixa.max) E.push(cp + '.faixa precisa de min e max em reais (0 < min <= max)');
        if (p.link != null && !ehLink(p.link)) E.push(cp + '.link precisa ser null ou o link que o Paulo gerou');
        if (m.status !== 'rascunho' && !ehLink(p.link)) E.push(cp + ': oferta aprovada precisa do link de afiliado que o Paulo gerou no app');
      });
      if (m.status !== 'rascunho' && cfg.regraLinkConfirmada !== true) E.push(cam + ': nenhuma oferta sai antes de confirmar a regra de link em canal de transmissão (config.json > canal.regraLinkConfirmada)');
    } else if (m.oferta === false) {
      uteis++;
      if (lista(m.produtos).length) E.push(cam + ': mensagem sem oferta não leva produtos');
    }
  });
  if (ofertas > cfg.maxOfertasSemana) E.push(`${ofertas} ofertas na semana; o máximo é ${cfg.maxOfertasSemana}`);
  if (uteis < cfg.uteisPorOferta * ofertas) E.push(`${uteis} mensagens úteis para ${ofertas} ofertas; a regra é ${cfg.uteisPorOferta} úteis para cada oferta`);
  semIsca(o.mensagens.map((m, i) => ['mensagens[' + i + '].texto', m.texto]), E);
};

C.desempenho = (o, E) => {
  if (!ehData(o.data)) E.push('data faltando');
  if (!['metricool', 'vidiq', 'paulo', 'instagram', 'tiktok'].includes(o.fonte)) E.push('fonte precisa ser metricool, vidiq, paulo, instagram ou tiktok');
  if (!o.janela || !ehData(o.janela.de) || !ehData(o.janela.ate) || o.janela.de > o.janela.ate) E.push('janela precisa de de e ate (de <= ate)');
  if (!Array.isArray(o.pecas)) E.push('pecas precisa ser lista');
  lista(o.pecas).forEach((p, i) => {
    const cam = 'pecas[' + i + ']';
    if (!['instagram', 'stories', 'tiktok', 'threads', 'youtube', 'site'].includes(p.rede)) E.push(cam + '.rede fora da lista: ' + p.rede);
    if (!ehTexto(p.formato) || !ehTexto(p.titulo) || !ehData(String(p.publicado || '').slice(0, 10))) E.push(cam + ' precisa de formato, titulo e publicado (data ou data e hora)');
    if (p.pauta != null && !ehTexto(p.pauta)) E.push(cam + '.pauta precisa ser null ou a referência do aviso na pauta');
    if (!p.metricas || typeof p.metricas !== 'object' || Array.isArray(p.metricas)) E.push(cam + '.metricas precisa ser objeto');
    else Object.keys(p.metricas).forEach(k => { if (!ehNumeroOuNulo(p.metricas[k])) E.push(`${cam}.metricas.${k} precisa ser número ou null`); });
  });
  lista(o.contas).forEach((c, i) => { if (!ehTexto(c.rede) || !(c.seguidores === null || ehInteiro(c.seguidores, 0)) || !(c.ganhos === null || ehInteiro(c.ganhos))) E.push(`contas[${i}] precisa de rede, seguidores e ganhos (inteiros ou null)`); });
};

C.recomendacoes = (o, E) => {
  if (!ehData(o.data)) E.push('data faltando');
  if (!Array.isArray(o.recomendacoes)) return E.push('recomendacoes precisa ser lista');
  const ids = new Set();
  o.recomendacoes.forEach((r, i) => {
    const cam = 'recomendacoes[' + i + ']';
    unico(ids, r.id, cam, E);
    if (!['horario', 'formato', 'pilar', 'gancho', 'legenda', 'anuncio', 'outro'].includes(r.tipo)) E.push(cam + '.tipo fora da lista: ' + r.tipo);
    if (!ehTexto(r.oQue) || !ehTexto(r.porQue)) E.push(cam + ' precisa de oQue e porQue');
    if (!['alta', 'media', 'baixa'].includes(r.confianca)) E.push(cam + '.confianca precisa ser alta, media ou baixa');
    if (!['proposta', 'aprovada', 'recusada', 'aplicada'].includes(r.status)) E.push(cam + '.status precisa ser proposta, aprovada, recusada ou aplicada');
    if (r.validaAte != null && !ehData(r.validaAte)) E.push(cam + '.validaAte precisa ser null ou data');
  });
};

C.config = (o, E) => {
  const c = o.canal || {}, r = o.retencao || {};
  if (typeof c.regraLinkConfirmada !== 'boolean') E.push('canal.regraLinkConfirmada precisa ser true ou false');
  if (!ehInteiro(c.maxOfertasSemana, 0) || !ehInteiro(c.uteisPorOferta, 0)) E.push('canal.maxOfertasSemana e canal.uteisPorOferta precisam ser inteiros');
  if (!Array.isArray(c.categorias) || !c.categorias.length || !c.categorias.every(ehTexto)) E.push('canal.categorias precisa da lista de acessórios aceitos');
  if (!Array.isArray(c.lojas) || !c.lojas.length || !c.lojas.every(ehTexto)) E.push('canal.lojas precisa da lista de lojas');
  if (!ehInteiro(r.relacionamentoDias, 1)) E.push('retencao.relacionamentoDias precisa ser inteiro');
};

// nome do arquivo que cada contrato precisa ter (o caminho é parte do contrato)
function nomeEsperado(o, arquivo, E) {
  const base = path.basename(arquivo), pai = path.basename(path.dirname(arquivo)), avo = path.basename(path.dirname(path.dirname(arquivo)));
  const exige = (ok, m) => { if (!ok) E.push('caminho: ' + m); };
  switch (o.contrato) {
    case 'semana': case 'canal': exige(base === o.semana + '.json', 'o arquivo precisa se chamar ' + o.semana + '.json'); break;
    case 'estado': case 'desempenho': exige(base === o.data + '.json', 'o arquivo precisa se chamar ' + o.data + '.json'); break;
    case 'radar': case 'briefs': exige(base === o.contrato + '.json' && pai === o.data, `precisa estar em ${o.data}/${o.contrato}.json`); break;
    case 'peca': exige(base === o.id + '.json' && pai === 'pecas' && avo === o.data, `precisa estar em ${o.data}/pecas/${o.id}.json`); break;
    case 'relacionamento': exige(typeof o.id === 'string' && base === o.id.slice(-2) + '.json' && pai === o.data, `precisa estar em relacionamento/${o.data}/${String(o.id).slice(-2)}.json`); break;
    case 'painel-publico': exige(base === 'hoje.json', 'o painel público se chama hoje.json'); break;
    default: exige(base === o.contrato + '.json', 'o arquivo precisa se chamar ' + o.contrato + '.json');
  }
}

/* ---------- conferência de um arquivo ---------- */
function contexto(arquivo) {
  let cfg;
  return {
    irmao: rel => { try { return JSON.parse(fs.readFileSync(path.join(path.dirname(arquivo), rel), 'utf8')); } catch (e) { return null; } },
    config: () => {
      if (cfg) return cfg;
      cfg = CONFIG_PADRAO;
      for (let d = path.dirname(path.resolve(arquivo)); ; d = path.dirname(d)) {
        const f = path.join(d, 'config.json');
        if (fs.existsSync(f)) { try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.contrato === 'config') { cfg = { canal: Object.assign({}, CONFIG_PADRAO.canal, o.canal), retencao: Object.assign({}, CONFIG_PADRAO.retencao, o.retencao) }; break; } } catch (e) { /* segue subindo */ } }
        if (fs.existsSync(path.join(d, '.git')) || path.dirname(d) === d) break;
      }
      return cfg;
    }
  };
}
function validarObjeto(o, arquivo) {
  const E = [];
  if (!o || typeof o !== 'object' || Array.isArray(o)) return ['o arquivo precisa ser um objeto JSON'];
  if (o.contrato === undefined) return ['arquivo sem o campo contrato: não é arquivo de passagem (a pauta.json continua conferida pelo tools/pauta/pauta.cjs)'];
  if (!C[o.contrato]) return ['contrato desconhecido: ' + o.contrato + ' (veja tools/fdm/CONTRATOS.md)'];
  if (o.versao !== 1) E.push('versao precisa ser 1');
  if (!AGENTES.includes(o.agente)) E.push('agente fora da lista: ' + o.agente);
  if (!ehGerado(o.gerado)) E.push('gerado precisa ser data e hora de São Paulo, ex. 2026-12-21T00:07:00-03:00');
  textoLimpo(o, E);
  if (PUBLICOS.includes(o.contrato)) guardaPublico(o, E);
  C[o.contrato](o, E, contexto(arquivo));
  nomeEsperado(o, arquivo, E);
  return E;
}
function validarCaixa(texto) {
  const E = [], ids = new Set();
  const ORIG = ['instagram-comentario', 'instagram-dm', 'tiktok-comentario', 'threads', 'canal', 'live', 'paulo', 'outra'];
  const TIPO = ['pergunta', 'sugestao', 'critica', 'elogio', 'parceria', 'outro'];
  texto.split('\n').forEach((linha, i) => {
    if (!linha.trim()) return;
    const cam = 'linha ' + (i + 1);
    let x; try { x = JSON.parse(linha); } catch (e) { return E.push(cam + ': JSON inválido (' + e.message + ')'); }
    if (typeof x.id !== 'string' || !/^\d{4}-\d{2}-\d{2}-\d{2,3}$/.test(x.id)) E.push(cam + ': id precisa ser AAAA-MM-DD-NN');
    else if (ids.has(x.id)) E.push(cam + ': id repetido ' + x.id); else ids.add(x.id);
    if (!ehData(x.recebido)) E.push(cam + ': recebido precisa ser data');
    if (!ORIG.includes(x.origem)) E.push(cam + ': origem fora da lista: ' + x.origem);
    if (!TIPO.includes(x.tipo)) E.push(cam + ': tipo fora da lista: ' + x.tipo);
    if (!ehTexto(x.tema) || !ehTexto(x.texto)) E.push(cam + ': precisa de tema e texto (resumo, sem @)');
    if (x.viraPauta != null && !ehTexto(x.viraPauta)) E.push(cam + ': viraPauta precisa ser null ou o pilar ou formato');
    if (!['nova', 'usada', 'descartada'].includes(x.status)) E.push(cam + ': status precisa ser nova, usada ou descartada');
    if (x.status === 'usada' && !ehTexto(x.usadaEm)) E.push(cam + ': status usada precisa de usadaEm (onde virou conteúdo)');
    arrobas(x.texto).forEach(a => { if (a.toLowerCase() !== 'fontedemana') E.push(`${cam}: troque @${a} por "seguidor"`); });
    textoLimpo({ tema: x.tema, texto: x.texto }, E);
  });
  return E;
}
function validarPainelMd(texto) {
  const E = [], primeira = texto.split('\n').find(l => l.trim()) || '';
  if (!/^# Painel /.test(primeira)) E.push('a primeira linha precisa ser o título "# Painel de DD/MM/AAAA"');
  const sep = SEPS.find(x => texto.includes(x)); if (sep) E.push(`separador proibido "${sep}"`);
  if (/Gerado pelo Claude/i.test(texto)) E.push('"Gerado pelo Claude" não pode aparecer');
  return E;
}
// devolve { contrato, erros } ou null se o arquivo não é de passagem (README e afins)
function validarArquivo(arquivo) {
  const base = path.basename(arquivo), ext = path.extname(arquivo).toLowerCase(), pai = path.basename(path.dirname(arquivo));
  let texto;
  try { texto = fs.readFileSync(arquivo, 'utf8'); } catch (e) { return { contrato: '?', erros: ['não abriu: ' + e.message] }; }
  if (ext === '.jsonl') return base === 'entrada.jsonl' && pai === 'caixa' ? { contrato: 'caixa', erros: validarCaixa(texto) } : { contrato: '?', erros: ['JSONL só em caixa/entrada.jsonl'] };
  if (ext === '.md') return pai === 'painel' ? { contrato: 'painel', erros: validarPainelMd(texto) } : null;
  if (ext !== '.json') return { contrato: '?', erros: ['só arquivos de passagem (JSON, JSONL e o painel em Markdown): imagem, vídeo e print ficam fora daqui (mídia em pauta/, prints na conversa)'] };
  let o; try { o = JSON.parse(texto); } catch (e) { return { contrato: '?', erros: ['JSON inválido: ' + e.message] }; }
  return { contrato: o && o.contrato || '?', erros: validarObjeto(o, arquivo) };
}
function arquivosDe(pasta) {
  const out = [];
  (function anda(d) {
    fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).forEach(e => {
      if (e.name.startsWith('.') || e.name === 'node_modules') return;
      const f = path.join(d, e.name);
      if (e.isDirectory()) anda(f); else out.push(f);
    });
  })(pasta);
  return out;
}
function avisosRetencao(pasta) {
  const cfgF = path.join(pasta, 'config.json'), rel = path.join(pasta, 'relacionamento');
  if (!fs.existsSync(cfgF) || !fs.existsSync(rel)) return [];
  const dias = contexto(cfgF).config().retencao.relacionamentoDias, limite = maisDias(hojeSP(), -dias);
  return fs.readdirSync(rel).filter(d => ehData(d) && d < limite).map(d => `relacionamento/${d}/ tem mais de ${dias} dias: o Supervisor apaga (config.json > retencao)`);
}
function validarPasta(pasta, mostra) {
  let total = 0, comErro = 0; const vistos = new Set();
  arquivosDe(pasta).forEach(f => {
    const r = validarArquivo(f); if (!r) return;
    total++; vistos.add(r.contrato);
    if (r.erros.length) comErro++;
    if (mostra) console.log((r.erros.length ? 'ERRO ' : 'OK   ') + path.relative(pasta, f) + ' (' + r.contrato + ')' + (r.erros.length ? '\n' + r.erros.map(e => '       ' + e).join('\n') : ''));
  });
  return { total, comErro, vistos };
}

/* ---------- autoteste ---------- */
function autoteste() {
  const falhas = [], EX = path.join(__dirname, 'exemplos'), PUB = path.join(EX, 'publico'), PRI = path.join(EX, 'privado');
  [['2026-01-01', '2026-W01'], ['2026-12-21', '2026-W52'], ['2026-12-27', '2026-W52'], ['2026-12-28', '2026-W53'], ['2027-01-03', '2026-W53'], ['2027-01-04', '2027-W01']]
    .forEach(([d, s]) => { if (semanaISO(d) !== s) falhas.push(`semanaISO(${d}) deu ${semanaISO(d)}, esperado ${s}`); });
  [['2026-W52', '2026-12-21'], ['2026-W53', '2026-12-28'], ['2027-W01', '2027-01-04'], ['2027-W53', null]]
    .forEach(([s, d]) => { if (segundaDaSemana(s) !== d) falhas.push(`segundaDaSemana(${s}) deu ${segundaDaSemana(s)}, esperado ${d}`); });

  const todos = new Set();
  [PUB, PRI, path.join(__dirname, 'modelo-privado')].forEach(p => {
    const r = validarPasta(p, false);
    r.vistos.forEach(c => todos.add(c));
    if (r.comErro) { falhas.push(path.relative(SITE, p) + ': ' + r.comErro + ' arquivo(s) com erro (rode o validador na pasta para ver)'); }
    if (!r.total) falhas.push(path.relative(SITE, p) + ': nenhum arquivo de passagem');
  });
  Object.keys(C).concat(['caixa', 'painel']).forEach(c => { if (!todos.has(c)) falhas.push('falta exemplo do contrato ' + c); });

  const ler = f => JSON.parse(fs.readFileSync(f, 'utf8'));
  const caso = (rel, muda, trecho) => {
    const f = path.join(EX, rel), o = ler(f); muda(o);
    const E = validarObjeto(o, f);
    if (!E.some(e => e.includes(trecho))) falhas.push(`caso que precisava falhar passou: ${rel} (esperado "${trecho}"; erros: ${E.join(' | ') || 'nenhum'})`);
  };
  caso('publico/semana/2026-W52.json', o => { o.status = 'aprovado'; o.aprovacao = null; }, 'aprovacao');
  caso('publico/semana/2026-W52.json', o => { o.de = '2026-12-22'; }, 'segunda-feira');
  caso('publico/semana/2026-W52.json', o => { o.lives[0].convidado = 'Fulana'; o.lives[0].anunciado = false; }, 'convidado');
  caso('publico/2026-12-21/radar.json', o => { o.itens[0].fontes = [{ t: 'Blog', u: 'https://exemplo.com/post' }]; }, 'FATO');
  caso('publico/2026-12-21/radar.json', o => { delete o.itens[1].pista; }, 'pista');
  caso('publico/2026-12-21/briefs.json', o => { o.pecas[0].cuidado = null; }, 'cuidado');
  caso('publico/2026-12-21/pecas/2026-12-21-tiktok.json', o => { o.textos.legenda += ' Isso muda tudo — de verdade.'; }, 'separador');
  caso('publico/2026-12-21/pecas/2026-12-21-tiktok.json', o => { o.textos.legenda += ' Valeu, @seguidor.qualquer!'; }, '@seguidor.qualquer');
  caso('publico/2026-12-21/pecas/2026-12-21-tiktok.json', o => { o.textos.legenda = 'Comenta aqui qual você jogaria.'; }, 'isca');
  caso('publico/2026-12-21/pecas/2026-12-21-tiktok.json', o => { o.midia = ['fdm/2026-12-21/video.mp4']; }, 'pauta/');
  caso('publico/painel/hoje.json', o => { o.seguidores = 1; }, 'dado privado');
  caso('publico/painel/hoje.json', o => { o.responder = ['texto do comentário']; }, 'contagens');
  caso('privado/canal/2026-W52.json', o => { o.mensagens.push(...[1, 2, 3].map(n => Object.assign({}, o.mensagens[3], { id: 'extra' + n }))); }, 'ofertas');
  caso('privado/canal/2026-W52.json', o => { o.mensagens[3].texto = o.mensagens[3].texto.replace(/#publi/gi, ''); }, '#publi');
  caso('privado/canal/2026-W52.json', o => { o.mensagens[3].status = 'aprovada'; o.mensagens[3].produtos[0].link = 'https://s.shopee.com.br/exemplo'; }, 'regra de link');
  caso('privado/canal/2026-W52.json', o => { o.mensagens[3].produtos[0].categoria = 'camiseta'; }, 'categoria');
  caso('privado/canal/2026-W52.json', o => { o.mensagens[0].oferta = true; o.mensagens[0].produtos = o.mensagens[3].produtos; o.mensagens[0].texto += ' #publi'; }, 'úteis');
  caso('privado/estado/2026-12-21.json', o => { o.execucoes[0].resultado = 'falhou'; o.execucoes[0].erro = null; }, 'erro exato');
  caso('privado/relacionamento/2026-12-21/01.json', o => { o.transcricao = '@fulano.de.tal perguntou se pode trocar o comandante'; }, '@fulano.de.tal');
  caso('privado/convidados.json', o => { o.convidados[0].situacao = 'ideia'; o.convidados[0].abordagem = { rascunho: 'Oi!', enviadaEm: null }; }, 'abordagem');
  caso('privado/convidados.json', o => { o.convidados[0].situacao = 'abordado'; }, 'enviadaEm');
  const cx = fs.readFileSync(path.join(PRI, 'caixa/entrada.jsonl'), 'utf8').split('\n').filter(Boolean);
  if (!validarCaixa(cx.concat(cx[0]).join('\n')).some(e => e.includes('repetido'))) falhas.push('caso que precisava falhar passou: caixa com id repetido');
  if (!validarPainelMd('Painel sem título').length) falhas.push('caso que precisava falhar passou: painel sem título');

  if (falhas.length) { console.log('AUTOTESTE FALHOU:\n' + falhas.map(f => '  ' + f).join('\n')); process.exit(1); }
  console.log('AUTOTESTE OK: semanas ISO, exemplos de ' + todos.size + ' contratos, modelo do repositório privado e os casos que precisam falhar.');
  process.exit(0);
}

/* ---------- linha de comando ---------- */
if (require.main === module) {
  const alvo = process.argv[2];
  if (!alvo) { console.log('Uso: node tools/fdm/validar.cjs <arquivo ou pasta> | --teste'); process.exit(1); }
  if (alvo === '--teste') autoteste();
  const abs = path.resolve(alvo);
  if (!fs.existsSync(abs)) { console.log('ERROS:\n  não existe: ' + alvo); process.exit(1); }
  if (fs.statSync(abs).isDirectory()) {
    const r = validarPasta(abs, true), av = avisosRetencao(abs);
    if (av.length) console.log('AVISOS:\n  ' + av.join('\n  '));
    console.log(r.comErro ? `RESULTADO: ${r.comErro} de ${r.total} arquivo(s) com erro` : `RESULTADO: tudo certo (${r.total} arquivo(s))`);
    process.exit(r.comErro ? 1 : 0);
  }
  const r = validarArquivo(abs);
  if (!r) { console.log('RESULTADO: ' + alvo + ' não é arquivo de passagem'); process.exit(0); }
  if (r.erros.length) { console.log('ERROS (' + r.contrato + '):\n' + r.erros.map(e => '  ' + e).join('\n')); process.exit(1); }
  console.log('RESULTADO: tudo certo, ' + alvo + ' (' + r.contrato + ')');
  process.exit(0);
}
module.exports = { validarObjeto, validarArquivo, validarPasta, validarCaixa, arquivosDe, semanaISO, segundaDaSemana };
