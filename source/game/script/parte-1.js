// jogo.html script principal (8.5) - parte 1/6, linhas 1-261

{
const $=id=>document.getElementById(id);
let YT=null;
try{if(typeof ytgame!=='undefined'&&ytgame.IN_PLAYABLES_ENV)YT=ytgame}catch(e){}

const cv=$('c'),g=cv.getContext('2d');
let W=0,H=0,HOR=0,F=0,CAMH=0,PX=0,PY=0,PS=0;
const LANE=[-0.66,0,0.66],PD=1.8,DRAW=150,SEG=2,CW=0.46,K=0.0044,TV=10;

const TX={
 pt:{sub:'Corrida noturna na costa tropical',play:'JOGAR',how:'Trocar de faixa: setas ← → (ou A/D), clique ou toque nos lados da tela. Turbo: ↑, Espaço ou botão NITRO. Pegue moedas, passe raspando nos carros e encha o nitro para atravessar o trânsito!',best:'Recorde',over:'BATEU!',again:'JOGAR DE NOVO',paused:'PAUSADO',cont:'CONTINUAR',near:'RASPANDO!',money:'Dinheiro',nmWin:'Tempo pra contar "raspando" depois de trocar de faixa',ncd:'Recarga do nitro (mesmo cheio)',shop:'GARAGEM',buy:'Comprar',use:'Usar',inUse:'Em uso',spdL:'Veloc.',nitL:'Nitro',cur:'R$ ',rar:['comum','raro','épico','lendário'],nitroCd:'RECARGA',nitro:'NITRO',rec:'NOVO RECORDE!',musOn:'Música: ligada',musOff:'Música: desligada',track:'Música',trks:['Rota Neon (original)','Maré de Nitro (original, feita dos efeitos do jogo)','Synthwave Type, por G_P (livre, CC0, OpenGameArt)','Sua música (arquivo do PC)','Midnight Drive, por congusbongus (livre, CC0)','Space City, por mintodog (livre, CC0)','Synth Wave, por pro-sensory (livre, CC0)','Slampe (synthwave house tropical), por Fupi (livre, CC0)'],pick:'Escolher arquivo…',mv:'Volume da música',sv:'Volume dos efeitos',smash:'DETONOU!',free:'MODO LIVRE',gfx:'Gráficos',paused2:'PAUSADO',quit:'Sair para o menu',back:'VOLTAR',load:'Montando a cidade...',bloom:'Bloom (brilho neon)',shadows:'Sombras',aa:'Antialiasing 4x (MSAA)',gi:'Iluminação global (ambiente e reflexos)',ao:'Oclusão de ambiente (GTAO, pesado)',res:'Resolução',resO:['Baixa (720p)','Média (900p)','Alta (1080p)','Ultra (1080p, sombras 4K)'],cones:'Cones de luz nos postes',rain:'Chuva e clima (rua molhada)',fx:'Efeitos de câmera (granulado e aberração)',stats:'Mostrar estatísticas (F3)',st:['Pessoas','Carros','modelo 3D','LOD','só colisão','Chamadas de desenho','Triângulos','Fora da vista (só colisão, modelo desacoplado)','Pedaços da cidade (meshing)','polícia','pessoa'],gfxNote:'Os gráficos valem para o modo livre. Se ficar lento, desligue a oclusão e as sombras ou baixe a resolução.',enterHint:'E: entrar no carro',arresting:'',exitHint:'E: sair do carro',busted:'WASTED',escaped:'Você despistou a polícia!',wantedUp:'A polícia está atrás de você!',barrHit:'VOCÊ FUROU O BLOQUEIO! ★★★★★',crashes:'Batidas',runover:'Atropelos',sim:'Raio de simulação (carros, NPCs e viaturas)',cm:'Margem do culling (fora da câmera, atrás e dos lados)',fpsL:'Limite de FPS',fsh:'Sombras irrealistas',fshO:['Desligado','Normal','Irrealista (quadradas)','Ultra irrealista (borrão)'],rd:'Distância de render (prédios bonitos dentro)',reset:'🧹 Resetar arredores (some polícia, carros e pessoas; sua casa fica)',sky:'Céu',skyO:['2D (clássico)','3D (nuvens volumétricas)'],pres:'Resolução interna do celular (G) — o tamanho na tela não muda',td:'Quantidade de carros no trânsito',pd:'Quantidade de pessoas na rua',fpsO:['30','60','120','Sem limite'],simNote:'Fora desse raio nada é calculado. Menor = mais FPS.',keys:'WASD ou setas: dirigir/andar · Espaço: freio de mão · Shift: correr (a pé) / empinar a moto · Q: inclinar a moto pra frente · E: entrar/sair, assaltar, dormir (salvar), geladeira · G: celular · C: ver seu rosto · H: buzina · M: mapa · F3: estatísticas · arraste o mouse: câmera · Esc: pausa',pcOnly:'O modo livre foi feito para PC com teclado.',keysFullBit:'E: entrar/sair, assaltar, dormir (salvar), geladeira',keysLiteBit:'E: entrar/sair'},
 en:{sub:'Night racing on the tropical coast',play:'PLAY',how:'Switch lanes: ← → (or A/D), click or tap the sides of the screen. Boost: ↑, Space or the NITRO button. Grab coins, scrape past cars and fill your nitro to smash through traffic!',best:'Best',over:'CRASHED!',again:'PLAY AGAIN',paused:'PAUSED',cont:'CONTINUE',near:'CLOSE CALL!',money:'Money',nmWin:'Window to count a "close call" after changing lanes',ncd:'Nitro cooldown (even when full)',shop:'GARAGE',buy:'Buy',use:'Use',inUse:'In use',spdL:'Speed',nitL:'Nitro',cur:'$ ',rar:['common','rare','epic','legendary'],nitroCd:'COOLDOWN',nitro:'NITRO',rec:'NEW RECORD!',musOn:'Music: on',musOff:'Music: off',track:'Music',trks:['Rota Neon (original)','Nitro Tide (original, made from the game sounds)','Synthwave Type by G_P (free, CC0, OpenGameArt)','Your music (file from your PC)','Midnight Drive by congusbongus (free, CC0)','Space City by mintodog (free, CC0)','Synth Wave by pro-sensory (free, CC0)','Slampe (tropical synthwave house) by Fupi (free, CC0)'],pick:'Choose file…',mv:'Music volume',sv:'Effects volume',smash:'SMASH!',free:'FREE ROAM',gfx:'Graphics',paused2:'PAUSED',quit:'Quit to menu',back:'BACK',load:'Building the city...',bloom:'Bloom (neon glow)',shadows:'Shadows',aa:'Antialiasing 4x (MSAA)',gi:'Global illumination (ambient and reflections)',ao:'Ambient occlusion (GTAO, heavy)',res:'Resolution',resO:['Low (720p)','Medium (900p)','High (1080p)','Ultra (1080p, 4K shadows)'],cones:'Light cones on street lamps',rain:'Rain and weather (wet streets)',fx:'Camera effects (grain and aberration)',stats:'Show stats (F3)',st:['People','Cars','3D model','LOD','collision only','Draw calls','Triangles','Out of view (collision only, model detached)','City chunks (meshing)','police','person'],gfxNote:'Graphics apply to free roam. If it runs slow, turn off occlusion and shadows or lower the resolution.',enterHint:'E: enter car',arresting:'',exitHint:'E: exit car',busted:'WASTED',escaped:'You lost the cops!',wantedUp:'The police are after you!',barrHit:'YOU CRASHED THE ROADBLOCK! ★★★★★',crashes:'Crashes',runover:'Run over',sim:'Simulation radius (cars, NPCs and police)',cm:'Culling margin (outside the camera, behind and to the sides)',fpsL:'FPS limit',fsh:'Unrealistic shadows',fshO:['Off','Normal','Unrealistic (square)','Ultra unrealistic (blur)'],rd:'Render distance (nice buildings inside)',reset:'🧹 Reset surroundings (removes police, cars and people; your home stays)',sky:'Sky',skyO:['2D (classic)','3D (volumetric clouds)'],pres:'Phone internal resolution (G) — the size on screen stays the same',td:'Traffic amount (cars)',pd:'People on the street',fpsO:['30','60','120','Unlimited'],simNote:'Nothing is computed outside this radius. Smaller = more FPS.',keys:'WASD or arrows: drive/walk · Space: handbrake · Shift: run (on foot) / wheelie on a bike · Q: lean the bike forward · E: enter/exit, rob, sleep (save), fridge · G: phone · C: see your face · H: horn · M: map · F3: stats · drag mouse: camera · Esc: pause',pcOnly:'Free roam is made for PC with a keyboard.',keysFullBit:'E: enter/exit, rob, sleep (save), fridge',keysLiteBit:'E: enter/exit'}
};
let L=TX.pt;

let state='menu',sysPaused=false,userPaused=false,ready=false,raf=0,last=0,ff=false;
let camZ=0,spd=14,curv=0,curvT=2,curvTo=0,skyX=0,time=0,elapsed=0;
let lane=1,px=0,camX=0,tilt=0,nitro=0,nitroT=0,nitroCD=0,laneT=-9,laneFrom=1,money=0,RS={nm:500,ncd:3,owned:[0],sel:0},score=0,best=0,combo=0,comboT=0,shake=0,dieT=0;
let cars=[],items=[],parts=[],pops=[],nextZ=40,freeSet=[0,1,2];
let musicOn=true,audioOn=true,loaded=false;
const touchDev=matchMedia('(pointer:coarse)').matches;
const FULL=true;// a versao 'Rota Neon Full' troca isso pra true no build
if(FULL)document.querySelector('.logo').insertAdjacentHTML('beforeend','<small style="display:block;font-size:.32em;letter-spacing:.3em;color:#ffd23f;text-shadow:0 0 12px #ff8a3c">FULL</small>');
let FS=null;let GFX0=null,gfx={bloom:1,shadows:1,aa:touchDev?0:1,gi:1,ao:0,res:touchDev?1:2,sim:150,cm:5,fps:0,td:50,pd:100,pres:600,rd:660,fsh:0};
// celular/tablet (1a vez, sem config salva): comeca mais leve pra ficar liso. Tudo da pra mudar em Graficos.
if(touchDev)Object.assign(gfx,{gi:0,sim:110,td:35,pd:60,rd:480,optl:1});
let FM=null;

/* ---------- sprites ---------- */
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function poly(c,pts){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()}
function shade(hex,a){const n=parseInt(hex.slice(1),16),f=v=>Math.round(v*(1+a));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}

function carSpr(col,pl){return mk(240,160,c=>{
 c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.ellipse(120,146,112,12,0,0,7);c.fill();
 if(pl){const gr=c.createRadialGradient(120,146,8,120,146,122);gr.addColorStop(0,'rgba(60,240,255,.95)');gr.addColorStop(1,'rgba(60,240,255,0)');c.fillStyle=gr;c.beginPath();c.ellipse(120,146,122,16,0,0,7);c.fill()}
 c.fillStyle='#08060e';c.fillRect(36,112,36,32);c.fillRect(168,112,36,32);
 c.fillStyle=shade(col,-.55);poly(c,[[64,16],[176,16],[200,66],[40,66]]);
 const gl=c.createLinearGradient(0,20,0,60);gl.addColorStop(0,'#3b2d6e');gl.addColorStop(1,'#0d0a1e');c.fillStyle=gl;poly(c,[[71,22],[169,22],[187,60],[53,60]]);
 c.fillStyle='rgba(255,255,255,.16)';poly(c,[[82,22],[102,22],[80,60],[62,60]]);
 c.fillStyle=col;rr(c,26,58,188,72,16);c.fill();
 const hl=c.createLinearGradient(0,58,0,130);hl.addColorStop(0,'rgba(255,255,255,.38)');hl.addColorStop(.4,'rgba(255,255,255,0)');hl.addColorStop(1,'rgba(0,0,0,.4)');c.fillStyle=hl;rr(c,26,58,188,72,16);c.fill();
 c.save();c.shadowColor='#ff1e4e';c.shadowBlur=16;c.fillStyle='#ff3b62';rr(c,34,74,54,14,6);c.fill();rr(c,152,74,54,14,6);c.fill();
 if(pl){c.fillStyle='#ff6fa8';c.fillRect(88,79,64,4)}c.restore();
 c.fillStyle='#ffd6de';c.fillRect(42,78,18,4);c.fillRect(180,78,18,4);
 c.fillStyle='rgba(0,0,0,.42)';c.fillRect(26,112,188,14);
 c.fillStyle='#ecebf5';c.fillRect(102,95,36,13);c.fillStyle='#3a3350';c.fillRect(107,99,26,5);
 if(pl){c.fillStyle='#120818';c.fillRect(26,48,188,10);c.save();c.shadowColor='#3cf0ff';c.shadowBlur=10;c.fillStyle='#8ff9ff';c.fillRect(26,48,188,3);c.restore()}
})}
function truckSpr(col){return mk(240,200,c=>{
 c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.ellipse(120,186,116,12,0,0,7);c.fill();
 c.fillStyle='#08060e';c.fillRect(30,150,42,34);c.fillRect(168,150,42,34);
 c.fillStyle=col;rr(c,20,6,200,156,10);c.fill();
 const hl=c.createLinearGradient(0,6,0,162);hl.addColorStop(0,'rgba(255,255,255,.3)');hl.addColorStop(.3,'rgba(255,255,255,0)');hl.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=hl;rr(c,20,6,200,156,10);c.fill();
 c.fillStyle='rgba(0,0,0,.35)';c.fillRect(119,14,3,124);c.fillRect(100,70,10,4);c.fillRect(130,70,10,4);
 c.save();c.shadowColor='#ff1e4e';c.shadowBlur=14;c.fillStyle='#ff3b62';rr(c,28,130,30,14,4);c.fill();rr(c,182,130,30,14,4);c.fill();c.restore();
 c.fillStyle='#ffb13b';c.fillRect(70,12,10,6);c.fillRect(160,12,10,6);
 c.fillStyle='#1a1426';c.fillRect(20,150,200,12);c.fillStyle='#ecebf5';c.fillRect(102,148,36,12);
})}
const TCOL=['#24d6c8','#ffd23f','#e9e6f5','#ff7a2f','#8b5cff','#3dff8b','#ff4560','#3a8bff'];
const carS=TCOL.map(c=>carSpr(c,false)),truckS=['#e9e6f5','#ff7a2f','#24d6c8'].map(truckSpr);let playerS=carSpr('#ff2e9a',true);
// garagem da corrida: 3 carros compraveis (o primeiro, rosa, ja e seu)
const RCARS=[{n:'Neon Rosa',col:'#ff2e9a',price:0,spd:1,nit:1,r:0},{n:'Vento Ciano',col:'#22d8ff',price:1000,spd:1.06,nit:1.1,r:1},{n:'Faísca',col:'#ffd23f',price:2500,spd:1.12,nit:1.2,r:2},{n:'Lenda Roxa',col:'#9b5cff',price:6000,spd:1.2,nit:1.35,r:3}];
const carSprs=RCARS.map(c=>carSpr(c.col,true));

const palmS=mk(260,520,c=>{
 for(let i=0;i<46;i++){const t=i/46,x=120+Math.sin(t*2.2)*30*t+t*12,y=520-t*408,w=24-t*11;
  c.fillStyle=i%2?'#2b1838':'#3a2049';c.beginPath();c.ellipse(x,y,w/2+2,7,0,0,7);c.fill();
  c.fillStyle='rgba(255,90,170,.35)';c.beginPath();c.ellipse(x+w/2-1,y,2,6,0,0,7);c.fill()}
 const tx=120+Math.sin(2.2)*30+12,ty=114;
 [-3.0,-2.6,-2.15,-1.7,-1.35,-0.95,-0.5,-0.1].forEach((a,i)=>{const len=118+(i%3)*14,ex=tx+Math.cos(a)*len,ey=ty+Math.sin(a)*len*.3+52,cx=tx+Math.cos(a)*len*.55,cy=ty+Math.sin(a)*len*.6-18;
  c.fillStyle=i%2?'#0f3d3a':'#145048';c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(cx,cy-14,ex,ey);c.quadraticCurveTo(cx,cy+14,tx,ty);c.fill();
  c.strokeStyle='rgba(60,240,208,.55)';c.lineWidth=2;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(cx,cy-14,ex,ey);c.stroke()});
 c.fillStyle='#1e1020';[[-8,8],[6,12],[-2,16]].forEach(o=>{c.beginPath();c.arc(tx+o[0],ty+o[1],8,0,7);c.fill()});
});
const SW=['MOTEL','SURF','24H','DISCO','TACOS','HOTEL','PALMS','BAR','CAFÉ','DANCE'],SC=['#ff3ec8','#3cf0ff','#ffe14a','#7dff5c','#ff8a3c'];
const signS=SW.map((w,i)=>mk(320,140,c=>{const col=SC[i%5];c.fillStyle='rgba(12,2,28,.92)';rr(c,10,10,300,120,14);c.fill();
 c.save();c.shadowColor=col;c.shadowBlur=18;c.strokeStyle=col;c.lineWidth=5;rr(c,18,18,284,104,10);c.stroke();
 c.font='italic 900 62px "Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(w,160,73);c.fillText(w,160,73);c.restore();
 c.font='italic 900 62px "Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(255,255,255,.55)';c.fillText(w,160,73)}));
function glowSpr(col){return mk(128,128,c=>{const gr=c.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,col);gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(0,0,128,128)})}
const glowW=glowSpr('rgba(255,170,90,.55)'),glowP=glowSpr('rgba(255,62,200,.6)'),glowC=glowSpr('rgba(60,240,255,.6)'),glowY=glowSpr('rgba(255,215,70,.7)');

