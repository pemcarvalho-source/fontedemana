/* Animação do avatar: da linha do tempo de uma cena para o estado completo do rig em cada quadro (30 fps).
   Uso:
     const tl = linha(personagem, { dur, falas, chaves, reacoes, entrada, semente });
     for (let i = 0; i < tl.n; i++) P = tl.quadro(i);   // P vai para AVATAR.desenha(P) no navegador
   falas:   [{ quem: 'avatar' | 'paulo', ini, boca: [quadros de lib/boca.cjs] }]  (ini em segundos dentro da cena)
   chaves:  [{ t, pose, exp, olhar }]  pose e exp são nomes do personagem.json; olhar: camera | carta | paulo | baixo | cima
   reacoes: [{ t, tipo, dur }]  enquanto o Paulo fala: acena | franze | arregala | ri | hmm | punch (o avatar cresce 6% na revelação)
   entrada: 'pulo' (entra pulando pela esquerda nos primeiros 0,45 s) | 'passo' (entra andando, 0,5 s) | 'pop' | null
   Vida própria sempre ligada: respiração, piscadas a cada 2,5 a 5 s, troca de peso entre os pés, cabeça que acompanha a voz. */
'use strict';
const FPS = 30;

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const suave = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const clone = o => JSON.parse(JSON.stringify(o));

/* gerador pseudoaleatório determinístico (o mesmo roteiro sempre gera o mesmo vídeo) */
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* mistura numérica de dois objetos (formas de mão e objetos trocam na metade) */
function mistura(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, t);
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const o = {};
    for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) {
      if (!(k in a)) o[k] = t > 0.5 ? b[k] : (typeof b[k] === 'number' ? b[k] : undefined);
      else if (!(k in b)) o[k] = t > 0.5 ? (typeof a[k] === 'number' ? a[k] : undefined) : a[k];
      else o[k] = mistura(a[k], b[k], t);
    }
    return o;
  }
  return t < 0.5 ? a : b;
}

