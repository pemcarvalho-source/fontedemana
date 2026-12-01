#!/usr/bin/env node
/* Monta o vídeo de exemplo do Cururu do jeito que a rotina montaria com o avatar ligado: roteiro normal do tiktok.cjs, o Paulo
   em vídeo na cena 1 e o Cururu respondendo nas cenas dele (tools/avatar/clipe.cjs). Roda numa cópia temporária do
   repositório com plano.json > avatar.ativo ligado só lá; nada no repositório muda além da pasta de saída.
   Uso:
     node tools/avatar/exemplo/montar.cjs                     voz guia (sintética) em todas as falas
     node tools/avatar/exemplo/montar.cjs --audios <pasta>    os arquivos do Paulo: cena_1 (vídeo dele) a cena_5
     opções: --saida <pasta> (padrão tools/avatar/exemplo), --nome <base> (padrão amostra_chama_o_juiz)
   Saída: <base>.mp4 (com voz), <base>_sem_audio.mp4 (só a imagem, com as falas do Cururu no balão) e <base>.json. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../../..');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const AUDIOS = opt('--audios') ? path.resolve(opt('--audios')) : null;
const SAIDA = path.resolve(opt('--saida') || __dirname), BASE = opt('--nome') || 'amostra_chama_o_juiz';
const voz = require('../lib/voz.cjs');

const run = (cmd, a, o) => { const p = cp.spawnSync(cmd, a, Object.assign({ encoding: 'utf8', timeout: 1800000, maxBuffer: 1 << 26 }, o || {})); const out = (p.stdout || '') + (p.stderr || ''); if (p.status !== 0 || /ERROS:/.test(out)) throw new Error(cmd + ' ' + a.slice(0, 3).join(' ') + ':\n' + out.trim().slice(-1500)); return out.trim(); };
const dur = f => parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const temVideo = f => /video/.test(run('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=codec_type:stream_disposition=attached_pic', '-of', 'csv=p=0', f]).replace(/video,1/g, ''));

const r = JSON.parse(fs.readFileSync(path.join(__dirname, 'roteiro.json'), 'utf8'));
const D = r.data, T = fs.mkdtempSync(path.join(os.tmpdir(), 'fdm-exemplo-'));
try {
  /* cópia mínima do repositório, com o avatar ligado só aqui */
  fs.cpSync(path.join(ROOT, 'tools'), path.join(T, 'tools'), { recursive: true });
  fs.symlinkSync(path.join(ROOT, 'lands'), path.join(T, 'lands'));
  const pj = path.join(T, 'tools/conteudo/plano.json'), plano = JSON.parse(fs.readFileSync(pj, 'utf8'));
  plano.avatar.ativo = true; fs.writeFileSync(pj, JSON.stringify(plano, null, 1));
  const DIR = path.join(T, 'pauta', D, 'tiktok'); fs.mkdirSync(DIR, { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'cartas/arte-susurian-voidborn.jpg'), path.join(DIR, 'arte.jpg'));
  fs.copyFileSync(path.join(__dirname, 'cartas/blood-artist.jpg'), path.join(DIR, 'carta-1.jpg'));
  fs.copyFileSync(path.join(__dirname, 'cartas/susurian-voidborn.jpg'), path.join(DIR, 'carta-2.jpg'));
  fs.writeFileSync(path.join(DIR, 'roteiro.json'), JSON.stringify(r, null, 1));
  console.log(run('node', [path.join(T, 'tools/pauta/tiktok.cjs'), T, D]).split('\n').pop());

  /* um arquivo por cena: os do Paulo ou a voz guia (o Cururu numa voz, o Paulo em outra) */
  const A = path.join(T, 'audios'); fs.mkdirSync(A);
  const arqs = r.cenas.map((c, i) => {
    const nome = 'cena_' + (i + 1);
    if (AUDIOS) { const f = fs.readdirSync(AUDIOS).find(x => path.parse(x).name.toLowerCase() === nome); if (!f) throw new Error('faltou o arquivo ' + nome + ' em ' + AUDIOS); return path.join(AUDIOS, f); }
    const g = voz.gera(c.tipo === 'avatar' ? 'avatar' : 'paulo', c.falar || c.narracao, path.join(A, nome + '.wav'));
    if (!g) throw new Error('sem voz guia (instale espeak-ng e mbrola) e sem --audios');
    return g.arquivo;
  });
  /* as cenas do Cururu viram clipes com a boca na voz */
  const narrar = arqs.map((f, i) => {
    if (r.cenas[i].tipo !== 'avatar') return f;
    console.log(run('node', [path.join(T, 'tools/avatar/clipe.cjs'), T, D, String(i + 1), f], { cwd: T }));
    return path.join(DIR, 'avatar-' + (i + 1) + '.mp4');
  });
  const msg = run('node', [path.join(T, 'tools/pauta/tiktok.cjs'), T, D, '--narrar'].concat(narrar));
  console.log(msg.split('\n').pop());
  const segs = ((msg.match(/cenas de ([\d., ]+) s/) || [])[1] || '').split(',').map(x => parseFloat(x));

  /* versões: com voz (etiqueta "voz guia" quando for o caso) e sem áudio; sem o vídeo do Paulo, a cena 1 avisa onde ele entra */
  const v = path.join(DIR, 'tiktok-narrado.mp4');
  const pauloSemVideo = !(AUDIOS && temVideo(arqs[0]));
  const fonte = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
  const txt = (t, y, ate) => `drawtext=fontfile=${fonte}:text='${t}':x=40:y=${y}:fontsize=26:fontcolor=white@0.92:box=1:boxcolor=0x0F0F13@0.7:boxborderw=10${ate ? `:enable='lt(t,${ate})'` : ''}`;
  const filtros = (guia) => [guia && !AUDIOS ? txt('VOZ GUIA', 60) : null, pauloSemVideo ? txt('CENA DO PAULO\\: AQUI ENTRA O SEU VÍDEO', 850, (segs[0] || 3).toFixed(2)) : null].filter(Boolean);
  fs.mkdirSync(SAIDA, { recursive: true });
  const com = path.join(SAIDA, BASE + '.mp4'), sem = path.join(SAIDA, BASE + '_sem_audio.mp4');
  const fc = filtros(true), fs0 = filtros(false);
  run('ffmpeg', ['-y', '-v', 'error', '-i', v].concat(fc.length ? ['-vf', fc.join(',')] : [], ['-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', com]));
  run('ffmpeg', ['-y', '-v', 'error', '-i', v, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'].concat(fs0.length ? ['-vf', fs0.join(',')] : [], ['-map', '0:v', '-map', '1:a', '-shortest', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', sem]));
  const info = { voz: AUDIOS ? 'Paulo' : 'guia', duracao: +dur(com).toFixed(2), cenas: r.cenas.map((c, i) => ({ cena: i + 1, tipo: c.tipo, quem: c.tipo === 'avatar' ? 'Cururu' : 'Paulo', segundos: segs[i] || null, fala: c.narracao })) };
  fs.writeFileSync(path.join(SAIDA, BASE + '.json'), JSON.stringify(info, null, 1) + '\n');
  console.log(`OK, ${path.relative(ROOT, com)} (${info.duracao} s) e ${path.relative(ROOT, sem)}`);
} finally { fs.rmSync(T, { recursive: true, force: true }); }
