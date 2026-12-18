// Historia (a Mae doente), missoes opcionais, conquistas, oficina oficial e multiplayer LAN/P2P. So no Full.
export function makeStory(A){
const T=A.THREE,PT=()=>A.pt(),tr=(p,e)=>PT()?p:e,$=id=>document.getElementById(id);
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch(e){return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const S=Object.assign({ch:0,vis:0,sl:0,sd:0,side:0,t0:0},LS('rotaNeon.story',{}));const save=()=>SV('rotaNeon.story',S);
const ST=Object.assign({km:0,top:0,mw:0,esc:0,tune:0,full:0,ws:0,mp:0,cmax:0},LS('rotaNeon.stats',{}));let stT=0;
const ACH=LS('rotaNeon.ach',{});
const css=document.createElement('style');css.textContent=`
#stObj{position:fixed;left:14px;top:118px;z-index:4;max-width:330px;background:rgba(12,4,30,.78);border:1px solid #ff3ec8;border-radius:12px;padding:8px 12px;color:#fff;font:700 14px system-ui,sans-serif;pointer-events:none;display:none;box-shadow:0 0 14px #ff3ec855}
#stObj small{display:block;font-weight:600;opacity:.75;font-size:12px}
body.rnCine #fCash,body.rnCine #fStars,body.rnCine #fMap,body.rnCine #fSpeed,body.rnCine #fHint,body.rnCine #fCnt,body.rnCine #stObj,body.rnCine #stOn,body.rnCine #fBanner{visibility:hidden!important}
#stCine .t,#stCine .b{position:fixed;left:0;right:0;height:11vh;background:#000;z-index:5;pointer-events:none}#stCine .t{top:0}#stCine .b{bottom:0}#stCine .fd{position:fixed;inset:0;background:#000;z-index:7;pointer-events:none;opacity:1;transition:opacity .2s}
#stCred{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:#000;color:#fff;font-family:system-ui,sans-serif;text-align:center;animation:stCr 1.5s ease}#stCred .in{max-width:620px;padding:20px}#stCred h1{color:#ffd23f;font-size:clamp(26px,5vw,46px);margin:0 0 4px;text-shadow:0 0 18px #ff3ec8}#stCred h2{letter-spacing:.5em;margin:0 0 22px;font-size:20px;color:#ff3ec8}#stCred p{opacity:.9;line-height:1.5}#stCred .tb{background:rgba(125,255,92,.1);border:1px solid #7dff5c66;border-radius:10px;padding:10px;font-size:14px}#stCred button{margin-top:14px;font:700 16px system-ui;padding:10px 22px;border-radius:12px;border:0;background:#ff3ec8;color:#fff;cursor:pointer}@keyframes stCr{from{opacity:0}to{opacity:1}}
#stSub{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:6;max-width:70vw;background:rgba(0,0,0,.72);color:#fff;font:600 18px system-ui,sans-serif;padding:10px 18px;border-radius:10px;text-align:center;display:none;pointer-events:none}
#stSub b{color:#ffd23f}
.stP{position:fixed;inset:0;z-index:30;background:rgba(8,2,24,.9);display:none;align-items:center;justify-content:center;font:600 15px system-ui,sans-serif;color:#fff}
.stP .bx{width:min(720px,94vw);max-height:86vh;overflow:auto;background:linear-gradient(160deg,#241050,#120628);border:1px solid #3cf0ff66;border-radius:20px;padding:20px;box-shadow:0 0 40px #3cf0ff33}
.stP h2{margin:0 0 10px;font:900 24px system-ui;color:#3cf0ff;text-shadow:0 0 12px #3cf0ff}
.stP .it{display:flex;gap:12px;align-items:center;background:#ffffff0d;border:1px solid #ffffff1a;border-radius:12px;padding:10px 12px;margin:8px 0}
.stP .it .tx{flex:1}.stP .it .tx small{display:block;opacity:.7;font-weight:500}
.stP button{font:800 14px system-ui;border:0;border-radius:14px;padding:8px 14px;background:#3cf0ff;color:#0a0418;cursor:pointer}
.stP button.g{background:#ffffff22;color:#fff}.stP button:disabled{opacity:.4;cursor:default}
.stP textarea,.stP input{width:100%;box-sizing:border-box;background:#0a0418;color:#7dff5c;border:1px solid #3cf0ff55;border-radius:10px;padding:8px;font:12px monospace}
.stP .tabs{display:flex;gap:8px;margin-bottom:10px}.stP .tabs button.on{background:#ff3ec8;color:#fff}
.stP .sw{width:34px;height:34px;border-radius:50%;border:2px solid #fff;cursor:pointer;display:inline-block;margin:3px}
.stLock{filter:grayscale(1);opacity:.55}
.stP canvas{position:static!important;inset:auto!important;display:block}.stP canvas[data-big]{width:220px!important;height:300px!important}.stP canvas[data-sk]{width:100%!important;height:auto!important;aspect-ratio:80/110}`;document.head.appendChild(css);
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h;const e=d.firstElementChild;A.root.appendChild(e);return e};
const obj=el('<div id="stObj"></div>'),sub=el('<div id="stSub"></div>');
const onB=el('<button id="stOn" style="position:fixed;right:10px;bottom:8px;z-index:5;font:700 11px system-ui,sans-serif;color:#8ff9ff;background:#0a041899;border:1px solid #3cf0ff44;border-radius:10px;padding:4px 9px;cursor:pointer;opacity:.6">● online NOW</button>');onB.onclick=()=>open('mp');
const pan=el('<div class="stP" id="stPan"><div class="bx"></div></div>');pan.onclick=e=>{if(e.target===pan)close()};
let panOpen=null,cf=null;function close(){cf=null;pan.style.display='none';panOpen=null;A.setMenu&&A.setMenu(false)}
function open(k){panOpen=k;pan.style.display='flex';A.setMenu&&A.setMenu(true);paint()}
// ---------- lugares ----------
const P={};function places(){const st=(A.stores()||[]).filter(s=>s&&s.door);const isl=A.island,onI=s=>s.x>isl.x0&&s.x<isl.x1&&s.z>isl.z0&&s.z<isl.z1;
 const h=A.house(),hx=h?h.x:0,hz=h?h.z:0,city=st.filter(s=>!onI(s)).map(s=>({x:s.door[0],z:s.door[1],n:s.name,d:Math.hypot(s.door[0]-hx,s.door[1]-hz)})).sort((a,b)=>a.d-b.d),il=st.filter(onI).map(s=>({x:s.door[0],z:s.door[1],n:s.name}));
 const pick=(a,i)=>a.length?a[Math.min(a.length-1,i)]:null;
 P.mae=pick(city,3);P.cli=pick(city,Math.floor(city.length*.6));P.wsC=A.modCity()?null:pick(city,1);
 P.far=il.length>1?il[1]:il[0]||{x:isl.x0+(isl.x1-isl.x0)*.6,z:(isl.z0+isl.z1)/2};P.wsI=A.modIsland()?null:(il[0]||null);P.city=city;P.isl=il}
// ---------- marcadores ----------
const BEAM=(c,r)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,40,20,1,true).translate(0,20,0),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.visible=false;A.scene.add(m);return m};
const objB=BEAM(0xffd23f,2.2);let wsB=[];
function label(t,c){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const g=cv.getContext('2d');g.font='900 64px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=c;g.shadowBlur=18;g.fillStyle=c;g.fillText(t,256,64);g.fillStyle='#fff';g.shadowBlur=0;g.fillText(t,256,64);const tx=new T.CanvasTexture(cv);const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:false}));sp.scale.set(10,2.5,1);return sp}
function buildWS(){for(const w of[P.wsC,P.wsI]){if(!w)continue;const b=BEAM(0x3cf0ff,3.2);b.position.set(w.x,0,w.z);b.visible=true;b.scale.y=.35;const ring=new T.Mesh(new T.RingGeometry(4.2,5,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x3cf0ff,transparent:true,opacity:.8,fog:false}));ring.position.set(w.x,.12,w.z);A.scene.add(ring);const lb=label('🔧 '+tr('OFICINA','WORKSHOP'),'#3cf0ff');lb.position.set(w.x,7.5,w.z);A.scene.add(lb);wsB.push(b)}}
const near=(p,q,r)=>q&&Math.hypot(p.x-q.x,p.z-q.z)<r;
// ---------- falas ----------
let subQ=[],subT=0;function say(lines,net){if(coop()&&NR==='H'&&!net){lines=sib(lines);rsend({k:'say',l:lines})}subQ=subQ.concat(lines);if(subT<=0)nextSub()}
// co-op: tu e teu amigo viram IRMÃOS (a Mae e dos dois)
function sib(L){return L.map(l=>[String(l[0]).replace(/Meu filho/g,'Meus filhos').replace(/\bfilho\b/g,'filhos').replace(/desculpa te chamar/g,'desculpa chamar vocês').replace(/My boy/g,'My boys').replace(/\bhoney\b/g,'kids').replace(/<b>(Você|You):<\/b>/,'<b>'+tr('Irmãos','Siblings')+':</b>'),l[1],l[2]])}
function nextSub(){const l=subQ.shift();if(!l){sub.style.display='none';subT=0;return}sub.innerHTML=l[0];sub.style.display='block';subT=l[1]||4.5;if(l[2]==='tosse')cough()}
let AC=null;function cough(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;for(let i=0;i<3;i++){const n=AC.createBufferSource(),b=AC.createBuffer(1,AC.sampleRate*.22,AC.sampleRate),d=b.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=(Math.random()*2-1)*Math.pow(1-j/d.length,2.2);n.buffer=b;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=520+i*60;f.Q.value=.9;const g=AC.createGain();g.gain.value=.5;n.connect(f).connect(g).connect(AC.destination);n.start(t+i*.32)}}catch(e){}}
const M=(t)=>'<b>'+tr('Mãe','Mom')+':</b> '+t,V=(t)=>'<b>'+tr('Você','You')+':</b> '+t,D=(t)=>'<b>'+tr('Dra. Inês','Dr. Ines')+':</b> '+t,F=(t)=>'<b>'+tr('Seu Jorge (farmácia)','Mr. Jorge (pharmacy)')+':</b> '+t;
function wc(t){if(typeof coop==='function'&&coop()&&NR==='H'){t=t.replace(/\bFilho\b/g,'Filhos').replace(/\bfilho\b/g,'filhos').replace(/\bHoney\b/g,'Kids').replace(/\bhoney\b/g,'kids');rsend({k:'wc',t})}A.wc(tr('Mãe','Mom'),'👩',t)}
// ---------- historia ----------
const CH=()=>[null,
 {t:tr('Vai ver a Mãe','Go see Mom'),s:tr('Ela mandou mensagem, tá tossindo muito','She texted, she can\'t stop coughing'),at:P.mae},
 {t:tr('Leva a Mãe na Clínica Neon','Take Mom to the Neon Clinic'),s:tr('De carro. Ela tá contigo 👩','By car. She\'s with you 👩'),at:P.cli,car:1},
 {t:tr('Junta R$ 8.000 e paga o tratamento','Save $8,000 and pay for the treatment'),s:tr('Na clínica. Bicos (J) ajudam','At the clinic. Side jobs (J) help'),at:P.cli,cash:8000},
 {t:tr('Busca o remédio na Farmácia da Ilha','Get the medicine at the Island Pharmacy'),s:tr('O Seu Jorge separou o último lote','Mr. Jorge saved the last batch'),at:P.far},
 {t:tr('Leva o remédio pra Mãe','Bring the medicine to Mom'),s:tr('Antes de esquentar!','Before it warms up!'),at:P.mae,tm:420},
 {t:tr('Visita a Mãe depois de dormir','Visit Mom after you sleep'),s:'',at:P.mae,vis:1},
 {t:tr('Último exame: leva a Mãe na Clínica','Last checkup: take Mom to the Clinic'),s:tr('De carro. Hoje sai o resultado final 🩺','By car. The final result comes out today 🩺'),at:P.cli,car:1},
 {t:tr('Volta na casa da Mãe','Go back to Mom\'s place'),s:tr('Ela disse que tem uma surpresa 🎉','She says there\'s a surprise 🎉'),at:P.mae},
 null];
