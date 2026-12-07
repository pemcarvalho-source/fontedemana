/* Mesa do combo (pedido do Paulo em 7/12/2026): exemplo pronto do combo Krenko + Goblin Chieftain + Skirk Prospector (TikTok de 8/12).
   Gera pauta/<data>/tiktok/combo-1.mp4, combo-2.mp4 e combo-3.mp4 (8 s cada, 1080x1920, 30 fps), uma jogada por clipe, com a mesa
   vista de cima entre y 660 e 1560 (acima fica a caixa do título da cena clipe). Para outro combo, copie para /tmp/fdm/, troque as
   cartas (IM), as etiquetas e a função frame() de cada passo, e rode: node /tmp/fdm/mesa-combo.cjs . AAAA-MM-DD
   Regras de uso em tools/pauta/LEIA.md (Combo no vídeo: a mesa jogando). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = require('path').resolve(process.argv[2] || '.'), DATA = process.argv[3], D = ROOT + '/pauta/' + DATA + '/tiktok';
if (!/^\d{4}-\d{2}-\d{2}$/.test(DATA || '')) { console.error('Uso: node <cópia em /tmp/fdm> <raiz> <AAAA-MM-DD> [A|B|C]'); process.exit(2); }
const u = f => 'file://' + f;
const FONTS = ROOT + '/tools/kit/fonts';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:CD;font-weight:900;src:url(${u(FONTS + '/cinzel-decorative-latin-900-normal.woff2')})}
@font-face{font-family:CZ;font-weight:700;src:url(${u(FONTS + '/cinzel-latin-700-normal.woff2')})}
@font-face{font-family:CP;font-weight:600;src:url(${u(FONTS + '/crimson-pro-latin-600-normal.woff2')})}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:#0f0c0b}
#bg{position:absolute;inset:0 0 auto 0;height:760px;background:url(${u(D + '/arte.jpg')}) center/cover;filter:blur(6px) brightness(.55);transform:scale(1.08)}
#mesa{position:absolute;left:0;right:0;top:660px;bottom:0;background:radial-gradient(ellipse at 50% 35%,#4a2620 0%,#2a1714 55%,#140d0c 100%);border-top:4px solid #c9a24a;box-shadow:0 -20px 50px rgba(0,0,0,.6)}
.card{position:absolute;width:290px;height:404px;border-radius:15px;box-shadow:0 16px 30px rgba(0,0,0,.65);transform-origin:50% 50%}
.lbl{position:absolute;width:290px;text-align:center;font-family:CZ;font-weight:700;font-size:27px;color:#e8c766;letter-spacing:1px;text-shadow:0 2px 6px #000}
.tk{position:absolute;border-radius:10px;background:linear-gradient(160deg,#c2412b,#6e1a12);border:3px solid #f0d9a8;box-shadow:0 6px 12px rgba(0,0,0,.6);color:#fff;font-family:CZ;font-weight:700;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:6px 4px}
.tk .h{font-size:13px;background:#f0c040;color:#3a1408;border-radius:6px;padding:1px 6px;letter-spacing:.5px}
.tk .n{font-size:17px}
.tk .p{font-size:24px;align-self:flex-end;margin-right:6px}
.pop{position:absolute;left:0;right:0;text-align:center;font-family:CD;font-weight:900;color:#ffd86b;text-shadow:0 4px 14px #000,0 0 30px rgba(255,170,40,.6)}
.pill{position:absolute;left:50%;transform:translateX(-50%);background:rgba(15,15,19,.85);border:2px solid #c9a24a;border-radius:40px;padding:12px 36px;font-family:CP;font-weight:600;font-size:40px;color:#f3eee2;white-space:nowrap}
#cz{position:absolute;width:290px;height:404px;border:4px dashed #c9a24a;border-radius:18px;background:rgba(0,0,0,.35)}
#czl{position:absolute;width:290px;text-align:center;font-family:CZ;font-weight:700;font-size:26px;color:#e8c766}
#bar{position:absolute;left:0;right:0;top:1112px;display:flex;justify-content:center;align-items:center;gap:14px;font-family:CZ;font-weight:700;font-size:30px;color:#f3eee2}
.pip{width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffb39a,#d63b22 55%,#7a160c);border:2px solid #ffe2c0;box-shadow:0 0 14px rgba(255,90,40,.8)}
.badge{position:absolute;background:#f0c040;color:#3a1408;font-family:CZ;font-weight:700;font-size:28px;border-radius:10px;padding:4px 14px;box-shadow:0 4px 10px #000}
</style></head><body><div id="bg"></div><div id="mesa"></div><div id="root"></div>
<script>
const SX=[65,395,725], SY=700, CW=290, CH=404;
const IM={k:'${u(D + '/carta-3.jpg')}',c:'${u(D + '/carta-1.jpg')}',s:'${u(D + '/carta-4.jpg')}'};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ease=x=>{x=cl(x);return 1-Math.pow(1-x,3)}, P=(t,s,d)=>ease((t-s)/d);
function grid(n,sz){ // posição do token n
  const [w,h,cols,gap,y0]=sz; const x0=(1080-(cols*w+(cols-1)*gap))/2;
  return [x0+(n%cols)*(w+gap), y0+Math.floor(n/cols)*(h+gap)];
}
const SZ_AB=[104,142,8,14,1172], SZ_C=[84,116,10,10,1170];
function tk(x,y,w,h,o,sc,extra){return '<div class="tk" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;opacity:'+o+';transform:scale('+sc+')'+(extra||'')+'"><span class="h">ÍMPETO</span><span class="n">Goblin</span><span class="p">2/2</span></div>';}
function card(id,x,y,rot,sc,o,f){return '<img class="card" src="'+IM[id]+'" style="left:'+x+'px;top:'+y+'px;opacity:'+o+';transform:rotate('+rot+'deg) scale('+sc+');'+(f||'')+'">';}
function frame(scene,t){
  let h='';
  if(scene==='A'){
    ['k','c','s'].forEach((id,i)=>{const p=P(t,0.1+i*0.4,0.35);h+=card(id,SX[i],SY-60*(1-p),0,1.25-0.25*p,p);
      h+='<div class="lbl" style="left:'+SX[i]+'px;top:1112px;opacity:'+p+'">'+['Comandante','Dá ímpeto','Goblin vira mana'][i]+'</div>';});
    for(let n=0;n<6;n++){const p=P(t,1.4+n*0.25,0.25);const [x,y]=grid(n,SZ_AB);h+=tk(x,y-30*(1-p),SZ_AB[0],SZ_AB[1],p,1.3-0.3*p);}
    const q=P(t,3.1,0.3); h+='<div class="pill" style="top:1340px;opacity:'+q+'">9 goblins na mesa</div>';
  }
  if(scene==='B'){
    const tp=P(t,0.3,0.4); h+=card('k',SX[0],SY,90*tp,1-0.26*tp,1); h+=card('c',SX[1],SY,0,1,1); h+=card('s',SX[2],SY,0,1,1);
    h+='<div class="lbl" style="left:'+SX[0]+'px;top:1112px">Vira</div><div class="lbl" style="left:'+SX[1]+'px;top:1112px">Dá ímpeto</div><div class="lbl" style="left:'+SX[2]+'px;top:1112px">Goblin vira mana</div>';
    for(let n=0;n<6;n++){const [x,y]=grid(n,SZ_AB);h+=tk(x,y,SZ_AB[0],SZ_AB[1],1,1);}
    for(let n=6;n<15;n++){const p=P(t,0.9+(n-6)*0.2,0.22);const [x,y]=grid(n,SZ_AB);h+=tk(x,y-40*(1-p),SZ_AB[0],SZ_AB[1],p,1.4-0.4*p,';box-shadow:0 0 '+(30*(1-p)+6)+'px rgba(255,200,60,.9)');}
    const pp=P(t,0.8,0.25), pf=1-P(t,2.6,0.3); h+='<div class="pop" style="top:'+(820-40*pp)+'px;font-size:130px;opacity:'+(pp*pf)+'">+9</div>';
    const q=P(t,3.0,0.3); h+='<div class="pill" style="top:1488px;opacity:'+q+'">15 goblins, todos com ímpeto</div>';
  }
  if(scene==='C'){
    const sac=[0,3,7,10,13]; // tokens sacrificados
    const ks=P(t,0.2,0.5), back=P(t,2.1,0.4), tap=P(t,2.7,0.3);
    h+='<div id="cz" style="left:'+SX[0]+'px;top:'+SY+'px;opacity:'+cl(ks*2)*(1-back)+'"></div>';
    h+='<div id="czl" style="left:'+SX[0]+'px;top:1112px;opacity:'+cl(ks*2)*(1-back)+'">Zona de comando</div>';
    if(t<0.75){h+=card('k',SX[0]+(SX[2]-SX[0])*ks,SY,90*(1-ks),0.74-0.44*ks,1-ks);} 
    else if(t<2.1){h+=card('k',SX[0],SY,0,0.62,0.55);} 
    else {h+=card('k',SX[0],SY,90*tap,(0.62+0.38*back)-0.26*tap,0.55+0.45*back,back>0?';box-shadow:0 0 '+(50*back)+'px rgba(255,200,60,.9)':'');}
    h+=card('c',SX[1],SY,0,1,1); h+=card('s',SX[2],SY,0,1,1,';box-shadow:0 0 '+(t>0.4&&t<2.1?40:0)+'px rgba(255,80,30,.9)');
    if(back>0&&tap<1) h+='<div class="badge" style="left:'+(SX[0]+70)+'px;top:'+(SY-30)+'px;opacity:'+back*(1-P(t,3.0,0.3))+'">ÍMPETO</div>';
    // barra de mana
    const nm=(t>=0.7?1:0)+sac.filter((s,i)=>t>=1.0+i*0.24).length, spent=t>=2.1;
    let pips=''; for(let i=0;i<6;i++) pips+='<div class="pip" style="opacity:'+(spent?0.15:(i<nm?1:0.15))+'"></div>';
    h+='<div id="bar" style="opacity:'+(t>0.5?1:0)*(1-P(t,3.0,0.3))+';left:'+(SX[1]-30)+'px;right:0;justify-content:flex-start">'+pips+'</div>';
    // tokens antigos
    for(let n=0;n<15;n++){const [x,y]=grid(n,SZ_C);const i=sac.indexOf(n);
      if(i<0){h+=tk(x,y,SZ_C[0],SZ_C[1],1,1);continue;}
      const p=P(t,0.8+i*0.24,0.22); if(p>=1) continue; const tx=SX[2]+CW/2-SZ_C[0]/2, ty=SY+CH/2;
      h+=tk(x+(tx-x)*p,y+(ty-y)*p,SZ_C[0],SZ_C[1],1-p*0.7,1-0.6*p);}
    // 13 novos: preenchem os buracos e depois seguem
    const slots=sac.concat([15,16,17,18,19,20,21,22]);
    slots.forEach((n,j)=>{const p=P(t,3.1+j*0.06,0.2);if(p<=0)return;const [x,y]=grid(n,SZ_C);h+=tk(x,y-30*(1-p),SZ_C[0],SZ_C[1],p,1.4-0.4*p,';box-shadow:0 0 '+(30*(1-p)+6)+'px rgba(255,200,60,.9)');});
    const pp=P(t,3.0,0.25); h+='<div class="pop" style="top:'+(840-40*pp)+'px;font-size:120px;opacity:'+pp*(1-P(t,4.6,0.3))+'">+13</div>';
    const q=P(t,4.0,0.3); h+='<div class="pill" style="top:1060px;opacity:'+q+'">E repete: sempre mais goblins</div>';
  }
  document.getElementById('root').innerHTML=h;
}
</script></body></html>`;
(async () => {
  fs.writeFileSync('/tmp/fdm/mesa-' + DATA + '.html', html);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await pg.goto('file:///tmp/fdm/mesa-' + DATA + '.html'); await pg.evaluate(() => document.fonts.ready);
  const only = process.argv[4];
  for (const [sc, n] of [['A', 1], ['B', 2], ['C', 3]]) {
    if (only && only !== sc) continue;
    const dir = '/tmp/fdm/mesa-' + DATA + '-' + sc; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const FR = 30, SEG = 8;
    for (let f = 0; f < FR * SEG; f++) {
      await pg.evaluate(([s, t]) => frame(s, t), [sc, f / FR]);
      await pg.evaluate(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => i.onload = r))));
      await pg.screenshot({ path: `${dir}/f${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 });
    }
    cp.execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', dir + '/f%04d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', `${D}/combo-${n}.mp4`]);
    console.log('ok', sc);
  }
  await b.close();
})();
