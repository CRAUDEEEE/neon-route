// TRAVESSIA DO MORU: SUPER ADVENTURE (3D) — reaproveita o Moru, os bondinhos, o asfalto e os predios do Super Morube Dance.
// Dois modos: '3d' (atravessa as avenidas pulando de faixa em faixa, camera por tras/cima)
//             '25d' (visao de lado, 1 faixa: pula carros e bondinhos por cima, agacha embaixo dos carros neon voadores)
// Interface igual ao jogo do gato: {scene,cam,S,update(dt),key(a,down,rep),hud(X,W,H,t),reset(mode),overText()}
import * as THREE from 'three';
import {makeRunner} from './mini.js';
const PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
// carros low poly neon (usados na Super Adventure e na Corrida 3D/4D)
export function carKit(){
 // carros refeitos (low poly neon): corpo, cabine de vidro, farol, lanterna e neon embaixo
 const CC=[0xff3ec8,0x3cf0ff,0xffd23f,0x7dff5c,0xff8a3c,0xb56cff,0xffffff],bodyM=CC.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.3,metalness:.5,emissive:c,emissiveIntensity:.12})),glowM=CC.map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.55,depthWrite:false}));
 const glassM=new THREE.MeshStandardMaterial({color:0x14143a,roughness:.1,metalness:.8}),headM=new THREE.MeshBasicMaterial({color:0xfff6c8}),tailM=new THREE.MeshBasicMaterial({color:0xff2040}),wheelM=new THREE.MeshStandardMaterial({color:0x111116,roughness:.7});
 const gBody=new THREE.BoxGeometry(3.3,.62,1.6),gCab=new THREE.BoxGeometry(1.8,.55,1.4),gLamp=new THREE.BoxGeometry(.08,.16,.34),gWheel=new THREE.CylinderGeometry(.34,.34,.25,14).rotateX(PI/2),gGlow=new THREE.PlaneGeometry(3.6,1.9).rotateX(-PI/2);
 function mkCar(ci,fly){const g=new THREE.Group(),c=ci%CC.length;const b=new THREE.Mesh(gBody,bodyM[c]);b.position.y=.62;g.add(b);const cb=new THREE.Mesh(gCab,glassM);cb.position.set(-.15,1.2,0);g.add(cb);
  for(const z of[-.5,.5]){const h=new THREE.Mesh(gLamp,headM);h.position.set(1.66,.7,z);g.add(h);const t=new THREE.Mesh(gLamp,tailM);t.position.set(-1.66,.7,z);g.add(t)}
  if(!fly)for(const x of[-1.05,1.05])for(const z of[-.78,.78]){const w=new THREE.Mesh(gWheel,wheelM);w.position.set(x,.34,z);g.add(w)}
  const gl=new THREE.Mesh(gGlow,glowM[c]);gl.position.y=fly?.12:.03;g.add(gl);g.userData.len=3.3;return g}
 return mkCar}
