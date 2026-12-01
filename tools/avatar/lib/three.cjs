/* Three.js para o rig 3D do avatar: usa o que já estiver instalado ou instala uma vez numa pasta temporária (mesmo jeito
   do tiktok.cjs com o Playwright), sem subir a biblioteca para o repositório. Devolve o texto do build UMD (three.min.js),
   que entra inline na página do Chromium. Também devolve os argumentos do Chromium para o WebGL sem placa de vídeo. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');

const VERSAO = '0.155.0';
const ARGS_WEBGL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

function caminho() {
  const cands = [];
  try { cands.push(path.join(path.dirname(require.resolve('three/package.json')), 'build/three.min.js')); } catch (e) {}
  const local = path.join(os.tmpdir(), 'fdm-three');
  cands.push(path.join(local, 'node_modules/three/build/three.min.js'));
  for (const c of cands) if (fs.existsSync(c)) return c;
  console.log('Three.js não encontrado, instalando three@' + VERSAO + ' numa pasta temporária...');
  fs.mkdirSync(local, { recursive: true });
  cp.execSync('npm install --no-audit --no-fund --prefix "' + local + '" three@' + VERSAO, { stdio: 'inherit' });
  return cands[cands.length - 1];
}
const texto = () => fs.readFileSync(caminho(), 'utf8');

module.exports = { caminho, texto, ARGS_WEBGL, VERSAO };
