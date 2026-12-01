#!/usr/bin/env node
/* Folha de modelo e teste de consistência do personagem 3D.
   Uso: node tools/avatar/folha.cjs [personagem.json]
   Gera, na pasta do personagem: folha_de_modelo.png (frente, 3/4 e costas, 7 expressões, 6 bocas, 9 poses, paleta) e
   teste/consistencia.png (o mesmo quadro em 3 fundos e 3 tamanhos, para conferir silhueta e leitura pequena). */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../..');
const PJ = path.resolve(process.argv[2] || path.join(ROOT, 'tools/avatar/personagem/cururu/personagem.json'));
const pers = JSON.parse(fs.readFileSync(PJ, 'utf8'));
const DIR = path.dirname(PJ);
const furl = p => 'file://' + p.split(path.sep).map(encodeURIComponent).join('/');
const { FORMAS } = require('./lib/boca.cjs');
const three = require('./lib/three.cjs');
function pw() { try { return require('playwright'); } catch (e) { return require(path.join(cp.execSync('npm root -g', { encoding: 'utf8' }).trim(), 'playwright')); } }

/* estado completo a partir de pose + expressão (o mesmo que a animação faz, parado) */
function estado(pose, exp, extra) {
  const p = JSON.parse(JSON.stringify(pers.poses[pose || 'idle'])), x = JSON.parse(JSON.stringify(pers.expressoes[exp || 'neutra']));
  const P = {
    t: 1.3, vira: p.vira || 0, resp: 0.5, peso: 0, ombros: p.ombros || 0,
    corpo: { x: 0, y: 0, inclina: p.inclina || 0, escala: 1 },
    cabeca: Object.assign({ rot: 0, dx: 0, dy: 0, frente: p.cabecaFrente || 0 }, x.cabeca),
    olhos: Object.assign({ pal: 0.18, palBaixo: 0.08, x: 0, y: 0, arregala: 0, feliz: 0 }, x.olhos),
    sobr: x.sobr, boca: Object.assign({ abre: 0, larg: 1, redondo: 0, sorriso: 0.3, assim: 0, fv: 0 }, x.boca),
    bracoE: p.bracoE, bracoD: p.bracoD, livro: p.livro, escreve: p.escreve ? 1 : undefined
  };
  if (p.escreve) Object.assign(P.olhos, pers.olhar.baixo);
  return Object.assign(P, extra || {});
}