const skyS=mk(1600,300,c=>{
 let x=0;while(x<1600){const bw=50+Math.random()*80,bh=40+Math.random()*90;c.fillStyle='#2c0d4e';c.fillRect(x,300-bh,bw,bh);x+=bw}
 x=0;while(x<1600){const tall=Math.random()<.22,bw=36+Math.random()*80,bh=tall?150+Math.random()*110:60+Math.random()*90;
  c.fillStyle='#15072b';c.fillRect(x,300-bh,bw,bh);
  for(let wy=300-bh+10;wy<292;wy+=12)for(let wx=x+6;wx<x+bw-6;wx+=10)if(Math.random()<.3){c.fillStyle=['rgba(255,214,107,.8)','rgba(255,79,216,.7)','rgba(79,240,255,.7)'][Math.random()*3|0];c.fillRect(wx,wy,4,6)}
  if(Math.random()<.35){const col=SC[Math.random()*5|0];c.save();c.shadowColor=col;c.shadowBlur=10;c.fillStyle=col;c.fillRect(x,300-bh,bw,3);if(tall)c.fillRect(x+bw/2-1,300-bh-30,3,30);c.restore()}
  x+=bw+Math.random()*8}
 for(let i=0;i<14;i++){const bx=Math.random()*1600;c.save();c.translate(bx,300);c.scale(.35,.35);c.globalAlpha=1;c.filter='brightness(0.2)';c.drawImage(palmS,-130,-520);c.restore()}
});
const stars=Array.from({length:90},()=>[Math.random(),Math.random()*.62,Math.random()*6.3,Math.random()*1.4+.4]);
let sunS=null,skyG=null,fogG=null,sr=0;

