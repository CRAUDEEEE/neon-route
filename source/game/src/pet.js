// PET NEON: petshop da ilha. Monta teu melhor amigo (cachorro ou gato) pintando quadradinho por quadradinho.
// O pet segue o jogador de coleira, nada quando cai na agua, ganha carinho (E) e pode ser postado no InstaCraude.
import * as THREE from 'three';
const AW=24,AH=16,SC=1.5;
const RG={face:[0,0,8,8],head:[8,0,8,8],ear:[16,0,8,4],tail:[16,4,8,4],body:[0,8,16,8],leg:[16,8,8,8]};
const RGN={face:'ROSTO',head:'CABEÇA',ear:'ORELHA',tail:'RABO',body:'CORPO',leg:'PATA'};
const PAL=['#ffffff','#eeeeee','#c9c9c9','#858b96','#5a5f68','#2a2c33','#111111','#f5e1c0','#d9a066','#b0703a','#7a4a26','#ff9a3c','#ff9db0','#f4a7b9','#ff3ec8','#3ea0ff','#3cf0ff','#7dff5c','#ffd23f','#b56cff'];
const SK='rotaNeon.pet';
function px(g,x,y,c){g.fillStyle=c;g.fillRect(x,y,1,1)}
function rect(g,[x,y,w,h],c){g.fillStyle=c;g.fillRect(x,y,w,h)}
// modelos prontos
const TPL={
 blue:{n:'Blue',k:'cat',d:'Cinza e branco, olho azul 💙',p:g=>{const G='#858b96',W='#eeeeee',E='#3ea0ff',P='#0d1a2e';
  for(const r in RG)rect(g,RG[r],G);
  rect(g,[3,1,2,7],W);rect(g,[2,5,4,3],W);px(g,1,7,W);px(g,6,7,W);
  rect(g,[1,2,2,2],E);rect(g,[5,2,2,2],E);px(g,2,3,P);px(g,5,3,P);px(g,1,2,'#bfe3ff');px(g,5,2,'#bfe3ff');
  px(g,3,5,'#ff9db0');px(g,4,5,'#ff9db0');px(g,3,6,'#c9c9c9');px(g,4,6,'#c9c9c9');
  rect(g,[8,7,8,1],W);rect(g,[18,1,4,2],'#f4a7b9');
  rect(g,[0,13,16,3],W);rect(g,[0,8,16,1],'#767c87');for(const[x,y]of[[3,9],[7,9],[11,9],[5,10],[9,10],[13,10]])px(g,x,y,'#6e737d');
  rect(g,[16,13,8,3],W);rect(g,[22,4,2,4],W)}},
 lara:{n:'Laranjinha',k:'cat',d:'Gato laranja listrado',p:g=>{const O='#ff9a3c',S='#d9701e',W='#f5e1c0';for(const r in RG)rect(g,RG[r],O);
  for(let x=0;x<16;x+=3)rect(g,[x,8,1,5],S);for(let x=8;x<16;x+=2)px(g,x,0,S);rect(g,[2,5,4,3],W);rect(g,[1,2,2,2],'#7dff5c');rect(g,[5,2,2,2],'#7dff5c');px(g,2,3,'#111');px(g,5,3,'#111');px(g,3,5,'#ff9db0');px(g,4,5,'#ff9db0');rect(g,[0,14,16,2],W);rect(g,[16,14,8,2],W);for(let x=16;x<24;x+=2)px(g,x,5,S);rect(g,[18,1,4,2],'#f4a7b9')}},
 cara:{n:'Caramelo',k:'dog',d:'Vira-lata caramelo',p:g=>{const C='#d9a066',D='#b0703a',W='#f5e1c0';for(const r in RG)rect(g,RG[r],C);
  rect(g,[2,4,4,4],W);rect(g,[1,2,2,2],'#2a1a10');rect(g,[5,2,2,2],'#2a1a10');px(g,1,2,'#fff');px(g,5,2,'#fff');rect(g,[3,4,2,1],'#111');rect(g,RG.ear,D);rect(g,[0,14,16,2],W);rect(g,[16,14,8,2],W);rect(g,[0,8,16,1],D)}},
 preto:{n:'Pretinho',k:'dog',d:'Cachorro preto de peito branco',p:g=>{const B='#1d1e24',W='#eeeeee';for(const r in RG)rect(g,RG[r],B);
  rect(g,[2,5,4,3],'#3a3b44');rect(g,[1,2,2,2],'#d9a066');rect(g,[5,2,2,2],'#d9a066');px(g,2,3,'#111');px(g,5,3,'#111');rect(g,[3,5,2,1],'#000');rect(g,[5,12,6,4],W);rect(g,[16,14,8,2],W)}},
 branco:{n:'Em branco',k:'cat',d:'Pinta do zero',p:g=>{for(const r in RG)rect(g,RG[r],'#ffffff');rect(g,[1,2,2,2],'#111');rect(g,[5,2,2,2],'#111')}}};
