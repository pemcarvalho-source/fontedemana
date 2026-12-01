/* Página de composição das cenas com o avatar (roda no Chromium, como o tiktok.cjs).
   pagina(ROOT, plano, opts) devolve o HTML; no navegador, window.quadro(t, P) desenha o quadro do segundo t com o avatar no
   estado P. Tudo o que entra na tela tem hora marcada (segundos absolutos no vídeo), então cada quadro sai igual sempre.
   Camadas, de trás para a frente: fundo (arte da carta e mesa), avatar, cena (título, cartas, opções, regra, legendas).
   Layout no quadro de 1080x1920: marca e chip em y 150, caixa de título de y 228 até ~440, coluna da direita (x 560 a 960)
   para cartas, opções e regra, avatar de corpo inteiro à esquerda com os pés em y 1700, legendas acima de y 1560. */
'use strict';
const fs = require('fs'), path = require('path');

const furl = p => 'file://' + p.split(path.sep).map(encodeURIComponent).join('/');
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rich = s => esc(s).replace(/&lt;(\/?)(b|i)&gt;/g, '<$1$2>');

const MIC = '<svg viewBox="0 0 24 24" width="30" height="30"><rect x="8" y="2" width="8" height="13" rx="4" fill="#D6B860"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" stroke="#D6B860" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';