function resize(){
 const dpr=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0);
 HOR=H*(W<H?0.40:0.42);F=Math.min(W*.75,(H-HOR)*1.5);CAMH=(H-HOR)/F;
 skyG=g.createLinearGradient(0,0,0,HOR);skyG.addColorStop(0,'#090118');skyG.addColorStop(.45,'#28083f');skyG.addColorStop(.8,'#7a1660');skyG.addColorStop(1,'#ff5a7a');
 fogG=g.createLinearGradient(0,HOR,0,HOR+(H-HOR)*.22);fogG.addColorStop(0,'rgba(255,80,150,.42)');fogG.addColorStop(1,'rgba(255,80,150,0)');
 sr=Math.min(W,H)*.2;const r=sr;
 sunS=mk(Math.ceil(2*r),Math.ceil(2*r),c=>{const gr=c.createLinearGradient(0,0,0,2*r);gr.addColorStop(0,'#fff35c');gr.addColorStop(.55,'#ff8a3c');gr.addColorStop(1,'#ff2e88');c.fillStyle=gr;c.beginPath();c.arc(r,r,r,0,7);c.fill();
  c.globalCompositeOperation='destination-out';for(let i=0;i<8;i++)c.fillRect(0,r*.9+i*r*.14,2*r,1.5+i*r*.018)});
}
addEventListener('resize',resize);resize();

