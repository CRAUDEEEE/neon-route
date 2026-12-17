// CORRIDA 3D / 4D: o jogo de corrida com 3 faixas, agora em 3D de verdade.
// Reaproveita o cenario do Super Morube Dance (asfalto de 3 faixas, predios, arcos, moedas) e os carros da Super Adventure.
// '3d' = camera atras do carro · '4d' = camera inclinada de lado (a mesma ideia do 4D da Super Adventure)
import * as THREE from 'three';
import {makeRunner} from './mini.js';
import {carKit} from './moru.js';
const PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
export function makeRace3D(cv,o={}){
 const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio||1,1.5));ren.toneMapping=THREE.ACESFilmicToneMapping;ren.outputColorSpace=THREE.SRGBColorSpace;
 const R=makeRunner({}),K=R._k,scene=R.scene,cam=R.cam,LW=K.LW,mkCar=carKit(),sfx=n=>o.sfx&&o.sfx(n);
 for(const m of[K.bun,K.shadow,K.dog])m.visible=false;
 const me=mkCar(o.ci||0);me.rotation.y=PI/2;scene.add(me);
 const S={mode:o.mode==='4d'?'4d':'3d',sc:0,coins:0,cash:0,spd:20,dist:0,lane:0,x:0,nit:0,nitT:0,combo:0,over:false,dead:0,t:0,msg:'',msgT:0,best:o.best||0};
 // 4D: a camera fica do lado direito, entao some com TODOS os predios desse lado (eles passavam na frente da camera),
 // estica o chao/calcada ate o horizonte no lugar deles e poe um ceu 2D (degrade + estrelas)
 if(S.mode==='4d'){for(const b of K.builds)if(b.userData.s>0)b.visible=false;
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(90,400).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:0x3a3050,roughness:.85}));gm.position.set(LW*1.5+.5+45,.13,-150);scene.add(gm);
  const c=document.createElement('canvas');c.width=16;c.height=512;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#0b0420');gr.addColorStop(.45,'#3a1260');gr.addColorStop(.75,'#c23a8a');gr.addColorStop(1,'#ff9a6a');g.fillStyle=gr;g.fillRect(0,0,16,512);
  const sk=document.createElement('canvas');sk.width=1024;sk.height=512;const g2=sk.getContext('2d');g2.drawImage(c,0,0,1024,512);g2.fillStyle='#fff';for(let k=0;k<160;k++){g2.globalAlpha=Math.random()*.8+.2;g2.fillRect(Math.random()*1024,Math.random()*230,Math.random()<.1?2:1,Math.random()<.1?2:1)}g2.globalAlpha=1;
  const st=new THREE.CanvasTexture(sk);st.colorSpace=THREE.SRGBColorSpace;scene.background=st}
 let cars=[],coins=[],nextZ=-40,raf=0,last=performance.now(),run=true,paused=false;
 function clear(){for(const c of cars)scene.remove(c.m);for(const c of coins)scene.remove(c.m);cars=[];coins=[]}
 function reset(){clear();Object.assign(S,{sc:0,coins:0,cash:0,spd:20,dist:0,lane:0,x:0,nit:0,nitT:0,combo:0,over:false,dead:0,t:0,msg:'VAI!',msgT:1.2});nextZ=-40;me.rotation.set(0,PI/2,0);me.position.set(0,0,0)}
 function row(z){const d=Math.min(1,S.dist/4000),ls=[-1,0,1].filter(()=>Math.random()<.42+d*.2);if(ls.length===3)ls.splice(Math.random()*3|0,1);
  for(const l of ls){const m=mkCar(Math.random()*7|0,false);m.rotation.y=PI/2;scene.add(m);cars.push({m,l,z,v:rnd(8,14),nm:false})}
  const fl=[-1,0,1].filter(l=>!ls.includes(l));if(fl.length&&Math.random()<.7){const l=fl[Math.random()*fl.length|0];for(let k=0;k<5;k++){const c=K.makers.coin();c.visible=true;scene.add(c);coins.push({m:c,l,z:z+6-k*2.2})}}}
 function steer(dir){if(S.over||S.dead)return;const nl=Math.max(-1,Math.min(1,S.lane+dir));if(nl===S.lane)return;
  S.lane=nl;sfx('lane')}
 function nitro(){if(S.nit>=1&&S.nitT<=0&&!S.dead){S.nitT=3;S.nit=0;S.msg='NITRO!';S.msgT=.8;sfx('nitro')}}
 function crash(){S.dead=.001;sfx('crash');if(S.sc>S.best)S.best=S.sc;setTimeout(()=>{S.over=true;o.over&&o.over(S.sc,S.cash)},1100)}
 function update(dt){S.t+=dt;if(S.msgT>0)S.msgT-=dt;
  if(S.dead){S.dead+=dt;me.rotation.z=Math.min(1.2,S.dead*3);me.position.y=Math.max(0,Math.sin(Math.min(1,S.dead*2)*PI)*1.2);return}
  const boost=S.nitT>0?1.6:1;S.spd=Math.min(52,(20+S.dist*.006)*(o.spdK||1));const v=S.spd*boost,dz=v*dt;S.dist+=dz;S.sc=Math.floor(S.dist)+S.coins*10;
  if(S.nitT>0)S.nitT-=dt;else S.nit=Math.min(1,S.nit+dt*.025*(o.nitK||1));if(S.msgT<=0&&S.combo>0&&S.t-S.lc>2)S.combo=0;
  K.roadT.offset.y=(K.roadT.offset.y+dz/220*14)%1;for(const b of K.builds){b.position.z+=dz;if(b.position.z>12)K.placeB(b,b.position.z-165,b.userData.s)}for(const a of K.arcs){a.position.z+=dz;if(a.position.z>10)a.position.z-=168}
  nextZ+=dz;while(nextZ>-150){row(nextZ);nextZ-=Math.max(14,30-S.dist*.002)}
  S.x+=(S.lane*LW-S.x)*Math.min(1,dt*12);me.position.set(S.x,0,0);me.rotation.y=PI/2-(S.lane*LW-S.x)*.12;
  for(let i=cars.length-1;i>=0;i--){const c=cars[i];c.z+=dz-c.v*dt;c.m.position.set(c.l*LW,0,c.z);if(c.z>14){scene.remove(c.m);cars.splice(i,1);continue}
   const dx=Math.abs(c.l*LW-S.x);if(Math.abs(c.z)<3.1&&dx<1.5){if(S.nitT>0){c.m.position.y=-50;c.z=99;S.cash+=25;S.msg='POW! +R$25';S.msgT=.7;sfx('smash')}else{crash();return}}
   else if(!c.nm&&Math.abs(c.z)<1.6&&dx<2.9&&dx>1.6){c.nm=true;S.combo++;S.lc=S.t;S.cash+=75;S.nit=Math.min(1,S.nit+.15);S.msg='RASPANDO! +R$75'+(S.combo>1?' x'+S.combo:'');S.msgT=.9;sfx('near')}}
  for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.z+=dz;c.m.position.set(c.l*LW,.9,c.z);c.m.rotation.y+=dt*4;if(c.z>10){scene.remove(c.m);coins.splice(i,1);continue}
   if(Math.abs(c.z)<1.4&&Math.abs(c.l*LW-S.x)<1.1){scene.remove(c.m);coins.splice(i,1);S.coins++;S.cash+=5;S.nit=Math.min(1,S.nit+.04);sfx('coin')}}
  K.pinkL.position.set(S.x,3,2);
  if(S.mode==='4d'){cam.position.set(8.5,4.6,6.5);cam.fov=62;cam.lookAt(-1.5,1.2,-7)}else{cam.position.set(S.x*.6,3.3,7.4);cam.fov=64+(boost>1?8:0);cam.lookAt(S.x*.7,1,-9)}}
 function frame(){if(!run)return;raf=requestAnimationFrame(frame);const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;if(!paused&&!S.over)update(dt);
  const w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*ren.getPixelRatio())||cv.height!==Math.round(h*ren.getPixelRatio()))ren.setSize(w,h,false);cam.aspect=w/Math.max(1,h);cam.updateProjectionMatrix();ren.render(scene,cam);o.hud&&o.hud(S)}
 function key(k){if(k==='L')steer(-1);else if(k==='R')steer(1);else if(k==='N')nitro()}
 function stop(){run=false;cancelAnimationFrame(raf);clear();ren.dispose();try{ren.forceContextLoss()}catch(e){}}
 reset();frame();
 return{S,key,reset,stop,pause:p=>{paused=p;last=performance.now()}}}
