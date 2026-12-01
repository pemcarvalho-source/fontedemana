/* Sincronia labial do avatar: áudio para forma de boca, quadro a quadro (30 fps).
   O Rhubarb Lip Sync não pôde rodar nesta máquina (ver tools/avatar/DECISOES.md), então este é o plano B do briefing,
   reforçado: além do volume (RMS), cada quadro mede a taxa de cruzamentos por zero e a parte grave da energia, o que
   separa vogal aberta (a, é), vogal fechada e arredondada (o, u), som chiado (s, f, x) e silêncio. Com histerese e
   tempo mínimo em cada estado, a boca não treme; pausa de mais de 120 ms fecha a boca.
   Saída: lista de quadros {estado, abre, larg, redondo, fv, env} (env = volume normalizado de 0 a 1). */
'use strict';
const cp = require('child_process');

const FPS = 30, SR = 16000;
/* formas de boca do personagem (as mesmas 6 da folha de modelo) e o que cada uma pede ao rig */
const FORMAS = {
  fechada: { abre: 0, larg: 1, redondo: 0, fv: 0 },
  entreaberta: { abre: 0.24, larg: 0.92, redondo: 0, fv: 0 },
  aberta: { abre: 0.55, larg: 0.95, redondo: 0, fv: 0 },
  bem_aberta: { abre: 0.86, larg: 1, redondo: 0, fv: 0 },
  redonda: { abre: 0.42, larg: 0.62, redondo: 0.75, fv: 0 },
  fv: { abre: 0, larg: 0.88, redondo: 0, fv: 1 }
};
/* Rhubarb (A a H e X) para as 6 formas, para quando o Rhubarb puder rodar */
const RHUBARB = { A: 'fechada', B: 'entreaberta', C: 'aberta', D: 'bem_aberta', E: 'redonda', F: 'redonda', G: 'fv', H: 'entreaberta', X: 'fechada' };

function pcm(arquivo) {
  const p = cp.spawnSync('ffmpeg', ['-v', 'error', '-i', arquivo, '-vn', '-ac', '1', '-ar', String(SR), '-f', 's16le', '-'], { maxBuffer: 1 << 29 });
  if (p.status !== 0) throw new Error('ffmpeg não leu o áudio ' + arquivo + ': ' + String(p.stderr).slice(-300));
  const b = p.stdout, n = Math.floor(b.length / 2), x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = b.readInt16LE(i * 2) / 32768;
  return x;
}

/* medidas por quadro: volume em dB, cruzamentos por zero e fração grave (< ~900 Hz) da energia */
function medidas(x) {
  const passo = SR / FPS, q = Math.ceil(x.length / passo), out = [];
  const a = Math.exp(-2 * Math.PI * 900 / SR); let lp = 0;
  const grave = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { lp = (1 - a) * x[i] + a * lp; grave[i] = lp; }
  for (let k = 0; k < q; k++) {
    const i0 = Math.floor(k * passo), i1 = Math.min(x.length, Math.floor((k + 1) * passo));
    let e = 0, eg = 0, z = 0;
    for (let i = i0; i < i1; i++) { e += x[i] * x[i]; eg += grave[i] * grave[i]; if (i > i0 && (x[i] >= 0) !== (x[i - 1] >= 0)) z++; }
    const n = Math.max(1, i1 - i0);
    out.push({ db: 10 * Math.log10(e / n + 1e-10), zcr: z / n, grave: eg / (e + 1e-12) });
  }
  return out;
}