/* ---------- audio ---------- */
let AU={mv:80,sv:80,tr:0};
// faixa livre CC0: "Synthwave Type" de G_P (opengameart.org/content/synthwavetype), embutida no arquivo
const XMP3=[...document.querySelectorAll("script[data-mus]")];
// musicas ficam em tags inertes (nao viram codigo JS): o jogo abre mais rapido, e cada uma so e lida quando toca
const CC0_MP3=document.getElementById('rnCC0');
// Full: mais 3 faixas livres (CC0, OpenGameArt): Midnight Drive (congusbongus), Space City (mintodog), Synth Wave (pro-sensory)
const NTR=()=>FULL&&typeof XMP3!=='undefined'?4+XMP3.length:4;const trOK=t=>t===3||t<0||t>=NTR()?0:t;
let cc0Buf=null,cc0Src=null,cc0Loading=false;const xBuf={},xLoad={};let cc0T0=0,cc0Dur=0;
function bufOf(tr){const el=tr===2?(typeof CC0_MP3!=='undefined'?CC0_MP3:null):(typeof XMP3!=='undefined'?XMP3[tr-4]:null),b64=el&&(typeof el==='string'?el:el.textContent.trim());if(!b64)return null;if(xBuf[tr])return xBuf[tr];
 if(!xLoad[tr]){xLoad[tr]=1;const b=atob(b64),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);A.decodeAudioData(u.buffer).then(x=>{xBuf[tr]=x;
  // musica decodificada ocupa ~50 MB cada: so fica na RAM a que ta tocando (as outras decodificam de novo quando tu troca)
  for(const k in xBuf){const n=+k;if(n!==tr&&!(cc0Src&&cc0Src._tr===n)&&!(n===4&&typeof pbSrc!=='undefined'&&pbSrc)){delete xBuf[k];xLoad[k]=0}}}).catch(()=>{xLoad[tr]=0})}return null}
