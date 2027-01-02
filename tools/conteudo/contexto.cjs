#!/usr/bin/env node
/* Contexto curto para as rotinas da Fonte de Mana: pilar do dia e o que já foi publicado.
   Uso:
     node tools/conteudo/contexto.cjs <raiz do repositório> <AAAA-MM-DD>               pilar do dia, fila e publicados
     node tools/conteudo/contexto.cjs <raiz do repositório> <AAAA-MM-DD> --publicados  só a lista do que já saiu
   Substitui a leitura de dezenas de pauta.json e edições: imprime uma linha por item. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.resolve(process.argv[2] || '.');
const DATA = process.argv[3] || '';
const SO_PUB = process.argv.includes('--publicados');
const DIAS = 30;
if (!/^\d{4}-\d{2}-\d{2}$/.test(DATA)) { console.error('Uso: node tools/conteudo/contexto.cjs <raiz> <AAAA-MM-DD> [--publicados]'); process.exit(2); }

const ler = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return null; } };
const json = f => { const s = ler(f); if (s == null) return null; try { return JSON.parse(s); } catch (e) { return null; } };
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const ms = d => Date.parse(d + 'T12:00:00Z');
const somaDias = (d, n) => new Date(ms(d) + n * 864e5).toISOString().slice(0, 10);
const limite = somaDias(DATA, -DIAS);
const plano = json('tools/conteudo/plano.json') || {};

/* ---------- pilar do dia ---------- */
function semanaISO(d) {
  const t = new Date(ms(d)); const dia = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - dia + 3);
  const q = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return 1 + Math.round(((t - q) / 864e5 - 3 + ((q.getUTCDay() + 6) % 7)) / 7);
}
const NOMES = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const EXTENSO = { dom: 'domingo', seg: 'segunda', ter: 'terça', qua: 'quarta', qui: 'quinta', sex: 'sexta', sab: 'sábado' };
function pilarDo(d) {
  const dia = NOMES[new Date(ms(d)).getUTCDay()], sem = semanaISO(d);
  const ciclo = plano.ciclo && Array.isArray(plano.ciclo.semanas) && plano.ciclo.semanas.length ? plano.ciclo : null;
  const ab = ciclo ? ciclo.semanas[(sem + (ciclo.deslocamento || 0)) % ciclo.semanas.length] : (sem % 2 ? 'A' : 'B');
  const visita = ler('extras/lojas/' + d + '.json') != null;
  const doCalendario = ((plano.calendario || {})[dia] || {})[ab];
  // troca combinada com o Paulo para um dia (plano.json > trocas): vale acima da data comemorativa
  const ajuste = visita ? null : (plano.trocas || []).find(t => t.dia === d && (plano.pilares || {})[t.pilar]);
  const troca = ajuste ? null : datasDe(d).find(x => x.ehHoje && x.pilarNoDia && (plano.pilares || {})[x.pilarNoDia]);
  const id = visita ? 'loja' : (ajuste ? ajuste.pilar : (troca ? troca.pilarNoDia : doCalendario));
  return { dia, sem, ab, id, visita, troca: !visita && troca ? { data: troca.nome, antes: doCalendario } : null,
    ajuste: ajuste ? Object.assign({ antes: doCalendario }, ajuste) : null, def: (plano.pilares || {})[id] || null };
}

