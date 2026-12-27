#!/usr/bin/env node
/* Cortes dos vídeos gravados pelo Paulo, antes do --narrar do tiktok.cjs (vídeos gravados antes, plano.json > trocas)
   e para juntar os trechos de um Trial Reel num arquivo só.
   Uso:
     node tools/pauta/cortes.cjs <entrada.mp4> <saída.mp4> <trechos>
     node tools/pauta/cortes.cjs <saída.mp4> <entrada1.mp4>:<trechos> [<entrada2.mp4>:<trechos> ...]
   <trechos> é uma lista de início-fim em segundos, com ponto decimal, separados por vírgula ("fim" vale o fim do
   arquivo): 1.4-10,10.9-fim. Os trechos entram na ordem dada (e os arquivos também, na segunda forma), colados em corte
   seco, com um fade de áudio de 30 ms em cada ponta para não estalar, reencodados em H.264 e AAC para o corte cair no
   quadro certo. Os arquivos precisam ter o mesmo tamanho de quadro (vídeos da mesma câmera). */
'use strict';
const cp = require('child_process'), fs = require('fs');

const args = process.argv.slice(2);
const uso = () => { console.error('Uso: node tools/pauta/cortes.cjs <entrada.mp4> <saída.mp4> <trechos>\n     node tools/pauta/cortes.cjs <saída.mp4> <entrada1.mp4>:<trechos> [<entrada2.mp4>:<trechos> ...]\n<trechos>: início-fim com ponto decimal, separados por vírgula (ex.: 1.4-10,10.9-fim)'); process.exit(2); };
let OUT, pedidos;
const RE_TRECHOS = /^(\d+(?:\.\d+)?-(?:\d+(?:\.\d+)?|fim))(,\d+(?:\.\d+)?-(?:\d+(?:\.\d+)?|fim))*$/;
if (args.length === 3 && RE_TRECHOS.test(args[2].replace(/\s+/g, ''))) { OUT = args[1]; pedidos = [[args[0], args[2]]]; }
else if (args.length >= 2) {
  OUT = args[0];
  pedidos = args.slice(1).map(a => { const k = a.lastIndexOf(':'); if (k < 1) uso(); return [a.slice(0, k), a.slice(k + 1)]; });
} else uso();

const trechos = [];
for (const [arq, spec] of pedidos) {
  if (!fs.existsSync(arq)) { console.error('Arquivo não encontrado: ' + arq); process.exit(2); }
  const s = spec.replace(/\s+/g, '');
  if (!RE_TRECHOS.test(s)) { console.error(`Trechos inválidos para ${arq}: ${spec}`); uso(); }
  const dur = parseFloat(cp.execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arq]).toString());
  s.split(',').forEach(p => {
    const [x, y] = p.split('-'); const a = parseFloat(x), b = y === 'fim' ? dur : Math.min(parseFloat(y), dur);
    if (!(b > a + 0.1)) { console.error(`Trecho inválido em ${arq}: ${p} (arquivo de ${dur.toFixed(2)} s)`); process.exit(2); }
    trechos.push([arq, a, b]);
  });
}

const F = 0.03;
/* uma entrada por trecho, com -ss e -to antes do -i: o ffmpeg só decodifica o trecho (pouca memória, corte no quadro certo) */
const entradas = [].concat(...trechos.map(([arq, a, b]) => ['-ss', a.toFixed(3), '-to', b.toFixed(3), '-i', arq]));
const filtros = trechos.map(([, a, b], i) =>
  `[${i}:v]setpts=PTS-STARTPTS[v${i}];[${i}:a]asetpts=PTS-STARTPTS,afade=t=in:d=${F},afade=t=out:st=${(b - a - F).toFixed(3)}:d=${F}[a${i}]`).join(';');
const concat = trechos.map((_, i) => `[v${i}][a${i}]`).join('') + `concat=n=${trechos.length}:v=1:a=1[v][a]`;
cp.execFileSync('ffmpeg', ['-v', 'error', '-y'].concat(entradas, ['-filter_complex', filtros + ';' + concat, '-map', '[v]', '-map', '[a]',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-threads', '2', OUT]), { stdio: 'inherit' });
const total = trechos.reduce((s, [, a, b]) => s + (b - a), 0);
console.log(`OK, ${trechos.length} trecho${trechos.length > 1 ? 's' : ''}, ${total.toFixed(1)} s em ${OUT}`);