function cc0Start(){if(!A||!musicOn)return;if(cc0Src&&cc0Src._tr===AU.tr)return;cc0Stop();const bf=bufOf(AU.tr);if(!bf)return;
 cc0Src=A.createBufferSource();cc0Src._tr=AU.tr;cc0Src.buffer=bf;cc0Src.loop=true;cc0Src.connect(musG);cc0Src.start();cc0T0=A.currentTime;cc0Dur=bf.duration}
function cc0Stop(){if(cc0Src){try{cc0Src.stop()}catch(e){}cc0Src=null}}const musEl=new Audio();musEl.loop=true;let musSrc=null,musFile='';
let phoneG=null,phoneV=1;let A=null,master,musG,sfxG,engO,engG,engF,noiseB,nextNote=0,step=0;
function initAudio(){
 if(A){if(A.state==='suspended'&&!sysPaused)A.resume().catch(()=>{});return}
 try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 master=A.createGain();master.gain.value=audioOn?.8:0;master.connect(A.destination);
 musG=A.createGain();musG.gain.value=musicOn?.45*AU.mv/80:0;musG.connect(master);
 sfxG=A.createGain();sfxG.gain.value=AU.sv/80;sfxG.connect(master);phoneG=A.createGain();phoneG.gain.value=phoneV;phoneG.connect(sfxG);
 engO=A.createOscillator();engO.type='sawtooth';engF=A.createBiquadFilter();engF.type='lowpass';engF.frequency.value=380;engG=A.createGain();engG.gain.value=0;
 engO.connect(engF);engF.connect(engG);engG.connect(sfxG);engO.start();
 noiseB=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 nextNote=A.currentTime+.1;
 sirO=A.createOscillator();sirO.type='square';sirO.frequency.value=720;const lfo=A.createOscillator(),lg=A.createGain();lfo.frequency.value=.55;lg.gain.value=260;lfo.connect(lg);lg.connect(sirO.frequency);lfo.start();
 const sf=A.createBiquadFilter();sf.type='lowpass';sf.frequency.value=1800;sirG=A.createGain();sirG.gain.value=0;sirO.connect(sf);sf.connect(sirG);sirG.connect(sfxG);sirO.start();
}
let sirO,sirG;
function siren(v){if(sirG)sirG.gain.setTargetAtTime(v*.12,A.currentTime,.1)}
function engineFree(v){if(!A||!engG)return;if(v===null){engG.gain.setTargetAtTime(.0,A.currentTime,.2);return}const a=Math.abs(v);engO.frequency.setTargetAtTime(38+a*3.2,A.currentTime,.08);engF.frequency.setTargetAtTime(300+a*22,A.currentTime,.1);engG.gain.setTargetAtTime(.05+Math.min(.04,a*.001),A.currentTime,.15)}
// 🔊 SOM DE VERDADE (sintetizado, sem arquivos): motor com perfil por carro, pneu cantando, batida pela forca, sirene longe = abafada, motores do transito por perto
const EPROF=[{b:.78,sub:.55,h2:.18,gr:.9,br:.8},{b:1.3,sub:.2,h2:.35,gr:.35,br:1.5},{b:1.05,sub:.25,h2:.12,gr:.4,br:1},{b:.95,sub:.4,h2:.2,gr:.6,br:1.1},{b:1.75,sub:.1,h2:.45,gr:.5,br:1.7}];
const AUD={ok:0,prof:-1};window.__aud=AUD;window.__ac=()=>A;
function audInit(){if(AUD.ok||!A)return;AUD.ok=1;const C=A.currentTime;
 const eg=A.createGain();eg.gain.value=0;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;lp.Q.value=3;lp.connect(eg);eg.connect(sfxG);
 const ws=A.createWaveShaper();{const n=256,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(x*2.2)}ws.curve=c}ws.connect(lp);
 const mk=(t,g)=>{const o=A.createOscillator(),gn=A.createGain();o.type=t;gn.gain.value=g;o.connect(gn);gn.connect(ws);o.start();return{o,g:gn}};
 const o1=mk('sawtooth',.5),o2=mk('square',.3),o3=mk('sawtooth',.15);
 const ns=A.createBufferSource();ns.buffer=noiseB;ns.loop=true;const nb=A.createBiquadFilter();nb.type='bandpass';nb.Q.value=1.5;const ng=A.createGain();ng.gain.value=0;ns.connect(nb);nb.connect(ng);ng.connect(ws);ns.start();
 AUD.e={eg,lp,o1,o2,o3,nb,ng};
 // pneu: chiado (ruido em banda estreita)
 const ts=A.createBufferSource();ts.buffer=noiseB;ts.loop=true;ts.playbackRate.value=1.3;const tb=A.createBiquadFilter();tb.type='bandpass';tb.frequency.value=2400;tb.Q.value=7;const tg=A.createGain();tg.gain.value=0;ts.connect(tb);tb.connect(tg);tg.connect(sfxG);ts.start();AUD.t={tb,tg};
 // motores do transito (3 vozes com lado esquerdo/direito)
 AUD.tr=[0,1,2].map(()=>{const o=A.createOscillator();o.type='sawtooth';o.frequency.value=50;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=320;const g=A.createGain();g.gain.value=0;let pn=null;try{pn=A.createStereoPanner()}catch(e){}o.connect(f);f.connect(g);if(pn){g.connect(pn);pn.connect(sfxG)}else g.connect(sfxG);o.start();return{o,f,g,pn}});
 // sirene: filtro que abafa com a distancia
 try{AUD.sf=A.createBiquadFilter();AUD.sf.type='lowpass';AUD.sf.frequency.value=3000;sirG.disconnect();sirG.connect(AUD.sf);AUD.sf.connect(sfxG)}catch(e){AUD.sf=null}}
