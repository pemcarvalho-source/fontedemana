#!/usr/bin/env node
/* Render do avatar da Fonte de Mana: roteiro e áudios entram, vídeo e camadas do personagem saem.
   Uso:
     node tools/avatar/render.cjs <roteiro.json> <pasta-de-audios> <pasta-de-saida> [opções]
     node tools/avatar/render.cjs <roteiro.json> --voz-guia <pasta-de-saida> [opções]
     node tools/avatar/render.cjs <roteiro.json> --sem-audio <pasta-de-saida> [opções]
   <pasta-de-audios>: um arquivo por fala, com o nome do campo "arquivo" da fala (cena_1, cena_2...), em qualquer formato
   que o ffmpeg leia (m4a, mov, mp4, wav, mp3). O silêncio das pontas é cortado, como no tiktok.cjs.
   --voz-guia: fala sintética local (lib/voz.cjs) no lugar do Paulo, com a etiqueta "voz guia" no vídeo.
   --sem-audio: sem voz nenhuma; o tempo de cada fala é estimado e a boca segue um ritmo de sílabas.
   Opções:
     --nome <base>    nome dos arquivos de saída (padrão: video)
     --camadas        também gera o clipe do avatar com fundo transparente, um por cena (WebM VP9 com alfa) e um
                      PNG por quadro do vídeo inteiro, para o compositor do repositório sobrepor
     --legendas-sem-audio   também gera <base>_sem_audio.mp4 (mesmo vídeo, sem voz, só com as legendas)
     --quadros <lista>      só salva estes quadros em PNG (ex.: 0,45,300), para revisão
   Saída: <base>.mp4 (1080x1920, 30 fps, H.264, AAC 48 kHz, -14 LUFS), <base>.json (tempos de cada cena e fala). */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const boca = require('./lib/boca.cjs'), anima = require('./lib/animacao.cjs'), voz = require('./lib/voz.cjs');
const { pagina } = require('./lib/cena.cjs'), { valida } = require('./lib/valida.cjs');

const ROOT = path.resolve(__dirname, '../..');
const FPS = 30, FADE = 0.4;
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] || true) : null; };
const flag = k => args.includes(k);
if (args.length < 3) { console.error('Uso: node tools/avatar/render.cjs <roteiro.json> <pasta-de-audios | --voz-guia | --sem-audio> <pasta-de-saida> [--nome base] [--camadas] [--legendas-sem-audio]'); process.exit(2); }
const ROTEIRO = path.resolve(args[0]);
const MODO = args[1] === '--voz-guia' ? 'guia' : args[1] === '--sem-audio' ? 'mudo' : 'paulo';
const AUDIOS = MODO === 'paulo' ? path.resolve(args[1]) : null;
const SAIDA = path.resolve(args[2]);
const BASE = opt('--nome') || 'video';

function run(cmd, a, o) {
  const p = cp.spawnSync(cmd, a, Object.assign({ encoding: 'utf8', maxBuffer: 1 << 28, timeout: 900000 }, o || {}));
  if (p.status !== 0) throw new Error(cmd + ' falhou: ' + String((p.stderr || '') + (p.stdout || '')).slice(-900));
  return p;
}
const dur = f => parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout.trim());
const estima = txt => Math.max(1.2, String(txt).split(/\s+/).filter(Boolean).length / 2.7 + 0.4);

function loadPlaywright() {
  const cands = ['playwright', 'playwright-core'];
  try { const g = cp.execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); cands.push(path.join(g, 'playwright'), path.join(g, 'playwright-core'), path.join(g, '@playwright/mcp/node_modules/playwright')); } catch (e) {}
  cands.push(path.join(os.tmpdir(), 'fdm-playwright/node_modules/playwright-core'));
  for (const c of cands) { try { return require(c); } catch (e) {} }
  throw new Error('Playwright não encontrado (rode uma vez o tools/pauta/tiktok.cjs, que instala numa pasta temporária)');
}
function chromePath() {
  const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers';
  try { for (const d of fs.readdirSync(base).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])) { const p = path.join(base, d, 'chrome-linux', 'chrome'); if (fs.existsSync(p)) return p; } } catch (e) {}
  return undefined;
}