let chT=0;
function chArrive(c){const ch=S.ch;
 if(ch===1){say([[M(tr('Oi, filho... *cof cof*... desculpa te chamar.','Hi, honey... *cough*... sorry to call you.')),5,'tosse'],[V(tr('Mãe, faz quanto tempo essa tosse?','Mom, how long have you had this cough?')),4],[M(tr('Umas semanas. Tem sangue às vezes... e tô sem força.','A few weeks. Sometimes there\'s blood... and I\'m so tired.')),5.5,'tosse'],[V(tr('Chega. Vou te levar na clínica agora.','That\'s it. I\'m taking you to the clinic now.')),4],[M(tr('Clínica é caro, filho...','Clinics are expensive, honey...')),4],[V(tr('Eu dou um jeito. Sempre dou.','I\'ll figure it out. I always do.')),4]]);go(2)}
 else if(ch===2){if(!A.inCar()&&!(coop()&&others().some(m=>m.c))&&!MP.blind){A.msg(tr('Pega um carro pra levar ela 🚗','Get a car to take her 🚗'),'#ffd23f',2);return}
  say([[D(tr('Fiz os exames. É tuberculose.','I ran the tests. It\'s tuberculosis.')),5],[V(tr('...Tuberculose? Isso ainda existe?','...Tuberculosis? That still exists?')),4],[D(tr('Existe, e tem cura. O tratamento é longo, uns 6 meses, mas funciona.','It does, and it\'s curable. The treatment is long, about 6 months, but it works.')),6],[D(tr('O pacote do tratamento fica R$ 8.000. Ela precisa começar logo.','The treatment package is $8,000. She needs to start soon.')),5.5],[M(tr('Eu não quero dar trabalho... *cof*','I don\'t want to be a burden... *cough*')),4.5,'tosse'],[V(tr('Você nunca deu trabalho. Deixa comigo.','You were never a burden. Leave it to me.')),4.5]]);
  wc(tr('Filho, obrigada por hoje. Fiquei com medo, mas fiquei feliz que tu veio ❤️','Honey, thank you for today. I was scared, but I\'m glad you came ❤️'));go(3)}
 else if(ch===3){if(A.cash()<8000){A.msg(tr('Faltam R$ ','You still need $')+(8000-A.cash()).toLocaleString(),'#ffd23f',2.5);return}A.cash(-8000);
  say([[D(tr('Pagamento feito. Só tem um problema...','Payment done. There\'s just one problem...')),4.5],[D(tr('O remédio acabou aqui. A Farmácia da Ilha tem o último lote.','We\'re out of the medicine. The Island Pharmacy has the last batch.')),5.5],[V(tr('Tô indo.','On my way.')),3]]);go(4)}
 else if(ch===4){say([[F(tr('Você é o filho da dona Rosa? Tá aqui, guardei pra ela.','You\'re Rosa\'s son? Here, I saved it for her.')),5],[F(tr('Tem que ficar gelado. Corre, mas sem loucura, hein!','It has to stay cold. Hurry, but don\'t be reckless!')),5]]);go(5)}
 else if(ch===5){say([[V(tr('Mãe! Chegou o remédio.','Mom! The medicine is here.')),4],[M(tr('Meu filho... *cof*... nem sei o que dizer.','My boy... *cough*... I don\'t know what to say.')),5,'tosse'],[V(tr('Diz que vai tomar certinho, todo dia.','Say you\'ll take it right, every day.')),4],[M(tr('Todo dia. Prometo.','Every day. I promise.')),4]]);S.vis=0;S.sl=0;go(6)}
 else if(ch===6){if(S.sl<=S.vis){A.msg(tr('Dorme (salva) e volta amanhã 🛏️','Sleep (save) and come back tomorrow 🛏️'),'#ffd23f',2.5);return}S.vis++;
  const L=[[[M(tr('Hoje tossi menos. Tô tomando tudo certinho.','I coughed less today. I\'m taking everything right.')),5],[V(tr('Isso! Um dia de cada vez.','That\'s it! One day at a time.')),4]],
   [[M(tr('Fui até a padaria a pé! A Dra. Inês disse que o pulmão tá reagindo.','I walked to the bakery! Dr. Ines says my lungs are responding.')),6],[V(tr('Eu sabia, mãe.','I knew it, Mom.')),3.5]],
   [[M(tr('O exame deu negativo. Ainda vou terminar o tratamento, mas... eu tô bem, filho.','The test came back negative. I\'ll still finish the treatment, but... I\'m okay, honey.')),6.5],[V(tr('...Você me deu um susto.','...You scared me.')),4],[M(tr('E você me salvou. Agora vai, vai viver tua vida. E me liga!','And you saved me. Now go live your life. And call me!')),6]]];
  say(L[Math.min(2,S.vis-1)]);if(S.vis>=3){setTimeout(()=>wc(tr('Filho, a Dra. Inês marcou o último exame pra hoje. Me leva? 🩺','Honey, Dr. Ines booked my last checkup for today. Will you take me? 🩺')),18000);go(7)}else save()}
 else if(ch===7){if(!A.inCar()&&!(coop()&&others().some(m=>m.c))&&!MP.blind){A.msg(tr('Pega um carro pra levar ela 🚗','Get a car to take her 🚗'),'#ffd23f',2);return}
  say([[D(tr('Raio-x limpo. Exame de escarro negativo de novo.','Clear X-ray. Sputum test negative again.')),5],[D(tr('Dona Rosa... a senhora tá curada. Alta!','Mrs. Rosa... you are cured. You\'re discharged!')),5],[M(tr('Curada?! Ai, meu Deus... *chora*','Cured?! Oh my God... *cries*')),4.5],[V(tr('Eu disse, mãe. Eu disse.','I told you, Mom. I told you.')),4],[M(tr('Me leva pra casa? Preparei uma coisinha pra ti 😊','Take me home? I made a little something for you 😊')),5]]);go(8)}
 else if(ch===8){finale();if(coop())rsend({k:'fin'})}}
