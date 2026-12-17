// "Nino: Caminho de Casa" - aventura 3D original do Neon Station.
// Um gato se perde do outro lado da cidade e volta pra casa pulando por 6 fases, achando as coisas da dona (Lia) pelo caminho.
// Tudo feito aqui: modelos de primitivas, fases geradas por semente (sempre iguais), colisao por caixas.
import * as THREE from 'three';

const rng=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const SKINS={nino:{n:'Nino',body:0x8b8790,belly:0xd8d2c8,eye:0x7dff5c,stripe:0x5a5660},blue:{n:'Blue',body:0xe4e4e8,head:0xcfcfd4,belly:0xffffff,eye:0x3cf0ff,eye2:0x3ea0ff,stripe:0xe4e4e8,ear:0xff3ec8,ear2:0xb56cff,tail:0x141418}};
// fases: k = tipos de trecho liberados; it = coisas da Lia (3 por fase)
const LV=[
 {n:'O Porto',sky:0x0a1838,plat:0x4a5a6e,acc:0x3cf0ff,kill:-5,gnd:0x06223a,water:1,seg:74,seed:101,k:['gap','gap','stairs','drop','boxes','beam','zig'],cols:[0xc0392b,0x2c6fbb,0xe67e22,0x27ae60,0x4a5a6e],
  it:[['🧣','Cachecol azul','O cachecol que a Lia usava no inverno. Ainda tem o cheirinho dela.'],['🐟','Chaveiro de peixinho','O chaveiro que ela balançava pra {C} brincar. Ela deve ter passado por aqui!'],['🧸','Ratinho de pano','O brinquedo favorito de {C}. A Lia costurou a orelha dele duas vezes.']],
  intro:'{C} dormiu numa caixa de entrega e acordou no porto, do outro lado da cidade. Hora de voltar pra casa!'},
 {n:'Mercado Noturno',sky:0x1a0828,plat:0x6a4a3a,acc:0xffb03c,kill:-6,gnd:0x1a1018,seg:82,seed:202,k:['gap','stairs','boxes','bounce','crumble','zig','drop','beam'],cols:[0x8a5a3a,0x6a4a3a,0x9a6a4a,0x5a3a2a],
  it:[['📷','Foto polaroid','Uma foto dos dois no sofá. Atrás tá escrito: "meu parceirinho".'],['🎧','Fone de ouvido','O fone rosa da Lia. Ela cantava alto e {C} miava junto.'],['🍪','Pacote de petisco','O petisco de salmão! Ela sempre trazia do mercado no sábado.']],
  intro:'O cheiro da Lia leva até o mercado da noite. Cuidado com as barracas que despencam!'},
 {n:'Telhados do Centro',sky:0x0c0626,plat:0x3a3448,acc:0xff3ec8,kill:-14,gnd:0x0a0812,seg:88,seed:303,k:['gap','beam','zig','drone','stairs','drop','bounce','boxes'],cols:[0x3a3448,0x4a4058,0x2e2a3a],
  it:[['📒','Caderno de desenhos','Cheio de desenhos de {C} dormindo. A Lia desenha muito bem.'],['🧤','Luva de lã','Uma luva perdida. Ela sempre esquecia uma.'],['🎫','Bilhete do bonde','"Linha 7 - Torre Neon". É ali que a Lia mora!']],
  intro:'Lá de cima dá pra ver a Torre Neon. Os drones de entrega patrulham os telhados: não deixa eles te pegarem!'},
 {n:'A Obra',sky:0x24140a,plat:0xc89a3a,acc:0xffd23f,kill:-10,gnd:0x140c06,seg:92,seed:404,k:['gap','move','lift','crumble','beam','stairs','boxes','zig'],cols:[0xc89a3a,0xb8862a,0xd8aa4a],
  it:[['🧶','Novelo de lã','Um novelo azul, igual ao que ela usa pra tricotar.'],['☂️','Guarda-chuva amarelo','O guarda-chuva da Lia! Ela deve ter procurado {C} na chuva.'],['📱','Capinha de celular','A capinha com o desenho de um gato. Ele sabe que é dela.']],
  intro:'Uma obra no meio do caminho. As plataformas se mexem e algumas vigas tão soltas!'},
 {n:'Linha do Bonde',sky:0x06141a,plat:0x2a3a4a,acc:0x7dff5c,kill:-9,gnd:0x050a0c,seg:96,seed:505,k:['gap','laser','move','drone','zig','beam','bounce','crumble','lift'],cols:[0x2a3a4a,0x3a4a5a,0x223040],
  it:[['☕','Copo da cafeteria','"LIA" escrito com caneta. O café preferido dela.'],['📜','Cartaz PROCURA-SE','A foto de {C} em todo poste: "PROCURA-SE. Saudade enorme." A Lia tá procurando ele também!'],['🎒','Chaveiro da mochila','O chaveiro de estrela da mochila dela. Falta pouco!']],
  intro:'A linha do bonde leva direto pra Torre Neon. Os lasers de segurança ligam e desligam.'},
 {n:'Torre Neon',sky:0x120626,plat:0x4a3a6a,acc:0xb56cff,kill:-24,gnd:0x08040e,seg:100,seed:606,up:1,k:['stairs','lift','bounce','zig','gap','crumble','laser','drone','move'],cols:[0x4a3a6a,0x5a4a7a,0x3a2a5a],
  it:[['💌','Carta','"Volta pra casa, tô te esperando com a janela aberta." - Lia'],['🔔','Coleira com sininho','A coleira de {C}! O sininho ainda toca.'],['🔑','Chave de casa','A chave do apê. A Lia tá logo ali em cima!']],
  intro:'A última subida. Lá no topo tem uma janela acesa...'}];

