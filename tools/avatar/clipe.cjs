#!/usr/bin/env node
/* Clipe do avatar para uma cena do tipo "avatar" no roteiro do dia (pauta/AAAA-MM-DD/tiktok/roteiro.json).
   O Cururu é coadjuvante: ele só aparece nas cenas dele, respondendo ao Paulo, dentro de um vídeo normal do tiktok.cjs.
   Só funciona com plano.json > avatar.ativo (o tiktok.cjs recusa a cena avatar enquanto estiver desligado).
   Uso:
     node tools/avatar/clipe.cjs <raiz> <AAAA-MM-DD> <n> [audio]
   n é o número da cena (1, 2...). Com o áudio do Paulo dublando o Cururu, a boca acompanha a voz e o clipe sai com o som;
   sem áudio, o tempo é estimado pela fala e a boca segue um ritmo de sílabas.
   Saída: pauta/AAAA-MM-DD/tiktok/avatar-<n>.mp4: a arte de fundo do roteiro com o Cururu em 3D na metade de baixo, o balão
   com a fala dele e, se a cena tiver "cartas", as cartas à direita; sem título (o tiktok.cjs põe o título no alto).
   Na narração, esse arquivo vai no lugar do áudio da cena:
     node tools/pauta/tiktok.cjs . AAAA-MM-DD --narrar cena_1.mov pauta/AAAA-MM-DD/tiktok/avatar-2.mp4 cena_3.m4a ...
   A cena do roteiro do dia: {"tipo": "avatar", "cor", "kicker", "titulo", "narracao" (a fala do Cururu, até 80 caracteres),
   "avatar": {"pose", "exp", "olhar"} ou {"chaves": [{"t" ou "frac", "pose", "exp", "olhar"}]} (nomes do personagem.json),
   "cartas": [{"carta": "pauta/.../carta-1.jpg", "rotulo": "Você", "morre": 0.6}] (opcional, até 2)}. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');

const ROOT = path.resolve(process.argv[2] || '.'), DATA = process.argv[3] || '', N = parseInt(process.argv[4], 10), AUDIO = process.argv[5] ? path.resolve(process.argv[5]) : null;
if (!/^\d{4}-\d{2}-\d{2}$/.test(DATA) || !(N >= 1)) { console.error('Uso: node tools/avatar/clipe.cjs <raiz> <AAAA-MM-DD> <n> [audio]'); process.exit(2); }
const plano = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/conteudo/plano.json'), 'utf8'));
const AV = plano.avatar || {};
if (AV.ativo !== true) { console.log('ERROS:\n  o avatar está desligado (plano.json > avatar.ativo); ver tools/avatar/PILOTO.md'); process.exit(1); }
const DIR = path.join(ROOT, 'pauta', DATA, 'tiktok');
const r = JSON.parse(fs.readFileSync(path.join(DIR, 'roteiro.json'), 'utf8'));
const c = r.cenas[N - 1];
if (!c || c.tipo !== 'avatar') { console.log('ERROS:\n  a cena ' + N + ' não é do tipo avatar'); process.exit(1); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fdm-clipe-av-'));
const a = c.avatar || {};
/* cartas à direita: uma grande, ou duas lado a lado */
const cartas = (c.cartas || []).slice(0, 2).map((k, j, l) => Object.assign({ carta: k.carta, rotulo: k.rotulo || null, rot: l.length > 1 ? (j ? 4 : -4) : -3 },
  l.length > 1 ? { x: 600 + j * 190, y: 470 + j * 14, w: 186 } : { x: 640, y: 470, w: 280 },
  k.morre != null ? { morre: { fala: 1, frac: k.morre } } : {}));
const chaves = (a.chaves || [{ t: 0, pose: a.pose || 'idle', exp: a.exp || 'fala', olhar: a.olhar || 'camera' }]).map(k => Object.assign({}, k, k.frac != null ? { fala: 1 } : {}));
const mini = {
  data: DATA, pilar: r.pilar, inicio: N === 1, personagem: AV.personagem, arte: r.arte || null, semMarca: true, chip: null,
  cenas: [{ tipo: 'avatar', cor: c.cor || 'A', duracao: c.segundos || 0, cartas,
    falas: [{ arquivo: 'cena_1', quem: 'avatar', texto: c.narracao, falar: c.falar, legendaY: cartas.length ? (cartas.length > 1 ? 760 : 900) : 700 }],
    avatar: { entrada: a.entrada !== undefined ? a.entrada : (N === 1 ? 'pulo' : 'passo'), chaves, reacoes: a.reacoes || [] } }]
};
fs.writeFileSync(path.join(tmp, 'roteiro.json'), JSON.stringify(mini));
let modo = '--sem-audio';
if (AUDIO) { const ad = path.join(tmp, 'audios'); fs.mkdirSync(ad); fs.copyFileSync(AUDIO, path.join(ad, 'cena_1' + path.extname(AUDIO))); modo = ad; }
const p = cp.spawnSync('node', [path.join(__dirname, 'render.cjs'), path.join(tmp, 'roteiro.json'), modo, tmp, '--nome', 'clipe'], { encoding: 'utf8', timeout: 900000, cwd: ROOT });
const o = (p.stdout || '') + (p.stderr || '');
if (p.status !== 0 || /ERROS:/.test(o)) { console.log(o.trim()); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(1); }
const out = path.join(DIR, 'avatar-' + N + '.mp4');
fs.copyFileSync(path.join(tmp, 'clipe.mp4'), out);
fs.rmSync(tmp, { recursive: true, force: true });
console.log('OK, ' + path.relative(ROOT, out) + (AUDIO ? ' com a voz e a boca sincronizada' : ' com tempo estimado e boca sintética'));