// ---------- FINAL: festa na casa da Mae + fogos + creditos ----------
let FIN=null;
function finale(net){if(FIN)return;const c=P.mae;if(!c)return;const q=A.pos(),dx=q.x-c.x,dz=q.z-c.z,dl=Math.hypot(dx,dz)||1,ux=dx/dl,uz=dz/dl,px=-uz,pz=ux;
 // o grupo fica entre voce e a porta, de frente pra voce
 const gx=c.x+ux*4,gz=c.z+uz*4,face=Math.atan2(ux,uz);const N=[];
 const add=(sh,pa,ha,o)=>{try{N.push(A.npc(sh,pa,ha,gx+px*o,gz+pz*o,face))}catch(e){}};
 add(0xf2a6cf,0x4a3a6a,0x9a9a9a,0);add(0xf4f4f6,0x2a3a5a,0x2a1a10,-1.6);add(0x3a8a4a,0x3a2a1a,0xd8d8d8,1.6);
 const bars=el('<div id="stCine"><div class="t"></div><div class="b"></div><div class="fd"></div></div>');
 const fw=[];const FW=new T.Group();A.scene.add(FW);let fwT=0;
 const boom=(x,y,z)=>{const n=70,g=new T.BufferGeometry(),pos=new Float32Array(n*3),col=new Float32Array(n*3),vel=[];const h=Math.random(),cc=new T.Color().setHSL(h,1,.6),c2=new T.Color().setHSL((h+.15)%1,1,.7);
  for(let i=0;i<n;i++){pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;const a=Math.random()*Math.PI*2,b=Math.acos(Math.random()*2-1),sp=10+Math.random()*7;vel.push([Math.sin(b)*Math.cos(a)*sp,Math.cos(b)*sp,Math.sin(b)*Math.sin(a)*sp]);const k=i%3?cc:c2;col[i*3]=k.r;col[i*3+1]=k.g;col[i*3+2]=k.b}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
  const m=new T.Points(g,new T.PointsMaterial({size:1.1,vertexColors:true,transparent:true,opacity:1,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.frustumCulled=false;FW.add(m);fw.push({m,vel,t:0});try{A.sfx('crash')}catch(e){}};
 const sky=[gx-ux*30,26,gz-uz*30];// fogos atras da casa
 FIN={t:0,N,bars};A.clearKeys&&A.clearKeys();document.body.classList.add('rnCine');objB.visible=false;
 say([[M(tr('SURPRESA! 🎉','SURPRISE! 🎉')),3.5],[D(tr('Viemos comemorar a alta da dona Rosa!','We came to celebrate Mrs. Rosa\'s discharge!')),4.5],[F(tr('E eu trouxe bolo. Gelado, igual o remédio 😄','And I brought cake. Cold, just like the medicine 😄')),4.5],
  [M(tr('Filho... tu correu essa cidade inteira por mim.','Honey... you drove across this whole city for me.')),5],[V(tr('Faria tudo de novo, mãe.','I\'d do it all again, Mom.')),4],[M(tr('Agora olha pro céu ✨','Now look at the sky ✨')),4]],net);
 A.cine(dt=>{const F=FIN;if(!F)return null;F.t+=dt;const t=F.t;
  // fogos a partir dos 25 s
  if(t>25&&t<40){fwT-=dt;if(fwT<=0){fwT=.35+Math.random()*.5;boom(sky[0]+(Math.random()-.5)*40,sky[1]+Math.random()*16,sky[2]+(Math.random()-.5)*40)}}
  for(let i=fw.length-1;i>=0;i--){const f=fw[i];f.t+=dt;const a=f.m.geometry.attributes.position;for(let j=0;j<f.vel.length;j++){const v=f.vel[j];v[1]-=6*dt;v[0]*=1-dt*.9;v[1]*=1-dt*.9;v[2]*=1-dt*.9;a.array[j*3]+=v[0]*dt;a.array[j*3+1]+=v[1]*dt;a.array[j*3+2]+=v[2]*dt}a.needsUpdate=true;f.m.material.opacity=Math.max(0,1-f.t/2.2);if(f.t>2.3){FW.remove(f.m);f.m.geometry.dispose();fw.splice(i,1)}}
  const fd=F.bars.querySelector('.fd');fd.style.opacity=t<1.2?1-t/1.2:t>40?Math.min(1,(t-40)/2):0;
  if(t>42.5){finEnd(net);return null}
  if(t<25){const a=face+Math.PI*.35+t*.045,r=7.5;return{p:[gx+Math.sin(a)*r,2.1+t*.02,gz+Math.cos(a)*r],l:[gx,1.4,gz]}}
  // grua: sobe atras do grupo e olha pros fogos
  const k=Math.min(1,(t-25)/6),e=k*k*(3-2*k),bx=gx+ux*7,bz=gz+uz*7;return{p:[bx,2+e*6,bz],l:[gx+(sky[0]-gx)*e,1.4+(sky[1]-1.4)*e,gz+(sky[2]-gz)*e]}})}
function finEnd(net){const F=FIN;if(!F)return;FIN=null;subQ.length=0;nextSub();document.body.classList.remove('rnCine');for(const n of F.N)try{A.remPedDel(n)}catch(e){}
 const b=F.bars;b.querySelector('.fd').style.opacity=1;
 const cr=el(`<div id="stCred"><div class="in"><h1>💛 ${tr('A tosse da Mãe','Mom\'s cough')}</h1><h2>${tr('FIM','THE END')}</h2>
 <p>${tr('Tu rodou','You drove')} <b>${(ST.km||0).toFixed(1)} km</b> · ${tr('velocidade máx.','top speed')} <b>${ST.top|0} km/h</b> · ${tr('fugas da polícia','police escapes')} <b>${ST.esc|0}</b></p>
 <p class="tb">🫁 ${tr('Tuberculose tem cura. Tosse por mais de 3 semanas? Procura um posto de saúde. No Brasil o tratamento é gratuito pelo SUS.','Tuberculosis is curable. Coughing for more than 3 weeks? See a doctor. Treatment works, and in many countries it is free.')}</p>
 <p>Dra. Inês · Seu Jorge · ${tr('Dona Rosa','Mrs. Rosa')} · ${tr('e você','and you')}</p><p style="opacity:.6">Neon Route · sobt-games</p>
 <button>${tr('Continuar 💛','Continue 💛')}</button></div></div>`);
 const done=()=>{cr.remove();b.remove();if(!net){A.cash(2000);if(coop())rsend({k:'rw',v:2000,m:tr('📖 HISTÓRIA CONCLUÍDA · +R$ 2.000','📖 STORY COMPLETE · +$2,000')});A.msg(tr('📖 HISTÓRIA CONCLUÍDA · +R$ 2.000','📖 STORY COMPLETE · +$2,000'),'#7dff5c',4);wc(tr('Te amo, filho. Obrigada por não desistir de mim 💛','Love you, honey. Thank you for not giving up on me 💛'));go(9)}};
 cr.querySelector('button').onclick=done;setTimeout(()=>{if(cr.isConnected)done()},45000)}
function go(n){S.ch=n;chT=0;S.cs={ch:n,cash:A.cash(),vis:S.vis|0,sl:S.sl|0};save();refresh()}
// ---------- campanha (dinheiro separado, salva por capitulo) ----------
function cSet(v){A.cash(v-A.cash())}
function campStart(cont){S.bak=A.cash();S.on=1;SM=null;if(cont&&S.cp){S.ch=S.cp.ch;S.vis=S.cp.vis|0;S.sl=S.cp.sl|0;cSet(S.cp.cash|0);S.t0=0}else{S.ch=0;S.vis=0;S.sl=0;S.t0=20;S.cp=null;cSet(0)}chT=0;S.cs={ch:S.ch,cash:A.cash(),vis:S.vis,sl:S.sl};save();lastT=null;refresh();A.msg(tr('📖 Campanha: dinheiro começa do zero','📖 Campaign: money starts from zero'),'#ffd23f',3)}
function campSave(){S.cp=Object.assign({},S.cs);save();A.msg(tr('💾 Campanha salva (início do capítulo ','💾 Campaign saved (start of chapter ')+Math.max(1,S.cp.ch)+')','#7dff5c',3)}
function campExit(){if(!S.on)return;S.on=0;SM=null;cSet(S.bak|0);save();lastT=null;A.setWp(null);A.msg(tr('🚪 Saiu da campanha · teu dinheiro voltou','🚪 Left the campaign · your money is back'),'#8ff9ff',3)}
// ---------- missoes opcionais ----------
let SM=null;const SIDE=()=>[
 {id:'ent',n:tr('📦 Entrega expressa','📦 Express delivery'),d:tr('Pega o pacote numa loja e entrega em outra no tempo','Grab a package at one store and drop it at another in time'),r:600},
 {id:'taxi',n:tr('🚕 Corrida de app','🚕 Ride-share trip'),d:tr('Busca o passageiro e leva no destino (de carro)','Pick up the passenger and drive them there'),r:450},
 {id:'cp',n:tr('🏁 Racha dos checkpoints','🏁 Checkpoint run'),d:tr('Passa por 4 pontos antes do tempo acabar','Hit 4 checkpoints before time runs out'),r:900},
 {id:'fuga',n:tr('🚓 Fuga','🚓 Getaway'),d:tr('Chega em 3 estrelas e despista a polícia','Reach 3 stars and lose the cops'),r:800}];
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function startSide(id,from){if(SM)return;const c=P.city.filter(Boolean);if(c.length<4&&id!=='fuga')return;const q=A.pos();
 if(id==='ent'||id==='taxi'){let a=from||rnd(c),b=rnd(c);for(let i=0;i<20&&(b===a||Math.hypot(a.x-b.x,a.z-b.z)<250);i++)b=rnd(c);SM={id,st:0,pts:[a,b],t:Math.round(Math.hypot(a.x-b.x,a.z-b.z)/11+40),tl:0}}
 else if(id==='cp'){const pts=[];for(let i=0;i<4;i++)pts.push(rnd(c));SM={id,st:0,pts,t:0,tl:0};let tt=0,pv=q;for(const p of pts){tt+=Math.hypot(p.x-pv.x,p.z-pv.z)/14;pv=p}SM.t=Math.round(tt+30);SM.tl=SM.t}
 else SM={id,st:0,pts:[],t:180,tl:180};close();A.msg(SIDE().find(s=>s.id===id).n,'#3cf0ff',2.5);refresh()}
// ---------- pontos no mapa: Mãe (M), entrega (📦 no mapa), o resto escondido (só o anel quando chega perto) ----------
let SP=null,spL=null,spLock=null;
function spLb(s){const t=s.id==='mae'?'👩 '+tr('Mãe','Mom'):SIDE().find(x=>x.id===s.id).n,lb=label(t,s.cs);lb.scale.set(7,1.75,1);lb.position.set(s.p.x,4.6,s.p.z);A.scene.add(lb);return lb}
function spots(){if(SP)return SP;SP=[];const c=(P.city||[]).filter(Boolean),av=c.filter(p=>p!==P.mae&&p!==P.wsC&&p!==P.cli),ix=[2,5,9,13];
 const mk=(id,p,col,cs,hid)=>{const ring=new T.Mesh(new T.RingGeometry(2.6,3.3,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.85,fog:false}));ring.position.set(p.x,.13,p.z);A.scene.add(ring);const s={id,p,hid,ring,cs};s.lb=spLb(s);SP.push(s)};
 if(P.mae)mk('mae',P.mae,0xff3ec8,'#ff3ec8',false);
 ['ent','taxi','cp','fuga'].forEach((id,i)=>{const p=av.length?av[Math.min(av.length-1,ix[i])]:null;if(p)mk(id,p,id==='ent'?0xffd23f:0xb06cff,id==='ent'?'#ffd23f':'#b06cff',id!=='ent')});spL=PT();return SP}
function spTick(q){const L=spots();if(PT()!==spL){spL=PT();for(const s of L){A.scene.remove(s.lb);try{s.lb.material.map.dispose()}catch(e){}s.lb=spLb(s)}}
 const pins=[];if(P.mae)pins.push({x:P.mae.x,z:P.mae.z,t:'M',c:'#ff3ec8'});
 for(const s of L){const d=Math.hypot(q.x-s.p.x,q.z-s.p.z);let v=!MP.blind&&(s.id==='mae'?!S.on:!SM);if(v&&s.hid&&d>45)v=false;s.ring.visible=s.lb.visible=v;
  if(s.id==='ent'&&v)pins.push({x:s.p.x,z:s.p.z,t:'📦',c:'#ffd23f'});
  if(spLock===s.id&&d>15)spLock=null;
  if(v&&d<4.2&&!spLock&&!panOpen){spLock=s.id;if(s.id==='mae'){A.msg('👩 '+tr('Casa da Mãe','Mom\'s place'),'#ff3ec8',2);open('mis')}else startSide(s.id,s.p)}}
 if(A.pins)A.pins(pins)}
function sideDone(ok){const s=SIDE().find(x=>x.id===SM.id);if(ok){A.cash(s.r);S.sd=(S.sd||0)+1;save();A.msg(tr('✅ Missão feita! +R$ ','✅ Job done! +$')+s.r,'#7dff5c',3)}else A.msg(tr('❌ Não deu tempo','❌ Out of time'),'#ff5a7a',3);SM=null;refresh()}
function sideTick(dt,q){if(!SM)return;const s=SM;
 if(s.id==='fuga'){s.tl-=dt;if(s.st===0&&A.wanted()>=3)s.st=1;if(s.st===1&&A.wanted()===0)return sideDone(true);if(s.tl<=0)return sideDone(false);return}
 if(s.id==='ent'||s.id==='taxi'){const tg=s.pts[s.st];if(s.st===1){s.tl-=dt;if(s.tl<=0)return sideDone(false)}
  if(near(q,tg,9)){if(s.id==='taxi'&&!A.inCar()){return}if(s.st===0){s.st=1;s.tl=s.t;A.msg(s.id==='taxi'?tr('🧍 Passageiro entrou','🧍 Passenger in'):tr('📦 Pacote pego','📦 Package picked up'),'#3cf0ff',2)}else return sideDone(true)}return}
 if(s.id==='cp'){s.tl-=dt;if(s.tl<=0)return sideDone(false);if(near(q,s.pts[s.st],10)){s.st++;A.msg('🏁 '+s.st+'/4','#ffd23f',1.2);if(s.st>=4)return sideDone(true)}}}
// ---------- conquistas ----------
const ACHL=()=>[
 ['km1','🚗',tr('Primeiro rolê','First ride'),tr('Anda 1 km','Travel 1 km'),()=>ST.km>=1],
 ['km100','🛣️',tr('Estradeiro','Road warrior'),tr('Anda 100 km','Travel 100 km'),()=>ST.km>=100],
 ['v200','💨',tr('200 por hora','200 an hour'),tr('Chega a 200 km/h','Hit 200 km/h'),()=>ST.top>=200],
 ['v300','🚀',tr('Barreira do som (quase)','Sound barrier (almost)'),tr('Chega a 300 km/h','Hit 300 km/h'),()=>ST.top>=300],
 ['w3','🚓',tr('Procurado','Wanted'),tr('Chega a 3 estrelas','Reach 3 stars'),()=>ST.mw>=3],
 ['w5','⭐',tr('Inimigo público','Public enemy'),tr('Chega a 5 estrelas','Reach 5 stars'),()=>ST.mw>=5],
 ['esc','🫥',tr('Sumiu do mapa','Off the grid'),tr('Despista a polícia','Lose the cops'),()=>ST.esc>=1],
 ['c10k','💵',tr('Dez mil','Ten grand'),tr('Tenha R$ 10.000','Have $10,000'),()=>ST.cmax>=10000],
 ['c100k','💰',tr('Rico da Rota','Route rich'),tr('Tenha R$ 100.000','Have $100,000'),()=>ST.cmax>=100000],
 ['tune','🔧',tr('Mecânico de garagem','Garage mechanic'),tr('Tuna um carro na oficina','Tune a car at the workshop'),()=>ST.tune>=1],
 ['full','🏎️',tr('Full tuning','Fully tuned'),tr('Motor e turbo no máximo','Max engine and turbo'),()=>ST.full>=1],
 ['ws2','🗺️',tr('Turista mecânico','Workshop tourist'),tr('Visita as 2 oficinas','Visit both workshops'),()=>(ST.ws|0)===3],
 ['kq','🏍️',tr('Ganhou do Kaique','Beat Kaique'),tr('Vence um racha do Kaique','Win a race against Kaique'),()=>{const k=LS('rotaNeon.kq',{});return(k.w|0)>=1}],
 ['side1','📦',tr('Bico','Side hustle'),tr('Faz 1 missão opcional','Finish 1 side job'),()=>(S.sd|0)>=1],
 ['side10','🧰',tr('Faz-tudo','Jack of all trades'),tr('Faz 10 missões opcionais','Finish 10 side jobs'),()=>(S.sd|0)>=10],
 ['ch2','🏥',tr('Diagnóstico','Diagnosis'),tr('Leva a Mãe na clínica','Take Mom to the clinic'),()=>S.ch>=3],
 ['ch5','💊',tr('O último lote','The last batch'),tr('Entrega o remédio','Deliver the medicine'),()=>S.ch>=6],
 ['end','💛',tr('Não desistiu','Never gave up'),tr('Termina a história','Finish the story'),()=>S.ch>=9],
 ['pet','🐾',tr('Melhor amigo','Best friend'),tr('Adota um pet','Adopt a pet'),()=>{const p=LS('rotaNeon.pet',null);return!!(p&&(p.pets||p.list||p.length||Object.keys(p).length))}],
 ['mp','🌐',tr('Não tá sozinho','Not alone'),tr('Joga no multiplayer','Play multiplayer'),()=>ST.mp>=1]];
function achTick(){let n=0;for(const[id,ic,nm,,f]of ACHL()){if(ACH[id])continue;let ok=false;try{ok=f()}catch(e){}if(ok){ACH[id]=Date.now();n++;A.msg('🏆 '+tr('Conquista: ','Achievement: ')+ic+' '+nm,'#ffd23f',3.5);try{A.sfx('coin')}catch(e){}}}if(n)SV('rotaNeon.ach',ACH)}
// ---------- oficina ----------
const COLS=[0xff2e9a,0x3cf0ff,0xffd23f,0x7dff5c,0xff5a2a,0xb06cff,0xf4f4f8,0x16161c];
function wsHere(){const q=A.pos();return(near(q,P.wsC,9)?1:0)|(near(q,P.wsI,9)?2:0)}
function tuneUI(){const c=A.car(),b=pan.querySelector('.bx');if(!c){b.innerHTML='<h2>🔧 '+tr('Oficina Neon','Neon Workshop')+'</h2><p>'+tr('Chega de carro ou moto.','Drive in with a car or bike.')+'</p><button class="g" data-x>OK</button>';return}
 c.tn=c.tn||{m:0,t:0};if(!c.tnB)c.tnB={mx:c.max/(1+.12*c.tn.m),ac:c.acc/(1+.2*c.tn.t)};const kmh=Math.round(c.max*3.6),pm=[1500,3000,6000],pt=[1000,2000,4000];
 b.innerHTML=`<h2>🔧 ${tr('Oficina Neon (oficial)','Neon Workshop (official)')}</h2><p style="opacity:.75">${tr('Velocidade máx','Top speed')}: <b>${kmh} km/h</b> · ${tr('Seu dinheiro','Your cash')}: <b>R$ ${A.cash().toLocaleString()}</b></p>
 <div class="it"><div class="tx">⚙️ ${tr('Motor','Engine')} ${c.tn.m}/3<small>+12% ${tr('velocidade máx','top speed')}</small></div><button data-m ${c.tn.m>=3?'disabled':''}>${c.tn.m>=3?'MAX':'R$ '+pm[c.tn.m].toLocaleString()}</button></div>
 <div class="it"><div class="tx">🌀 Turbo ${c.tn.t}/3<small>+20% ${tr('aceleração','acceleration')}</small></div><button data-t ${c.tn.t>=3?'disabled':''}>${c.tn.t>=3?'MAX':'R$ '+pt[c.tn.t].toLocaleString()}</button></div>
 <div class="it"><div class="tx">🎨 ${tr('Pintura','Paint')}<small>R$ 300</small></div><div>${COLS.map(x=>`<span class="sw" data-c="${x}" style="background:#${x.toString(16).padStart(6,'0')}"></span>`).join('')}</div></div>
 <div style="text-align:right;margin-top:10px"><button class="g" data-x>${tr('Sair (T)','Leave (T)')}</button></div>`;
 const buy=(v,f)=>{if(A.cash()<v){A.msg(tr('Sem grana 💸','Not enough cash 💸'),'#ff5a7a',1.5);return}A.cash(-v);f();ST.tune++;if(c.tn.m>=3&&c.tn.t>=3)ST.full=1;SV('rotaNeon.stats',ST);try{A.sfx('coin')}catch(e){}tuneUI()};
 const bm=b.querySelector('[data-m]'),bt=b.querySelector('[data-t]');if(bm)bm.onclick=()=>buy(pm[c.tn.m],()=>{c.tn.m++;c.max=c.tnB.mx*(1+.12*c.tn.m)});if(bt)bt.onclick=()=>buy(pt[c.tn.t],()=>{c.tn.t++;c.acc=c.tnB.ac*(1+.2*c.tn.t)});
 b.querySelectorAll('[data-c]').forEach(s=>s.onclick=()=>buy(300,()=>A.repaint(c,+s.dataset.c)))}
// ---------- multiplayer: SALAS P2P sem servidor (estrela: o host liga em todo mundo). Normal ate 10, host cego ate 11 (10 jogando) ----------
const ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}];
const MP={tab:'on',code:'',st:tr('desconectado','offline'),name:LS('rotaNeon.mpName','')||('Neon'+Math.floor(Math.random()*900+100)),hub:false,room:null,peers:new Map(),rems:new Map(),hubId:null,t:0,man:null};
async function pack(o){const s=JSON.stringify(o);try{if(window.CompressionStream){const cs=new Blob([s]).stream().pipeThrough(new CompressionStream('deflate-raw'));const b=new Uint8Array(await new Response(cs).arrayBuffer());let r='';for(const x of b)r+=String.fromCharCode(x);return'Z'+btoa(r)}}catch(e){}return'J'+btoa(unescape(encodeURIComponent(s)))}
async function unpack(c){c=c.trim();if(c[0]==='Z'){const b=Uint8Array.from(atob(c.slice(1)),x=>x.charCodeAt(0));const ds=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return JSON.parse(await new Response(ds).text())}return JSON.parse(decodeURIComponent(escape(atob(c.slice(1)))))}
const gather=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const f=()=>{if(pc.iceGatheringState==='complete'){pc.removeEventListener('icegatheringstatechange',f);r()}};pc.addEventListener('icegatheringstatechange',f);setTimeout(r,4000)});
const conn=()=>{for(const P of MP.peers.values())if(P.ok)return true;return false};
const nOk=()=>{let n=0;for(const P of MP.peers.values())if(P.ok)n++;return n};
function newPeer(id,asHub){dropPeer(id,true);const pc=new RTCPeerConnection({iceServers:ICE}),P={id,pc,dc:null,rc:null,ok:false};MP.peers.set(id,P);
 pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s==='failed'||s==='closed'||s==='disconnected')dropPeer(id);if(panOpen==='mp')paintSoon()};
 pc.ondatachannel=e=>chan(P,e.channel);pc.ontrack=e=>rrShow(e.streams&&e.streams[0]||new MediaStream([e.track]));if(asHub){chan(P,pc.createDataChannel('rn',{ordered:false,maxRetransmits:0}));chan(P,pc.createDataChannel('rr',{ordered:true}))}return P}
