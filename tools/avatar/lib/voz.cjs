/* Voz guia: fala sintética local (espeak-ng com as vozes MBROLA do português do Brasil) para testar o vídeo antes de o
   Paulo gravar. Nunca vai ao ar: o vídeo com voz guia leva a etiqueta "voz guia" no canto.
   Duas vozes bem diferentes: o avatar (mb-br3, mais grave e um pouco mais lenta) e o Paulo (mb-br1).
   Sem espeak-ng ou sem a voz MBROLA, cai para a voz pt-br do próprio espeak-ng; sem nada, devolve null. */
'use strict';
const cp = require('child_process'), fs = require('fs'), path = require('path');

const VOZES = {
  avatar: { mbrola: 'mb-br3', reserva: 'pt-br+m3', velocidade: 156, tom: 38, ajuste: 'asetrate=48000*0.93,aresample=48000,atempo=1.12' },
  paulo: { mbrola: 'mb-br1', reserva: 'pt-br+m1', velocidade: 170, tom: 52, ajuste: 'anull' }
};
const tem = cmd => cp.spawnSync('sh', ['-c', 'command -v ' + cmd]).status === 0;
const vozExiste = v => { const p = cp.spawnSync('espeak-ng', ['--voices=mb'], { encoding: 'utf8' }); return p.status === 0 && p.stdout.includes(v.replace('mb-', 'mb/mb-')); };

/* texto da tela para texto falável: nomes de carta em inglês ficam como estão, números por extenso simples */
function falavel(t) {
  return String(t).replace(/\b1\b/g, 'um').replace(/\b2\b/g, 'dois').replace(/603\.3b/g, 'seiscentos e três ponto três b');
}

function gera(quem, texto, saida) {
  if (!tem('espeak-ng')) return null;
  const V = VOZES[quem] || VOZES.paulo;
  const bruto = saida.replace(/\.wav$/, '') + '-bruto.wav';
  const voz = tem('mbrola') && vozExiste(V.mbrola) ? V.mbrola : V.reserva;
  const p = cp.spawnSync('espeak-ng', ['-v', voz, '-s', String(V.velocidade), '-p', String(V.tom), '-w', bruto, falavel(texto)], { encoding: 'utf8' });
  if (p.status !== 0 || !fs.existsSync(bruto)) return null;
  /* 0,5 s de silêncio nas pontas, como o Paulo grava; volume no padrão e o ajuste de cada voz */
  const q = cp.spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', bruto, '-af', `aresample=48000,${V.ajuste},adelay=500|500,apad=pad_dur=0.5,loudnorm=I=-16:TP=-2:LRA=7`, '-ar', '48000', '-ac', '1', saida], { encoding: 'utf8' });
  fs.rmSync(bruto, { force: true });
  return q.status === 0 ? { arquivo: saida, voz } : null;
}

module.exports = { gera, VOZES, falavel };
