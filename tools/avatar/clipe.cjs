#!/usr/bin/env node
/* Clipe do avatar para uma cena do tipo "avatar" no roteiro do dia (pauta/AAAA-MM-DD/tiktok/roteiro.json).
   Só funciona com plano.json > avatar.ativo (o tiktok.cjs recusa a cena avatar enquanto estiver desligado).
   Uso:
     node tools/avatar/clipe.cjs <raiz> <AAAA-MM-DD> <n> [audio]
   n é o número da cena (1, 2...). Com o áudio do Paulo (a voz do avatar, gravada por ele), a boca acompanha a voz e o
   clipe sai com o som; sem áudio, o tempo é estimado pela fala e a boca segue um ritmo de sílabas.
   Saída: pauta/AAAA-MM-DD/tiktok/avatar-<n>.mp4, a arte de fundo do roteiro com o avatar falando na metade de baixo,
   sem título (o tiktok.cjs põe o título no alto). Na narração, esse arquivo vai no lugar do áudio da cena:
     node tools/pauta/tiktok.cjs . AAAA-MM-DD --narrar cena_1.m4a pauta/AAAA-MM-DD/tiktok/avatar-2.mp4 cena_3.m4a ...
   A cena do roteiro do dia: {"tipo": "avatar", "cor", "kicker", "titulo", "narracao" (a fala do avatar),
   "avatar": {"pose": "aponta", "exp": "confiante", "olhar": "camera"} (opcional; nomes do personagem.json)}. */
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
const mini = {
  data: DATA, pilar: r.pilar, personagem: AV.personagem, arte: r.arte || null, semMarca: true, semLegenda: true, chip: null,
  cenas: [{ tipo: 'avatar', cor: c.cor || 'A', duracao: c.segundos || 0,
    falas: [{ arquivo: 'cena_1', quem: 'avatar', texto: c.narracao }],
    avatar: { entrada: N === 1 ? 'pulo' : null, chaves: a.chaves || [{ t: 0, pose: a.pose || 'idle', exp: a.exp || 'fala', olhar: a.olhar || 'camera' }] } }]
};
fs.writeFileSync(path.join(tmp, 'roteiro.json'), JSON.stringify(mini));
let modo = '--sem-audio';
if (AUDIO) { const ad = path.join(tmp, 'audios'); fs.mkdirSync(ad); fs.copyFileSync(AUDIO, path.join(ad, 'cena_1' + path.extname(AUDIO))); modo = ad; }
const p = cp.spawnSync('node', [path.join(__dirname, 'render.cjs'), path.join(tmp, 'roteiro.json'), modo, tmp, '--nome', 'clipe'], { encoding: 'utf8', timeout: 900000 });
const o = (p.stdout || '') + (p.stderr || '');
if (p.status !== 0 || /ERROS:/.test(o)) { console.log(o.trim()); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(1); }
const out = path.join(DIR, 'avatar-' + N + '.mp4');
fs.copyFileSync(path.join(tmp, 'clipe.mp4'), out);
fs.rmSync(tmp, { recursive: true, force: true });
console.log('OK, ' + path.relative(ROOT, out) + (AUDIO ? ' com a voz e a boca sincronizada' : ' com tempo estimado e boca sintética'));
