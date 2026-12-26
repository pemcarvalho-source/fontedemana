#!/usr/bin/env node
// Placar das fontes de rumor. Uso:
//   node tools/jornal/rumores.cjs <repo> placar            placar e classificação de cada fonte
//   node tools/jornal/rumores.cjs <repo> pendentes [data]  rumores abertos; marca os vencidos
//   node tools/jornal/rumores.cjs <repo> check             confere o arquivo (sai com erro se algo estiver errado)
const fs = require('fs'), path = require('path');
const repo = process.argv[2] || '.', cmd = process.argv[3] || 'placar';
const arq = path.join(repo, 'tools/jornal/rumores.json');
const d = JSON.parse(fs.readFileSync(arq, 'utf8'));
const R = d.regras, fontes = Object.fromEntries(d.fontes.map(f => [f.id, f]));
const STATUS = ['pendente', 'confirmado', 'parcial', 'desmentido', 'expirado'];
const reData = /^\d{4}-\d{2}-\d{2}$/;
const erros = [];
const ids = new Set();
for (const r of d.rumores) {
  const onde = `rumor ${r.id || '(sem id)'}`;
  if (!r.id) erros.push(`${onde}: falta id`);
  if (ids.has(r.id)) erros.push(`${onde}: id repetido`); ids.add(r.id);
  if (!fontes[r.fonte]) erros.push(`${onde}: fonte "${r.fonte}" não está em fontes`);
  if (r.origemFonte && !fontes[r.origemFonte]) erros.push(`${onde}: origemFonte "${r.origemFonte}" não está em fontes`);
  if (!STATUS.includes(r.status)) erros.push(`${onde}: status "${r.status}" inválido (${STATUS.join(', ')})`);
  for (const k of ['visto', 'prazo']) if (!reData.test(r[k] || '')) erros.push(`${onde}: ${k} precisa ser AAAA-MM-DD`);
  if (!r.texto || !r.link) erros.push(`${onde}: precisa de texto e link`);
  if (r.status !== 'pendente') {
    if (!reData.test(r.resolvido || '')) erros.push(`${onde}: resolvido precisa ser AAAA-MM-DD`);
    if (!r.prova) erros.push(`${onde}: falta a prova (o que confirmou ou derrubou)`);
    if (['confirmado', 'parcial', 'desmentido'].includes(r.status) && !r.provaLink) erros.push(`${onde}: falta provaLink`);
  }
}
if (cmd === 'check') {
  if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
  console.log(`OK: ${d.rumores.length} rumores, ${d.fontes.length} fontes.`); process.exit(0);
}
if (erros.length) console.error('ATENÇÃO, arquivo com problemas:\n' + erros.join('\n') + '\n');

function placar() {
  const p = {};
  for (const f of d.fontes) p[f.id] = { ac: 0, er: 0, pend: 0, total: 0 };
  for (const r of d.rumores) {
    for (const fid of [r.fonte, r.origemFonte].filter(Boolean)) {
      const s = p[fid]; if (!s) continue; s.total++;
      if (r.status === 'pendente') s.pend++;
      else if (r.status === 'confirmado') s.ac += 1;
      else if (r.status === 'parcial') { s.ac += 0.5; s.er += 0.5; }
      else s.er += 1;
    }
  }
  for (const [id, s] of Object.entries(p)) {
    const res = s.ac + s.er; s.res = res; s.taxa = res ? s.ac / res : null;
    s.classe = res < R.minimoResolvidos ? 'em avaliação' : s.taxa >= R.confiavel ? 'costuma acertar' : s.taxa < R.descartar ? 'descartar (propor ao Paulo)' : 'mista';
  }
  return p;
}
if (cmd === 'placar') {
  const p = placar();
  console.log(`Placar das fontes de rumor (classifica com ${R.minimoResolvidos}+ resolvidos: costuma acertar >= ${R.confiavel * 100}%, descartar < ${R.descartar * 100}%)`);
  const linhas = Object.entries(p).sort((a, b) => (b[1].res - a[1].res) || (b[1].total - a[1].total));
  for (const [id, s] of linhas) {
    const f = fontes[id], tx = s.taxa == null ? '-' : Math.round(s.taxa * 100) + '%';
    console.log(`- ${f.nome} [${f.acesso}]: ${s.ac} acerto(s), ${s.er} erro(s), ${s.pend} pendente(s); taxa ${tx}; ${s.classe}`);
  }
} else if (cmd === 'pendentes') {
  const hoje = process.argv[4] || new Date().toISOString().slice(0, 10);
  const ab = d.rumores.filter(r => r.status === 'pendente').sort((a, b) => a.prazo.localeCompare(b.prazo));
  console.log(`Rumores abertos em ${hoje}: ${ab.length}`);
  for (const r of ab) {
    const venc = r.prazo < hoje ? ' VENCIDO: resolva hoje (confirmado, parcial, desmentido ou expirado)' : '';
    console.log(`- [${r.id}] ${fontes[r.fonte].nome}${r.origemFonte ? ' (origem: ' + fontes[r.origemFonte].nome + ')' : ''}: ${r.texto} | prazo ${r.prazo}${venc}`);
  }
} else { console.error('Comando: placar, pendentes [data] ou check'); process.exit(2); }
