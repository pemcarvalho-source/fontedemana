#!/usr/bin/env node
/* Contact sheet: 12 quadros espalhados pelo vídeo, com o tempo de cada um, numa grade 4 x 3.
   Uso: node tools/avatar/teste/contato.cjs <video.mp4> <saida.png> [quadros=12] */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const [video, saida, nq] = [process.argv[2], process.argv[3], parseInt(process.argv[4] || '12', 10)];
if (!video || !saida) { console.error('Uso: node tools/avatar/teste/contato.cjs <video.mp4> <saida.png> [12]'); process.exit(2); }
const dur = parseFloat(cp.execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], { encoding: 'utf8' }));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fdm-contato-'));
const ts = Array.from({ length: nq }, (x, k) => +(0.3 + k * (dur - 0.6) / (nq - 1)).toFixed(2));
ts.forEach((t, k) => cp.execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', video, '-frames:v', '1', '-vf', `scale=360:640,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='${t.toFixed(1).replace('.', ',')} s':x=10:y=10:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6`, path.join(tmp, `c${String(k).padStart(2, '0')}.png`)]));
const cols = 4, rows = Math.ceil(nq / cols);
cp.execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tmp, 'c%02d.png'), '-vf', `tile=${cols}x${rows}:padding=8:margin=8:color=white`, '-frames:v', '1', path.resolve(saida)]);
fs.rmSync(tmp, { recursive: true, force: true });
console.log('OK, ' + saida + ': ' + ts.map(t => t.toFixed(1)).join(', ') + ' s');