function chan(P,dc){if(dc.label==='rr'){P.rc=dc;const op=()=>{if(P.ok)return;P.ok=true;onOpen(P)};dc.onopen=op;if(dc.readyState==='open')op()}else P.dc=dc;dc.onmessage=e=>{try{onMsg(P,JSON.parse(e.data))}catch(x){}}}
function dropPeer(id,quiet){const P=MP.peers.get(id);if(!P)return;MP.peers.delete(id);try{P.pc.close()}catch(e){}
 if(MP.hub){remGone(id);bcast({k:'bye',pid:id},1)}else{for(const k of[...MP.rems.keys()])remGone(k);MP.hubId=null;MP.st=tr('desconectado','offline')}
 if(!quiet&&P.ok)A.msg('🌐 '+tr('Alguém saiu da sala','Someone left the room'),'#ffd23f',2);if(!MP.peers.size)netReset();if(panOpen==='mp')paintSoon()}
function sendU(P,o){const c=P.dc&&P.dc.readyState==='open'?P.dc:P.rc;if(c&&c.readyState==='open')try{c.send(typeof o==='string'?o:JSON.stringify(o))}catch(e){}}
function sendR(P,o){const c=P.rc&&P.rc.readyState==='open'?P.rc:P.dc;if(c&&c.readyState==='open')try{c.send(typeof o==='string'?o:JSON.stringify(o))}catch(e){}}
function bcast(o,rel,except){const j=JSON.stringify(o);for(const P of MP.peers.values())if(P!==except&&P.ok)(rel?sendR:sendU)(P,j)}
const rsend=o=>bcast(o,1);
function onOpen(P){ST.mp=1;SV('rotaNeon.stats',ST);MP.st=tr('conectado ✅','connected ✅');A.msg('🌐 '+tr('Multiplayer conectado!','Multiplayer connected!'),'#7dff5c',3);
 if(MP.hub){const one=nOk()===1&&!MP.blind&&(!MP.room||MP.room.m<=2||true);if(nOk()===1&&!MP.blind)hello(P);else{setRole('H');sendR(P,{k:'role',r:'G'})}if(nOk()>1&&NR!=='H'){setRole('H');bcast({k:'role',r:'G'},1)}}
 else hello(P);if(panOpen==='mp')paint()}
function onMsg(P,o){const k=o.k;if(k==='cam'){if(P.rr)P.rr.cam=o;return}if(k==='slow'){rrAsk(P,o.ms,o.p);return}if(k==='pg'){sendU(P,{k:'po',t:o.t});return}if(k==='po'){RR.ping=Math.round(performance.now()-o.t);return}if(k==='rr'){rrClient(o.on);return}if(k==='sdp'){rrSdp(P,o);return}
 if(k==='s'){if(MP.hub){o.pid=P.id;P.n=o.n;bcast(o,0,P)}remSet(o.pid||'h',o)}
 else if(k==='bye'){remGone(o.pid)}
 else if(k==='c'){if(MP.hub)bcast(o,1,P);A.msg('💬 '+(o.n||'?')+': '+String(o.t).slice(0,120),'#8ff9ff',4);qcLog(o.n||'?',String(o.t).slice(0,120))}
 else if(k==='w'){if(NR==='G'&&(o.b||Math.hypot(o.x-A.pos().x,o.z-A.pos().z)<300)){NX.wr=performance.now();A.net.apply(o)}}
 else if(k==='hi'){NX.them=o;decide()}else if(k==='pf'){NX.pf=o;NX.pfT=performance.now()}else if(k==='sw'){setRole('H');NX.cd=performance.now()}else if(k==='role'){setRole(o.r)}
 else if(k==='tk'||k==='kp'){if(NR==='H')A.net.event(o);else if(MP.hub)bcast(o,1,P)}
 else if(k==='cs'){if(NR==='G')campSync(o);if(MP.hub)bcast(o,1,P)}
 else if(k==='creq'){if(NR==='H'){if(o.a==='start')campStart(false);else if(o.a==='cont')campStart(true);else if(o.a==='exit')campExit();else if(o.a==='save')campSave()}else if(MP.hub)bcast(o,1,P)}
 else if(k==='say'){say(o.l,1);if(MP.hub)bcast(o,1,P)}else if(k==='wc'){A.wc(tr('Mãe','Mom'),'👩',o.t);if(MP.hub)bcast(o,1,P)}else if(k==='rw'){A.cash(o.v);A.msg(o.m,'#7dff5c',4);if(MP.hub)bcast(o,1,P)}else if(k==='fin'){finale(1);if(MP.hub)bcast(o,1,P)}}
// ---------- quem simula o mundo: com 2 jogadores, o aparelho mais forte; com mais gente ou host cego, o host da sala ----------
try{A.net.setEv(o=>rsend(o))}catch(e){}
let NR=null;const NX={me:null,them:null,pf:null,pfT:0,cd:0,wt:0,pt:0,ct:0,wr:0};
function hello(P){const m=A.net.med();NX.me={k:'hi',sp:A.net.spec(),ms:m.ms,r:Math.random()};NR=null;sendR(P,NX.me);decide()}
function decide(){const a=NX.me,b=NX.them;if(!a||!b||NR)return;let h;const sa=a.sp.sc,sb=b.sp.sc;
 if(Math.abs(sa-sb)>Math.max(sa,sb)*.03)h=sa>sb;else{const fa=a.ms>0?1000/a.ms:0,fb=b.ms>0?1000/b.ms:0;if(fa&&fb&&Math.abs(fa-fb)>=10)h=fa>fb;else h=a.r>b.r}
 setRole(h?'H':'G')}
function setRole(r){if(NR===r)return;NR=r;if(r==='H')A.net.guest(false);A.msg(r==='H'?tr('👑 Teu aparelho simula carros e NPCs','👑 Your device simulates cars and NPCs'):tr('🎮 Carros e NPCs vêm do host','🎮 Cars and NPCs come from the host'),'#8ff9ff',3);if(panOpen==='mp')paintSoon()}
function netReset(){NR=null;NX.me=NX.them=NX.pf=null;try{A.net.guest(false)}catch(e){}}
const coop=()=>!!(NR&&(MP.rems.size||MP.blind));
const others=()=>[...MP.rems.values()];
const anyNear=(at,r)=>(!MP.blind&&near(A.pos(),at,r))||others().some(m=>near({x:m.tx,z:m.tz},at,r));
const myP=()=>MP.blind?blindCam():A.pos();
function blindCam(){const L=others();if(!L.length)return A.pos();let x=0,z=0;for(const m of L){x+=m.tx;z+=m.tz}return{x:x/L.length,z:z/L.length}}
function netTick(dt){const now=performance.now();if(MP.blind){const c=blindCam();A.blind(1,c.x,c.z);blindUI()}
 if(!NR||!MP.peers.size)return;
 if(NR==='H'){NX.wt+=dt;if(NX.wt>=.15){NX.wt=0;const me=myP();for(const P of MP.peers.values()){if(!P.ok)continue;const r=MP.hub?MP.rems.get(P.id):MP.rems.get('h');if(!r)continue;if(!MP.blind&&Math.hypot(r.tx-me.x,r.tz-me.z)>300)continue;const w=A.net.snap(r.tx,r.tz);w.k='w';w.x=Math.round(me.x);w.z=Math.round(me.z);if(MP.blind)w.b=1;sendU(P,w)}}}
 else if(A.net.isG()&&now-NX.wr>1500)A.net.guest(false);
 // a cada 2 s: mediana do tempo de trabalho do frame (ultimos 2 s), so parado em lugar calmo. Troca se o outro for 10 fps mais rapido (so com 2 jogadores)
 NX.pt+=dt;if(NX.pt>=2){NX.pt=0;if(nOk()===1&&!MP.blind&&MP.rems.size===1){const m=A.net.med();rsend({k:'pf',ms:m.ms,calm:m.calm});
  if(NR==='H'&&m.calm&&NX.pf&&NX.pf.calm&&now-NX.pfT<3000&&now-NX.cd>6000&&m.ms>0&&NX.pf.ms>0){const fh=1000/m.ms,fg=1000/NX.pf.ms;if(fg-fh>=10){NX.cd=now;rsend({k:'sw'});setRole('G')}}}}
 if(NR==='H'){NX.ct+=dt;if(NX.ct>=1){NX.ct=0;rsend({k:'cs',on:S.on?1:0,ch:S.ch,vis:S.vis|0,sl:S.sl|0})}}}
function campSync(o){if(o.on&&!S.on){S.bak=A.cash();S.on=1;cSet(0);A.msg(tr('📖 Campanha em grupo: dinheiro começa do zero','📖 Group campaign: money starts from zero'),'#ffd23f',3)}else if(!o.on&&S.on){S.on=0;cSet(S.bak|0);save();A.msg(tr('🚪 Campanha encerrada · teu dinheiro voltou','🚪 Campaign ended · your money is back'),'#8ff9ff',3)}if(S.on&&S.ch!==o.ch){S.ch=o.ch;S.vis=o.vis;S.sl=o.sl;chT=0;S.cs={ch:S.ch,cash:A.cash(),vis:S.vis,sl:S.sl};save();lastT=null;refresh()}}
// campanha em grupo: so quem simula o mundo manda na campanha; o resto pede
const CA=(a,f)=>()=>{if(coop()&&NR==='G'){rsend({k:'creq',a});A.msg(tr('📨 Pedido mandado pro host','📨 Request sent to the host'),'#8ff9ff',2)}else f()};
// host cego: nao renderiza nada, tela cinza-azulada (OLED nao parece desligado), camera vai pro meio da galera e simula o mundo pra eles
let bUI=null;function blindUI(){if(!bUI){bUI=el('<div style="position:fixed;inset:0;z-index:25;background:#2b3646;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#cfe3ff;font:700 22px system-ui,sans-serif;text-align:center"></div>')}bUI.style.display=MP.blind?'flex':'none';if(MP.blind){const t=`<div style="position:fixed;right:10px;bottom:8px;font:600 11px system-ui;opacity:.3">🕶️ ${nOk()}/10 · N</div>`;if(bUI._t!==t){bUI._t=t;bUI.innerHTML=t}}}
// ---------- render remoto: aparelho com 800 ms+ por frame recebe o 3D pronto do host (video), so manda a camera ----------
const RR={on:false,vid:null,t:0,st:0};
function rrTick(dt){if(!MP.peers.size)return;
 // 2 medidas separadas: tempo de render do frame (GPU/CPU do aparelho) e ping de rede. So o render lento chama ajuda
 if(!MP.hub){RR.pt=(RR.pt||0)+dt;if(RR.pt>=2){RR.pt=0;for(const P of MP.peers.values())sendU(P,{k:'pg',t:performance.now()})}}
 if(!MP.hub&&!RR.on){RR.st+=dt;if(RR.st>=5){RR.st=0;const m=A.net.med();if(m.ms>=800&&(RR.ok||!RR.no||performance.now()-RR.no>120000)){if(RR.ok)rsend({k:'slow',ms:Math.round(m.ms),p:RR.ping|0});else rrAskMe(Math.round(m.ms))}}}
 if(RR.on){RR.t+=dt;if(RR.t>=1/15){RR.t=0;for(const P of MP.peers.values())sendU(P,Object.assign({k:'cam'},A.cam()))}}
 if(MP.hub){for(const P of MP.peers.values())if(P.rr&&P.rr.cam){P.rr.t=(P.rr.t||0)+dt;if(P.rr.t>=1/15){P.rr.t=0;try{A.rview(P.rr.cam,640,360,P.rr.ctx)}catch(e){}}}}}
let rrBox=null;
// popupzinho no aparelho lento: Aceitar (pede pro host renderizar) ou Cancelar
function rrAskMe(ms){if(rrBox)return;rrBox=el(`<div style="position:fixed;right:16px;top:16px;z-index:40;width:min(360px,90vw);background:linear-gradient(160deg,#241050,#120628);border:1px solid #ffd23f;border-radius:16px;padding:14px;color:#fff;font:600 14px system-ui,sans-serif;box-shadow:0 0 30px #ffd23f44">
 <b style="color:#ffd23f">🐢 ${tr('Teu 3D tá lento','Your 3D is slow')}</b><p style="margin:6px 0 10px">🖥️ ${ms} ms/frame · 📶 ${RR.ping|0} ms<br>${tr('Pedir pro host renderizar o 3D e mandar pronto?','Ask the host to render the 3D and send it ready?')}</p>
 <div style="display:flex;gap:8px"><button data-a style="flex:1;font:800 14px system-ui;border:0;border-radius:12px;padding:9px;background:#7dff5c;color:#0a0418;cursor:pointer">✅ ${tr('Aceitar','Accept')}</button><button data-c style="flex:1;font:800 14px system-ui;border:0;border-radius:12px;padding:9px;background:#ffffff22;color:#fff;cursor:pointer">✖ ${tr('Cancelar','Cancel')}</button></div></div>`);
 rrBox.querySelector('[data-a]').onclick=()=>{rrBox.remove();rrBox=null;RR.ok=1;rsend({k:'slow',ms,p:RR.ping|0})};rrBox.querySelector('[data-c]').onclick=()=>{rrBox.remove();rrBox=null;RR.no=performance.now()}}