function engineFree2(v,prof){if(!A||!engG)return;audInit();if(!AUD.e)return engineFree(v);const E=AUD.e,C=A.currentTime;engG.gain.setTargetAtTime(0,C,.05);
 if(v===null){E.eg.gain.setTargetAtTime(0,C,.2);E.ng.gain.setTargetAtTime(0,C,.2);return}
 const P=EPROF[prof|0]||EPROF[0],a=Math.abs(v),f=(26+a*2.6)*P.b;
 E.o1.o.frequency.setTargetAtTime(f,C,.06);E.o2.o.frequency.setTargetAtTime(f/2,C,.06);E.o3.o.frequency.setTargetAtTime(f*2.01,C,.06);
 if(AUD.prof!==(prof|0)){AUD.prof=prof|0;E.o2.g.gain.setTargetAtTime(P.sub,C,.1);E.o3.g.gain.setTargetAtTime(P.h2,C,.1)}
 E.lp.frequency.setTargetAtTime((220+a*20)*P.br,C,.08);E.nb.frequency.setTargetAtTime(f*3,C,.08);E.ng.gain.setTargetAtTime(.25*P.gr*Math.min(1,a/30),C,.1);
 E.eg.gain.setTargetAtTime(.075+Math.min(.05,a*.0012),C,.12)}
function tireFree(s){if(!A)return;audInit();if(!AUD.t)return;const C=A.currentTime;s=Math.max(0,Math.min(1,s||0));AUD.t.tg.gain.setTargetAtTime(s*.11,C,s>AUD.t.l?.03:.12);AUD.t.tb.frequency.setTargetAtTime(1900+s*1300,C,.05);AUD.t.l=s}
function hitFree(imp){if(!A||!sfxG)return;const t=A.currentTime,k=Math.min(1,imp/30);tone(85,t,.35+k*.3,'sine',.25+k*.35,sfxG,30);noise(t,.25+k*.4,.18+k*.3,1600,180,sfxG);
 if(imp>14)for(let i=0;i<5+k*6;i++)tone(2400+Math.random()*3200,t+.04+Math.random()*.25,.08+Math.random()*.1,'triangle',.02+Math.random()*.02,sfxG)}
function trafFree(L){if(!A)return;audInit();if(!AUD.tr)return;const C=A.currentTime;AUD.tr.forEach((V,i)=>{const o=L&&L[i];if(!o){V.g.gain.setTargetAtTime(0,C,.3);return}const[d,sp,pan]=o,g=.045*Math.max(0,1-d/45)*(.4+Math.min(1,sp/20)*.6);
  V.g.gain.setTargetAtTime(g,C,.2);V.o.frequency.setTargetAtTime(40+sp*4.2+i*3,C,.15);V.f.frequency.setTargetAtTime(220+sp*14,C,.15);if(V.pn)V.pn.pan.setTargetAtTime(Math.max(-1,Math.min(1,pan||0)),C,.15)})}
function heliFree(v,pan){if(!A)return;audInit();if(!AUD.ok)return;const C=A.currentTime;
 if(!AUD.h){if(!(v>0))return;const ns=A.createBufferSource();ns.buffer=noiseB;ns.loop=true;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=420;const am=A.createGain();am.gain.value=.5;const lfo=A.createOscillator();lfo.type='square';lfo.frequency.value=11;const lg=A.createGain();lg.gain.value=.5;lfo.connect(lg);lg.connect(am.gain);
  const o=A.createOscillator();o.type='triangle';o.frequency.value=55;const og=A.createGain();og.gain.value=.35;o.connect(og);og.connect(am);
  const g=A.createGain();g.gain.value=0;let pn=null;try{pn=A.createStereoPanner()}catch(e){}ns.connect(f);f.connect(am);am.connect(g);if(pn){g.connect(pn);pn.connect(sfxG)}else g.connect(sfxG);ns.start();lfo.start();o.start();AUD.h={g,pn}}
 AUD.h.g.gain.setTargetAtTime(Math.max(0,Math.min(1,v||0))*.16,C,.25);if(AUD.h.pn)AUD.h.pn.pan.setTargetAtTime(Math.max(-1,Math.min(1,pan||0))*.8,C,.2)}
function siren2(v,d){siren(v);if(A&&AUD.sf&&d!=null)AUD.sf.frequency.setTargetAtTime(500+3200*Math.exp(-d/90),A.currentTime,.2)}
function setAudio(){if(master)master.gain.setTargetAtTime(audioOn?.8:0,A.currentTime,.02)}
function setMusic(){if(musG){musG.gain.setTargetAtTime(musicOn?.45*AU.mv/80:0,A.currentTime,.05);sfxG.gain.setTargetAtTime(AU.sv/80,A.currentTime,.05)}if(!musicOn||AU.tr!==3)musEl.pause();if(!musicOn||(AU.tr!==2&&AU.tr<4))cc0Stop();const t=musicOn?L.musOn:L.musOff;$('bMusic').textContent=t;$('bMusic2').textContent=t;$('fMus').textContent=t}
const mf=m=>440*Math.pow(2,(m-69)/12);
// app Musica do celular (Full): controla a musica do jogo
const MUSAPI={list:()=>L.trks.slice(0,NTR()),cur:()=>AU.tr,on:()=>musicOn,
 play(i){initAudio();if(i===3&&!musEl.src){filePick.click();return}AU.tr=i;musicOn=true;setMusic();nextNote=A?A.currentTime+.05:0;save()},
 toggle(){initAudio();musicOn=!musicOn;setMusic();save()},
 pos(){if(!A||!musicOn)return null;if(AU.tr===2||AU.tr>=4){return cc0Src&&cc0Dur?[(A.currentTime-cc0T0)%cc0Dur,cc0Dur]:null}if(AU.tr===3)return[musEl.currentTime||0,musEl.duration||0];return null}};