export function makeMoruAdv(o={}){
 const R=makeRunner({sfx:o.sfx}),K=R._k,scene=R.scene,cam=R.cam,sfx=n=>o.sfx&&o.sfx(n);
 R.skin(o.skin||'moru');
 // esconde o cenario da corrida (fica so luz, ceu, Moru)
 for(const m of[K.road,...K.sws,...K.builds,...K.arcs,K.dog])m.visible=false;
 // asfalto do Morube Dance esticado de lado (faixas correndo em X)
 const rT=K.roadT.clone();rT.needsUpdate=true;rT.center.set(.5,.5);rT.rotation=PI/2;rT.wrapS=rT.wrapT=THREE.RepeatWrapping;
 const roadM=new THREE.MeshStandardMaterial({map:rT,roughness:.35,metalness:.2,emissive:0xffffff,emissiveMap:rT,emissiveIntensity:.35});
 const walkM=new THREE.MeshStandardMaterial({color:0x3a3050,roughness:.8}),edgeM=new THREE.MeshBasicMaterial({color:0x3cf0ff}),edgeM2=new THREE.MeshBasicMaterial({color:0xff3ec8});
 const railM=new THREE.MeshStandardMaterial({color:0x9aa0b8,metalness:.9,roughness:.3}),tieM=new THREE.MeshStandardMaterial({color:0x2a2030,roughness:.9});
 const sigOn=new THREE.MeshBasicMaterial({color:0xff2b4a}),sigOff=new THREE.MeshBasicMaterial({color:0x40101a}),postM=new THREE.MeshStandardMaterial({color:0x22202e,metalness:.6,roughness:.4});
 const mkCar=carKit();
 // ---------- estado ----------
 const W=new THREE.Group();scene.add(W);
 // chao grande que segue a camera: cobre as bordas na TV 16:9 em tela cheia
 const big=new THREE.Mesh(new THREE.PlaneGeometry(900,900).rotateX(-PI/2),walkM);big.position.y=-.32;scene.add(big);
 const S={mode:['25d','4d','7d'].includes(o.mode)?o.mode:'3d',sc:0,best:o.best||0,coins:0,over:false,dead:0,t:0,lives:3,inv:0,started:false,msg:'',msgT:0,speed:16,dist:0};
 let rows=[],coins=[],P,obs=[],bgB=[],spawnX=0,camX=0;
 const clear=()=>{for(const c of W.children.slice())W.remove(c);rows=[];coins=[];obs=[];bgB=[]};
 const pose=()=>{K.body.rotation.set(0,0,0);K.body.position.set(0,0,0);for(const l of[K.armL,K.armR,K.legL,K.legR])l.rotation.set(0,0,0)};
 // ================= MODO 3D: atravessar avenidas =================
 const CELL=2.6,XS=2,XM=8;
 function rowMesh(r){const g=new THREE.Group(),z=-r.i*CELL;g.position.z=z;
  if(r.type==='safe'){const m=new THREE.Mesh(new THREE.BoxGeometry(200,.3,CELL),walkM);m.position.y=-.14;g.add(m);const e=new THREE.Mesh(new THREE.BoxGeometry(200,.06,.12),r.i%2?edgeM:edgeM2);e.position.set(0,.03,CELL/2-.06);g.add(e);
   r.block=new Set();if(r.i>2)for(let k=0;k<3;k++){if(Math.random()<.45){const x=pick([-8,-6,-4,-2,2,4,6,8]);if(r.block.has(x))continue;r.block.add(x);const p=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,2.6,8),postM);p.position.set(x,1.3,0);g.add(p);const b=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),k%2?edgeM:edgeM2);b.position.set(x,2.7,0);g.add(b)}}}
  else if(r.type==='road'){const m=new THREE.Mesh(new THREE.PlaneGeometry(200,CELL).rotateX(-PI/2),roadM);m.position.y=0;g.add(m)}
  else{const m=new THREE.Mesh(new THREE.PlaneGeometry(200,CELL).rotateX(-PI/2),tieM);g.add(m);for(const z of[-.55,.55]){const l=new THREE.Mesh(new THREE.BoxGeometry(200,.12,.12),railM);l.position.set(0,.08,z);g.add(l)}
   const p=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,2.4,8),postM);p.position.set(-9.6,1.2,CELL/2-.2);g.add(p);r.sig=[];for(const x of[-.22,.22]){const s=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),sigOff);s.position.set(-9.6+x,2.3,CELL/2-.2);g.add(s);r.sig.push(s)}}
  W.add(g);r.g=g}
 function addRow(i){const prev=rows.length?rows[rows.length-1]:null,d=Math.min(1,i/120);let type='safe';
  if(i>2){const run=prev&&prev.type!=='safe'?(prev.run||1):0;if(prev&&prev.type==='safe')type=Math.random()<.2+d*.1?'tram':'road';else type=run>=2+Math.floor(d*3)&&Math.random()<.6?'safe':Math.random()<.14+d*.08?'tram':'road'}
  const r={i,type,run:prev&&prev.type===type?(prev.run||1)+1:1,cars:[],dir:Math.random()<.5?-1:1,sp:0,tt:rnd(2,6)};rowMesh(r);
  if(type==='road'){r.sp=rnd(3.5,6)+d*7;const n=2+Math.floor(Math.random()*2+d*2),gap=90/n;let x=rnd(-45,45);for(let k=0;k<n;k++){const m=mkCar(Math.random()*7|0);if(r.dir<0)m.rotation.y=PI;W.add(m);r.cars.push({m,x:x+k*gap+rnd(-2,2),len:3.3,z:-i*CELL})}}
  if(type!=='tram'&&i>2&&Math.random()<.35){const m=K.makers.coin();m.visible=true;const x=pick([-6,-4,-2,0,2,4,6]);if(!(r.block&&r.block.has(x))){m.position.set(x,1,-i*CELL);W.add(m);coins.push({m,x,i,hit:0})}}
  rows.push(r)}
 const rowAt=i=>rows.find(r=>r.i===i);
 function start3d(){P={i:0,x:0,fx:0,fz:0,h:0,hop:0,max:0,face:PI};for(let i=0;i<30;i++)addRow(i);camX=0;K.bun.position.set(0,0,0);K.bun.rotation.set(0,PI,0);K.shadow.position.set(0,.02,0)}
 function hop3d(a){if(P.hop>0||S.over||S.dead)return;let ni=P.i,nx=P.x;if(a==='U')ni++,P.face=PI;else if(a==='D')ni--,P.face=0;else if(a==='L')nx-=XS,P.face=-PI/2;else if(a==='R')nx+=XS,P.face=PI/2;
  if(ni<Math.max(0,P.max-5)||Math.abs(nx)>XM)return;const r=rowAt(ni);if(r&&r.block&&r.block.has(nx))return;
  P.fx=P.x;P.fz=P.i;P.i=ni;P.x=nx;P.hop=.15;sfx('jump');if(ni>P.max){P.max=ni;S.sc=P.max*10+S.coins*25}}
 function hit3d(){if(S.inv>0||S.dead)return;S.lives--;S.inv=1.6;sfx('crash');S.msg=S.lives>0?'AI! '+'❤️'.repeat(S.lives):'';S.msgT=1.2;if(S.lives<=0)die()}
 function up3d(dt){const d=Math.min(1,P.max/120);
  while(rows[rows.length-1].i<P.i+28)addRow(rows[rows.length-1].i+1);
  while(rows.length&&rows[0].i<P.i-9){const r=rows.shift();W.remove(r.g);for(const c of r.cars)W.remove(c.m)}
  coins=coins.filter(c=>{if(c.i<P.i-9){W.remove(c.m);return false}return true});
  for(const r of rows){if(r.type==='road')for(const c of r.cars){c.x+=r.dir*r.sp*dt;if(c.x>45)c.x-=90;if(c.x<-45)c.x+=90;c.m.position.set(c.x,0,-r.i*CELL)}
   else if(r.type==='tram'){r.tt-=dt;const warn=r.tt<1.4&&r.tt>0;for(const s of r.sig)s.material=warn&&(S.t*8|0)%2?sigOn:sigOff;
    if(r.tt<=0&&!r.tram){const m=K.mkBus();m.rotation.y=r.dir>0?PI/2:-PI/2;W.add(m);r.tram={m,x:-r.dir*60,len:9};if(Math.abs(P.i-r.i)<4)sfx('power')}
    if(r.tram){r.tram.x+=r.dir*(34+d*10)*dt;r.tram.m.position.set(r.tram.x,0,-r.i*CELL);if(Math.abs(r.tram.x)>62){W.remove(r.tram.m);r.tram=null;r.tt=rnd(3,7)-d*1.5}}}}
  for(const c of coins)if(!c.hit){c.m.rotation.y+=dt*4;if(c.i===P.i&&Math.abs(c.x-P.x)<1&&P.hop<=0){c.hit=1;c.m.visible=false;S.coins++;S.sc=P.max*10+S.coins*25;sfx('coin')}}
  // hop
  let k=1;if(P.hop>0){P.hop-=dt;k=1-Math.max(0,P.hop)/.15}const x=P.fx+(P.x-P.fx)*k,zi=P.fz+(P.i-P.fz)*k,y=Math.sin(k*PI)*.9*(P.hop>0?1:0);if(P.hop<=0){P.fx=P.x;P.fz=P.i}
  K.bun.position.set(x,y,-zi*CELL);K.bun.rotation.y+=((P.face-K.bun.rotation.y+PI*3)%(PI*2)-PI)*Math.min(1,dt*20);K.shadow.position.set(x,.02,-zi*CELL);
  const bt=S.t*6;if(P.hop>0){K.legL.rotation.x=-.9;K.legR.rotation.x=-.9;K.armL.rotation.x=K.armR.rotation.x=-2.4;K.body.position.y=0}else{K.legL.rotation.x=K.legR.rotation.x=0;K.armL.rotation.x=Math.sin(bt)*.15;K.armR.rotation.x=-Math.sin(bt)*.15;K.body.position.y=Math.abs(Math.sin(bt*.5))*.05}
  K.body.visible=!(S.inv>0&&(S.t*10|0)%2);
  // colisao (so quando ja chegou na faixa)
  if(!S.dead){const r=rowAt(Math.round(zi));if(r){if(r.type==='road')for(const c of r.cars){if(Math.abs(c.x-x)<c.len/2+.35){hit3d();break}}if(r.tram&&Math.abs(r.tram.x-x)<r.tram.len/2+.4)hit3d()}}
  camX+=(x*.45-camX)*Math.min(1,dt*4);const cz=-zi*CELL;cam.position.set(camX,10.5,cz+9);cam.lookAt(camX,0,cz-5);cam.fov=60;K.pinkL.position.set(x,3.5,cz+2)}
 // ================= MODO 2.5D: visao de lado, 1 faixa =================
 const GND={car:[0,1.45],tram:[.05,2.8],neon:[1.15,1.95]};
 function start25(){P={y:0,vy:0,gnd:0,duck:0,hold:0};S.speed=16;S.dist=0;spawnX=30;camX=0;
  const rd=new THREE.Mesh(new THREE.PlaneGeometry(400,5).rotateX(-PI/2),roadM);W.add(rd);P.rd=rd;rT.repeat.set(1,30);
  const sw=new THREE.Mesh(new THREE.BoxGeometry(400,.3,3),walkM);sw.position.set(0,.15,-4);W.add(sw);const sw2=new THREE.Mesh(new THREE.BoxGeometry(400,.3,3),walkM);sw2.position.set(0,.15,4);W.add(sw2);const e2=new THREE.Mesh(new THREE.BoxGeometry(400,.06,.12),edgeM2);e2.position.set(0,.31,2.5);W.add(e2);const e=new THREE.Mesh(new THREE.BoxGeometry(400,.06,.12),edgeM);e.position.set(0,.31,-2.5);W.add(e);
  for(let i=0;i<20;i++){const m=new THREE.Mesh(K.bGeo,K.bMats[i%3]);const w=rnd(7,10),h=rnd(14,40);m.scale.set(w,h,6);m.position.set(-60+i*8.5,h/2,-9.5);W.add(m);bgB.push(m)}
  K.bun.position.set(0,0,0);K.bun.rotation.set(0,PI/2,0);K.shadow.position.set(0,.02,0)}
 function spawn25(){const d=Math.min(1,S.dist/2500),r=Math.random();let t=r<.18+d*.1?'tram':r<.45+d*.1?'neon':'car';
  let m;if(t==='tram'){m=K.mkBus();m.rotation.y=-PI/2}else{m=mkCar(Math.random()*7|0,t==='neon');m.rotation.y=PI}
  const len=t==='tram'?9:3.3,x=spawnX+len/2;W.add(m);obs.push({t,m,x,len,y:t==='neon'?1.15:0,ph:Math.random()*6});
  // moedas em arco por cima (ou por baixo do neon)
  if(Math.random()<.6)for(let k=0;k<5;k++){const c=K.makers.coin();c.visible=true;const cx=x-len/2-2+k*(len+4)/4,cy=t==='neon'?.6:GND[t][1]+.9+Math.sin(k/4*PI)*.8;c.position.set(cx,cy,0);W.add(c);coins.push({m:c,x:cx,y:cy,hit:0})}
  spawnX+=len+Math.max(9,S.speed*(1.25-d*.35))+rnd(0,8)}
 function up25(dt){if(S.dead)return;S.speed=Math.min(42,16+S.dist*.006);const dx=S.speed*dt;S.dist+=dx;S.sc=Math.floor(S.dist)+S.coins*10;spawnX-=dx;while(spawnX<70)spawn25();
  rT.offset.y=(rT.offset.y-dx/400*30)%1;for(const b of bgB){b.position.x-=dx*.6;if(b.position.x<-70)b.position.x+=20*8.5}
  // chao: asfalto, ou o teto do bondinho/carro se tiver em cima
  let gnd=0;for(const ob of obs){if(ob.t==='neon')continue;if(Math.abs(ob.x)<ob.len/2+.25){const top=GND[ob.t][1];if(P.y>=top-.45)gnd=Math.max(gnd,top)}}
  P.vy-=40*dt;P.y+=P.vy*dt;if(P.y<=gnd){if(P.vy<0||P.y<gnd)P.y=gnd;if(P.vy<0)P.vy=0}P.gnd=gnd;
  const duck=P.hold&&P.y<gnd+.3,h0=P.y+.05,h1=P.y+(duck?.85:1.9);
  for(let i=obs.length-1;i>=0;i--){const ob=obs[i];ob.x-=dx;const bob=ob.t==='neon'?Math.sin(S.t*4+ob.ph)*.08:0;ob.m.position.set(ob.x,ob.y+bob,0);if(ob.x<-30){W.remove(ob.m);obs.splice(i,1);continue}
   if(Math.abs(ob.x)>ob.len/2+.35)continue;const b=GND[ob.t];if(h1<=b[0]||h0>=b[1]-.04)continue;die();return}
  for(const c of coins)if(!c.hit){c.x-=dx;c.m.position.x=c.x;c.m.rotation.y+=dt*4;if(Math.abs(c.x)<.8&&c.y>h0-.5&&c.y<h1+.4){c.hit=1;c.m.visible=false;S.coins++;sfx('coin')}}
  coins=coins.filter(c=>{if(c.x<-30||c.hit){W.remove(c.m);return false}return true});
  const ph=S.t*S.speed*.42;K.bun.position.set(0,P.y,0);K.shadow.position.set(0,gnd+.02,0);
  if(duck){K.body.position.y=-.55;K.body.rotation.x=-.9;K.legL.rotation.x=K.legR.rotation.x=-1.8;K.armL.rotation.x=K.armR.rotation.x=-2}
  else if(P.y>gnd+.05){K.body.position.y=0;K.body.rotation.x=-.15;K.legL.rotation.x=-.9;K.legR.rotation.x=.6;K.armL.rotation.set(-2.7,0,.2);K.armR.rotation.set(-2.7,0,-.2)}
  else{K.body.position.y=Math.abs(Math.sin(ph))*.12;K.body.rotation.x=.12;K.legL.rotation.x=Math.sin(ph);K.legR.rotation.x=-Math.sin(ph);K.armL.rotation.set(-Math.sin(ph)*1.1,0,.15);K.armR.rotation.set(Math.sin(ph)*1.1,0,-.15)}
  K.earL.rotation.z=.18+Math.sin(ph*2)*.12;if(S.mode==='7d'){cam.position.set(-7.5,3.2+P.y*.35,4.6);cam.fov=60;cam.lookAt(9,1.4+P.y*.3,-1.2);cam.rotateZ(.07)}else if(S.mode==='4d'){cam.position.set(-6.5,4.6,8.5);cam.fov=62;cam.lookAt(7,1.2,-1.5)}else{cam.position.set(4,3.4,12.5);cam.fov=55;cam.lookAt(4,1.8,0)}K.pinkL.position.set(0,3+P.y,2)}
 // ================= comum =================
 function die(){if(S.dead)return;S.dead=.001;sfx('crash');if(S.sc>S.best)S.best=S.sc;setTimeout(()=>{S.over=true;o.over&&o.over(S.sc,S.coins)},900)}
 function reset(mode){if(['3d','25d','4d','7d'].includes(mode))S.mode=mode;clear();pose();Object.assign(S,{sc:0,coins:0,over:false,dead:0,t:0,lives:S.mode==='3d'?3:1,inv:0,started:true,msg:S.mode==='3d'?'ATRAVESSA!':'CORRE!',msgT:1.5});
  K.body.visible=true;if(S.mode==='3d')start3d();else start25()}
 function update(dt){dt=Math.min(dt,.05);S.t+=dt;big.position.x=cam.position.x;big.position.z=cam.position.z;big.visible=S.started;if(S.inv>0)S.inv-=dt;if(S.msgT>0)S.msgT-=dt;
  if(!S.started){const bt=S.t*2*PI*2.2;K.body.position.y=Math.abs(Math.sin(bt/2))*.25;K.body.rotation.y=Math.sin(bt/4)*.6;K.armL.rotation.set(-2.6+Math.sin(bt)*.5,0,.3);K.armR.rotation.set(Math.sin(bt)*.8,0,-.6);K.bun.rotation.y=0;cam.position.set(0,2.2,4.6);cam.lookAt(0,1.6,0);return}
  if(S.dead){S.dead+=dt;K.body.rotation.x=Math.min(1.5,S.dead*4);K.body.visible=true;if(S.mode==='25d')for(const ob of obs)ob.m.position.x=ob.x;return}
  if(S.mode==='3d')up3d(dt);else up25(dt)}
 function key(a,down,rep){if(S.mode!=='3d'&&a==='D'){P&&(P.hold=down?1:0);if(down&&P&&P.y>P.gnd+.05)P.vy=-28;if(down&&!rep)sfx('roll');return}
  if(!down||rep||!S.started||S.dead||!P)return;
  if(S.mode==='3d'){if(a==='OK')a='U';if('UDLR'.includes(a))hop3d(a)}
  else if((a==='U'||a==='OK')&&P.y<=P.gnd+.02){P.vy=16.5;sfx('jump')}}
 function hud(X,W2,H,t){const u=Math.min(W2,H)/100;X.textAlign='center';X.textBaseline='middle';X.shadowColor='#000';X.shadowBlur=u;X.fillStyle='#fff';X.font=`900 ${u*6}px system-ui,sans-serif`;X.fillText(String(S.sc),W2/2,H*.09);
  X.font=`800 ${u*3}px system-ui,sans-serif`;X.fillText('🪙 '+S.coins+(S.mode==='3d'?'   '+'❤️'.repeat(Math.max(0,S.lives))+'   🛣️ '+(P?P.max:0):'   '+Math.round(S.speed*3.6)+' km/h'),W2/2,H*.16);
  if(S.msgT>0){X.font=`900 ${u*7}px system-ui,sans-serif`;X.fillStyle='#ffd23f';X.fillText(S.msg,W2/2,H*.42)}
  if(S.t<5&&S.started){X.font=`700 ${u*2.8}px system-ui,sans-serif`;X.fillStyle='rgba(255,255,255,.85)';X.fillText(S.mode==='3d'?'↑ pula pra frente · ← → lados · ↓ volta · cuidado com o bondinho!':'↑ pula carro e bondinho · ↓ agacha embaixo do carro neon',W2/2,H*.9)}X.shadowBlur=0}
 return{scene,cam,S,update,key,hud,reset,skin:R.skin,overText:()=>S.mode==='3d'?'O MORU FOI ATROPELADO!':'BATEU!'}}