function rrAsk(P,ms,ping){if(!MP.hub||P.rr||(ping>=400)||(P.rrNo&&performance.now()-P.rrNo<120000)||rrBox)return;const nm=(MP.rems.get(P.id)||{}).n||'?';
 rrBox=el(`<div style="position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:40;width:min(460px,92vw);background:linear-gradient(160deg,#241050,#120628);border:1px solid #ffd23f;border-radius:18px;padding:18px;color:#fff;font:600 15px system-ui,sans-serif;box-shadow:0 0 40px #ffd23f44">
 <div style="font:900 19px system-ui;color:#ffd23f">🐢 ${tr('Jogador travando','Player lagging')}</div><p style="margin:8px 0 12px"><b>${nm}</b> ${tr('tá com','is at')} <b>${ms} ms</b> ${tr('por frame. Quer renderizar o 3D por ele e mandar pronto (vídeo)?','per frame. Render the 3D for them and send it ready (video)?')}</p><p style="margin:0 0 12px;font-size:13px;opacity:.8">🖥️ ${tr('Render','Render')}: ${ms} ms/frame · 📶 Ping: ${ping|0} ms<br>${tr('Só aparece quando o problema é o aparelho (render), não a internet.','Only shows when the problem is the device (render), not the internet.')}</p>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button data-g style="flex:1;font:800 14px system-ui;border:0;border-radius:12px;padding:10px;background:#7dff5c;color:#0a0418;cursor:pointer">✅ ${tr('Aceitar (GPU)','Accept (GPU)')}</button><button disabled title="${tr('O navegador/APK escolhe a GPU sozinho; GPU emulada não dá daqui','The browser/APK picks the GPU itself; emulated GPU is not possible here')}" style="flex:1;font:800 14px system-ui;border:0;border-radius:12px;padding:10px;background:#ffffff22;color:#fff;opacity:.5">🧮 ${tr('GPU emulada (indisponível)','Emulated GPU (unavailable)')}</button><button data-n style="font:800 14px system-ui;border:0;border-radius:12px;padding:10px 14px;background:#ffffff22;color:#fff;cursor:pointer">✖ ${tr('Cancelar','Cancel')}</button></div></div>`);
 rrBox.querySelector('[data-g]').onclick=()=>{rrBox.remove();rrBox=null;rrStart(P)};rrBox.querySelector('[data-n]').onclick=()=>{rrBox.remove();rrBox=null;P.rrNo=performance.now()}}
function rrStart(P){if(P.rr)return;const cv=document.createElement('canvas');cv.width=640;cv.height=360;const ctx=cv.getContext('2d');const st=cv.captureStream(15);P.rr={cv,ctx,st};
 P.pc.onnegotiationneeded=async()=>{try{await P.pc.setLocalDescription(await P.pc.createOffer());sendR(P,{k:'sdp',t:'offer',s:P.pc.localDescription.sdp})}catch(e){}};
 for(const t of st.getTracks())P.pc.addTrack(t,st);sendR(P,{k:'rr',on:1});A.msg('🎥 '+tr('Renderizando pro ','Rendering for ')+((MP.rems.get(P.id)||{}).n||'?'),'#7dff5c',3)}
async function rrSdp(P,o){try{if(o.t==='offer'){await P.pc.setRemoteDescription({type:'offer',sdp:o.s});await P.pc.setLocalDescription(await P.pc.createAnswer());sendR(P,{k:'sdp',t:'answer',s:P.pc.localDescription.sdp})}else await P.pc.setRemoteDescription({type:'answer',sdp:o.s})}catch(e){}}
function rrClient(on){RR.on=!!on;A.noRender(RR.on);if(!on&&RR.vid){RR.vid.remove();RR.vid=null}if(on)A.msg('🎥 '+tr('O host tá renderizando o 3D pra ti','The host is rendering the 3D for you'),'#7dff5c',3)}
function rrShow(stream){if(!RR.vid){RR.vid=document.createElement('video');RR.vid.autoplay=true;RR.vid.muted=true;RR.vid.playsInline=true;RR.vid.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;object-fit:cover;z-index:3;pointer-events:none;background:#000';A.root.prepend(RR.vid)}RR.vid.srcObject=stream;RR.vid.play().catch(()=>{})}
function mpEnd(){if(RR.on)rrClient(0);for(const id of[...MP.peers.keys()])dropPeer(id,true);for(const k of[...MP.rems.keys()])remGone(k);MP.hub=false;MP.room=null;MP.hubId=null;MP.code='';MP.man=null;if(MP.blind){MP.blind=false;A.blind(0);blindUI()}LB.ipOn=false;netReset();MP.st=tr('desconectado','offline');if(panOpen==='mp')paint()}
function remGone(id){const r=MP.rems.get(id);if(r){A.scene.remove(r.g);if(r.ped)A.remPedDel(r.ped);MP.rems.delete(id)}}
function remMesh(o){const g=new T.Group();let ped=null;if(o.c)g.add(o.b?A.bikeMesh(o.col):A.carMesh(o.col));else{ped=A.remPed(o.sk|0);ped.p.set(o.x,o.z);ped.yaw=o.y}const lb=label(o.n||'?','#7dff5c');lb.scale.set(6,1.5,1);if(/BOT/.test(o.n||'')){lb.scale.set(2.4,.6,1);lb.position.y=o.c?3:2.2}lb.position.y=o.c?3.4:2.6;g.add(lb);A.scene.add(g);return{g,ped,key:(o.c?1:0)+'|'+(o.b?1:0)+'|'+o.col+'|'+o.n+'|'+(o.sk|0),x:o.x,z:o.z,y:o.y,tx:o.x,tz:o.z,ty:o.y,n:o.n}}
function remSet(id,o){let r=MP.rems.get(id);const key=(o.c?1:0)+'|'+(o.b?1:0)+'|'+o.col+'|'+o.n+'|'+(o.sk|0);if(!r||r.key!==key){remGone(id);r=remMesh(o);MP.rems.set(id,r)}r.tx=o.x;r.tz=o.z;r.ty=o.y;r.c=o.c;r.h=o.h||0;r.last=performance.now()}
function mpTick(dt){const now=performance.now(),k=Math.min(1,dt*10);for(const[id,r]of MP.rems){r.x+=(r.tx-r.x)*k;r.z+=(r.tz-r.z)*k;let d=r.ty-r.y;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;r.y+=d*k;const sp=Math.hypot(r.tx-r.x,r.tz-r.z)*10;r.g.position.set(r.x,r.h||0,r.z);r.g.rotation.y=r.y;if(r.ped){r.ped.p.set(r.x,r.z);r.ped.yaw=r.y;r.ped.rsp=Math.min(8,sp)}if(now-r.last>8000)remGone(id)}
 if(MP.peers.size&&!MP.blind){MP.t+=dt;if(MP.t>.1){MP.t=0;const q=A.pos(),c=A.car();bcast({k:'s',pid:MP.hub?'h':undefined,x:+q.x.toFixed(2),z:+q.z.toFixed(2),y:+A.yaw().toFixed(3),c:c?1:0,b:c&&c.bike?1:0,col:c?(c.col??0xff2e9a):0,n:MP.name,sk:A.skin()},0)}}}
function mpChat(t){if(MP.peers.size){bcast({k:'c',n:MP.name,t},1);A.msg('💬 '+MP.name+': '+t,'#ffd23f',3)}}
// troca de codigo (offer/answer)
async function offerTo(id){const P=newPeer(id,true);await P.pc.setLocalDescription(await P.pc.createOffer());await gather(P.pc);return pack({t:'o',s:P.pc.localDescription.sdp})}
async function acceptOffer(id,code){const o=await unpack(code);if(o.t!=='o')throw 0;const P=newPeer(id,false);await P.pc.setRemoteDescription({type:'offer',sdp:o.s});await P.pc.setLocalDescription(await P.pc.createAnswer());await gather(P.pc);return pack({t:'a',s:P.pc.localDescription.sdp})}
async function gotAnswer(id,code){const o=await unpack(code),P=MP.peers.get(id);if(o.t!=='a'||!P)throw 0;await P.pc.setRemoteDescription({type:'answer',sdp:o.s})}
// ---------- lobby sem servidor proprio: MQTT publico gratis (so pra achar salas e trocar os codigos). O jogo vai direto P2P ----------
const LB={ws:null,ok:false,bi:0,id:Math.random().toString(36).slice(2,10),rooms:new Map(),pubH:null,ipOn:false,subs:new Set(),buf:new Uint8Array(0),pt:0,joining:null,why:''};
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081'];
const fnv=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)};
const enc=new TextEncoder(),dec=new TextDecoder();
function mqLen(n){const o=[];do{let b=n%128;n=Math.floor(n/128);if(n>0)b|=128;o.push(b)}while(n>0);return o}
function mqStr(t){const b=enc.encode(t);return[b.length>>8,b.length&255,...b]}
function mqSend(type,body){if(!LB.ws||LB.ws.readyState!==1)return;try{LB.ws.send(new Uint8Array([type,...mqLen(body.length),...body]))}catch(e){}}
function lbConnect(){if(LB.ws&&LB.ws.readyState<2)return;LB.ok=false;let ws;try{ws=new WebSocket(BROKERS[LB.bi%BROKERS.length],'mqtt')}catch(e){LB.bi++;return}ws.binaryType='arraybuffer';LB.ws=ws;LB.buf=new Uint8Array(0);
 const to=setTimeout(()=>{if(!LB.ok){try{ws.close()}catch(e){}}},6000);
 ws.onopen=()=>mqSend(0x10,[...mqStr('MQTT'),4,2,0,60,...mqStr('rn'+LB.id)]);
 ws.onmessage=e=>{const d=new Uint8Array(e.data),b=new Uint8Array(LB.buf.length+d.length);b.set(LB.buf);b.set(d,LB.buf.length);LB.buf=b;
  for(;;){if(LB.buf.length<2)break;let m=1,n=0,i=1,c;do{c=LB.buf[i++];n+=(c&127)*m;m*=128}while(c&128&&i<5);if(LB.buf.length<i+n)break;const ty=LB.buf[0]>>4,qos=(LB.buf[0]>>1)&3,body=LB.buf.slice(i,i+n);LB.buf=LB.buf.slice(i+n);
   if(ty===2){clearTimeout(to);LB.ok=true;LB.subs.clear();lbSub('rn6/u/'+LB.id);lbScope();if(panOpen==='mp')paintSoon()}
   else if(ty===3){const tl=(body[0]<<8)|body[1],top=dec.decode(body.slice(2,2+tl)),pay=dec.decode(body.slice(2+tl+(qos?2:0)));try{lbMsg(top,JSON.parse(pay))}catch(x){}}}};
 ws.onclose=()=>{clearTimeout(to);if(!LB.ok)LB.bi++;LB.ok=false;LB.ws=null};ws.onerror=()=>{}}
let mqPid=1;function lbSub(t){if(LB.subs.has(t))return;LB.subs.add(t);const id=mqPid++&65535;mqSend(0x82,[id>>8,id&255,...mqStr(t),0])}
function lbPub(t,o){mqSend(0x30,[...mqStr(t),...enc.encode(JSON.stringify(o))])}
const DEV=()=>window.__rnAPK?'📱 Android':/Android|iPhone/.test(navigator.userAgent)?'📱':/Linux/.test(navigator.userAgent)?'🐧 Linux':/Windows/.test(navigator.userAgent)?'🪟 Windows':/Mac/.test(navigator.userAgent)?'🍎 Mac':'🌐';
const myIP=()=>{try{return localStorage.getItem('rotaNeon.lanip')||''}catch(e){return''}};
const T_ON='rn6/on',T_LAN=()=>LB.pubH?'rn6/lan/'+LB.pubH:null,T_IP=ip=>'rn6/ip/'+fnv(ip);
function lbScope(){if(!LB.ok)return;lbSub(T_ON);const l=T_LAN();if(l)lbSub(l);if(LB.ipOn&&myIP())lbSub(T_IP(myIP()))}
async function pubIP(){if(LB.pubH||LB.pubT)return;LB.pubT=1;try{const pc=new RTCPeerConnection({iceServers:[ICE[0]]});pc.createDataChannel('x');await pc.setLocalDescription(await pc.createOffer());
 const ip=await new Promise(r=>{const t=setTimeout(()=>r(null),4000);pc.onicecandidate=e=>{const c=e.candidate&&e.candidate.candidate||'';const m=/ (\d+\.\d+\.\d+\.\d+) \d+ typ srflx/.exec(c);if(m){clearTimeout(t);r(m[1])}const h=/ (\d+\.\d+\.\d+\.\d+) \d+ typ host/.exec(c);if(h&&/^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(h[1])&&!myIP())try{localStorage.setItem('rotaNeon.lanip',h[1])}catch(x){}}});pc.close();if(ip){LB.pubH=fnv('rn'+ip);lbScope();if(panOpen==='mp')paintSoon()}}catch(e){}LB.pubT=0}
