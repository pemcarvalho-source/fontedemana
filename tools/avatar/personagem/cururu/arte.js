/* Cururu, o avatar da Fonte de Mana (roda no navegador).
   AVATAR.desenha(P) devolve um <g> SVG com o personagem de corpo inteiro, num espaço de 1000 x 1260 com o chão em y 1200
   e o centro em x 500. P é o estado completo do quadro (ver AVATAR.neutro()); quem anima é o tools/avatar/lib/animacao.cjs.
   Personagem original: um sapo-cururu de moletom, desenhado por código (sem imagem gerada por IA e sem nada da Wizards).
   Estilo: traço escuro, preenchimento com degradê suave, sombra chapada e grão de papel por cima. */
(function () {
  const f = n => (Math.round(n * 10) / 10).toString();
  const rad = a => a * Math.PI / 180;
  const rot = (x, y, a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [x * c - y * s, x * s + y * c]; };
  const lerp = (a, b, t) => a + (b - a) * t;

  const C = {
    tinta: '#2A1D12',
    pele: '#86813F', peleClara: '#A9A55E', peleSombra: '#5E5B2B', verruga: '#6B6530', verrugaLuz: '#BDB774',
    barriga: '#EBDDAE', barrigaSombra: '#C9B783',
    rubor: '#D98A5C',
    olhoBranco: '#FBF5E4', iris: '#D9A633', irisEscura: '#8E5E14', pupila: '#16110C',
    crista: '#4F4320', cristaLuz: '#7A6C36',
    boca: '#3B1519', lingua: '#C85F68', linguaLuz: '#E08A8F',
    mol: '#1F8A84', molClaro: '#3BB0A6', molSombra: '#14625E', molBarra: '#0F4E4B', molForro: '#0E3F3D',
    cordao: '#EFE6CF', ponteira: '#D6B860',
    short: '#2C2B37', shortSombra: '#1C1B24', shortLuz: '#3E3D4C',
    ouro: '#D6B860', ouroEsc: '#9C7F2E',
    capa: '#6E4026', capaEsc: '#4A2915', folha: '#F3EAD2',
    W: '#E4DECB', U: '#1C6BAD', B: '#2E2A29', R: '#C33F2B', G: '#1F6B3F',
    sombraChao: '#000000'
  };
  const OW = 6.5;   /* espessura do traço */

  /* ---------- formas auxiliares ---------- */
  function capsula(x1, y1, x2, y2, r1, r2) {
    r2 = r2 == null ? r1 : r2;
    const a = Math.atan2(y2 - y1, x2 - x1), n = a + Math.PI / 2;
    const p = (x, y, r, s) => [x + Math.cos(n) * r * s, y + Math.sin(n) * r * s];
    const [ax, ay] = p(x1, y1, r1, 1), [bx, by] = p(x2, y2, r2, 1), [cx, cy] = p(x2, y2, r2, -1), [dx, dy] = p(x1, y1, r1, -1);
    return `M${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}A${f(r2)} ${f(r2)} 0 0 0 ${f(cx)} ${f(cy)}L${f(dx)} ${f(dy)}A${f(r1)} ${f(r1)} 0 0 0 ${f(ax)} ${f(ay)}Z`;
  }
  /* desenha formas de um mesmo membro com contorno único: primeiro o traço grosso de todas, depois o preenchimento */
  function membro(formas, fill, extra) {
    const t = formas.map(d => `<path d="${d}" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="${OW * 2}" stroke-linejoin="round"/>`).join('');
    const p = formas.map(d => `<path d="${d}" fill="${fill}"/>`).join('');
    return t + p + (extra || '');
  }
  const verrugas = (lista, s) => lista.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * (s || 1))}" fill="${C.verruga}"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.35)}" fill="${C.verrugaLuz}" opacity=".55"/>`).join('');

  /* ---------- mão (pulso na origem, mão para +y) ---------- */
  /* forma: relax | aponta | palma | punho | conta1 | conta2 | conta3 | segura | joinha */
  function mao(forma, lado) {
    /* palma arredondada e quatro dedos de sapo, cada um numa posição fixa da palma (0 = indicador, na lateral).
       Regra de desenho: dedo esticado sozinho é sempre o da lateral (0), nunca um do meio, e a pose aponta para o lado. */
    const base = [[-19, 34], [-7, 40], [6, 40], [18, 34]];
    const dedo = (k, ang, comp, larg) => { const [bx, by] = base[k], [x, y] = rot(0, comp, ang); return { d: capsula(bx, by, bx + x, by + y, larg, larg * 0.85), tip: [bx + x, by + y], r: larg * 0.95 }; };
    const curvo = k => { const [bx] = base[k]; return `<ellipse cx="${f(bx * 1.05)}" cy="56" rx="11" ry="10" fill="${C.pele}" stroke="${C.tinta}" stroke-width="4"/>`; };
    const palma = 'M-27 4C-36 26 -30 52 0 56C30 52 36 26 27 4C18 -6 -18 -6 -27 4Z';
    let estica = [], dobra = [], luz = '';
    if (forma === 'relax' || forma === 'segura') estica = [dedo(0, 22, 30, 9), dedo(1, 8, 36, 9), dedo(2, -6, 36, 9), dedo(3, -20, 30, 9)];
    else if (forma === 'palma') { estica = [dedo(0, 40, 48, 9.5), dedo(1, 12, 54, 9.5), dedo(2, -12, 54, 9.5), dedo(3, -38, 46, 9.5)]; luz = `<ellipse cx="0" cy="28" rx="18" ry="14" fill="${C.barriga}" opacity=".6"/>`; }
    else if (forma === 'aponta') { estica = [dedo(0, 10, 62, 9.5)]; dobra = [1, 2, 3]; }
    else if (forma === 'conta1') { estica = [dedo(0, 14, 50, 9.5)]; dobra = [1, 2, 3]; }
    else if (forma === 'conta2') { estica = [dedo(0, 16, 50, 9.5), dedo(1, 2, 54, 9.5)]; dobra = [2, 3]; }
    else if (forma === 'conta3') { estica = [dedo(0, 18, 48, 9.5), dedo(1, 4, 54, 9.5), dedo(2, -10, 52, 9.5)]; dobra = [3]; }
    else dobra = [0, 1, 2, 3]; /* punho */
    let s = membro([palma].concat(estica.map(x => x.d)), C.pele);
    s += dobra.map(curvo).join('');
    s += estica.map(x => `<circle cx="${f(x.tip[0])}" cy="${f(x.tip[1])}" r="${f(x.r + 2)}" fill="${C.peleClara}" stroke="${C.tinta}" stroke-width="3.5"/>`).join('');
    return s + luz;
  }

  /* caderninho de regras (com as 5 abas de cor), centrado na origem */
  function caderno(aberto) {
    if (aberto) {
      return `<g><path d="M-92 -58 L0 -50 L92 -58 L96 56 L0 64 L-96 56Z" fill="${C.capa}" stroke="${C.tinta}" stroke-width="${OW}" stroke-linejoin="round"/>
