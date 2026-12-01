#!/usr/bin/env node
/* Folha de modelo e teste de consistência do personagem.
   Uso: node tools/avatar/folha.cjs [personagem.json]
   Gera, na pasta do personagem: folha_de_modelo.png (frente e 3/4, 7 expressões, 6 bocas, 8 poses, paleta) e
   teste/consistencia.png (o mesmo quadro em 3 fundos e 3 tamanhos, para conferir silhueta e leitura pequena). */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../..');
const PJ = path.resolve(process.argv[2] || path.join(ROOT, 'tools/avatar/personagem/cururu/personagem.json'));
const pers = JSON.parse(fs.readFileSync(PJ, 'utf8'));
const DIR = path.dirname(PJ);
const furl = p => 'file://' + p.split(path.sep).map(encodeURIComponent).join('/');
const { FORMAS } = require('./lib/boca.cjs');

function pw() { try { return require('playwright'); } catch (e) { return require(path.join(cp.execSync('npm root -g', { encoding: 'utf8' }).trim(), 'playwright')); } }

/* estado completo a partir de pose + expressão (o mesmo que a animação faz, sem movimento) */
function estado(pose, exp, extra) {
  const p = pers.poses[pose || 'idle'], x = pers.expressoes[exp || 'neutra'];
  const P = {
    t: 0.6, vira: p.vira || 0, resp: 0.5, peso: 0, ombros: p.ombros || 0,
    corpo: { x: 0, y: 0, inclina: p.inclina || 0, escala: 1 },
    cabeca: Object.assign({ rot: 0, dx: 0, dy: 0 }, x.cabeca),
    olhos: Object.assign({ pal: 0.18, palBaixo: 0.08, x: 0, y: 0, arregala: 0, feliz: 0 }, x.olhos),
    sobr: JSON.parse(JSON.stringify(x.sobr)),
    boca: Object.assign({ abre: 0, larg: 1, redondo: 0, sorriso: 0.3, assim: 0, fv: 0 }, x.boca),
    bracoE: Object.assign({}, p.bracoE), bracoD: Object.assign({}, p.bracoD)
  };
  return Object.assign(P, extra || {});
}