// musiquinha de fundo dos videos do Morube: calma nas reviews, 8 bits nas gameplays (sai pelo volume do celular)
let pbT=null,pbK=null,pbN=0,pbS=0;
let pbSrc=null;
// Morube Dance: toca a faixa livre Midnight Drive (CC0, congusbongus) pelo volume do celular
function pbMd(){if(pbK!=='md'||pbSrc)return;const bf=bufOf(4);if(!bf){setTimeout(pbMd,250);return}const gn=A.createGain();gn.gain.value=.55;gn.connect(phoneG||sfxG);pbSrc=A.createBufferSource();pbSrc.buffer=bf;pbSrc.loop=true;pbSrc.connect(gn);pbSrc.start()}
function phoneBgm(k){initAudio();if(!A)return;if(k===pbK)return;pbK=k;clearInterval(pbT);pbT=null;if(pbSrc){try{pbSrc.stop()}catch(e){}pbSrc=null}
 if(musG)musG.gain.setTargetAtTime(musicOn?.45*AU.mv/80*(k?.12:1):0,A.currentTime,.25);if(!k)return;
 if(k==='md'){if(typeof XMP3!=='undefined'){pbMd();return}k=pbK='dance'}
 pbN=A.currentTime+.08;pbS=0;
 pbT=setInterval(()=>{if(!A||A.state!=='running')return;if(pbN<A.currentTime-.2)pbN=A.currentTime+.05;const d=phoneG||sfxG;
  while(pbN<A.currentTime+.3){const t=pbN,s=pbS%8,bar=(pbS>>3)%4;
   if(pbK==='calm'){const C=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]][bar];
    if(s===0){C.forEach(n=>tone(mf(n),t,2.6,'triangle',.022,d));tone(mf(C[0]-12),t,2.4,'sine',.05,d)}
    tone(mf(C[(s*3)%4]+12),t+.02,.9,'sine',.018+(s%2?0:.008),d);if(s===0||s===4)tone(95,t,.25,'sine',.06,d,45);if(s===2||s===6)noise(t,.05,.015,7000,0,d,'highpass');pbN+=.34}
   else if(pbK==='dance'){const s4=pbS%16,C=[[57,60,64],[53,57,60],[55,59,62],[52,55,59]][(pbS>>4)%4];
    if(s4%4===0)tone(150,t,.22,'sine',.12,d,42);if(s4%4===2)noise(t,.05,.04,9000,0,d,'highpass');if(s4===4||s4===12)noise(t,.16,.08,2200,900,d,'bandpass');
    if(s4%4===2)tone(mf(C[0]-24),t,.16,'sawtooth',.05,d);if(s4===0||s4===6||s4===10)C.forEach(n=>tone(mf(n+12),t,.14,'square',.016,d));if(s4%2===1)tone(mf(C[(s4>>1)%3]+24),t,.07,'triangle',.02,d);pbN+=.13}
   else{const B=[45,45,48,43][bar],M=[[69,72,76,72],[69,72,76,79],[72,76,79,76],[67,71,74,71]][bar];
    tone(mf(B-12+(s%2?12:0)),t,.12,'square',.035,d);tone(mf(M[s%4]),t,.1,'square',.022,d);if(s%4===2)noise(t,.08,.05,3000,800,d,'bandpass');if(s%4===0)tone(120,t,.12,'square',.04,d,50);pbN+=.15}
   pbS++}},100)}