<path d="M-84 -50 L-4 -44 L-4 54 L-86 48Z" fill="${C.folha}" stroke="${C.tinta}" stroke-width="3.5"/><path d="M84 -50 L4 -44 L4 54 L86 48Z" fill="${C.folha}" stroke="${C.tinta}" stroke-width="3.5"/>
${[0, 1, 2, 3, 4].map(k => `<path d="M${-74} ${-30 + k * 16} L${-16} ${-26 + k * 16}" stroke="#9C8F74" stroke-width="3" stroke-linecap="round"/><path d="M${16} ${-26 + k * 16} L${74} ${-30 + k * 16}" stroke="#9C8F74" stroke-width="3" stroke-linecap="round"/>`).join('')}
<path d="M30 -2 L60 -2" stroke="${C.R}" stroke-width="5" stroke-linecap="round"/></g>`;
    }
    const abas = ['W', 'U', 'B', 'R', 'G'].map((k, i) => `<rect x="58" y="${-58 + i * 22}" width="18" height="16" rx="3" fill="${C[k]}" stroke="${C.tinta}" stroke-width="3"/>`).join('');
    return `<g>${abas}<rect x="-62" y="-74" width="128" height="150" rx="10" fill="${C.capa}" stroke="${C.tinta}" stroke-width="${OW}"/>
