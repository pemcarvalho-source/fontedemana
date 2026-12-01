#!/usr/bin/env node
/* Prova da sincronia labial: forma de onda, volume e abertura da boca quadro a quadro, com o atraso medido.
   Uso: node tools/avatar/teste/sincronia.cjs [audio] [saida.png]
   Sem áudio, gera a voz guia da primeira fala do Cururu no exemplo. Saída padrão: tools/avatar/teste/sincronia.png */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../../..');
const boca = require('../lib/boca.cjs'), voz = require('../lib/voz.cjs');

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fdm-sinc-'));
  let audio = process.argv[2], rotulo;
  if (!audio) {
    const r = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/avatar/exemplo/roteiro.json'), 'utf8'));
    const c = r.cenas.find(x => x.tipo === 'avatar');
    audio = voz.gera('avatar', c.falar || c.narracao, path.join(tmp, 'f.wav')).arquivo;
    rotulo = `voz guia, fala do Cururu: "${c.narracao}"`;
  } else rotulo = path.basename(audio);
  const saida = path.resolve(process.argv[3] || path.join(ROOT, 'tools/avatar/teste/sincronia.png'));
  const x = boca.pcm(audio), Q = boca.analisa(audio), lag = boca.atraso(Q);
  const n = Q.length, W = 1600, H = 820, L = 90, R = 30, pw = W - L - R, dx = pw / n, passo = x.length / n;
  const cores = { fechada: '#5b5b66', entreaberta: '#7fb3d5', aberta: '#2e86c1', bem_aberta: '#1b4f72', redonda: '#d68910', fv: '#a569bd' };
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="DejaVu Sans, sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>`;
  s += `<text x="${L}" y="36" font-size="24" font-weight="700" fill="#16130F">Sincronia labial do Cururu: áudio contra boca, 30 quadros por segundo</text>`;
  s += `<text x="${L}" y="64" font-size="16" fill="#555">${rotulo.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
  /* grade de quadros */
  for (let k = 0; k <= n; k += 10) s += `<line x1="${L + k * dx}" y1="90" x2="${L + k * dx}" y2="${H - 70}" stroke="#eee"/><text x="${L + k * dx}" y="${H - 50}" font-size="12" text-anchor="middle" fill="#888">${k}</text>`;
  s += `<text x="${L + pw / 2}" y="${H - 22}" font-size="14" text-anchor="middle" fill="#555">quadro (1 quadro = 33 ms)</text>`;
  /* forma de onda */
  const y0 = 200, A = 95;
  let d = '';
  for (let k = 0; k < n; k++) { let mn = 0, mx = 0; for (let i = Math.floor(k * passo); i < Math.min(x.length, Math.floor((k + 1) * passo)); i++) { mn = Math.min(mn, x[i]); mx = Math.max(mx, x[i]); } d += `M${(L + (k + 0.5) * dx).toFixed(1)} ${(y0 - mx * A * 1.6).toFixed(1)}V${(y0 - mn * A * 1.6).toFixed(1)}`; }
  s += `<path d="${d}" stroke="#16130F" stroke-width="${Math.max(1, dx * 0.7).toFixed(1)}"/><text x="${L - 10}" y="${y0}" font-size="14" text-anchor="end" fill="#555">onda</text>`;
  /* volume e abertura */
  const y1 = 520, B = 200;
  const linha = (vals, cor, w) => `<path d="${vals.map((v, k) => (k ? 'L' : 'M') + (L + (k + 0.5) * dx).toFixed(1) + ' ' + (y1 - v * B).toFixed(1)).join('')}" fill="none" stroke="${cor}" stroke-width="${w}"/>`;
  s += `<line x1="${L}" y1="${y1}" x2="${L + pw}" y2="${y1}" stroke="#bbb"/><line x1="${L}" y1="${y1 - B}" x2="${L + pw}" y2="${y1 - B}" stroke="#eee"/>`;
  s += linha(Q.map(q => q.env), '#C33F2B', 3) + linha(Q.map(q => q.abre / 0.86), '#1F6B3F', 3);
  s += `<text x="${L - 10}" y="${y1 - B / 2}" font-size="14" text-anchor="end" fill="#555">0 a 1</text>`;
  /* estado da boca */
  const y2 = 600;
  Q.forEach((q, k) => { s += `<rect x="${(L + k * dx).toFixed(1)}" y="${y2}" width="${(dx + 0.3).toFixed(1)}" height="60" fill="${cores[q.estado]}"/>`; });
  s += `<text x="${L - 10}" y="${y2 + 36}" font-size="14" text-anchor="end" fill="#555">boca</text>`;
  /* legenda */
  let lx = L; const ly = 700;
  s += `<line x1="${lx}" y1="${ly}" x2="${lx + 30}" y2="${ly}" stroke="#C33F2B" stroke-width="4"/><text x="${lx + 38}" y="${ly + 5}" font-size="14">volume da voz</text>`; lx += 170;
  s += `<line x1="${lx}" y1="${ly}" x2="${lx + 30}" y2="${ly}" stroke="#1F6B3F" stroke-width="4"/><text x="${lx + 38}" y="${ly + 5}" font-size="14">abertura da boca</text>`; lx += 190;
  for (const [k, c] of Object.entries(cores)) { s += `<rect x="${lx}" y="${ly - 9}" width="18" height="18" fill="${c}"/><text x="${lx + 24}" y="${ly + 5}" font-size="14">${k.replace('_', ' ')}</text>`; lx += 24 + k.length * 9 + 26; }
  s += `<text x="${L + pw}" y="64" font-size="18" font-weight="700" text-anchor="end" fill="${Math.abs(lag) <= 2 ? '#1F6B3F' : '#C33F2B'}">atraso medido entre voz e boca: ${lag} quadro${Math.abs(lag) === 1 ? '' : 's'} (tolerância de 2)</text>`;
  s += '</svg>';
  const svgf = path.join(tmp, 's.svg'); fs.writeFileSync(svgf, s);
  let pw0; try { pw0 = require('playwright'); } catch (e) { pw0 = require(path.join(cp.execSync('npm root -g', { encoding: 'utf8' }).trim(), 'playwright')); }
  const b = await pw0.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.goto('file://' + svgf); await pg.screenshot({ path: saida }); await b.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`OK, ${path.relative(ROOT, saida)}: ${n} quadros, atraso ${lag} quadro(s); estados: ` + JSON.stringify(Q.reduce((o, q) => (o[q.estado] = (o[q.estado] || 0) + 1, o), {})));
})();
