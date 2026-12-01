/* Cururu em 3D (roda no navegador, com o Three.js carregado como THREE global).
   AVATAR3D.palco(canvas, opts) monta renderizador, câmera, luzes e o personagem; palco.desenha(P) põe o personagem no
   estado P e desenha o quadro. P é o mesmo estado que o tools/avatar/lib/animacao.cjs gera (poses, expressão, boca, olhar),
   com ângulos em graus. Personagem original, modelado por código a partir de formas simples (sem modelo baixado, sem IA):
   sapo-cururu de túnica, manto de gola alta e livro de regras, um viajante entre os planos que mora na fonte.
   Unidades: 1 = altura de um pé ao tornozelo, mais ou menos; os pés ficam em y 0 e o alto dos olhos em y ~3,4. */
(function () {
  const rad = d => d * Math.PI / 180;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  const COR = {
    pele: 0x7d7a38, peleClara: 0xa6a35b, papo: 0xe6d6a2, verruga: 0x5f5c28,
    crista: 0x4f4320, boca: 0x3b1519, lingua: 0xc85f68,
    olho: 0xfbf5e4,
    tunica: 0x1d2847, tunicaForro: 0x111a30, manto: 0x1f8a84, mantoForro: 0x10363b,
    ouro: 0xd6b860, couro: 0x5a3a22, capa: 0x6e4026, folha: 0xf3ead2, pena: 0xefe6cf,
    W: 0xe4decb, U: 0x1c6bad, B: 0x2e2a29, R: 0xc33f2b, G: 0x1f6b3f
  };

  /* ---------- texturas desenhadas em canvas (nada baixado) ---------- */
  function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function texPele(THREE) {
    const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const b = document.createElement('canvas'); b.width = w; b.height = h; const gb = b.getContext('2d');
    g.fillStyle = '#7d7a38'; g.fillRect(0, 0, w, h); gb.fillStyle = '#808080'; gb.fillRect(0, 0, w, h);
    const R = rng(7);
    for (let i = 0; i < 500; i++) {   /* manchas largas (cor) */
      const x = R() * w, y = R() * h, r = 8 + R() * 40;
      g.fillStyle = `rgba(${R() < 0.5 ? '70,66,25' : '150,146,80'},${0.06 + R() * 0.08})`; g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, 7); g.fill();
    }
    for (let i = 0; i < 380; i++) {  /* verrugas (cor e relevo) */
      const x = R() * w, y = 40 + R() * (h - 80), r = 3 + R() * R() * 8;
      g.fillStyle = `rgba(98,94,42,${0.18 + R() * 0.18})`; g.beginPath(); g.ellipse(x, y, r * 1.8, r, 0, 0, 7); g.fill();
      const gr = gb.createRadialGradient(x, y, 0, x, y, r * 1.8); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, 'rgba(128,128,128,0)');
      gb.fillStyle = gr; gb.beginPath(); gb.ellipse(x, y, r * 1.8, r * 1.1, 0, 0, 7); gb.fill();
    }
    const t = new THREE.CanvasTexture(c), tb = new THREE.CanvasTexture(b);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return { map: t, bump: tb };
  }
  function texIris(THREE) {
    const w = 512, h = 256, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = '#fbf5e4'; g.fillRect(0, 0, w, h);
    const cx = w * 0.25, cy = h * 0.5, r = 40;
    const gr = g.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, r); gr.addColorStop(0, '#f6d672'); gr.addColorStop(0.65, '#d9a633'); gr.addColorStop(1, '#7e5210');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.strokeStyle = '#5a3a0c'; g.lineWidth = 4; g.stroke();
    for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283; g.strokeStyle = 'rgba(120,80,15,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22); g.lineTo(cx + Math.cos(a) * 37, cy + Math.sin(a) * 37); g.stroke(); }
    g.fillStyle = '#120d08'; g.beginPath(); g.arc(cx, cy, 21, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function texRunas(THREE) {
    /* faixa de símbolos originais (traços e arcos, sem letras e sem símbolo de mana) para a barra da túnica */
    const w = 2048, h = 64, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffd77a'; g.lineWidth = 4; g.lineCap = 'round';
    const R = rng(3);
    for (let x = 32; x < w; x += 64) {
      g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 12, 32); g.lineTo(x, 50); g.lineTo(x - 12, 32); g.closePath(); g.stroke();
      g.fillStyle = '#ffd77a'; g.beginPath(); g.arc(x, 32, 3.5, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x + 20, 38); g.quadraticCurveTo(x + 26, 24, x + 32, 38); g.quadraticCurveTo(x + 38, 52, x + 44, 38); g.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t;
  }
  function texEmblema(THREE) {
    /* a fonte da Fonte de Mana, em relevo dourado, com cinco gotinhas em fila */
    const s = 256, c = document.createElement('canvas'); c.width = s; c.height = s; const g = c.getContext('2d');
    const gr = g.createRadialGradient(100, 90, 10, 128, 128, 128); gr.addColorStop(0, '#f4dc8c'); gr.addColorStop(1, '#9c7f2e');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    g.fillStyle = '#10363b'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill();
    g.fillStyle = '#e8c96a'; g.strokeStyle = '#e8c96a'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(70, 168); g.quadraticCurveTo(128, 210, 186, 168); g.closePath(); g.fill();
    g.fillRect(118, 112, 20, 60);
    g.beginPath(); g.moveTo(92, 112); g.quadraticCurveTo(128, 132, 164, 112); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(128, 104); g.bezierCurveTo(118, 64, 86, 56, 72, 86); g.stroke();
    g.beginPath(); g.moveTo(128, 104); g.bezierCurveTo(138, 64, 170, 56, 184, 86); g.stroke();
    ['#e4decb', '#1c6bad', '#2e2a29', '#c33f2b', '#1f6b3f'].forEach((k, i) => { g.fillStyle = k; g.beginPath(); g.arc(88 + i * 20, 50 + Math.abs(i - 2) * 4, 7, 0, 7); g.fill(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function texPagina(THREE) {
    const w = 256, h = 192, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = '#f3ead2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,100,70,.55)'; g.lineWidth = 3;
    for (let y = 30; y < h - 10; y += 22) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20 - (y % 3) * 20, y); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  /* ---------- o personagem ---------- */
  function cria(THREE) {
    const T = { pele: texPele(THREE), iris: texIris(THREE), runas: texRunas(THREE), emblema: texEmblema(THREE), pagina: texPagina(THREE) };
    const M = {
      pele: new THREE.MeshStandardMaterial({ color: 0xffffff, map: T.pele.map, bumpMap: T.pele.bump, bumpScale: 0.012, roughness: 0.5, metalness: 0 }),
      peleLisa: new THREE.MeshStandardMaterial({ color: COR.pele, roughness: 0.5 }),
      papo: new THREE.MeshStandardMaterial({ color: COR.papo, roughness: 0.55 }),
      crista: new THREE.MeshStandardMaterial({ color: COR.crista, roughness: 0.6 }),
      boca: new THREE.MeshStandardMaterial({ color: COR.boca, roughness: 0.7, side: THREE.DoubleSide }),
      lingua: new THREE.MeshStandardMaterial({ color: COR.lingua, roughness: 0.35 }),
      olho: new THREE.MeshStandardMaterial({ color: 0xffffff, map: T.iris, roughness: 0.1, metalness: 0 }),
      tunica: new THREE.MeshStandardMaterial({ color: COR.tunica, roughness: 0.82, side: THREE.DoubleSide }),
      manto: new THREE.MeshStandardMaterial({ color: COR.manto, roughness: 0.7, side: THREE.FrontSide }),
      mantoForro: new THREE.MeshStandardMaterial({ color: COR.mantoForro, roughness: 0.8, side: THREE.BackSide }),
      ouro: new THREE.MeshStandardMaterial({ color: COR.ouro, roughness: 0.3, metalness: 0.75 }),
      couro: new THREE.MeshStandardMaterial({ color: COR.couro, roughness: 0.65 }),
      capa: new THREE.MeshStandardMaterial({ color: COR.capa, roughness: 0.6 }),
      folha: new THREE.MeshStandardMaterial({ color: 0xffffff, map: T.pagina, roughness: 0.9 }),
      folhaLisa: new THREE.MeshStandardMaterial({ color: COR.folha, roughness: 0.9 }),
      pena: new THREE.MeshStandardMaterial({ color: COR.pena, roughness: 0.6, side: THREE.DoubleSide }),
      runas: new THREE.MeshStandardMaterial({ color: COR.tunica, emissive: 0xffd77a, emissiveMap: T.runas, emissiveIntensity: 0.55, roughness: 0.8 }),
      emblema: new THREE.MeshStandardMaterial({ map: T.emblema, roughness: 0.35, metalness: 0.5 }),
      centelha: new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.85 })
    };
    const mesh = (geo, mat, sombra) => { const m = new THREE.Mesh(geo, mat); m.castShadow = sombra !== false; m.receiveShadow = true; return m; };
    const em = (m, x, y, z) => { m.position.set(x, y, z); return m; };
    const grupo = () => new THREE.Group();
    const elipsoide = (r, sx, sy, sz, mat, seg) => { const m = mesh(new THREE.SphereGeometry(r, seg || 48, Math.round((seg || 48) * 0.75)), mat); m.scale.set(sx, sy, sz); return m; };
    const torno = (pts, mat, seg) => mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg || 72), mat);

    const raiz = grupo();               /* no chão, entre os pés */
    const corpo = grupo(); raiz.add(corpo);

    /* pés de sapo: base achatada e três dedos com ponta redonda */
    const pes = [];
    [-1, 1].forEach(s => {
      const p = grupo(); p.position.set(s * 0.34, 0, 0.1); p.rotation.y = s * 0.35;
      const base = elipsoide(0.3, 1.05, 0.42, 1.25, M.pele); base.position.set(0, 0.11, 0.08); p.add(base);
      [-0.16, 0, 0.16].forEach((dx, k) => {
        const d = elipsoide(0.07, 1, 0.75, 2.1, M.pele); d.position.set(dx * 1.2, 0.06, 0.38 + (k === 1 ? 0.05 : 0)); d.rotation.y = -dx * 1.6; p.add(d);
        const ponta = elipsoide(0.07, 1.1, 0.8, 1.1, M.pele); ponta.position.set(dx * 1.45, 0.06, 0.52 + (k === 1 ? 0.06 : 0)); p.add(ponta);
      });
      const tornozelo = mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.42, 24), M.pele); tornozelo.position.set(0, 0.3, 0); p.add(tornozelo);
      raiz.add(p); pes.push(p);
    });

    /* túnica (torno), barra com símbolos dourados, filete da frente e cinto */
    const quadril = grupo(); quadril.position.y = 0.9; corpo.add(quadril);
    const tronco = grupo(); quadril.add(tronco);
    const perfil = [[0.02, -0.52], [0.9, -0.52], [0.86, -0.4], [0.74, -0.1], [0.68, 0.2], [0.68, 0.45], [0.64, 0.7], [0.55, 0.9], [0.42, 1.05], [0.28, 1.12], [0.02, 1.13]];
    const tunica = torno(perfil, M.tunica, 80); tronco.add(tunica);
    const barra = mesh(new THREE.CylinderGeometry(0.865, 0.905, 0.14, 96, 1, true), M.runas); barra.position.y = -0.44; tronco.add(barra);
    const fio = (y, r) => { const t = mesh(new THREE.TorusGeometry(r, 0.022, 10, 96), M.ouro); t.rotation.x = Math.PI / 2; t.position.y = y; tronco.add(t); };
    fio(-0.515, 0.905); fio(-0.365, 0.865);
    /* filete da frente: um tubo dourado que segue a curva da túnica */
    const frente = []; for (let k = 0; k <= 20; k++) { const y = -0.36 + k * (1.0 / 20); const r = raioPerfil(perfil, y); frente.push(new THREE.Vector3(0, y, r + 0.008)); }
    tronco.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(frente), 40, 0.024, 8), M.ouro));
    const cinto = mesh(new THREE.TorusGeometry(0.7, 0.06, 14, 96), M.couro); cinto.rotation.x = Math.PI / 2; cinto.scale.set(1, 1, 1.5); cinto.position.y = 0.3; tronco.add(cinto);
    const fivela = mesh(new THREE.BoxGeometry(0.2, 0.17, 0.05), M.ouro); fivela.position.set(0, 0.3, 0.72); tronco.add(fivela);
    /* bolsinha no cinto */
    const bolsa = mesh(new THREE.BoxGeometry(0.22, 0.24, 0.12), M.couro); bolsa.position.set(-0.5, 0.14, 0.5); bolsa.rotation.y = -0.75; tronco.add(bolsa);

    /* manto curto de ombros com gola alta (o "manto do viajante"), forro escuro e bordas douradas */
    const manto = grupo(); manto.position.y = 0.92; tronco.add(manto);
    const pm = [[0.84, -0.2], [0.82, -0.1], [0.76, 0.01], [0.64, 0.11], [0.5, 0.19], [0.4, 0.22]];
    manto.add(torno(pm, M.manto, 80)); manto.add(torno(pm, M.mantoForro, 80));
    const bordaManto = mesh(new THREE.TorusGeometry(1.0, 0.03, 10, 96), M.ouro); bordaManto.rotation.x = Math.PI / 2; bordaManto.position.y = -0.195; bordaManto.scale.setScalar(0.84); manto.add(bordaManto);
    /* gola alta: meio cilindro aberto na frente, mais largo em cima */
    const gola = mesh(new THREE.CylinderGeometry(0.7, 0.46, 0.62, 48, 1, true, rad(130), rad(280)), M.manto); gola.position.set(0, 0.5, -0.05); manto.add(gola);
    const golaF = mesh(new THREE.CylinderGeometry(0.69, 0.45, 0.62, 48, 1, true, rad(130), rad(280)), M.mantoForro); golaF.position.copy(gola.position); manto.add(golaF);
    const bordaGola = mesh(new THREE.TorusGeometry(0.7, 0.025, 8, 64, rad(280)), M.ouro); bordaGola.rotation.set(Math.PI / 2, 0, rad(130 + 90) - Math.PI / 2 + Math.PI); bordaGola.position.set(0, 0.81, -0.05); manto.add(bordaGola);
    /* broche com a fonte */
    const broche = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 40), [M.ouro, M.emblema, M.ouro]); broche.rotation.x = Math.PI / 2; broche.position.set(0, 0.03, 0.62); broche.rotation.z = 0; manto.add(broche);
    /* ombreiras: casca arredondada com borda dourada e uma gema turquesa */
    [-1, 1].forEach(s0 => {
      const o = grupo(); o.position.set(s0 * 0.66, 0.06, 0.02); o.rotation.z = s0 * -0.55; manto.add(o);
      const casca = mesh(new THREE.SphereGeometry(0.34, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), M.manto); casca.scale.set(1, 0.75, 1.05); o.add(casca);
      const forro = mesh(new THREE.SphereGeometry(0.335, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), M.mantoForro); forro.scale.copy(casca.scale); o.add(forro);
      const aro = mesh(new THREE.TorusGeometry(0.34 * Math.sin(Math.PI * 0.42), 0.024, 8, 48), M.ouro); aro.rotation.x = Math.PI / 2; aro.position.y = 0.34 * Math.cos(Math.PI * 0.42) * 0.75; aro.scale.set(1, 1.05, 1); o.add(aro);
      const gema = elipsoide(0.05, 1, 1, 0.6, M.ouro); gema.position.set(0, 0.24, 0.06); o.add(gema);
    });
    /* capa nas costas */
    const capa = grupo(); capa.position.set(0, 0.95, -0.2); tronco.add(capa);
    const capaGeo = new THREE.CylinderGeometry(0.8, 1.0, 1.45, 48, 6, true, rad(100), rad(160)); capaGeo.translate(0, -0.72, 0);
    const capaM = mesh(capaGeo, M.manto); capaM.scale.set(1, 1, 0.75); capa.add(capaM);
    const capaF = mesh(capaGeo.clone(), M.mantoForro); capaF.scale.set(0.99, 1, 0.74); capa.add(capaF);

    /* ---------- cabeça: crânio, mandíbula articulada, olhos, cristas ---------- */
    const pescoco = grupo(); pescoco.position.set(0, 1.12, 0.04); tronco.add(pescoco);
    const cabeca = grupo(); pescoco.add(cabeca);
    const HC = new THREE.Vector3(0, 0.5, 0.1), SX = 0.96, SY = 0.66, SZ = 0.84, CORTE = rad(106);
    const yCorte = HC.y + SY * Math.cos(CORTE);
    const cranio = mesh(new THREE.SphereGeometry(1, 72, 48, 0, Math.PI * 2, 0, CORTE), M.pele); cranio.scale.set(SX, SY, SZ); cranio.position.copy(HC); cabeca.add(cranio);
    const ceu = mesh(new THREE.CircleGeometry(Math.sin(CORTE) * 0.985, 64), M.boca); ceu.rotation.x = Math.PI / 2; ceu.scale.set(SX, SZ, 1); ceu.position.set(HC.x, yCorte + 0.004, HC.z); cabeca.add(ceu);
    /* mandíbula: a parte de baixo do elipsoide, presa numa dobradiça atrás; papo claro embaixo */
    const dobra = grupo(); dobra.position.set(0, yCorte, HC.z - 0.38); cabeca.add(dobra);
    const mand = grupo(); mand.position.set(0, 0, 0.38); dobra.add(mand);
    const geoM = new THREE.SphereGeometry(1, 72, 28, 0, Math.PI * 2, CORTE, Math.PI - CORTE);
    { /* cor por vértice: papo creme embaixo, pele nas laterais */
      const cor = [], pos = geoM.attributes.position, c1 = new THREE.Color(COR.papo), c2 = new THREE.Color(COR.pele);
      for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), z = pos.getZ(i); const t = clamp((-y - 0.25) / 0.45 + z * 0.35, 0, 1); const c = c2.clone().lerp(c1, t); cor.push(c.r, c.g, c.b); }
      geoM.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    }
    const matMand = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, bumpMap: T.pele.bump, bumpScale: 0.02 });
    const mandM = mesh(geoM, matMand); mandM.scale.set(SX * 0.998, SY * 0.74, SZ * 0.998); mandM.position.set(0, HC.y - yCorte, 0); mand.add(mandM);
    const chao = mesh(new THREE.CircleGeometry(Math.sin(CORTE) * 0.95, 64), M.boca); chao.rotation.x = -Math.PI / 2; chao.scale.set(SX, SZ, 1); chao.position.set(0, -0.004, 0); mand.add(chao);
    const lingua = elipsoide(0.3, 1.25, 0.32, 1.0, M.lingua); lingua.position.set(0, 0.0, 0.25); mand.add(lingua);
    /* lábio: filete escuro na borda da frente, que curva nos cantos com o sorriso */
    const labio = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.5, 0, 0), new THREE.Vector3(0.5, 0, 0)]), 8, 0.02, 6), M.boca, false);
    cabeca.add(labio);
    /* bochechas que sobem no sorriso */
    const boch = [-1, 1].map(s => { const b = elipsoide(0.13, 1.2, 0.8, 0.7, M.pele); b.position.set(s * 0.6, yCorte + 0.05, HC.z + 0.52); cabeca.add(b); return b; });
    /* narinas */
    [-1, 1].forEach(s => { const n = elipsoide(0.028, 1.3, 0.8, 1, M.boca); n.position.set(s * 0.13, HC.y + 0.2, HC.z + SZ * 0.9); cabeca.add(n); });
    /* glândulas atrás dos olhos e verrugas maiores */
    [-1, 1].forEach(s => { const g = elipsoide(0.17, 1.4, 0.7, 1, M.pele); g.position.set(s * 0.74, HC.y + 0.1, HC.z - 0.25); g.rotation.z = s * 0.4; cabeca.add(g); });
    const RW = rng(11); for (let k = 0; k < 12; k++) { const a = RW() * Math.PI * 2, e = 0.15 + RW() * 0.9; const v = new THREE.Vector3(Math.cos(a) * Math.sin(e), Math.cos(e), Math.sin(a) * Math.sin(e)); if (v.z > 0.55 && v.y < 0.5) continue; const w0 = elipsoide(0.025 + RW() * 0.03, 1, 0.7, 1, M.pele); w0.position.set(HC.x + v.x * SX, HC.y + v.y * SY, HC.z + v.z * SZ); cabeca.add(w0); }

    /* olhos: domo de pele, globo com íris, pálpebras de cima e de baixo, crista por cima */
    const olhos = [-1, 1].map(s => {
      const o = grupo(); o.position.set(s * 0.43, HC.y + 0.5, HC.z + 0.18); cabeca.add(o);
      const domo = elipsoide(0.33, 1, 0.95, 0.95, M.pele); o.add(domo);
      const globo = grupo(); globo.position.set(0, 0.02, 0.12); o.add(globo);
      const g = mesh(new THREE.SphereGeometry(0.265, 48, 32), M.olho); globo.add(g);   /* a íris da textura já cai na frente da esfera */
      const palC = grupo(); palC.position.copy(globo.position); o.add(palC);
      palC.add(mesh(new THREE.SphereGeometry(0.29, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), M.pele));
      const palB = grupo(); palB.position.copy(globo.position); o.add(palB);
      palB.add(mesh(new THREE.SphereGeometry(0.285, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.pele));
      const cr = grupo(); cr.position.set(0, 0.0, 0.04); o.add(cr);
      /* crista: arco grosso que abraça o alto do olho (faz o papel da sobrancelha) */
      const crM = mesh(new THREE.TorusGeometry(0.3, 0.052, 12, 32, rad(110)), M.crista); crM.rotation.z = rad(35); crM.scale.set(1, 1, 1.6); cr.add(crM);
      return { o, globo, palC, palB, cr, s };
    });

    /* ---------- braços: manga larga, punho dourado, mão de quatro dedos com ponta redonda ---------- */
    function braco(s) {
      const ombro = grupo(); ombro.position.set(s * 0.66, 0.84, 0.05); tronco.add(ombro);
      ombro.rotation.order = 'ZXY';
      const sup = mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.62, 28), M.tunica); sup.position.y = -0.27; ombro.add(sup);
      const omb = elipsoide(0.22, 1, 1, 1, M.tunica); ombro.add(omb);
      const cot = grupo(); cot.position.y = -0.56; ombro.add(cot); cot.rotation.order = 'ZXY';
      const cotB = elipsoide(0.19, 1, 1, 1, M.tunica); cot.add(cotB);
      const ant = mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.46, 32, 1, true), M.manto); ant.position.y = -0.23; cot.add(ant);
      const antF = mesh(new THREE.CylinderGeometry(0.175, 0.245, 0.46, 32, 1, true), M.mantoForro); antF.position.y = -0.23; cot.add(antF);
      const punho = mesh(new THREE.TorusGeometry(0.245, 0.028, 8, 40), M.ouro); punho.rotation.x = Math.PI / 2; punho.position.y = -0.46; cot.add(punho);
      const pulso = grupo(); pulso.position.y = -0.4; cot.add(pulso); pulso.rotation.order = 'YXZ';
      const antebraco = mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.22, 16), M.pele); antebraco.position.y = 0.03; pulso.add(antebraco);
      const mao = grupo(); mao.scale.setScalar(1.45); pulso.add(mao);
      const palma = elipsoide(0.15, 1.05, 1, 0.62, M.pele); palma.position.y = -0.12; mao.add(palma);
      const dedos = [-0.095, -0.032, 0.032, 0.095].map((x, k) => {
        const d1 = grupo(); d1.position.set(x * s, -0.2, 0); d1.rotation.z = -x * s * 1.4; mao.add(d1);
        d1.add(em(mesh(new THREE.CapsuleGeometry(0.036, 0.1, 6, 12), M.pele), 0, -0.06, 0));
        const d2 = grupo(); d2.position.y = -0.13; d1.add(d2);
        d2.add(em(mesh(new THREE.CapsuleGeometry(0.033, 0.07, 6, 12), M.pele), 0, -0.045, 0));
        const ponta = elipsoide(0.05, 1, 0.85, 0.85, M.pele); ponta.position.y = -0.1; d2.add(ponta);
        return { d1, d2, x, k };
      });
      return { ombro, cot, pulso, mao, dedos, s };
    }
    const bE = braco(-1), bD = braco(1);

    /* livro de regras: capa de couro, páginas com linhas, cinco abas coloridas em fila */
    const livro = grupo();
    const meia = (lado) => {
      const g0 = grupo();
      const capaL = mesh(new THREE.BoxGeometry(0.42, 0.025, 0.56), M.capa); capaL.position.set(lado * 0.21, 0, 0); g0.add(capaL);
      const folhas = mesh(new THREE.BoxGeometry(0.39, 0.045, 0.52), [M.folhaLisa, M.folhaLisa, M.folha, M.folhaLisa, M.folhaLisa, M.folhaLisa]); folhas.position.set(lado * 0.2, 0.035, 0); g0.add(folhas);
      return g0;
    };
    const ladoE = meia(-1), ladoD = meia(1); livro.add(ladoE); livro.add(ladoD);
    ['W', 'U', 'B', 'R', 'G'].forEach((k, i) => { const a = mesh(new THREE.BoxGeometry(0.06, 0.012, 0.07), new THREE.MeshStandardMaterial({ color: COR[k], roughness: 0.6 })); a.position.set(0.43, 0.02, -0.2 + i * 0.1); ladoD.add(a); });
    const fitinha = mesh(new THREE.BoxGeometry(0.03, 0.005, 0.32), new THREE.MeshStandardMaterial({ color: COR.R })); fitinha.position.set(0.02, 0.07, 0.3); livro.add(fitinha);
    /* pena de escrever */
    const pena = grupo();
    const haste = mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.5, 8), M.ouro); haste.position.y = 0.05; pena.add(haste);
    const pluma = elipsoide(0.12, 0.45, 1.6, 0.08, M.pena); pluma.position.y = 0.2; pena.add(pluma);
    const ponta = mesh(new THREE.ConeGeometry(0.014, 0.06, 8), M.couro); ponta.rotation.x = Math.PI; ponta.position.y = -0.22; pena.add(ponta);

    /* centelhas: pontinhos de luz que orbitam devagar (o viajante dos planos) */
    const centelhas = []; const RC = rng(5);
    for (let k = 0; k < 10; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), M.centelha.clone()); c.userData = { r: 1.2 + RC() * 0.5, y: 0.6 + RC() * 2.5, f: 0.25 + RC() * 0.35, a: RC() * 6.28 }; raiz.add(c); centelhas.push(c); }

    /* ---------- pose ---------- */
    const mao = (b, forma, P) => {
      const curl = (d, a, b2) => { d.d1.rotation.x = a; d.d2.rotation.x = b2; };
      const s = b.s;
      b.dedos.forEach(d => { d.d1.rotation.z = -d.x * s * 1.4; });
      if (forma === 'palma') b.dedos.forEach(d => { curl(d, -0.1, -0.05); d.d1.rotation.z = -d.x * s * 3.2; });
      else if (forma === 'punho') b.dedos.forEach(d => curl(d, 1.5, 1.7));
      else if (forma === 'aponta') b.dedos.forEach(d => d.k === (s > 0 ? 0 : 3) ? curl(d, 0.05, 0.0) : curl(d, 1.5, 1.7));
      else if (/^conta/.test(forma)) { const n = +forma.slice(-1); b.dedos.forEach(d => { const ordem = s > 0 ? d.k : 3 - d.k; ordem < n ? curl(d, 0.05, 0) : curl(d, 1.5, 1.7); }); }
      else if (forma === 'segura') b.dedos.forEach(d => curl(d, 0.75, 0.9));
      else if (forma === 'pena') b.dedos.forEach(d => curl(d, 0.95 + d.k * 0.08, 1.0));
      else b.dedos.forEach(d => curl(d, 0.35 + d.k * 0.05, 0.35));   /* relax */
    };
    /* cinemática inversa: o pulso vai até o alvo (no espaço do tronco) e o cotovelo aponta para o polo */
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z), BAIXO = V3(0, -1, 0), L1 = 0.56, L2 = 0.4;
    const ik = (b, alvo, polo) => {
      const S = b.ombro.position.clone(), T = V3(alvo[0] * b.s, alvo[1], alvo[2]);
      const D = T.clone().sub(S); const d = clamp(D.length(), 0.08, L1 + L2 - 0.002); D.setLength(d);
      const dir = D.clone().normalize(), pol = V3((polo ? polo[0] : 0.6) * b.s, polo ? polo[1] : -0.5, polo ? polo[2] : -0.3).normalize();
      const per = pol.clone().sub(dir.clone().multiplyScalar(pol.dot(dir))).normalize();
      const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
      const up = dir.clone().multiplyScalar(Math.cos(a)).add(per.clone().multiplyScalar(Math.sin(a))).normalize();
      b.ombro.quaternion.setFromUnitVectors(BAIXO, up);
      const E = S.clone().add(up.clone().multiplyScalar(L1));
      const fo = S.clone().add(D).sub(E).normalize().applyQuaternion(b.ombro.quaternion.clone().invert());
      b.cot.quaternion.setFromUnitVectors(BAIXO, fo);
    };
    const poeBraco = (b, B, P) => {
      const s = b.s;
      if (B.alvo) ik(b, B.alvo, B.polo);
      else {
        b.ombro.rotation.set(-rad(B.frente || 0), rad(s * (B.giro || 0)), rad(s * (B.ombro || 0)));
        b.cot.rotation.set(-rad(B.cotoveloFrente || 0), 0, rad(s * (B.cotovelo || 0)));
      }
      b.pulso.rotation.set(-rad(B.pulsoFrente || 0), rad(s * (B.palma == null ? -70 : B.palma)), rad(s * (B.pulso || 0)));
      mao(b, B.mao || 'relax', P);
    };

    function pose(P) {
      const c = P.corpo || {}, cab = P.cabeca || {}, Mb = P.boca || {}, O = P.olhos || {}, Sb = P.sobr || {};
      raiz.position.set((c.x || 0) / 260, -(c.y || 0) / 260, 0);
      raiz.rotation.y = rad((P.vira || 0) * 40);
      const est = c.estica || 0, esc = c.escala || 1;
      raiz.scale.set(esc * (1 - est * 0.6), esc * (1 + est), esc * (1 - est * 0.6));
      tronco.rotation.z = rad(-(c.inclina || 0) * 0.8); tronco.rotation.x = rad(c.frente || 0);
      tronco.scale.set(1 + (P.resp || 0) * 0.012, 1 + (P.resp || 0) * 0.008, 1 + (P.resp || 0) * 0.012);
      quadril.position.x = (P.peso || 0) * 0.03; quadril.rotation.z = rad((P.peso || 0) * 1.5);
      pes[0].position.y = Math.max(0, -(P.peso || 0)) * 0.0; pes[1].position.y = 0;
      manto.position.y = 0.92 + (P.ombros || 0) * 0.06; bE.ombro.position.y = bD.ombro.position.y = 0.84 + (P.ombros || 0) * 0.08;
      capa.rotation.x = rad(4 + Math.sin((P.t || 0) * 1.7) * 2 + (c.y ? -c.y / 30 : 0));
      /* cabeça */
      pescoco.rotation.set(rad(cab.frente || 0) - (cab.dy || 0) / 140, rad((cab.vira || 0) * 30 + (cab.dx || 0) * 0.4), rad(-(cab.rot || 0)));
      /* boca: abertura pela dobradiça, largura e o redondo apertando os cantos */
      const abre = clamp(Mb.abre || 0, 0, 1.2), red = Mb.redondo || 0, larg = (Mb.larg == null ? 1 : Mb.larg);
      dobra.rotation.x = rad(abre * 26);
      mand.scale.set(1 - red * 0.22 - (1 - larg) * 0.25, 1, 1);
      lingua.position.y = 0.02 + abre * 0.05;
      const sor = (Mb.sorriso || 0), as = (Mb.assim || 0);
      boch.forEach((b, i) => { const lado = i ? 1 : -1; b.position.y = yCorte + 0.02 + (sor + lado * as * 0.5) * 0.09; b.scale.set(1.2 - red * 0.25, 0.8 + Math.max(0, sor) * 0.3, 0.7); });
      /* lábio: curva na borda da frente do corte, cantos sobem com o sorriso */
      const pts = []; for (let k = 0; k <= 24; k++) { const a = lerp(-1.25, 1.25, k / 24) * (1 - red * 0.25 - (1 - larg) * 0.2); const x = Math.sin(a) * SX * 0.99, z = HC.z + Math.cos(a) * SZ * 0.99; const canto = Math.pow(Math.abs(a) / 1.25, 3); const lado = a > 0 ? 1 : -1; pts.push(new THREE.Vector3(x, yCorte + canto * (sor * 0.12 + lado * as * 0.06) - 0.004, z)); }
      labio.geometry.dispose(); labio.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.022 + (Mb.fv || 0) * 0.015, 6);
      /* olhos */
      olhos.forEach(e => {
        const lado = e.s < 0 ? 'e' : 'd', Ol = Object.assign({}, O, O[lado] || {}), S = Sb[lado] || {};
        const ar = Ol.arregala || 0;
        e.globo.scale.setScalar(1 + ar * 0.08);
        e.globo.rotation.set(rad((Ol.y || 0) * 22), rad((Ol.x || 0) * 30), 0);
        const pal = clamp(Ol.feliz > 0.5 ? 0.78 : (Ol.pal || 0), 0, 1), pb = clamp(Ol.feliz > 0.5 ? 0.85 : (Ol.palBaixo || 0), 0, 1);
        if (Ol.feliz > 0.5) e.globo.rotation.x = rad(-14);
        e.palC.rotation.x = lerp(-1.62, 0.02, pal) - ar * 0.15;
        e.palB.rotation.x = lerp(1.62, 0.6, pb);
        e.cr.position.y = clamp(ar * 0.045 - (S.y || 0) * 0.0021, -0.04, 0.09);
        e.cr.rotation.z = rad((S.rot || 0) * e.s * 1.1);
      });
      /* braços, livro e pena */
      poeBraco(bE, P.bracoE || {}, P); poeBraco(bD, P.bracoD || {}, P);
      const obj = (P.bracoE || {}).objeto || (P.bracoD || {}).objeto || null;
      [bE.mao, bD.mao, tronco].forEach(m => { if (livro.parent === m) m.remove(livro); if (pena.parent === m) m.remove(pena); });
      if (P.livro) {
        /* livro aberto na frente do peito, apoiado na mão esquerda da tela; a outra mão escreve com a pena */
        const L = P.livro; tronco.add(livro);
        livro.position.set(L.x == null ? -0.12 : L.x, L.y == null ? 0.52 : L.y, L.z == null ? 0.98 : L.z);
        livro.rotation.set(rad(L.rx == null ? 58 : L.rx), rad(L.ry || 0), rad(L.rz == null ? -6 : L.rz)); livro.scale.setScalar(L.esc || 1.35);
        ladoE.rotation.z = rad(12); ladoD.rotation.z = rad(-12);
        if (P.escreve != null) { bD.mao.add(pena); pena.scale.setScalar(1.25); pena.position.set(0.02, -0.22, 0.02); pena.rotation.set(rad(-35), 0, rad(-25)); }
      } else if (obj) {
        livro.scale.setScalar(1);
        const bL = (P.bracoE || {}).objeto ? bE : bD;
        bL.mao.add(livro);
        const aberto = /aberto/.test(obj);
        ladoE.rotation.z = aberto ? rad(14) : rad(-88); ladoD.rotation.z = aberto ? rad(-14) : rad(88);
        livro.position.set(bL.s * 0.06, -0.2, 0.17); livro.rotation.set(rad(-70), 0, rad(bL.s * -8));
        if (P.escreve) { bD.mao.add(pena); pena.position.set(-0.02, -0.17, 0.08); pena.rotation.set(rad(-50), 0, rad(20)); }
      }
      /* centelhas */
      centelhas.forEach(cc => { const u = cc.userData, a = u.a + (P.t || 0) * u.f; cc.position.set(Math.cos(a) * u.r, u.y + Math.sin((P.t || 0) * 0.9 + u.a) * 0.15, Math.sin(a) * u.r * 0.7); cc.material.opacity = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin((P.t || 0) * 2.3 + u.a * 3)); });
    }
    return { raiz, pose, partes: { cabeca, mand, olhos, bE, bD, livro, pena } };
  }
  function raioPerfil(perfil, y) { for (let k = 0; k < perfil.length - 1; k++) { const [r0, y0] = perfil[k], [r1, y1] = perfil[k + 1]; if (y >= y0 && y <= y1) return r0 + (r1 - r0) * (y - y0) / ((y1 - y0) || 1); } return perfil[perfil.length - 1][0]; }

  /* ---------- palco: renderizador, câmera e luz ---------- */
  /* opts: { largura, altura (px do canvas), alvoX, alvoPes (px no canvas onde ficam os pés), alturaPx (altura do personagem em px), escalaPixel } */
  function palco(canvas, opts) {
    const THREE = window.THREE;
    const W = opts.largura, H = opts.altura, ep = opts.escalaPixel || 1;
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(ep); r.setSize(W, H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = opts.sombraSuave ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
    r.setClearColor(0x000000, 0);
    const cena = new THREE.Scene();
    const ALTURA = 3.62;                          /* altura do personagem em unidades */
    const fov = 18, unPorPx = ALTURA / (opts.alturaPx || 960);
    const visH = H * unPorPx, dist = visH / 2 / Math.tan(rad(fov / 2));
    const cam = new THREE.PerspectiveCamera(fov, W / H, 0.1, 100);
    const cx = (W / 2 - opts.alvoX) * unPorPx, cy = (opts.alvoPes - H / 2) * unPorPx;
    cam.position.set(cx, cy + 0.35, dist); cam.lookAt(cx, cy, 0);
    cena.add(new THREE.HemisphereLight(0xfff1da, 0x1c2a30, 1.15));
    const chave = new THREE.DirectionalLight(0xfff0dc, 2.6); chave.position.set(-3.5, 6, 6); chave.castShadow = true;
    chave.shadow.mapSize.set(opts.sombra || 1024, opts.sombra || 1024); Object.assign(chave.shadow.camera, { left: -3, right: 3, top: 4.5, bottom: -1, near: 1, far: 20 }); chave.shadow.bias = -0.0005; chave.shadow.radius = 4;
    cena.add(chave);
    const recorte = new THREE.DirectionalLight(0x7fe0d6, 2.2); recorte.position.set(4, 4, -5); cena.add(recorte);
    const recorte2 = new THREE.DirectionalLight(0xffd88a, 1.2); recorte2.position.set(-4, 3, -4); cena.add(recorte2);
    const enchimento = new THREE.DirectionalLight(0xbfd4ff, 0.5); enchimento.position.set(3, 1, 6); cena.add(enchimento);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.5 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
    const P0 = cria(THREE); cena.add(P0.raiz);
    return {
      desenha(P) { P0.pose(P); r.render(cena, cam); },
      THREE, personagem: P0, camera: cam, cena
    };
  }

  window.AVATAR3D = { palco, cria, cores: COR };
})();