export const CAT_LEVELS=LV.length;
export function makeCat(o={}){
 const sv=o.sv||{};const skin=SKINS[sv.skin]||SKINS.nino,CN=skin.n,fx=s=>s.replace(/\{C\}/g,CN);
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,16/9,.1,240);
 const hemi=new THREE.HemisphereLight(0xc8c0ff,0x201028,1.5),sun=new THREE.DirectionalLight(0xffe8f0,1.6),rim=new THREE.DirectionalLight(0x3cf0ff,.9);sun.position.set(6,14,4);rim.position.set(-8,5,-6);scene.add(hemi,sun,rim);
 // estrelas e lua (nao mudam entre fases)
 {const N=500,p=new Float32Array(N*3),r=rng(7);for(let i=0;i<N;i++){const a=r()*Math.PI*2,e=.15+r()*.75,R=200;p[i*3]=Math.cos(a)*Math.cos(e)*R;p[i*3+1]=Math.sin(e)*R;p[i*3+2]=Math.sin(a)*Math.cos(e)*R}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.4,sizeAttenuation:false,fog:false})))}
 const moon=new THREE.Mesh(new THREE.CircleGeometry(9,32),new THREE.MeshBasicMaterial({color:0xfff2d0,fog:false}));scene.add(moon);
 // ---------- gato ----------
 const cat=new THREE.Group();scene.add(cat);
 const mBody=new THREE.MeshStandardMaterial({color:skin.body,roughness:.85}),mBelly=new THREE.MeshStandardMaterial({color:skin.belly,roughness:.9}),mEye=new THREE.MeshStandardMaterial({color:skin.eye,emissive:skin.eye,emissiveIntensity:.9}),mPink=new THREE.MeshStandardMaterial({color:0xff9db0}),mDark=new THREE.MeshStandardMaterial({color:0x111111});
 const sp=(r,m)=>new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);
 const body=sp(.2,mBody);body.scale.set(1,.9,1.75);body.position.set(0,.3,0);cat.add(body);
 const chest=sp(.15,mBelly);chest.scale.set(1,1.05,1);chest.position.set(0,.27,.2);cat.add(chest);
 const head=new THREE.Group();head.position.set(0,.47,.33);cat.add(head);
 const mHead=skin.head?new THREE.MeshStandardMaterial({color:skin.head,roughness:.85}):mBody;const hd=sp(.165,mHead);hd.scale.set(1.08,.95,.95);head.add(hd);const muz=sp(.08,mBelly);muz.scale.set(1.3,.8,.8);muz.position.set(0,-.05,.12);head.add(muz);const nose=sp(.022,mPink);nose.position.set(0,-.02,.18);head.add(nose);
 for(const s of[-1,1]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.065,.14,4),mBody);ear.position.set(s*.09,.15,-.01);ear.rotation.z=-s*.25;head.add(ear);const ie=new THREE.Mesh(new THREE.ConeGeometry(.035,.08,4),skin.ear?new THREE.MeshStandardMaterial({color:skin.ear}):mPink);ie.position.set(s*.09,.14,.015);ie.rotation.z=-s*.25;head.add(ie);if(skin.ear2){const i2=new THREE.Mesh(new THREE.ConeGeometry(.02,.06,4),new THREE.MeshStandardMaterial({color:skin.ear2}));i2.position.set(s*.09,.135,.03);i2.rotation.z=-s*.25;head.add(i2)}
  const ey=sp(.034,mEye);if(skin.eye2){const ir=sp(.022,new THREE.MeshStandardMaterial({color:skin.eye2,emissive:skin.eye2,emissiveIntensity:.8}));ir.position.set(s*.065,0,.15);ir.scale.set(1,1.1,.5);head.add(ir)}ey.position.set(s*.065,.02,.135);ey.scale.set(1,1.15,.6);head.add(ey);const pu=sp(.016,mDark);pu.position.set(s*.065,.02,.155);pu.scale.set(.55,1.3,.5);head.add(pu)}
 if(skin.stripe!==skin.body)for(let i=0;i<3;i++){const st=new THREE.Mesh(new THREE.BoxGeometry(.3,.025,.05),new THREE.MeshStandardMaterial({color:skin.stripe}));st.position.set(0,.47,-.12+i*.13);cat.add(st)}
 const legs=[];for(const[x,z]of[[-.1,.2],[.1,.2],[-.1,-.2],[.1,-.2]]){const pv=new THREE.Group();pv.position.set(x,.24,z);const lg=new THREE.Mesh(new THREE.CylinderGeometry(.04,.035,.24,8),mBody);lg.position.y=-.12;pv.add(lg);const paw=sp(.045,mBelly);paw.position.y=-.24;paw.scale.set(1,.6,1.2);pv.add(paw);cat.add(pv);legs.push(pv)}
 const mTail=new THREE.MeshStandardMaterial({color:skin.tail||skin.body,roughness:.8});const tail=[];{let par=cat,pos=[0,.36,-.33];for(let i=0;i<5;i++){const s=new THREE.Group();s.position.set(...pos);const c=new THREE.Mesh(new THREE.CylinderGeometry(.035-i*.003,.04-i*.003,.13,8),skin.tail?mTail:mBody);c.position.y=.06;s.add(c);par.add(s);tail.push(s);par=s;pos=[0,.12,0]}tail[0].rotation.x=-.9}
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(.36,20),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.45,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);
 // ---------- estado ----------
 const S={lv:Math.min(sv.lv||0,LV.length-1),it:new Set(sv.it||[]),fish:sv.fish||0,t:sv.t||0,sc:0,phase:'play',pos:new THREE.Vector3(),vy:0,yaw:0,gnd:null,coy:0,buf:0,keys:new Set(),fade:1,fadeTo:0,msg:null,msgT:0,banner:null,bT:0,cp:0,walk:0,camFar:0,end:0,lvT:0};
 let W=null;// mundo da fase atual
 const geoBox=new THREE.BoxGeometry(1,1,1);
 function texWin(){const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle='#0b0b16';x.fillRect(0,0,64,128);for(let yy=6;yy<128;yy+=12)for(let xx=5;xx<64;xx+=12){const r=Math.random();x.fillStyle=r<.45?'#ffd27a':r<.6?'#7af0ff':r<.7?'#ff7ad8':'#1a1a2a';x.fillRect(xx,yy,6,7)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
 const winTex=texWin();
 function emoTex(e,glow){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');if(glow){const g=x.createRadialGradient(64,64,10,64,64,62);g.addColorStop(0,glow+'cc');g.addColorStop(1,glow+'00');x.fillStyle=g;x.fillRect(0,0,128,128)}x.font='72px system-ui,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,64,70);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
 const fishMat=new THREE.SpriteMaterial({map:emoTex('🐟','#3cf0ff'),transparent:true,depthWrite:false});
 function build(li){if(W){scene.remove(W.g);W.g.traverse(o2=>{if(o2.geometry&&o2.geometry!==geoBox)o2.geometry.dispose();if(o2.material&&o2.material!==fishMat){if(o2.material.map&&o2.material.map!==winTex)o2.material.map.dispose();o2.material.dispose()}})}
  const L=LV[li],R=rng(L.seed),g=new THREE.Group();scene.add(g);scene.background=new THREE.Color(L.sky);scene.fog=new THREE.Fog(L.sky,30,120);hemi.color.set(0xc8c0ff).lerp(new THREE.Color(L.acc),.15);rim.color.set(L.acc);
  const st=[],dyn=[],fish=[],items=[],cps=[],deco=[],drones=[],lasers=[];
  const box=(x,y,z,w,h,d,c,kind)=>{const b={x,y,z,hx:w/2,hy:h/2,hz:d/2,c:c??L.cols[Math.floor(R()*L.cols.length)],k:kind||'s'};st.push(b);return b};
  const plat=(x,top,z,w,d,c,th)=>box(x,top-(th||1.4)/2,z,w,th||1.4,d,c);
  let cx=0,cy=0,cz=0;const D=Math.min(1,.35+li*.13);// dificuldade
  const nx=(gap,dy,w,d,dx,c)=>{if(cy+dy<L.kill+3.5)dy=Math.max(0,Math.min(.6,L.kill+3.5-cy));const z=cz+gap+d/2,x=Math.max(-14,Math.min(14,cx+dx));const b=plat(x,cy+dy,z,w,d,c);cx=x;cy+=dy;cz=z+d/2;if(R()<.45&&fish.length<22)fish.push({p:new THREE.Vector3(x,cy+.7,z),got:0});return b};
  const up=L.up?.5:0;
  plat(0,0,0,7,10,L.plat);cz=5;cps.push({p:new THREE.Vector3(0,0,1),yaw:0});
  const nIt=[Math.floor(L.seg*.3),Math.floor(L.seg*.62),L.seg-2];let segI=0;
  const SEG={
   gap(){const n=2+Math.floor(R()*3);for(let i=0;i<n;i++)nx(1.1+R()*(1.2+D*.9),[-.5,0,0,.5+up][Math.floor(R()*4)],2.2+R()*1.4,2+R()*1.6,(R()-.5)*2.4)},
   stairs(){const n=3+Math.floor(R()*2);for(let i=0;i<n;i++)nx(.6+R()*.6,.75,1.8,1.6,(R()-.5)*1.2)},
   drop(){if(L.up||cy<L.kill+6.5){SEG.stairs();return}nx(1.4,-(1.6+R()*1.2),5,5,(R()-.5)*3)},
   beam(){nx(1,0,.45,6+R()*4*D,(R()-.5)*1.5,L.acc===0xffd23f?0xc8502a:0x9aa0b0);nx(1,0,3.2,3,0)},
   zig(){const n=4+Math.floor(R()*2),s=R()<.5?1:-1;for(let i=0;i<n;i++)nx(.9+R()*.6*D,up*.6,1.5,1.5,(i%2?-1:1)*s*2.2)},
   boxes(){const f=nx(1.2,0,6,10,(R()-.5)*2);const s=R()<.5?-1:1;box(f.x+s*1.2,cy+.45,f.z-1.5,1,.9,1,0x8a6a3a);box(f.x,cy+.9,f.z+.5,6,1.8,1.2,0x7a5a2a);box(f.x-s*1.8,cy+.45,f.z+2.2,1,.9,1,0x8a6a3a)},
   bounce(){const b=nx(1.3,0,2.2,2.2,(R()-.5)*1.5,0xff3ec8);b.k='b';nx(1.4,3.2,4,4,(R()-.5)*2)},
   crumble(){const n=3+Math.floor(R()*2);for(let i=0;i<n;i++){const b=nx(1.2+R()*.5,0,2,2,(R()-.5)*1.6,0xd8b07a);b.k='c';b.t=0;b.y0=b.y;dyn.push(b)}nx(1.2,0,3,3,0)},
   move(){const gp=6.4,z=cz+gp/2,b=plat(cx,cy,z,2.6,2.6,L.acc);b.k='m';b.ax=3.2;b.ox=cx;b.oy=b.y;b.w=.7+R()*.5;b.ph=R()*6;dyn.push(b);cz+=gp;const f=plat(cx,cy,cz+1.6,3.2,3.2);cz+=3.2},
   lift(){const b=plat(cx,cy,cz+2.4,2.4,2.4,L.acc);b.k='m';b.ay=3.4;b.oy=b.y+1.7;b.ox=b.x;b.w=.8;b.ph=R()*6;dyn.push(b);cz+=3.6;plat(cx,cy+3.2,cz+.6+1.6,3.2,3.2);cy+=3.2;cz+=.6+3.2},
   drone(){const f=nx(1.3,0,5.5,12,(R()-.5)*2);const n=1+(D>.6?1:0);for(let i=0;i<n;i++)drones.push({c:new THREE.Vector3(f.x,cy+.55,f.z-3+i*6),a:2.3,w:1.3+R()*.8+D*.6,ph:R()*6,p:new THREE.Vector3()})},
   laser(){const f=nx(1.3,0,4,9,(R()-.5)*2);const n=1+(D>.7?1:0);for(let i=0;i<n;i++)lasers.push({x:f.x,y:cy+.7,z:f.z-2+i*4,hx:2,hy:.7,hz:.08,per:2.6,ph:R()*2.6})},
   rest(){const f=nx(1.3,0,6,6,(R()-.5)*2,L.plat);cps.push({p:new THREE.Vector3(f.x,cy,f.z),yaw:0,lamp:1})},
   item(n){const f=nx(1.3,0,6.5,7,(R()-.5)*2,L.plat);const s=R()<.5?-1:1;box(f.x+s*1.6,cy+.45,f.z-1.6,1,.9,1,0x8a6a3a);const pil=box(f.x+s*2.2,cy+.9,f.z+.6,1.3,1.8,1.3,L.acc);items.push({i:n,p:new THREE.Vector3(pil.x,cy+2.6,pil.z),got:S.it.has(li*3+n)})}};
  for(segI=1;segI<=L.seg;segI++){const ii=nIt.indexOf(segI);if(ii>=0)SEG.item(ii);else if(segI%5===0)SEG.rest();else SEG[L.k[Math.floor(R()*L.k.length)]]();
   // predios ao fundo
   for(const s of[-1,1])if(R()<.85){const w=6+R()*8,top=cy+(-4+R()*16),bot=L.kill-30,x=cx+s*(15+R()*14);deco.push({x,y:(top+bot)/2,z:cz-R()*6,w,h:top-bot,d:6+R()*8})}}
  // final: portao (fases 1-5) ou casa da Lia (fase 6)
  const fin=nx(1.3,0,8,10,0,L.plat);const gate=new THREE.Group();gate.position.set(fin.x,cy,fin.z+2);g.add(gate);
  if(li<LV.length-1){const gm=new THREE.MeshStandardMaterial({color:L.acc,emissive:L.acc,emissiveIntensity:1.2});for(const s of[-1,1]){const p2=new THREE.Mesh(geoBox,gm);p2.scale.set(.3,3,.3);p2.position.set(s*1.4,1.5,0);gate.add(p2)}const tp=new THREE.Mesh(geoBox,gm);tp.scale.set(3.1,.3,.3);tp.position.y=3;gate.add(tp)}
  else{const hm=new THREE.MeshStandardMaterial({color:0x6a4a8a}),house=new THREE.Mesh(geoBox,hm);house.scale.set(7,4.5,3);house.position.set(0,2.25,3.2);gate.add(house);const wm=new THREE.MeshStandardMaterial({color:0xffd27a,emissive:0xffb050,emissiveIntensity:1.4});for(const x of[-2,2]){const w2=new THREE.Mesh(geoBox,wm);w2.scale.set(1.4,1.2,.1);w2.position.set(x,2.6,1.66);gate.add(w2)}const dr=new THREE.Mesh(geoBox,new THREE.MeshStandardMaterial({color:0x2a1a3a}));dr.scale.set(1.1,2.2,.1);dr.position.set(0,1.1,1.66);gate.add(dr);
   const pl=new THREE.PointLight(0xffb050,12,10,2);pl.position.set(0,2.5,.5);gate.add(pl);
   // a Lia
   const lia=new THREE.Group();lia.position.set(0,0,.2);lia.rotation.y=Math.PI;gate.add(lia);const skn=new THREE.MeshStandardMaterial({color:0xc68a5a}),clo=new THREE.MeshStandardMaterial({color:0x3ea0ff}),pan=new THREE.MeshStandardMaterial({color:0x2a2a3a}),hai=new THREE.MeshStandardMaterial({color:0x2a160e});
   for(const s of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.09,.08,.85,8),pan);l.position.set(s*.12,.42,0);lia.add(l)}const tor=new THREE.Mesh(new THREE.CylinderGeometry(.2,.24,.7,10),clo);tor.position.y=1.2;lia.add(tor);const hh=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),skn);hh.position.y=1.72;lia.add(hh);const hr=new THREE.Mesh(new THREE.SphereGeometry(.185,14,10,0,Math.PI*2,0,Math.PI*.6),hai);hr.position.y=1.74;lia.add(hr);const tail2=new THREE.Mesh(new THREE.SphereGeometry(.09,8,8),hai);tail2.position.set(0,1.7,-.18);lia.add(tail2);
   for(const s of[-1,1]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.06,.05,.62,8),clo);a.position.set(s*.27,1.18,0);lia.add(a)}W&&0;gate.userData.lia=lia}
  // malhas
  const sm=new THREE.InstancedMesh(geoBox,new THREE.MeshStandardMaterial({roughness:.8}),st.length),m4=new THREE.Matrix4(),col=new THREE.Color();
  st.forEach((b,i)=>{m4.makeScale(b.hx*2,b.hy*2,b.hz*2);m4.setPosition(b.x,b.y,b.z);sm.setMatrixAt(i,m4);sm.setColorAt(i,col.set(b.k==='b'?0xff3ec8:b.c))});g.add(sm);
  // bordas neon no topo das plataformas
  const ed=st.filter(b=>b.hx>.6&&b.hz>.6&&!dyn.includes(b));const em=new THREE.InstancedMesh(geoBox,new THREE.MeshBasicMaterial({color:L.acc}),ed.length*2);ed.forEach((b,i)=>{for(const s of[-1,1]){m4.makeScale(.06,.06,b.hz*2);m4.setPosition(b.x+s*(b.hx-.03),b.y+b.hy+.01,b.z);em.setMatrixAt(i*2+(s>0?1:0),m4)}});g.add(em);
  for(const b of dyn){b.mesh=new THREE.Mesh(geoBox,new THREE.MeshStandardMaterial({color:b.k==='c'?0xd8b07a:L.acc,emissive:b.k==='m'?L.acc:0,emissiveIntensity:.25}));b.mesh.scale.set(b.hx*2,b.hy*2,b.hz*2);g.add(b.mesh);const i=st.indexOf(b);m4.makeScale(0,0,0);sm.setMatrixAt(i,m4)}
  sm.instanceMatrix.needsUpdate=true;
  const dm=new THREE.InstancedMesh(geoBox,new THREE.MeshLambertMaterial({map:winTex,emissive:0xffffff,emissiveMap:winTex,emissiveIntensity:.55,color:0x9a9ab0}),deco.length);deco.forEach((b,i)=>{m4.makeScale(b.w,b.h,b.d);m4.setPosition(b.x,b.y,b.z);dm.setMatrixAt(i,m4)});g.add(dm);
  // chao: so uma textura esticada (sem colisao), agua no porto e rua com faixas nas outras fases
  const gt=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),base='#'+new THREE.Color(L.gnd).offsetHSL(0,0,L.water?.06:.1).getHexString();x.fillStyle=base;x.fillRect(0,0,256,256);
   if(L.water){for(let i=0;i<70;i++){x.strokeStyle=`rgba(${i%3?'120,220,255':'255,120,220'},${.12+Math.random()*.2})`;x.lineWidth=2;const yy=Math.random()*256,xx=Math.random()*256;x.beginPath();x.moveTo(xx,yy);x.quadraticCurveTo(xx+10,yy-4,xx+22,yy);x.stroke()}}
   else{for(let i=0;i<900;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*.06})`;x.fillRect(Math.random()*256,Math.random()*256,2,2)}x.fillStyle='rgba(255,255,255,.55)';for(let y=0;y<256;y+=64)x.fillRect(124,y+8,8,34);x.fillStyle='#'+new THREE.Color(L.acc).getHexString();x.globalAlpha=.6;x.fillRect(6,0,5,256);x.fillRect(245,0,5,256);x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,4,256);x.fillRect(252,0,4,256)}
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.repeat.set(L.water?40:12,(cz+200)/(L.water?10:24));return t})();
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(400,cz+200),new THREE.MeshStandardMaterial({map:gt,roughness:L.water?.25:.9,metalness:L.water?.4:0,emissive:L.water?0x04203a:0x000000,emissiveIntensity:.4}));gnd.rotation.x=-Math.PI/2;gnd.position.set(0,L.kill-.5,cz/2);g.add(gnd);
  for(const f of fish){f.s=new THREE.Sprite(fishMat);f.s.scale.setScalar(.55);f.s.position.copy(f.p);g.add(f.s)}
  for(const it of items){const d=L.it[it.i];it.s=new THREE.Sprite(new THREE.SpriteMaterial({map:emoTex(d[0],'#ffd23f'),transparent:true,depthWrite:false}));it.s.scale.setScalar(1.2);it.s.position.copy(it.p);it.s.visible=!it.got;g.add(it.s)}
  const lm=new THREE.MeshStandardMaterial({color:0xfff2d0,emissive:0xfff2d0,emissiveIntensity:1.3}),pm=new THREE.MeshStandardMaterial({color:0x2a2a3a});
  for(const c of cps)if(c.lamp){const p2=new THREE.Mesh(geoBox,pm);p2.scale.set(.12,2.2,.12);p2.position.set(c.p.x+2.2,c.p.y+1.1,c.p.z);g.add(p2);c.bulb=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),lm.clone());c.bulb.position.set(c.p.x+2.2,c.p.y+2.3,c.p.z);g.add(c.bulb)}
  const drm=new THREE.MeshStandardMaterial({color:0x222230,emissive:0xff2b4a,emissiveIntensity:.6});for(const d of drones){d.m=new THREE.Group();const b2=new THREE.Mesh(new THREE.SphereGeometry(.32,12,8),drm);b2.scale.y=.6;d.m.add(b2);const eye=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),new THREE.MeshBasicMaterial({color:0xff2b4a}));eye.position.set(0,0,.28);d.m.add(eye);for(const s of[-1,1]){const r2=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.03,12),new THREE.MeshBasicMaterial({color:0x8af0ff,transparent:true,opacity:.5}));r2.position.set(s*.42,.18,0);d.m.add(r2)}g.add(d.m)}
  for(const l of lasers){l.m=new THREE.Mesh(geoBox,new THREE.MeshBasicMaterial({color:0xff2b4a,transparent:true,opacity:.75}));l.m.scale.set(l.hx*2,l.hy*2,.05);l.m.position.set(l.x,l.y,l.z);g.add(l.m);for(const s of[-1,1]){const p2=new THREE.Mesh(geoBox,pm);p2.scale.set(.15,1.6,.15);p2.position.set(l.x+s*(l.hx+.08),l.y+.1,l.z);g.add(p2)}}
  moon.position.set(-60,70,cz+80);moon.lookAt(0,0,cz/2);
  W={g,st,dyn,fish,items,cps,drones,lasers,gate,end:new THREE.Vector3(fin.x,cy,fin.z+1),L,li,len:cz};
 }
 function spawn(cpI){const c=W.cps[Math.min(cpI,W.cps.length-1)];S.pos.set(c.p.x,c.p.y+.05,c.p.z);S.vy=0;S.yaw=0;S.gnd=null;S.cp=cpI;camSnap=true}
 function startLevel(li,cpI){S.lv=li;build(li);S.lvT=0;spawn(cpI||0);S.fade=1;S.fadeTo=0;S.banner=[LV[li].n,'Fase '+(li+1)+' de '+LV.length];S.bT=3.2;if(!cpI)S.msg=['🐾',fx(LV[li].intro)],S.msgT=6.5}
 let camSnap=true;
 function persist(){if(!o.sv)return;Object.assign(o.sv,{lv:S.lv,cp:S.cp,it:[...S.it],fish:S.fish,t:Math.round(S.t)});o.save&&o.save()}
 const found=li=>[0,1,2].filter(i=>S.it.has(li*3+i)).length;
 function hurt(why){if(S.fadeTo===1)return;S.fadeTo=1;S.hurtT=.45;o.sfx&&o.sfx('crash');S.msg=null;S.why=why}
 // ---------- fisica ----------
 const R2=.26,HGT=.5,G=22;
 function solidNear(){const z=S.pos.z;return W.st.filter(b=>!b.gone&&Math.abs(b.z-z)<b.hz+4)}
 function update(dt){if(!W)return;S.t+=dt;S.lvT+=dt;const T=S.lvT;
  // plataformas que mexem
  for(const b of W.dyn){const px=b.x,py=b.y,pz=b.z;if(b.k==='m'){if(b.ax)b.x=b.ox+Math.sin(T*b.w+b.ph)*b.ax;if(b.ay)b.y=b.oy+Math.sin(T*b.w+b.ph)*b.ay/2}
   else if(b.k==='c'){if(b.gone){b.rt-=dt;if(b.rt<=0){b.gone=0;b.t=0;b.y=b.y0;b.mesh.visible=true}}else if(b.t>0){b.t+=dt;b.mesh.position.x=b.x+(Math.random()-.5)*.06;if(b.t>.75){b.y-=dt*9;if(b.t>1.2){b.gone=1;b.rt=3.5;b.mesh.visible=false;if(S.gnd===b)S.gnd=null}}}}
   b.dx=b.x-px;b.dy=b.y-py;b.dz=b.z-pz;if(b.k!=='c'||!b.t)b.mesh.position.set(b.x,b.y,b.z);else b.mesh.position.y=b.y;b.mesh.position.z=b.z}
  for(const d of W.drones){d.p.set(d.c.x+Math.sin(T*d.w+d.ph)*d.a,d.c.y+Math.sin(T*3+d.ph)*.12,d.c.z+Math.cos(T*d.w*.7+d.ph)*1.2);d.m.position.copy(d.p);d.m.rotation.y=Math.cos(T*d.w+d.ph)>0?Math.PI/2:-Math.PI/2}
  for(const l of W.lasers){l.on=((T+l.ph)%l.per)<l.per*.55;l.m.visible=l.on||((T*12|0)%2&&((T+l.ph)%l.per)>l.per*.85)}
  for(const f of W.fish)if(!f.got)f.s.position.y=f.p.y+Math.sin(T*3+f.p.z)*.12;
  for(const it of W.items)if(!it.got){it.s.position.y=it.p.y+Math.sin(T*2)*.15}
  for(const c of W.cps)if(c.bulb)c.bulb.material.emissiveIntensity=W.cps.indexOf(c)<=S.cp?2.2:.4;
  if(S.msgT>0)S.msgT-=dt;if(S.bT>0)S.bT-=dt;
  // fade (respawn e troca de fase)
  if(S.fadeTo===1){S.fade=Math.min(1,S.fade+dt*3.2);if(S.fade>=1){if(S.next!=null){const n=S.next;S.next=null;startLevel(n,0);persist();return}spawn(S.cp);S.fadeTo=0}}else S.fade=Math.max(0,S.fade-dt*2.2);
  if(S.phase==='end'){endTick(dt);return}
  if(S.fadeTo===1)return;
  // controles (tanque): ← → gira, ↑ anda, ↓ volta, Shift corre, ✕ pula
  const run=S.keys.has('X'),tl=(S.keys.has('L')?1:0)-(S.keys.has('R')?1:0),fw=(S.keys.has('U')?1:0)-(S.keys.has('D')?.6:0);
  S.yaw+=tl*dt*2.9;const sp2=(run?7.4:4.7)*fw,f=new THREE.Vector3(Math.sin(S.yaw),0,Math.cos(S.yaw));
  const P=S.pos;if(S.gnd&&!S.gnd.gone){P.x+=S.gnd.dx||0;P.z+=S.gnd.dz||0;if((S.gnd.dy||0)<0||S.gnd.k==='m')P.y=S.gnd.y+S.gnd.hy}
  const near=solidNear();
  // horizontal
  P.x+=f.x*sp2*dt;P.z+=f.z*sp2*dt;
  for(const b of near){const top=b.y+b.hy,bot=b.y-b.hy;if(P.y+HGT<=bot||P.y>=top-.02)continue;
   const ox=b.hx+R2-Math.abs(P.x-b.x),oz=b.hz+R2-Math.abs(P.z-b.z);if(ox<=0||oz<=0)continue;
   if(top-P.y<=.32&&S.gnd){P.y=top;continue}// degrauzinho
   if(ox<oz)P.x+=Math.sign(P.x-b.x||1)*ox;else P.z+=Math.sign(P.z-b.z||1)*oz}
  // pulo
  if(S.gnd)S.coy=.12;else S.coy-=dt;if(S.buf>0)S.buf-=dt;
  if(S.buf>0&&S.coy>0){S.vy=7.7;S.gnd=null;S.coy=0;S.buf=0;o.sfx&&o.sfx('tap')}
  if(!S.keys.has('OK')&&S.vy>2.5)S.vy-=dt*30;// soltou o botao = pulo mais baixo
  const was=P.y;S.vy-=G*dt;let ny=P.y+S.vy*dt,land=null;
  for(const b of near){const top=b.y+b.hy,bot=b.y-b.hy;if(Math.abs(P.x-b.x)>b.hx+R2*.55||Math.abs(P.z-b.z)>b.hz+R2*.55)continue;
   if(S.vy<=0&&was>=top-.08&&ny<=top){if(!land||top>land.y+land.hy)land=b}
   else if(S.vy>0&&was+HGT<=bot+.02&&ny+HGT>bot){ny=bot-HGT;S.vy=0}}
  if(land){ny=land.y+land.hy;if(land.k==='b'&&S.vy<-1){S.vy=12.6;ny+=.02;land=null;o.sfx&&o.sfx('power')}else{S.vy=0;if(land.k==='c'&&!land.t)land.t=.001}}
  S.gnd=land;P.y=ny;
  if(P.y<W.L.kill){hurt('fall');return}
  // coisas
  for(const d of W.drones)if(d.p.distanceTo(new THREE.Vector3(P.x,P.y+.3,P.z))<.62){hurt('drone');return}
  for(const l of W.lasers)if(l.on&&Math.abs(P.x-l.x)<l.hx&&Math.abs(P.z-l.z)<.25&&P.y<l.y+l.hy&&P.y+HGT>l.y-l.hy){hurt('laser');return}
  for(const fi of W.fish)if(!fi.got&&fi.p.distanceToSquared(new THREE.Vector3(P.x,P.y+.3,P.z))<.6){fi.got=1;fi.s.visible=false;S.fish++;o.sfx&&o.sfx('coin')}
  for(const it of W.items)if(!it.got&&it.p.distanceTo(new THREE.Vector3(P.x,P.y+.3,P.z))<1.1){it.got=1;it.s.visible=false;S.it.add(W.li*3+it.i);const d=W.L.it[it.i];S.msg=[d[0]+' '+d[1],fx(d[2])];S.msgT=6.5;o.sfx&&o.sfx('power');persist()}
  W.cps.forEach((c,i)=>{if(i>S.cp&&Math.hypot(P.x-c.p.x,P.z-c.p.z)<3&&Math.abs(P.y-c.p.y)<1){S.cp=i;persist();S.banner=['✔ Ponto de descanso','Se cair, volta pra cá'];S.bT=1.6;o.sfx&&o.sfx('coin')}});
  if(Math.hypot(P.x-W.end.x,P.z-W.end.z)<2.2&&Math.abs(P.y-W.end.y)<1.5){const n=found(W.li);
   if(W.li===LV.length-1){if(n>=3)startEnd();else if(!S.msgT||S.msgT<4){S.msg=['🔒','A porta tá trancada... falta achar '+(3-n)+' coisa(s) da Lia nesta fase.'];S.msgT=5}}
   else if(n>=3){S.next=W.li+1;S.fadeTo=1;o.sfx&&o.sfx('power')}else if(!S.msgT||S.msgT<4){S.msg=['🐾','Ainda tem cheiro da Lia por aqui: falta(m) '+(3-n)+' coisa(s) dela nesta fase. Volta e procura!'];S.msgT=5}}
  // animacao do gato
  const mv=Math.abs(sp2)>.1&&S.gnd;S.walk+=dt*(mv?Math.abs(sp2)*3:0);cat.position.copy(P);cat.rotation.y=S.yaw;
  legs.forEach((l,i)=>{l.rotation.x=S.gnd?(mv?Math.sin(S.walk+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*.7:0):(i<2?-.7:.7)});
  body.position.y=.3+(mv?Math.abs(Math.sin(S.walk))*.025:0);head.rotation.x=S.gnd?0:-.25;
  tail.forEach((s,i)=>{if(i)s.rotation.x=.18+Math.sin(T*2.2+i*.7)*.12;s.rotation.z=Math.sin(T*1.6+i*.5)*.18});
  // sombra no chao mais alto embaixo
  let sy=W.L.kill-.45;for(const b of near){if(Math.abs(P.x-b.x)<b.hx&&Math.abs(P.z-b.z)<b.hz){const top=b.y+b.hy;if(top<=P.y+.05&&top>sy)sy=top}}shadow.position.set(P.x,sy+.02,P.z);shadow.material.opacity=.45*Math.max(.15,1-(P.y-sy)/5);
  camTick(dt)}
 const cP=new THREE.Vector3(),cL=new THREE.Vector3();
 function camTick(dt){const P=S.pos,dist=S.camFar?7.5:5,f=new THREE.Vector3(Math.sin(S.yaw),0,Math.cos(S.yaw));const tg=new THREE.Vector3(P.x-f.x*dist,P.y+2.1+(S.camFar?1:0),P.z-f.z*dist);const lk=new THREE.Vector3(P.x+f.x*1.6,P.y+.5,P.z+f.z*1.6);
  if(camSnap){cP.copy(tg);cL.copy(lk);camSnap=false}else{const k=1-Math.exp(-dt*5.5);cP.lerp(tg,k);cL.lerp(lk,1-Math.exp(-dt*9))}cam.position.copy(cP);cam.lookAt(cL)}
 // ---------- final ----------
 function startEnd(){S.phase='end';S.end=0;S.msg=null;const lia=W.gate.userData.lia;S.lia=lia;o.sfx&&o.sfx('power')}
 const hearts=[];
 function endTick(dt){S.end+=dt;const e=S.end,lia=S.lia,gp=W.gate.position;
  // a Lia se abaixa e o gato corre ate ela
  if(lia){lia.position.y=-Math.min(.55,e*.5);lia.children.forEach((c,i)=>{if(i>=lia.children.length-2)c.rotation.x=-Math.min(1.2,e)})}
  const tgt=new THREE.Vector3(gp.x,gp.y,gp.z-.9);S.pos.lerp(tgt,Math.min(1,dt*1.8));cat.position.copy(S.pos);cat.rotation.y=0;tail.forEach((s,i)=>{s.rotation.z=Math.sin(e*6+i)*.35});
  if(e>2.2&&hearts.length<14&&Math.random()<dt*5){const h=new THREE.Sprite(new THREE.SpriteMaterial({map:emoTex(Math.random()<.5?'💙':'💖'),transparent:true,depthWrite:false}));h.scale.setScalar(.5);h.position.set(gp.x+(Math.random()-.5)*1.4,gp.y+.8,gp.z-.6);W.g.add(h);hearts.push(h)}
  for(const h of hearts){h.position.y+=dt*.6;h.material.opacity=Math.max(0,1-(h.position.y-gp.y-.8)/3)}
  const a=e*.25;cam.position.set(gp.x+Math.sin(a)*4.5,gp.y+2,gp.z-1-Math.cos(a)*4.5);cam.lookAt(gp.x,gp.y+.8,gp.z-.6);
  const lines=[[0,'Lia: — '+CN.toUpperCase()+'?! É VOCÊ?!'],[3.5,'Ela procurou '+CN+' pela cidade inteira.'],[7,'Cada coisa achada no caminho era um pedacinho de casa.'],[10.5,'Agora sim: em casa. 💙']];let cur2=null;for(const l of lines)if(e>=l[0])cur2=l[1];S.msg=['🏠',cur2];S.msgT=1;
  if(e>15&&!S.done){S.done=1;const sc=S.fish*10+found(0)*0+S.it.size*100+Math.max(0,3600-Math.round(S.t))/6|0;S.sc=sc;if(o.sv){o.sv.fin=(o.sv.fin||0)+1;o.sv.lv=0;o.sv.cp=0;o.save&&o.save()}o.over&&o.over(sc)}}
 // ---------- entrada / HUD ----------
 function key(a,down,rep){if(a==='OK'){if(down&&!rep)S.buf=.14}if(a==='Z'&&down&&!rep)S.camFar=!S.camFar;if(down)S.keys.add(a);else S.keys.delete(a)}
 function hud(X,Wd,Hd,t){const u=Hd/100;X.textBaseline='middle';
  if(S.fade>0){X.fillStyle=`rgba(0,0,0,${S.fade})`;X.fillRect(0,0,Wd,Hd)}
  if(S.phase!=='end'&&W){X.textAlign='left';X.font=`800 ${u*2.6}px system-ui,sans-serif`;X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.roundRect(u*2,u*2,u*44,u*11,u*3);X.fill();X.fillStyle='#fff';X.fillText(W.L.n,u*4,u*5.4);
   X.font=`${u*3.4}px system-ui,"Segoe UI Emoji",sans-serif`;W.L.it.forEach((d,i)=>{const got=S.it.has(W.li*3+i);X.globalAlpha=got?1:.28;X.fillText(got?d[0]:'❔',u*4+i*u*5.2,u*9.6)});X.globalAlpha=1;X.font=`700 ${u*2.2}px system-ui,sans-serif`;X.fillStyle='rgba(255,255,255,.7)';X.fillText('coisas da Lia',u*20.5,u*9.6);
   X.textAlign='right';X.font=`800 ${u*3}px system-ui,"Segoe UI Emoji",sans-serif`;X.fillStyle='#fff';X.fillText('🐟 '+S.fish,Wd-u*3,u*5.5);X.font=`600 ${u*2.1}px system-ui,sans-serif`;X.fillStyle='rgba(255,255,255,.6)';const tt=Math.floor(S.t);X.fillText('⏱ '+Math.floor(tt/60)+':'+String(tt%60).padStart(2,'0'),Wd-u*3,u*9.5);
   if(S.lvT<14&&W.li===0){X.textAlign='center';X.fillStyle='rgba(255,255,255,.75)';X.font=`600 ${u*2.3}px system-ui,sans-serif`;X.fillText('← → virar · ↑ andar · ↓ voltar · Shift/□ correr · Espaço/✕ pular (segura = mais alto) · Z/△ câmera',Wd/2,Hd-u*4)}}
  if(S.bT>0&&S.banner){const al=Math.min(1,S.bT*2,(3.4-S.bT)*3);X.globalAlpha=Math.max(0,al);X.textAlign='center';X.font=`900 ${u*7}px system-ui,sans-serif`;X.fillStyle='#fff';X.shadowColor='#000';X.shadowBlur=u;X.fillText(S.banner[0],Wd/2,Hd*.3);X.font=`700 ${u*3}px system-ui,sans-serif`;X.fillStyle='#ffd23f';X.fillText(S.banner[1],Wd/2,Hd*.38);X.shadowBlur=0;X.globalAlpha=1}
  if(S.msg&&S.msgT>0){const al=Math.min(1,S.msgT*2);X.globalAlpha=al;const bw=Math.min(Wd*.8,u*120),bx=(Wd-bw)/2,by=Hd*.72;X.fillStyle='rgba(8,4,24,.82)';X.beginPath();X.roundRect(bx,by,bw,u*16,u*3);X.fill();X.strokeStyle='#ffd23f';X.lineWidth=u*.3;X.stroke();
   X.textAlign='left';X.font=`800 ${u*3}px system-ui,"Segoe UI Emoji",sans-serif`;X.fillStyle='#ffd23f';X.fillText(S.msg[0],bx+u*3,by+u*4);X.font=`600 ${u*2.5}px system-ui,sans-serif`;X.fillStyle='#fff';
   const ws=String(S.msg[1]||'').split(' ');let ln='',yy=by+u*8.5;for(const w of ws){const t2=ln?ln+' '+w:w;if(X.measureText(t2).width>bw-u*6){X.fillText(ln,bx+u*3,yy);yy+=u*3.4;ln=w}else ln=t2}if(ln)X.fillText(ln,bx+u*3,yy);X.globalAlpha=1}
  if(S.fadeTo===1&&S.why&&S.next==null){X.textAlign='center';X.font=`800 ${u*3.4}px system-ui,sans-serif`;X.fillStyle='#fff';X.fillText(S.why==='fall'?'Opa! Gato sempre cai de pé... no último descanso 🐾':S.why==='drone'?'O drone te pegou! 🛸':'Laser! ⚡',Wd/2,Hd/2)}}
 startLevel(S.lv,sv.cp||0);
 return{_W:()=>W,scene,cam,S,update,key,hud,reset(){},overText:()=>CN.toUpperCase()+' ACHOU A LIA! 💙',name:CN}}