function tone(f,t,dur,type,vol,dest,f2){const o=A.createOscillator(),gn=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(gn);gn.connect(dest);o.start(t);o.stop(t+dur+.02)}
function noise(t,dur,vol,ff,ft,dest,type){const s=A.createBufferSource();s.buffer=noiseB;const fl=A.createBiquadFilter();fl.type=type||'lowpass';fl.frequency.setValueAtTime(ff,t);if(ft)fl.frequency.exponentialRampToValueAtTime(ft,t+dur);const gn=A.createGain();gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(gn);gn.connect(dest||sfxG);s.start(t);s.stop(t+dur+.02)}
const ROOT=[45,41,48,43],CH=[[57,60,64],[53,57,60],[60,64,67],[55,59,62]];
const ROOT2=[50,46,53,48],CH2=[[62,65,69],[58,62,65],[65,69,72],[60,64,67]];
// faixa 2: feita misturando os proprios efeitos do jogo (moeda, troca de faixa, nitro, lata, buzina)
function music2(t,st){const s=st%16,bar=(st>>4)%4,sec=(st>>6)%4;
 if([0,3,6,8,11,14].includes(s))tone(mf(ROOT2[bar]-12+(s===8?12:0)),t,.16,'square',.11,musG);
 if(s%4===0)tone(150,t,.2,'sine',.55,musG,38);
 if(s===4||s===12)noise(t,.16,.2,2600,700,musG,'bandpass');
 if(s%2===1)noise(t,.06,.05,600,2400,musG,'bandpass');
 if(sec>=1){const ch=CH2[bar];if(s%2===0)tone(mf(ch[(s/2)%3]+12),t,.07,'square',.045,musG);if(s%2===0&&sec>=2)tone(mf(ch[(s/2+1)%3]+24),t+.055,.09,'square',.03,musG)}
 if(s===0&&sec!==1){const ch=CH2[bar];ch.forEach((n,i)=>tone(mf(n),t+i*.05,.3,'triangle',.07,musG))}
 if(sec===3&&bar===3&&s===0)noise(t,1.7,.14,300,5000,musG,'bandpass');
 if(sec===2&&(s===10||s===14))tone(mf(ROOT2[bar]+12),t,.18,'sawtooth',.05,musG,mf(ROOT2[bar]+24));
}
function music(){
 if(!A||A.state!=='running')return;
 if(AU.tr===3){if(musicOn&&musEl.src&&musEl.paused)musEl.play().catch(()=>{});return}
 if(AU.tr===2||AU.tr>=4){cc0Start();return}
 if(nextNote<A.currentTime-.2)nextNote=A.currentTime+.05;
 if(AU.tr===1){while(nextNote<A.currentTime+.15){music2(nextNote,step);nextNote+=.11;step++}return}
 while(nextNote<A.currentTime+.15){const t=nextNote,s=step%16,bar=(step>>4)%4;
  if(s%2===0)tone(mf(ROOT[bar]+(s%4?12:0)),t,.2,'sawtooth',.16,musG);
  if((step>>4)%8>=2){const ch=CH[bar];tone(mf(ch[s%3]+12),t,.11,'triangle',.06,musG)}
  if(s%4===0)tone(140,t,.18,'sine',.5,musG,40);
  if(s%8===4)noise(t,.14,.18,1800,600,musG,'bandpass');
  if(s%2===1)noise(t,.04,.05,8000,0,musG,'highpass');
  nextNote+=.125;step++}
}
const sfx={
 coin(){if(!A)return;const t=A.currentTime;tone(988,t,.08,'square',.08,sfxG);tone(1480,t+.07,.14,'square',.08,sfxG)},
 lane(){if(!A)return;noise(A.currentTime,.12,.08,600,2400,sfxG,'bandpass')},
 near(){if(!A)return;const t=A.currentTime;tone(600,t,.15,'sawtooth',.07,sfxG,1400);noise(t,.2,.1,3000,500,sfxG,'bandpass')},
 nitro(){if(!A)return;const t=A.currentTime;noise(t,.9,.3,300,4000,sfxG,'bandpass');tone(110,t,.8,'sawtooth',.12,sfxG,440)},
 crash(){if(!A)return;const t=A.currentTime;noise(t,1.1,.7,2500,80);tone(90,t,.6,'square',.25,sfxG,30)},
 smash(){if(!A)return;const t=A.currentTime;noise(t,.4,.45,3000,200);tone(300,t,.25,'square',.12,sfxG,80)},
 door(){if(!A)return;const t=A.currentTime;noise(t,.12,.3,900,200);tone(160,t,.12,'square',.08,sfxG,90)},
 tap(){if(!A)return;tone(1800,A.currentTime,.03,'sine',.05,(phoneG||sfxG))},
 beep(){if(!A)return;tone(940,A.currentTime,.09,'sine',.06,(phoneG||sfxG))},
 ring(){if(!A)return;const t=A.currentTime;for(let i=0;i<2;i++){tone(440,t+i*1.0,.4,'sine',.06,(phoneG||sfxG));tone(480,t+i*1.0,.4,'sine',.06,(phoneG||sfxG))}},
 boot(){if(!A)return;const t=A.currentTime;tone(523,t,.12,'triangle',.07,(phoneG||sfxG));tone(784,t+.12,.12,'triangle',.07,(phoneG||sfxG));tone(1047,t+.24,.3,'triangle',.07,(phoneG||sfxG))},
 snap(){if(!A)return;const t=A.currentTime;noise(t,.08,.25,5000,1500,(phoneG||sfxG),'bandpass');noise(t+.09,.06,.18,3000,900,(phoneG||sfxG),'bandpass')},
 go(){if(!A)return;const t=A.currentTime;tone(880,t,.35,'square',.08,sfxG);tone(1320,t,.35,'square',.05,sfxG)},
 count(){if(!A)return;tone(440,A.currentTime,.2,'square',.07,sfxG)},
 glitch(){if(!A)return;const t=A.currentTime;noise(t,.5,.25,4000,300,(phoneG||sfxG),'bandpass');tone(60,t,.4,'square',.1,(phoneG||sfxG),30)},
 horn(){if(!A)return;const t=A.currentTime;tone(392,t,.5,'square',.07,sfxG);tone(494,t,.5,'square',.07,sfxG)},
 can(){if(!A)return;const t=A.currentTime;tone(523,t,.1,'triangle',.12,sfxG);tone(784,t+.08,.1,'triangle',.12,sfxG);tone(1046,t+.16,.18,'triangle',.12,sfxG)}
};

/* ---------- save / language ---------- */
async function load(){
 try{if(YT){const s=await YT.game.loadData();if(s){const o=JSON.parse(s);best=o.best|0;if(o.gfx)GFX0=GFX0||{...gfx};gfx={...gfx,...o.gfx};if(gfx.bat)gfx={...GFX0};if(o.race){money=o.race.money|0;RS={...RS,...o.race.rs};if(o.race.au)AU={...AU,...o.race.au,tr:trOK(o.race.au.tr|0)}}if(o.free)FS=o.free}}
 else{best=parseInt(localStorage.getItem('rotaNeon.best')||'0',10)||0;const gx=localStorage.getItem('rotaNeon.gfx');if(gx){GFX0=GFX0||{...gfx};gfx={...gfx,...JSON.parse(gx)};if(gfx.bat)gfx={...GFX0}}const rc=localStorage.getItem('rotaNeon.race');if(rc){const o=JSON.parse(rc);money=o.money|0;RS={...RS,...o.rs};if(o.au)AU={...AU,...o.au,tr:trOK(o.au.tr|0)}}const fs=localStorage.getItem('rotaNeon.free');if(fs)FS=JSON.parse(fs)}}catch(e){}
 loaded=true;
}
function save(){if(!loaded)return;const race={money,rs:RS,au:AU};const s=JSON.stringify({v:1,best,gfx,race,free:FS||undefined});try{if(YT)YT.game.saveData(s).catch(()=>{});else{localStorage.setItem('rotaNeon.best',String(best));localStorage.setItem('rotaNeon.gfx',JSON.stringify(gfx));localStorage.setItem('rotaNeon.race',JSON.stringify(race));if(FS)localStorage.setItem('rotaNeon.free',JSON.stringify(FS))}}catch(e){}}