function linha(pers, cfg) {
  const n = Math.max(1, Math.round(cfg.dur * FPS));
  const R = rng(cfg.semente || 7);
  const POSES = pers.poses, EXP = pers.expressoes, OLHAR = pers.olhar;
  const chaves = (cfg.chaves || []).slice().sort((a, b) => a.t - b.t);
  if (!chaves.length || chaves[0].t > 0) chaves.unshift({ t: 0, pose: 'idle', exp: 'neutra', olhar: 'camera' });
  /* cada chave herda o que não disse da anterior */
  for (let i = 1; i < chaves.length; i++) chaves[i] = Object.assign({}, chaves[i - 1], chaves[i]);
  const falas = cfg.falas || [], reacoes = cfg.reacoes || [];

  /* piscadas: intervalos de 2,5 a 5 s, 4 quadros (130 ms) cada */
  const piscadas = []; let tp = 0.8 + R() * 1.5;
  while (tp < cfg.dur) { piscadas.push(tp); tp += 2.5 + R() * 2.5; }
  const fase = R() * 10;

  function estadoChave(t, campo, TR) {
    let k = 0; while (k + 1 < chaves.length && chaves[k + 1].t <= t) k++;
    const cur = chaves[k], prev = chaves[Math.max(0, k - 1)];
    const b = k === 0 ? 1 : suave((t - cur.t) / TR);
    return { de: prev[campo], para: cur[campo], b, t0: cur.t };
  }

  function quadro(i) {
    const t = i / FPS;
    const P = { t, corpo: { x: 0, y: 0, inclina: 0, escala: 1, estica: 0 } };

    /* pose (braços, ombros, inclinação, giro), 0,3 s de transição com um pequeno exagero no fim */
    const ep = estadoChave(t, 'pose', 0.3);
    const pa = POSES[ep.de] || POSES.idle, pb = POSES[ep.para] || POSES.idle;
    const bOver = ep.b < 1 ? ep.b + Math.sin(ep.b * Math.PI) * 0.08 : 1;
    const pose = mistura(clone(pa), clone(pb), bOver);
    P.bracoE = pose.bracoE; P.bracoD = pose.bracoD; P.ombros = pose.ombros || 0; P.vira = pose.vira || 0;
    P.corpo.inclina = pose.inclina || 0;
    /* rig 3D: livro na frente do peito, escrita, cabeça baixa e pulinho de comemoração */
    const pDe = POSES[ep.de] || {}, pPara = POSES[ep.para] || {};
    if (pPara.livro && ep.b > 0.45) P.livro = pPara.livro; else if (pDe.livro && ep.b < 0.55) P.livro = pDe.livro;
    const escreveAgora = pPara.escreve && ep.b > 0.6;
    if (escreveAgora && P.bracoD && P.bracoD.alvo) {
      /* a mão corre pela linha (1,1 s) e volta para a próxima; tremidinha das letras por cima */
      const u = ((t - ep.t0) * 0.9) % 1, ida = u < 0.82 ? u / 0.82 : 1 - (u - 0.82) / 0.18;
      const a = P.bracoD.alvo;
      P.bracoD = Object.assign({}, P.bracoD, { alvo: [a[0] + (ida - 0.5) * 0.22 + Math.sin(t * 2 * Math.PI * 3.3) * 0.012, a[1] - Math.floor((t - ep.t0) * 0.9) % 3 * 0.025 + Math.sin(t * 2 * Math.PI * 6.6) * 0.01, a[2]] });
      P.escreve = t;
    }
    P.cabecaFrente = lerp(pDe.cabecaFrente || 0, pPara.cabecaFrente || 0, ep.b);
    const pulo = lerp(pDe.pulo || 0, pPara.pulo || 0, ep.b);

    /* expressão, 0,2 s de transição */
    const ee = estadoChave(t, 'exp', 0.2);
    const xa = EXP[ee.de] || EXP.neutra, xb = EXP[ee.para] || EXP.neutra;
    const ex = mistura(clone(xa), clone(xb), ee.b);
    P.olhos = Object.assign({ pal: 0.18, palBaixo: 0.08, x: 0, y: 0, arregala: 0, feliz: 0 }, ex.olhos);
    P.sobr = ex.sobr; P.cabeca = Object.assign({ rot: 0, dx: 0, dy: 0 }, ex.cabeca);
    const bocaExp = Object.assign({ abre: 0, larg: 1, redondo: 0, sorriso: 0.3, assim: 0, fv: 0 }, ex.boca);

    /* olhar */
    const eo = estadoChave(t, 'olhar', 0.18);
    const oa = OLHAR[eo.de] || OLHAR.camera, ob = OLHAR[eo.para] || OLHAR.camera;
    if (!(xb.olhos && 'x' in xb.olhos)) { P.olhos.x = lerp(oa.x, ob.x, eo.b); P.olhos.y = lerp(oa.y, ob.y, eo.b); }
    /* microssacadas */
    P.olhos.x += Math.sin(t * 0.9 + fase) * 0.05 + (Math.floor(t * 0.7 + fase) % 3 === 0 ? 0.06 : 0);
    P.olhos.y += Math.sin(t * 0.7 + fase * 2) * 0.04;

    /* vida própria: respiração, troca de peso, balanço leve */
    P.resp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 3.4 + fase);
    P.peso = Math.sin(t * 2 * Math.PI / 6.5 + fase) * 0.6;
    P.corpo.y = -Math.abs(Math.sin(t * 2 * Math.PI / 3.4 + fase)) * 2;
    P.corpo.inclina += Math.sin(t * 2 * Math.PI / 5.1 + fase) * 0.8;
    P.cabeca.rot += Math.sin(t * 2 * Math.PI / 4.3 + fase) * 1.4;
    P.cabeca.dx += Math.sin(t * 2 * Math.PI / 5.7 + fase) * 2;

    /* fala do avatar: boca no áudio, cabeça e sobrancelha acompanham os picos */
    let falando = null, env = 0;
    for (const f of falas) {
      if (f.quem !== 'avatar' || !f.boca) continue;
      const q = Math.round((t - f.ini) * FPS);
      if (q >= 0 && q < f.boca.length) { falando = f.boca[q]; env = f.boca[q].env || 0; }
    }
    if (pulo > 0.01) { const h = Math.abs(Math.sin(t * Math.PI * 2.6)); P.corpo.y -= pulo * h * 26; P.corpo.estica = pulo * (h > 0.9 ? -0.04 : 0.03 * h); }
    if (falando) {
      const abre = falando.abre;
      P.boca = { abre, larg: falando.larg, redondo: falando.redondo, fv: falando.fv, sorriso: bocaExp.sorriso * (1 - abre * 0.6) + 0.1, assim: bocaExp.assim * 0.5 };
      P.cabeca.dy += -env * 7; P.cabeca.rot += env * 2.2 * Math.sin(t * 3.1);
      P.sobr = mistura(P.sobr, { e: { y: -12, rot: 0 }, d: { y: -12, rot: 0 } }, env * 0.35);
      P.olhos.pal = Math.max(0, P.olhos.pal - 0.06);
      /* gesto de fala: a mão livre acompanha as sílabas e o corpo balança um pouco */
      if (P.bracoD && P.bracoD.alvo && !escreveAgora && ep.para !== 'comemora') { const a = P.bracoD.alvo; P.bracoD = Object.assign({}, P.bracoD, { alvo: [a[0] + env * 0.03, a[1] + env * 0.07, a[2] + env * 0.04] }); }
      P.vira += Math.sin(t * 0.9 + fase) * 0.05;
    } else P.boca = bocaExp;

    /* reações enquanto o Paulo fala (boca fechada, micro-movimentos) */
    for (const r of reacoes) {
      const d = r.dur || 1, u = (t - r.t) / d;
      if (u < 0 || u > 1) continue;
      const env2 = Math.sin(u * Math.PI);
      if (r.tipo === 'acena') P.cabeca.dy += Math.sin(u * Math.PI * 4) * 10 * env2;
      if (r.tipo === 'franze') { P.sobr = mistura(P.sobr, { e: { y: 10, rot: 12 }, d: { y: 10, rot: 12 } }, env2); P.boca = mistura(P.boca, { sorriso: -0.25, assim: 0.3 }, env2); }
      if (r.tipo === 'arregala') { P.olhos.arregala = Math.max(P.olhos.arregala, env2); P.olhos.pal *= 1 - env2; P.sobr = mistura(P.sobr, { e: { y: -30, rot: -4 }, d: { y: -30, rot: -4 } }, env2); }
      if (r.tipo === 'ri') { P.olhos.feliz = env2 > 0.4 ? 1 : 0; P.ombros += Math.abs(Math.sin(u * Math.PI * 6)) * 0.5 * env2; P.boca = mistura(P.boca, { sorriso: 0.9, abre: 0.35 }, env2); }
      if (r.tipo === 'punch') P.corpo.escala *= 1 + 0.06 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2) * (1 - Math.max(0, u - 0.6) / 0.4 * 0.6);
      if (r.tipo === 'hmm') { P.cabeca.rot += 5 * env2; P.olhos.x = lerp(P.olhos.x, 0.6, env2); P.olhos.y = lerp(P.olhos.y, -0.7, env2); }
    }

    /* piscada (não pisca de olho fechado de alegria) */
    for (const tb of piscadas) {
      const u = (t - tb) / 0.13;
      if (u >= 0 && u <= 1 && !(P.olhos.feliz > 0.5)) P.olhos.pal = Math.max(P.olhos.pal, Math.sin(u * Math.PI));
    }

    /* entrada nos primeiros 0,45 s */
    if (cfg.entrada === 'pulo') {
      const T = 0.45, u = t / T;
      if (u < 1) {
        const e = 1 - Math.pow(1 - u, 2);
        P.corpo.x = lerp(-460, 0, e); P.corpo.y += -190 * Math.sin(Math.PI * u);
        P.corpo.estica = u < 0.15 ? -0.08 : 0.06 * Math.sin(Math.PI * u);
        P.olhos.arregala = 0.6; P.boca = mistura(P.boca, { abre: 0.3, redondo: 0.6, larg: 0.6 }, 1 - u);
        const braco = b => b && b.alvo ? mistura(b, { alvo: [1.15, 1.25, 0.35] }, Math.sin(Math.PI * u)) : mistura(b, { ombro: 70, cotovelo: -20 }, Math.sin(Math.PI * u));
        P.bracoE = braco(P.bracoE); P.bracoD = braco(P.bracoD);
      } else if (u < 2.2) {
        const w = (u - 1) / 1.2; P.corpo.estica = -0.07 * Math.exp(-w * 4) * Math.cos(w * 9);
      }
    } else if (cfg.entrada === 'passo') {
      /* entra andando pela esquerda em dois passinhos, 0,5 s */
      const u = t / 0.5;
      if (u < 1) { const e = 1 - Math.pow(1 - u, 2); P.corpo.x = lerp(-300, 0, e); P.corpo.y += -Math.abs(Math.sin(u * Math.PI * 2)) * 22; P.peso = Math.sin(u * Math.PI * 2) * 1.2; P.vira += 0.25 * (1 - u); }
    } else if (cfg.entrada === 'pop') {
      const u = t / 0.35; if (u < 1) P.corpo.escala = 0.5 + 0.5 * suave(u) + Math.sin(u * Math.PI) * 0.08;
    }
    P.cabeca.frente = (P.cabeca.frente || 0) + (P.cabecaFrente || 0);
    return P;
  }
  return { n, quadro, piscadas };
}

module.exports = { linha, FPS };