(async () => {
  const b = await pw().chromium.launch({ args: three.ARGS_WEBGL });
  const pg = await b.newPage({ viewport: { width: 1500, height: 2100 } });
  const html = path.join(os.tmpdir(), 'fdm-folha3d-' + process.pid + '.html');
  fs.writeFileSync(html, `<!doctype html><html><body style="margin:0;background:transparent"><canvas id="c" width="600" height="840"></canvas><script>${three.texto()}</script><script>${fs.readFileSync(path.join(ROOT, pers.arte), 'utf8')}</script></body></html>`);
  await pg.goto('file://' + html);
  /* três enquadramentos: corpo inteiro, rosto e boca */
  const quadros = {
    corpo: { largura: 600, altura: 840, alvoX: 300, alvoPes: 800, alturaPx: 690, escalaPixel: 2 },
    /* closes: o mesmo corpo inteiro, grande, e o recorte do rosto ou da boca (a câmera não chega perto: sem distorção) */
    grande: { largura: 1500, altura: 2100, alvoX: 750, alvoPes: 2000, alturaPx: 1725, escalaPixel: 1 }
  };
  const tiro = async (q, P, recorte) => {
    await pg.evaluate(([q, P]) => { if (!window.pal || window.palQ !== JSON.stringify(q)) { const c = document.getElementById('c'); const n = c.cloneNode(); c.replaceWith(n); n.style.width = q.largura + 'px'; n.style.height = q.altura + 'px'; window.pal = AVATAR3D.palco(n, q); window.palQ = JSON.stringify(q); } window.pal.desenha(P); }, [q, P]);
    const buf = await pg.screenshot({ omitBackground: true, clip: recorte || { x: 0, y: 0, width: q.largura, height: q.altura } });
    return 'data:image/png;base64,' + buf.toString('base64');
  };
  const exps = [['neutra', 'neutra'], ['fala', 'fala'], ['surpresa', 'surpresa'], ['duvida', 'dúvida'], ['deboche', 'deboche leve'], ['comemora', 'comemoração'], ['pensando', 'pensando']];
  const poses = [['aponta', 'fala', 'aponta a carta'], ['apresenta', 'confiante', 'mostra a carta'], ['queixo', 'pensando', 'mão no queixo'], ['ombros', 'sem_graca', 'dá de ombros'], ['conta', 'confiante', 'conta nos dedos'], ['para', 'surpresa', '"para!" com a palma'], ['comemora', 'comemora', 'comemora'], ['escreve', 'fala', 'anota no livro'], ['fala_mao', 'fala', 'explica']];
  const nomesBoca = { fechada: 'fechada (M, B, P, pausa)', entreaberta: 'entreaberta (consoantes)', aberta: 'aberta (é, ê)', bem_aberta: 'bem aberta (á)', redonda: 'redonda (ó, u)', fv: 'F e V' };
  const C = { rosto: { x: 270, y: 350, width: 960, height: 780 }, boca: { x: 330, y: 790, width: 840, height: 330 } };
  const img = { frente: await tiro(quadros.corpo, estado('idle', 'neutra')), tres: await tiro(quadros.corpo, estado('idle', 'confiante', { vira: 0.8 })), outro: await tiro(quadros.corpo, estado('idle', 'deboche', { vira: -0.8 })) };
  img.exps = []; for (const [e, n] of exps) img.exps.push([await tiro(quadros.grande, estado('idle', e), C.rosto), n]);
  img.bocas = []; for (const k of Object.keys(FORMAS)) { const P = estado('idle', 'neutra'); Object.assign(P.boca, FORMAS[k], { sorriso: 0.15 }); img.bocas.push([await tiro(quadros.grande, P, C.boca), nomesBoca[k]]); }
  img.poses = []; for (const [p, e, n] of poses) img.poses.push([await tiro(quadros.corpo, estado(p, e)), n]);
  /* consistência: o mesmo quadro (aponta a carta) em 3 fundos e 3 tamanhos */
  const cons = await tiro(quadros.corpo, estado('aponta', 'confiante'));
  const css = fs.readFileSync(path.join(ROOT, 'tools/kit/kit.css'), 'utf8').split('{{FONTS}}').join(furl(path.join(ROOT, 'tools/kit/fonts'))).split('{{LANDS}}').join(furl(path.join(ROOT, 'lands')));
  const pal = pers.paleta, sw = (h, n) => `<div class="sw"><i style="background:${h}"></i><b>${n}</b><span>${h}</span></div>`;
  const paleta = [sw(pal.fundoMarca, 'base da marca'), sw(pal.tunica, 'túnica'), sw(pal.acento, 'acento: manto'), sw(pal.acentoForro, 'forro'), sw(pal.ouro, 'ouro'), sw(pal.pele, 'pele'), sw(pal.papo, 'papo'), sw(pal.olho, 'olhos'), sw(pal.couro, 'couro'), sw(pal.livro, 'livro')].join('') +
    `<div class="cinco">${Object.values(pal.detalhesCincoCores).map(h => `<i style="background:${h}"></i>`).join('')}<span>cinco cores: só nas abas do livro e no broche, em fila</span></div>`;
  const cel = (src, n, w, cls) => `<div class="c ${cls || ''}"><img src="${src}" style="width:${w}px"><p>${n}</p></div>`;
  const folha = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
body{margin:0;background:#F3EEE2}.f{width:2400px;padding:60px 70px;color:#16130F;font-family:CP,serif}
h1{font-family:CD;font-weight:900;font-size:76px}h1 small{font-family:CP;font-weight:400;font-size:32px;color:#6b6457;margin-left:20px}
h2{font-family:CZ;font-weight:700;font-size:30px;letter-spacing:.12em;text-transform:uppercase;color:#8E5E14;margin:34px 0 14px}
.row{display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap}.c{background:radial-gradient(70% 60% at 50% 40%,#22283a,#0F0F13);border-radius:18px;padding:8px;text-align:center}
.c p{font-family:CZ;font-weight:700;font-size:20px;letter-spacing:.06em;color:#F3EEE2;margin:4px 0 6px;text-transform:uppercase}.c img{display:block}
.nota{font-size:27px;line-height:1.3;max-width:760px}.nota b{color:#8E5E14}
.sw{display:flex;align-items:center;gap:12px;font-size:23px;margin:5px 0}.sw i{width:42px;height:42px;border-radius:10px;border:2px solid #16130F}.sw span{color:#6b6457;font-family:'DejaVu Sans Mono',monospace;font-size:19px}
.cinco{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:21px}.cinco i{width:28px;height:28px;border-radius:6px;border:2px solid #16130F}.cinco span{margin-left:10px;color:#6b6457}
</style></head><body><div class="f">
<h1>Cururu <small>folha de modelo, versão 2 (3D), 01/12/2026. Personagem original da Fonte de Mana, modelado por código (sem IA).</small></h1>
<div class="row" style="margin-top:26px">${cel(img.frente, 'frente', 420)}${cel(img.tres, '3/4', 420)}${cel(img.outro, '3/4, outro lado', 420)}
<div class="nota"><h2 style="margin-top:0">Quem é</h2>Sapo-cururu <b>viajante dos planos</b> que mora na Fonte de Mana. Coadjuvante: aparece ao lado do Paulo, <b>nunca sozinho</b>, responde, dá palpite e anota a regra no <b>livro</b> quando erra.
<h2>Assinatura</h2>Túnica azul-noite com barra de símbolos dourados, manto turquesa com <b>ombreiras</b> e gola alta, capa, <b>broche da fonte</b>, livro de regras com cinco abas e pena.
<h2>Paleta</h2>${paleta}</div></div>
<h2>Sete expressões</h2><div class="row">${img.exps.map(([s, n]) => cel(s, n, 300)).join('')}</div>
<h2>Seis bocas (a sincronia usa estas)</h2><div class="row">${img.bocas.map(([s, n]) => cel(s, n, 330)).join('')}</div>
<h2>Nove poses</h2><div class="row">${img.poses.map(([s, n]) => cel(s, n, 230)).join('')}</div>
</div></body></html>`;
  const f2 = html.replace(/\.html$/, '-f.html'); fs.writeFileSync(f2, folha);
  const pg2 = await b.newPage({ viewport: { width: 2400, height: 1200 } });
  await pg2.goto('file://' + f2); await pg2.evaluate(() => document.fonts.ready); await pg2.waitForTimeout(300);
  await pg2.screenshot({ path: path.join(DIR, 'folha_de_modelo.png'), fullPage: true });
  const fundos = [['#0F0F13', 'escuro da marca'], ['#EFEAE0', 'claro'], [`url(${furl(path.join(ROOT, 'tools/avatar/exemplo/cartas/arte-susurian-voidborn.jpg'))}) center/cover`, 'ilustração']];
  const f3 = html.replace(/\.html$/, '-c.html');
  fs.writeFileSync(f3, `<!doctype html><html><body style="margin:0;background:#fff;font:600 22px 'DejaVu Sans',sans-serif"><div style="display:grid;grid-template-columns:repeat(3,auto);gap:16px;padding:20px;align-items:end">${fundos.map(([bg, n]) => [600, 360, 180].map(w => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="background:${bg};width:${w}px;height:${Math.round(w * 1.4)}px;border-radius:10px;overflow:hidden"><img src="${cons}" style="width:${w}px"></div><span>${n}, ${w} px</span></div>`).join('')).join('')}</div></body></html>`);
  await pg2.goto('file://' + f3); await pg2.waitForTimeout(300);
  fs.mkdirSync(path.join(DIR, 'teste'), { recursive: true });
  await pg2.screenshot({ path: path.join(DIR, 'teste', 'consistencia.png'), fullPage: true });
  await b.close();
  [html, f2, f3].forEach(f => fs.rmSync(f, { force: true }));
  console.log('OK, ' + path.relative(ROOT, path.join(DIR, 'folha_de_modelo.png')) + ' e ' + path.relative(ROOT, path.join(DIR, 'teste', 'consistencia.png')));
})();