<rect x="-50" y="-62" width="104" height="126" rx="6" fill="none" stroke="${C.capaEsc}" stroke-width="3" stroke-dasharray="7 6"/>
<path d="M-62 -60 L-62 64" stroke="${C.capaEsc}" stroke-width="8"/><circle cx="2" cy="0" r="16" fill="none" stroke="${C.ouro}" stroke-width="4"/><path d="M2 -9 L2 9 M-7 0 L11 0" stroke="${C.ouro}" stroke-width="3.5" stroke-linecap="round"/></g>`;
  }

  /* ---------- braço ---------- */
  /* lado: 'e' (à esquerda da tela) ou 'd'; B = {ombro, cotovelo, pulso, mao, objeto} */
  const L1 = 150, L2 = 132;
  function braco(B, lado, Px, Py) {
    const espelho = lado === 'd';
    const a1 = B.ombro, a2 = B.cotovelo, a3 = B.pulso || 0;
    const [ex, ey] = rot(0, L1, a1), [wx, wy] = rot(0, L2, a1 + a2);
    const E = [ex, ey], W = [ex + wx, ey + wy];
    const manga = [capsula(0, 0, E[0], E[1], 36, 33), capsula(E[0], E[1], W[0], W[1], 33, 30)];
    /* punho da manga: faixa escura perto do pulso */
    const [cx, cy] = rot(0, L2 - 26, a1 + a2);
    const punho = capsula(ex + cx, ey + cy, W[0], W[1], 33, 32);
    let s = `<g transform="translate(${f(Px)} ${f(Py)})${espelho ? ' scale(-1 1)' : ''}">`;
    s += membro(manga, `url(#cu-mol-braco)`);
    s += `<path d="${punho}" fill="${C.molBarra}"/>`;
    /* dobra do cotovelo */
    const [nx, ny] = rot(-18, -6, a1 + a2 * 0.5);
    if (Math.abs(a2) > 25) s += `<path d="M${f(ex + nx)} ${f(ey + ny)} q${f(rot(14, 6, a1)[0])} ${f(rot(14, 6, a1)[1])} ${f(rot(26, 2, a1)[0])} ${f(rot(26, 2, a1)[1])}" stroke="${C.molForro}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<g transform="translate(${f(W[0])} ${f(W[1])}) rotate(${f(a1 + a2 + a3)})">`;
    if (B.objeto === 'caderno') s += `<g transform="translate(0 70) rotate(${f(-(a1 + a2 + a3) + (espelho ? 0 : 0))}) ${espelho ? 'scale(-1 1)' : ''}">${caderno(false)}</g>`;
    s += '<g transform="scale(1.22)">' + mao(B.mao || 'relax', lado) + '</g>';
    /* caderno aberto fica na frente da mão, seguro pela borda de baixo */
    if (B.objeto === 'caderno-aberto') s += `<g transform="translate(0 96) rotate(${f(-(a1 + a2 + a3))}) ${espelho ? 'scale(-1 1)' : ''}">${caderno(true)}</g>`;
    s += '</g></g>';
    return s;
  }

  /* ---------- boca ---------- */
  /* M = {abre 0..1, larg 0..1.2, redondo 0..1, sorriso -1..1, assim -1..1, fv 0..1, lingua 0..1}; centro (500, 478) */
  function boca(M, cx, cy, queixo) {
    const w = 150 * (M.larg == null ? 1 : M.larg) * (1 - 0.5 * (M.redondo || 0));
    const h = 98 * (M.abre || 0);
    const sor = (M.sorriso || 0) * 26, as = (M.assim || 0) * 18;
    const yl = cy - sor + as, yr = cy - sor - as;          /* cantos */
    const xl = cx - w, xr = cx + w;
    const topo = cy + 10 - h * 0.12 * (1 - (M.redondo || 0)) - (M.redondo || 0) * h * 0.25;
    let s = '';
    /* vinco dos cantos */
    const vinco = (x, y, d) => `<path d="M${f(x - 8 * d)} ${f(y - 8)} q${f(-10 * d)} ${f(10)} ${f(-4 * d)} ${f(22)}" stroke="${C.tinta}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/>`;
    if (h < 6) {
      /* fechada: linha da boca; no F/V o lábio de baixo entra por baixo do de cima e aparece como um gomo rosado */
      const mid = cy + 14 - sor * 0.2;
      if (M.fv) s += `<path d="M${f(cx - w * 0.3)} ${f(mid + 2)} C${f(cx - w * 0.26)} ${f(mid + 22)} ${f(cx + w * 0.26)} ${f(mid + 22)} ${f(cx + w * 0.3)} ${f(mid + 2)}Z" fill="#A9605A" stroke="${C.tinta}" stroke-width="4.5" opacity="${f(Math.min(1, M.fv))}"/>`;
      s += `<path d="M${f(xl)} ${f(yl)} C${f(cx - w * 0.5)} ${f(mid + 4)} ${f(cx + w * 0.5)} ${f(mid + 4)} ${f(xr)} ${f(yr)}" stroke="${C.tinta}" stroke-width="${f(6.5 + (M.aperta || 0) * 3 + (M.fv || 0) * 2)}" fill="none" stroke-linecap="round"/>`;
    } else {
      const base = cy + 10 + h, ctl = w * (0.55 + 0.25 * (M.redondo || 0));
      const sup = `M${f(xl)} ${f(yl)} C${f(cx - w * 0.55)} ${f(topo)} ${f(cx + w * 0.55)} ${f(topo)} ${f(xr)} ${f(yr)}`;
      const inf = `C${f(cx + ctl)} ${f(base + 4)} ${f(cx - ctl)} ${f(base + 4)} ${f(xl)} ${f(yl)}Z`;
      const d = sup + inf;
      s += `<clipPath id="cu-bocaclip"><path d="${d}"/></clipPath>`;
      s += `<path d="${d}" fill="${C.boca}"/>`;
      const lg = Math.max(0, h * 0.55) * (1 + (M.lingua || 0) * 0.6);
      s += `<g clip-path="url(#cu-bocaclip)"><ellipse cx="${f(cx + as * 0.5)}" cy="${f(base - lg * 0.3 + 6 - (M.lingua || 0) * h * 0.35)}" rx="${f(w * 0.62)}" ry="${f(lg * 0.75 + 8)}" fill="${C.lingua}"/><ellipse cx="${f(cx - w * 0.18)}" cy="${f(base - lg * 0.55 + 4 - (M.lingua || 0) * h * 0.35)}" rx="${f(w * 0.2)}" ry="${f(lg * 0.2 + 3)}" fill="${C.linguaLuz}" opacity=".7"/></g>`;
      s += `<path d="${d}" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>`;
    }
    if (Math.abs(sor) > 6 || h > 30) { s += vinco(xl, yl, -1) + vinco(xr, yr, 1); }
    return s;
  }

  /* ---------- olho ---------- */
  /* O = {pal (pálpebra 0 aberto..1 fechado), palBaixo 0..1 (bochecha subindo), x -1..1, y -1..1, arregala 0..1, feliz 0..1} */
  function olho(cx, cy, O, escalaX, id) {
    const r = 62 * (1 + 0.08 * (O.arregala || 0));
    const sx = escalaX || 1;
    let s = `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(sx)} 1)">`;
    /* domo de pele do olho */
    if ((O.feliz || 0) > 0.5) {
      /* olho fechado de alegria: arco */
      s += `<path d="M${f(-r * 0.72)} 14 Q0 ${f(-r * 0.55)} ${f(r * 0.72)} 14" stroke="${C.tinta}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      return s + '</g>';
    }
    s += `<clipPath id="cu-oc-${id}"><circle cx="0" cy="0" r="${f(r)}"/></clipPath>`;
    s += `<circle cx="0" cy="0" r="${f(r)}" fill="${C.olhoBranco}"/>`;
    const ix = (O.x || 0) * 20, iy = (O.y || 0) * 16, ir = 40 * (1 - 0.12 * (O.arregala || 0));
    s += `<g clip-path="url(#cu-oc-${id})">`;
    s += `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="url(#cu-iris)" stroke="${C.irisEscura}" stroke-width="3"/>`;
    s += `<ellipse cx="${f(ix)}" cy="${f(iy)}" rx="${f(ir * 0.56)}" ry="${f(ir * 0.6)}" fill="${C.pupila}"/>`;
    s += `<circle cx="${f(ix - ir * 0.32)}" cy="${f(iy - ir * 0.36)}" r="${f(ir * 0.26)}" fill="#fff"/><circle cx="${f(ix + ir * 0.3)}" cy="${f(iy + ir * 0.3)}" r="${f(ir * 0.1)}" fill="#fff" opacity=".85"/>`;
    /* sombra da pálpebra em cima do olho */
    s += `<path d="M${f(-r)} ${f(-r * 0.2)} Q0 ${f(-r * 0.75)} ${f(r)} ${f(-r * 0.2)} L${f(r)} ${f(-r - 4)} L${f(-r)} ${f(-r - 4)}Z" fill="#000" opacity=".12"/>`;
    /* pálpebra de cima e de baixo */
    const pal = Math.max(0, Math.min(1, O.pal || 0)), pb = Math.max(0, Math.min(1, O.palBaixo || 0));
    const yl = lerp(-r - 2, r * 0.95, pal);
    if (pal > 0.02) s += `<path d="M${f(-r - 4)} ${f(-r - 6)} L${f(r + 4)} ${f(-r - 6)} L${f(r + 4)} ${f(yl - 6)} Q0 ${f(yl + 10)} ${f(-r - 4)} ${f(yl - 6)}Z" fill="${C.pele}"/><path d="M${f(-r - 2)} ${f(yl - 6)} Q0 ${f(yl + 10)} ${f(r + 2)} ${f(yl - 6)}" stroke="${C.tinta}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    if (pb > 0.02) { const yb = lerp(r + 2, r * 0.1, pb); s += `<path d="M${f(-r - 4)} ${f(r + 6)} L${f(r + 4)} ${f(r + 6)} L${f(r + 4)} ${f(yb + 6)} Q0 ${f(yb - 10)} ${f(-r - 4)} ${f(yb + 6)}Z" fill="${C.pele}"/><path d="M${f(-r * 0.9)} ${f(yb + 4)} Q0 ${f(yb - 10)} ${f(r * 0.9)} ${f(yb + 4)}" stroke="${C.tinta}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`; }
    s += '</g>';
    s += `<circle cx="0" cy="0" r="${f(r)}" fill="none" stroke="${C.tinta}" stroke-width="5"/>`;
    return s + '</g>';
  }

  /* crista acima do olho, que faz o papel de sobrancelha: S = {y (para cima negativo), rot} */
  function crista(cx, cy, S, lado, sx) {
    const d = lado === 'e' ? 1 : -1;
    return `<g transform="translate(${f(cx)} ${f(cy + (S.y || 0))}) rotate(${f((S.rot || 0) * d)}) scale(${f(sx || 1)} 1)">
<path d="M${-74 * d} 10 C${-56 * d} -22 ${30 * d} -30 ${70 * d} -6 C${66 * d} 8 ${40 * d} 6 ${10 * d} 8 C${-20 * d} 10 ${-50 * d} 22 ${-74 * d} 10Z" fill="${C.crista}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
<path d="M${-58 * d} 2 C${-30 * d} -16 ${20 * d} -20 ${52 * d} -8" stroke="${C.cristaLuz}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  }

  /* ---------- cabeça ---------- */
  function cabeca(P) {
    const v = P.vira || 0, M = P.boca || {}, Ex = P.olhos || {}, Sb = P.sobr || {};
    const h = 98 * (M.abre || 0), queixo = 576 + h * 0.42;
    const vp = Math.max(0, v), vn = Math.max(0, -v);
    /* meia largura de cada lado: o lado que se afasta encolhe (vista 3/4 aproximada) */
    const gl = 262 * (1 - 0.16 * vp + 0.04 * vn), gr = 262 * (1 - 0.16 * vn + 0.04 * vp);
    const cx = 500 + v * 18;
    const head = `M${f(cx + v * 30)} ${f(queixo)} C${f(cx + 110 * gr / 262)} ${f(queixo)} ${f(cx + gr - 30)} ${f(545 + h * 0.2)} ${f(cx + gr - 22)} 470 C${f(cx + gr + 4)} 405 ${f(cx + gr - 2)} 330 ${f(cx + gr - 52)} 298 C${f(cx + 150)} 252 ${f(cx - 150)} 252 ${f(cx - gl + 52)} 298 C${f(cx - gl + 2)} 330 ${f(cx - gl - 4)} 405 ${f(cx - gl + 22)} 470 C${f(cx - gl + 30)} ${f(545 + h * 0.2)} ${f(cx - 110 * gl / 262)} ${f(queixo)} ${f(cx + v * 30)} ${f(queixo)}Z`;
    /* olhos: o de perto cresce um pouco, o de longe encolhe e chega para a borda */
    const oy = 268;
    const eL = cx - 106 + v * 58, eR = cx + 106 + v * 58;
    const sL = 1 - 0.28 * vp + 0.06 * vn, sR = 1 - 0.28 * vn + 0.06 * vp;
    const domo = (x, sx) => `M${f(x - 84 * sx)} ${f(oy - 4)} A${f(84 * sx)} 84 0 1 1 ${f(x + 84 * sx)} ${f(oy - 4)} A${f(84 * sx)} 84 0 1 1 ${f(x - 84 * sx)} ${f(oy - 4)}Z`;
    /* domos dos olhos fazem parte da silhueta: contorno único da cabeça com os dois domos */
    const formas = [head, domo(eL, sL), domo(eR, sR)];
    let s = formas.map(d => `<path d="${d}" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="${OW * 2}" stroke-linejoin="round"/>`).join('');
    s += `<path d="${head}" fill="url(#cu-pele-cabeca)"/>` + formas.slice(1).map(d => `<path d="${d}" fill="url(#cu-pele-domo)"/>`).join('');
    s += `<clipPath id="cu-cab"><path d="${head}"/></clipPath><g clip-path="url(#cu-cab)">`;
    const mx = cx + v * 62;
    /* papo claro embaixo da boca */
    s += `<path d="M${f(mx - 220)} 482 C${f(mx - 150)} ${f(520 + h)} ${f(mx + 150)} ${f(520 + h)} ${f(mx + 220)} 482 L${f(mx + 300)} 700 L${f(mx - 300)} 700Z" fill="url(#cu-papo)"/>`;
    /* sombra lateral (luz vem do alto à esquerda) */
    s += `<path d="M${f(cx + gr - 60)} 300 C${f(cx + gr + 10)} 360 ${f(cx + gr)} 500 ${f(cx + 120)} 600 L${f(cx + 400)} 640 L${f(cx + 400)} 280Z" fill="${C.peleSombra}" opacity=".35"/>`;
    /* glândulas atrás dos olhos (marca do cururu) */
    const gld = (x, y, sx) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(46 * sx)}" ry="34" fill="${C.verruga}" opacity=".55"/><ellipse cx="${f(x - 8 * sx)}" cy="${f(y - 10)}" rx="${f(20 * sx)}" ry="10" fill="${C.verrugaLuz}" opacity=".35"/>`;
    s += gld(cx - gl + 52, 392, 1 - vp * 0.6) + gld(cx + gr - 52, 392, 1 - vn * 0.6);
    const w = (x, y, r) => [cx + (x - 500) * (x < 500 ? gl : gr) / 262 + v * 30, y, r];
    s += verrugas([w(350, 330, 9), w(382, 360, 6), w(640, 338, 8), w(612, 366, 6), w(460, 300, 6), w(530, 296, 7), w(300, 440, 7), w(705, 446, 7), w(325, 405, 5), w(680, 410, 5)]);
    /* rubor */
    s += `<ellipse cx="${f(mx - 175 * (1 - vp * 0.3))}" cy="452" rx="${f(44 * (1 - vp * 0.3))}" ry="24" fill="${C.rubor}" opacity=".32"/><ellipse cx="${f(mx + 175 * (1 - vn * 0.3))}" cy="452" rx="${f(44 * (1 - vn * 0.3))}" ry="24" fill="${C.rubor}" opacity=".32"/>`;
    s += '</g>';
    /* narinas */
    const nx = cx + v * 74;
    s += `<ellipse cx="${f(nx - 24 * (1 - Math.abs(v) * 0.25))}" cy="408" rx="7" ry="5" fill="${C.tinta}"/><ellipse cx="${f(nx + 24 * (1 - Math.abs(v) * 0.25))}" cy="408" rx="7" ry="5" fill="${C.tinta}"/>`;
    /* boca (um pouco mais estreita de lado) */
    s += boca(Object.assign({}, M, { larg: (M.larg == null ? 1 : M.larg) * (1 - Math.abs(v) * 0.12) }), mx, 478, queixo);
    /* olhos e cristas */
    s += olho(eL, oy, Object.assign({}, Ex, Ex.e || {}), sL, 'e') + olho(eR, oy, Object.assign({}, Ex, Ex.d || {}), sR, 'd');
    s += crista(eL, oy - 66, Sb.e || {}, 'e', sL) + crista(eR, oy - 66, Sb.d || {}, 'd', sR);
    return s;
  }

  /* ---------- tronco (moletom) ---------- */
  /* moletom em forma de pera: ombros caídos, barriga larga, barra em y 846 */
  function tronco(P) {
    const v = P.vira || 0, ombro = P.ombros || 0, r = P.resp || 0;
    const y0 = 548 - ombro * 16;
    const bx = 500 + v * 6;
    const torso = `M${f(bx - 118)} ${f(y0 + 16)} C${f(bx - 196)} ${f(y0 + 26)} ${f(bx - 222)} ${f(y0 + 110)} ${f(bx - 228)} ${f(y0 + 190)} C${f(bx - 234)} ${f(y0 + 250)} ${f(bx - 224)} 826 ${f(bx - 200)} 852 C${f(bx - 110)} 878 ${f(bx + 110)} 878 ${f(bx + 200)} 852 C${f(bx + 224)} 826 ${f(bx + 234)} ${f(y0 + 250)} ${f(bx + 228)} ${f(y0 + 190)} C${f(bx + 222)} ${f(y0 + 110)} ${f(bx + 196)} ${f(y0 + 26)} ${f(bx + 118)} ${f(y0 + 16)} Z`;
    let s = `<g transform="translate(${f(bx)} 860) scale(${f(1 + r * 0.014)} ${f(1 + r * 0.01)}) translate(${f(-bx)} -860)">`;
    /* capuz caído nas costas: aparece como gola grossa atrás do pescoço */
    s += `<path d="M${f(bx - 210)} ${f(y0 + 52)} C${f(bx - 250)} ${f(y0 - 46)} ${f(bx + 250)} ${f(y0 - 46)} ${f(bx + 210)} ${f(y0 + 52)} Z" fill="${C.molSombra}" stroke="${C.tinta}" stroke-width="${OW}"/>`;
    s += `<path d="${torso}" fill="url(#cu-mol)" stroke="${C.tinta}" stroke-width="${OW}" stroke-linejoin="round"/>`;
    s += `<clipPath id="cu-tor"><path d="${torso}"/></clipPath><g clip-path="url(#cu-tor)">`;
    s += `<path d="M${f(bx + 110)} ${f(y0)} C${f(bx + 240)} ${f(y0 + 130)} ${f(bx + 236)} 790 ${f(bx + 150)} 900 L${f(bx + 280)} 900 L${f(bx + 280)} ${f(y0)}Z" fill="${C.molSombra}" opacity=".5"/>`;
    s += `<path d="M${f(bx - 240)} 818 C${f(bx - 110)} 850 ${f(bx + 110)} 850 ${f(bx + 240)} 818 L${f(bx + 240)} 900 L${f(bx - 240)} 900Z" fill="${C.molBarra}"/>`;
    s += `<path d="M${f(bx - 236)} 818 C${f(bx - 110)} 850 ${f(bx + 110)} 850 ${f(bx + 236)} 818" stroke="${C.tinta}" stroke-width="3.5" fill="none"/>`;
    s += [-150, -75, 0, 75, 150].map(x => `<path d="M${f(bx + x)} ${f(834 + Math.abs(x) * -0.08)} l0 22" stroke="${C.molForro}" stroke-width="2.5"/>`).join('');
    /* sombra do queixo */
    s += `<ellipse cx="${f(bx + v * 30)}" cy="${f(y0 + 36)}" rx="210" ry="46" fill="#000" opacity=".22"/>`;
    /* bolso canguru */
    const px = bx + v * 30;
    s += `<path d="M${f(px - 104)} 716 L${f(px + 104)} 716 C${f(px + 116)} 748 ${f(px + 136)} 774 ${f(px + 160)} 792 L${f(px + 160)} 822 C${f(px + 60)} 834 ${f(px - 60)} 834 ${f(px - 160)} 822 L${f(px - 160)} 792 C${f(px - 136)} 774 ${f(px - 116)} 748 ${f(px - 104)} 716Z" fill="${C.molClaro}" opacity=".32" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<path d="M${f(px - 96)} 726 L${f(px + 96)} 726" stroke="${C.molForro}" stroke-width="2.5" stroke-dasharray="8 7"/>`;
    s += '</g>';
    /* emblema da fonte bordado no peito (lado direito da tela) */
    const ex = bx + 118 + v * 26, ey = y0 + 112, es = 1.25 * (1 - Math.max(0, -v) * 0.2);
    s += `<g transform="translate(${f(ex)} ${f(ey)}) scale(${f(es)} 1.25)">
<circle cx="0" cy="0" r="30" fill="${C.molForro}" stroke="${C.ouro}" stroke-width="3.5"/>
<path d="M-17 9 Q0 23 17 9 Z" fill="${C.ouro}"/><rect x="-3" y="-5" width="6" height="15" fill="${C.ouro}"/><path d="M-10 -5 Q0 1 10 -5 Z" fill="${C.ouro}"/>
<path d="M0 -7 C-3 -18 -12 -21 -17 -12 M0 -7 C3 -18 12 -21 17 -12" stroke="${C.ouro}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
${['W', 'U', 'B', 'R', 'G'].map((k, i) => `<circle cx="${f(-14 + i * 7)}" cy="${f(-22 + Math.abs(i - 2) * 2.5)}" r="2.4" fill="${C[k]}"/>`).join('')}</g>`;
    s += '</g>';
    return s;
  }
  /* cordões do capuz (saem de baixo do queixo) */
  function cordoes(P) {
    const v = P.vira || 0, b = Math.sin((P.t || 0) * 2.2) * 2, y0 = 566 - (P.ombros || 0) * 16;
    const c = (x, dx, comp) => `<path d="M${f(x)} ${f(y0)} C${f(x + dx * 0.3)} ${f(y0 + 50)} ${f(x + dx + b)} ${f(y0 + comp - 50)} ${f(x + dx + b)} ${f(y0 + comp)}" stroke="${C.tinta}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${f(x)} ${f(y0)} C${f(x + dx * 0.3)} ${f(y0 + 50)} ${f(x + dx + b)} ${f(y0 + comp - 50)} ${f(x + dx + b)} ${f(y0 + comp)}" stroke="${C.cordao}" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="${f(x + dx + b - 6)}" y="${f(y0 + comp - 2)}" width="12" height="22" rx="4" fill="${C.ponteira}" stroke="${C.tinta}" stroke-width="3.5"/>`;
    const px = 500 + v * 34;
    return c(px - 40, -6, 104) + c(px + 40, 8, 118);
  }

  /* ---------- pernas e pés ---------- */
  /* pernas curtas e grossas, joelho para fora (agachadinho de sapo), pés grandes com membrana */
  function pernas(P) {
    const pe = P.peso || 0;  /* -1 peso na perna da esquerda da tela, 1 na da direita */
    let s = '';
    const perna = (hx, fx, dob) => {
      const kx = hx + dob * 46;
      return membro([capsula(hx, 930, kx, 1040, 50, 44), capsula(kx, 1040, fx, 1150, 44, 34)], 'url(#cu-pele-perna)',
        `<path d="M${f(kx - 20 * Math.sign(dob))} 1030 q${f(14 * Math.sign(dob))} 12 ${f(30 * Math.sign(dob))} 8" stroke="${C.peleSombra}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
    };
    const pe1 = (x, d, lev) => {
      const y = 1190 - lev;
      const dd = [[-6, 0], [-56, 8], [-100, -2]].map(([dx, dy]) => [x + dx * d, y + dy]);
      const forma = `M${f(x + 30 * d)} ${f(y - 50)} C${f(x + 52 * d)} ${f(y - 20)} ${f(x + 36 * d)} ${f(y + 12)} ${f(x + 6 * d)} ${f(y + 14)} L${f(dd[1][0])} ${f(y + 20)} C${f(dd[2][0] - 10 * d)} ${f(y + 12)} ${f(dd[2][0] - 10 * d)} ${f(y - 14)} ${f(dd[2][0] + 14 * d)} ${f(y - 24)} C${f(x - 56 * d)} ${f(y - 44)} ${f(x - 20 * d)} ${f(y - 62)} ${f(x + 30 * d)} ${f(y - 50)}Z`;
      let o = `<path d="${forma}" fill="url(#cu-pele-perna)" stroke="${C.tinta}" stroke-width="${OW}" stroke-linejoin="round"/>`;
      o += `<path d="M${f(x - 28 * d)} ${f(y - 2)} q${f(-12 * d)} -16 ${f(-28 * d)} -16 M${f(x - 70 * d)} ${f(y - 4)} q${f(-8 * d)} -14 ${f(-24 * d)} -16" stroke="${C.peleSombra}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
      o += dd.map(([px, py]) => `<circle cx="${f(px)}" cy="${f(py + 4)}" r="13" fill="${C.peleClara}" stroke="${C.tinta}" stroke-width="4"/>`).join('');
      return o;
    };
    const le = Math.max(0, pe) * 10, ld = Math.max(0, -pe) * 10;
    s += perna(424 + pe * 6, 404 + pe * 4, -1) + perna(576 + pe * 6, 596 + pe * 4, 1);
    s += pe1(410 + pe * 4, 1, le) + pe1(590 + pe * 4, -1, ld);
    s += verrugas([[400, 1000, 7], [606, 1012, 7], [392, 1092, 5], [612, 1104, 5], [426, 1060, 4]]);
    return s;
  }
  function bermuda(P) {
    const pe = P.peso || 0, x = 500 + pe * 6;
    const d = `M${f(x - 214)} 830 C${f(x - 226)} 880 ${f(x - 226)} 930 ${f(x - 214)} 968 C${f(x - 150)} 990 ${f(x - 70)} 988 ${f(x - 18)} 970 L${f(x)} 936 L${f(x + 18)} 970 C${f(x + 70)} 988 ${f(x + 150)} 990 ${f(x + 214)} 968 C${f(x + 226)} 930 ${f(x + 226)} 880 ${f(x + 214)} 830Z`;
    return `<path d="${d}" fill="url(#cu-short)" stroke="${C.tinta}" stroke-width="${OW}" stroke-linejoin="round"/><path d="M${f(x - 204)} 950 C${f(x - 150)} 966 ${f(x - 70)} 966 ${f(x - 24)} 954 M${f(x + 24)} 954 C${f(x + 70)} 966 ${f(x + 150)} 966 ${f(x + 204)} 950" stroke="${C.shortSombra}" stroke-width="4" fill="none"/><path d="M${f(x - 120)} 880 q20 30 6 60" stroke="${C.shortSombra}" stroke-width="3" fill="none"/>`;
  }

  /* ---------- defs ---------- */
  function defs() {
    return `<defs>
<linearGradient id="cu-pele-cabeca" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${C.peleClara}"/><stop offset=".55" stop-color="${C.pele}"/><stop offset="1" stop-color="${C.peleSombra}"/></linearGradient>
<radialGradient id="cu-pele-domo" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${C.peleClara}"/><stop offset="1" stop-color="${C.pele}"/></radialGradient>
<linearGradient id="cu-pele-perna" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.peleClara}"/><stop offset=".6" stop-color="${C.pele}"/><stop offset="1" stop-color="${C.peleSombra}"/></linearGradient>
<linearGradient id="cu-papo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.barriga}"/><stop offset="1" stop-color="${C.barrigaSombra}"/></linearGradient>
<radialGradient id="cu-iris" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#F4CF62"/><stop offset=".7" stop-color="${C.iris}"/><stop offset="1" stop-color="${C.irisEscura}"/></radialGradient>
<linearGradient id="cu-mol" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="${C.molClaro}"/><stop offset=".5" stop-color="${C.mol}"/><stop offset="1" stop-color="${C.molSombra}"/></linearGradient>
<linearGradient id="cu-mol-braco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.molClaro}"/><stop offset="1" stop-color="${C.mol}"/></linearGradient>
<linearGradient id="cu-short" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.shortLuz}"/><stop offset="1" stop-color="${C.short}"/></linearGradient>
<filter id="cu-grao" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="saturate" values="0" result="g"/><feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope=".32" intercept=".8"/><feFuncG type="linear" slope=".32" intercept=".8"/><feFuncB type="linear" slope=".32" intercept=".8"/></feComponentTransfer><feComposite in="g2" in2="SourceAlpha" operator="in" result="gm"/><feBlend in="SourceGraphic" in2="gm" mode="multiply"/></filter>
<filter id="cu-traco" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="turbulence" baseFrequency=".022" numOctaves="1" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter>
<radialGradient id="cu-chao"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
</defs>`;
  }

  /* ---------- quadro ---------- */
  function desenha(P) {
    P = P || neutro();
    const c = P.corpo || {};
    const pulo = c.y || 0, inc = c.inclina || 0, cx = c.x || 0, esc = c.escala || 1;
    const cab = P.cabeca || {};
    const ombro = P.ombros || 0;
    const sh = 1 - Math.min(0.4, Math.max(0, -pulo) / 120);
    let s = defs();
    s += `<ellipse cx="${f(500 + cx)}" cy="1196" rx="${f(250 * sh)}" ry="${f(30 * sh)}" fill="url(#cu-chao)"/>`;
    const est = c.estica || 0;
    s += `<g transform="translate(${f(cx)} ${f(pulo)}) translate(500 1200) scale(${f(esc * (1 - est * 0.6))} ${f(esc * (1 + est))}) rotate(${f(inc * 0.4)}) translate(-500 -1200)"><g filter="url(#cu-grao)"><g filter="url(#cu-traco)">`;
    s += pernas(P) + bermuda(P);
    /* tronco inclina um pouco mais que as pernas */
    s += `<g transform="rotate(${f(inc * 0.6)} 500 900)">`;
    const bE = P.bracoE || {}, bD = P.bracoD || {};
    const atras = b => b.atras;
    const yOmb = 618 - ombro * 16 + (P.resp || 0) * 3;
    if (atras(bE)) s += braco(bE, 'e', 300, yOmb);
    if (atras(bD)) s += braco(bD, 'd', 700, yOmb);
    s += tronco(P) + cordoes(P);
    s += `<g transform="translate(${f(cab.dx || 0)} ${f((cab.dy || 0) - (P.resp || 0) * 2)}) rotate(${f(cab.rot || 0)} 500 560)">${cabeca(P)}</g>`;
    if (!atras(bE)) s += braco(bE, 'e', 300, yOmb);
    if (!atras(bD)) s += braco(bD, 'd', 700, yOmb);
    s += '</g></g></g></g>';
    return s;
  }

  function neutro() {
    return {
      t: 0, vira: 0, resp: 0, peso: 0, ombros: 0,
      corpo: { x: 0, y: 0, inclina: 0, escala: 1 },
      cabeca: { rot: 0, dx: 0, dy: 0 },
      olhos: { pal: 0.18, palBaixo: 0.08, x: 0, y: 0, arregala: 0, feliz: 0 },
      sobr: { e: { y: 0, rot: 0 }, d: { y: 0, rot: 0 } },
      boca: { abre: 0, larg: 1, redondo: 0, sorriso: 0.3, assim: 0, fv: 0, lingua: 0 },
      bracoE: { ombro: 6, cotovelo: -26, pulso: 8, mao: 'relax' },
      bracoD: { ombro: 6, cotovelo: -26, pulso: 8, mao: 'relax' }
    };
  }

  const AVATAR = { desenha, neutro, caixa: { w: 1000, h: 1260, chao: 1200, cx: 500 }, cores: C };
  if (typeof window !== 'undefined') window.AVATAR = AVATAR;
  if (typeof module !== 'undefined') module.exports = AVATAR;
})();