// formato 3D: [parte, w,h,d, x,y,z, pivo(topo?), face especial]
const SHAPE={
 cat:{s:1,parts:[['body',.2,.18,.4,0,.32,0],['head',.19,.18,.17,0,.45,.25],['ear',.06,.07,.03,-.055,.575,.26,0,'earL'],['ear',.06,.07,.03,.055,.575,.26,0,'earR'],
  ['leg',.055,.23,.055,-.06,.24,.14,1,'l0'],['leg',.055,.23,.055,.06,.24,.14,1,'l1'],['leg',.055,.23,.055,-.06,.24,-.14,1,'l2'],['leg',.055,.23,.055,.06,.24,-.14,1,'l3'],['tail',.04,.04,.3,0,.37,-.2,2,'tail']],collar:[.2,.05,.05,0,.4,.18]},
 dog:{s:1,parts:[['body',.26,.24,.52,0,.42,0],['head',.23,.22,.22,0,.6,.33],['snout',.12,.09,.11,0,.55,.49],['ear',.05,.13,.09,-.14,.6,.31,0,'earL'],['ear',.05,.13,.09,.14,.6,.31,0,'earR'],
  ['leg',.07,.31,.07,-.08,.32,.18,1,'l0'],['leg',.07,.31,.07,.08,.32,.18,1,'l1'],['leg',.07,.31,.07,-.08,.32,-.18,1,'l2'],['leg',.07,.31,.07,.08,.32,-.18,1,'l3'],['tail',.05,.05,.24,0,.5,-.26,2,'tail']],collar:[.25,.06,.06,0,.5,.23]}};
function boxUV(geo,faceRg){// faces: px,nx,py,ny,pz,nz (4 vertices cada)
 const uv=geo.attributes.uv;for(let f=0;f<6;f++){const[x,y,w,h]=faceRg[f];const u0=x/AW,u1=(x+w)/AW,vT=1-y/AH,vB=1-(y+h)/AH;
  for(let k=0;k<4;k++){const i=f*4+k,a=uv.getX(i),b=uv.getY(i);uv.setXY(i,u0+(u1-u0)*a,vB+(vT-vB)*b)}}uv.needsUpdate=true;return geo}