(async () => {
  const css = fs.readFileSync(path.join(ROOT, 'tools/kit/kit.css'), 'utf8').split('{{FONTS}}').join(furl(path.join(ROOT, 'tools/kit/fonts'))).split('{{LANDS}}').join(furl(path.join(ROOT, 'lands')));
  const arte = fs.readFileSync(path.join(ROOT, pers.arte), 'utf8');
  const exps = ['neutra', 'fala', 'surpresa', 'duvida', 'deboche', 'comemora', 'pensando'];
  const nomesExp = { neutra: 'neutra', fala: 'fala', surpresa: 'surpresa', duvida: 'dúvida', deboche: 'deboche leve', comemora: 'comemoração', pensando: 'pensando' };
  const poses = [['idle', 'neutra', 'parado'], ['aponta', 'fala', 'aponta a carta'], ['apresenta', 'confiante', 'mostra a carta'], ['queixo', 'pensando', 'mão no queixo'], ['ombros', 'sem_graca', 'dá de ombros'], ['conta', 'confiante', 'conta nos dedos'], ['para', 'surpresa', '"para!" com a palma'], ['comemora', 'comemora', 'comemora']];
  const bocas = Object.keys(FORMAS);
  const nomesBoca = { fechada: 'fechada (M, B, P, pausa)', entreaberta: 'entreaberta (consoantes)', aberta: 'aberta (é, ê)', bem_aberta: 'bem aberta (á)', redonda: 'redonda (ó, u)', fv: 'F e V' };
  const cel = [];
  cel.push({ id: 'frente', P: estado('idle', 'neutra'), vb: '120 140 760 1110', w: 600, rot: 'frente' });
  cel.push({ id: 'tres', P: estado('segura_caderno', 'confiante', { vira: 0.55 }), vb: '120 140 760 1110', w: 600, rot: '3/4, com o caderninho' });
  exps.forEach(e => cel.push({ id: 'e-' + e, P: estado('idle', e), vb: '205 150 590 470', w: 300, rot: nomesExp[e] }));
  bocas.forEach(b => { const P = estado('idle', 'neutra'); Object.assign(P.boca, FORMAS[b], { sorriso: 0.15 }); cel.push({ id: 'b-' + b, P, vb: '320 400 360 220', w: 300, rot: nomesBoca[b] }); });
  poses.forEach(([p, e, r]) => cel.push({ id: 'p-' + p, P: estado(p, e), vb: '-90 100 1180 1180', w: 300, rot: r }));
  const pal = pers.paleta;
  const sw = (h, n) => `<div class="sw"><i style="background:${h}"></i><b>${n}</b><span>${h}</span></div>`;
  const paleta = [sw(pal.fundoMarca, 'base da marca'), sw(pal.acento, 'acento: moletom'), sw(pal.acentoClaro, 'luz do moletom'), sw(pal.pele, 'pele'), sw(pal.peleClara, 'luz da pele'), sw(pal.barriga, 'papo'), sw(pal.olho, 'olhos'), sw(pal.traco, 'traço'), sw(pal.bermuda, 'bermuda'), sw(pal.ouro, 'bordado'), sw(pal.caderno, 'caderninho')].join('') +
    `<div class="cinco">${Object.entries(pal.detalhesCincoCores).map(([k, h]) => `<i style="background:${h}" title="${k}"></i>`).join('')}<span>cinco cores: só nas abas do caderno e nas gotinhas do bordado, em fila</span></div>`;
  const svg = c => `<svg viewBox="${c.vb}" width="${c.w}" height="${Math.round(c.w * c.vb.split(' ')[3] / c.vb.split(' ')[2])}">${'%' + c.id + '%'}</svg>`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
body{margin:0;background:#F3EEE2}.f{width:2400px;padding:60px 70px;color:#16130F;font-family:CP,serif}
h1{font-family:CD;font-weight:900;font-size:76px}h1 small{font-family:CP;font-weight:400;font-size:34px;color:#6b6457;margin-left:20px}
h2{font-family:CZ;font-weight:700;font-size:30px;letter-spacing:.12em;text-transform:uppercase;color:#8E5E14;margin:38px 0 16px}
.row{display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap}.c{background:#0F0F13;border-radius:18px;padding:10px;text-align:center}
.c.l{background:#E9E4D6}.c p{font-family:CZ;font-weight:700;font-size:20px;letter-spacing:.06em;color:#F3EEE2;margin:6px 0 2px;text-transform:uppercase}.c.l p{color:#16130F}
.nota{font-size:28px;line-height:1.3;max-width:900px}.nota b{color:#8E5E14}
.sw{display:flex;align-items:center;gap:12px;font-size:24px;margin:6px 0}.sw i{width:46px;height:46px;border-radius:10px;border:2px solid #16130F}.sw span{color:#6b6457;font-family:'DejaVu Sans Mono',monospace;font-size:20px}
.cinco{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:22px}.cinco i{width:30px;height:30px;border-radius:6px;border:2px solid #16130F}.cinco span{margin-left:10px;color:#6b6457}
</style></head><body><div class="f">
<h1>Cururu <small>folha de modelo, versão 1, 01/12/2026. Personagem original da Fonte de Mana, desenhado por código (sem imagem gerada por IA).</small></h1>
<div class="row" style="margin-top:30px">
<div class="c">${svg(cel[0])}<p>${cel[0].rot}</p></div><div class="c l">${svg(cel[1])}<p>${cel[1].rot}</p></div>
<div class="nota"><h2 style="margin-top:0">Quem é</h2>Sapo-cururu veterano que mora na beira da fonte e dá palpite em toda jogada. Tem certeza de tudo e, quando erra, confere no <b>caderninho de regras</b>.
<h2>Assinatura</h2>Moletom turquesa com a <b>fonte da Fonte de Mana</b> bordada no peito; caderninho marrom com cinco abas. Silhueta: cabeça larga com <b>dois domos de olho</b>, corpo em pera, joelho para fora, pés grandes.
<h2>Paleta</h2>${paleta}</div></div>
<h2>Sete expressões</h2><div class="row">${cel.slice(2, 9).map(c => `<div class="c">${svg(c)}<p>${c.rot}</p></div>`).join('')}</div>
<h2>Seis bocas (a sincronia usa estas)</h2><div class="row">${cel.slice(9, 15).map(c => `<div class="c l">${svg(c)}<p>${c.rot}</p></div>`).join('')}</div>
<h2>Oito poses</h2><div class="row">${cel.slice(15).map(c => `<div class="c">${svg(c)}<p>${c.rot}</p></div>`).join('')}</div>
</div><script>${arte}</script></body></html>`;
  const b = await pw().chromium.launch();
  const pg = await b.newPage({ viewport: { width: 2400, height: 1200 } });
  await pg.setContent(html);
  await pg.evaluate(cels => {
    let h = document.body.innerHTML;
    cels.forEach((c, i) => { h = h.replace('%' + c.id + '%', AVATAR.desenha(c.P).replace(/id="cu-/g, 'id="k' + i + '-').replace(/url\(#cu-/g, 'url(#k' + i + '-')); });
    document.body.innerHTML = h;
  }, cel);
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(DIR, 'folha_de_modelo.png'), fullPage: true });

  /* consistência: 3 fundos x 3 tamanhos (360 px de largura é o teste de miniatura do briefing) */
  const fundos = [['#0F0F13', 'escuro da marca'], ['#EFEAE0', 'claro'], [`url(${furl(path.join(ROOT, 'tools/avatar/exemplo/cartas/arte-susurian-voidborn.jpg'))}) center/cover`, 'ilustração']];
  const tam = [600, 360, 180];
  const P0 = estado('aponta', 'confiante');
  const h2 = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#fff;font:600 22px 'DejaVu Sans',sans-serif}.g{display:grid;grid-template-columns:repeat(3,auto);gap:16px;padding:20px;align-items:end}.c{display:flex;flex-direction:column;align-items:center;gap:6px}.q{display:flex;align-items:flex-end;justify-content:center;border-radius:10px;overflow:hidden}</style></head><body><div class="g">
${fundos.map(([bg, n]) => tam.map(w => `<div class="c"><div class="q" style="background:${bg};width:${w}px;height:${Math.round(w * 1.2)}px"><svg viewBox="-90 100 1180 1180" width="${w}" height="${w}">%A%</svg></div><span>${n}, ${w} px</span></div>`).join('')).join('')}
</div><script>${arte}</script></body></html>`;
  const tmpH = path.join(require('os').tmpdir(), 'fdm-folha-' + process.pid + '.html'); fs.writeFileSync(tmpH, h2);
  await pg.goto('file://' + tmpH);
  await pg.evaluate(P => { let k = 0; document.body.innerHTML = document.body.innerHTML.replace(/%A%/g, () => AVATAR.desenha(P).replace(/id="cu-/g, 'id="z' + (k) + '-').replace(/url\(#cu-/g, 'url(#z' + (k++) + '-')); }, P0);
  await pg.waitForTimeout(500); fs.rmSync(tmpH, { force: true });
  fs.mkdirSync(path.join(DIR, 'teste'), { recursive: true });
  await pg.screenshot({ path: path.join(DIR, 'teste', 'consistencia.png'), fullPage: true });
  await b.close();
  console.log('OK, ' + path.relative(ROOT, path.join(DIR, 'folha_de_modelo.png')) + ' e ' + path.relative(ROOT, path.join(DIR, 'teste', 'consistencia.png')));
})();