/* ---------- datas comemorativas ---------- */
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const curta = s => { const m = String(s).slice(-5); return (+m.slice(3)) + ' ' + MESES[+m.slice(0, 2) - 1]; };
function datasDe(d) {
  const md = d.slice(5);
  return (plano.datas || []).filter(x => {
    if (!x.de || !x.ate) return false;
    if (x.de.length === 10) return d >= x.de && d <= x.ate;          // só naquele ano
    return x.de <= x.ate ? (md >= x.de && md <= x.ate) : (md >= x.de || md <= x.ate);  // todo ano, pode virar o ano
  }).map(x => Object.assign({}, x, { ehHoje: !!x.dia && (x.dia.length === 10 ? x.dia === d : x.dia === md) }));
}
function linhasDatas(d, pilarId, curto) {
  const L = [];
  for (const x of datasDe(d)) {
    const janela = x.de === x.ate ? curta(x.de) : (x.de.slice(-5, -3) === x.ate.slice(-5, -3) ? `${+x.de.slice(-2)} a ${curta(x.ate)}` : `${curta(x.de)} a ${curta(x.ate)}`);
    const ex = (x.exemplos || []).length ? ' Cartas conferidas no Scryfall: ' + x.exemplos.join(', ') + '.' : '';
    if (curto) { L.push(`Data comemorativa: ${x.nome} (${janela}${x.dia ? ', o dia é ' + curta(x.dia) : ''}). ${x.tema}${ex} Se houver carta boa do tema e ainda não usada, prefira-a no Topdeck.`); continue; }
    const ang = (x.angulos || {})[pilarId] || (x.angulos || {}).geral || '';
    L.push(`Data comemorativa: ${x.nome} (${janela}${x.dia ? ', o dia é ' + curta(x.dia) : ''})${x.ehHoje ? '. ESTA DATA É O DIA: TikTok, carrossel e Threads são do tema' : (x.todos ? '. TODOS OS DIAS DA JANELA usam o tema no pilar do dia (pedido do Paulo)' : '. Use o tema no pilar do dia quando couber; pelo menos uma peça da janela usa o tema')}.`);
    L.push('  Tema: ' + x.tema);
    if (ang) L.push('  No pilar do dia: ' + ang);
    if ((x.buscas || []).length) L.push('  Buscas no Scryfall (acrescente f:commander e order=edhrec): ' + x.buscas.join(' | '));
    if (ex) L.push(' ' + ex);
    if (x.cuidado) L.push('  Cuidado: ' + x.cuidado);
    L.push('  O tema muda o assunto, nunca o molde do pilar, e não libera repetir carta ou tema já publicado.');
  }
  return L;
}