function pagina(ROOT, plano, opts) {
  opts = opts || {};
  const css = fs.readFileSync(path.join(ROOT, 'tools/kit/kit.css'), 'utf8')
    .split('{{FONTS}}').join(furl(path.join(ROOT, 'tools/kit/fonts')))
    .split('{{LANDS}}').join(furl(path.join(ROOT, 'lands')));
  const arte = fs.readFileSync(path.join(ROOT, plano.personagem.arte), 'utf8');
  /* rig 3D: o Three.js entra inline e o personagem é desenhado num canvas WebGL transparente entre o fundo e a cena */
  const tres = plano.personagem.tipo === 'rig3d' ? require('./three.cjs').texto() : '';
  const NQ = plano.personagem.noQuadro;
  const fundo = plano.arte ? furl(path.join(ROOT, plano.arte)) : furl(path.join(ROOT, 'lands', 'B.jpg'));
  const pip = k => k === 'M' ? '<span class="pip p-M" style="--s:38px"><i class="wd wW"></i><i class="wd wU"></i><i class="wd wB"></i><i class="wd wR"></i><i class="wd wG"></i></span>' : `<span class="pip p-${k}" style="--s:38px"></span>`;
  const LET = 'ABCD';

  /* cada elemento leva data-i (entra) e, se sair antes do fim da cena, data-f; data-a = tipo de entrada */
  const el = (cls, ini, html, extra) => `<div class="${cls}" data-i="${ini}"${extra || ''}>${html}</div>`;
  const cenas = plano.cenas.map((c, ci) => {
    let h = '';
    /* caixa do título */
    if (c.titulo) h += el('titulo', c.ini, `<div class="kicker">${pip(c.cor || 'A')} ${esc(c.kicker)}</div><h1>${rich(c.titulo)}</h1>`, ' data-a="fade"');
    /* cartas */
    (c.cartas || []).forEach((k, j) => {
      const st = `left:${k.x}px;top:${k.y}px;width:${k.w}px;--r:${k.rot || 0}deg`;
      h += `<div class="carta" data-i="${k.ini}" data-a="pop" ${k.morre != null ? `data-m="${k.morre}"` : ''} style="${st}"><img src="${furl(path.join(ROOT, k.carta))}">${k.rotulo ? `<span class="rot">${esc(k.rotulo)}</span>` : ''}<span class="morto">Morreu</span></div>`;
    });
    if (c.credito) h += el('cred', c.ini, esc(c.credito), ` style="left:${c.credito_x || 600}px;top:${c.credito_y || 1300}px"`);
    /* opções do quiz e da resposta */
    if (c.opcoes) {
      const certa = c.certa ? LET.indexOf(c.certa) : -1, resp = certa >= 0;
      const ops = c.opcoes.map((o, j) => `<div class="op${j === certa ? ' ok' : resp ? ' no' : ''}" data-i="${resp ? c.ini + 0.15 : c.opIni[j]}" data-a="slide"><span class="lt">${LET[j]}</span><span class="ot">${rich(o)}</span>${j === certa ? '<span class="mk">✓</span>' : ''}</div>`).join('');
      h += `<div class="ops tbox fr-${c.cor || 'U'}${resp ? ' rp' : ''}" data-i="${resp ? c.ini : c.opIni[0]}" data-a="fade" style="top:${c.opsY || 470}px">${ops}</div>`;
    }
    /* contagem */
    if (c.contagem) h += `<div class="cd" data-i="${c.contagem.ini}" data-f="${c.contagem.ini + c.contagem.n}" data-a="pop" data-cd="${c.contagem.ini}|${c.contagem.n}" style="top:${c.contagem.y || 890}px"><div class="n">${c.contagem.n}</div><div class="t">${LET.slice(0, (c.opcoes || []).length || 3).split('').slice(0, -1).join(', ')} ou ${LET[((c.opcoes || []).length || 3) - 1]}?</div></div>`;
    /* regra */
    if (c.regra) h += el('regra', c.regra.ini, `<div class="rl">Regras Abrangentes</div><div class="rn">${esc(c.regra.numero)}</div>${c.regra.linhas.map(x => `<div class="rx">${rich(x)}</div>`).join('')}`, ` data-a="pop" style="top:${c.regra.y || 800}px"`);
    /* pergunta de escolha (vai para o comentário fixado) */
    if (c.escolha) h += el('esc tbox fr-M', c.escolha.ini, `<div class="eq">${rich(c.escolha.pergunta)}</div>${c.escolha.opcoes.map((o, j) => `<div class="eo"><span class="lt">${j + 1}</span>${rich(o)}</div>`).join('')}`, ` data-a="slide" style="top:${c.escolha.y || 470}px"`);
    /* legendas: balão do avatar, caixa do Paulo */
    if (!plano.semLegenda) (c.falas || []).forEach(f => {
      const y = f.legendaY;
      if (f.quem === 'avatar') h += `<div class="balao" data-i="${f.ini}" data-f="${f.fim + 0.25}" data-a="pop" style="top:${y}px"><div class="bq">${rich(f.texto)}</div><svg class="cauda" width="120" height="80" viewBox="0 0 120 80"><path d="M118 4 C90 20 60 40 4 70 C40 36 60 20 70 2Z" fill="#FBF5E4" stroke="#2A1D12" stroke-width="5" stroke-linejoin="round"/><path d="M60 2 L120 2 L120 14 L70 14Z" fill="#FBF5E4"/></svg></div>`;
      else h += `<div class="paulo" data-i="${f.ini}" data-f="${f.fim + 0.25}" data-a="fade" style="top:${y}px"><div class="pl">${MIC}<span>Paulo</span></div><div class="pt">${rich(f.texto)}</div></div>`;
    });
    return `<div class="cena" id="c${ci}" data-ini="${c.ini}" data-fim="${c.fim}" style="opacity:0">${h}</div>`;
  }).join('');

  const extra = `
html,body{margin:0;background:#0F0F13}
.canvas{width:1080px;height:1920px}
#bg{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden}
#art{position:absolute;left:-40px;right:-40px;top:0;height:1180px;background:url(${fundo}) 50% 40%/cover no-repeat;transform-origin:50% 30%}
#art::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,15,19,.62) 0%,rgba(15,15,19,.35) 30%,rgba(15,15,19,.55) 62%,#0F0F13 100%)}
#mesa{position:absolute;left:0;right:0;top:1590px;bottom:0;background:linear-gradient(180deg,#1b2a2e 0%,#141d21 40%,#0F0F13 100%);clip-path:polygon(4% 0,96% 0,100% 100%,0 100%)}
#mesa::before{content:"";position:absolute;left:5%;right:5%;top:22px;height:3px;background:linear-gradient(90deg,transparent,rgba(214,184,96,.55),transparent)}
#mesa::after{content:"";position:absolute;inset:0;background:var(--tex-grain);background-size:200px;opacity:.35;mix-blend-mode:overlay}
#dado{position:absolute;left:880px;top:1690px;width:74px;height:74px;transform:rotate(14deg)}
#av{position:absolute;left:0;top:0}
.cena{position:absolute;inset:0}
.topo{position:absolute;top:150px;left:120px;right:120px;display:flex;justify-content:space-between;align-items:center}
.topo .brand{font-size:52px}
.titulo{position:absolute;top:228px;left:110px;right:110px;background:rgba(15,15,19,.78);border-radius:26px;padding:22px 34px 28px;box-shadow:0 18px 40px -12px rgba(0,0,0,.7);border:1px solid rgba(214,184,96,.25)}
.titulo .kicker{font-size:27px}
.titulo h1{font-family:CZ;font-weight:700;font-size:58px;line-height:1.08;margin-top:12px;color:#F3EEE2}
.carta{position:absolute;transform:rotate(var(--r))}
.carta img{display:block;width:100%;border-radius:16px;box-shadow:0 0 0 5px #0b0a09,0 30px 60px -16px rgba(0,0,0,.95)}
.carta .rot{position:absolute;left:-14px;top:-18px;font-family:CZ;font-weight:700;font-size:26px;letter-spacing:.1em;text-transform:uppercase;background:#D6B860;color:#16130F;padding:6px 16px;border-radius:99px;box-shadow:0 6px 14px rgba(0,0,0,.6)}
.carta .morto{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) rotate(-14deg);font-family:CZ;font-weight:700;font-size:30px;letter-spacing:.12em;text-transform:uppercase;color:#fff;background:#8c1d12;padding:6px 16px;border-radius:10px;border:3px solid #fff;opacity:0}
.cred{position:absolute;font-family:CP;font-style:italic;font-size:24px;color:var(--muted)}
.ops{position:absolute;left:560px;right:96px;padding:6px 24px}
.op{display:grid;grid-template-columns:58px 1fr 44px;gap:14px;align-items:center;padding:14px 0;border-bottom:2px solid rgba(0,0,0,.14)}
.op:last-child{border-bottom:0}
.op .lt{width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:CZ;font-weight:700;font-size:34px;color:#F3EEE2;background:#2a2620;box-shadow:-3px 3px 0 rgba(0,0,0,.9)}
.op .ot{font-family:CP;font-weight:600;font-size:36px;line-height:1.08;color:#16130F}
.op .mk{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'DejaVu Sans',sans-serif;font-weight:700;font-size:28px;color:#fff;background:#1F6B3F}
.op.ok{background:rgba(31,107,63,.16);border-radius:12px;margin:0 -12px;padding:14px 12px;border-bottom-color:transparent}
.op.ok .lt{background:#1F6B3F}
.op.no{opacity:.42}.op.no .ot{text-decoration:line-through;text-decoration-thickness:3px}
.rp .op{padding:9px 0}.rp .op .ot{font-size:32px}.rp .op.ok{padding:9px 12px}.rp .op .lt{width:50px;height:50px;font-size:30px}
.cd{position:absolute;left:600px;width:330px;display:flex;flex-direction:column;align-items:center;gap:14px}
.cd .n{width:210px;height:210px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:CD;font-weight:900;font-size:140px;line-height:1;color:var(--goldtxt);background:rgba(15,15,19,.85);box-shadow:0 0 0 8px var(--goldtxt),0 30px 60px -10px rgba(0,0,0,.9)}
.cd .t{font-family:CZ;font-weight:700;font-size:36px;color:#F3EEE2;background:rgba(15,15,19,.75);padding:8px 24px;border-radius:40px}
.regra{position:absolute;left:560px;right:96px;background:rgba(15,15,19,.88);border:3px solid #D6B860;border-radius:22px;padding:18px 26px 22px;box-shadow:0 24px 50px -14px rgba(0,0,0,.9)}
.regra .rl{font-family:CZ;font-weight:700;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:#B9B2A3}
.regra .rn{font-family:CP;font-weight:600;font-size:92px;line-height:1;color:#D6B860;margin:0 0 6px;letter-spacing:.01em}
.regra .rx{font-family:CP;font-weight:600;font-size:33px;line-height:1.14;color:#F3EEE2;margin-top:8px}
.esc{position:absolute;left:560px;right:96px;padding:18px 26px 22px}
.esc .eq{font-family:CZ;font-weight:700;font-size:34px;line-height:1.12;color:#16130F;margin-bottom:10px}
.esc .eo{display:flex;gap:14px;align-items:center;font-family:CP;font-weight:600;font-size:35px;line-height:1.1;color:#16130F;padding:10px 0;border-top:2px solid rgba(0,0,0,.14)}
.esc .eo .lt{flex:0 0 46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:CZ;font-weight:700;font-size:26px;color:#F3EEE2;background:#2a2620}
.balao{position:absolute;left:575px;right:96px;transform-origin:0% 60%}
.balao .bq{position:relative;z-index:1;background:#FBF5E4;color:#16130F;border:5px solid #2A1D12;border-radius:30px;padding:18px 24px 20px;font-family:CP;font-weight:600;font-size:39px;line-height:1.13;box-shadow:0 16px 30px -10px rgba(0,0,0,.7)}
.balao .cauda{position:absolute;left:-104px;top:24px;z-index:2}
.paulo{position:absolute;left:560px;right:96px;background:rgba(15,15,19,.86);border-left:7px solid #D6B860;border-radius:16px;padding:14px 22px 18px;box-shadow:0 16px 30px -10px rgba(0,0,0,.7)}
.paulo .pl{display:flex;align-items:center;gap:8px;font-family:CZ;font-weight:700;font-size:23px;letter-spacing:.14em;text-transform:uppercase;color:#D6B860}
.paulo .pt{font-family:CP;font-weight:600;font-size:38px;line-height:1.13;color:#F3EEE2;margin-top:6px}
#guia{position:absolute;left:40px;top:96px;font-family:CZ;font-weight:700;font-size:20px;letter-spacing:.14em;text-transform:uppercase;color:rgba(243,238,226,.75);background:rgba(15,15,19,.6);border:1px solid rgba(243,238,226,.35);padding:5px 12px;border-radius:8px;display:none}`;

  const dado = `<svg id="dado" viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" rx="18" fill="#B23A2A" stroke="#2A1D12" stroke-width="5"/><rect x="14" y="12" width="66" height="20" rx="8" fill="#fff" opacity=".18"/>${[[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#F3EEE2"/>`).join('')}</svg>`;

  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}${extra}</style></head><body>
<div class="canvas" id="cv"><div id="bg"><div id="art"></div><div id="mesa"></div>${dado}</div>
<canvas id="av" width="1080" height="1360" style="position:absolute;left:0;top:560px;width:1080px;height:1360px"></canvas>
<div class="topo"${plano.semMarca ? ' style="display:none"' : ''}><div class="brand">Fonte <span class="de">de</span> Mana</div>${plano.chip ? `<span class="chip">${esc(plano.chip)}</span>` : ''}</div>
${cenas}<div id="guia">voz guia</div></div>
<script>${tres}</script><script>${arte}</script>
<script>
const NQ = ${JSON.stringify(NQ)}, FADE = ${plano.fade || 0.4}, DUR = ${plano.dur};
const cenas = [...document.querySelectorAll('.cena')];
const els = [...document.querySelectorAll('[data-i]')];
const art = document.getElementById('art');
/* o canvas 3D cobre só a metade de baixo (y 560 a 1920), onde o personagem fica: menos pixels por quadro */
const palco = AVATAR3D.palco(document.getElementById('av'), { largura: 1080, altura: 1360, alvoX: NQ.x, alvoPes: NQ.pes - 560, alturaPx: NQ.altura || 980, escalaPixel: ${plano.escalaPixel || 1} });
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
window.guia = on => { document.getElementById('guia').style.display = on ? 'block' : 'none'; };
window.quadro = (t, P, avatarSo) => {
  /* fundo: zoom lento contínuo (nunca fica parado) */
  art.style.transform = 'scale(' + (1.0 + 0.06 * (t / DUR)) + ')';
  /* cenas: troca com fade de FADE s */
  cenas.forEach((c, i) => {
    const a = +c.dataset.ini, b = +c.dataset.fim;
    let o = 1;
    if (i > 0) o = Math.min(o, suave((t - a + FADE / 2) / FADE));
    if (i < cenas.length - 1) o = Math.min(o, 1 - suave((t - b + FADE / 2) / FADE));
    c.style.opacity = o; c.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
  });
  /* elementos: entram na hora marcada (fade, pop ou slide), saem em data-f */
  els.forEach(e => {
    const i = +e.dataset.i, f = e.dataset.f != null ? +e.dataset.f : null, k = (t - i) / 0.28;
    let o = suave(k), tr = '';
    if (f != null) o = Math.min(o, 1 - suave((t - f) / 0.2));
    const a = e.dataset.a || 'fade', base = e.classList.contains('carta') ? ' rotate(var(--r))' : '';
    if (a === 'pop') { const s = k <= 0 ? 0.85 : k >= 1 ? 1 : 0.85 + 0.15 * suave(k) + 0.07 * Math.sin(Math.PI * k); tr = 'scale(' + s + ')'; }
    else if (a === 'slide') tr = 'translateX(' + (1 - suave(k)) * 60 + 'px)';
    else tr = 'translateY(' + (1 - suave(k)) * 22 + 'px)';
    e.style.opacity = o; e.style.transform = tr + base;
    /* carta que morre no board wipe */
    if (e.dataset.m != null) {
      const m = suave((t - +e.dataset.m) / 0.35);
      e.querySelector('img').style.filter = 'grayscale(' + m + ') brightness(' + (1 - 0.45 * m) + ')';
      e.querySelector('.morto').style.opacity = m;
      e.style.transform = tr + ' rotate(calc(var(--r) + ' + (m * 7) + 'deg)) translateY(' + (m * 14) + 'px)';
    }
    /* contagem regressiva */
    if (e.dataset.cd) { const [c0, n] = e.dataset.cd.split('|').map(Number); e.querySelector('.n').textContent = Math.max(1, Math.min(n, n - Math.floor(t - c0))); }
  });
  /* avatar */
  if (P) palco.desenha(P);

  if (avatarSo) { document.getElementById('bg').style.display = 'none'; cenas.forEach(c => c.style.display = 'none'); document.querySelector('.topo').style.display = 'none'; document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; document.getElementById('cv').style.background = 'none'; }
};
</script></body></html>`;
}

module.exports = { pagina };