function roomAd(){const R=MP.room;return{t:'room',id:LB.id,rn:R.rn,n:MP.name,dev:DEV(),pv:R.pw?1:0,c:nOk()+(MP.blind?0:1),m:R.m,b:MP.blind?1:0}}
function lbMsg(top,o){if(!o||o.id===LB.id)return;
 if(o.t==='room'){LB.rooms.set(o.id,{rn:String(o.rn||'?').slice(0,24),n:String(o.n||'?').slice(0,16),dev:String(o.dev||'').slice(0,14),pv:!!o.pv,c:o.c|0,m:o.m|0,b:!!o.b,lan:top!==T_ON,ts:performance.now()});if(panOpen==='mp')paintSoon()}
 else if(o.t==='join'){if(!MP.hub||!MP.room)return;const R=MP.room;if(R.pw&&o.pw!==fnv(R.pw+LB.id)){lbPub('rn6/u/'+o.id,{t:'no',id:LB.id,why:'pw'});return}if(nOk()+(MP.blind?0:1)>=R.m){lbPub('rn6/u/'+o.id,{t:'no',id:LB.id,why:'full'});return}
  offerTo(o.id).then(code=>lbPub('rn6/u/'+o.id,{t:'of',id:LB.id,code,rn:R.rn,pv:R.pw?1:0}))}
 else if(o.t==='of'){if(LB.joining&&(LB.joining===o.id||LB.joining==='ip')&&!MP.hub){LB.joining=null;MP.hubId=o.id;MP.st=tr('entrando em ','joining ')+String(o.rn||'').slice(0,24)+'…';acceptOffer(o.id,o.code).then(code=>lbPub('rn6/u/'+o.id,{t:'an',id:LB.id,code})).catch(()=>{MP.st=tr('falhou ❌','failed ❌')});if(panOpen==='mp')paintSoon()}}
 else if(o.t==='an'){if(MP.hub)gotAnswer(o.id,o.code).catch(()=>{})}
 else if(o.t==='no'){LB.joining=null;MP.st=o.why==='pw'?tr('🔒 senha errada','🔒 wrong password'):tr('sala cheia','room full');if(panOpen==='mp')paintSoon()}}
let psT=0;function paintSoon(){if(psT)return;psT=setTimeout(()=>{psT=0;if(panOpen==='mp')paint()},400)}
function joinRoom(id,pw,viaIP){if(conn()||MP.hub)return;LB.joining=viaIP?'ip':id;MP.st=tr('chamando…','calling…');const go=()=>{if(!LB.ok){if(!LB.ws)lbConnect();setTimeout(go,500);return}lbPub(viaIP?T_IP(viaIP):'rn6/u/'+id,{t:'join',id:LB.id,n:MP.name,pw:pw?fnv(pw+(viaIP?'ip':id)):''})};go();paint()}
function makeRoom(rn,pw,m,blind){mpEnd();MP.hub=true;MP.blind=!!blind;MP.room={rn:(rn||MP.name).slice(0,24),pw:pw||'',m:blind?11:Math.min(10,Math.max(2,m|0||10))};NR='H';LB.ipOn=true;if(!LB.ws)lbConnect();lbScope();if(blind){A.blind(1);blindUI();close()}MP.st=tr('sala aberta, esperando gente…','room open, waiting for people…');if(panOpen==='mp')paint()}
function lbTick(dt){const want=panOpen==='mp'||MP.hub||LB.joining;if(!want){/* privacidade: offline de fabrica, sem lobby aberto fora do online NOW */if(LB.ws&&!conn()){try{LB.ws.close()}catch(e){}LB.ws=null;LB.ok=false}return}if(!LB.ws)lbConnect();pubIP();LB.pt+=dt;
 if(LB.pt>=4&&LB.ok){LB.pt=0;lbScope();if(MP.hub&&MP.room&&!MP.man){const ad=roomAd();lbPub(T_ON,ad);const l=T_LAN();if(l)lbPub(l,ad)}}
 const now=performance.now();for(const[k,r]of LB.rooms)if(now-r.ts>13000){LB.rooms.delete(k);if(panOpen==='mp')paintSoon()}}

// ---------- escolha de skin (irmaos) antes de entrar: preview + PRONTO ----------
let skNext=null,skSel=0;
function skDraw(cv,k,big){const S=A.skins()[k],g=cv.getContext('2d'),W=cv.width,H=cv.height,u=H/20,hx=(c)=>'#'+c.toString(16).padStart(6,'0');g.clearRect(0,0,W,H);
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2a1060');bg.addColorStop(1,'#0c0420');g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle='#3cf0ff22';g.beginPath();g.ellipse(W/2,H*.93,W*.28,u*.8,0,0,7);g.fill();
 const cx=W/2,sk='#c58c6a',R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(cx+x*u,y*u,w*u,h*u)};
 R(-2.2,12,1.9,6.4,hx(S.p));R(.3,12,1.9,6.4,hx(S.p));R(-2.3,18.2,2.1,.9,'#111');R(.2,18.2,2.1,.9,'#111');
 R(-2.6,6.6,5.2,5.8,hx(S.s));R(-3.8,6.9,1.3,4.6,hx(S.s));R(2.5,6.9,1.3,4.6,hx(S.s));R(-3.8,11.4,1.3,1,sk);R(2.5,11.4,1.3,1,sk);R(-.7,5.6,1.4,1.2,sk);
 R(-2.1,1.4,4.2,4.4,sk);g.fillStyle='#fff';g.fillRect(cx-1.3*u,3*u,.9*u,.8*u);g.fillRect(cx+.4*u,3*u,.9*u,.8*u);g.fillStyle='#1a1008';g.fillRect(cx-1*u,3.2*u,.5*u,.6*u);g.fillRect(cx+.7*u,3.2*u,.5*u,.6*u);g.fillStyle='#8a3a3a';g.fillRect(cx-.6*u,4.7*u,1.2*u,.3*u);
 const hc=hx(S.h),c=S.c;
 if(c===0)R(-2.3,.7,4.6,1.4,hc);else if(c===1)R(-2.15,1.1,4.3,.6,hc);else if(c===2){R(-2.3,.8,4.6,1.2,hc);R(-1.6,-.6,3.2,1.6,hc)}else if(c===3){R(-2.4,.7,4.8,1.4,hc);R(-2.6,1.6,.9,4.2,hc);R(1.7,1.6,.9,4.2,hc)}
 else if(c===4)R(-.6,-1,1.2,2.8,hc);else if(c===5){R(-2.9,-.2,5.8,2.6,hc);R(-3,1.6,1,2,hc);R(2,1.6,1,2,hc)}else if(c===6){R(-2.3,.7,4.6,1.3,hc);R(-2.1,1.9,3.2,.8,hc)}else if(c===7)R(-2.2,.9,4.4,.9,hc);else if(c===8){R(-2.4,.6,4.8,1.5,hc);R(-2.7,1.5,1,6,hc);R(1.7,1.5,1,6,hc)}else R(-1.8,-.2,3.6,1.9,hc);
 if(big){g.font='900 '+(u*1.3)+'px system-ui';g.textAlign='center';g.fillStyle='#fff';g.fillText(skName(k),cx,H-u*.2)}}
const skName=k=>k?tr('Irmão ','Brother ')+k:tr('Principal','Main');
function skPick(next){skNext=next;skSel=A.skin();open('sk')}
function skPaint(b){b.innerHTML=`<h2>👕 ${tr('Escolhe teu irmão','Pick your sibling')}</h2><p style="opacity:.7;margin:0 0 10px">${tr('Na sala vocês são irmãos. Muda só a roupa e o corte de cabelo.','In the room you are siblings. Only clothes and haircut change.')}</p>
 <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><canvas data-big width="220" height="300" style="border-radius:16px;border:2px solid #3cf0ff;box-shadow:0 0 24px #3cf0ff55"></canvas>
 <div style="flex:1;min-width:240px;display:grid;grid-template-columns:repeat(5,1fr);gap:8px">${A.skins().map((x,k)=>`<canvas data-sk="${k}" width="80" height="110" title="${skName(k)}" style="width:100%;border-radius:10px;cursor:pointer;border:2px solid ${k===skSel?'#ff3ec8':'#ffffff22'};${k===skSel?'box-shadow:0 0 14px #ff3ec8':''}"></canvas>`).join('')}</div></div>
 <div style="display:flex;justify-content:space-between;margin-top:16px"><button class="g" data-x>${tr('Voltar','Back')}</button><button data-ok style="font-size:18px;padding:12px 34px;background:linear-gradient(90deg,#ff3ec8,#3cf0ff);color:#fff">✅ ${tr('PRONTO','READY')}</button></div>`;
 skDraw(b.querySelector('[data-big]'),skSel,1);b.querySelectorAll('[data-sk]').forEach(c=>{skDraw(c,+c.dataset.sk);c.onclick=()=>{skSel=+c.dataset.sk;skPaint(b)}});
 b.querySelector('[data-x]').onclick=()=>{skNext=null;panOpen='mp';paint()};b.querySelector('[data-ok]').onclick=()=>{A.setSkin(skSel);const f=skNext;skNext=null;panOpen='mp';paint();if(f)f()}}