/* do áudio para os quadros da boca */
function analisa(arquivo, opts) {
  opts = opts || {};
  const M = medidas(pcm(arquivo));
  const ord = M.map(m => m.db).sort((a, b) => a - b), pct = p => ord[Math.min(ord.length - 1, Math.floor(p * ord.length))];
  const piso = Math.max(pct(0.1), -62) + 7, topo = Math.max(pct(0.97), piso + 8);
  const env = M.map(m => Math.max(0, Math.min(1, (m.db - piso) / (topo - piso))));
  /* estado bruto de cada quadro; o "grave" é comparado dentro da própria fala (cada voz tem o seu timbre) */
  const voz = M.filter((m, i) => env[i] >= 0.3).map(m => m.grave).sort((a, b) => a - b);
  const g80 = voz.length ? voz[Math.floor(0.8 * (voz.length - 1))] : 1;
  /* abertura também relativa à fala: o terço mais baixo entreabre, o quarto mais alto abre bem */
  const ev = env.filter(v => v >= 0.1).sort((a, b) => a - b), pe = p => ev.length ? ev[Math.floor(p * (ev.length - 1))] : 0.5;
  const t30 = Math.max(0.2, pe(0.28)), t75 = Math.max(t30 + 0.05, pe(0.75));
  const bruto = M.map((m, i) => {
    const v = env[i];
    if (v < 0.1) return 'fechada';
    if (m.zcr > 0.2 && v < 0.6) return 'fv';                    /* chiado: s, f, x, v */
    if (v < t30) return 'entreaberta';
    if (m.grave >= g80 && v < 0.95) return 'redonda';          /* energia mais grave da fala: o, u */
    return v > t75 ? 'bem_aberta' : 'aberta';
  });
  /* histerese: só troca de estado se o novo durar 2 quadros; pausa de 4 quadros (120+ ms) fecha a boca */
  const est = bruto.slice();
  for (let i = 1; i < est.length - 1; i++) if (est[i] !== est[i - 1] && est[i] !== est[i + 1] && est[i - 1] === est[i + 1]) est[i] = est[i - 1];
  let i = 0;
  while (i < est.length) {
    if (env[i] < 0.1) { let j = i; while (j < est.length && env[j] < 0.1) j++; if (j - i >= 4) for (let k = i; k < j; k++) est[k] = 'fechada'; i = j; } else i++;
  }
  return suaviza(est, env, opts);
}

/* sem áudio: sílabas espalhadas pelo tempo da fala (mesmo jeito do personagens.cjs), para o vídeo mudo */
function sintetica(texto, segundos) {
  const sil = (String(texto).toLowerCase().match(/[aeiouáéíóúâêôãõà]+/g) || []);
  const n = Math.ceil(segundos * FPS), ini = 0.1, fim = Math.max(ini + 0.5, segundos - 0.25);
  const env = new Array(n).fill(0), est = new Array(n).fill('fechada');
  const dur = (fim - ini) / Math.max(1, sil.length);
  sil.forEach((v, k) => {
    const t0 = ini + k * dur, t1 = t0 + dur * 0.8;
    const forma = /[ou]/.test(v) ? 'redonda' : /[aá]/.test(v) ? (k % 3 === 1 ? 'bem_aberta' : 'aberta') : 'entreaberta';
    for (let q = Math.floor(t0 * FPS); q < Math.min(n, Math.ceil(t1 * FPS)); q++) { est[q] = forma; env[q] = forma === 'entreaberta' ? 0.35 : 0.75; }
  });
  return suaviza(est, env, {});
}

/* do estado para os parâmetros do rig, com ataque rápido e soltura mais lenta (sem pular de forma) */
function suaviza(est, env, opts) {
  const out = []; let cur = Object.assign({}, FORMAS.fechada);
  for (let i = 0; i < est.length; i++) {
    const alvo = FORMAS[est[i]], abrindo = alvo.abre > cur.abre;
    const k = abrindo ? 0.85 : 0.6;
    const nv = {};
    for (const p of Object.keys(alvo)) nv[p] = cur[p] + (alvo[p] - cur[p]) * k;
    /* a abertura também acompanha o volume, para a boca respirar com a voz */
    if (est[i] !== 'fechada' && est[i] !== 'fv') nv.abre = nv.abre * (0.75 + 0.35 * env[i]);
    cur = nv;
    out.push(Object.assign({ estado: est[i], env: Math.round(env[i] * 1000) / 1000 }, round(nv)));
  }
  return out;
}
const round = o => { const r = {}; for (const k of Object.keys(o)) r[k] = Math.round(o[k] * 1000) / 1000; return r; };

/* atraso (em quadros) entre o volume do áudio e a abertura da boca, por correlação cruzada */
function atraso(quadros) {
  const a = quadros.map(q => q.env), b = quadros.map(q => q.abre);
  const m = x => x.reduce((s, v) => s + v, 0) / x.length;
  const ma = m(a), mb = m(b);
  let melhor = 0, best = -Infinity;
  for (let lag = -5; lag <= 5; lag++) {
    let s = 0;
    for (let i = 0; i < a.length; i++) { const j = i + lag; if (j >= 0 && j < b.length) s += (a[i] - ma) * (b[j] - mb); }
    if (s > best) { best = s; melhor = lag; }
  }
  return melhor;
}

module.exports = { analisa, sintetica, atraso, medidas, pcm, FORMAS, RHUBARB, FPS };
