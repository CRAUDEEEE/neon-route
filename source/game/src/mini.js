// Mini-jogos do celular (so no Full)
//  - Super Morube Dance: corrida infinita em 3D com o Moru, coelho roxo mutante meio humano (personagem original)
//  - Super Fighters: plataforma 2D rapida com combos e poderes (personagens originais)
import * as THREE from 'three';

/* =====================================================================================
   SUPER MORUBE DANCE (3D, renderizado na tela do celular pelo renderer do jogo)
   ===================================================================================== */
export function makeRunner(opts={}){
 const PI=Math.PI,LW=2.3,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
 const scene=new THREE.Scene();const SKY=0x1a0630;scene.background=new THREE.Color(SKY);scene.fog=new THREE.Fog(SKY,38,125);
 const cam=new THREE.PerspectiveCamera(66,.5,.1,170);
 scene.add(new THREE.HemisphereLight(0xc8b0ff,0x2a0a3a,1.25));
 const key=new THREE.DirectionalLight(0xffe0f4,1.9);key.position.set(-5,10,7);scene.add(key);
 const rim=new THREE.DirectionalLight(0x3cf0ff,1.5);rim.position.set(6,5,-9);scene.add(rim);
 const pinkL=new THREE.PointLight(0xff3ec8,30,14,2);pinkL.position.set(0,3,2);scene.add(pinkL);
 const cvT=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
 // ceu com degrade, lua e skyline ao fundo
 {const t=cvT(512,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#05010f');gr.addColorStop(.5,'#2a0a4a');gr.addColorStop(.78,'#a0207a');gr.addColorStop(1,'#ff7a5a');g.fillStyle=gr;g.fillRect(0,0,w,h);
   for(let i=0;i<140;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.8})`;g.fillRect(Math.random()*w,Math.random()*h*.55,1.5,1.5)}
   const mg=g.createRadialGradient(370,150,5,370,150,70);mg.addColorStop(0,'#fff6e8');mg.addColorStop(.35,'#ffd0f0');mg.addColorStop(1,'rgba(255,120,220,0)');g.fillStyle=mg;g.beginPath();g.arc(370,150,70,0,7);g.fill();
   for(let x=0;x<w;x+=14){const bh=40+Math.random()*120;g.fillStyle='#14062a';g.fillRect(x,h-bh,13,bh);g.fillStyle='rgba(255,200,90,.7)';for(let y=h-bh+6;y<h-4;y+=9)if(Math.random()<.4)g.fillRect(x+3+(Math.random()*6|0),y,2,3)}});
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(260,130),new THREE.MeshBasicMaterial({map:t,fog:false,depthWrite:false}));sky.position.set(0,40,-150);scene.add(sky)}
 // pista: asfalto com faixas neon (a textura corre pra dar velocidade)
 const roadT=cvT(256,512,(g,w,h)=>{g.fillStyle='#211a30';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.06})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}
  const lx=[w/3,2*w/3];g.shadowColor='#ff3ec8';g.shadowBlur=12;g.fillStyle='#ff6ad8';for(const x of lx)for(let y=0;y<h;y+=128)g.fillRect(x-3,y+10,6,70);
  g.shadowColor='#3cf0ff';g.fillStyle='#7af6ff';g.fillRect(4,0,6,h);g.fillRect(w-10,0,6,h)});
 roadT.wrapS=roadT.wrapT=THREE.RepeatWrapping;roadT.repeat.set(1,14);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(LW*3+1,220).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:roadT,roughness:.35,metalness:.2,emissive:0xffffff,emissiveMap:roadT,emissiveIntensity:.35}));road.position.z=-95;scene.add(road);
 const sws=[];for(const s of[-1,1]){const sw=new THREE.Mesh(new THREE.BoxGeometry(3,.3,220),new THREE.MeshStandardMaterial({color:0x3a3050,roughness:.8}));sw.position.set(s*(LW*1.5+2),.15,-95);scene.add(sw);sws.push(sw)}
 // predios dos lados (reciclados), janelas acesas
 const winT=cvT(128,256,(g,w,h)=>{g.fillStyle='#120a22';g.fillRect(0,0,w,h);for(let y=8;y<h;y+=18)for(let x=8;x<w;x+=20){const r=Math.random();g.fillStyle=r<.45?'#ffcf6a':r<.6?'#ff7ad8':r<.7?'#7af6ff':'#241838';g.fillRect(x,y,12,10)}});
 winT.wrapS=winT.wrapT=THREE.RepeatWrapping;
 const bMats=[0xffffff,0xd8c8ff,0xffd0e8].map(c=>new THREE.MeshStandardMaterial({color:c,map:winT,emissive:0xffffff,emissiveMap:winT,emissiveIntensity:.9,roughness:.7}));
 const bGeo=new THREE.BoxGeometry(1,1,1);const builds=[];
 for(let i=0;i<30;i++){const m=new THREE.Mesh(bGeo,bMats[i%3]);builds.push(m);scene.add(m);placeB(m,(i>>1)*-11-4,i%2?1:-1)}
 function placeB(m,z,s){const w=rnd(5,9),hh=rnd(8,30),d=rnd(6,10);m.scale.set(w,hh,d);m.position.set(s*(LW*1.5+3.6+w/2),hh/2,z);m.userData.s=s}
 // arcos neon sobre a pista
 const arcs=[];{const ag=new THREE.TorusGeometry(LW*1.5+1.2,.12,8,40,PI);for(let i=0;i<7;i++){const m=new THREE.Mesh(ag,new THREE.MeshBasicMaterial({color:i%2?0x3cf0ff:0xff3ec8}));m.position.set(0,0,-i*24-10);scene.add(m);arcs.push(m)}}
 // obstaculos
 const stripeT=cvT(256,64,(g,w,h)=>{for(let x=-h;x<w;x+=40){g.fillStyle='#ff2b4a';g.beginPath();g.moveTo(x,0);g.lineTo(x+20,0);g.lineTo(x+20+h,h);g.lineTo(x+h,h);g.fill()}g.globalCompositeOperation='destination-over';g.fillStyle='#fff';g.fillRect(0,0,w,h)});
 const signT=cvT(256,80,(g,w,h)=>{g.fillStyle='#1a0630';g.fillRect(0,0,w,h);g.font='900 44px system-ui,sans-serif';g.textAlign='center';g.shadowColor='#ff3ec8';g.shadowBlur=16;g.fillStyle='#ff8ae0';g.fillText('ABAIXA!',w/2,56);g.strokeStyle='#3cf0ff';g.lineWidth=5;g.strokeRect(4,4,w-8,h-8)});
 const busT=cvT(256,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1fd3c8');gr.addColorStop(1,'#0c7a8a');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#bff8ff';for(let x=10;x<w-10;x+=40)g.fillRect(x,18,30,40);g.fillStyle='#ff3ec8';g.fillRect(0,78,w,8);g.fillStyle='#fff';g.font='900 18px system-ui';g.fillText('BONDINHO NEON',60,112)});
 const mkLow=()=>{const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(LW*.85,.5,.25),new THREE.MeshStandardMaterial({map:stripeT,emissive:0xffffff,emissiveMap:stripeT,emissiveIntensity:.35,roughness:.4}));b.position.y=.75;g.add(b);
  for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.12,.8,.12),new THREE.MeshStandardMaterial({color:0x2a2a38}));p.position.set(s*LW*.38,.4,0);g.add(p)}return g};
 const mkHigh=()=>{const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(LW*.9,.7,.2),new THREE.MeshStandardMaterial({map:signT,emissive:0xffffff,emissiveMap:signT,emissiveIntensity:.8}));b.position.y=1.88;g.add(b);
  for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.12,2.25,.12),new THREE.MeshStandardMaterial({color:0x2a2a38}));p.position.set(s*LW*.45,1.12,0);g.add(p)}return g};
 const mkBus=()=>{const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({map:busT,roughness:.35,metalness:.3,emissive:0x0a3a40});const b=new THREE.Mesh(new THREE.BoxGeometry(LW*.86,2.5,9),[m,m,new THREE.MeshStandardMaterial({color:0x13a5a0}),m,m,m]);b.position.y=1.5;g.add(b);
  for(const s of[-1,1]){const l=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),new THREE.MeshBasicMaterial({color:0xfff2b0}));l.position.set(s*.65,.85,4.52);g.add(l)}
  const roofL=new THREE.Mesh(new THREE.BoxGeometry(LW*.6,.12,8),new THREE.MeshBasicMaterial({color:0xff3ec8}));roofL.position.y=2.8;g.add(roofL);g.userData.len=9;return g};
 // moedas (com nota musical gravada), globo de discoteca (modo danca), ima de moedas e rampas pros bondinhos
 const coinT=cvT(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w*.4,h*.35,4,w/2,h/2,w/2);gr.addColorStop(0,'#fff6b0');gr.addColorStop(.55,'#ffd23f');gr.addColorStop(1,'#d98a00');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.strokeStyle='#b86a00';g.lineWidth=7;g.beginPath();g.arc(w/2,h/2,w/2-9,0,7);g.stroke();g.fillStyle='#a85a00';g.font='900 78px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('♪',w/2,h/2+4)});
 const coinSide=new THREE.MeshStandardMaterial({color:0xffc020,emissive:0xb86a00,emissiveIntensity:.6,metalness:.7,roughness:.3});
 const coinFace=new THREE.MeshStandardMaterial({map:coinT,emissive:0xffffff,emissiveMap:coinT,emissiveIntensity:.55,metalness:.5,roughness:.3});
 const coinGeo=new THREE.CylinderGeometry(.34,.34,.08,22).rotateX(PI/2);
 const mkCoin=()=>new THREE.Mesh(coinGeo,[coinSide,coinFace,coinFace]);
 const discoM=new THREE.MeshStandardMaterial({color:0xe8e8ff,metalness:1,roughness:.15,flatShading:true,emissive:0x6a3aff,emissiveIntensity:.5});
 const mkDisco=()=>new THREE.Mesh(new THREE.IcosahedronGeometry(.45,1),discoM);
 const mkMag=()=>{const g=new THREE.Group();const red=new THREE.MeshStandardMaterial({color:0xff2b4a,emissive:0x8a0a20,roughness:.35,metalness:.3}),tip=new THREE.MeshStandardMaterial({color:0xe8e8f0,metalness:.9,roughness:.2});
  const u=new THREE.Mesh(new THREE.TorusGeometry(.32,.11,10,20,PI),red);u.rotation.z=PI;g.add(u);for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.16,10),tip);t.position.set(s*.32,.08,0);g.add(t)}return g};
 const rampT=cvT(64,256,(g,w,h)=>{g.fillStyle='#2a1a40';g.fillRect(0,0,w,h);g.fillStyle='#3cf0ff';for(let y=0;y<h;y+=32)g.fillRect(0,y,w,5);g.fillStyle='#ff3ec8';g.fillRect(0,0,5,h);g.fillRect(w-5,0,5,h)});
 const RAMP_L=6,RAMP_H=2.75,rampA=Math.atan2(RAMP_H,RAMP_L);
 const mkRamp=()=>{const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({map:rampT,emissive:0xffffff,emissiveMap:rampT,emissiveIntensity:.45,roughness:.5});
  const s=new THREE.Mesh(new THREE.BoxGeometry(LW*.86,.18,Math.hypot(RAMP_L,RAMP_H)),m);s.rotation.x=rampA;s.position.y=RAMP_H/2-.05;g.add(s);
  const sh=new THREE.Shape();sh.moveTo(-RAMP_L/2,0);sh.lineTo(RAMP_L/2,0);sh.lineTo(RAMP_L/2,RAMP_H-.1);const side=new THREE.ExtrudeGeometry(sh,{depth:LW*.8,bevelEnabled:false});side.rotateY(PI/2);side.translate(-LW*.4,0,0);
  const sm=new THREE.Mesh(side,new THREE.MeshStandardMaterial({color:0x1a1028,roughness:.8}));g.add(sm);return g};
 const pools={low:[],high:[],bus:[],coin:[],disco:[],mag:[],ramp:[]},makers={low:mkLow,high:mkHigh,bus:mkBus,coin:mkCoin,disco:mkDisco,mag:mkMag,ramp:mkRamp},live=[];
 function spawn(type,lane,z,y){const o=pools[type].pop()||{type,m:makers[type]()};o.lane=lane;o.px=lane*LW;o.z=z;o.y=y||0;o.hit=false;o.len=type==='bus'?9:type==='ramp'?RAMP_L:.5;o.m.visible=true;o.m.position.set(o.px,o.y,z);if(!o.m.parent)scene.add(o.m);live.push(o);return o}
 function free(o){o.m.visible=false;pools[o.type].push(o)}
 // ---------- o Moru: coelho roxo mutante, meio humano (feito de formas 3D) ----------
 const fur=new THREE.MeshStandardMaterial({color:0x7d45e8,roughness:.75}),furL=new THREE.MeshStandardMaterial({color:0xcdb6ff,roughness:.8}),
  pinkM=new THREE.MeshStandardMaterial({color:0xff8ac8,roughness:.6}),jak=new THREE.MeshStandardMaterial({color:0x17151f,roughness:.45,metalness:.2}),
  trim=new THREE.MeshStandardMaterial({color:0x3cf0ff,emissive:0x1ab8c8,emissiveIntensity:1.2}),white=new THREE.MeshStandardMaterial({color:0xf8f6ff,roughness:.3}),
  black=new THREE.MeshStandardMaterial({color:0x0a0812,roughness:.2}),shoe=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.4}),sole=new THREE.MeshStandardMaterial({color:0xff3ec8,emissive:0x8a0a60});
 const MS=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);return o};
 const bun=new THREE.Group(),body=new THREE.Group();bun.add(body);scene.add(bun);
 const torso=MS(new THREE.CapsuleGeometry(.34,.5,6,14),jak,0,1.28,0);torso.scale.set(1,1,.82);body.add(torso);
 body.add(MS(new THREE.CapsuleGeometry(.22,.36,4,10),furL,0,1.25,.15));
 {const z=MS(new THREE.BoxGeometry(.03,.62,.02),trim,0,1.28,.29);body.add(z);const c1=MS(new THREE.TorusGeometry(.3,.035,6,20),trim,0,1.7,0);c1.rotation.x=PI/2;body.add(c1);const b1=MS(new THREE.TorusGeometry(.33,.03,6,20),trim,0,.92,0);b1.rotation.x=PI/2;body.add(b1)}
 const head=new THREE.Group();head.position.set(0,2.02,0);body.add(head);
 head.add(MS(new THREE.SphereGeometry(.36,24,18),fur));{const sn=MS(new THREE.SphereGeometry(.2,16,12),furL,0,-.1,.27);sn.scale.set(1.15,.85,.9);head.add(sn)}
 head.add(MS(new THREE.SphereGeometry(.06,10,8),pinkM,0,-.02,.45));head.add(MS(new THREE.BoxGeometry(.06,.09,.03),white,-.035,-.22,.39));head.add(MS(new THREE.BoxGeometry(.06,.09,.03),white,.035,-.22,.39));
 const eyeL=MS(new THREE.SphereGeometry(.13,16,12),white,-.15,.1,.27),eyeR=MS(new THREE.SphereGeometry(.09,14,10),white,.14,.08,.29);head.add(eyeL,eyeR);
 eyeL.add(MS(new THREE.SphereGeometry(.065,10,8),black,0,0,.09));eyeR.add(MS(new THREE.SphereGeometry(.05,10,8),black,0,0,.06));
 {const glow=MS(new THREE.SphereGeometry(.025,6,6),new THREE.MeshBasicMaterial({color:0xffffff}),.03,.03,.15);eyeL.add(glow)}
 const brow=MS(new THREE.BoxGeometry(.18,.035,.03),black,-.15,.27,.3);brow.rotation.z=-.25;head.add(brow);
 const earL=new THREE.Group(),earR=new THREE.Group();earL.position.set(-.15,.3,0);earR.position.set(.15,.3,0);head.add(earL,earR);
 const earGeo=new THREE.CapsuleGeometry(.09,.62,4,10);earGeo.translate(0,.4,0);const inGeo=new THREE.CapsuleGeometry(.05,.5,4,8);inGeo.translate(0,.4,.05);
 earL.add(MS(earGeo,fur),MS(inGeo,pinkM));earL.rotation.z=.18;
 const earRt=new THREE.Group();earRt.position.y=.42;earR.add(MS((()=>{const g=new THREE.CapsuleGeometry(.09,.32,4,10);g.translate(0,.2,0);return g})(),fur));earR.add(earRt);earRt.add(MS(earGeo.clone().scale(1,.55,1),fur));earRt.rotation.z=-1.1;earR.rotation.z=-.2;
 for(let k=0;k<3;k++)earR.add(MS(new THREE.BoxGeometry(.14,.018,.02),black,0,.22+k*.07,.09));// pontos de costura (mutante)
 const limb=(r,l,m)=>{const g=new THREE.CapsuleGeometry(r,l,4,10);g.translate(0,-l/2-r*.5,0);return new THREE.Mesh(g,m)};
 const armL=new THREE.Group(),armR=new THREE.Group();armL.position.set(-.44,1.62,0);armR.position.set(.44,1.62,0);body.add(armL,armR);
 for(const a of[armL,armR]){a.add(limb(.1,.42,jak));const h=MS(new THREE.SphereGeometry(.12,12,10),fur,0,-.66,0);a.add(h)}
 const legL=new THREE.Group(),legR=new THREE.Group();legL.position.set(-.19,.95,0);legR.position.set(.19,.95,0);body.add(legL,legR);
 for(const l of[legL,legR]){l.add(limb(.12,.5,fur));const s=MS(new THREE.BoxGeometry(.24,.17,.42),shoe,0,-.8,.08);s.add(MS(new THREE.BoxGeometry(.26,.06,.46),sole,0,-.09,0));l.add(s)}
 body.add(MS(new THREE.SphereGeometry(.14,10,8),furL,0,1.0,-.32));
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(.6,20).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.45,depthWrite:false}));shadow.position.y=.02;scene.add(shadow);
 bun.rotation.y=PI;// de costas pra camera
 // ---------- visuais compraveis (cores + acessorios) ----------
 const gold=new THREE.MeshStandardMaterial({color:0xffc83a,metalness:.9,roughness:.2,emissive:0x6a4000,emissiveIntensity:.4}),gem=new THREE.MeshStandardMaterial({color:0xff3ec8,emissive:0xff3ec8,emissiveIntensity:.8});
 const acc={crown:new THREE.Group(),glasses:new THREE.Group(),phones:new THREE.Group(),cap:new THREE.Group(),cape:new THREE.Group()};
 {const c=acc.crown;c.add(MS(new THREE.CylinderGeometry(.24,.22,.14,16,1,true),gold,0,.38,0));for(let i=0;i<6;i++){const a=i/6*PI*2,s=MS(new THREE.ConeGeometry(.05,.14,6),gold,Math.sin(a)*.22,.5,Math.cos(a)*.22);c.add(s)}c.add(MS(new THREE.SphereGeometry(.045,8,6),gem,0,.38,.24));c.children[0].material.side=THREE.DoubleSide}
 {const g=acc.glasses,bk=new THREE.MeshStandardMaterial({color:0x0a0812,metalness:.6,roughness:.1,emissive:0x3a0a5a,emissiveIntensity:.5});g.add(MS(new THREE.BoxGeometry(.2,.1,.04),bk,-.12,.08,.36),MS(new THREE.BoxGeometry(.2,.1,.04),bk,.12,.08,.36),MS(new THREE.BoxGeometry(.6,.03,.03),bk,0,.11,.35))}
 {const g=acc.phones,pm=new THREE.MeshStandardMaterial({color:0x17151f,roughness:.4}),band=MS(new THREE.TorusGeometry(.38,.035,6,20,PI),pm,0,.02,0);g.add(band);for(const s of[-1,1]){const cup=MS(new THREE.CylinderGeometry(.13,.13,.08,14),trim,s*.37,0,0);cup.rotation.z=PI/2;g.add(cup)}}
 {const g=acc.cap,cm=new THREE.MeshStandardMaterial({color:0xff3ec8,roughness:.6});const top=MS(new THREE.SphereGeometry(.37,16,10,0,PI*2,0,PI/2),cm,0,.12,0);g.add(top);const v=MS(new THREE.BoxGeometry(.4,.03,.3),cm,0,.13,.4);g.add(v)}
 {const g=acc.cape,cm=new THREE.MeshStandardMaterial({color:0xd4143a,roughness:.7,side:THREE.DoubleSide});const p=MS(new THREE.PlaneGeometry(.75,1.05,1,4),cm,0,1.15,-.36);p.rotation.x=.12;g.add(p);g.add(MS(new THREE.TorusGeometry(.32,.05,6,18),gold,0,1.7,0));g.children[1].rotation.x=PI/2}
 head.add(acc.crown,acc.glasses,acc.phones,acc.cap);body.add(acc.cape);
 function skin(k){const s=SKINS.find(x=>x.id===k)||SKINS[0];fur.color.setHex(s.fur);furL.color.setHex(s.furL);jak.color.setHex(s.jak);trim.color.setHex(s.trim);trim.emissive.setHex(s.trim).multiplyScalar(.6);sole.color.setHex(s.sole||0xff3ec8);
  fur.metalness=s.metal?.75:0;fur.roughness=s.metal?.3:.75;for(const a in acc)acc[a].visible=!!(s.acc&&s.acc.includes(a))}
 skin(opts.skin||'moru');
 // ---------- Sargento Pipoca: cao-guarda de farda (persegue quando voce bate de lado) ----------
 const dog=new THREE.Group(),dB=new THREE.Group();dog.add(dB);scene.add(dog);dog.visible=false;
 {const tan=new THREE.MeshStandardMaterial({color:0xc8894a,roughness:.8}),tanL=new THREE.MeshStandardMaterial({color:0xf0d2a8,roughness:.8}),blue=new THREE.MeshStandardMaterial({color:0x1d3a8a,roughness:.55}),navy=new THREE.MeshStandardMaterial({color:0x0f1d4a,roughness:.5}),
   brn=new THREE.MeshStandardMaterial({color:0x6a3a1a,roughness:.8}),badge=gold;
  const tor=MS(new THREE.CapsuleGeometry(.36,.42,6,14),blue,0,1.2,0);tor.scale.set(1.05,1,.85);dB.add(tor);dB.add(MS(new THREE.BoxGeometry(.78,.09,.6),navy,0,.92,0));
  dB.add(MS(new THREE.CylinderGeometry(.07,.07,.02,5),badge,-.17,1.45,.3).rotateX(PI/2));
  const hd=new THREE.Group();hd.position.set(0,1.98,0);dB.add(hd);dog.userData.head=hd;
  hd.add(MS(new THREE.SphereGeometry(.34,20,16),tan));const sn=MS(new THREE.SphereGeometry(.2,14,10),tanL,0,-.1,.32);sn.scale.set(1,.8,1.6);hd.add(sn);hd.add(MS(new THREE.SphereGeometry(.085,10,8),black,0,-.04,.62));
  hd.add(MS(new THREE.SphereGeometry(.07,10,8),white,-.13,.08,.28),MS(new THREE.SphereGeometry(.07,10,8),white,.13,.08,.28));hd.add(MS(new THREE.SphereGeometry(.04,8,6),black,-.13,.08,.34),MS(new THREE.SphereGeometry(.04,8,6),black,.13,.08,.34));
  const tg=MS(new THREE.BoxGeometry(.12,.04,.14),pinkM,0,-.22,.36);tg.rotation.x=.4;hd.add(tg);
  for(const s of[-1,1]){const e=MS(new THREE.CapsuleGeometry(.12,.42,4,10),brn,s*.34,-.08,-.02);e.scale.z=.55;e.rotation.z=s*.28;hd.add(e)}
  const cap=new THREE.Group();cap.position.y=.28;hd.add(cap);cap.add(MS(new THREE.CylinderGeometry(.3,.27,.16,18),navy,0,.04,0),MS(new THREE.CylinderGeometry(.34,.34,.04,18),navy,0,.12,0));const vis=MS(new THREE.BoxGeometry(.4,.03,.22),black,0,-.03,.3);cap.add(vis);cap.add(MS(new THREE.CylinderGeometry(.06,.06,.02,6),badge,0,.06,.3).rotateX(PI/2));
  const dl=[],da=[];for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*.18,.92,0);l.add(limb(.12,.46,navy));const pw=MS(new THREE.SphereGeometry(.14,10,8),brn,0,-.78,.06);pw.scale.set(1,.7,1.3);l.add(pw);dB.add(l);dl.push(l);
   const a=new THREE.Group();a.position.set(s*.44,1.56,0);a.add(limb(.1,.4,blue));a.add(MS(new THREE.SphereGeometry(.11,10,8),tan,0,-.62,0));dB.add(a);da.push(a)}
  const tail=MS(new THREE.CapsuleGeometry(.06,.3,4,8),tan,0,1.0,-.38);tail.rotation.x=-.9;dB.add(tail);dog.userData.l=dl;dog.userData.a=da;dog.userData.tail=tail}
 const dogSh=new THREE.Mesh(new THREE.CircleGeometry(.55,16).rotateX(-PI/2),shadow.material);dogSh.position.y=.02;dog.add(dogSh);
 dog.rotation.y=PI;
 // ---------- estado ----------
 const S={alive:true,lane:0,from:0,x:0,y:0,vy:0,roll:0,speed:20,dist:0,notes:0,dance:0,mag:0,t:0,score:0,dead:0,started:false,best:opts.best||0,mult:1,chase:0,inv:0,stum:0,intro:0,caught:false,why:'',gnd:0};
 let spawnZ=-30,q=[],sc=0,dogZ=9,dogX=0,dogY=0;
 function reset(){for(const o of live.splice(0))free(o);Object.assign(S,{alive:true,lane:0,from:0,x:0,y:0,vy:0,roll:0,speed:20,dist:0,notes:0,dance:0,mag:0,t:0,score:0,dead:0,started:true,chase:0,inv:0,stum:0,intro:2.6,caught:false,why:'',gnd:0});
  sc=0;spawnZ=-40;q=[];body.rotation.set(0,0,0);bun.rotation.y=PI;body.position.set(0,0,0);dogZ=1.8;dogX=0;dog.visible=true;dB.rotation.set(0,0,0);dB.position.set(0,0,0)}
 // trilha de moedas; segue a altura dos obstaculos/rampa/bondinho da faixa
 function trail(l,z0,n,hf){for(let k=0;k<n;k++){const zz=z0-k*2.1;spawn('coin',l,zz,hf(zz))}}
 function row(z,gap){const d=Math.min(1,S.dist/3000);const lanes=[-1,0,1],types=lanes.map(()=>{const r=Math.random();return r<.2+d*.12?'bus':r<.38+d*.1?'low':r<.52+d*.08?'high':'none'});
  if(types.filter(t=>t==='bus').length>=3)types[Math.random()*3|0]='none';
  const ramps=[];lanes.forEach((l,i)=>{if(types[i]==='bus'&&Math.random()<.5)ramps.push(l)});
  if(!types.includes('none')&&!types.includes('low')&&!types.includes('high')&&!ramps.length)types[1]='none';
  lanes.forEach((l,i)=>{const t=types[i];if(t==='none')return;if(t==='bus'){spawn('bus',l,z-4);if(ramps.includes(l))spawn('ramp',l,z+.5+RAMP_L/2)}else spawn(t,l,z)});
  const n=Math.max(6,Math.min(16,Math.round(gap/2.1)));
  // trilha principal
  const fr=lanes.filter((l,i)=>types[i]!=='bus'),pref=ramps.length&&Math.random()<.55?pick(ramps):pick(fr.length?fr:[0]);const ti=types[lanes.indexOf(pref)];
  const pu=Math.random();if(pu<.05)spawn('disco',pref,z+9,1.3);else if(pu<.1)spawn('mag',pref,z+9,1.2);
  else{if(ti==='bus'){const zf=z+.5;trail(pref,z+RAMP_L+.5,n,zz=>zz>zf?RAMP_H*Math.min(1,(z+.5+RAMP_L-zz)/RAMP_L)+.8:zz>z-8.5?RAMP_H+.9:.9)}
   else trail(pref,z+9,n,zz=>ti==='low'&&Math.abs(zz-z)<3.2?2.5-Math.abs(zz-z)*.4:ti==='high'&&Math.abs(zz-z)<1.4?.5:.9)}
  // segunda trilha (mais moedas)
  if(Math.random()<.45){const o2=lanes.filter(l=>l!==pref&&types[lanes.indexOf(l)]!=='bus');if(o2.length){const l2=pick(o2),t2=types[lanes.indexOf(l2)];trail(l2,z-3,Math.round(n*.6),zz=>t2==='low'&&Math.abs(zz-z)<3.2?2.5-Math.abs(zz-z)*.4:t2==='high'&&Math.abs(zz-z)<1.4?.5:.9)}}
  // moedas em cima dos bondinhos sem rampa (premio pra quem pula direto)
  lanes.forEach((l,i)=>{if(types[i]==='bus'&&l!==pref&&Math.random()<.35)trail(l,z-.5,4,()=>RAMP_H+.9)})}
 const act=a=>{if(!S.alive)return;S.started=true;
  if(a==='L'||a==='R'){const nl=Math.max(-1,Math.min(1,S.lane+(a==='L'?-1:1)));if(nl!==S.lane){S.from=S.lane;S.lane=nl}}
  else if(a==='J'){if(S.y<=S.gnd+.02){S.vy=15;S.roll=0;if(opts.sfx)opts.sfx('jump')}}else if(a==='D'){if(S.y>S.gnd+.02)S.vy=-26;S.roll=.7;if(opts.sfx)opts.sfx('roll')}};
 // caixa de colisao de cada obstaculo (altura de baixo e de cima)
 const BOX={low:[0,1.0],high:[1.53,2.23],bus:[.05,RAMP_H]};
 function die(why){if(!S.alive)return;S.alive=false;S.dead=0;S.why=why;S.caught=why==='dog';if(S.score>S.best)S.best=S.score;if(opts.sfx)opts.sfx('crash');dog.visible=true;if(dogZ>6)dogZ=6;if(opts.over)opts.over(S.score,why,S.notes)}
 function update(dt){dt=Math.min(dt,.05);S.t+=dt;while(q.length)act(q.shift());
  const bt=S.t*2*PI*2.2;// batida da musica
  if(!S.started){// dancando no menu
   dog.visible=false;
   body.position.y=Math.abs(Math.sin(bt/2))*.25;body.rotation.y=Math.sin(bt/4)*.6;armL.rotation.set(-2.6+Math.sin(bt)*.5,0,.3);armR.rotation.set(Math.sin(bt)*.8,0,-.6);legL.rotation.x=Math.sin(bt)*.4;legR.rotation.x=-Math.sin(bt)*.4;earL.rotation.z=.18+Math.sin(bt)*.15;head.rotation.z=Math.sin(bt/2)*.15;
   bun.rotation.y=0;cam.position.set(0,2.2,4.6);cam.fov=66;cam.lookAt(0,1.6,0);bun.position.set(0,0,0);shadow.position.x=0;roadT.offset.y=(roadT.offset.y+dt*.05)%1;return}
  if(!S.alive){S.dead+=dt;dogAnim(dt);
   if(S.caught){const k=Math.min(1,S.dead*2.2);body.rotation.x=Math.min(1.5,S.dead*3);body.position.y=Math.max(-.2,S.y*(1-k)-.2*k);}
   else{body.rotation.x=Math.min(1.5,S.dead*4);body.position.y=Math.max(0,.6-S.dead*2)}armL.rotation.x=armR.rotation.x=-2.4;return}
  S.speed=Math.min(50,20+S.dist*.0085);const dz=S.speed*dt;S.dist+=dz;cam.fov=66+(S.speed-20)*.3;
  if(S.dance>0)S.dance-=dt;if(S.mag>0)S.mag-=dt;if(S.inv>0)S.inv-=dt;if(S.stum>0)S.stum-=dt;if(S.intro>0)S.intro-=dt;
  const ch0=S.chase>0;if(S.chase>0)S.chase-=dt;if(ch0&&S.chase<=0&&opts.lost)opts.lost();
  S.mult=S.dance>0?2:1;sc+=dz*S.mult;S.score=Math.floor(sc)+S.notes*10;
  roadT.offset.y=(roadT.offset.y+dz/220*14)%1;
  for(const b of builds){b.position.z+=dz;if(b.position.z>12)placeB(b,b.position.z-165,b.userData.s)}
  for(const a of arcs){a.position.z+=dz;if(a.position.z>10)a.position.z-=168}
  const d=Math.min(1,S.dist/3000),gap=Math.max(17,S.speed*(1.05-d*.3));
  spawnZ+=dz;while(spawnZ>-140){row(spawnZ,gap);spawnZ-=gap}
  S.x+=(S.lane*LW-S.x)*Math.min(1,dt*15);
  // chao embaixo de mim: pista, rampa, topo do bondinho ou da barreira
  let gnd=0;for(const o of live){if(o.type==='coin'||o.type==='disco'||o.type==='mag'||o.hit)continue;if(Math.abs(o.px-S.x)>1.0)continue;const hl=o.len/2+.5;if(Math.abs(o.z)>hl)continue;
   if(o.type==='ramp'){const h=RAMP_H*Math.max(0,Math.min(1,(o.z+RAMP_L/2)/(RAMP_L-.7)));if(S.y>=h-.9)gnd=Math.max(gnd,h)}
   else{const top=BOX[o.type][1];if(S.y>=top-.45)gnd=Math.max(gnd,top)}}
  S.vy-=40*dt;S.y+=S.vy*dt;if(S.y<=gnd){if(S.vy<0||S.y<gnd)S.y=gnd;if(S.vy<0)S.vy=0}S.gnd=gnd;if(S.roll>0)S.roll-=dt;
  const roll=S.roll>0&&S.y<S.gnd+.3,ph0=S.y+.05,ph1=S.y+(roll?.9:1.9),moving=Math.abs(S.lane*LW-S.x)>.3;
  for(let i=live.length-1;i>=0;i--){const o=live[i];o.z+=dz;
   if(o.type==='coin'||o.type==='disco'||o.type==='mag'){o.m.rotation.y+=dt*4;
    if(S.mag>0&&o.type==='coin'&&!o.hit&&o.z>-16&&o.z<2){const k=Math.min(1,dt*9);o.px+=(S.x-o.px)*k;o.y+=(S.y+1-o.y)*k;o.z+=(0-o.z)*k*.5}}
   o.m.position.set(o.px,o.y,o.z);
   if(o.z-o.len/2>8){free(o);live.splice(i,1);continue}
   if(o.hit)continue;const dx=Math.abs(o.px-S.x);
   if(o.type==='coin'||o.type==='disco'||o.type==='mag'){if(dx<.95&&Math.abs(o.z)<1&&o.y>ph0-.6&&o.y<ph1+.5){o.hit=true;o.m.visible=false;if(o.type==='coin'){S.notes+=S.mult;if(opts.sfx)opts.sfx('coin')}else if(o.type==='disco'){S.dance=7;if(opts.sfx)opts.sfx('power')}else{S.mag=10;if(opts.sfx)opts.sfx('power')}}continue}
   if(o.type==='ramp')continue;
   if(dx>1.05||o.z+o.len/2<-.4||o.z-o.len/2>.4)continue;
   const bx=BOX[o.type];if(ph1<=bx[0]||ph0>=bx[1]-.04)continue;// passou por cima/por baixo
   if(S.dance>0){o.hit=true;o.m.visible=false;if(opts.sfx)opts.sfx('smash');continue}
   const side=o.lane!==S.lane||(moving&&S.from!==o.lane);
   if(!side){die('front');break}
   if(S.inv>0)continue;
   if(S.chase>0){die('dog');break}
   // batida de lado: volta pra faixa de antes, tropeca e o Sargento Pipoca comeca a perseguir
   if(o.lane===S.lane){S.lane=S.from;S.from=o.lane}S.inv=.7;S.stum=.45;S.chase=8;if(opts.sfx)opts.sfx('bump');if(opts.chase)opts.chase()}
  dogAnim(dt);
  // animacao: corrida com ginga de danca
  const ph=S.t*S.speed*.42;bun.position.set(S.x,S.y,0);shadow.position.set(S.x,S.gnd+.02,0);shadow.scale.setScalar(Math.max(.4,1-(S.y-S.gnd)*.15));
  if(roll){body.position.y=-.55;body.rotation.x=-.9;legL.rotation.x=legR.rotation.x=-1.8;armL.rotation.x=armR.rotation.x=-2;body.rotation.y=0}
  else if(S.y>S.gnd+.05){body.position.y=0;body.rotation.x=-.15;legL.rotation.x=-.9;legR.rotation.x=.6;armL.rotation.set(-2.7,0,.2);armR.rotation.set(-2.7,0,-.2);body.rotation.y=S.dance>0?S.t*14:0}
  else{body.position.y=Math.abs(Math.sin(ph))*.12;body.rotation.x=.12;legL.rotation.x=Math.sin(ph)*1.0;legR.rotation.x=-Math.sin(ph)*1.0;armL.rotation.set(-Math.sin(ph)*1.1,0,.15);armR.rotation.set(Math.sin(ph)*1.1,0,-.15);body.rotation.y=S.dance>0?Math.sin(bt)*.5:Math.sin(ph)*.08}
  if(S.stum>0){body.rotation.z=Math.sin(S.stum*30)*.25;armL.rotation.z=1.2;armR.rotation.z=-1.2}else body.rotation.z=0;
  bun.rotation.z=(S.lane*LW-S.x)*-.12;earL.rotation.z=.18+Math.sin(ph*2)*.12;earR.rotation.x=Math.sin(ph*2+1)*.2;head.rotation.z=Math.sin(bt)*.06;
  if(acc.cape.visible)acc.cape.children[0].rotation.x=.25+Math.sin(ph*2)*.12+Math.min(.5,S.speed*.01);
  discoM.emissive.setHSL((S.t*.4)%1,.8,.45);pinkL.color.setHSL(S.dance>0?(S.t*2)%1:.88,.9,.6);pinkL.position.set(S.x,3+S.y,2);
  cam.position.set(S.x*.55,4.3+S.y*.45,7.6);cam.lookAt(S.x*.75,1.3+S.y*.4,-7)}
 // o cao corre atras (perto quando persegue, some quando despista), e pula em cima quando pega
 function dogAnim(dt){const near=!S.alive?(S.caught?.9:1.9):S.chase>0?(S.chase<2?3+(2-S.chase)*3:3):S.intro>0?1.9+(2.6-S.intro)*.4:12;
  dogZ+=(near-dogZ)*Math.min(1,dt*(S.alive?2.2:6));const sd=S.x>0?-1:S.x<0?1:-1;dogX+=((S.x+(S.alive?sd*1.05:0))-dogX)*Math.min(1,dt*6);
  dog.visible=dogZ<8;if(!dog.visible)return;const run=S.t*14;dog.position.set(dogX,0,dogZ);dog.scale.setScalar(.78);
  if(!S.alive&&S.caught&&S.dead>.15){const k=Math.min(1,(S.dead-.15)*3);dog.position.y=Math.sin(k*PI)*1.6+k*.2;dB.rotation.x=-k*.8;for(const a of dog.userData.a)a.rotation.x=-2.6}
  else{dog.position.y=Math.abs(Math.sin(run))*.12;dB.rotation.x=.18;dog.userData.l[0].rotation.x=Math.sin(run)*1.1;dog.userData.l[1].rotation.x=-Math.sin(run)*1.1;dog.userData.a[0].rotation.x=-Math.sin(run)*1.2-(S.alive?.6:0);dog.userData.a[1].rotation.x=Math.sin(run)*1.2-(S.alive?1.8:0)}
  dog.userData.tail.rotation.z=Math.sin(S.t*18)*.6;dog.userData.head.rotation.z=Math.sin(run*.5)*.1;dogSh.visible=true}
 return{scene,cam,update,input:a=>q.push(a),reset,S,skin,live,_sp:spawn,_k:{bun,body,head,armL,armR,legL,legR,earL,earR,shadow,mkBus,makers,road,roadT,builds,arcs,dog,pinkL,bMats,bGeo,acc,LW,sws,placeB}}}
export const SKINS=[
 {id:'moru',n:'Moru',p:0,fur:0x7d45e8,furL:0xcdb6ff,jak:0x17151f,trim:0x3cf0ff},
 {id:'neon',n:'Moru Neon',p:300,fur:0x1fd3c8,furL:0xbff8ff,jak:0x24103a,trim:0xff3ec8,sole:0x3cf0ff},
 {id:'chiclete',n:'Moru Chiclete',p:500,fur:0xff7ac8,furL:0xffd6ee,jak:0xffffff,trim:0xff3ec8,acc:['cap']},
 {id:'dj',n:'DJ Moru',p:900,fur:0x7d45e8,furL:0xcdb6ff,jak:0x0a0812,trim:0x7dff5c,acc:['phones','glasses'],sole:0x7dff5c},
 {id:'noite',n:'Moru Meia-Noite',p:1200,fur:0x2a2638,furL:0x7a7690,jak:0x0a0812,trim:0xff3ec8,acc:['glasses']},
 {id:'ouro',n:'Moru de Ouro',p:2000,fur:0xffc83a,furL:0xfff0b0,jak:0x3a2a00,trim:0xffe07a,metal:1,sole:0xffc83a},
 {id:'rei',n:'Rei Moru',p:3500,fur:0x7d45e8,furL:0xcdb6ff,jak:0x5a0a2a,trim:0xffc83a,acc:['crown','cape'],sole:0xffc83a}];

/* =====================================================================================
   SUPER FIGHTERS (2D, canvas em alta resolucao, nada pixelado)
   Heroi: Bolt (lutador-raposa laranja com faixa na cabeca). Inimigos: Gosma, Morcego Neon, Espinhudo.
   Poderes: pulo duplo, dash que machuca, pisao no chao (seta pra baixo no ar), bola de fogo (orbe vermelho), combos.
   ===================================================================================== */
export function makeFighters(opts={}){
 const TS=48,rnd=(a,b)=>a+Math.random()*(b-a);
 const S={hp:3,gems:0,stage:1,score:0,combo:0,comboT:0,best:opts.best||0,over:false,won:0,t:0,fire:0,msg:'',msgT:0,started:false};
 let L=null,P=null,E=[],G=[],FX=[],SH=[],cam={x:0,y:0},shake=0;const K=new Set();
 function gen(stage){const W=150+stage*30,H=14,grid=[];for(let y=0;y<H;y++)grid.push(new Uint8Array(W));let gy=10;
  for(let x=0;x<W;x++){if(x>8&&x<W-10&&Math.random()<.08+stage*.01){const gap=2+(Math.random()*2|0);x+=gap;if(x>=W)break}
   if(Math.random()<.18)gy=Math.max(6,Math.min(11,gy+(Math.random()<.5?-1:1)));for(let y=gy;y<H;y++)grid[y][x]=y===gy?1:2;
   if(x%11===5&&Math.random()<.7){const py=gy-3-(Math.random()*2|0),pw=3+(Math.random()*3|0);for(let k=0;k<pw&&x+k<W;k++)grid[py][x+k]=3}}
  for(let y=0;y<H;y++){grid[y][0]=2}const ens=[],gems=[];
  for(let x=14;x<W-12;x+=5+(Math.random()*5|0)){let y=0;while(y<H&&!grid[y][x])y++;if(y>=H)continue;const r=Math.random(),t=r<.45?'slime':r<.75?'bat':'spike';ens.push({t,x:x*TS+TS/2,y:t==='bat'?(y-3)*TS:y*TS-20,vx:t==='bat'?0:(Math.random()<.5?-1:1)*(60+stage*10),vy:0,hp:t==='spike'?2:1,base:(y-3)*TS,ph:Math.random()*6,dead:0})}
  for(let x=6;x<W-8;x+=3){if(Math.random()<.45){let y=0;while(y<H&&!grid[y][x])y++;if(y<H)gems.push({x:x*TS+TS/2,y:(y-1.4-(Math.random()<.3?1.5:0))*TS,got:0,orb:Math.random()<.04})}}
  let fy=0;while(fy<H&&!grid[fy][W-5])fy++;return{W,H,grid,ens,gems,flag:{x:(W-5)*TS,y:fy*TS}}}
 function solid(px,py){const x=Math.floor(px/TS),y=Math.floor(py/TS);if(x<0||x>=L.W)return true;if(y<0)return false;if(y>=L.H)return false;return L.grid[y][x]>0}
 function plat(px,py){const x=Math.floor(px/TS),y=Math.floor(py/TS);if(x<0||x>=L.W||y<0||y>=L.H)return 0;return L.grid[y][x]}
 function start(stage){L=gen(stage);E=L.ens;G=L.gems;FX=[];SH=[];P={x:3*TS,y:4*TS,vx:0,vy:0,w:30,h:40,on:false,jumps:0,face:1,dash:0,dashCd:0,inv:0,pound:0,anim:0};S.stage=stage;S.started=true;say(stage===1?'FASE 1 · VAI, BOLT!':'FASE '+stage+'!')}
 function reset(st){Object.assign(S,{hp:3,gems:0,score:0,combo:0,comboT:0,over:false,won:0,fire:0});start(st||1)}
 function say(t){S.msg=t;S.msgT=2}
 function burst(x,y,c,n,sp){for(let i=0;i<(n||10);i++){const a=Math.random()*6.28,v=rnd(60,sp||260);FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:rnd(.4,.8),c,r:rnd(2,5)})}}
 function pop(x,y,t,c){FX.push({x,y,vx:0,vy:-70,t:1,c,txt:t})}
 function kill(e,how){e.dead=1;S.combo++;S.comboT=2.2;const m=Math.min(8,S.combo);S.score+=100*m;burst(e.x,e.y,e.t==='bat'?'#3cf0ff':e.t==='spike'?'#ff8a3c':'#7dff5c',16);pop(e.x,e.y-20,S.combo>1?'COMBO x'+m:'+100','#ffd23f');shake=.18;if(opts.sfx)opts.sfx('smash')}
 function hurt(){if(P.inv>0)return;S.hp--;P.inv=1.6;P.vy=-380;P.vx=-P.face*260;shake=.35;S.combo=0;if(opts.sfx)opts.sfx('crash');if(S.hp<=0){S.over=true;if(S.score>S.best)S.best=S.score;if(opts.over)opts.over(S.score)}}
 const act=a=>{if(!S.started||S.over)return;if(a==='J'){if(P.on||P.jumps<2){P.vy=-640;P.jumps++;P.on=false;burst(P.x,P.y+20,'#fff',6,120);if(opts.sfx)opts.sfx('jump')}}
  else if(a==='X'){if(P.dashCd<=0){P.dash=.22;P.dashCd=.55;P.vy=Math.min(P.vy,0)*.2;burst(P.x,P.y,'#ffb040',8,160);if(opts.sfx)opts.sfx('roll')}}
  else if(a==='D'){if(!P.on){P.pound=1;P.vy=900}}
  else if(a==='F'){if(S.fire>0){SH.push({x:P.x+P.face*20,y:P.y-4,vx:P.face*620,t:1.2});if(opts.sfx)opts.sfx('power')}}};
 function update(dt){dt=Math.min(dt,.033);S.dt=dt;S.t+=dt;if(S.msgT>0)S.msgT-=dt;if(!S.started||S.over||!L)return;
  if(S.comboT>0){S.comboT-=dt;if(S.comboT<=0)S.combo=0}if(S.fire>0)S.fire-=dt;
  const dir=(K.has('R')?1:0)-(K.has('L')?1:0);if(dir)P.face=dir;
  if(P.dash>0){P.dash-=dt;P.vx=P.face*760;P.vy=0}else{P.vx+=(dir*330-P.vx)*Math.min(1,dt*(P.on?14:6));P.vy=Math.min(1100,P.vy+1700*dt)}
  P.dashCd-=dt;P.inv-=dt;P.anim+=Math.abs(P.vx)*dt*.03;
  // colisao com o mapa (eixo x, depois y)
  let nx=P.x+P.vx*dt;const hw=P.w/2,hh=P.h/2;
  if(P.vx>0&&(solidS(nx+hw,P.y-hh+4)||solidS(nx+hw,P.y+hh-4))){nx=Math.floor((nx+hw)/TS)*TS-hw-.01;P.vx=0}
  if(P.vx<0&&(solidS(nx-hw,P.y-hh+4)||solidS(nx-hw,P.y+hh-4))){nx=Math.floor((nx-hw)/TS+1)*TS+hw+.01;P.vx=0}P.x=nx;
  let ny=P.y+P.vy*dt;P.on=false;
  if(P.vy>=0){const fy=ny+hh;for(const sx of[P.x-hw+3,P.x+hw-3]){const t=plat(sx,fy),top=Math.floor(fy/TS)*TS;if(t&&(t!==3||P.y+hh<=top+6)){ny=top-hh;P.vy=0;P.on=true;P.jumps=0;if(P.pound){P.pound=0;shake=.3;burst(P.x,P.y+hh,'#c8b0ff',14,240);for(const e of E)if(!e.dead&&Math.abs(e.x-P.x)<130&&Math.abs(e.y-P.y)<80)kill(e)}if(S.comboT<=0)S.combo=0;break}}}
  else{if(solidS(P.x-hw+3,ny-hh)||solidS(P.x+hw-3,ny-hh)){ny=Math.floor((ny-hh)/TS+1)*TS+hh;P.vy=0}}
  P.y=ny;if(P.y>L.H*TS+200){P.inv=0;hurt();if(!S.over){P.x=Math.max(3*TS,P.x-6*TS);P.y=1*TS;P.vy=0;P.vx=0;P.inv=1.6}}
  // inimigos
  for(const e of E){if(e.dead){e.dead+=dt;continue}if(Math.abs(e.x-P.x)>900)continue;e.ph+=dt;
   if(e.t==='bat'){e.y=e.base+Math.sin(e.ph*2)*40;e.x+=Math.sign(P.x-e.x)*60*dt}
   else{e.vy=Math.min(900,e.vy+1600*dt);let ex=e.x+e.vx*dt;const fr=plat(ex+Math.sign(e.vx)*16,e.y+20+4),wl=solidS(ex+Math.sign(e.vx)*18,e.y);if(!fr||wl&&wl!==3){e.vx*=-1;ex=e.x}e.x=ex;let ey=e.y+e.vy*dt;if(plat(e.x,ey+20)){ey=Math.floor((ey+20)/TS)*TS-20;e.vy=0}e.y=ey}
   const dx=P.x-e.x,dy=P.y-e.y;if(Math.abs(dx)<34&&Math.abs(dy)<40){
    if(P.dash>0||P.pound){kill(e);continue}
    if(P.vy>60&&dy<-8&&e.t!=='spike'){kill(e);P.vy=-520;P.jumps=1;continue}
    hurt()}}
  for(const s of SH){s.x+=s.vx*dt;s.t-=dt;FX.push({x:s.x,y:s.y,vx:0,vy:0,t:.2,c:'#ff8a3c',r:6});for(const e of E)if(!e.dead&&Math.abs(e.x-s.x)<30&&Math.abs(e.y-s.y)<34){e.hp--;s.t=0;if(e.hp<=0)kill(e)}if(solidS(s.x,s.y))s.t=0}
  SH=SH.filter(s=>s.t>0);
  for(const g of G)if(!g.got&&Math.abs(g.x-P.x)<30&&Math.abs(g.y-P.y)<36){g.got=1;if(g.orb){S.fire=20;say('PODER DE FOGO! (Z ou F)');burst(g.x,g.y,'#ff4a2a',20)}else{S.gems++;S.score+=10*Math.max(1,Math.min(8,S.combo));burst(g.x,g.y,'#3cf0ff',6,140)}if(opts.sfx)opts.sfx(g.orb?'power':'coin')}
  for(const f of FX){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=(f.txt?0:600)*dt;f.t-=dt}FX=FX.filter(f=>f.t>0);
  if(P.x>L.flag.x){S.score+=500*S.stage;if(opts.sfx)opts.sfx('power');start(S.stage+1)}
  if(shake>0)shake-=dt}
 const solidS=(x,y)=>{const t=plat(x,y);return t&&t!==3?t:0};
 // ---------------- desenho ----------------
 function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
 function hero(g,x,y,face,t,st){g.save();g.translate(x,y);g.scale(face,1);const run=Math.sin(t*1.6),air=!P.on;
  // cachecol voando
  g.strokeStyle='#ff2b4a';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-4,-8);g.quadraticCurveTo(-22,-10+Math.sin(S.t*14)*5,-34,-4+Math.sin(S.t*12)*7);g.stroke();
  g.fillStyle='#1d1230';const lg=air?0:run*6;rr(g,-11+lg*.4,10,9,14,4);g.fill();rr(g,2-lg*.4,10,9,14,4);g.fill();
  g.fillStyle='#ffffff';rr(g,-13+lg*.4,20,13,6,3);g.fill();rr(g,1-lg*.4,20,13,6,3);g.fill();
  const bg=g.createLinearGradient(0,-26,0,16);bg.addColorStop(0,'#ffb347');bg.addColorStop(1,'#ff6a1a');g.fillStyle=bg;g.beginPath();g.ellipse(0,-2,17,19,0,0,7);g.fill();
  g.fillStyle='#fff3e0';g.beginPath();g.ellipse(4,4,9,10,0,0,7);g.fill();
  g.fillStyle='#ff8a2a';g.beginPath();g.moveTo(-12,-14);g.lineTo(-16,-34);g.lineTo(-3,-19);g.fill();g.beginPath();g.moveTo(4,-18);g.lineTo(10,-36);g.lineTo(14,-15);g.fill();
  g.fillStyle='#ff2b4a';rr(g,-16,-16,33,6,3);g.fill();
  g.fillStyle='#fff';g.beginPath();g.ellipse(7,-7,6,7,0,0,7);g.fill();g.fillStyle='#1a1020';g.beginPath();g.ellipse(9,-6,3,4.5,0,0,7);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(10,-8,1.3,0,7);g.fill();
  g.strokeStyle='#5a1a0a';g.lineWidth=2;g.beginPath();g.arc(12,3,4,0,Math.PI*.9);g.stroke();
  g.fillStyle='#ffb347';const ar=st.dash>0?-1.2:air?-.8:run*.6;g.save();g.translate(12,0);g.rotate(ar);rr(g,-4,0,8,14,4);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,15,5,0,7);g.fill();g.restore();
  g.restore()}
 function enemy(g,e){g.save();g.translate(e.x,e.y);if(e.dead){g.globalAlpha=Math.max(0,1-e.dead*3);g.scale(1+e.dead*2,1-e.dead*2)}
  if(e.t==='slime'){const sq=1+Math.sin(e.ph*8)*.08;g.scale(sq,2-sq);const gr=g.createRadialGradient(-6,-8,2,0,0,24);gr.addColorStop(0,'#c8ff9a');gr.addColorStop(1,'#2fb84a');g.fillStyle=gr;g.beginPath();g.moveTo(-22,18);g.quadraticCurveTo(-24,-16,0,-18);g.quadraticCurveTo(24,-16,22,18);g.closePath();g.fill();
   g.fillStyle='#fff';g.beginPath();g.arc(-7,-3,5,0,7);g.arc(7,-3,5,0,7);g.fill();g.fillStyle='#123';g.beginPath();g.arc(-6,-2,2.4,0,7);g.arc(8,-2,2.4,0,7);g.fill()}
  else if(e.t==='bat'){const fl=Math.sin(e.ph*18)*.7;g.fillStyle='#2a1450';for(const s of[-1,1]){g.save();g.scale(s,1);g.rotate(fl*.5);g.beginPath();g.moveTo(6,0);g.quadraticCurveTo(26,-18,36,-2);g.quadraticCurveTo(26,0,22,8);g.quadraticCurveTo(14,2,6,6);g.fill();g.restore()}
   const gr=g.createRadialGradient(0,0,2,0,0,14);gr.addColorStop(0,'#8a5aff');gr.addColorStop(1,'#3a1a8a');g.fillStyle=gr;g.beginPath();g.arc(0,0,13,0,7);g.fill();g.shadowColor='#3cf0ff';g.shadowBlur=10;g.fillStyle='#3cf0ff';g.beginPath();g.arc(-5,-2,3,0,7);g.arc(5,-2,3,0,7);g.fill();g.shadowBlur=0}
  else{const gr=g.createRadialGradient(-5,-6,2,0,0,22);gr.addColorStop(0,'#ffb46a');gr.addColorStop(1,'#c0401a');g.fillStyle='#ffe0c0';for(let i=0;i<9;i++){const a=-Math.PI+i*Math.PI/8;g.beginPath();g.moveTo(Math.cos(a-.2)*16,Math.sin(a-.2)*16);g.lineTo(Math.cos(a)*30,Math.sin(a)*30);g.lineTo(Math.cos(a+.2)*16,Math.sin(a+.2)*16);g.fill()}
   g.fillStyle=gr;g.beginPath();g.ellipse(0,2,20,18,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-6,0,4,0,7);g.arc(6,0,4,0,7);g.fill();g.fillStyle='#200';g.beginPath();g.arc(-5,1,2,0,7);g.arc(7,1,2,0,7);g.fill();g.strokeStyle='#400';g.lineWidth=2;g.beginPath();g.moveTo(-10,-6);g.lineTo(-2,-3);g.moveTo(10,-6);g.lineTo(2,-3);g.stroke()}
  g.restore()}
 const bgC={};function bg(g,W,H){const k=W+'x'+H;if(!bgC[k]){const c=document.createElement('canvas');c.width=W;c.height=H;const b=c.getContext('2d');const gr=b.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1b0a3a');gr.addColorStop(.55,'#5a1a7a');gr.addColorStop(1,'#ff8a5a');b.fillStyle=gr;b.fillRect(0,0,W,H);
   const sg=b.createRadialGradient(W*.7,H*.42,10,W*.7,H*.42,W*.35);sg.addColorStop(0,'rgba(255,230,170,.95)');sg.addColorStop(.25,'rgba(255,150,120,.5)');sg.addColorStop(1,'rgba(255,100,160,0)');b.fillStyle=sg;b.fillRect(0,0,W,H);
   for(let i=0;i<90;i++){b.fillStyle=`rgba(255,255,255,${Math.random()*.7})`;b.fillRect(Math.random()*W,Math.random()*H*.45,1.5,1.5)}bgC[k]=c}g.drawImage(bgC[k],0,0)}
 function hills(g,W,H,par,col,amp,base,seed){g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+20;x+=20){const wx=x+cam.x*par;g.lineTo(x,H*base-Math.sin(wx*.004+seed)*amp-Math.sin(wx*.011+seed*2)*amp*.4)}g.lineTo(W,H);g.fill()}
 function city(g,W,H,par){const off=(cam.x*par)%60;for(let x=-60;x<W+60;x+=60){const i=Math.floor((x+cam.x*par)/60),h=60+((i*9301+49297)%233280)/233280*120;g.fillStyle='#22103a';g.fillRect(x-off,H*.72-h,52,h+H);g.fillStyle='rgba(255,200,120,.55)';for(let y=H*.72-h+8;y<H*.72;y+=14)for(let xx=6;xx<46;xx+=12)if(((i*7+y*3+xx)|0)%5<2)g.fillRect(x-off+xx,y,6,7)}}
 function draw(g,W,H){g.save();const sc=H/(10.5*TS);// escala: sempre ~9.5 blocos de altura
  bg(g,W,H);hills(g,W,H,.15,'#3a1460',40,.62,1);city(g,W,H,.3);hills(g,W,H,.45,'#2a0c46',30,.8,4);
  if(!L){g.restore();return}
  const vw=W/sc,vh=H/sc,vu=vh*.78;const cf=1-Math.exp(-(S.dt||.016)*9);S.dt=0;cam.x+=((P.x-vw*.4)-cam.x)*cf;cam.y+=((P.y-vu*.55)-cam.y)*cf;cam.x=Math.max(0,Math.min(L.W*TS-vw,cam.x));cam.y=Math.max(-vh*.3,Math.min(L.H*TS-vu,cam.y));
  const sx=shake>0?(Math.random()-.5)*shake*30:0,sy=shake>0?(Math.random()-.5)*shake*30:0;g.scale(sc,sc);g.translate(-cam.x+sx,-cam.y+sy);
  const x0=Math.max(0,Math.floor(cam.x/TS)-1),x1=Math.min(L.W,Math.ceil((cam.x+vw)/TS)+1);
  for(let y=0;y<L.H;y++)for(let x=x0;x<x1;x++){const t=L.grid[y][x];if(!t)continue;const px=x*TS,py=y*TS;
   if(t===3){const gr=g.createLinearGradient(0,py,0,py+16);gr.addColorStop(0,'#c8a0ff');gr.addColorStop(1,'#6a3ab8');g.fillStyle=gr;rr(g,px+1,py,TS-2,16,6);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(px+4,py+2,TS-8,3);continue}
   const gr=g.createLinearGradient(0,py,0,py+TS);gr.addColorStop(0,'#3a2458');gr.addColorStop(1,'#24163a');g.fillStyle=gr;g.fillRect(px,py,TS+.5,TS+.5);
   g.fillStyle='rgba(255,255,255,.04)';g.fillRect(px+6,py+14,10,6);g.fillRect(px+26,py+30,12,5);
   if(t===1){const tg=g.createLinearGradient(0,py-2,0,py+14);tg.addColorStop(0,'#7dff9a');tg.addColorStop(1,'#1f9a5a');g.fillStyle=tg;rr(g,px-1,py-3,TS+2,14,6);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(px+4,py-1,TS-8,3);
    if((x*7)%5===0){g.fillStyle='#ff6ad8';g.beginPath();g.arc(px+12,py-5,3.5,0,7);g.fill()}}}
  {const yb=L.H*TS;if(cam.y+vh>yb){const gr=g.createLinearGradient(0,yb,0,yb+vh*.3);gr.addColorStop(0,'#24163a');gr.addColorStop(1,'#120a20');g.fillStyle=gr;g.fillRect(cam.x-10,yb,vw+20,vh)}}
  // bandeira/portal do fim da fase
  {const f=L.flag;g.save();g.translate(f.x,f.y);g.strokeStyle='#ddd';g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.lineTo(0,-130);g.stroke();g.fillStyle='#ff3ec8';g.beginPath();g.moveTo(0,-130);g.quadraticCurveTo(40,-120+Math.sin(S.t*6)*6,70,-112);g.lineTo(0,-94);g.fill();g.restore()}
  for(const gm of G){if(gm.got)continue;const b=Math.sin(S.t*4+gm.x)*4;g.save();g.translate(gm.x,gm.y+b);if(gm.orb){g.shadowColor='#ff4a2a';g.shadowBlur=18;const gr=g.createRadialGradient(-3,-3,1,0,0,13);gr.addColorStop(0,'#fff0c0');gr.addColorStop(1,'#ff2a1a');g.fillStyle=gr;g.beginPath();g.arc(0,0,12,0,7);g.fill()}
   else{g.rotate(S.t*2);g.shadowColor='#3cf0ff';g.shadowBlur=12;g.fillStyle='#7af6ff';g.beginPath();g.moveTo(0,-11);g.lineTo(9,0);g.lineTo(0,11);g.lineTo(-9,0);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.moveTo(0,-11);g.lineTo(4,-2);g.lineTo(0,0);g.fill()}g.restore()}
  for(const e of E)if(e.dead<.4&&Math.abs(e.x-cam.x-vw/2)<vw)enemy(g,e);
  for(const s of SH){g.shadowColor='#ff6a2a';g.shadowBlur=20;g.fillStyle='#ffd080';g.beginPath();g.arc(s.x,s.y,9,0,7);g.fill();g.shadowBlur=0}
  if(P.dash>0){g.globalAlpha=.35;hero(g,P.x-P.face*24,P.y,P.face,P.anim,P);hero(g,P.x-P.face*48,P.y,P.face,P.anim,P);g.globalAlpha=1}
  if(!(P.inv>0&&(S.t*20|0)%2))hero(g,P.x,P.y,P.face,P.anim,P);
  if(S.fire>0){g.strokeStyle=`rgba(255,90,40,${.4+Math.sin(S.t*10)*.2})`;g.lineWidth=3;g.beginPath();g.arc(P.x,P.y,30,0,7);g.stroke()}
  for(const f of FX){g.globalAlpha=Math.max(0,Math.min(1,f.t*2));if(f.txt){g.font='900 20px system-ui,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#1a0630';g.strokeText(f.txt,f.x,f.y);g.fillStyle=f.c;g.fillText(f.txt,f.x,f.y)}else{g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()}}g.globalAlpha=1;
  g.restore()}
 return{update,draw,reset,input:a=>act(a),keys:K,S}}