// ---------- paineis ----------
function paint(){const b=pan.querySelector('.bx');if(panOpen==='ws')return tuneUI();if(panOpen==='sk')return skPaint(b);
 if(panOpen==='mp'){const C=conn(),T2=MP.tab,now=performance.now();
 const roleT=NR?(NR==='H'?tr('👑 Teu aparelho simula carros e NPCs','👑 Your device simulates cars and NPCs'):tr('🎮 Carros e NPCs vêm do host','🎮 Cars and NPCs come from the host'))+' · ⏱ '+A.net.med().ms+' ms':'';
 const stat=`<div class="it"><div class="tx">${tr('Status','Status')}: <b>${MP.st}</b>${MP.hub&&MP.room?`<br>🏠 ${tr('Sala','Room')} <b>${MP.room.rn}</b> ${MP.room.pw?'🔒':'🌍'} · ${nOk()+(MP.blind?0:1)}/${MP.room.m}${MP.blind?' · 🕶️ '+tr('host cego','blind host'):''}`:''}${roleT?'<br>'+roleT:''}<small>${tr('Crossplay: Windows, Linux, celular (APK) e navegador. Mods e hacks valem.','Crossplay: Windows, Linux, phone (APK) and browser. Mods and hacks are allowed.')}</small></div></div>`;
 const RL=[...LB.rooms.entries()].filter(([k,r])=>(T2==='on'?!r.lan:r.lan)&&now-r.ts<13000);let body='';
 if(T2==='on'||T2==='lan'){body+=`<p style="opacity:.7;margin:4px 0">${!LB.ok?tr('conectando no lobby…','connecting to the lobby…'):T2==='on'?tr('🔎 Salas online (P2P)','🔎 Online rooms (P2P)'):!LB.pubH?tr('descobrindo tua rede…','finding your network…'):tr('🔎 Salas na tua rede (Wi‑Fi)','🔎 Rooms on your network (Wi‑Fi)')}</p>`;
  body+=RL.length?RL.map(([k,r])=>`<div class="it"><div class="tx">${r.pv?'🔒':'🌍'} <b>${r.rn}</b> ${r.b?'🕶️':''}<small>${r.dev} ${r.n} · ${r.c}/${r.m}</small>${r.pv?`<input data-pw="${k}" type="password" placeholder="${tr('senha','password')}" style="margin-top:4px">`:''}</div><button data-jr="${k}" ${r.c>=r.m?'disabled':''}>${r.c>=r.m?tr('Cheia','Full'):tr('Entrar','Join')}</button></div>`).join(''):`<p style="opacity:.6;text-align:center">${tr('Nenhuma sala ainda. Cria uma em ➕.','No rooms yet. Make one in ➕.')}</p>`}
 else if(T2==='new'){body+=`<div class="it"><div class="tx">${tr('Nome da sala','Room name')}<input data-rn maxlength="24" value="${(MP.name+tr(' sala',' room')).replace(/"/g,'')}"></div></div>
  <div class="it"><div class="tx">🔒 ${tr('Senha (vazio = sala pública)','Password (empty = public room)')}<input data-rp maxlength="24" type="password"></div></div>
  <div class="it"><div class="tx">👥 ${tr('Máximo de pessoas','Max people')} <b data-mv>10</b><input data-rm type="range" min="2" max="10" value="10"></div></div>
  <div class="it" style="border:2px solid #ffd23f;background:#ffd23f14"><div class="tx">🕶️ <b>${tr('HOST CEGO','BLIND HOST')}</b><small>${tr('Teu aparelho vira servidor: tela cinza inteira, não renderiza nada na GPU, não joga. Só simula e manda as posições; cada um roda o 3D no próprio aparelho. 10 pessoas entram. Online, Wi‑Fi e IP.','Your device becomes a server: plain gray screen, renders nothing on the GPU, doesn\'t play. It only simulates and sends positions; everyone runs the 3D on their own device. 10 people can join. Online, Wi‑Fi and IP.')}</small></div><button data-mk="1" style="background:#ffd23f">${tr('Criar cego','Create blind')}</button></div>
  <div style="text-align:center"><button data-mk="0">🏠 ${tr('Criar sala normal (tu joga junto)','Create normal room (you play too)')}</button></div>`}
 else if(T2==='ip'){const ip=myIP();body+=`<div class="it"><div class="tx">🔢 ${tr('Teu IP na rede','Your network IP')}: <b>${ip||tr('desconhecido','unknown')}</b><small>${tr('Qualquer sala (normal ou host cego) aceita entrar pelo IP de quem criou.','Any room (normal or blind host) can be joined by the creator\'s IP.')}</small></div></div>
  <div class="it"><div class="tx">${tr('IP de quem criou a sala','Room creator\'s IP')}<input data-ipv placeholder="192.168.0.10" value="${LB.lastIP||''}"><input data-ipp type="password" placeholder="${tr('senha (se tiver)','password (if any)')}" style="margin-top:4px"></div><button data-ipc>${tr('Entrar','Join')}</button></div>
  <p style="opacity:.6;font-size:12px">${tr('O navegador não deixa abrir porta, então a 1ª troca passa rapidinho por um lobby público grátis (MQTT); o jogo em si vai direto entre vocês.','Browsers can\'t open ports, so the first handshake goes briefly through a free public lobby (MQTT); the game itself goes straight between you.')}</p>`}
 else{body+=`<div class="it"><div class="tx">1️⃣ ${tr('Hospedar','Host')}<small>${tr('P2P direto pela internet: gera o código e manda pro amigo, depois cola a resposta dele (2 pessoas, sem IP).','Direct P2P over the internet: make the code and send it, then paste their reply (2 people, no IP).')}</small></div><button data-h>${tr('Hospedar','Host')}</button></div>
 <div class="it"><div class="tx">2️⃣ ${tr('Entrar / colar código','Join / paste code')}<textarea data-in rows="3" placeholder="${tr('cola aqui o código que recebeu','paste the code you got here')}"></textarea></div><button data-j>OK</button></div>
 ${MP.code?`<div class="it"><div class="tx">📋 ${tr('Teu código','Your code')}<textarea rows="4" readonly data-cd>${MP.code}</textarea></div><button data-cp>${tr('Copiar','Copy')}</button></div>`:''}`}
 const inRoom=C||MP.hub;const plist=inRoom?`<div class="it"><div class="tx">👥 ${[MP.blind?'':'⭐ '+MP.name,...others().map(r=>r.n)].filter(Boolean).join(' · ')}</div></div>`:'';
 b.innerHTML=`<h2>🌐 ${tr('Online NOW','Online NOW')}</h2>
 ${inRoom?'':`<div class="tabs" style="flex-wrap:wrap"><button data-tab="on" class="${T2==='on'?'on':''}">🌍 ${tr('Salas online','Online rooms')}</button><button data-tab="lan" class="${T2==='lan'?'on':''}">🏠 ${tr('LAN (Wi‑Fi)','LAN (Wi‑Fi)')}</button><button data-tab="ip" class="${T2==='ip'?'on':''}">🔢 IP</button><button data-tab="new" class="${T2==='new'?'on':''}">➕ ${tr('Criar sala','Create room')}</button><button data-tab="cd" class="${T2==='cd'?'on':''}">📋 ${tr('Código','Code')}</button></div>`}
 <div class="it"><div class="tx">${tr('Teu nome','Your name')}<input data-nm value="${MP.name.replace(/"/g,'')}" maxlength="16"></div></div>${stat}${plist}
 ${inRoom?`<div class="it"><div class="tx">${MP.blind?'':`<input data-ct placeholder="${tr('mensagem pra sala… (Enter)','message to the room… (Enter)')}">`}</div><button class="g" data-end>${MP.hub?tr('Fechar sala','Close room'):tr('Sair da sala','Leave room')}</button></div>`:body}
 <div style="text-align:right;margin-top:10px"><button class="g" data-x>${tr('Fechar (N)','Close (N)')}</button></div>`;
 b.querySelectorAll('[data-tab]').forEach(x=>x.onclick=()=>{MP.tab=x.dataset.tab;paint()});const nm=b.querySelector('[data-nm]');if(nm)nm.onchange=()=>{MP.name=nm.value.trim().slice(0,16)||MP.name;SV('rotaNeon.mpName',MP.name)};
 b.querySelectorAll('[data-jr]').forEach(x=>x.onclick=()=>{const pw=b.querySelector(`[data-pw="${x.dataset.jr}"]`),v=pw?pw.value:'',id=x.dataset.jr;skPick(()=>joinRoom(id,v))});
 {const rm=b.querySelector('[data-rm]');if(rm)rm.oninput=()=>{b.querySelector('[data-mv]').textContent=rm.value}}
 b.querySelectorAll('[data-mk]').forEach(x=>x.onclick=()=>{const a=[b.querySelector('[data-rn]').value.trim(),b.querySelector('[data-rp]').value,+b.querySelector('[data-rm]').value,x.dataset.mk==='1'];if(a[3])makeRoom(...a);else skPick(()=>makeRoom(...a))});
 {const e=b.querySelector('[data-ipc]');if(e)e.onclick=()=>{const v=b.querySelector('[data-ipv]').value.trim();if(!/^\d+\.\d+\.\d+\.\d+$/.test(v)){MP.st=tr('IP inválido','invalid IP');paint();return}LB.lastIP=v;const pw=b.querySelector('[data-ipp]').value;skPick(()=>joinRoom(null,pw,v))}}
 const h=b.querySelector('[data-h]');if(h)h.onclick=async()=>{mpEnd();MP.hub=true;MP.room={rn:MP.name,pw:'',m:2};MP.man=1;MP.code=await offerTo('man');MP.st=tr('manda o código pro teu amigo','send the code to your friend');paint()};
 const j=b.querySelector('[data-j]');if(j)j.onclick=async()=>{const v=b.querySelector('[data-in]').value.trim();if(!v)return;try{if(MP.man&&MP.hub){await gotAnswer('man',v);MP.st=tr('conectando…','connecting…')}else{mpEnd();MP.code=await acceptOffer('man',v);MP.st=tr('manda ESTE código de volta pro host','send THIS code back to the host')}}catch(e){MP.st=tr('código inválido','invalid code')}paint()};
 const cp=b.querySelector('[data-cp]');if(cp)cp.onclick=()=>{const t=b.querySelector('[data-cd]');t.select();try{navigator.clipboard.writeText(MP.code)}catch(e){document.execCommand('copy')}cp.textContent='✅'};
 const ct=b.querySelector('[data-ct]');if(ct)ct.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&ct.value.trim()){mpChat(ct.value.trim().slice(0,120));ct.value=''}};const en=b.querySelector('[data-end]');if(en)en.onclick=()=>mpEnd();
 b.querySelectorAll('input,textarea').forEach(i=>i.addEventListener('keydown',e=>e.stopPropagation()));b.querySelector('[data-x]').onclick=close;return}
 // diario: missoes + conquistas
 const tab=panOpen==='ach'?'ach':'mis',ch=CH()[S.ch];
 let h=`<h2>📖 ${tr('Diário','Journal')}</h2><div class="tabs"><button data-tb="mis" class="${tab==='mis'?'on':''}">🎯 ${tr('Missões','Missions')}</button><button data-tb="ach" class="${tab==='ach'?'on':''}">🏆 ${tr('Conquistas','Achievements')} (${Object.keys(ACH).length}/${ACHL().length})</button><button data-tb="mp">🌐 Multiplayer</button></div>`;
 if(tab==='mis'){const cn=Math.max(1,S.ch);h+=`<div class="it"><div class="tx">💛 <b>${tr('Campanha: A tosse da Mãe','Campaign: Mom\'s cough')}</b><small>${!S.on?tr('Desligada. Começar zera teu dinheiro (ele volta quando sair). Sem monetização no Morube/InstaCraude durante a campanha.','Off. Starting sets your money to zero (it comes back when you leave). No Morube/InstaCraude money during the campaign.')+(S.cp?' · '+tr('Save: capítulo ','Save: chapter ')+Math.max(1,S.cp.ch):''):S.ch>=9?tr('Concluída. Ela tá bem 💛','Complete. She\'s okay 💛'):tr('Capítulo ','Chapter ')+cn+'/8 · '+(ch?ch.t+(ch.s?' · '+ch.s:''):tr('Começa em instantes…','Starting shortly…'))}</small></div>${S.on&&ch&&ch.at?`<button data-gps>GPS</button>`:''}</div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">${S.on?`<button data-cs>${cf==='cs'?tr('⚠️ Certeza? Clica de novo','⚠️ Sure? Click again'):tr('💾 Salvar campanha','💾 Save campaign')}</button><button class="g" data-ce>${cf==='ce'?tr('⚠️ Certeza? Clica de novo','⚠️ Sure? Click again'):tr('🚪 Sair da campanha','🚪 Leave campaign')}</button>`:`<button data-cg>${tr('▶️ Nova campanha','▶️ New campaign')}</button>${S.cp?`<button data-cc>${tr('⏩ Continuar (capítulo ','⏩ Continue (chapter ')+Math.max(1,S.cp.ch)+')'}</button>`:''}`}</div>
 ${cf?`<p style="color:#ffd23f;font-size:13px;text-align:center">${cf==='cs'?tr('⚠️ O save da campanha guarda o INÍCIO do capítulo ','⚠️ The campaign save keeps the START of chapter ')+cn+tr('. Tudo que tu fez depois disso nesse capítulo (dinheiro, progresso) se perde quando continuar. Em capítulos longos, perde bastante.','. Everything you did after that in this chapter (money, progress) is lost when you continue. In long chapters you lose a lot.'):cf==='ce'?tr('⚠️ Sair volta teu dinheiro de antes. O que não foi salvo na campanha se perde','⚠️ Leaving brings back your old money. Anything not saved in the campaign is lost')+(S.cp?tr(' (volta pro capítulo ',' (back to chapter ')+Math.max(1,S.cp.ch)+')':tr(' (não tem save: recomeça do capítulo 1)',' (no save: restarts at chapter 1)')):cf==='cg'?tr('⚠️ Nova campanha apaga o save da campanha e zera teu dinheiro (ele volta quando sair).','⚠️ A new campaign deletes the campaign save and sets your money to zero (it comes back when you leave).'):''}</p>`:''}<p style="opacity:.75;margin:14px 0 4px">${tr('Missões opcionais (bicos)','Side jobs (optional)')}</p>`;
  for(const s of SIDE())h+=`<div class="it"><div class="tx">${s.n} · R$ ${s.r}<small>${s.d}</small></div><button data-sd="${s.id}" ${SM||(S.ch===5)?'disabled':''}>${SM&&SM.id===s.id?tr('Em andamento','In progress'):tr('Começar','Start')}</button></div>`;
  if(SM)h+=`<div style="text-align:center"><button class="g" data-cn>${tr('Cancelar missão','Cancel job')}</button></div>`}
 else for(const[id,ic,nm,ds]of ACHL())h+=`<div class="it ${ACH[id]?'':'stLock'}"><div class="tx">${ic} <b>${nm}</b><small>${ds}</small></div>${ACH[id]?'✅':'🔒'}</div>`;
 h+=`<div style="text-align:right;margin-top:10px"><button class="g" data-x>${tr('Fechar (J)','Close (J)')}</button></div>`;b.innerHTML=h;
 b.querySelectorAll('[data-tb]').forEach(x=>x.onclick=()=>{panOpen=x.dataset.tb;paint()});b.querySelectorAll('[data-sd]').forEach(x=>x.onclick=()=>startSide(x.dataset.sd));
 const g=b.querySelector('[data-gps]');if(g)g.onclick=()=>{A.setWp(ch.at.x,ch.at.z);close()};
 const cb=(k,f)=>{const e=b.querySelector('[data-'+k+']');if(e)e.onclick=()=>{if(cf!==k){cf=k;paint();return}cf=null;f();paint()}};cb('cs',campSave);cb('ce',CA('exit',campExit));cb('cg',CA('start',()=>campStart(false)));{const e=b.querySelector('[data-cg]');if(e&&!S.cp)e.onclick=()=>{cf=null;CA('start',()=>campStart(false))();close()}}{const e=b.querySelector('[data-cc]');if(e)e.onclick=()=>{cf=null;CA('cont',()=>campStart(true))();close()}}const cn=b.querySelector('[data-cn]');if(cn)cn.onclick=()=>{SM=null;refresh();paint()};b.querySelector('[data-x]').onclick=close}
// ---------- objetivo na tela ----------
function target(){if(SM){if(SM.id==='fuga')return null;return SM.pts[SM.st]}const c=S.on?CH()[S.ch]:null;return c&&c.at}
let lastT=null;function refresh(){const t=target();if(t!==lastT){lastT=t;if(t)A.setWp(t.x,t.z)}}
function objTick(){let h='';if(SM){const s=SIDE().find(x=>x.id===SM.id);h=s.n;if(SM.id==='fuga')h+=`<small>${SM.st?tr('Agora despista! ','Now lose them! '):tr('Arruma 3 estrelas ','Get 3 stars ')}· ⏱ ${Math.ceil(SM.tl)}s</small>`;else if(SM.id==='cp')h+=`<small>🏁 ${SM.st}/4 · ⏱ ${Math.ceil(SM.tl)}s</small>`;else h+=`<small>${SM.st?tr('Leva até o destino','Head to the drop-off')+' · ⏱ '+Math.ceil(SM.tl)+'s':(SM.id==='taxi'?tr('Busca o passageiro (de carro)','Pick up the passenger (by car)'):tr('Pega o pacote','Grab the package'))}</small>`}
 else if(S.on){const c=CH()[S.ch];if(c){h='💛 '+c.t+'<small>'+(c.s||'')+(c.tm?' · ⏱ '+Math.max(0,Math.ceil(c.tm-chT))+'s':'')+(c.vis?tr(' Visitas: ',' Visits: ')+S.vis+'/3':'')+(c.cash?' · R$ '+A.cash().toLocaleString()+' / 8.000':'')+'</small>'}}
 obj.innerHTML=h+(h?'<small style="opacity:.5">J: '+tr('diário','journal')+'</small>':'');obj.style.display=h&&!panOpen?'block':'none';onB.style.display=panOpen||MP.blind?'none':'block';onB.textContent=(conn()||MP.hub?'🟢 ':'● ')+'online NOW'+(conn()||MP.hub?' · '+(nOk()+(MP.blind?0:1)):'');const t=target();objB.visible=!!t&&!FIN;if(t)objB.position.set(t.x,0,t.z)}