/* ---------- o que já foi publicado ---------- */
function edicoes() {
  const ctx = { window: {} }; ctx.MANA_POOL_ED = e => { ctx.ed = e; };
  vm.createContext(ctx);
  const s = ler('data/index.js'); if (!s) return { idx: null, eds: [] };
  try { vm.runInContext(s, ctx); } catch (e) { return { idx: null, eds: [] }; }
  const idx = ctx.window.MANA_POOL_INDEX || { editions: [], featuredCards: [] };
  const eds = [];
  for (const e of idx.editions || []) {
    if (e.date < limite || e.date > DATA) continue;
    const t = ler('data/ed' + e.n + '.js'); if (!t) continue;
    ctx.ed = null; try { vm.runInContext(t, ctx); } catch (er) { continue; }
    if (ctx.ed) eds.push(ctx.ed);
  }
  return { idx, eds };
}
function pastasPauta() {
  try { return fs.readdirSync(path.join(ROOT, 'pauta')).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort(); } catch (e) { return []; }
}
function publicados() {
  const L = [];
  const { idx, eds } = edicoes();
  if (eds.length) {
    L.push('Jornal (manchetes, sussurros e Topdeck das edições dos últimos ' + DIAS + ' dias):');
    eds.sort((a, b) => a.n - b.n).forEach(ed => {
      const m = (ed.stories || []).map(s => plain(s.title)).join(' | ') || 'sem manchete';
      const r = (ed.rumors || []).map(s => plain(s.title)).join(' | ');
      L.push(`- ${ed.date} ed${ed.n}: ${m}${r ? ' || sussurros: ' + r : ''} || Topdeck: ${ed.card ? ed.card.name : 'nenhum'} || arte: ${ed.art && ed.art.card || 'nenhuma'}`);
    });
  }
  if (idx && (idx.featuredCards || []).length) L.push('Todas as cartas que já foram Topdeck: ' + idx.featuredCards.join(', '));
  const orig = [], tik = [], plan = [];
  for (const d of pastasPauta()) {
    const pl = json('pauta/' + d + '/plantao/plantao.json');
    if (pl) plan.push(`- ${d} Plantão: ${plain(pl.tema)}${(pl.cartas || []).length ? ' (cartas: ' + pl.cartas.join(', ') + ')' : ''}`);
    const o = json('pauta/' + d + '/original/original.json');
    if (o) orig.push(`- ${d} ${((plano.pilares || {})[o.pilar] || {}).nome || o.pilar}: ${plain(o.tema)}${o.item ? ' [fila: ' + o.item + ']' : ''}${(o.cartas || []).length ? ' (cartas: ' + o.cartas.join(', ') + ')' : ''}`);
    const r = json('pauta/' + d + '/tiktok/roteiro.json');
    if (r) tik.push(`- ${d} TikTok: ${plain(r.tema)}${r.item ? ' [fila: ' + r.item + ']' : ''}${r.credito ? ' (' + plain(r.credito) + ')' : ''}`);
  }
  if (tik.length) L.push('TikToks:', ...tik);
  if (orig.length) L.push('Originais (carrossel e Threads):', ...orig);
  if (plan.length) L.push('Plantões (anúncio coberto no mesmo dia em que saiu; no jornal do dia seguinte, o mesmo assunto conta como desdobramento):', ...plan);
  try {
    const ex = fs.readdirSync(path.join(ROOT, 'extras')).filter(d => fs.statSync(path.join(ROOT, 'extras', d)).isDirectory() && d !== 'lojas');
    if (ex.length) L.push('Extras já feitos: ' + ex.join(', '));
  } catch (e) {}
  return L;
}
function usadosDaFila() {
  const usados = new Set();
  let pastas = [];
  try { pastas = fs.readdirSync(path.join(ROOT, 'pauta')).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)); } catch (e) {}
  for (const d of pastas) {
    for (const f of ['pauta/' + d + '/original/original.json', 'pauta/' + d + '/tiktok/roteiro.json']) {
      const o = json(f); if (o && o.item) usados.add(String(o.item).toLowerCase());
      if (o && o.tema) usados.add(plain(o.tema).toLowerCase());
    }
  }
  return usados;
}

