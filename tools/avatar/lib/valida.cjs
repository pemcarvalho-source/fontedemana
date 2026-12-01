/* Validador do roteiro com avatar: limites de fala por cena e por episódio, isca de engajamento (plano.json > isca),
   separadores proibidos, tempo total de fala do avatar e do episódio. Devolve a lista de erros (vazia = ok).
   Uso direto: node tools/avatar/lib/valida.cjs <roteiro.json> */
'use strict';
const fs = require('fs'), path = require('path');

const SEPS = [' · ', ' – ', ' — ', '—'];

function valida(ROOT, r, pers, duracoes) {
  const E = [];
  const plano = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/conteudo/plano.json'), 'utf8')); } catch (e) { return {}; } })();
  const A = plano.avatar || {};
  const fm = Object.assign({ cena1: 60, demais: 80 }, pers.falaMax || {}, A.falaMax || {});
  const maxFalas = A.falasPorEpisodio || pers.falasPorEpisodio || 6;
  const maxAudio = A.audioMaxSegundos || pers.audioMaxSegundos || 60;
  const falas = [];
  (r.cenas || []).forEach((c, i) => (c.falas || []).forEach(f => falas.push(Object.assign({ cena: i }, f))));
  if (!falas.length) E.push('o roteiro não tem falas');
  if (falas.length > maxFalas) E.push(`${falas.length} falas no episódio (máximo ${maxFalas}): a carga de gravação do Paulo já é diária`);
  const nomes = new Set();
  falas.forEach((f, k) => {
    const lim = k === 0 ? fm.cena1 : fm.demais, n = String(f.texto || '').replace(/<\/?(b|i)>/g, '').length;
    if (!f.texto) E.push(`fala ${k + 1} sem texto`);
    if (n > lim) E.push(`fala ${k + 1} (${f.quem}) tem ${n} caracteres (máximo ${lim}${k === 0 ? ', primeira fala' : ''}): "${f.texto}"`);
    if (!['avatar', 'paulo'].includes(f.quem)) E.push(`fala ${k + 1}: quem precisa ser "avatar" ou "paulo"`);
    if (!/^cena_\d+$/.test(f.arquivo || '')) E.push(`fala ${k + 1}: arquivo precisa ser cena_N (é o nome do áudio que o Paulo grava)`);
    if (nomes.has(f.arquivo)) E.push(`fala ${k + 1}: arquivo ${f.arquivo} repetido`); nomes.add(f.arquivo);
  });
  if (falas[0] && falas[0].quem !== 'avatar' && r.pilar === 'regra' && (A.cena1 || 'avatar') === 'avatar') E.push('a primeira fala (a pergunta, a promessa) é do avatar neste molde');
  /* isca de engajamento e separadores */
  const tudo = JSON.stringify([r.cenas, r.legenda, r.comentario]);
  if (plano.isca && plano.isca.padroes) {
    const txt = [].concat(...(r.cenas || []).map(c => [c.titulo, c.kicker, c.sub].concat((c.falas || []).map(f => f.texto), (c.escolha ? [c.escolha.pergunta].concat(c.escolha.opcoes) : [])))).concat([r.legenda, r.comentario]).filter(Boolean).join('\n');
    plano.isca.padroes.forEach(x => { const m = txt.match(new RegExp(x, 'im')); if (m) E.push(`isca de engajamento: "${txt.slice(m.index, m.index + m[0].length + 25).split('\n')[0]}"`); });
  }
  SEPS.forEach(s => { if (tudo.includes(s)) E.push('separador proibido: "' + s + '"'); });
  if (r.legenda) { const tags = (r.legenda.match(/#[\wÀ-ú]+/g) || []).length; if (tags > 3) E.push(`a legenda tem ${tags} hashtags (máximo 3)`); }
  /* tempos, quando os áudios já foram medidos */
  if (duracoes) {
    const soma = Object.values(duracoes).reduce((a, b) => a + b, 0);
    if (soma > maxAudio) E.push(`as falas somam ${soma.toFixed(1)} s de áudio (máximo ${maxAudio} s)`);
  }
  return E;
}

if (require.main === module) {
  const ROOT = path.resolve(__dirname, '../../..');
  const r = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const pers = JSON.parse(fs.readFileSync(path.join(ROOT, r.personagem || 'tools/avatar/personagem/cururu/personagem.json'), 'utf8'));
  const E = valida(ROOT, r, pers);
  console.log(E.length ? 'ERROS:\n' + E.map(e => '  ' + e).join('\n') : 'OK, roteiro dentro das regras do avatar');
  process.exit(E.length ? 1 : 0);
}
module.exports = { valida };