// ---------- irmão BOT (offline: roda neste aparelho, sem servidor). Disca #0987654321# no celular ----------
const BOT={on:false,x:0,z:0,y:0,sp:0,t:0,tk:0,busy:0};
const BL=()=>({hi:[tr('E aí! Bora rodar a cidade junto? 😎','Hey! Let\'s ride around town together? 😎')],
 idle:[tr('Tô logo atrás de ti 👀','Right behind you 👀'),tr('Essa cidade de noite é outra coisa ✨','This city at night hits different ✨'),tr('Bora visitar a Mãe depois?','Let\'s visit Mom later?'),tr('Dirige devagar que eu tô no vácuo 😂','Slow down, I\'m in your slipstream 😂'),tr('Tô com fome… pizza? 🍕','I\'m hungry… pizza? 🍕')],
 cops:[tr('SUJOU! Polícia! 🚓','COPS! Go go go! 🚓'),tr('Despista eles, eu te sigo!','Lose them, I\'m following!')],
 camp:[tr('A Mãe conta com a gente 💛','Mom is counting on us 💛'),tr('Bora resolver isso pra Mãe','Let\'s sort this out for Mom')]});
function botStart(){if(BOT.on){botStop();return}if(MP.peers.size){A.msg(tr('🤖 Sai da sala online antes','🤖 Leave the online room first'),'#ff5a7a',3);return}
 const q=A.pos(),yw=A.yaw();Object.assign(BOT,{on:true,x:q.x-Math.sin(yw)*4+1.5,z:q.z-Math.cos(yw)*4,y:yw,sp:0,t:20+Math.random()*20,tk:0});if(!NR)NR='H';
 A.msg('🤖 '+tr('Irmão BOT entrou no co-op · Y: quick chat · disca de novo pra tirar ele','BOT sibling joined co-op · Y: quick chat · dial again to remove'),'#7dff5c',4);setTimeout(()=>botSay(rnd(BL().hi)),1200)}
function botStop(){BOT.on=false;remGone('bot');if(!MP.peers.size&&!MP.rems.size)netReset();try{window.RNAI&&window.RNAI.free&&window.RNAI.free()}catch(e){}A.msg('🤖 '+tr('O BOT saiu','The BOT left'),'#8ff9ff',2)}
function botSay(t){if(!BOT.on||!t)return;A.msg('💬 🤖 BOT: '+t,'#7dff5c',4);qcLog('🤖 BOT',t)}
function botTick(dt){if(!BOT.on)return;const q=A.pos(),c=A.car(),yw=A.yaw(),inC=!!c;
 const back=inC?1.5:-.3,sd=inC?4:1.5,tx=q.x-Math.sin(yw)*back+Math.cos(yw)*sd,tz=q.z-Math.cos(yw)*back-Math.sin(yw)*sd;
 let dx=tx-BOT.x,dz=tz-BOT.z;const d=Math.hypot(dx,dz);
 if(d>90){BOT.x=tx;BOT.z=tz;BOT.y=yw}else{const ps=inC?Math.abs(c.fwd()):0,want=inC?Math.max(ps*1.05,d>3?d*1.6:0):(d>7?7.5:d>.8?3.2:0);BOT.sp+=(want-BOT.sp)*Math.min(1,dt*(inC?2.5:6));
  const st=Math.min(d,BOT.sp*dt);if(d>.05){BOT.x+=dx/d*st;BOT.z+=dz/d*st}const ty=(d>.6&&BOT.sp>.3)?Math.atan2(dx,dz):yw;let dy=ty-BOT.y;while(dy>Math.PI)dy-=Math.PI*2;while(dy<-Math.PI)dy+=Math.PI*2;BOT.y+=dy*Math.min(1,dt*(inC?4:8))}
 remSet('bot',{x:BOT.x,z:BOT.z,y:BOT.y,c:inC?1:0,b:inC&&c.bike?1:0,col:0x7dff5c,n:'🤖 BOT',sk:3});
 BOT.t-=dt;if(BOT.t<=0){BOT.t=45+Math.random()*50;const L=BL();botSay(rnd(A.wanted()>0?L.cops:S.on&&Math.random()<.5?L.camp:L.idle))}
 const w=A.wanted();if(w>0&&!BOT.wd){BOT.wd=1;botSay(rnd(BL().cops))}else if(w===0)BOT.wd=0}
const BOTR=[[/\b(oi|ola|olá|eai|e ai|fala|hi|hello|hey|yo)\b/i,['E aí! 😄','Hey! 😄']],[/bora|vamo|let'?s go|go\b/i,['Bora! Tô colado em ti 🏎️','Let\'s go! Right on your tail 🏎️']],[/espera|calma|wait|hold/i,['Beleza, tô esperando ⏳','Okay, waiting ⏳']],[/valeu|obrigad|thanks|thx|vlw/i,['Tamo junto 🤝','Anytime 🤝']],[/cad[eê]|where/i,['Tô logo atrás de ti!','Right behind you!']],[/m[aã]e|mom/i,['A Mãe vai ficar bem, a gente cuida dela 💛','Mom will be fine, we\'ve got her 💛']],[/pizza|fome|hungry/i,['Pizza! Liga 200 no celular 🍕','Pizza! Dial 200 on the phone 🍕']]];
async function botHear(t){if(!BOT.on||BOT.busy)return;BOT.busy=1;let r=null;
 try{if(window.__rnBotTalk)r=await window.__rnBotTalk(t,PT())}catch(e){}
 if(!r){for(const[re,ans]of BOTR)if(re.test(t)){r=PT()?ans[0]:ans[1];break}if(!r)r=tr('Haha, saquei 😅','Haha, got it 😅')}
 BOT.busy=0;botSay(String(r).split('\n')[0].slice(0,140))}
// ---------- quick chat (Y): frases rápidas + texto. Vai pros humanos da sala Online NOW e pro BOT ----------
const qc=el('<div id="stQC" style="position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:7;display:none;width:min(560px,94vw);background:rgba(12,4,30,.92);border:1px solid #3cf0ff66;border-radius:14px;padding:8px;font:600 13px system-ui,sans-serif;color:#fff;box-shadow:0 0 18px #3cf0ff33"><div id="qcLog" style="max-height:120px;overflow:auto;margin-bottom:6px;opacity:.9"></div><div id="qcB" style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px"></div><input id="qcIn" maxlength="140" style="width:100%;box-sizing:border-box;background:#0a0418;color:#fff;border:1px solid #3cf0ff55;border-radius:10px;padding:7px;font:13px system-ui"></div>');
const QCP=()=>[tr('👋 Oi','👋 Hi'),tr('🏎️ Bora!','🏎️ Let\'s go!'),tr('⏳ Espera','⏳ Wait'),tr('👍 Valeu','👍 Thanks'),tr('❓ Cadê tu?','❓ Where are you?'),tr('💛 Bora na Mãe','💛 Let\'s go to Mom')];
function qcLog(n,t){const L=$('qcLog');if(!L)return;const d=document.createElement('div');d.textContent=n+': '+t;L.appendChild(d);while(L.children.length>30)L.firstChild.remove();L.scrollTop=1e6}
function qcSend(t){t=String(t||'').trim();if(!t)return;if(MP.peers.size)mpChat(t);else A.msg('💬 '+MP.name+': '+t,'#ffd23f',3);qcLog(MP.name,t);if(BOT.on)botHear(t);if(!MP.peers.size&&!BOT.on)A.msg(tr('Ninguém na sala: entra no Online NOW (N) ou chama o BOT (#0987654321#)','Nobody here: join Online NOW (N) or call the BOT (#0987654321#)'),'#8ff9ff',3)}
function qcOpen(on){if(on&&A.clearKeys)A.clearKeys();if(!on&&document.activeElement&&qc.contains(document.activeElement))document.activeElement.blur();qc.style.display=on?'block':'none';if(on){$('qcB').innerHTML=QCP().map((p,i)=>`<button data-q="${i}" style="font:700 12px system-ui;border:0;border-radius:10px;padding:5px 9px;background:#3cf0ff;color:#0a0418;cursor:pointer">${p}</button>`).join('');$('qcB').querySelectorAll('button').forEach(b=>b.onclick=()=>{qcSend(QCP()[+b.dataset.q]);qcOpen(false)});const i=$('qcIn');i.placeholder=tr('Escreve e aperta Enter · Esc fecha','Type and press Enter · Esc closes');i.value='';setTimeout(()=>i.focus(),0)}}
{const i=$('qcIn');i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();const v=i.value;i.blur();qcOpen(false);qcSend(v)}else if(e.key==='Escape'){e.preventDefault();i.blur();qcOpen(false)}});i.addEventListener('keyup',e=>e.stopPropagation())}
// ---------- loop ----------
let started=0,lastW=0,acc=0,hintT=0;
function tick(dt){if(window.__rnOpenMP&&!panOpen){window.__rnOpenMP=0;open('mp')}if(!started){started=1;places();buildWS();if(S.on){if(S.cp){S.ch=S.cp.ch;S.vis=S.cp.vis|0;S.sl=S.cp.sl|0;cSet(S.cp.cash|0)}else{S.ch=0;S.t0=20;cSet(0)}S.cs={ch:S.ch,cash:A.cash(),vis:S.vis,sl:S.sl};save();refresh()}}
 if(subT>0){subT-=dt;if(subT<=0)nextSub()}
 const q=A.pos(),c=A.car();if(c){const v=Math.abs(c.fwd())*3.6;if(v>ST.top)ST.top=Math.round(v);ST.km+=Math.abs(c.fwd())*dt/1000}
 const w=A.wanted();if(w>ST.mw)ST.mw=w;if(lastW>0&&w===0&&!A.arrested())ST.esc++;lastW=w;const cs=A.cash();if(cs>ST.cmax)ST.cmax=cs;
 if(!S.on){if(!S.hint){S.t0+=dt;if(S.t0>25){S.hint=1;S.t0=0;save();A.msg(tr('📖 Vai até o M no mapa (casa da Mãe) pra começar a história · ou J','📖 Drive to the M on the map (Mom\'s place) to start the story · or J'),'#ffd23f',5)}}}
 else if(S.ch===0){S.t0+=dt;if(S.t0>25&&P.mae){wc(tr('Filho, tô com uma tosse que não passa faz semanas... *cof* Passa aqui quando puder? 👩','Honey, I\'ve had a cough for weeks that won\'t go away... *cough* Can you come by? 👩'));A.msg('📱 '+tr('Mensagem da Mãe','Message from Mom'),'#ffd23f',3);go(1)}}
 else if(!(coop()&&NR==='G')){const ch=CH()[S.ch];if(ch&&ch.at&&!SM){if(ch.tm){chT+=dt;if(chT>ch.tm){A.msg(tr('🧊 O remédio esquentou... volta na farmácia.','🧊 The medicine warmed up... go back to the pharmacy.'),'#ff5a7a',3.5);go(4)}}if(((MP.blind?false:near(q,ch.at,ch.car?11:9))||(coop()&&others().some(m=>near({x:m.tx,z:m.tz},ch.at,ch.car?11:9))))&&subT<=0&&hintT<=0){hintT=2.5;chArrive(ch)}}}
 if(hintT>0)hintT-=dt;
 sideTick(dt,q);try{spTick(q)}catch(e){console.error(e)}try{botTick(dt)}catch(e){console.error(e)}mpTick(dt);try{netTick(dt)}catch(e){}try{lbTick(dt)}catch(e){}try{rrTick(dt)}catch(e){}
 const wh=wsHere();if(wh){if(!(ST.ws&wh)){ST.ws|=wh}if(!panOpen&&(acc%2<dt))A.msg(tr('T: Oficina 🔧','T: Workshop 🔧'),'#3cf0ff',.9)}
 acc+=dt;if(acc>1){acc=0;achTick();objTick();if((stT+=1)>=10){stT=0;SV('rotaNeon.stats',ST)}}}
function key(k){if(qc.style.display!=='none'){const i=$('qcIn');if(document.activeElement!==i){i.focus();if(k.length===1)i.value+=k;else if(k==='escape')qcOpen(false);else if(k==='enter'){const v=i.value;qcOpen(false);qcSend(v)}}return true}if(k==='y'&&!panOpen){qcOpen(qc.style.display==='none');return true}if(panOpen){if(k==='escape'||(k==='t'&&panOpen==='ws')||(k==='j'&&(panOpen==='mis'||panOpen==='ach'))||(k==='n'&&(panOpen==='mp'||panOpen==='sk'))){close();return true}return true}
 if(k==='j'){open('mis');return true}if(k==='n'){open('mp');return true}if(k==='t'&&wsHere()){open('ws');return true}return false}
return{bot:botStart,botOn:()=>BOT.on,typing:()=>qc.style.display!=='none',chat:qcSend,bg(dt){try{mpTick(dt);netTick(dt);lbTick(dt);rrTick(dt)}catch(e){}},tick,key,open,onSleep(){S.sl=(S.sl||0)+1;save()},camp:()=>!!S.on,realCash:c=>S.on?(S.bak|0):c,isOpen:()=>!!panOpen,state:()=>({ch:S.ch,ach:Object.keys(ACH).length}),mp:MP}}