/* ---------- saída ---------- */
const out = [];
if (!SO_PUB) {
  const p = pilarDo(DATA);
  out.push(`Data: ${DATA} (${EXTENSO[p.dia]}), semana ISO ${p.sem}, semana ${p.ab}. Plano ${plano.versao || '?'}.`);
  // gravação adiantada (plano.json > adiantados): o original do dia já foi preparado antes e o Paulo já tem o roteiro
  const adiant = (plano.adiantados || []).find(x => (x.dias || []).includes(DATA));
  if (adiant) {
    const falta = [ler('pauta/' + DATA + '/tiktok/roteiro.json') == null ? 'o roteiro.json' : null, ler('pauta/' + DATA + '/original/original.json') == null ? 'o original.json' : null].filter(Boolean);
    out.push(`ADIANTADO: o original de ${DATA} foi preparado em ${adiant.preparado} e o Paulo grava em ${adiant.gravacao} (${adiant.motivo}). ` + (falta.length
      ? `Falta ${falta.join(' e ')}: faça só o que falta, sem mexer no que já existe nem nos avisos de gravação.`
      : `Na tarefa da noite, não refaça nada (roteiro, vídeo, carrossel ou avisos): termine com a mensagem "O original de ${DATA} já está pronto desde ${adiant.preparado}; a gravação é em ${adiant.gravacao}. Nada a fazer hoje."`));
  }
  if (!p.def) out.push('Pilar: não encontrado em tools/conteudo/plano.json. Use "historia".');
  else {
    const nomeDe = id => ((plano.pilares || {})[id] || {}).nome || id;
    out.push(`Pilar: ${p.def.nome} (${p.id})${p.visita ? ', visita marcada em extras/lojas/' + DATA + '.json' : ''}${p.troca ? ', no lugar de ' + nomeDe(p.troca.antes) + ' por causa de ' + p.troca.data : ''}${p.ajuste ? ', no lugar de ' + nomeDe(p.ajuste.antes) + ' (troca combinada com o Paulo em plano.json > trocas)' : ''}`);
    out.push('O que é: ' + p.def.oQue, 'Fontes: ' + p.def.fontes, 'Gancho: ' + p.def.gancho, 'Pergunta para os comentários: ' + p.def.pergunta);
    if (p.def.semTiktok && (!p.def.semTiktok.desde || DATA >= p.def.semTiktok.desde)) out.push('SEM TIKTOK: este pilar não vai para o TikTok (' + p.def.semTiktok.nota + ') Faça o vídeo e o aviso tiktok como sempre, porque o Reels usa o mesmo arquivo e a mesma legenda; a pauta da manhã tira o TikTok da grade. No aviso de gravação, diga que o vídeo é do Reels.');
    if (p.ajuste) {
      const a = p.ajuste;
      out.push('TROCA DO DIA: ' + a.motivo + (a.tema ? ' O tema já está decidido: ' + a.tema + '. Ele vale acima da fila e da regra de não repetir carta.' : ''));
      (a.material || []).forEach(l => out.push('  ' + l));
      if ((a.fotos || []).length) out.push('  Fotos do Paulo (podem entrar no lugar da arte do Scryfall na capa e no fundo das cenas): ' + a.fotos.join(', '));
      if ((a.clipes || []).length) out.push('  Trechos de vídeo do Paulo, para cenas do tipo clipe no roteiro (formato em tools/pauta/LEIA.md; o trecho entra no fundo com o título por cima e a voz é a da narração): ' + a.clipes.join(' | '));
      if (a.sugestao) out.push('  Sugestão de peça: ' + a.sugestao);
      const pc = a.parceria && ((plano.parcerias || {})[a.parceria]);
      if (pc) {
        /* parceria (desde 28/11/2026): regras, fatos conferidos e link, para a peça ser publicidade identificada e útil */
        out.push(`PARCERIA (${pc.nome}, ${pc.instagram}): ${pc.relacao} Licença do Paulo: ${pc.licenca}`);
        (pc.regras || []).forEach(l => out.push('  Regra: ' + l));
        (pc.fatos || []).forEach(l => out.push('  Fato conferido: ' + l));
        out.push('  Link de indicação (comentário fixado e legenda desta peça): ' + pc.link);
      }
      if (a.cuidado) out.push('  Cuidado: ' + a.cuidado);
    }
    /* experimento de formato (plano.json > experimento, aprovado pelo Paulo em 20/12/2026): regras do dia na janela */
    const ex = plano.experimento;
    if (ex && DATA >= ex.de && DATA <= ex.ate) {
      const diaSem = NOMES[new Date(ms(DATA)).getUTCDay()];
      const regras = (ex.itens || []).filter(it => (it.diasSemana || []).includes(diaSem) || (it.datas || []).includes(DATA) || (it.pilares || []).includes(p.id));
      out.push(`EXPERIMENTO DE FORMATO (${ex.de} a ${ex.ate}, avaliação em ${ex.avaliacao}): ${regras.length ? 'regras que valem neste dia abaixo.' : 'nada específico neste dia.'}`);
      regras.forEach(it => out.push(`  [${it.id}] ${it.regra}`));
      if (regras.some(it => it.id === 'trial-reels') && (ex.trialPautados || {})[DATA]) { const tp = ex.trialPautados[DATA]; out.push('  TRIAL REEL DESTE DIA JÁ DEFINIDO (use no lugar da fila de formatos; a fila não anda): ' + tp.ideia + '. ' + tp.pedido + ' Fonte: ' + tp.fonte + ' Tópicos: ' + tp.topicos.join(' | ') + ' Pergunta no fim: ' + tp.pergunta + ' Cuidado: ' + tp.cuidado); }
      if (regras.some(it => it.id === 'trial-reels')) out.push('  Formatos de Trial Reel, na ordem: ' + (ex.trialFormatos || []).map((t, k) => (k + 1) + ') ' + t).join(' | '));
      if (regras.some(it => it.id === 'semente-semanal') && (ex.gristEnquetes || {})[DATA]) out.push('  Enquete da série da Grist neste domingo: ' + ex.gristEnquetes[DATA]);
      if (regras.some(it => it.id === 'todamesa-elenco')) out.push('  Lore do elenco até agora: ' + ((ex.todamesaLore || []).join(' | ') || 'nenhum episódio ainda'));
    }
    if (p.def.formato) out.push('Formato: ' + p.def.formato + ' (detalhes e exemplos em tools/conteudo/FORMATOS.md)');
    // regra de engajamento pode ser texto ou {texto, desde, ate} (vale só na janela)
    const engaj = (plano.engajamento || []).map(e => typeof e === 'string' ? e : (e && e.texto && (!e.desde || DATA >= e.desde) && (!e.ate || DATA <= e.ate) ? e.texto : null)).filter(Boolean);
    if (engaj.length) out.push('Em toda peça: ' + engaj.join(' '));
    // molde v5 do vídeo e das legendas (só a partir de desde)
    const vale = b => !!(b && b.desde && DATA >= b.desde);
    if (vale(plano.video)) {
      const longo = (plano.video.longos || []).includes(p.id);
      out.push(`Vídeo (molde desde ${plano.video.desde}; ponha "pilar": "${p.id}" no roteiro.json): ${plano.video.regras.join(' ')} Teto para este pilar: ${longo ? plano.video.segundosLongos : plano.video.segundos[1]} s de fala, ${plano.video.cenas[0]} a ${plano.video.cenas[1]} cenas. O tiktok.cjs confere os limites e acusa cena parada.`);
    }
    const R = plano.rosto || {}, rostoPilar = (R.pilares || []).includes(p.id) && (!(R.pilaresDesde || {})[p.id] || DATA >= R.pilaresDesde[p.id]);
    const soCena1 = (R.soCena1 || []).includes(p.id) && !(p.ajuste && p.ajuste.rosto);
    if (vale(plano.rosto) && vale(plano.video) && (rostoPilar || (p.ajuste && p.ajuste.rosto))) out.push(`Paulo no vídeo (cena do tipo rosto, desde ${plano.rosto.desde}; formato no tools/pauta/LEIA.md): ${soCena1 ? 'NESTE PILAR, SÓ A CENA 1 TEM O PAULO (ele fala o gancho para a câmera); todas as outras cenas seguem geradas, com a voz dele. ' : ''}${plano.rosto.regras.join(' ')} No aviso de gravação, cada linha do roteiro leva "como" (o que ele faz e mostra na cena, com "Rosto" ou "Só a voz"), e os passos levam estas dicas: ${plano.rosto.gravacao.join(' ')} Na mensagem final, diga logo na primeira linha que amanhã o Paulo aparece no vídeo e mande o roteiro cena a cena, com o que gravar em cada uma.`);
    if (vale(plano.legenda)) out.push('Legendas: ' + plano.legenda.regras.join(' '));
    if (vale(plano.threadsRegras)) out.push(`Threads (post das 10:30, regras desde ${plano.threadsRegras.desde}; valem para o campo threads do original.json): ${plano.threadsRegras.regras.join(' ')}`);
    const cx = plano.carrosselExtra;
    const cxProprio = p.ajuste && p.ajuste.carrossel === 'proprio';   // troca que pede o carrossel do próprio tema (ex.: 2027 no Magic, 4/1/2027)
    if (cx && cx.desde && DATA >= cx.desde && cx.dia === p.dia && cx.pilar !== p.id && (plano.pilares || {})[cx.pilar] && !p.visita && cxProprio)
      out.push(`CARROSSEL DO DIA: hoje NÃO tem o carrossel extra do ${(plano.pilares[cx.pilar] || {}).nome || cx.pilar}. A TROCA DO DIA pede o carrossel do próprio tema (original.json com "pilar": "${p.id}", as telas descritas no material da troca), e o vídeo e o Threads seguem o mesmo tema.${p.ajuste.carrosselMotivo ? ' ' + p.ajuste.carrosselMotivo : ''}`);
    else if (cx && cx.desde && DATA >= cx.desde && cx.dia === p.dia && cx.pilar !== p.id && (plano.pilares || {})[cx.pilar] && !p.visita) {
      const def = plano.pilares[cx.pilar], usadosCx = usadosDaFila(), filaCx = (plano.filas || {})[def.fila || cx.pilar] || [];
      const livresCx = filaCx.filter(x => ![...usadosCx].some(u => u.includes(x.toLowerCase())));
      out.push(`CARROSSEL DO DIA: o carrossel original de hoje (original.json) é um caso do ${def.nome} (pilar "${cx.pilar}"), não o tema do vídeo. ${cx.motivo} ${cx.nota || ''} O vídeo (roteiro.json, TikTok e Reels) segue o pilar do dia acima; o Threads segue o carrossel, a não ser que a TROCA DO DIA diga outra coisa. No original.json, "pilar": "${cx.pilar}". O que é: ${def.oQue} Fontes: ${def.fontes}${def.formato ? ' Formato: ' + def.formato : ''} Próximos itens livres da fila: ${livresCx.slice(0, 3).join(' | ') || 'fila vazia, escolha um caso novo'}. Não repita um caso já usado nem o tema do vídeo da véspera.`);
    }
    const teste = (plano.testes || []).find(t => t.id === 'reel-teste' && (t.dias || []).includes(DATA));
    if (teste && vale(plano.video)) out.push('Reel de teste neste dia: escreva também "ganchoB" no roteiro.json (outro gancho para o mesmo vídeo, com título e fala diferentes da cena 1, mesmo tipo gancho) e acrescente ao aviso de gravação a linha "Cena 1B (gancho do Reel de teste)" com a fala do ganchoB, para ser gravada por último como cena_1b. Mede: ' + teste.mede);
    if (p.def.fila) {
      const usados = usadosDaFila();
      const fila = ((plano.filas || {})[p.def.fila] || []);
      const livres = fila.filter(x => ![...usados].some(u => u.includes(x.toLowerCase())));
      const feitos = fila.length - livres.length;
      out.push(`Fila "${p.def.fila}" (${feitos} de ${fila.length} já usados): próximos ${livres.slice(0, 5).join(' | ') || 'fila vazia, escolha um tema novo no espírito do pilar'}`);
      out.push(`Número na série: ${feitos + 1} (use no chip, ex.: "${p.def.nome} #${feitos + 1}")`);
    }
    if (p.id === 'termometro') {
      const { eds } = edicoes(); const vistos = new Set(), its = [];
      eds.sort((a, b) => b.n - a.n).slice(0, 7).forEach(ed => ((ed.pulse || {}).items || []).forEach(x => { if (!vistos.has(x.url)) { vistos.add(x.url); its.push(x); } }));
      its.sort((a, b) => b.views - a.views);
      out.push('Vídeos do Termômetro das últimas 7 edições (mais vistos primeiro):', ...its.slice(0, 8).map(x => `- ${x.views} visualizações, ${x.channel}: ${plain(x.title)} ${x.url}`));
    }
  }
  if (p.ajuste) {
    // a troca combinada com o Paulo manda no assunto; a data comemorativa vira, no máximo, um toque
    datasDe(DATA).forEach(x => out.push(`Data comemorativa: ${x.nome}. Neste dia vale a TROCA DO DIA: o assunto é o da troca; a data entra só se couber sem forçar (uma linha na legenda ou no Threads).`));
  } else out.push(...linhasDatas(DATA, p.id, false));
  out.push('');
} else {
  const L = linhasDatas(DATA, null, true);
  if (L.length) out.push(...L, '');
}
out.push(...publicados());
console.log(out.join('\n'));