/* ---------- áudios ---------- */
function achaAudio(nome) {
  const fs0 = fs.readdirSync(AUDIOS).filter(f => path.parse(f).name.toLowerCase() === nome.toLowerCase());
  return fs0.length ? path.join(AUDIOS, fs0[0]) : null;
}
/* corta o silêncio das pontas (mesmo filtro do tiktok.cjs) e deixa em wav 48 kHz mono */
function limpa(src, dst) {
  run('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vn', '-af', 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.15,areverse,aresample=48000', '-ac', '1', dst]);
  return dst;
}

/* volume no padrão das redes em duas passadas (-14 LUFS, pico até -1,5 dB): com a contagem do quiz em silêncio,
   a passada única fica abaixo do alvo */
function normaliza(src, dst) {
  const alvo = 'I=-14:TP=-1.5:LRA=11';
  const m = cp.spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', src, '-af', 'loudnorm=' + alvo + ':print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
  const j = JSON.parse(((m.stderr || '').match(/\{[\s\S]*\}/) || ['{}'])[0]);
  const af = j.input_i ? `loudnorm=${alvo}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=48000` : 'loudnorm=' + alvo + ',aresample=48000';
  run('ffmpeg', ['-y', '-v', 'error', '-i', src, '-af', af, '-ar', '48000', '-ac', '2', dst]);
  return dst;
}

/* ---------- linha do tempo ---------- */
function plano(r, pers, tempos) {
  const P = { personagem: pers, arte: r.arte, chip: r.chip || null, semMarca: !!r.semMarca, semLegenda: !!r.semLegenda, cenas: [], fade: FADE };
  let cur = 0;
  const falasAbs = [];
  r.cenas.forEach((c, ci) => {
    const cena = Object.assign({}, c, { ini: cur });
    let t = cur + (ci === 0 ? 0.1 : 0.15);
    cena.falas = (c.falas || []).map((f, k) => {
      const d = tempos[f.arquivo].dur;
      const F = Object.assign({}, f, { ini: t, fim: t + d });
      t = F.fim + (f.contagem ? 0 : 0.2);
      if (f.contagem) { cena.contagem = { ini: F.fim + 0.05, n: f.contagem, y: c.contagemY }; t = F.fim + 0.05 + f.contagem; }
      falasAbs.push(F);
      return F;
    });
    cena.fim = Math.max(t + (c.respiro || 0.2), cur + (c.minimo || 2.2), cur + (c.duracao || 0));
    /* onde cada parte entra (segundos absolutos) */
    const fRef = (ref, frac) => { const F = cena.falas[(ref || 1) - 1] || cena.falas[0]; return F ? F.ini + (F.fim - F.ini) * (frac == null ? 0 : frac) : cena.ini; };
    cena.cartas = (c.cartas || []).map((k, j) => Object.assign({}, k, { ini: k.entra != null ? fRef(k.entra.fala, k.entra.frac) : cena.ini + 0.1 + j * 0.35, morre: k.morre ? fRef(k.morre.fala, k.morre.frac) : null }));
    if (c.opcoes) { const q = fRef(c.opcoesFala || 1, 0.35); cena.opIni = c.opcoes.map((o, j) => q + j * 0.5); }
    if (c.regra) cena.regra = Object.assign({}, c.regra, { ini: fRef(c.regra.entra && c.regra.entra.fala, c.regra.entra ? c.regra.entra.frac : 0.4) });
    if (c.escolha) cena.escolha = Object.assign({}, c.escolha, { ini: fRef(c.escolha.entra && c.escolha.entra.fala, c.escolha.entra ? c.escolha.entra.frac : 0.6) });
    if (c.credito && r.credito) cena.credito = r.credito;
    /* chaves do avatar com hora absoluta */
    cena.chaves = ((c.avatar || {}).chaves || []).map(k => Object.assign({}, k, { t: k.fala ? fRef(k.fala, k.frac == null ? (k.momento === 'fim' ? 1 : 0) : k.frac) + (k.atraso || 0) : cena.ini + (k.t || 0) }));
    cena.reacoes = ((c.avatar || {}).reacoes || []).map(k => Object.assign({}, k, { t: k.fala ? fRef(k.fala, k.frac || 0) + (k.atraso || 0) : cena.ini + (k.t || 0) }));
    P.cenas.push(cena);
    cur = cena.fim;
  });
  P.dur = cur + 0.35;
  P.cenas[P.cenas.length - 1].fim = P.dur + 1;
  P.falas = falasAbs;
  return P;
}

(async () => {
  const r = JSON.parse(fs.readFileSync(ROTEIRO, 'utf8'));
  const pers = JSON.parse(fs.readFileSync(path.join(ROOT, r.personagem || 'tools/avatar/personagem/cururu/personagem.json'), 'utf8'));
  fs.mkdirSync(SAIDA, { recursive: true });
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'fdm-avatar-'));
  const E0 = valida(ROOT, r, pers);
  if (E0.length) { console.log('ERROS:\n' + E0.map(e => '  ' + e).join('\n')); process.exit(1); }

  /* áudio de cada fala: do Paulo, voz guia ou nenhum */
  const tempos = {}, avisos = [];
  for (const c of r.cenas) for (const f of c.falas || []) {
    let wav = null;
    if (MODO === 'paulo') {
      const a = achaAudio(f.arquivo);
      if (!a) { avisos.push('sem o áudio ' + f.arquivo + ': essa fala sai com o tempo estimado e boca sintética'); }
      else wav = limpa(a, path.join(TMP, f.arquivo + '.wav'));
    } else if (MODO === 'guia') {
      const g = voz.gera(f.quem, f.falar || f.texto, path.join(TMP, f.arquivo + '-g.wav'));
      if (!g) avisos.push('voz guia indisponível para ' + f.arquivo + ' (espeak-ng ausente): tempo estimado');
      else wav = limpa(g.arquivo, path.join(TMP, f.arquivo + '.wav'));
    }
    const d = wav ? dur(wav) : estima(f.texto);
    tempos[f.arquivo] = { wav, dur: d, boca: f.quem === 'avatar' ? (wav ? boca.analisa(wav) : boca.sintetica(f.texto, d)) : null };
  }
  const E1 = valida(ROOT, r, pers, Object.fromEntries(Object.entries(tempos).map(([k, v]) => [k, v.dur])));
  if (E1.length) { console.log('ERROS:\n' + E1.map(e => '  ' + e).join('\n')); process.exit(1); }

  const PL = plano(r, pers, tempos);
  /* linha do tempo do avatar no vídeo inteiro (a animação não quebra na troca de cena) */
  const chaves = [].concat(...PL.cenas.map(c => c.chaves)), reacoes = [].concat(...PL.cenas.map(c => c.reacoes));
  const tl = anima.linha(pers, { dur: PL.dur, entrada: (r.cenas[0].avatar || {}).entrada !== undefined ? r.cenas[0].avatar.entrada : 'pulo', semente: 11, chaves, reacoes, falas: PL.falas.map(f => ({ quem: f.quem, ini: f.ini, boca: tempos[f.arquivo].boca })) });

  /* quadros */
  const html = path.join(TMP, 'cena.html');
  fs.writeFileSync(html, pagina(ROOT, PL, {}));
  const pw = loadPlaywright(), exe = chromePath();
  const browser = await pw.chromium.launch(Object.assign({ args: require('./lib/three.cjs').ARGS_WEBGL }, exe ? { executablePath: exe } : {}));
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto('file://' + html);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(300);
  const QD = path.join(TMP, 'q');
  fs.mkdirSync(QD);
  const N = Math.round(PL.dur * FPS);
  const so = opt('--quadros') ? String(opt('--quadros')).split(',').map(Number) : null;
  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    if (so && !so.includes(i)) continue;
    await pg.evaluate(([t, P]) => window.quadro(t, P), [i / FPS, tl.quadro(i)]);
    if (so) await pg.screenshot({ path: path.join(SAIDA, `${BASE}_q${String(i).padStart(4, '0')}.png`) });
    else await pg.screenshot({ path: path.join(QD, 'q' + String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 93 });
  }
  if (so) { await browser.close(); fs.rmSync(TMP, { recursive: true, force: true }); console.log('OK, quadros salvos em ' + SAIDA); return; }
  /* etiqueta "voz guia" (PNG transparente, sobreposto só na versão com voz guia) */
  const etiqueta = path.join(TMP, 'guia.png');
  await pg.evaluate(() => { document.querySelectorAll('#bg,.cena,.topo,#av').forEach(e => e.style.display = 'none'); document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; document.getElementById('cv').style.background = 'none'; window.guia(true); });
  await pg.screenshot({ path: etiqueta, omitBackground: true });
  await pg.close();

  /* camadas: o avatar sozinho, fundo transparente */
  let camadas = null;
  if (flag('--camadas')) {
    const pg2 = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await pg2.goto('file://' + html);
    const CD = path.join(SAIDA, BASE + '_camadas'); fs.mkdirSync(CD, { recursive: true });
    const QA = path.join(TMP, 'a'); fs.mkdirSync(QA);
    for (let i = 0; i < N; i++) {
      await pg2.evaluate(([t, P]) => window.quadro(t, P, true), [i / FPS, tl.quadro(i)]);
      await pg2.screenshot({ path: path.join(QA, 'a' + String(i).padStart(5, '0') + '.png'), omitBackground: true });
    }
    await pg2.close();
    camadas = [];
    PL.cenas.forEach((c, ci) => {
      const a = Math.round(c.ini * FPS), b = Math.min(N, Math.round(Math.min(c.fim, PL.dur) * FPS));
      const out = path.join(CD, `avatar_cena_${ci + 1}.webm`);
      run('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-start_number', String(a), '-i', path.join(QA, 'a%05d.png'), '-frames:v', String(b - a), '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '30', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', out]);
      camadas.push({ cena: ci + 1, arquivo: path.relative(SAIDA, out), ini: +c.ini.toFixed(3), quadros: b - a });
    });
    fs.writeFileSync(path.join(CD, 'LEIA.txt'), 'Clipes do avatar com fundo transparente (WebM VP9 com alfa), um por cena, em 1080x1920 e 30 fps, no mesmo lugar do vídeo final.\nPara sobrepor: ffmpeg -i fundo.mp4 -c:v libvpx-vp9 -i avatar_cena_1.webm -filter_complex "[0:v][1:v]overlay=0:0" saida.mp4\n');
  }
  await browser.close();
  const tq = (Date.now() - t0) / 1000;

  /* som: cada fala na sua hora, volume no padrão das redes (-14 LUFS, pico -1,5 dB) */
  const aud = PL.falas.filter(f => tempos[f.arquivo].wav);
  const mix = path.join(TMP, 'mix.wav');
  if (aud.length) {
    const a = ['-y', '-v', 'error'], fl = [];
    aud.forEach(f => a.push('-i', tempos[f.arquivo].wav));
    aud.forEach((f, k) => { const d = Math.round(f.ini * 1000); fl.push(`[${k}:a]aresample=48000,loudnorm=I=-16:TP=-2:LRA=7,adelay=${d}|${d}[a${k}]`); });
    fl.push(`${aud.map((f, k) => '[a' + k + ']').join('')}amix=inputs=${aud.length}:normalize=0:duration=longest,apad,atrim=0:${PL.dur.toFixed(3)},aresample=48000[o]`);
    const bruto = path.join(TMP, 'mix-bruto.wav');
    run('ffmpeg', a.concat(['-filter_complex', fl.join(';'), '-map', '[o]', '-ac', '2', '-ar', '48000', bruto]));
    normaliza(bruto, mix);
  } else run('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `anullsrc=r=48000:cl=stereo`, '-t', PL.dur.toFixed(3), mix]);

  const enc = (saida, comEtiqueta, comSom) => {
    const a = ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(QD, 'q%05d.jpg')];
    if (comEtiqueta) a.push('-i', etiqueta);
    a.push('-i', comSom ? mix : 'anullsrc=r=48000:cl=stereo');
    if (!comSom) a.splice(a.length - 2, 0, '-f', 'lavfi');
    const ia = comEtiqueta ? 2 : 1;
    if (comEtiqueta) a.push('-filter_complex', '[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v]', '-map', '[v]');
    else a.push('-map', '0:v');
    a.push('-map', ia + ':a', '-t', PL.dur.toFixed(3), '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', saida);
    run('ffmpeg', a);
    return saida;
  };
  const principal = enc(path.join(SAIDA, BASE + '.mp4'), MODO === 'guia', true);
  const extras = [];
  if (flag('--legendas-sem-audio')) extras.push(enc(path.join(SAIDA, BASE + '_sem_audio.mp4'), false, false));

  /* tempos de cada cena e fala, para o kit de gravação e para conferência */
  const info = {
    modo: MODO, duracao: +PL.dur.toFixed(2), quadros: N, segundosDeRender: Math.round(tq),
    cenas: PL.cenas.map((c, i) => ({ cena: i + 1, tipo: c.tipo, ini: +c.ini.toFixed(2), fim: +Math.min(c.fim, PL.dur).toFixed(2) })),
    falas: PL.falas.map(f => ({ arquivo: f.arquivo, quem: f.quem, texto: f.texto, ini: +f.ini.toFixed(2), segundos: +(f.fim - f.ini).toFixed(2), atrasoBocaQuadros: tempos[f.arquivo].boca && tempos[f.arquivo].wav ? boca.atraso(tempos[f.arquivo].boca) : null })),
    audioTotal: +Object.values(tempos).reduce((s, x) => s + x.dur, 0).toFixed(2),
    camadas, avisos
  };
  fs.writeFileSync(path.join(SAIDA, BASE + '.json'), JSON.stringify(info, null, 1) + '\n');
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`OK, ${path.relative(ROOT, principal)} (${PL.dur.toFixed(1)} s, ${N} quadros em ${Math.round(tq)} s)` + (extras.length ? ' e ' + extras.map(x => path.relative(ROOT, x)).join(', ') : '') + (camadas ? `; camadas transparentes em ${path.relative(ROOT, path.join(SAIDA, BASE + '_camadas'))}` : '') + (avisos.length ? '\nAVISOS:\n  ' + avisos.join('\n  ') : ''));
})().catch(e => { console.log('ERROS:\n  ' + e.message); process.exit(1); });