export function makePets(o){// o: {scene,root,getP,onLand,sfx,post,pt,shot}
 let D;try{D=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){D=null}if(!D||!D.pets)D={pets:[],act:-1};
 const save=()=>{try{localStorage.setItem(SK,JSON.stringify(D))}catch(e){}};
 // textura (atlas 24x16 que o jogador pinta)
 const cv=document.createElement('canvas');cv.width=AW;cv.height=AH;const cg=cv.getContext('2d');
 const tex=new THREE.CanvasTexture(cv);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.colorSpace=THREE.SRGBColorSpace;
 const mat=new THREE.MeshStandardMaterial({map:tex,roughness:.85});
 const collarM=new THREE.MeshStandardMaterial({color:0xff2b4a,roughness:.5,emissive:0x330008});
 let rig=null,kind=null;
 function build(k){if(rig){o.scene.remove(rig.g);rig.g.traverse(m=>{if(m.geometry)m.geometry.dispose()})}kind=k;const S=SHAPE[k],g=new THREE.Group(),P={};
  for(const[r,w,h,d,x,y,z,piv,name]of S.parts){let rg=RG[r==='snout'?'head':r];const f=[rg,rg,rg,rg,rg,rg];if(r==='head')f[4]=RG.face;if(r==='snout')f[4]=[2,4,4,4];
   const geo=boxUV(new THREE.BoxGeometry(w,h,d),f);if(piv===1)geo.translate(0,-h/2,0);if(piv===2)geo.translate(0,0,-d/2);
   const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);P[name||r]=m}
  const[cw,ch,cd,cx,cy,cz]=S.collar;const col=new THREE.Mesh(new THREE.BoxGeometry(cw,ch,cd),collarM);col.position.set(cx,cy,cz);g.add(col);P.collar=col;
  P.tail.rotation.x=-.9;g.scale.setScalar(SC);o.scene.add(g);rig={g,P,S,x:0,z:0,y:0,yaw:0,ph:0,sit:0,swim:0,vx:0,vz:0};return rig}
 // coleira (corda que balanca)
 const LN=10,lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(LN*3),3));const leash=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xff2b4a}));leash.frustumCulled=false;leash.visible=false;o.scene.add(leash);
 // ondinhas na agua e coracoes do carinho
 const ripple=new THREE.Mesh(new THREE.RingGeometry(.25,.34,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xbfe9ff,transparent:true,opacity:.5,depthWrite:false}));ripple.visible=false;o.scene.add(ripple);
 const hc=document.createElement('canvas');hc.width=hc.height=64;{const h=hc.getContext('2d');h.font='52px system-ui,"Segoe UI Emoji",sans-serif';h.textAlign='center';h.textBaseline='middle';h.fillText('💙',32,34)}
 const heartM=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(hc),transparent:true,depthWrite:false});const hearts=[];
 function paint(p){cg.clearRect(0,0,AW,AH);if(p&&p.img){const im=new Image();im.onload=()=>{cg.clearRect(0,0,AW,AH);cg.drawImage(im,0,0);tex.needsUpdate=true};im.src=p.img}else{(TPL.blue.p)(cg)}tex.needsUpdate=true}
 function act(){return D.pets[D.act]||null}
 function load(){const p=act();if(!p){if(rig){o.scene.remove(rig.g);rig=null}leash.visible=false;return}build(p.k);paint(p);const P=o.getP();rig.x=P.x-1;rig.z=P.z-1;rig.y=P.y}
 load();
 // ---------- seguir o jogador ----------
 let walk=true,pat=0;
 function update(dt,t){if(!rig)return;const P=o.getP(),R=rig;
  if(P.car){R.g.visible=false;leash.visible=false;ripple.visible=false;R.hide=1;return}
  if(R.hide){R.hide=0;R.x=P.x-Math.sin(P.yaw)*1.2+.5;R.z=P.z-Math.cos(P.yaw)*1.2;R.y=P.y}R.g.visible=true;
  // alvo: atras e ao lado do jogador; perto da beira da ilha ele pula na agua e nada do teu lado
  let tx=P.x-Math.sin(P.yaw)*1.25+Math.cos(P.yaw)*.55,tz=P.z-Math.cos(P.yaw)*1.25-Math.sin(P.yaw)*.55;
  const sea=o.seaDir&&o.seaDir(P.x,P.z);if(sea){tx=P.x+sea[0]*5;tz=P.z+sea[1]*5}
  if(ed.open){const a=t*.6;tx=P.x+Math.sin(P.yaw)*1.6-Math.cos(P.yaw)*1.3;tz=P.z+Math.cos(P.yaw)*1.6+Math.sin(P.yaw)*1.3;R.yaw=a}
  const dx=tx-R.x,dz=tz-R.z,d=Math.hypot(dx,dz);if(d>30){R.x=tx;R.z=tz}
  const sp=d>.35?Math.min(9,d*3):0;const vx=d>.01?dx/d*sp:0,vz=d>.01?dz/d*sp:0;R.vx+=(vx-R.vx)*Math.min(1,dt*6);R.vz+=(vz-R.vz)*Math.min(1,dt*6);R.x+=R.vx*dt;R.z+=R.vz*dt;
  const v=Math.hypot(R.vx,R.vz);if(v>.3&&!ed.open){const ty=Math.atan2(R.vx,R.vz);let dy=ty-R.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));R.yaw+=dy*Math.min(1,dt*8)}
  else if(!ed.open){const ty=Math.atan2(P.x-R.x,P.z-R.z);let dy=ty-R.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));R.yaw+=dy*Math.min(1,dt*3)}
  const wet=!o.onLand(R.x,R.z);R.swim+=((wet?1:0)-R.swim)*Math.min(1,dt*4);
  const gy=wet?.06-R.S.parts[0][5]*.75*SC:P.y;R.y+=(gy-R.y)*Math.min(1,dt*6);
  R.ph+=dt*(wet?11:4+v*3.2);const sw=wet?.9:Math.min(.7,v*.22);
  const L=R.P;L.l0.rotation.x=Math.sin(R.ph)*sw;L.l3.rotation.x=Math.sin(R.ph)*sw;L.l1.rotation.x=-Math.sin(R.ph)*sw;L.l2.rotation.x=-Math.sin(R.ph)*sw;
  R.sit+=((v<.3&&!wet&&!ed.open?1:0)-R.sit)*Math.min(1,dt*3);
  L.tail.rotation.y=Math.sin(t*(pat>0?14:v<.3?5:3))*(pat>0?.8:.35);L.tail.rotation.x=-.9+R.sit*.5;
  L.head.rotation.x=-R.sit*.15+(wet?-.35:0)+Math.sin(t*1.3)*.04;if(L.snout)L.snout.rotation.x=0;
  R.g.position.set(R.x,R.y+Math.abs(Math.sin(R.ph))*(wet?.01:Math.min(.03,v*.008)),R.z);R.g.rotation.set(-R.sit*.28,R.yaw,0,'YXZ');
  // corda: da mao do jogador ate a coleira, com barriga
  const hx=P.x+Math.cos(P.yaw)*.32+Math.sin(P.yaw)*.15,hy=P.y+.95,hz=P.z-Math.sin(P.yaw)*.32+Math.cos(P.yaw)*.15;const c=R.P.collar,cw=new THREE.Vector3();c.getWorldPosition(cw);
  const pa=lg.attributes.position,len=Math.hypot(hx-cw.x,hz-cw.z),sag=Math.max(0,.9-len*.35);
  for(let i=0;i<LN;i++){const k=i/(LN-1);pa.setXYZ(i,hx+(cw.x-hx)*k,hy+(cw.y-hy)*k-Math.sin(k*Math.PI)*sag,hz+(cw.z-hz)*k)}pa.needsUpdate=true;leash.visible=walk&&!ed.open;
  ripple.visible=R.swim>.5;if(ripple.visible){ripple.position.set(R.x,.08,R.z);const s=1+((t*1.5)%1)*.8;ripple.scale.set(s,1,s);ripple.material.opacity=.55*(1-((t*1.5)%1))}
  if(pat>0)pat-=dt;for(let i=hearts.length-1;i>=0;i--){const h=hearts[i];h.t+=dt;h.s.position.y+=dt*.6;h.s.material.opacity=Math.max(0,1-h.t/1.4);if(h.t>1.4){o.scene.remove(h.s);h.s.material.dispose();hearts.splice(i,1)}}}
 function near(r){if(!rig||!rig.g.visible)return false;const P=o.getP();return Math.hypot(P.x-rig.x,P.z-rig.z)<r}
 function patNow(){if(!rig)return;pat=2;o.sfx('coin');for(let i=0;i<4;i++){const s=new THREE.Sprite(heartM.clone());s.scale.setScalar(.22);s.position.set(rig.x+(Math.random()-.5)*.4,rig.y+.6+i*.12,rig.z+(Math.random()-.5)*.4);o.scene.add(s);hearts.push({s,t:-i*.15})}}
 // ---------- editor de quadradinhos ----------
 const ed={open:false,el:null,col:'#858b96',tool:'pen',mir:true,undo:[],k:'cat',name:'Blue',idx:-1};
 const T=(a,b)=>o.pt()?a:b;
 function snapUndo(){ed.undo.push(cg.getImageData(0,0,AW,AH));if(ed.undo.length>40)ed.undo.shift()}
 function openEd(){if(ed.open)return;ed.open=true;const p=act();ed.idx=D.act;ed.k=p?p.k:'cat';ed.name=p?p.n:'Blue';if(!p){build('cat');paint(null);const P=o.getP();rig.x=P.x;rig.z=P.z;rig.y=P.y}
  const el=document.createElement('div');el.id='petEd';el.innerHTML=`<style>
#petEd{position:fixed;left:14px;top:14px;bottom:14px;width:min(560px,calc(100vw - 28px));z-index:30;background:rgba(12,6,30,.93);border:2px solid #3cf0ff;border-radius:18px;color:#fff;font:600 14px system-ui,sans-serif;padding:14px 16px;overflow:auto;box-shadow:0 0 24px rgba(60,240,255,.35)}
#petEd h2{margin:0 0 4px;font:900 24px system-ui;color:#3cf0ff}#petEd .sub{opacity:.7;margin:0 0 10px;font-size:13px}
#petEd .row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}#petEd button{font:800 13px system-ui;border:0;border-radius:10px;padding:7px 10px;background:rgba(255,255,255,.12);color:#fff;cursor:pointer}
#petEd button.on{background:#3cf0ff;color:#111}#petEd button.go{background:#7dff5c;color:#111}#petEd button.pk{background:#ff3ec8}
#petEd .tp{display:flex;gap:6px;flex-wrap:wrap}#petEd .tp button{display:flex;flex-direction:column;align-items:flex-start;max-width:120px}#petEd .tp small{opacity:.7;font-weight:600;font-size:11px;text-align:left}
#petEd canvas.pc{position:static!important;inset:auto!important;height:auto!important;z-index:auto!important;display:block;width:100%!important;image-rendering:pixelated;border-radius:8px;cursor:crosshair;touch-action:none;background:#000}
#petEd .pal{display:grid;grid-template-columns:repeat(11,1fr);gap:4px}#petEd .pal i{display:block;height:24px;border-radius:6px;border:2px solid rgba(255,255,255,.2);cursor:pointer}#petEd .pal i.on{border-color:#fff;box-shadow:0 0 8px #fff}
#petEd input[type=text]{flex:1;font:700 15px system-ui;padding:8px 10px;border-radius:10px;border:2px solid #3cf0ff;background:#0b0418;color:#fff}#petEd input[type=color]{width:100%;height:24px;border:0;padding:0;background:none}
#petEd .pets button.sel{outline:2px solid #ffd23f}</style>
<h2>🐾 Pet Neon</h2><p class="sub">${T('Pinta teu melhor amigo quadradinho por quadradinho. Ele aparece do teu lado enquanto tu pinta.','Paint your best friend square by square. It shows up next to you while you paint.')}</p>
<div class="row pets"></div>
<div class="row"><button data-k="cat">🐱 ${T('Gato','Cat')}</button><button data-k="dog">🐶 ${T('Cachorro','Dog')}</button></div>
<div class="tp"></div>
<canvas class="pc" width="480" height="320"></canvas>
<div class="row"><button data-t="pen">✏️ ${T('Pintar','Paint')}</button><button data-t="fill">🪣 ${T('Balde','Fill')}</button><button data-t="pick">💧 ${T('Conta-gotas','Picker')}</button><button class="mir">↔️ ${T('Espelho','Mirror')}</button><button class="und">↶ ${T('Desfazer','Undo')}</button></div>
<div class="pal">${PAL.map(c=>`<i style="background:${c}" data-c="${c}"></i>`).join('')}<input type="color" value="#858b96"></div>
<div class="row"><input type="text" maxlength="16" placeholder="${T('Nome do pet','Pet name')}"></div>
<div class="row"><button class="go sv">💾 ${T('Salvar e levar pra passear','Save and walk')}</button><button class="pk ph">📸 ${T('Postar foto no InstaCraude','Post photo')}</button><button class="cl">✕ ${T('Fechar','Close')}</button></div>`;
  o.root.appendChild(el);ed.el=el;const pc=el.querySelector('.pc'),g=pc.getContext('2d'),nm=el.querySelector('input[type=text]');nm.value=ed.name;
  const redraw=()=>{g.imageSmoothingEnabled=false;g.clearRect(0,0,480,320);g.drawImage(cv,0,0,480,320);g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;for(let x=0;x<=AW;x++){g.beginPath();g.moveTo(x*20+.5,0);g.lineTo(x*20+.5,320);g.stroke()}for(let y=0;y<=AH;y++){g.beginPath();g.moveTo(0,y*20+.5);g.lineTo(480,y*20+.5);g.stroke()}
   g.lineWidth=2;g.font='800 11px system-ui';for(const r in RG){const[x,y,w,h]=RG[r];g.strokeStyle='#3cf0ff';g.strokeRect(x*20+1,y*20+1,w*20-2,h*20-2);g.fillStyle='rgba(0,0,0,.55)';const lb=RGN[r];g.fillRect(x*20+3,y*20+3,g.measureText(lb).width+6,14);g.fillStyle='#fff';g.fillText(lb,x*20+6,y*20+14)}};
  const sync=()=>{tex.needsUpdate=true;redraw()};
  const tpl=()=>{el.querySelector('.tp').innerHTML=Object.entries(TPL).filter(([id,t])=>t.k===ed.k||id==='branco').map(([id,t])=>`<button data-tp="${id}">${id==='blue'?'💙 ':''}${t.n}<small>${t.d}</small></button>`).join('');
   el.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{snapUndo();cg.clearRect(0,0,AW,AH);TPL[b.dataset.tp].p(cg);if(b.dataset.tp!=='branco'&&(!nm.value||Object.values(TPL).some(t=>t.n===nm.value)))nm.value=TPL[b.dataset.tp].n;o.sfx('tap');sync()})};
  const kinds=()=>{el.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===ed.k))};
  el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ed.k=b.dataset.k;build(ed.k);const P=o.getP();rig.x=P.x;rig.z=P.z;rig.y=P.y;kinds();tpl();o.sfx('tap')});
  const tools=()=>{el.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===ed.tool));el.querySelector('.mir').classList.toggle('on',ed.mir)};
  el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ed.tool=b.dataset.t;tools()});el.querySelector('.mir').onclick=()=>{ed.mir=!ed.mir;tools()};
  el.querySelector('.und').onclick=()=>{const u=ed.undo.pop();if(u){cg.putImageData(u,0,0);sync()}};
  const pals=()=>el.querySelectorAll('.pal i').forEach(i=>i.classList.toggle('on',i.dataset.c===ed.col));
  el.querySelectorAll('.pal i').forEach(i=>i.onclick=()=>{ed.col=i.dataset.c;el.querySelector('input[type=color]').value=ed.col;pals()});el.querySelector('input[type=color]').oninput=e=>{ed.col=e.target.value;pals()};
  const region=(x,y)=>{for(const r in RG){const[a,b,w,h]=RG[r];if(x>=a&&x<a+w&&y>=b&&y<b+h)return RG[r]}return null};
  const hex=(x,y)=>{const d=cg.getImageData(x,y,1,1).data;return'#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('')};
  const fill=(x,y,c)=>{const rg=region(x,y);if(!rg)return;const from=hex(x,y);if(from===c.toLowerCase())return;const st=[[x,y]],seen=new Set();cg.fillStyle=c;while(st.length){const[a,b]=st.pop(),k=a+','+b;if(seen.has(k))continue;seen.add(k);if(a<rg[0]||b<rg[1]||a>=rg[0]+rg[2]||b>=rg[1]+rg[3])continue;if(hex(a,b)!==from)continue;cg.fillRect(a,b,1,1);st.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}};
  const at=e=>{const r=pc.getBoundingClientRect();return[Math.floor((e.clientX-r.left)/r.width*AW),Math.floor((e.clientY-r.top)/r.height*AH)]};
  let down=false;const doAt=(x,y)=>{const rg=region(x,y);if(!rg)return;if(ed.tool==='pick'){ed.col=hex(x,y);el.querySelector('input[type=color]').value=ed.col;ed.tool='pen';tools();pals();return}
   if(ed.tool==='fill'){fill(x,y,ed.col);if(ed.mir){const mx=rg[0]+rg[2]-1-(x-rg[0]);fill(mx,y,ed.col)}sync();return}
   cg.fillStyle=ed.col;cg.fillRect(x,y,1,1);if(ed.mir){const mx=rg[0]+rg[2]-1-(x-rg[0]);cg.fillRect(mx,y,1,1)}sync()};
  pc.onpointerdown=e=>{down=true;snapUndo();pc.setPointerCapture&&pc.setPointerCapture(e.pointerId);doAt(...at(e))};pc.onpointermove=e=>{if(down&&ed.tool==='pen')doAt(...at(e))};pc.onpointerup=pc.onpointercancel=()=>{down=false};
  const pets=()=>{const w=el.querySelector('.pets');w.innerHTML=D.pets.map((p,i)=>`<button data-i="${i}" class="${i===ed.idx?'sel':''}">${p.k==='dog'?'🐶':'🐱'} ${p.n}</button>`).join('')+(D.pets.length<4?`<button data-i="new">＋ ${T('Novo pet','New pet')}</button>`:'');
   w.querySelectorAll('button').forEach(b=>b.onclick=()=>{o.sfx('tap');if(b.dataset.i==='new'){ed.idx=-1;ed.k='cat';build('cat');cg.clearRect(0,0,AW,AH);TPL.blue.p(cg);nm.value='Blue';const P=o.getP();rig.x=P.x;rig.z=P.z;rig.y=P.y}else{ed.idx=+b.dataset.i;const p=D.pets[ed.idx];ed.k=p.k;build(p.k);paint(p);nm.value=p.n;D.act=ed.idx;save();const P=o.getP();rig.x=P.x;rig.z=P.z;rig.y=P.y}kinds();tpl();pets();setTimeout(sync,60)})};
  el.querySelector('.sv').onclick=()=>{const p={k:ed.k,n:(nm.value||'').trim()||T('Meu pet','My pet'),img:cv.toDataURL('image/png')};if(ed.idx>=0)D.pets[ed.idx]=p;else{D.pets.push(p);ed.idx=D.pets.length-1}D.act=ed.idx;save();o.sfx('coin');o.toast&&o.toast('🐾',p.n+T(' tá pronto pra passear! E perto dele = carinho 💙',' is ready for a walk! E near it = pet it 💙'));close()};
  el.querySelector('.ph').onclick=()=>{const n=(nm.value||'').trim()||T('meu pet','my pet');o.sfx('tap');o.shot&&o.shot(img=>{o.post({kind:'photo',u:'você',img,t:T('Meu pet '+n+' 🐾💙','My pet '+n+' 🐾💙')});o.toast&&o.toast('📸',T('Foto do '+n+' postada no InstaCraude!','Photo of '+n+' posted!'))})};
  el.querySelector('.cl').onclick=()=>{o.sfx('tap');close()};
  kinds();tpl();tools();pals();pets();sync()}
 function close(){if(!ed.open)return;ed.open=false;if(ed.el){ed.el.remove();ed.el=null}load()}
 return{update,near,pat:patNow,openEd,close,isOpen:()=>ed.open,has:()=>!!rig,rig:()=>rig,D}}
