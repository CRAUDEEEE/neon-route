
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

let saveTm=0;function saveSoon(){clearTimeout(saveTm);saveTm=setTimeout(save,1500)}
function renderRace(){
 $('tMoney').textContent=L.money+': '+L.cur+money;$('tNmWin').textContent=L.nmWin;$('tNcd').textContent=L.ncd;$('tShop').textContent=L.shop;
 $('sNmWin').value=RS.nm;$('vNmWin').textContent=RS.nm+' ms';$('sNcd').value=String(RS.ncd);
 $('shop').innerHTML=RCARS.map((c,i)=>{const own=RS.owned.includes(i),sel=RS.sel===i;return `<div class="scar ${sel?'sel':''}"><img alt="" src="${carSprs[i].toDataURL()}"><b style="color:${c.col}">${c.n}</b><small>${L.rar[c.r]} · ${L.spdL} +${Math.round((c.spd-1)*100)}% · ${L.nitL} +${Math.round((c.nit-1)*100)}%</small>`+
  (sel?`<button disabled>${L.inUse}</button>`:own?`<button data-u="${i}">${L.use}</button>`:`<button data-b="${i}" ${money<c.price?'disabled':''}>${L.buy} ${L.cur}${c.price}</button>`)+'</div>'}).join('');
 $('shop').querySelectorAll('button[data-b]').forEach(b=>b.onclick=()=>{const i=+b.dataset.b,c=RCARS[i];if(money<c.price)return;money-=c.price;RS.owned.push(i);RS.sel=i;playerS=carSprs[i];sfx.can&&sfx.can();save();renderRace()});
 $('shop').querySelectorAll('button[data-u]').forEach(b=>b.onclick=()=>{RS.sel=+b.dataset.u;playerS=carSprs[RS.sel];save();renderRace()});
}
$('sNmWin').oninput=e=>{RS.nm=+e.target.value;$('vNmWin').textContent=RS.nm+' ms'};$('sNmWin').onchange=()=>save();
$('sNcd').onchange=e=>{RS.ncd=+e.target.value;save()};
window.__rnEval=src=>eval(src);// gancho de teste
const filePick=document.createElement('input');filePick.type='file';filePick.accept='audio/*';filePick.style.display='none';document.body.appendChild(filePick);
filePick.onchange=()=>{const f=filePick.files[0];if(!f)return;initAudio();musEl.loop=true;myI=-1;if(musEl.src)URL.revokeObjectURL(musEl.src);musEl.src=URL.createObjectURL(f);musFile=f.name;
 if(A&&!musSrc){try{musSrc=A.createMediaElementSource(musEl);musSrc.connect(musG)}catch(e){}}AU.tr=3;setMusic();renderAud()};
// Minhas musicas (Full): mp3 do PC guardados neste navegador (IndexedDB), nada sai do aparelho
const MY=[];let myI=-1,myDB=null,myCb=null;
function myOpen(){return myDB||(myDB=new Promise((ok,no)=>{const r=indexedDB.open('rotaNeonMus',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))}
function myTx(m,f){return myOpen().then(db=>new Promise((ok,no)=>{const t=db.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)}))}
if(FULL)myTx('readonly',st=>st.getAll()).then(a=>{(a||[]).sort((x,y)=>x.id-y.id).forEach(x=>MY.push(x));myCb&&myCb()}).catch(()=>{});
const myPick=document.createElement('input');myPick.type='file';myPick.accept='audio/*,.mp3,.ogg,.wav,.m4a';myPick.multiple=true;myPick.style.display='none';document.body.appendChild(myPick);
myPick.onchange=async()=>{const fs=[...myPick.files];myPick.value='';let n=0;for(const f of fs){if(MY.length>=40)break;const x={id:Date.now()+n++,n:f.name.replace(/\.[^.]+$/,'').slice(0,60),b:f};try{await myTx('readwrite',st=>st.put(x))}catch(e){}MY.push(x)}myCb&&myCb()};
function myPlay(i){const m=MY[i];if(!m)return;initAudio();myI=i;if(musEl.src)URL.revokeObjectURL(musEl.src);musEl.src=URL.createObjectURL(m.b);musFile=m.n;musEl.loop=MY.length<2;if(A&&!musSrc){try{musSrc=A.createMediaElementSource(musEl);musSrc.connect(musG)}catch(e){}}AU.tr=3;musicOn=true;setMusic();renderAud();musEl.play().catch(()=>{})}
musEl.onended=()=>{if(AU.tr===3&&myI>=0&&MY.length)myPlay((myI+1)%MY.length)};
Object.assign(MUSAPI,{mine:()=>MY.map(x=>x.n),myCur:()=>AU.tr===3&&musicOn?myI:-1,add(cb){myCb=cb;myPick.click()},onMine(cb){myCb=cb},playMine:myPlay,delMine(i){const m=MY[i];if(!m)return;MY.splice(i,1);myTx('readwrite',st=>st.delete(m.id)).catch(()=>{});if(myI===i){myI=-1;if(AU.tr===3){musEl.pause();AU.tr=0;setMusic()}}else if(myI>i)myI--}});
function setTrack(d){initAudio();const n=NTR();AU.tr=(AU.tr+d+n)%n;if(AU.tr===3&&!musEl.src){filePick.click()}setMusic();nextNote=0;renderAud();save()}
function renderAud(){document.querySelectorAll('[data-aud]').forEach(el=>{
 el.innerHTML=`<div class="rrow"><span>${L.track}</span><button class="arr" data-tr="-1">◀</button><span class="trk">${L.trks[AU.tr]}${AU.tr===3&&musFile?'<br><small>'+musFile.replace(/[<>&]/g,'')+'</small>':''}</span><button class="arr" data-tr="1">▶</button></div>`+
 (AU.tr===3?`<div class="rrow"><span></span><button class="mini" data-pick>${L.pick}</button></div>`:'')+
 `<label class="rrow"><span>${L.mv}</span><input type="range" min="0" max="100" value="${AU.mv}" data-v="mv"><b>${AU.mv}%</b></label><label class="rrow"><span>${L.sv}</span><input type="range" min="0" max="100" value="${AU.sv}" data-v="sv"><b>${AU.sv}%</b></label>`;
 el.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>setTrack(+b.dataset.tr));
 const pk=el.querySelector('[data-pick]');if(pk)pk.onclick=()=>filePick.click();
 el.querySelectorAll('[data-v]').forEach(r=>{r.oninput=()=>{AU[r.dataset.v]=+r.value;r.nextElementSibling.textContent=r.value+'%';initAudio();setMusic()};r.onchange=()=>save()})})}
function langPick(){return new Promise(r=>{const o=$('langPick');o.classList.remove('hide');o.querySelectorAll('[data-lg]').forEach(b=>b.onclick=()=>{try{localStorage.setItem('rotaNeon.lang',b.dataset.lg)}catch(e){}o.classList.add('hide');r(b.dataset.lg)})})}
async function lang(){let l='',sv=null;try{sv=localStorage.getItem('rotaNeon.lang')}catch(e){}if(!sv&&FULL){sv=await langPick()}if(sv)l=sv;else try{l=YT?await YT.system.getLanguage():navigator.language}catch(e){}L=/^pt/i.test(l||'pt')?TX.pt:TX.en;document.documentElement.lang=L===TX.pt?'pt-BR':'en'}
function texts(){
 $('tSub').textContent=L.sub;$('bPlay').textContent=L.play;$('tHow').textContent=L.how;$('tOver').textContent=L.over;$('bAgain').textContent=L.again;
 $('tPaused').textContent=L.paused;$('bCont').textContent=L.cont;$('tNitro').textContent=L.nitro;$('oRec').textContent=L.rec;
 $('tBestM').textContent=best?L.best+': '+best:'';setMusic();
 $('bFree').textContent=L.free;$('bGfx').textContent=L.gfx;$('fGfx').textContent=L.gfx;$('fQuit').textContent=L.quit;if($('fReset')){$('fReset').textContent=L.reset;$('fReset').classList.toggle('hide',!FULL)}$('fCont').textContent=L.cont;$('tFPaused').textContent=L.paused2;
 $('tLoad').textContent=L.load;$('tGfx').textContent=L.gfx;$('gBack').textContent=L.back;$('tGfxNote').textContent=L.gfxNote;$('fKeys').textContent=FULL?L.keys:L.keys.replace(L.keysFullBit,L.keysLiteBit);{const pt=L===TX.pt;$('fCtl').innerHTML='<b>'+(pt?'🎮 Controles':'🎮 Controls')+'</b><br>'+($('fKeys').textContent.split(' · ').join('<br>'))+(FULL?'<br>'+(pt?'J: diário (missões e conquistas) · N: multiplayer · T: oficina (perto dela)':'J: journal (missions and achievements) · N: multiplayer · T: workshop (when near)'):'');$('fCtlB').textContent=pt?'🎮 Controles':'🎮 Controls';$('fJr').textContent=pt?'📖 Diário':'📖 Journal';$('fMp').textContent='🌐 Multiplayer';$('fLang').textContent=pt?'🌎 English':'🌎 Português';['fJr','fMp','fLang'].forEach(i=>$(i).classList.toggle('hide',!FULL))}$('tBust').textContent=L.arresting;renderGfx();
}

/* ---------- game ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
function hash(k){const x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function reset(){cars=[];items=[];parts=[];pops=[];camZ=0;nextZ=45;spd=16;lane=1;px=0;nitro=0;nitroT=0;nitroCD=0;laneT=-9;playerS=carSprs[RS.sel]||carSprs[0];score=0;elapsed=0;combo=0;comboT=0;shake=0;freeSet=[0,1,2]}
function show(id,on){$(id).classList.toggle('hide',!on)}
function start(){
 initAudio();reset();state='play';userPaused=false;
 show('menu',0);show('over',0);show('pause',0);show('hud',1);show('bNitro',1);
 $('hBest').textContent=best?L.best+': '+best:'';
}
function gameOver(){
 state='over';const s=Math.floor(score),rec=s>best;
 if(rec){best=s;save();if(YT)try{YT.engagement.sendScore({value:best}).catch(()=>{})}catch(e){}}
 $('oScore').textContent=s;$('oBest').textContent=L.best+': '+best;show('oRec',rec);
 show('hud',0);show('bNitro',0);show('over',1);setTimeout(()=>$('bAgain').focus(),50);
}
function steer(dir){if(state!=='play'||userPaused||sysPaused)return;const nl=Math.max(0,Math.min(2,lane+dir));if(nl!==lane){laneFrom=lane;lane=nl;laneT=time;sfx.lane();
 // raspando: trocou de faixa e tem carro bem do lado (na faixa vizinha), sem bater
 const pz=camZ+PD;for(const c of cars){if(c.dead||c.nm||c.l===lane||Math.abs(c.l-lane)!==1)continue;const dz=c.z-pz;if(dz<1.6&&dz>-1.4){c.nm=true;nearMiss()}}}}
function nearMiss(){combo++;comboT=2.5;const b=50*combo;score+=b;money+=75;nitro=Math.min(1,nitro+.12*(RCARS[RS.sel]||RCARS[0]).nit);sfx.near();P(px,PD);pop(L.near+' +'+b+'  '+L.cur+'75',PX,PY-PS*.9,'#ff7ad9');saveSoon()}
function useNitro(){if(state!=='play'||userPaused||nitro<1||nitroT>0||nitroCD>0)return;nitro=0;nitroT=3.2;shake=6;sfx.nitro();pop(L.nitro+'!',W/2,H*.55,'#8ff9ff')}
function pop(t,x,y,col){pops.push({t,x,y,col,life:1})}
function burst(x,y,n,cols,sp){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=rnd(.3,1)*sp;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,life:rnd(.5,1.1),c:cols[i%cols.length],s:rnd(2,5)})}}
function addCar(l,z){const tr=Math.random()<.15;cars.push({z,l,x:LANE[l],spr:tr?truckS[Math.random()*3|0]:carS[Math.random()*carS.length|0],dead:false,passed:false,fy:0,fx:0,vx:0,vy:0,rot:0,vr:0})}
function spawn(){
 while(nextZ<camZ+DRAW){
  const diff=Math.min(1,elapsed/120),pair=Math.random()<.2+diff*.4;
  let f;
  if(pair){const cand=[0,1,2].filter(c=>freeSet.every(l=>Math.abs(c-l)<=1));f=cand[Math.random()*cand.length|0];
   [0,1,2].forEach(l=>{if(l!==f)addCar(l,nextZ+(Math.random()<.5?0:rnd(0,1.5)))});freeSet=[f]}
  else{const o=Math.random()*3|0;addCar(o,nextZ);freeSet=[0,1,2].filter(l=>l!==o);f=freeSet[Math.random()*2|0]}
  const r=Math.random();
  if(r<.45)for(let i=0;i<4;i++)items.push({z:nextZ-i*2.2,x:LANE[f],t:0,got:false});
  else if(r<.45+.1+diff*.05)items.push({z:nextZ-3,x:LANE[f],t:1,got:false});
  let gap=(20+Math.random()*12)*(1-diff*.45);
  if(pair)gap=Math.max(gap,.42*(Math.max(spd,30)-TV));
  nextZ+=gap;
 }
}
function aiDodge(){
 const blocked=l=>cars.some(c=>!c.dead&&c.l===l&&c.z-camZ>PD-2&&c.z-camZ<PD+22);
 if(blocked(lane)){for(const d of[-1,1]){const nl=lane+d;if(nl>=0&&nl<3&&!blocked(nl)){lane=nl;break}}}
}
function update(dt){
 time+=dt;curvT-=dt;
 if(curvT<=0){curvT=rnd(3,8);curvTo=Math.random()<.3?0:rnd(-1,1)}
 curv+=(curvTo-curv)*Math.min(1,dt*.6);
 if(state==='play'){
  elapsed+=dt;let tgt=Math.min(52,22+elapsed*.33)*(RCARS[RS.sel]||RCARS[0]).spd;
  if(nitroT>0){nitroT-=dt;tgt+=26;if(nitroT<=0)nitroCD=RS.ncd}else if(nitroCD>0)nitroCD-=dt;
  spd+=(tgt-spd)*Math.min(1,dt*(nitroT>0?3:1.2));
  comboT-=dt;if(comboT<=0)combo=0;
 }else if(state==='dying'){spd*=Math.pow(.12,dt);dieT-=dt;if(dieT<=0)gameOver()}
 else if(state==='menu'){spd+=(15-spd)*Math.min(1,dt);aiDodge()}
 else spd+=(0-spd)*Math.min(1,dt*2);
 camZ+=spd*dt;skyX+=curv*spd*dt*5;
 const tx=LANE[lane];tilt+=((tx-px)*.9-tilt)*Math.min(1,dt*10);px+=(tx-px)*Math.min(1,dt*11);camX=px*.75;
 if(state==='play'||state==='menu')spawn();
 const pz=camZ+PD;
 for(const c of cars){
  if(c.dead){c.fx+=c.vx*dt;c.fy+=c.vy*dt;c.vy-=12*dt;c.rot+=c.vr*dt;c.z+=(TV+spd*.7)*dt;continue}
  c.z+=TV*dt;
  if(state!=='play')continue;
  const dz=c.z-pz,dx=Math.abs(c.x-px);
  if(Math.abs(dz)<.9&&dx<CW*.92){
   P(c.x,c.z-camZ);
   if(nitroT>0){c.dead=true;c.vx=(c.x>=px?1:-1)*rnd(2,4);c.vy=rnd(5,8);c.vr=rnd(-8,8);score+=150;shake=10;sfx.smash();burst(PX,PY-PS*.3,26,['#fff36b','#ff3ec8','#8ff9ff'],PS*3);pop(L.smash+' +150',PX,PY-PS*.8,'#fff36b')}
   else{state='dying';dieT=1.3;shake=24;c.dead=true;c.vx=(c.x>=px?1:-1)*1.5;c.vy=3;c.vr=rnd(-3,3);sfx.crash();burst(PX,PY-PS*.3,60,['#ff3b62','#fff36b','#ff8a3c','#ffffff'],PS*4);if(engG)engG.gain.setTargetAtTime(0,A.currentTime,.2)}
  }else if(!c.passed&&dz<-.9){c.passed=true;if(!c.nm&&dx<.9&&time-laneT<=RS.nm/1000&&Math.abs(c.l-lane)===1){c.nm=true;nearMiss()}}
 }
 cars=cars.filter(c=>c.z>camZ-3&&c.fy>-4);
 for(const it of items){
  if(it.got||state!=='play')continue;
  if(Math.abs(it.z-pz)<.7&&Math.abs(it.x-px)<.38){it.got=true;P(it.x,it.z-camZ);
   if(it.t===0){score+=25;sfx.coin();burst(PX,PY-PS*.35,10,['#fff36b','#ffd23f'],PS*1.5)}
   else{nitro=Math.min(1,nitro+.5*(RCARS[RS.sel]||RCARS[0]).nit);sfx.can();burst(PX,PY-PS*.35,16,['#8ff9ff','#3a8bff'],PS*1.8);pop('+'+L.nitro,PX,PY-PS*.8,'#8ff9ff')}}
 }
 items=items.filter(i=>!i.got&&i.z>camZ);
 if(state==='play')score+=spd*dt*.5;
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=600*dt;p.life-=dt}
 parts=parts.filter(p=>p.life>0);
 for(const p of pops){p.y-=50*dt;p.life-=dt*.8}
 pops=pops.filter(p=>p.life>0);
 shake*=Math.pow(.02,dt);
 if(A&&engG&&state!=='dying'){engO.frequency.setTargetAtTime(40+spd*2.4,A.currentTime,.1);engF.frequency.setTargetAtTime(300+spd*14,A.currentTime,.1);engG.gain.setTargetAtTime(state==='play'?.07:.025,A.currentTime,.2)}
}

/* ---------- render ---------- */
function P(x,d){PS=F/d;PX=W/2+(x-camX+curv*K*d*d)*PS;PY=HOR+CAMH*PS}
function quad(x1,y1,w1,x2,y2,w2,c){g.fillStyle=c;g.beginPath();g.moveTo(x1-w1,y1);g.lineTo(x2-w2,y2);g.lineTo(x2+w2,y2);g.lineTo(x1+w1,y1);g.closePath();g.fill()}
function road(){
 const k0=Math.floor((camZ+DRAW)/SEG),k1=Math.floor((camZ+.5)/SEG);
 for(let k=k0;k>=k1;k--){
  const dF=Math.min(DRAW,(k+1)*SEG-camZ),dN=Math.max(.5,k*SEG-camZ);if(dF<=dN)continue;
  P(0,dF);const x2=PX,y2=PY,s2=PS;P(0,dN);const x1=PX,y1=PY,s1=PS;const a=k&1;
  g.fillStyle=a?'#1a0f2e':'#1f1236';g.fillRect(-20,y2,W+40,y1-y2+1);
  quad(x1,y1,1.5*s1,x2,y2,1.5*s2,a?'#2d2244':'#342850');
  quad(x1,y1,1.09*s1,x2,y2,1.09*s2,a?'#ff2fb4':'#2a1446');
  quad(x1,y1,s1,x2,y2,s2,a?'#221a33':'#261d3a');
  const band=(xc,hw,c)=>quad(x1+xc*s1,y1,hw*s1,x2+xc*s2,y2,hw*s2,c);
  band(-.95,.02,'#ff3ec8');band(.95,.02,'#3cf0ff');
  if(k%3===0){band(-.33,.017,'#f3e8ff');band(.33,.017,'#f3e8ff')}
 }
}
function spr(img,x,d,wu,yo){P(x,d);const w=wu*PS,h=w*img.height/img.width;if(PX+w<0||PX-w>W)return;g.drawImage(img,PX-w/2,PY-h-(yo||0)*PS,w,h)}
function drawItem(o){
 if(o.t===4){const it=o.it,d=it.z-camZ;P(it.x,d);const r=.15*PS,y=PY-.4*PS+Math.sin(time*5+it.z)*.05*PS;
  g.globalCompositeOperation='lighter';g.drawImage(it.t?glowC:glowY,PX-r*3,y-r*3,r*6,r*6);g.globalCompositeOperation='source-over';
  if(it.t===0){g.fillStyle='#ffd23f';g.strokeStyle='#fff6b0';g.lineWidth=Math.max(1,r*.18);g.beginPath();g.ellipse(PX,y,Math.max(1,r*Math.abs(Math.cos(time*4+it.z))),r,0,0,7);g.fill();g.stroke()}
  else{g.fillStyle='#2ef2ff';rr(g,PX-r*.7,y-r*1.2,r*1.4,r*2.4,r*.5);g.fill();if(r>6){g.fillStyle='#062040';g.font=`900 ${r*1.3|0}px Arial Black,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('N',PX,y+1)}}
  return}
 if(o.t===3){const c=o.c,d=c.z-camZ;if(d<.6)return;
  if(c.dead){P(c.x+c.fx,d);const w=CW*1.3*PS,h=w*c.spr.height/c.spr.width;g.save();g.translate(PX,PY-c.fy*PS-h/2);g.rotate(c.rot);g.drawImage(c.spr,-w/2,-h/2,w,h);g.restore()}
  else spr(c.spr,c.x,d,CW*1.3);return}
 if(o.t===5){P(px,PD);const w=CW*1.3*PS,h=w*playerS.height/playerS.width;const b=state==='play'?Math.sin(time*30)*.6:0;
  g.save();g.translate(PX,PY+b);g.rotate(state==='dying'?(1.3-dieT)*4:tilt*.35);
  if(nitroT>0&&state==='play'){g.globalCompositeOperation='lighter';for(const sx of[-.28,.28]){const fl=rnd(.6,1);g.drawImage(glowC,sx*w-w*.18,-h*.32,w*.36,w*.36*fl+w*.1)}g.globalCompositeOperation='source-over'}
  g.drawImage(playerS,-w/2,-h,w,h);g.restore();return}
 const d=o.d,al=Math.min(1,(DRAW-d)/25);g.globalAlpha=al;
 if(o.t===0)spr(palmS,o.x,d,1.7);
 else if(o.t===1){P(o.x,d);const dir=o.x>0?-1:1,top=PY-2.7*PS,lx=PX+dir*.4*PS;
  g.strokeStyle='#120a20';g.lineWidth=Math.max(1,.05*PS);g.beginPath();g.moveTo(PX,PY);g.lineTo(PX,top);g.lineTo(lx,top);g.stroke();
  g.globalCompositeOperation='lighter';g.drawImage(glowW,lx-.8*PS,top-.8*PS,1.6*PS,1.6*PS);g.globalAlpha=al*.35;g.drawImage(glowW,lx-1.2*PS,PY-.35*PS,2.4*PS,.7*PS);g.globalCompositeOperation='source-over'}
 else if(o.t===2){P(o.x,d);g.strokeStyle='#120a20';g.lineWidth=Math.max(1,.05*PS);g.beginPath();g.moveTo(PX-.45*PS,PY);g.lineTo(PX-.45*PS,PY-1.4*PS);g.moveTo(PX+.45*PS,PY);g.lineTo(PX+.45*PS,PY-1.4*PS);g.stroke();spr(signS[o.i],o.x,d,1.7,1.25)}
 g.globalAlpha=1;
}
function render(){
 g.save();if(shake>.3)g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 g.fillStyle=skyG;g.fillRect(-30,-30,W+60,HOR+30);
 for(const s of stars){g.globalAlpha=.4+.6*Math.abs(Math.sin(time*s[3]+s[2]));g.fillStyle='#fff';g.fillRect(s[0]*W,s[1]*HOR,1.5,1.5)}g.globalAlpha=1;
 const sunX=W/2-curv*W*.12;g.drawImage(sunS,sunX-sr,HOR-sr*1.4);
 const skH=Math.min(H*.2,260),tw=1600*skH/300,ox=((skyX%tw)+tw)%tw;for(let x=-ox;x<W;x+=tw)g.drawImage(skyS,x,HOR-skH,tw,skH);
 g.fillStyle='#1a0f2e';g.fillRect(-30,HOR,W+60,H-HOR+30);
 road();
 g.fillStyle=fogG;g.fillRect(-30,HOR,W+60,(H-HOR)*.22);
 g.fillStyle='rgba(255,120,190,.7)';g.fillRect(-30,HOR-1,W+60,2);
 const list=[];
 for(let k=Math.floor((camZ+DRAW)/4);k*4-camZ>.9;k--){const d=k*4-camZ,h=hash(k),h2=hash(k+99.1),side=(k&1)?1:-1;
  if(k%5===0){list.push({d,t:1,x:-1.2});list.push({d,t:1,x:1.2})}
  if(h<.75)list.push({d,t:0,x:side*(1.5+h2*.9)});
  if(h2>.86)list.push({d,t:2,x:-side*2.6,i:Math.abs(k)%signS.length});else if(h2<.3)list.push({d,t:0,x:-side*(1.9+h*.7)})}
 for(const c of cars)list.push({d:c.z-camZ,t:3,c});
 for(const it of items)list.push({d:it.z-camZ,t:4,it});
 if(state!=='over')list.push({d:PD,t:5});
 list.sort((a,b)=>b.d-a.d);for(const o of list)drawItem(o);
 if(nitroT>0&&state==='play'){g.globalCompositeOperation='lighter';g.strokeStyle='rgba(150,240,255,.5)';g.lineWidth=2;g.beginPath();
  for(let i=0;i<16;i++){const a=Math.random()*6.28,r1=rnd(.35,.6)*Math.max(W,H),r2=r1+rnd(60,160);g.moveTo(W/2+Math.cos(a)*r1,HOR+Math.sin(a)*r1);g.lineTo(W/2+Math.cos(a)*r2,HOR+Math.sin(a)*r2)}g.stroke();g.globalCompositeOperation='source-over'}
 for(const p of parts){g.globalAlpha=Math.max(0,Math.min(1,p.life));g.fillStyle=p.c;g.fillRect(p.x,p.y,p.s,p.s)}g.globalAlpha=1;
 g.textAlign='center';g.textBaseline='middle';
 for(const p of pops){g.globalAlpha=Math.max(0,p.life);g.font=`italic 900 ${Math.round(Math.min(34,W*.06))}px Arial Black,sans-serif`;g.fillStyle='#000';g.fillText(p.t,p.x+2,p.y+2);g.fillStyle=p.col;g.fillText(p.t,p.x,p.y)}g.globalAlpha=1;
 g.restore();
}
let hs=-1,hv=-1,hn=-1,hm=-1;
function hud(){
 if(state!=='play'&&state!=='dying')return;
 const s=Math.floor(score),v=Math.round(spd*6),n=nitroT>0?nitroT/3.2:nitro;
 if(s!==hs){hs=s;$('hScore').textContent=s}if(v!==hv){hv=v;$('hSpd').textContent=v}
 if(Math.abs(n-hn)>.005){hn=n;$('nFill').style.height=(n*100).toFixed(1)+'%'}$('bNitro').classList.toggle('ready',nitro>=1&&nitroT<=0&&nitroCD<=0);$('bNitro').classList.toggle('cd',nitroCD>0);$('tNitro').textContent=nitroCD>0?L.nitroCd+' '+nitroCD.toFixed(1):L.nitro;
 if(money!==hm){hm=money;$('hMoney').textContent=L.cur+money}
}
function frame(t){
 if(sysPaused||state==='free')return;raf=requestAnimationFrame(frame);
 const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
 if(!userPaused)update(dt);
 render();hud();music();
 if(!ff){ff=true;boot2()}
}

/* ---------- pause ---------- */
function setUserPause(on){if(state!=='play'&&on)return;userPaused=on;show('pause',on);if(on){renderRace();renderAud()}if(A){on?A.suspend().catch(()=>{}):A.resume().catch(()=>{})}if(on)$('bCont').focus()}
function sysPause(){if(sysPaused)return;sysPaused=true;musEl.pause();cancelAnimationFrame(raf);if(state==='free'&&FM)FM.pause();if(A)A.suspend().catch(()=>{});save()}
function sysResume(){if(!sysPaused)return;sysPaused=false;if(A&&!userPaused)A.resume().catch(()=>{});if(state==='play')setUserPause(true);last=performance.now();if(state==='free'){if(FM){FM.resume();freeMenu(true)}return}raf=requestAnimationFrame(frame)}

/* ---------- input ---------- */
addEventListener('keydown',e=>{
 const k=e.key;
 if(state==='free')return;
 if(!$('gfx').classList.contains('hide')){if(k==='Escape')closeGfx();return}
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(k)&&!(state==='play'&&userPaused))e.preventDefault();
 initAudio();
 if(state==='play'){
  if(k==='p'||k==='P'||k==='Escape'){e.preventDefault();setUserPause(!userPaused);return}
  if(userPaused)return;
  if(userPaused)return;
  if(e.repeat)return;
  if(k==='ArrowLeft'||k==='a'||k==='A')steer(-1);
  else if(k==='ArrowRight'||k==='d'||k==='D')steer(1);
  else if(k==='ArrowUp'||k==='w'||k==='W'||k===' '||k==='Shift')useNitro();
 }else if((state==='menu'&&ready)||state==='over'){if((k==='Enter'||k===' ')&&!e.repeat&&document.activeElement.tagName!=='BUTTON')start()}
});
cv.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();if(state==='play'&&!userPaused)steer(e.clientX<W/2?-1:1)});
cv.addEventListener('contextmenu',e=>e.preventDefault());
// bloqueia o menu do botao direito e gestos do navegador em qualquer parte do jogo
addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()},true);
addEventListener('mousedown',e=>{if(e.button===2||e.button===1)e.preventDefault()},true);
addEventListener('auxclick',e=>e.preventDefault(),true);
document.addEventListener('selectstart',e=>{if(state==='free'||state==='play')e.preventDefault()});
$('bPlay').onclick=start;$('bAgain').onclick=start;
$('bCont').onclick=()=>setUserPause(false);
$('bPause').onclick=()=>setUserPause(true);
$('bNitro').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();initAudio();useNitro()});
const togM=()=>{initAudio();musicOn=!musicOn;setMusic()};$('bMusic').onclick=togM;$('bMusic2').onclick=togM;

/* ---------- modo livre ---------- */
const GOPT=['bloom','shadows','aa','gi','ao','cones','rain','stats'];
// CPU: o launcher le o modelo/nucleos/threads (Linux: jogar.sh -> #cpu=..; Windows: .bat/ferramentas -> exdata/cpu.json; APK: RNNative.cpu()).
// Sem launcher: estima pelas threads do navegador (navigator.hardwareConcurrency). Teto: 256 threads.
function CPU(){let o=null;try{o=JSON.parse(localStorage.getItem('rotaNeon.cpu')||'null')}catch(e){}const hw=navigator.hardwareConcurrency||4;
 if(!o||!o.t){o={m:'',t:hw,c:hw>=4?Math.ceil(hw/2):hw,src:'est'}}o.t=Math.max(1,Math.min(256,o.t|0||hw));o.c=Math.max(1,Math.min(o.t,o.c|0||o.t));return o}
function cpuSet(m,c,t,src){try{m=String(m||'').replace(/\s+/g,' ').trim();if(!(+t>0))return;localStorage.setItem('rotaNeon.cpu',JSON.stringify({m,c:+c||0,t:+t,src}))}catch(e){}}
function cpuTxt(){const o=CPU();return(o.m||'CPU')+' · '+o.c+' núcleo(s) / '+o.t+' thread(s)'+(o.src==='est'?' (estimado)':'')}
const wkC=()=>Math.max(1,Math.min(CPU().c,+gfx.wkc||CPU().c)),wkT=()=>Math.max(1,Math.min(CPU().t,+gfx.wkt||CPU().t)),wkE=()=>{const o=CPU(),tpc=Math.max(1,Math.round(o.t/o.c));return Math.max(1,Math.min(wkT(),wkC()*tpc))};
// leitura do launcher
try{const h=new URLSearchParams((location.hash||'').replace(/^#/,''));if(h.get('cpu')||h.get('t'))cpuSet(h.get('cpu'),h.get('c'),h.get('t'),'linux')}catch(e){}
try{if(window.RNNative&&RNNative.cpu){const o=JSON.parse(RNNative.cpu());cpuSet(o.m,o.c,o.t,'apk')}}catch(e){}
// IP da rede local (pro multiplayer LAN por IP): Linux jogar.sh #ip=, Windows ferramentas exdata/cpu.json, APK RNNative.ip()
try{const h=new URLSearchParams((location.hash||'').replace(/^#/,''));if(h.get('ip'))localStorage.setItem('rotaNeon.lanip',h.get('ip'))}catch(e){}
try{if(window.RNNative&&RNNative.ip){const ip=RNNative.ip();if(ip)localStorage.setItem('rotaNeon.lanip',ip)}}catch(e){}
// APK: avisa quando tem APK novo (apk.json no Pages) -> abre o download no navegador
try{if(window.RNNative&&RNNative.vc&&navigator.onLine)setTimeout(()=>{(async()=>{for(const b of['https://sobt-games.github.io/neon-route/','https://craudeeee.github.io/neon-route/']){try{const r=await fetch(b+'apk.json?t='+Date.now(),{cache:'no-store'});if(r.ok)return r.json()}catch(e){}}return null})().then(a=>{const mine=RNNative.vc();if(!a||!(a.vc>mine))return;const en=localStorage.getItem('rotaNeon.lang')==='en';const d=document.createElement('div');d.id='apkUpd';d.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99999;background:#12072a;border:2px solid #2de2ff;border-radius:12px;padding:10px 14px;color:#fff;font:600 15px system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 0 18px #2de2ff80';d.innerHTML='<span>📲 '+(en?'New app version':'Versão nova do app')+' ('+(a.vn||a.vc)+')</span><button id="apkGo" style="background:#2de2ff;color:#04121a;border:0;border-radius:8px;padding:7px 12px;font-weight:800">'+(en?'Download':'Baixar')+'</button><button id="apkNo" style="background:transparent;color:#aaa;border:0;font-size:18px">✕</button>';document.body.appendChild(d);d.querySelector('#apkGo').onclick=()=>{RNNative.open(a.url);d.remove()};d.querySelector('#apkNo').onclick=()=>d.remove()}).catch(()=>{})},6000)}catch(e){}
async function cpuFromFolder(root){try{const ex=await root.getDirectoryHandle('exdata');const t=(await(await(await ex.getFileHandle('cpu.json')).getFile()).text()).replace(/^\uFEFF/,'');const o=JSON.parse(t);if(o&&o.t)cpuSet(o.m,o.c,o.t,'windows');if(o&&o.ip)localStorage.setItem('rotaNeon.lanip',o.ip)}catch(e){}}
// 🥔 modo batata: tudo abaixo do minimo (360p, raio minimo, quase sem transito/gente, sem efeito nenhum)
const BATP={bat:1,bloom:0,shadows:0,fsh:0,aa:0,gi:0,ao:0,cones:0,rain:0,sky:0,sim:50,td:10,pd:10,rd:200,pres:720,wk:0,nd:0,ndm:0,cm:0,fps:30};function batata(){Object.assign(gfx,BATP);if(FM){try{FM.applyGfx(gfx);FM.setSim&&FM.setSim(gfx.sim);FM.setDens&&FM.setDens(gfx.td,gfx.pd);FM.setCull&&FM.setCull(gfx.cm)}catch(e){}}save();renderGfx()}
function renderGfx(){
 $('gList').innerHTML=`<label class="wide" style="flex-wrap:wrap"><span>🥔 ${L===TX.en?'Potato mode':'Modo batata'}${gfx.bat?' <b style="color:#7dff5c">'+(L===TX.en?'ON':'LIGADO')+'</b>':''}<br><small style="opacity:.7">${L===TX.en?'Everything at minimum: 720p (scalable), almost no traffic/people, no effects. For very weak PCs. You can still change the resolution. Only until you close the game.':'Tudo no mínimo: 720p (escalonável), quase sem trânsito/gente, sem efeito. Pra PC bem fraco. Dá pra mudar a resolução. Vale só até fechar o jogo.'}</small></span><button class="btn" id="g_bat" style="padding:6px 14px">${gfx.bat?'Reaplicar':'Ligar'}</button></label>`+GOPT.filter(k=>!(FULL&&k==='shadows')).map(k=>`<label><span>${L[k]}</span><input type="checkbox" id="g_${k}" ${gfx[k]?'checked':''}></label>`).join('')+
  `<label><span>${L.res}</span><select id="g_res">${L.resO.map((o,i)=>`<option value="${i}" ${gfx.res==i?'selected':''}>${o}</option>`).join('')}</select></label>`+
  `<label class="wide" style="flex-wrap:wrap"><span>${L.sim}: <b id="g_simv">${gfx.sim||150}</b> m<br><small style="opacity:.7">${L.simNote}</small></span><input type="range" min="50" max="500" step="10" id="g_sim" value="${gfx.sim||150}" style="width:100%"></label>`+
  `<label class="wide" style="flex-wrap:wrap"><span>${L.td}: <b id="g_tdv">${gfx.td??50}</b>%</span><input type="range" min="10" max="200" step="10" id="g_td" value="${gfx.td??50}" style="width:100%"></label>`+
  `<label class="wide" style="flex-wrap:wrap"><span>${L.pd}: <b id="g_pdv">${gfx.pd??100}</b>%</span><input type="range" min="10" max="200" step="10" id="g_pd" value="${gfx.pd??100}" style="width:100%"></label>`+
  (FULL?`<label class="wide"><span>${L.shadows}</span><select id="g_fsh">${L.fshO.map((o,i)=>`<option value="${i}" ${(!gfx.shadows?0:(+gfx.fsh||0)+1)===i?'selected':''}>${o}</option>`).join('')}</select></label>`:'')+
  (FULL?`<label class="wide" style="flex-wrap:wrap"><span>Renderizador<br><small style="opacity:.7">${navigator.gpu?'WebGPU é experimental: sem bloom, AO, nuvens 3D e sombras suaves. Recarrega o jogo.':'Seu navegador não tem WebGPU (no Brave: brave://flags → WebGPU). Fica no WebGL.'}</small></span><select id="g_gpu"><option value="0">WebGL 2.0 (padrão)</option><option value="1" ${localStorage.getItem('rotaNeon.gpu')==='1'&&!window.__rnGL1?'selected':''} ${navigator.gpu?'':'disabled'}>WebGPU (experimental)</option><option value="2" ${window.__rnGL1?'selected':''}>WebGL 1.0 basicão (só 3D, PC fraco)</option></select></label>`:'')+
  (FULL?`<label class="wide"><span>${L.sky}</span><select id="g_sky">${L.skyO.map((o,i)=>`<option value="${i}" ${(gfx.sky===0?0:1)===i?'selected':''}>${o}</option>`).join('')}</select></label>`:'')+
  (FULL?`<label class="wide" style="flex-wrap:wrap"><span>${L.rd}: <b id="g_rdv">${gfx.rd||660}</b> m</span><input type="range" min="200" max="1200" step="20" id="g_rd" value="${gfx.rd||660}" style="width:100%"></label>`:'')+
  `<label class="wide" style="flex-wrap:wrap"><span>${L.pres}: <b id="g_presv">${gfx.pres||600}</b>p</span><input type="range" min="360" max="1440" step="60" id="g_pres" value="${gfx.pres||600}" style="width:100%"></label>`+
  (FULL?`<label class="wide" style="flex-wrap:wrap"><span>💡 ${L===TX.en?'Optimized lighting':'Iluminação otimizada'}<br><small style="opacity:.7">${L===TX.en?'Street lamps become a light pyramid with a soft glow on the ground (no real lights, very light). Overrides lighting mods while on.':'Os postes viram uma pirâmide de luz com brilho suave no chão (sem luz de verdade, bem leve). Passa por cima de mods de iluminação enquanto tá ligada.'}</small></span><select id="g_optl"><option value="0">${L===TX.en?'Off (default)':'Desligada (padrão)'}</option><option value="1" ${gfx.optl?'selected':''}>${L===TX.en?'On':'Ligada'}</option></select></label>`:'')+
  (FULL?`<label class="wide" style="flex-wrap:wrap"><span>🧱 BatchedMesh (cidade)<br><small style="opacity:.7">Junta os pedaços da cidade do mesmo material: bem menos chamadas de desenho.</small></span><select id="g_bm"><option value="1">Ligado (padrão)</option><option value="0" ${gfx.bm===0?'selected':''}>Desligado</option></select></label>`:'')+
  (FULL?`<label class="wide" style="flex-wrap:wrap"><span>🧵 Multi-thread (Workers)<br><small style="opacity:.7">Experimental: usa várias threads da CPU pra chuva e pessoas/carros de longe.</small></span><select id="g_wk"><option value="0">Desligado</option><option value="1" ${gfx.wk?'selected':''}>Ligado</option></select></label><label class="wide" id="l_wkn" style="flex-wrap:wrap;${gfx.wk?'':'display:none'}"><span>🖥️ CPU: <b id="v_cpu">${cpuTxt()}</b><br><small style="opacity:.7">Lido pelo launcher (Linux/Windows/APK). Sem launcher: estimado pelas threads do navegador.</small></span>
<span style="width:100%">🧠 Núcleos: <b id="v_wkc">${wkC()}</b> <small style="opacity:.7">1 a ${CPU().c}</small></span><input type="range" min="1" max="${CPU().c}" step="1" id="g_wkc" value="${wkC()}" style="width:100%">
<span style="width:100%">🧵 Threads: <b id="v_wkt">${wkT()}</b> <small style="opacity:.7">1 a ${CPU().t} · usando <b id="v_wke">${wkE()}</b> worker(s)</small></span><input type="range" min="1" max="${CPU().t}" step="1" id="g_wkt" value="${wkT()}" style="width:100%"></label>`:'')+
  (FULL?`<label class="wide" style="flex-wrap:wrap"><span>Detalhe de pessoas e carros: <b id="g_ndv">${gfx.nd??30}</b> m<br><small style="opacity:.7">0 = sempre simples · 500 = bonito até onde a vista alcança. Mais longe = mais pesado.</small></span><input type="range" min="0" max="500" step="2" id="g_nd" value="${gfx.nd??30}" style="width:100%"><select id="g_ndm" style="margin-top:6px"><option value="0" ${gfx.ndm===0?'selected':''}>Longe: boneco simples (mais leve)</option><option value="1" ${(gfx.ndm??1)===1?'selected':''}>Longe: Suave (bonito sem mãos/pés, sem popping) · padrão</option><option value="2" ${gfx.ndm===2?'selected':''}>Longe: Suave leve (sem sombra, pescoço e calotas: alivia a CPU)</option></select></label>`:'')+
  `<label class="wide" style="flex-wrap:wrap"><span>${L.cm}: <b id="g_cmv">${gfx.cm??5}</b> m</span><input type="range" min="0" max="10" step="1" id="g_cm" value="${gfx.cm??5}" style="width:100%"></label>`+
  `<label><span>${L.fpsL}</span><select id="g_fps">${[30,60,120,0].map((v,i)=>`<option value="${v}" ${(+gfx.fps||0)===v?'selected':''}>${L.fpsO[i]}</option>`).join('')}</select></label>`;
 GOPT.forEach(k=>$('g_'+k)&&($('g_'+k).onchange=e=>{gfx[k]=e.target.checked?1:0;if(FM)FM.applyGfx(gfx);save()}));
 $('g_bat').onclick=batata;$('g_res').onchange=e=>{gfx.res=+e.target.value;if(FM)FM.applyGfx(gfx);save()};
 $('g_sim').oninput=e=>{gfx.sim=+e.target.value;$('g_simv').textContent=gfx.sim;if(FM)FM.setSim(gfx.sim)};$('g_sim').onchange=()=>save();
 if($('g_optl'))$('g_optl').onchange=e=>{gfx.optl=+e.target.value;if(FM)FM.applyGfx(gfx);save()};
 if($('g_bm'))$('g_bm').onchange=e=>{gfx.bm=+e.target.value;if(FM)FM.applyGfx(gfx);save()};
 if($('g_wk'))$('g_wk').onchange=e=>{gfx.wk=+e.target.value;if($('l_wkn'))$('l_wkn').style.display=gfx.wk?'':'none';if(FM)FM.applyGfx(gfx);save()};if($('g_wkc')){const up=(sv)=>{gfx.wkc=+$('g_wkc').value;gfx.wkt=+$('g_wkt').value;gfx.wkn=wkE();$('v_wkc').textContent=gfx.wkc;$('v_wkt').textContent=gfx.wkt;$('v_wke').textContent=gfx.wkn;if(sv){if(FM)FM.applyGfx(gfx);save()}};for(const id of['g_wkc','g_wkt']){$(id).oninput=()=>up(0);$(id).onchange=()=>up(1)}}
 if($('g_ndm'))$('g_ndm').onchange=e=>{gfx.ndm=+e.target.value;if(FM)FM.applyGfx(gfx);save()};
 if($('g_nd')){$('g_nd').oninput=e=>{gfx.nd=+e.target.value;$('g_ndv').textContent=gfx.nd;if(FM)FM.applyGfx(gfx)};$('g_nd').onchange=()=>save()}
 $('g_cm').oninput=e=>{gfx.cm=+e.target.value;$('g_cmv').textContent=gfx.cm;if(FM)FM.setCull(gfx.cm)};$('g_cm').onchange=()=>save();
 $('g_td').oninput=e=>{gfx.td=+e.target.value;$('g_tdv').textContent=gfx.td;if(FM)FM.setDens(gfx.td,gfx.pd??100)};$('g_td').onchange=()=>save();
 $('g_pd').oninput=e=>{gfx.pd=+e.target.value;$('g_pdv').textContent=gfx.pd;if(FM)FM.setDens(gfx.td??50,gfx.pd)};$('g_pd').onchange=()=>save();
 if($('g_fsh'))$('g_fsh').onchange=e=>{const v=+e.target.value;gfx.shadows=v>0?1:0;gfx.fsh=Math.max(0,v-1);if(FM)FM.applyGfx(gfx);save()};
 if($('g_gpu'))$('g_gpu').onchange=e=>{try{const v=e.target.value;localStorage.setItem('rotaNeon.gl1',v==='2'?'1':'0');localStorage.setItem('rotaNeon.gpu',v==='1'?'1':'0')}catch(_){}save();setTimeout(()=>{try{hotRestart()}catch(_){window.__rnNoAsk=1;location.reload()}},150)};
 if($('g_sky'))$('g_sky').onchange=e=>{gfx.sky=+e.target.value;if(FM)FM.applyGfx(gfx);save()};
 if($('g_rd')){$('g_rd').oninput=e=>{gfx.rd=+e.target.value;$('g_rdv').textContent=gfx.rd;if(FM&&FM.setRD)FM.setRD(gfx.rd)};$('g_rd').onchange=()=>save()}
 $('g_pres').oninput=e=>{gfx.pres=+e.target.value;$('g_presv').textContent=gfx.pres;if(FM)FM.setPhoneRes(gfx.pres)};$('g_pres').onchange=()=>save();
 $('g_fps').onchange=e=>{gfx.fps=+e.target.value;if(FM)FM.setFps(gfx.fps);save()};
}
let gfxFrom='menu';
function openGfx(from){gfxFrom=from;renderGfx();show('gfx',1);$('gfx').scrollTop=0;$('gBack').focus({preventScroll:true})}
function closeGfx(){show('gfx',0);if(gfxFrom==='free')$('fCont').focus()}
$('bGfx').onclick=()=>{initAudio();openGfx('menu')};$('fGfx').onclick=()=>openGfx('free');$('gBack').onclick=closeGfx;
if(typeof FULL!=='undefined')setTimeout(()=>{const b=$('fReset');if(b)b.onclick=()=>{if(FM&&FM.resetArea)FM.resetArea();freeMenu(false)}},0);
function freeMenu(on){show('fMenu',on);if(on)renderAud();if(FM)FM.setMenu(on);if(on)$('fCont').focus()}
function startFree(){
 try{window.__rnHouseStart=!M2OFF()&&localStorage.getItem('rnHouseMods')==='1'}catch(e){}
 // basicao WebGL 1.0: liga o modo batata sozinho (so na 1a vez; depois tu escolhe)
 try{if(window.__rnGL1&&!localStorage.getItem('rotaNeon.batAuto')){localStorage.setItem('rotaNeon.batAuto','1');Object.assign(gfx,BATP);save()}}catch(e){}
 initAudio();state='free';cancelAnimationFrame(raf);show('menu',0);show('over',0);show('pause',0);show('hud',0);show('bNitro',0);cv.style.display='none';
 show('free',1);show('fLoad',1);
 setTimeout(()=>{try{if(!FM&&window.FreeLibGPU&&navigator.gpu&&localStorage.getItem('rotaNeon.gpu')==='1'&&!window.__gpuFail){window.__gpuFail=()=>{if(window.__gpuF)return;window.__gpuF=1;try{localStorage.setItem('rotaNeon.gpu','0');sessionStorage.setItem('rnGpuFail','1')}catch(_){}(window.__rnNoAsk=1,location.reload())};addEventListener('unhandledrejection',e=>{const m=String(e.reason&&e.reason.message||e.reason||'');if(/popErrorScope|GPU|device|WGSL|pipeline|shader/i.test(m))window.__gpuFail()})}
 if(!FM)FM=((window.FreeLibGPU&&navigator.gpu&&(localStorage.getItem('rotaNeon.gpu')==='1'||localStorage.getItem('rotaNeon.gpuGL')==='1'))?FreeLibGPU:FreeLib).createFree({L:()=>L,sfx:n=>sfx[n]&&sfx[n](),engine:engineFree2,siren:siren2,tire:tireFree,hit:hitFree,traffic:trafFree,heli:heliFree,music,initAudio,openMenu:()=>freeMenu(true),phoneVol:v=>{phoneV=Math.max(0,Math.min(1,+v));if(phoneG)phoneG.gain.value=phoneV},musicApi:MUSAPI,bgm:phoneBgm,full:FULL,loadFree:()=>FS,saveFree:o=>{FS={...o,v:1};save()}});window.__rnFM=FM;FM.start(gfx);if(window.__rnGL1)setTimeout(()=>{try{FM.toast('🧱 Modo basicão: WebGL 1.0 (só 3D)')}catch(e){}},1500)}catch(e){console.error(e);if(window.__gpuFail&&localStorage.getItem('rotaNeon.gpu')==='1'){window.__gpuFail();return}show('fLoad',0);quitFree();freeErr(e);return}
  show('fLoad',0);freeMenu(false);if(engG)engG.gain.setTargetAtTime(0,A.currentTime,.1);if(HOT&&HOT.st&&FM&&FM.hotApply){FM.hotApply(HOT.st);HOT.st=null;setTimeout(HOT.off,600);HOT.arm()}},60);
}
function freeErr(e){if(window.__gpuFail&&localStorage.getItem('rotaNeon.gpu')==='1'){window.__gpuFail();return}let d=$('fErr');if(!d){d=document.createElement('div');d.id='fErr';d.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:50;width:min(620px,92vw);background:#1a0630;border:3px solid #ff4d6d;border-radius:16px;padding:16px;color:#fff;font:600 14px sans-serif;text-align:left;box-shadow:0 0 30px #ff4d6d';document.body.appendChild(d)}
 const m=String(e&&e.message||e),gl=/webgl|context/i.test(m);
 d.innerHTML=`<b style="font-size:18px;color:#ff7a9a">${L===TX.pt?'O modo livre não abriu':'Free mode did not start'}</b><p>${gl?(L===TX.pt?'O navegador não liberou a placa de vídeo (WebGL). Feche o navegador inteiro e abra de novo. Se continuar, tire o overclock da placa e veja se a aceleração de hardware está ligada nas configurações do navegador.':'The browser did not give access to the graphics card (WebGL). Fully close and reopen the browser. If it persists, remove the GPU overclock and make sure hardware acceleration is on.'):(L===TX.pt?'Me manda o texto abaixo:':'Send me the text below:')}</p><pre style="white-space:pre-wrap;font-size:12px;background:#0b0118;padding:8px;border-radius:8px;max-height:30vh;overflow:auto">${(m+'\n'+String(e&&e.stack||'')).slice(0,900).replace(/[<>&]/g,'')}</pre><button class="mini" onclick="this.parentNode.remove()">OK</button>`}
window.__freeErr=freeErr;
try{if(sessionStorage.getItem('rnGpuFail')){sessionStorage.removeItem('rnGpuFail');const t=document.createElement('div');t.textContent='WebGPU falhou neste PC, voltei pro WebGL 2.0 ✅';t.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483600;background:#1a0630;border:2px solid #b56cff;border-radius:12px;padding:10px 16px;color:#fff;font:600 15px system-ui';document.body.appendChild(t);setTimeout(()=>t.remove(),6000)}}catch(_){}
function quitFree(){if(FM)FM.stop();freeMenu(false);show('free',0);siren(0);state='menu';cv.style.display='block';resize();reset();show('menu',1);$('bFree').focus();last=performance.now();raf=requestAnimationFrame(frame)}
/* ---------- Corrida 3D / 4D (so no Full): o jogo de corrida com faixas em 3D de verdade ---------- */
let R3=null;
function startR3(mode){const Lib=window.FreeLib;if(!Lib||!Lib.makeRace3D)return;initAudio();state='r3';cancelAnimationFrame(raf);show('menu',0);show('over',0);show('pause',0);show('hud',0);show('bNitro',0);cv.style.display='none';
 const d=document.createElement('div');d.id='r3';d.style.cssText='position:fixed;inset:0;z-index:50;background:#1a0630;touch-action:none';
 d.innerHTML='<canvas style="width:100%;height:100%;display:block"></canvas><div class="r3h" style="position:absolute;top:10px;left:0;right:0;text-align:center;color:#fff;font:900 30px system-ui;text-shadow:0 2px 8px #000;pointer-events:none"></div><div class="r3m" style="position:absolute;top:38%;left:0;right:0;text-align:center;color:#ffd23f;font:900 34px system-ui;text-shadow:0 2px 10px #000;pointer-events:none"></div><div class="r3o" style="display:none;position:absolute;inset:0;background:rgba(10,2,26,.72);color:#fff;font:800 20px system-ui;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center"></div><button class="r3x" style="position:absolute;top:10px;right:12px;font:900 18px system-ui;border:0;border-radius:50%;width:40px;height:40px;background:rgba(255,255,255,.18);color:#fff;cursor:pointer">✕</button>';
 document.body.appendChild(d);const car=RCARS[RS.sel]||RCARS[0],h=d.querySelector('.r3h'),m=d.querySelector('.r3m'),ov=d.querySelector('.r3o');
 R3=Lib.makeRace3D(d.querySelector('canvas'),{mode,ci:[0,1,2,5][car.r]||0,spdK:car.spd,nitK:car.nit,best:+(localStorage.getItem('rotaNeon.r3best')||0),sfx:n=>sfx[n]&&sfx[n](),
  hud:S=>{const t=S.sc+'  ·  🪙 '+S.coins+'  ·  R$ '+S.cash+'  ·  ⚡ '+(S.nitT>0?'🔥':Math.round(S.nit*100)+'%');if(h.textContent!==t)h.textContent=t;const mm=S.msgT>0?S.msg:'';if(m.textContent!==mm)m.textContent=mm},
  over:(sc,cash)=>{money+=cash;const b=+(localStorage.getItem('rotaNeon.r3best')||0);if(sc>b)try{localStorage.setItem('rotaNeon.r3best',sc)}catch(e){}save();
   ov.innerHTML='<div style="font-size:40px;font-weight:900">BATEU!</div><div>'+sc+' pontos · +R$ '+cash+'</div><div style="opacity:.7">Recorde: '+Math.max(b,sc)+'</div><div style="opacity:.8;font-size:15px">Enter/toque = de novo · Esc/✕ = menu</div>';ov.style.display='flex'}});
 const again=()=>{ov.style.display='none';R3.reset()};ov.onclick=again;d.querySelector('.r3x').onclick=quitR3;
 d.onpointerdown=e=>{if(e.target.closest('.r3x,.r3o'))return;const x=e.clientX/innerWidth;R3.key(x<.35?'L':x>.65?'R':'N')};R3.again=again;R3.ov=ov}
function quitR3(){if(!R3)return;R3.stop();R3=null;const d=$('r3');if(d)d.remove();state='menu';cv.style.display='block';resize();reset();show('menu',1);last=performance.now();raf=requestAnimationFrame(frame)}
addEventListener('keydown',e=>{if(!R3)return;const k=e.key.toLowerCase();e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
 if(k==='escape'){quitR3();return}if(R3.ov.style.display==='flex'){if(k==='enter'||k===' ')R3.again();return}
 if(k==='arrowleft'||k==='a')R3.key('L');else if(k==='arrowright'||k==='d')R3.key('R');else if(k==='arrowup'||k==='w'||k===' ')R3.key('N')},true);
if(FULL){$('r3row').style.display='';$('bR3').onclick=()=>startR3('3d');$('bR4').onclick=()=>startR3('4d')}
// menu limpo: so Modo Livre + Online. O resto aparece com o codigo 1234567890 no celular do jogo
function menuLock(){if(!FULL)return;let u=false;try{u=localStorage.getItem('rotaNeon.unlock')==='1'}catch(e){}for(const id of['bPlay','r3row','tHow','tBestM','bMusic'])$(id).style.display=u?'':'none';$('onRow').style.display='';$('gMp').style.display=''}
window.__rnUnlock=menuLock;menuLock();
function openMP(){window.__rnOpenMP=1;if(state==='free'&&FM&&FM.story){show('gfx',0);freeMenu(false);window.__rnOpenMP=0;FM.story('mp')}else{show('gfx',0);startFree()}}
$('bOn').onclick=openMP;$('gMp').onclick=openMP;
/* ---------- Backup do save na pasta "exdata" do PC (alem dos dados do site) ---------- */
const BK={h:null,ok:false,last:''};
function bkDB(){return new Promise((ok,no)=>{const r=indexedDB.open('rotaNeonBk',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function bkGet(k){const d=await bkDB();return new Promise(ok=>{const q=d.transaction('k').objectStore('k').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)})}
async function bkPut(k,v){const d=await bkDB();return new Promise(ok=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=ok;t.onerror=ok})}
function bkData(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('rotaNeon'))o[k]=localStorage.getItem(k)}return{v:1,t:new Date().toISOString(),ls:o}}
function bkApply(d){if(!d||!d.ls)return false;for(const k in d.ls)try{localStorage.setItem(k,d.ls[k])}catch(e){}return true}
async function bkWrite(force){if(!BK.h||!BK.ok||exWiped())return false;const d=bkData(),j=JSON.stringify(d.ls);if(!force&&j===BK.last)return true;
 try{try{const old=await(await(await BK.h.getFileHandle('save.json')).getFile()).text();const w0=await(await BK.h.getFileHandle('save-anterior.json',{create:true})).createWritable();await w0.write(old);await w0.close()}catch(e){}
  const w=await(await BK.h.getFileHandle('save.json',{create:true})).createWritable();await w.write(JSON.stringify(d));await w.close();BK.last=j;if(!BK.closing)gasTmp();return true}catch(e){BK.ok=false;return false}}
// exdata/gás: arquivo temporario (gzip) com a gasolina dos carros que tu pegou na rua. Limpa ao fechar e ao abrir o jogo.
async function gasTmp(){if(!BK.h||!BK.ok||!window.__rnGas||!window.CompressionStream)return;try{const dir=await BK.h.getDirectoryHandle('gas',{create:true});const blob=await new Response(new Blob([JSON.stringify(window.__rnGas())]).stream().pipeThrough(new CompressionStream('gzip'))).blob();const w=await(await dir.getFileHandle('gas.tmp',{create:true})).createWritable();await w.write(blob);await w.close()}catch(e){}}
async function gasClean(){if(!BK.h||!BK.ok)return;try{await BK.h.removeEntry('gas',{recursive:true})}catch(e){}try{await BK.h.removeEntry('gás',{recursive:true})}catch(e){}}
async function bkRead(){if(!BK.h||!BK.ok)return null;try{return JSON.parse(await(await(await BK.h.getFileHandle('save.json')).getFile()).text())}catch(e){return null}}
async function bkPerm(ask){if(!BK.h)return false;try{let p=await BK.h.queryPermission({mode:'readwrite'});if(p!=='granted'&&ask)p=await BK.h.requestPermission({mode:'readwrite'});BK.ok=p==='granted'}catch(e){BK.ok=false}return BK.ok}
// "Salvar só na exdata": o navegador vira so memoria da sessao. Ao sair (ja salvo no exdata) apaga o save do navegador; ao abrir, puxa do exdata.
// Apagou os .json do exdata = jogo do zero. Marca 'rnExWiped' fica fora do save (nao comeca com rotaNeon).
const exWiped=()=>{try{return localStorage.getItem('rnExWiped')==='1'}catch(e){return false}};
function exWipe(){const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('rotaNeon'))ks.push(k)}for(const k of ks)localStorage.removeItem(k);localStorage.setItem('rnExWiped','1')}
function exLeave(){try{if(BK.ex&&BK.h&&BK.ok&&!exWiped()&&JSON.stringify(bkData().ls)===BK.last)exWipe()}catch(e){}}
async function bkAfterPerm(){if(!BK.ok)return;rnFolders();await gasClean();
 if(exWiped()){const d=await bkRead();const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('rotaNeon'))ks.push(k)}for(const k of ks)localStorage.removeItem(k);localStorage.removeItem('rnExWiped');if(d&&d.ls)bkApply(d);(window.__rnNoAsk=1,location.reload());return}
 // save exportado (Exportar save .json) jogado na exdata: importa sozinho, guarda o save atual em save-antes-de-importar.json e marca o arquivo como (importado)
 try{const skip=/^(save|save-anterior|save-antes-de-importar|mods-pack|jogo-vivo)\.json$|\(importado\)\.json$/i;let best=null;
  for await(const[nm,h]of BK.h.entries()){if(h.kind!=='file'||!/\.json$/i.test(nm)||skip.test(nm))continue;try{const f=await h.getFile();if(f.size>8e6)continue;const j=JSON.parse(await f.text());if(j&&j.ls&&Object.keys(j.ls).length>=3&&(!best||f.lastModified>best.t))best={nm,j,t:f.lastModified,txt:JSON.stringify(j)}}catch(e){}}
  if(best){try{const cur=await(await(await BK.h.getFileHandle('save.json')).getFile()).text();const w0=await(await BK.h.getFileHandle('save-antes-de-importar.json',{create:true})).createWritable();await w0.write(cur);await w0.close()}catch(e){}
   const w1=await(await BK.h.getFileHandle(best.nm.replace(/\.json$/i,'')+' (importado).json',{create:true})).createWritable();await w1.write(best.txt);await w1.close();await BK.h.removeEntry(best.nm);
   const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('rotaNeon')&&!/^rotaNeon\.(lang|gl1|gpu|launcher)$/.test(k))ks.push(k)}for(const k of ks)localStorage.removeItem(k);
   try{loaded=false}catch(e){}bkApply(best.j);BK.last='';await bkWrite(true);try{sessionStorage.setItem('rnImported',best.nm)}catch(e){}(window.__rnNoAsk=1,location.reload());return}}catch(e){}
 const n=Object.keys(bkData().ls).length,d=await bkRead();
 if(d&&d.ls&&n<3&&Object.keys(d.ls).length>=3){bkApply(d);(window.__rnNoAsk=1,location.reload());return}bkWrite(true)}
async function bkPick(){if(window.RNDesk){try{RNDesk.open()}catch(e){}return bkMsg('🖥️ A pasta do launcher já tá ligada. Abri ela pra ti.')}if(!window.showDirectoryPicker)return bkMsg('Teu navegador não liberou pastas. No Brave: abre brave://flags/#file-system-access-api, ativa e reinicia. Ou usa Exportar/Importar.');
 try{const root=await showDirectoryPicker({id:'rotaneon',mode:'readwrite'});BK.h=await root.getDirectoryHandle('exdata',{create:true});await bkPut('dir',BK.h);await bkPut('root',root);BK.root=root;BK.ok=true;await bkWrite(true);await rnFolders();bkMsg('✅ Pastas prontas: exdata, mods, maps e launcher!')}catch(e){bkMsg('Cancelado.')}}
function bkMsg(t){const m=document.querySelector('#bkp .bkm');if(m)m.textContent=t}
function bkPanel(){let d=$('bkp');if(d){d.remove();return}d=document.createElement('div');d.id='bkp';d.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(8,2,24,.85);display:flex;align-items:center;justify-content:center';
 const B=(c,t)=>`<button class="mini ${c}" style="display:block;width:100%;margin:6px 0">${t}</button>`;
 d.innerHTML=`<div style="background:#1a0a3a;border:2px solid #3cf0ff;border-radius:18px;padding:18px;width:min(360px,90vw);color:#fff;font:600 14px system-ui;text-align:center"><b style="font-size:20px">💾 Backup & Mods</b><p style="opacity:.75">Escolhe uma pasta (ex.: Rota Neon). O jogo cria <b>exdata</b> (save), <b>mods</b>, <b>maps</b>, <b>GAMEPLAY</b> e <b>launcher</b> lá dentro.</p>${window.RNDesk?`<p style="background:#2a1060;border-radius:10px;padding:8px">🖥️ Launcher: pasta automática ✅<br><b style="word-break:break-all;font-size:12px">${RNDesk.dir}</b></p>`:''}${B('bk1','📁 Escolher pasta (cria exdata)')}${B('bk2','💾 Salvar agora')}${B('bk3','♻️ Restaurar do exdata')}${B('bk7','🗺️ Converter PNG em mapa')}${B('bk8','🎨 Recarregar mods')}${B('bk9','🧹 Salvar só na exdata: '+(BK.ex?'LIGADO':'DESLIGADO'))}${B('bk4','⬇️ Exportar save (.json)')}${B('bk5','⬆️ Importar save (.json)')}${B('bk6','Fechar')}<p class="bkm" style="color:#ffd23f;min-height:18px">${BK.h?(BK.ok?'Pasta conectada ✅':'Pasta salva, clica em Salvar agora pra liberar'):'Nenhuma pasta ainda'}</p></div>`;
 document.body.appendChild(d);const q=c=>d.querySelector('.'+c);q('bk6').onclick=()=>d.remove();q('bk7').onclick=mapConv;q('bk8').onclick=async()=>{await bkPerm(true);await rnFolders();try{window.__rnFM&&window.__rnFM.modCars&&window.__rnFM.modCars()}catch(e){}bkMsg('🎨 '+Object.keys(MODS.img).length+' mods · 🏎️ '+((window.__rnMods.cars||[]).map(c=>c.n+' '+c.kmh+' km/h').join(', ')||'0 carros')+'. Carros já na garagem; mapas: abre o modo livre de novo.')};q('bk1').onclick=bkPick;
 q('bk9').onclick=async()=>{const b=q('bk9');if(BK.ex){BK.ex=0;await bkPut('exOnly',0);b.textContent='🧹 Salvar só na exdata: DESLIGADO';bkMsg('O Brave volta a guardar o save também.');return}
  if(!BK.h)return bkMsg('Escolhe a pasta primeiro (📁).');if(!await bkPerm(true))return bkMsg('Libera a pasta primeiro.');
  if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='⚠️ Clica de novo: apaga o save do Brave';bkMsg('O save fica SÓ na exdata. Apagou os .json de lá = jogo do zero.');return}
  if(!await bkWrite(true))return bkMsg('❌ Não consegui salvar na exdata, nada foi apagado.');BK.ex=1;await bkPut('exOnly',1);exWipe();bkMsg('✅ Ligado! Save do Brave apagado. Recarregando do exdata…');setTimeout(()=>(window.__rnNoAsk=1,location.reload()),900)};
 q('bk2').onclick=async()=>{if(!BK.h)return bkPick();await bkPerm(true);bkMsg(await bkWrite(true)?'✅ Salvo no exdata':'Não deu pra salvar (permissão?)')};
 q('bk3').onclick=async()=>{if(!BK.h)return bkMsg('Escolhe a pasta primeiro');await bkPerm(true);const s2=await bkRead();if(s2&&bkApply(s2)){bkMsg('✅ Restaurado! Recarregando…');setTimeout(()=>(window.__rnNoAsk=1,location.reload()),600)}else bkMsg('Não achei save.json no exdata')};
 q('bk4').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(bkData())],{type:'application/json'}));a.download='rota-neon-save.json';a.click();bkMsg('⬇️ Baixado')};
 q('bk5').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{if(bkApply(JSON.parse(await i.files[0].text()))){bkMsg('✅ Importado! Recarregando…');setTimeout(()=>(window.__rnNoAsk=1,location.reload()),600)}}catch(e){bkMsg('Arquivo inválido')}};i.click()}}
/* ---------- Pastas do jogo: mods (PNG por id, so visual), maps (.json do conversor), launcher (carregador que se atualiza) ---------- */
const MODS={img:{}};window.__rnMods={img:MODS.img,av:u=>(u==='kaique_motos'&&window.__rnMods.kqAv)||MODS.img[u==='kaique_motos'?'00':u==='você'?'01':'02']||null,maps:{}};
const MOD_IDS=`IDS DOS MODS DO ROTA NEON (so muda o VISUAL, nada de gameplay)
Coloca um PNG aqui na pasta mods com o nome do id. Exemplo: 00.png, corpo 00.png

00        = cara do Kaique (foto dele no celular: InstaCraude, WhatCraude...)
corpo 00  = corpo do Kaique (a moto/carro dele nos rachas)
01        = a tua cara (no boneco e no teu perfil do celular)
corpo 01  = o teu corpo (camiseta e braços)
02        = cara das pessoas da rua (e dos perfis do celular)
corpo 02  = roupa das pessoas da rua
03        = cara dos policiais
corpo 03  = roupa dos policiais

Depois de colocar: menu inicial > 💾 Backup > 🎨 Recarregar mods, e entra no modo livre.
`;
const MAP_TXT=`MAPAS DO ROTA NEON
Faz o mapa no jogo: menu inicial > 💾 Backup > 🗺️ Converter PNG em mapa (PNG com no mínimo 600p).
O jogo salva o .json aqui. Nomes:
  map.json   = SUBSTITUI a cidade toda (trânsito e pessoas passam a usar as ruas do teu mapa)
  map 1.json = SUBSTITUI a ilha pelo teu mapa
  map 2.json = ADICIONA terra nova ao norte da ilha
  map 3.json = ADICIONA terra nova ao sul da ilha
  map 4.json = ADICIONA terra nova a leste da ilha (ponte no fim da avenida)
Cores do PNG:
  ROXO vibrante (#8000FF)  = rua COM carros
  preto                     = rua sem ninguém
  VERDE vibrante (#00FF00) = calçada COM pessoas
  cinza médio (#808080)     = calçada sem ninguém
  azul = água · verde normal (ex. #23CD69) = parque
  resto = prédio (mais claro = mais alto) · outros cinzas = torre de vidro · bem escuro = casa
  (mapa antigo sem roxo/verde vibrante: carros e pessoas usam as ruas pretas)
Marcadores: quadrado VERMELHO puro (#FF0000) = posto de gasolina ⛽ (cópia de um posto, abastece igual)
            quadrado ROSA puro (#FF00FF) = Pet Neon 🐾 (cópia do petshop)
            pode colar o emoji em cima do quadrado, o conversor acha pela cor.
Pra voltar ao normal é só tirar o .json daqui.
`;
const GP_TXT=`GAMEPLAY: CARROS CUSTOMIZADOS (3D a partir de fotos/desenhos)
Pode mandar até 6 vistas do MESMO carro, com o nome do carro + a vista:
  foguete lado.png    = lado com a FRENTE virada pra DIREITA  (obrigatório, só esse já funciona)
  foguete lado2.png   = o outro lado (frente pra esquerda)
  foguete frente.png  = de frente
  foguete tras.png    = de trás
  foguete cima.png    = de cima (frente pra cima da imagem)
  foguete baixo.png   = de baixo
A que faltar o jogo copia: sem lado2 ele espelha o lado, sem trás ele usa a frente (e vice-versa), sem cima ele usa as cores do lado.
O jogo recorta o carro pelo contorno de cada vista e monta ele em 3D (tipo escultura), pintando cada lado com a foto certa.
VELOCIDADE: escreve o número (km/h) em BRANCO bem grande do lado do carro na imagem "lado". O jogo lê e o carro anda até lá (mesmo câmbio dos outros).
TANQUE: um número MENOR em branco num canto da mesma imagem = quantos km ele anda com o tanque cheio (ex.: 250 grande e 40 pequeno no canto). Sem ele, o tanque é sorteado.
Só números (sem escrever km/h ou km), senão as letras atrapalham.
Dicas: fundo transparente ou de UMA cor só, carro inteiro na foto, número em fonte normal (tipo Arial negrito), sem outras coisas brancas grandes.
Um PNG sozinho sem vista no nome conta como "lado".
Os carros aparecem do lado da garagem da tua casa no modo livre (até 10).
Depois de colocar: menu inicial > 💾 Backup & Mods > 🎨 Recarregar mods.

PERSONAGEM: o arquivo personagem.txt desta pasta dá velocidade e poderes (🔥⚡🌈❄️💨🚀🧲👻) pro teu boneco. Abre ele que explica.
`;
// OCR simples dos numeros brancos: separa as manchas brancas, compara cada uma com os digitos 0-9 desenhados em varias fontes
const OCRT=(()=>{let T=null;return()=>{if(T)return T;T=[];const fonts=['bold 80px Arial','bold 80px sans-serif','80px Arial','bold 80px Impact','bold 80px monospace','bold 80px "Segoe UI"','bold 80px Verdana'];
 for(const fo of fonts)for(let d=0;d<10;d++){const c=document.createElement('canvas');c.width=c.height=120;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,120,120);g.fillStyle='#fff';g.font=fo;g.textBaseline='middle';g.fillText(String(d),20,60);
  const px=g.getImageData(0,0,120,120).data;let x0=120,y0=120,x1=0,y1=0;for(let y=0;y<120;y++)for(let x=0;x<120;x++)if(px[(y*120+x)*4]>128){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  T.push({d,ar:(x1-x0+1)/(y1-y0+1),b:ocrNorm((x,y)=>px[(y*120+x)*4]>128,x0,y0,x1,y1)})}return T}})();
function ocrNorm(on,x0,y0,x1,y1){const W=12,H=18,b=new Uint8Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=Math.floor(x0+(i+.5)*(x1-x0+1)/W),y=Math.floor(y0+(j+.5)*(y1-y0+1)/H);b[j*W+i]=on(x,y)?1:0}return b}
async function gpCar(f,ocr=true){const im=new Image();im.src=URL.createObjectURL(f);await im.decode();const k=Math.min(1,600/Math.max(im.naturalWidth,im.naturalHeight)),W=Math.max(1,Math.round(im.naturalWidth*k)),H=Math.max(1,Math.round(im.naturalHeight*k));
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(im,0,0,W,H);const id=g.getImageData(0,0,W,H),px=id.data,wm=new Uint8Array(W*H);
 for(let n=0;n<W*H;n++)if(px[n*4+3]>200&&px[n*4]>215&&px[n*4+1]>215&&px[n*4+2]>215)wm[n]=1;
 const lab=new Int32Array(W*H).fill(-1),comp=[];for(let n=0;n<W*H;n++){if(!wm[n]||lab[n]>=0)continue;const st=[n],ci=comp.length;lab[n]=ci;let x0=W,y0=H,x1=0,y1=0,a=0;
  while(st.length){const m=st.pop(),x=m%W,y=m/W|0;a++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(const q of[m-1,m+1,m-W,m+W]){if(q<0||q>=W*H)continue;if(Math.abs((q%W)-x)>1)continue;if(wm[q]&&lab[q]<0){lab[q]=ci;st.push(q)}}}
  comp.push({ci,x0,y0,x1,y1,a,h:y1-y0+1,w:x1-x0+1})}
 const cand=!ocr?[]:comp.filter(o=>o.h>=10&&o.a>=25&&o.w<o.h*1.3&&o.h<H*.9);const rows=[],used=new Set();
 // cada fileira de digitos parecidos = um numero. o MAIOR = velocidade (km/h), o segundo (menor, ex. no canto) = km com tanque cheio
 for(const a of [...cand].sort((p,q)=>q.h-p.h)){if(used.has(a))continue;const row=cand.filter(b=>!used.has(b)&&Math.abs(b.h-a.h)<a.h*.3&&Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)>a.h*.5).sort((p,q)=>p.x0-q.x0);
  const rr=[row[0]];for(let q=1;q<row.length;q++)if(row[q].x0-rr[rr.length-1].x1<a.h*1.2)rr.push(row[q]);for(const o of rr)used.add(o);if(rr.length)rows.push(rr.slice(0,6))}
 rows.sort((p,q)=>q[0].h-p[0].h);const T=OCRT();
 const readRow=R=>{let s='';for(const o of R){const b=ocrNorm((x,y)=>lab[y*W+x]===o.ci,o.x0,o.y0,o.x1,o.y1),ar=o.w/o.h;let bd=-1,bs=1e9;for(const t of T){let dif=0;for(let n=0;n<b.length;n++)if(b[n]!==t.b[n])dif++;dif+=Math.abs(ar-t.ar)*60;if(dif<bs){bs=dif;bd=t.d}}s+=bd}return s};
 const num=rows[0]?readRow(rows[0]):'',kmS=rows[1]?readRow(rows[1]):'',best=(rows[0]||[]).concat(rows[1]||[]);
 const kmh=Math.max(20,Math.min(5000,parseInt(num)||200)),km=kmS?Math.max(1,Math.min(5000,parseInt(kmS)||0)):0;
 // tira o numero da imagem do carro e pega a cor principal
 for(const o of best)for(let y=Math.max(0,o.y0-2);y<=Math.min(H-1,o.y1+2);y++)for(let x=Math.max(0,o.x0-2);x<=Math.min(W-1,o.x1+2);x++)px[(y*W+x)*4+3]=0;
 let r=0,gg=0,bb=0,cn=0;for(let n=0;n<W*H;n++){if(px[n*4+3]<200)continue;const R=px[n*4],G2=px[n*4+1],B=px[n*4+2];if(R+G2+B<60||R+G2+B>690)continue;r+=R;gg+=G2;bb+=B;cn++}
 g.putImageData(id,0,0);const col=cn?((r/cn)<<16)|((gg/cn)<<8)|(bb/cn|0):0xff3ec8;return{kmh,num,km,col,img:c.toDataURL('image/png')}}
async function rnTxt(dir,name,txt){try{const w=await(await dir.getFileHandle(name,{create:true})).createWritable();await w.write(txt);await w.close()}catch(e){}}
async function modsFromCache(){const cc=await bkGet('cars');if(cc)window.__rnMods.cars=cc;const c=await bkGet('mods');if(c&&c.img)Object.assign(MODS.img,c.img);const m=await bkGet('maps');if(m)Object.assign(window.__rnMods.maps,m)}
// GAMEPLAY lido sozinho: na recarga e a cada 6 s no modo livre (carro novo aparece na garagem na hora)
async function gpLoad(root,quick){
  // GAMEPLAY: PNG de carro com o numero da velocidade (km/h) escrito em branco do lado
  try{const gp=await root.getDirectoryHandle('GAMEPLAY',{create:true});if(!quick)await rnTxt(gp,'LEIA.txt',GP_TXT);const old=(await bkGet('cars'))||[],cars=[];
   // vistas pelo nome: "carro lado.png", "carro lado2.png", "carro frente.png", "carro tras.png", "carro cima.png", "carro baixo.png" (as que faltam o jogo espelha)
   const VW={lado:'lado','lado1':'lado',direita:'lado',lado2:'lado2','lado 2':'lado2','outro lado':'lado2',esquerda:'lado2',frente:'frente',tras:'tras','trás':'tras',traseira:'tras',cima:'cima',topo:'cima',baixo:'baixo',embaixo:'baixo',fundo:'baixo'};
   const grp=new Map();for await(const[n,h]of gp.entries()){if(h.kind!=='file'||!/\.(png|jpe?g|webp)$/i.test(n)||/^personagem/i.test(n))continue;const nm=n.replace(/\.(png|jpe?g|webp)$/i,'').trim(),m=nm.match(/^(.*?)[\s_-]+(lado ?2|outro lado|lado1?|direita|esquerda|frente|tr[aá]s|traseira|cima|topo|baixo|embaixo|fundo)$/i);
    const base=(m?m[1]:nm).trim()||nm,vw=m?VW[m[2].toLowerCase()]:'lado';let gr=grp.get(base.toLowerCase());if(!gr)grp.set(base.toLowerCase(),gr={n:base,f:{}});if(!gr.f[vw])gr.f[vw]=h}
   for(const gr of grp.values()){const fs={},keys=[];for(const k in gr.f){fs[k]=await gr.f[k].getFile();keys.push(k+'='+fs[k].name+':'+fs[k].size+':'+fs[k].lastModified)}const key=keys.sort().join('|'),o2=old.find(c=>c.key===key);if(o2){cars.push(o2);continue}
    try{const views={};let kmh=0,tank=0,col=null,img=null;for(const k of['lado','lado2','frente','tras','cima','baixo'])if(fs[k]){const side=k==='lado'||k==='lado2';const c=await gpCar(fs[k],side||!kmh);views[k]=c.img;if(!kmh&&c.num){kmh=c.kmh;tank=c.km||0}if(side&&col===null){col=c.col;img=c.img}}
     if(col===null){const c0=await gpCar(fs[Object.keys(fs)[0]],false);col=c0.col;img=c0.img}cars.push({key,n:gr.n,kmh:kmh||200,km:tank,num:String(kmh||''),col,img,views})}catch(e){console.error(e)}}
   const sig=c=>(c||[]).map(q=>q.key).join('#'),ch=sig(cars)!==sig(window.__rnMods.cars);window.__rnMods.cars=cars;if(ch)await bkPut('cars',cars);return ch}catch(e){return false}
}
let gpBusy=0;setInterval(async()=>{if(gpBusy||state!=='free'||!BK.root||!BK.ok||document.hidden)return;gpBusy=1;try{if((await BK.root.queryPermission({mode:'readwrite'}))==='granted'&&await gpLoad(BK.root,1)&&window.__rnFM&&window.__rnFM.modCars){const n=window.__rnFM.modCars();if(n&&window.__rnFM.toast)window.__rnFM.toast('🏎️ GAMEPLAY: '+n+' carro(s) na garagem')}}catch(e){}gpBusy=0},6000);
// PERSONAGEM (GAMEPLAY/personagem.txt + personagem*.png): velocidade correndo + poderes por emoji, lido ao vivo a cada 2 s
const PW_TXT=`# PERSONAGEM: poderes do teu boneco. O jogo lê esse arquivo sozinho a cada 2 s (não precisa recarregar).
# Linha com # no começo = desligada. Tira o # pra ligar. Salva o arquivo e pronto.
#
# velocidade 300
#   = correndo (segurando Shift) a 300 km/h, sem cansar. Pode até 5000.
#
# 🔥  = solta fogo pelas costas (rastro de fogo)
# 🦵  = solta fogo pelas pernas/pés (tipo foguete)
# ⚡  = raios elétricos em volta do corpo
# 🌈  = rastro de arco-íris quando corre
# ❄️  = neve/gelo caindo em volta
# 💨  = fumaça nos pés quando corre
# 🚀  = super pulo (Espaço)
# 🧲  = ímã de dinheiro (puxa a grana do chão até 40 m)
# 👻  = fantasma: atravessa parede e prédio (no preso() não funciona hehe)
#
# Também vale PNG: "personagem 🔥⚡.png" com o número da velocidade escrito em BRANCO (igual os carros).
# Os emojis do nome do PNG viram poderes.
`;
const PW_ICONS=['🦵','🔥','⚡','🌈','❄','🚀','🧲','👻','💨'];let pwKey=null,pwBusy=0;
async function pwLoad(root){try{const gp=await root.getDirectoryHandle('GAMEPLAY',{create:true});let fh=null;
 try{fh=await gp.getFileHandle('personagem.txt')}catch(e){await rnTxt(gp,'personagem.txt',PW_TXT.replace(/\r?\n/g,'\r\n'));fh=await gp.getFileHandle('personagem.txt')}
 const f=await fh.getFile();let key=f.size+':'+f.lastModified;const pngs=[];
 for await(const[n,h]of gp.entries())if(h.kind==='file'&&/^personagem.*\.(png|jpe?g|webp)$/i.test(n)){const g=await h.getFile();pngs.push({n,g});key+='|'+n+':'+g.size+':'+g.lastModified}
 if(key===pwKey)return false;pwKey=key;const txt=(await f.text()).split(/\r?\n/).filter(l=>!/^\s*#/.test(l)).join('\n');
 let kmh=0;const m=txt.match(/\d{1,5}/);if(m)kmh=+m[0];let fx=txt;
 for(const p of pngs){fx+=' '+p.n;if(!kmh)try{const c=await gpCar(p.g,true);if(c.num)kmh=c.kmh}catch(e){}}
 const ic=PW_ICONS.filter(e=>fx.indexOf(e)>=0).join('');window.__rnMods.pw=(kmh||ic)?{kmh:Math.min(5000,kmh),fx:ic}:null;
 if(window.__rnFM&&window.__rnFM.toast&&state==='free')window.__rnFM.toast(window.__rnMods.pw?'🦸 Personagem: '+(ic||'')+(kmh?' '+kmh+' km/h':''):'🦸 Personagem normal');return true}catch(e){return false}}
// MODS 2: scripts .js na pasta "mods 2" (só rodam com "mods 2/ligado.txt", que o "Jogar com mods.bat" cria). Relidos a cada 2 s.
const M2_TXT=`MODS 2: MODS EM SCRIPT (.js)
Coloca arquivos .js aqui. Eles só rodam se existir o arquivo "ligado.txt" nesta pasta.
"Jogar com mods.bat" (na pasta launcher) cria o ligado.txt e abre o jogo. "Jogar sem mods.bat" apaga e abre sem mods.
O jogo relê os .js a cada 2 s: salvou o arquivo = mod recarregado na hora. Apagou = mod desligado.
CUIDADO: mod .js é código de verdade. Só coloca mod que tu fez ou que tu confia.

O que o mod pode usar (objeto rn):
  rn.msg('oi')                 mostra texto na tela
  rn.pos()                     {x, z, y, carro, yaw} onde tu tá
  rn.tp(x, z)                  teleporta
  rn.casa()                    vai pra casa
  rn.grana(1000)               dá dinheiro (rn.grana() só lê)
  rn.estrelas(3)               muda a polícia (0 a 5)
  rn.velocidade(500)           correr a 500 km/h (Shift)
  rn.poder('🔥⚡🚀')            liga poderes (mesmos emojis do personagem.txt)
  rn.carroVel(400)             carro atual vai até 400 km/h
  rn.cmd('gigante', 5)         qualquer código do F12 (gigante, formiga, turbo, chuva, caos, tempo, disco, espelho, bebado, preso, normal...)
  rn.tick(dt => { ... })       roda todo frame (dt = segundos)
  rn.tecla('j', () => { ... }) roda quando aperta a tecla
  rn.cubo(x, y, z, 0xff00ff, 2)  cria um cubo neon (rn.bola igual, com raio)
  rn.tirar(obj)                tira um objeto
  rn.aoParar(() => { ... })    roda quando o mod é desligado
  rn.THREE, rn.scene           acesso total ao three.js (avançado)
Tudo que o mod cria some quando ele é desligado ou recarregado. Nada fica salvo.
Erros aparecem na tela e no F12.
`;
const M2_EX={'luz do poste realista.js':`// MOD: LUZ DO POSTE REALISTA 💡
// O cone de luz do poste continua do tamanho original, e quando um carro (ou tu) passa embaixo,
// a luz bate DE VERDADE em cima dele: o teto/capô acende com o brilho do poste, e o carro faz sombra
// no chão embaixo da luz (o chão some debaixo dele, como na vida real). Vale pro teu carro, parados, trânsito e polícia perto de ti.
// Pesa um pouco: cada luz é uma luz real com sombra.
const LUZES = 4;          // quantas luzes reais ao mesmo tempo (mais = mais pesado)
const FORCA = 75;         // força da luz em cima do carro
const SOMBRA = true;      // carro faz sombra embaixo do poste
const RAIO_BUSCA = 90;    // só carros até essa distância de ti

const T = rn.THREE;
const ALT = 6.9, BASE = 4.2, H = 6.8;               // tamanho de fábrica do cone (topo, raio no chão, altura)
const ANG = Math.atan(BASE / H) * 1.05;
const pool = [];
for (let i = 0; i < LUZES; i++) {
  const L = new T.SpotLight(0xffb878, 0, 14, ANG, .55, 2);
  L.castShadow = SOMBRA;
  if (SOMBRA) { L.shadow.mapSize.set(512, 512); L.shadow.camera.near = .5; L.shadow.camera.far = 12; L.shadow.bias = -.0008; L.shadow.normalBias = .03; }
  rn.add(L); rn.add(L.target);
  pool.push({ L, key: null, cur: 0 });
}
let perto = [], tBusca = 0;
function postesPerto() {
  const p = rn.pos(), out = [];
  for (const l of rn.postes()) {
    const x = l[0] + l[2] * .8, z = l[1] + l[3] * .8;
    if (Math.abs(x - p.x) < RAIO_BUSCA + 10 && Math.abs(z - p.z) < RAIO_BUSCA + 10) out.push([x, z]);
  }
  return out;
}
function corpos() {
  const p = rn.pos(), cs = rn.carros(), out = [], c0 = rn.carro();
  const perto2 = (x, z) => Math.abs(x - p.x) < RAIO_BUSCA && Math.abs(z - p.z) < RAIO_BUSCA;
  if (c0) out.push({ x: c0.p.x, z: c0.p.y, r: 2.3, id: 'eu' }); else out.push({ x: p.x, z: p.z, r: .5, id: 'pe' });
  for (const o of cs.parados) if (o !== c0 && perto2(o.p.x, o.p.y)) out.push({ x: o.p.x, z: o.p.y, r: 2.3, id: o });
  for (const o of cs.policia) if (o !== c0 && perto2(o.p.x, o.p.y)) out.push({ x: o.p.x, z: o.p.y, r: 2.3, id: o });
  for (const t of cs.transito) if (perto2(t.x, t.z)) out.push({ x: t.x, z: t.z, r: 2.3, id: t });
  return out;
}
rn.msg('💡 Luz do poste realista ligada');
rn.tick(dt => {
  tBusca -= dt; if (tBusca <= 0) { tBusca = .5; perto = postesPerto(); }
  const cam = rn.camera().position, pares = [];
  const rTeto = BASE * (ALT - 1.5) / H;  // raio do cone na altura do teto
  for (const b of corpos()) {
    for (const s of perto) {
      const d = Math.hypot(b.x - s[0], b.z - s[1]);
      if (d < rTeto + b.r) { pares.push({ s, key: s[0] + ',' + s[1], dc: Math.hypot(s[0] - cam.x, s[1] - cam.z) - (b.id === 'eu' ? 1e4 : 0) }); break; }
    }
  }
  pares.sort((a, b) => a.dc - b.dc);
  const usados = new Set(pares.slice(0, LUZES).map(q => q.key));
  // luzes que continuam no mesmo poste ficam; as livres pegam os postes novos
  for (const P of pool) if (P.key && !usados.has(P.key)) P.alvo = 0; else if (P.key) { P.alvo = 1; usados.delete(P.key); }
  for (const q of pares.slice(0, LUZES)) {
    if (!usados.has(q.key)) continue;
    const P = pool.find(P => !P.key || (P.alvo === 0 && P.cur < .02));
    if (!P) break;
    P.key = q.key; P.alvo = 1; P.cur = 0; usados.delete(q.key);
    P.L.position.set(q.s[0], ALT - .15, q.s[1]); P.L.target.position.set(q.s[0], 0, q.s[1]);
    P.L.target.updateMatrixWorld();
  }
  for (const P of pool) {
    P.cur += ((P.alvo || 0) - P.cur) * Math.min(1, dt * 8);
    if (P.alvo === 0 && P.cur < .02) { P.key = null; P.cur = 0; }
    P.L.intensity = FORCA * P.cur;
    P.L.visible = true; // fica sempre na cena (sem travadinha de recompilar)
  }
});
rn.aoParar(() => { for (const P of pool) P.L.intensity = 0; });
`,'raio no carro.js':`// MOD: RAIO NO CARRO ⚡
// Todo raio da tempestade cai em CIMA de ti: o carro vira o "chão" do raio.
// O círculo de impacto, o brilho e a luz ficam no teto do carro (ou na tua cabeça se tiver a pé),
// com luz de verdade iluminando o carro, faíscas e um anel de choque. Pesa um pouco (por isso é mod).
const SEMPRE_TEMPESTADE = true;  // true = força o clima "temporal" enquanto o mod tá ligado
const RAIO_EXTRA = 7;            // a cada ~7 s cai um raio extra em ti na tempestade (0 = só os raios normais do jogo)
const DURA = 0.5;                // quanto tempo (s) o raio fica na tela

const T = rn.THREE;
function texRedonda() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.22, 'rgba(210,235,255,.9)');
  gr.addColorStop(.6, 'rgba(120,170,255,.3)'); gr.addColorStop(1, 'rgba(80,120,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const tex = texRedonda();
const add = (o) => { o.visible = false; o.frustumCulled = false; return rn.add(o); };
const luz = rn.add(new T.PointLight(0xc8dcff, 0, 90, 2)); luz.castShadow = false;
const circ = add(new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: new T.Color(3, 3.4, 4.2), fog: false })));
const anel = add(new T.Mesh(new T.RingGeometry(.85, 1, 64).rotateX(-Math.PI / 2),
  new T.MeshBasicMaterial({ color: new T.Color(2.2, 2.8, 4), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false })));
const brilho = add(new T.Sprite(new T.SpriteMaterial({ map: tex, color: new T.Color(2.5, 3, 4), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })));
const matCore = new T.MeshBasicMaterial({ color: new T.Color(7, 8, 10), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
const matGlow = new T.MeshBasicMaterial({ color: new T.Color(.5, .7, 1.6), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });

// faíscas
const NF = 400, fPos = new Float32Array(NF * 3), fVel = new Float32Array(NF * 3), fLife = new Float32Array(NF), fCol = new Float32Array(NF * 3);
const fGeo = new T.BufferGeometry();
fGeo.setAttribute('position', new T.BufferAttribute(fPos, 3)); fGeo.setAttribute('color', new T.BufferAttribute(fCol, 3));
const fPts = rn.add(new T.Points(fGeo, new T.PointsMaterial({ size: .22, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })));
fPts.frustumCulled = false; let fI = 0;

function alvo() {
  const c = rn.carro();
  if (c && c.m) {
    const b = new T.Box3().setFromObject(c.m);
    return { x: c.p.x, y: b.max.y, z: c.p.y, r: Math.max(1, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2) };
  }
  const p = rn.pos(); return { x: p.x, y: (p.y || 0) + 1.85, z: p.z, r: .9 };
}
function caminho(a, b, n, desvio) {
  const pts = [a.clone()];
  for (let i = 1; i < n; i++) {
    const f = i / n, q = a.clone().lerp(b, f), d = desvio * (1 - f * .85);
    q.x += (Math.random() - .5) * d; q.z += (Math.random() - .5) * d; q.y += (Math.random() - .5) * d * .3;
    pts.push(q);
  }
  pts.push(b.clone()); return pts;
}
function tubo(pts, r, mat) {
  const path = new T.CurvePath();
  for (let i = 0; i < pts.length - 1; i++) path.add(new T.LineCurve3(pts[i], pts[i + 1]));
  return new T.Mesh(new T.TubeGeometry(path, pts.length * 3, r, 5, false), mat);
}
let raio = null;
function cai() {
  if (raio) { rn.tirar(raio.g); raio.g.traverse(o => o.geometry && o.geometry.dispose()); }
  const A = alvo(), g = new T.Group();
  const topo = new T.Vector3((Math.random() - .5) * 60, 150, (Math.random() - .5) * 60), fim = new T.Vector3(0, 0, 0);
  const pts = caminho(topo, fim, 22, 14);
  g.add(tubo(pts, .13, matCore), tubo(pts, .9, matGlow));
  for (let k = 0; k < 4; k++) { // galhos
    const i0 = 2 + (Math.random() * (pts.length - 6) | 0), a = pts[i0];
    const b = a.clone().add(new T.Vector3((Math.random() - .5) * 30, -10 - Math.random() * 25, (Math.random() - .5) * 30));
    g.add(tubo(caminho(a, b, 7, 6), .05, matCore));
  }
  g.position.set(A.x, A.y, A.z); rn.add(g);
  raio = { g, t: 0, A };
  for (let k = 0; k < 160; k++) { // faíscas saindo do teto
    const i = fI; fI = (fI + 1) % NF; const a = Math.random() * 6.283, s = 4 + Math.random() * 10;
    fPos[i * 3] = A.x; fPos[i * 3 + 1] = A.y + .05; fPos[i * 3 + 2] = A.z;
    fVel[i * 3] = Math.cos(a) * s; fVel[i * 3 + 1] = 2 + Math.random() * 7; fVel[i * 3 + 2] = Math.sin(a) * s;
    fLife[i] = .5 + Math.random() * .7;
  }
}
let flashAntes = 0, extra = 0, forca = 0;
if (SEMPRE_TEMPESTADE) rn.clima('temporal');
rn.msg('⚡ RAIO NO CARRO ligado! Todo raio cai em ti');
rn.tick(dt => {
  const cl = rn.clima();
  if (SEMPRE_TEMPESTADE && cl.tipo !== 'temporal') rn.clima('temporal');
  if (cl.flash > flashAntes + .1) cai();
  flashAntes = cl.flash;
  if (RAIO_EXTRA > 0 && cl.tipo === 'temporal' && !cl.dentro) { extra += dt; if (extra > RAIO_EXTRA * (.6 + Math.random() * .8)) { extra = 0; rn.raio(); } }
  // o raio acompanha o carro
  if (raio) {
    raio.t += dt; const A = alvo(), t = raio.t / DURA, pisca = Math.random() < .75 ? 1 : .15;
    raio.g.position.set(A.x, A.y, A.z); raio.A = A;
    forca = Math.max(0, 1 - t) * pisca;
    matCore.opacity = forca; matGlow.opacity = forca * .9; raio.g.visible = forca > .05;
    if (t >= 1) { rn.tirar(raio.g); raio.g.traverse(o => o.geometry && o.geometry.dispose()); raio = null; forca = 0; }
  }
  const A = raio ? raio.A : null, on = forca > 0.01 && A;
  luz.intensity = on ? 420 * forca : 0;
  circ.visible = anel.visible = brilho.visible = !!on;
  if (on) {
    const t = raio.t / DURA;
    luz.position.set(A.x, A.y + 1.2, A.z);
    circ.position.set(A.x, A.y + .03, A.z); circ.scale.setScalar(A.r * 2.6 * (1 + t * .6)); circ.material.opacity = forca;
    anel.position.set(A.x, A.y + .05, A.z); anel.scale.setScalar(A.r * (1 + t * 7)); anel.material.opacity = Math.max(0, 1 - t) ;
    brilho.position.set(A.x, A.y + .4, A.z); brilho.scale.setScalar(A.r * 5 * (.7 + forca * .5)); brilho.material.opacity = forca;
  }
  // faíscas
  let vivo = 0;
  for (let i = 0; i < NF; i++) {
    if (fLife[i] <= 0) { fCol[i * 3] = fCol[i * 3 + 1] = fCol[i * 3 + 2] = 0; continue; }
    fLife[i] -= dt; vivo++;
    fVel[i * 3 + 1] -= 18 * dt;
    fPos[i * 3] += fVel[i * 3] * dt; fPos[i * 3 + 1] = Math.max(.05, fPos[i * 3 + 1] + fVel[i * 3 + 1] * dt); fPos[i * 3 + 2] += fVel[i * 3 + 2] * dt;
    const a = Math.max(0, Math.min(1, fLife[i] * 1.5));
    fCol[i * 3] = .8 * a + .6 * a * a; fCol[i * 3 + 1] = .9 * a; fCol[i * 3 + 2] = 1.6 * a;
  }
  fPts.visible = vivo > 0;
  fGeo.attributes.position.needsUpdate = true; fGeo.attributes.color.needsUpdate = true;
});
rn.tecla('l', () => rn.raio()); // L = chama um raio na hora
rn.aoParar(() => { if (raio) { rn.tirar(raio.g); raio.g.traverse(o => o.geometry && o.geometry.dispose()); } if (SEMPRE_TEMPESTADE) rn.clima('sol'); });
`,'1 bilhao kmh.js':`// MOD: 1 BILHÃO KM/H
// Todo carro que tu entrar pode chegar a 1.000.000.000 km/h... mas tem que acelerar MUITO (segura W uns 45 s).
// Acima de ~600 km/h o carro vira fantasma (atravessa prédio) e dá a volta no mapa quando sai pela borda.
// Gasolina infinita enquanto o mod tá ligado. Saiu do carro = ele volta ao normal (não estraga o save).
const MAX = 1e9 / 3.6;   // 1 bilhão km/h em metros por segundo
const RATE = 0.35;       // força da aceleração (maior = chega mais rápido)
let cur = null, orig = null;
function volta() {
  if (!cur) return;
  cur.max = orig.max; cur.acc = orig.acc; cur.tankKm = orig.tank; cur.ghost = false;
  if (cur.v.length() > orig.max) cur.v.setLength(orig.max);
  if (cur.fu != null) cur.fu = Math.min(cur.fu, orig.fu);
  cur = null;
}
rn.msg('🚀 1 BILHÃO KM/H ligado! Entra num carro e segura W');
rn.tick(dt => {
  const c = rn.carro();
  if (c !== cur) { volta(); if (c) { cur = c; orig = { max: c.max, acc: c.acc, tank: c.tankKm, fu: c.fu == null ? 1 : c.fu }; } }
  if (!c) return;
  const v = Math.abs(c.fwd());
  c.max = MAX;
  c.acc = Math.max(orig.acc, v * RATE);
  c.tankKm = 1e15; c.fu = 1;
  c.ghost = v > 170;
  if (c.ghost) {
    const m = rn.mapa(), w = m.x1 - m.x0, h = m.z1 - m.z0;
    let pulou = false;
    if (c.p.x < m.x0 || c.p.x > m.x1) { c.p.x = m.x0 + ((c.p.x - m.x0) % w + w) % w; pulou = true; }
    if (c.p.y < m.z0 || c.p.y > m.z1) { c.p.y = m.z0 + ((c.p.y - m.z0) % h + h) % h; pulou = true; }
    if (pulou || v > 400) rn.cam();
  }
});
rn.aoParar(volta);
`,'exemplo - flash.js':`// MOD EXEMPLO: Flash. Corre a 800 km/h com fogo e raio. Aperta J pra pular pra frente 50 m.
rn.velocidade(800);
rn.poder('🔥⚡🚀');
rn.msg('⚡ FLASH LIGADO! Shift = 800 km/h, J = dash');
rn.tecla('j', () => {
  const p = rn.pos();
  rn.tp(p.x + Math.sin(p.yaw) * 50, p.z + Math.cos(p.yaw) * 50);
});
rn.aoParar(() => { rn.velocidade(0); rn.poder(''); });
`,'exemplo - chuva de cubos.js':`// MOD EXEMPLO: cubos neon caindo do céu em volta de ti. Aperta K pra limpar.
let cubos = [];
const cores = [0xff3ec8, 0x3cf0ff, 0x7dff5c, 0xffd23f];
rn.tick(dt => {
  if (Math.random() < dt * 6 && cubos.length < 80) {
    const p = rn.pos();
    const c = rn.cubo(p.x + (Math.random() - .5) * 30, 25, p.z + (Math.random() - .5) * 30, cores[Math.random() * 4 | 0], .5 + Math.random());
    c.userData.v = 0;
    cubos.push(c);
  }
  for (const c of cubos) {
    if (c.position.y > c.scale.y * .5) { c.userData.v -= 20 * dt; c.position.y = Math.max(.5, c.position.y + c.userData.v * dt); }
    c.rotation.y += dt;
  }
});
rn.tecla('k', () => { cubos.forEach(rn.tirar); cubos = []; rn.msg('🧹 cubos limpos'); });
`};
let m2Keys=new Map(),m2Busy=0;const M2OFF=()=>{try{return sessionStorage.getItem('rnModsOff')==='1'}catch(e){return false}};
// F12: mods_off() desliga TODOS os mods na hora (até fechar o jogo) · mods_on() volta
window.mods_off=()=>{try{sessionStorage.setItem('rnModsOff','1')}catch(e){}const F=window.__rnFM;let n=0;if(F&&F.modList)for(const k of F.modList()){F.modRun(k,null);n++}m2Keys.clear();return '🛑 '+n+' mod(s) desligado(s) até fechar o jogo · mods_on() volta'};
window.mods_on=()=>{try{sessionStorage.removeItem('rnModsOff')}catch(e){}m2Keys.clear();return '🧩 mods voltam em 2 s'};
// desligados.txt (Gerenciador de Mods): o jogo pula esses mods mesmo se o Windows não deixou renomear pra .off
let m2Off=new Set();async function m2OffRead(md){try{const t=await(await(await md.getFileHandle('desligados.txt')).getFile()).text();m2Off=new Set(t.split(/\r?\n/).map(l=>l.trim().toLowerCase()).filter(l=>l&&l[0]!=='#'))}catch(e){m2Off=new Set()}}
async function m2Load(root){const F=window.__rnFM;if(!F||!F.modRun)return;if(M2OFF()){for(const n of[...m2Keys.keys()]){m2Keys.delete(n);F.modRun(n,null)}return}try{const md=await root.getDirectoryHandle('mods 2',{create:true});
 let on=!M2OFF();/* mods sempre ligados: so o atalho Vanilla Game desliga */
 {let wr=[];try{wr=JSON.parse(localStorage.getItem('rotaNeon.m2ex')||'[]')}catch(e){}let ch=0;try{await md.getFileHandle('LEIA.txt')}catch(e){await rnTxt(md,'LEIA.txt',M2_TXT.replace(/\r?\n/g,'\r\n'))}
  for(const k in M2_EX)if(wr.indexOf(k)<0){let ex=false;try{await md.getFileHandle(k);ex=true}catch(e){}if(!ex)await rnTxt(md,k,M2_EX[k].replace(/\r?\n/g,'\r\n'));wr.push(k);ch=1}if(ch)try{localStorage.setItem('rotaNeon.m2ex',JSON.stringify(wr))}catch(e){}}
 await m2OffRead(md);const seen=new Set();let hm=0;if(on)for await(const[n,h]of md.entries()){if(h.kind!=='file'||!/\.js$/i.test(n)||m2Off.has(n.toLowerCase()))continue;seen.add(n);const f=await h.getFile(),k=f.size+':'+f.lastModified;if(m2Keys.get(n)===k)continue;m2Keys.set(n,k);const cd=await f.text();if(/\b(casa|house|cama|bed|geladeira|fridge)\b/i.test(cd))hm=1;F.modRun(n,cd)}
 try{localStorage.setItem('rnHouseMods',hm?'1':'0')}catch(e){}
 if(on)try{const mm=await root.getDirectoryHandle('mods');for await(const[n,h]of mm.entries()){if(h.kind!=='file'||!/\.js$/i.test(n)||m2Off.has(n.toLowerCase()))continue;const nk='mods/'+n;seen.add(nk);const f=await h.getFile(),k=f.size+':'+f.lastModified;if(m2Keys.get(nk)===k)continue;m2Keys.set(nk,k);F.modRun(nk,await f.text())}}catch(e){}
 // engrenagem > "Procurar mods em todas as subpastas" (ferramentas .exe): .js em qualquer pasta do jogo, relido a cada 10 s
 if(on&&Date.now()-(m2Load.pt||0)>1e4){m2Load.pt=Date.now();await m2PackRead(root)}
 if(on&&m2Pack&&m2Pack.sub){if(Date.now()-(m2Load.st||0)>1e4){m2Load.st=Date.now();m2Load.sub=[];const walk=async(d,pre,dep)=>{if(dep>6)return;for await(const[n,h]of d.entries()){const ln=n.toLowerCase();if(h.kind==='directory'){if(!pre&&(ln==='exdata'||ln==='launcher'||ln==='mods 2'))continue;await walk(h,pre+n+'/',dep+1)}else if(pre&&/mod/i.test(pre)&&/\.js$/i.test(n)&&!m2Off.has(n.toLowerCase()))m2Load.sub.push([pre+n,h])}};await walk(root,'',0)}
  for(const[n,h]of m2Load.sub||[]){seen.add(n);try{const f=await h.getFile(),k=f.size+':'+f.lastModified;if(m2Keys.get(n)===k)continue;m2Keys.set(n,k);F.modRun(n,await f.text())}catch(e){}}}
 for(const n of[...m2Keys.keys()])if(!seen.has(n)){m2Keys.delete(n);F.modRun(n,null);if(F.toast)F.toast('🧩 mod desligado: '+n)}}catch(e){}}
// MODS DEFINITIVOS: .txt em inglês -> o algoritmo (regras, sem internet) escreve um .js em "mods 2"
const MD_TXT=`MODS DEFINITIVOS
Escreve um .txt aqui em INGLÊS, uma ordem por linha. O jogo lê sozinho (a cada 2 s), cria um .js igual de nome
na pasta "mods 2" (ex.: turbo.txt -> "turbo (definitivo).js") e roda na hora (se os mods tiverem ligados pelo "Jogar com mods.bat").
Apagou o .txt = o .js some também. A linha que ele não entender vira comentário no .js e aparece um aviso.

O QUE ELE ENTENDE (exemplos):
  all cars reach 1 billion km/h and accelerate slowly
  cars go 900 km/h
  infinite fuel
  i run at 500 km/h
  fire trail / fire from my legs / lightning / rainbow trail / snow / smoke / super jump / money magnet / walk through walls
  give me 50000 money
  every 10 seconds give me 1000 money
  no police            (polícia nunca te pega)
  always 5 stars
  make me giant 6      /  make me tiny
  slow motion          /  time 2
  disco / mirror / drunk / chaos / car rain 800
  falling cubes 100    /  falling balls
  say "hello world"
  teleport me home
  kaique turns into a car in whatcraude profile pictures  /  kaique's profile picture is a cat
  kaique is a bear      /  i am a cat   (bear, panda, cat, dog, pig, frog, fox, rabbit, robot)
  keep car gas always on its current   (gasolina congelada pra sempre, salva na mods save)
  dial 777 to give me 5000 money   (cria código de cheat novo no telefone)
  QUALQUER COISA is a pig / is red / is giant / goes 500 km/h
     -> o mod procura isso no jogo ao vivo (carros GAMEPLAY pelo nome, objetos de outros mods,
        nome do mod que criou, police, cars...). Dá pra fazer mod de mod: "chuva de cubos is red"
  when i press j jump forward 80 meters
  when i press k give me 1000 money
  press b to boost the car
  press h to go home
  press n to spawn a cube
Números podem ser: 500, 1,000,000, 2.5, ten, a million, 3 billion...
`;
// corretor do algoritmo: tira acento e acha o nome mais parecido no que ele já aprendeu (knowledge), tolerando 1-2 letras erradas
function enLev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++)d[i][j]=i?Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)):j}return d[a.length][b.length]}
function enFix(t){const n=String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(),KB=(typeof window!=='undefined'&&window.__rnKB)||{};if(KB[n]||/^(i|me|myself|player)$/.test(n))return n;let best=n,bd=9;
 for(const k of Object.keys(KB).concat(['kaique','police','cars'])){const lim=k.length>6?2:1,d=enLev(n,k);if(d<=lim&&d<bd){bd=d;best=k}const w=n.split(' ');if(w.length>1){const j=w.map(x=>{let b2=x,bd2=9;for(const kw of k.split(' ')){const e=enLev(x,kw);if(e<=(kw.length>5?1:0)&&e<bd2){bd2=e;b2=kw}}return b2}).join(' ');if(j===k&&bd>1){bd=1;best=k}}}return best}
const EN_W={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twenty:20,fifty:50,hundred:100},EN_M={thousand:1e3,k:1e3,million:1e6,billion:1e9,trillion:1e12};
function enNums(s){const out=[];const re=/(\d[\d,]*(?:\.\d+)?|\b(?:a|an|zero|one|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|hundred)\b)\s*(thousand|million|billion|trillion|k\b)?/gi;let m;
 while((m=re.exec(s))){const w=m[1].toLowerCase();let n;if(/^\d/.test(w))n=parseFloat(w.replace(/,/g,''));else if(w==='a'||w==='an'){if(!m[2])continue;n=1}else n=EN_W[w];if(m[2])n*=EN_M[m[2].toLowerCase()];if(isFinite(n))out.push(n)}return out}
const EN_PW=[[/fire|flame|burn/,'🔥'],[/lightning|electric|thunder|spark/,'⚡'],[/rainbow/,'🌈'],[/snow|ice|frost|freez/,'❄'],[/smoke|dust/,'💨'],[/jump/,'🚀'],[/magnet/,'🧲'],[/ghost|through walls|through buildings|no ?clip/,'👻']];
function enAct(l){const n=enNums(l)[0];
 if(/home|house/.test(l))return'rn.casa();';
 if(/money|cash|dollar|reais|coins?/.test(l))return'rn.grana('+(n||1000)+');';
 if(/jump forward|dash|forward|teleport ahead|blink/.test(l))return'{const p=rn.pos(),d='+(n||50)+';rn.tp(p.x+Math.sin(p.yaw)*d,p.z+Math.cos(p.yaw)*d);}';
 if(/boost|nitro|turbo|faster/.test(l))return'{const c=rn.carro();if(c){c.v.multiplyScalar('+(n&&n<50?n:2)+');rn.cam();}}';
 if(/stop the car|brake|stop car/.test(l))return'{const c=rn.carro();if(c)c.v.set(0,0);}';
 if(/no police|lose (the )?police|clear stars|0 stars/.test(l))return'rn.estrelas(0);';
 if(/stars?|wanted/.test(l))return'rn.estrelas('+Math.min(5,n||5)+');';
 if(/giant|huge|big/.test(l))return"rn.cmd('gigante',"+(n||4)+');';
 if(/tiny|small|ant\b/.test(l))return"rn.cmd('formiga',"+(n||.3)+');';
 if(/normal|reset|undo/.test(l))return"rn.cmd('normal');";
 if(/cube|box/.test(l))return'{const p=rn.pos();rn.cubo(p.x+Math.sin(p.yaw)*4,6,p.z+Math.cos(p.yaw)*4,Math.random()*0xffffff|0,1+Math.random()*2);}';
 if(/ball|sphere/.test(l))return'{const p=rn.pos();rn.bola(p.x+Math.sin(p.yaw)*4,6,p.z+Math.cos(p.yaw)*4,Math.random()*0xffffff|0,1);}';
 if(/car rain|rain of cars|cars? fall/.test(l))return"rn.cmd('chuva',"+(n||300)+');';
 const q=l.match(/["“'](.+?)["”']/);if(q||/say|message|show/.test(l))return'rn.msg('+JSON.stringify(q?q[1]:l.replace(/^(say|show( a)? message|message)\s*/,''))+');';
 return null}
// ALGORITMO 2 (reforçado): só roda nas linhas que o algoritmo 1 não entendeu. Limpa enrolação, traduz PT->EN, e monta frases que o 1 entende
// a partir de palavras-chave soltas (quem + o quê + quando). Mais solto: pode errar, mas tenta.
function enRe(raw){const l=enPT(raw);return enRe2(raw,l)}
function enPT(raw){let l=' '+String(raw).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[!?¡¿]+/g,' ').replace(/\s+/g,' ')+' ';
 const PT=[[/ quando (eu )?(aperto|apertar|clicar|clico|pressionar) (a |na |o )?(tecla |botao )?/g,' when i press '],[/ (o|a|os|as) (kaique|kaik|kaic)\b/g,' kaique'],[/ (se )?(transforma(r|m)?|transforme(m)?|transformo|vir(a|ar|am|e|em|o)|virando|fic(a|ar|am|o|ou)|fiqu(e|em)) (em |num |numa |um |uma )?/g,' turns into '],[/ (deixa|faz|faca|fazer)( o| a)? /g,' make '],[/ eu /g,' i '],[/ (meu|minha|me) /g,' my '],[/ (todos os |os )?carros /g,' cars '],[/ carro /g,' car '],[/ (moto|motinha) /g,' motorcycle '],[/ gatos? /g,' cat '],[/ (cachorro|cao|cachorrinho) /g,' dog '],[/ ursos? /g,' bear '],[/ porcos? /g,' pig '],[/ sapos? /g,' frog '],[/ raposa /g,' fox '],[/ coelhos? /g,' rabbit '],[/ robos? /g,' robot '],[/ fantasmas? /g,' ghost '],[/ (gigante|grandao|enorme) /g,' giant '],[/ (pequeno|pequenininho|minusculo|formiga) /g,' tiny '],[/ vermelhos? /g,' red '],[/ azul /g,' blue '],[/ verdes? /g,' green '],[/ amarelos? /g,' yellow '],[/ rosas? /g,' pink '],[/ roxos? /g,' purple '],[/ laranjas? /g,' orange '],[/ pretos? /g,' black '],[/ brancos? /g,' white '],[/ dourados? /g,' gold '],[/ (foto|fotos|imagem) de perfil /g,' profile picture '],[/ (de )?(dinheiro|grana|reais|real) /g,' money '],[/ quando (eu )?(aperto|apertar|clicar|clico) (a |na )?(tecla )?/g,' when i press '],[/ a cada /g,' every '],[/ segundos? /g,' seconds '],[/ minutos? /g,' minutes '],[/ (policia|policial|pm) /g,' police '],[/ estrelas? /g,' stars '],[/ (gasolina|combustivel) infinit[ao] /g,' infinite fuel '],[/ chuva de carros /g,' car rain '],[/ (pra |para )?casa /g,' home '],[/ me da /g,' give me '],[/ ganha(r)? /g,' give me '],[/ por hora /g,' '],[/ kmh /g,' km/h '],[/ cavalos? /g,' horse '],[/ dragaos? /g,' dragon '],[/ tubaraos? /g,' shark '],[/ macacos? /g,' monkey '],[/ leaos? /g,' lion '],[/ tigres? /g,' tiger '],[/ vacas? /g,' cow '],[/ unicornios? /g,' unicorn '],[/ palhacos? /g,' clown '],[/ caveiras? /g,' skull '],[/ diabos? /g,' devil '],[/ diabinhos? /g,' devil '],[/ anjos? /g,' angel '],[/ reis? /g,' king '],[/ rainhas? /g,' queen '],[/ hamburguers? /g,' burger '],[/ fogos? /g,' fire '],[/ estrelas? /g,' star '],[/ coracaos? /g,' heart '],[/ coroas? /g,' crown '],[/ luas? /g,' moon '],[/ sols? /g,' sun '],[/ arco-iriss? /g,' rainbow '],[/ flors? /g,' flower '],[/ arvores? /g,' tree '],[/ bolas? /g,' ball '],[/ patos? /g,' duck '],[/ galinhas? /g,' chicken '],[/ frangos? /g,' chicken '],[/ pinguims? /g,' penguin '],[/ cobras? /g,' snake '],[/ foguetes? /g,' rocket '],[/ aviaos? /g,' plane '],[/ caminhaos? /g,' truck '],[/ onibuss? /g,' bus '],[/ alienigenas? /g,' alien '],[/ ets? /g,' alien '],[/ ninjas? /g,' ninja '],[/ policias? /g,' police '],[/ viaturas? /g,' police '],[/ urso pandas? /g,' panda '],[/ robozinhos? /g,' robot '],[/ (pular|pulo|pula) (muito |bem )?(alto|alt[aã]o)|super ?pulo /g,' super jump '],[/ (foto|fotos|imagem|avatar)( de perfil| do perfil)? /g,' profile picture ']];
 for(const[a,b]of PT)l=l.replace(a,b);
 l=l.replace(/ (please|pls|plz|por favor|pfv|pf) /g,' ').replace(/^ ?(i want( it)?( to| that)?|i wish|i'd like( to)?|can you|could you|make it so( that)?|so that|lets|let's|eu quero( que)?|quero( que)?|it would be cool if|a mod (that|where)|mod (that|where)|when the game starts,?|faz (com )?que|coloca( que)?) /,' ').replace(/ (pls|please|por favor|ok|tbm|tambem) $/,' ').replace(/\s+/g,' ').trim();
 return l}
function enRe2(raw,l){
 const out=[];const add=x=>{x=x&&x.replace(/\s+/g,' ').trim();if(x&&x!==String(raw).toLowerCase().trim()&&!out.includes(x))out.push(x)};
 // palavras-chave soltas
 const KB=(typeof window!=='undefined'&&window.__rnKB)||{};let S=null;
 if(/\bkaique\b/.test(l))S='kaique';else if(/\b(i|me|my|myself|player|character|personagem)\b/.test(l))S='i';else if(/\b(cars|vehicles|all cars|every car|traffic)\b/.test(l))S='cars';else{for(const k of Object.keys(KB))if(k.length>2&&l.includes(k)){S=k;break}}
 const AN=l.match(/\b(bear|panda|cat|dog|pig|frog|fox|rabbit|robot)s?\b/),CO=l.match(/\b(red|blue|green|yellow|pink|purple|orange|black|white|gold|cyan|gray|grey|brown)\b/),SZ=l.match(/\b(giant|huge|big|tiny|small|mini)\b/),SP=l.match(/(\d[\d.,]*) ?(km|mph)/),PF=/\b(profile|pfp|avatar|pic|pics|picture|pictures|photo|photos|icon)\b/.test(l);
 const EMW=l.match(/\b(car|motorcycle|bike|truck|bus|police|taxi|rocket|plane|cat|dog|bear|panda|pig|frog|fox|rabbit|bunny|monkey|lion|tiger|cow|horse|unicorn|dragon|shark|robot|ghost|alien|clown|skull|poop|devil|angel|cowboy|king|queen|ninja|pizza|burger|banana|fire|star|heart|money|crown|sun|moon|rainbow|flower|tree|ball|duck|chicken|penguin|snake)\b/g);
 let act=null;
 if(PF&&S&&EMW){const w=EMW.filter(x=>x!==S).pop();if(w)act=(S==='i'?'my':S+"'s")+' profile picture is a '+w}
 else if(S&&S!=='cars'&&AN)act=(S==='i'?'i am':S+' is')+' a '+AN[1];
 else if(S&&CO&&S!=='i')act=(S==='cars'?'cars are':S+' is')+' '+CO[1];
 else if(S&&SZ)act='make '+(S==='i'?'me':S)+' '+SZ[1];
 else if(SP)act=(S&&S!=='i'&&S!=='cars'?S+' goes ':'cars go ')+SP[1]+' '+SP[2]+'/h';
 const K=l.match(/\b(?:press|key|tecla|button|botao) ([a-z0-9])\b/),E=l.match(/\bevery (\d[\d.,]*|[a-z]+) ?(seconds|secs|s|minutes|mins)\b/);
 const body=act||l.replace(/\b(when i press|press|key|tecla|button|botao) [a-z0-9]\b/,'').replace(/\bevery (\d[\d.,]*|[a-z]+) ?(seconds|secs|s|minutes|mins)\b/,'').replace(/\s+/g,' ').trim();
 if(K)add('when i press '+K[1]+' '+body);else if(E)add('every '+E[1]+' '+E[2]+' '+body);else if(act)add(act);
 if(/police|stars|wanted/.test(l)&&/\b(no|never|without|sem|nunca|zero|lose|clear)\b/.test(l))add('every 1 seconds no police');
 add(l);
 if(/money|cash|rich/.test(l)&&!K&&!E){const n=(l.match(/\d[\d.,]*/)||[])[0];add('every 10 seconds give me '+(n||1000)+' money')}
 return out.slice(0,4)}
function enMod(txt,name,OPT){OPT=OPT||{};const setup=[],tick=[],keys=[],stops=[],bad=[],fx=new Set();let car=null,fuel=false,ghostCar=false;
 const lines=txt.split(/\r?\n|;|\.(?!\d)/).map(s=>s.trim()).filter(s=>s&&!/^(#|\/\/)/.test(s)),L0=lines.slice(),RW=new Map(),a2=[],RF=new Set();
 for(const raw of lines){const l=raw.toLowerCase().replace(/\s+/g,' ');let ok=false;const ns=enNums(l),n=ns[0];
  // foto de perfil: "kaique turns into a car in whatcraude profile pictures", "kaique's profile picture is a car", "change kaique's pfp to a cat"
  {const EM={car:'🚗',cars:'🚗',motorcycle:'🏍️',bike:'🏍️',moto:'🏍️',truck:'🚚',bus:'🚌',police:'🚓',taxi:'🚕',rocket:'🚀',plane:'✈️',cat:'🐱',dog:'🐶',bear:'🐻',panda:'🐼',pig:'🐷',frog:'🐸',fox:'🦊',rabbit:'🐰',bunny:'🐰',monkey:'🐵',lion:'🦁',tiger:'🐯',cow:'🐮',horse:'🐴',unicorn:'🦄',dragon:'🐉',shark:'🦈',robot:'🤖',ghost:'👻',alien:'👽',clown:'🤡',skull:'💀',poop:'💩',devil:'😈',angel:'😇',cowboy:'🤠',king:'🤴',queen:'👸',ninja:'🥷',pizza:'🍕',burger:'🍔',banana:'🍌',fire:'🔥',star:'⭐',heart:'❤️',money:'💰',crown:'👑',sun:'☀️',moon:'🌙',rainbow:'🌈',flower:'🌸',tree:'🌳',ball:'⚽',duck:'🦆',chicken:'🐔',penguin:'🐧',snake:'🐍'};
   const PF='(?:profile )?(?:pictures?|pics?|photos?|avatars?|icons?|pfps?)';let q,who=null,w=null;
   if((q=l.match(new RegExp('^(.+?) (?:turns? into|becomes?|is|are|changes? (?:in)?to|as) (?:an? |the )?([a-z]+)(?: emoji)? (?:in|on|at) (?:the |his |her |their |my )?(?:[a-z]+ )?'+PF+'(?: on [a-z]+)?$')))){who=q[1];w=q[2]}
   else if((q=l.match(new RegExp("^(?:make |set |change |turn )?(.+?)(?:'s|s'|’s)? (?:whatcraude |whatscraude |insta(?:craude)? |instagram |whatsapp )?"+PF+'(?: on [a-z]+)? (?:is|are|becomes?|turns? into|to|into|=|as|with) (?:an? |the )?([a-z]+)(?: emoji)?$')))){who=q[1];w=q[2]}
   if(who&&w&&EM[w]){who=enFix(who.replace(/^(the|a|an|my) /,'').trim());const k=/^(i|me|my|myself)$/.test(who)?'você':who;setup.push("rn.foto("+JSON.stringify(k)+",'"+EM[w]+"');");setup.push("rn.msg('🖼️ "+k.replace(/'/g,'')+" agora é "+EM[w]+" nas fotos de perfil');");continue}}
  // "X is a bear", "turn X into a cat", "make X giant", "X is red", "X goes 500 km/h": X = kaique, eu, ou qualquer coisa do jogo (procura ao vivo)
  {const AN={bear:'bear',bears:'bear',panda:'panda',pandas:'panda',cat:'cat',cats:'cat',kitten:'cat',dog:'dog',dogs:'dog',puppy:'dog',pig:'pig',pigs:'pig',frog:'frog',frogs:'frog',fox:'fox',foxes:'fox',rabbit:'rabbit',bunny:'rabbit',rabbits:'rabbit',robot:'robot',robots:'robot',human:'',normal:'',person:''};
   const CL={red:0xff2a2a,blue:0x2a6bff,green:0x2aff5a,yellow:0xffe02a,pink:0xff3ec8,purple:0x9a3cff,orange:0xff8a2a,black:0x111111,white:0xf4f4f4,gold:0xffc83c,cyan:0x3cf0ff,gray:0x888888,grey:0x888888,brown:0x6b4423};
   let tgt=null,act=null;let q;
   if((q=l.match(/^(?:turn|transform|change) (.+?) (?:into|to) (?:an? )?([a-z]+)$/))||(q=l.match(/^make (.+?) (?:an? )([a-z]+)$/))||(q=l.match(/^(.+?) (?:is|are|becomes?|turns? into) (?:an? )?([a-z]+)$/))||(q=l.match(/^(i) am (?:an? )?([a-z]+)$/))){
    const w=q[2];if(w in AN)act={an:AN[w]};else if(w in CL)act={cor:CL[w]};else if(/^(giant|huge|big|gigantic)$/.test(w))act={tam:n||4};else if(/^(tiny|small|mini|little)$/.test(w))act={tam:n||.3};if(act)tgt=q[1]}
   if(!act&&(q=l.match(/^make (.+?) (giant|huge|big|tiny|small)(?: \S+)?$/))){tgt=q[1];act={tam:/tiny|small/.test(q[2])?(n||.3):(n||4)}}
   if(!act&&(q=l.match(/^(.+?) (?:goes|go|runs?|drives?) (?:at )?\S+ ?(km|mph)/))&&!/^(all |the |every )?(cars?|vehicles?|bikes?|i|me)$/.test(q[1])&&n){tgt=q[1];act={vel:/mph/.test(l)?n*1.609:n}}
   if(act&&tgt){tgt=enFix(tgt.replace(/^(the|a|an|my) /,'').trim());const isMe=/^(i|me|myself|my character|player|the player)$/.test(tgt),isKq=/kaique/.test(tgt);
    if((isMe||isKq)&&'an' in act){const who=isKq?'kaique':'eu';setup.push("rn.bicho('"+who+"',"+JSON.stringify(act.an||null)+");");stops.push("rn.bicho('"+who+"',null);");continue}
    if(isMe&&act.tam){setup.push("rn.cmd('"+(act.tam>=1?'gigante':'formiga')+"',"+act.tam+");");stops.push("rn.cmd('normal');");continue}
    const v='f'+tick.length,fn='a'+tick.length,ap='an' in act?"rn.virar(a,"+JSON.stringify(act.an||null)+")":act.cor!=null?"rn.pintar(a,"+act.cor+")":act.tam?"rn.tamanho(a,"+act.tam+")":"rn.velocidadeDe(a,"+act.vel+")";
    setup.push('let '+v+'=0,'+v+'w=0;');
    // procura no jogo ao vivo a cada 1 s (acha também o que outros mods criarem depois)
    tick.push(v+'+=dt;if('+v+'>=1){'+v+'=0;const a=rn.achar('+JSON.stringify(tgt)+');if(a.length){'+ap+';if('+v+'w!==1){'+v+'w=1;rn.msg("🔎 achei "+a.length+" × '+tgt.replace(/"/g,'')+'")}}else if(!'+v+'w){'+v+'w=2;const kb=(window.__rnKB||{})['+JSON.stringify(tgt)+'];rn.msg(kb?"🧠 sei que '+tgt.replace(/"/g,'')+' é "+Object.keys(kb.kinds).join(" + ")+", procurando no jogo…":"🔎 procurando \\"'+tgt.replace(/"/g,'')+'\\" no jogo…")}}');
    if('an' in act)stops.push('rn.virar(rn.achar('+JSON.stringify(tgt)+'),null);');
    continue}}
  // novo código de cheat no telefone: "dial 777 to give me 5000 money", "cheat code 4040 makes me giant", "when i dial 911 go home"
  {const q=l.match(/^(?:when i (?:dial|call|type)|dial|call|(?:new )?(?:cheat )?code|cheat|number) ([0-9#*]{2,12})\b[ ,:]*(?:to|=|gives?|makes?|and|then|for|will)?\s*(.*)$/);
   if(q){let a=enAct(q[2]);if(!a&&/giant|huge|big/.test(q[2]))a="rn.cmd('gigante',"+(enNums(q[2])[0]||4)+");";if(!a&&/tiny|small/.test(q[2]))a="rn.cmd('formiga',.3);";if(!a&&/normal|reset/.test(q[2]))a="rn.cmd('normal');";if(!a&&/chaos/.test(q[2]))a="rn.cmd('caos');";if(!a&&/disco/.test(q[2]))a="rn.cmd('disco');";
    const an=q[2].match(/(?:into|an?) (bear|panda|cat|dog|pig|frog|fox|rabbit|robot)s?\b/);if(!a&&an)a="rn.bicho('eu','"+an[1]+"');";
    if(a){keys.push("rn.codigo('"+q[1]+"',()=>{"+a+"},"+JSON.stringify('🧩 '+raw)+");");continue}}}
  let m=l.match(/^(?:when|if|whenever) i (?:press|hit|push) (?:the )?(?:key )?([a-z0-9])\b[ ,]*(?:then )?(?:,)?(.*)$/)||l.match(/^press (?:the )?(?:key )?([a-z0-9])\b (?:to|and|for|=)? ?(.*)$/);
  if(m){const a=enAct(m[2]);if(a){keys.push("rn.tecla('"+m[1]+"',()=>{"+a+"});");continue}}
  m=l.match(/^every (\d[\d.,]*|[a-z]+) ?(seconds?|secs?|s|minutes?|mins?)\b[ ,]*(.*)$/);
  if(m){const k=enNums(m[1])[0]||1,sec=/^m/.test(m[2])?k*60:k,a=enAct(m[3]);if(a){const v='t'+tick.length;setup.push('let '+v+'=0;');tick.push(v+'+=dt;if('+v+'>='+sec+'){'+v+'=0;'+a+'}');continue}}
  if(/\b(cars?|vehicles?|bikes?|motorcycles?)\b/.test(l)&&(/km|mph|speed|fast|reach|go|top/.test(l))&&n){let k=/mph/.test(l)?n*1.609:n;
   car={max:k,rate:/slow|long|a lot|lots|gradual/.test(l)?.2:/instant|quick|fast(er)? accel|rapid/.test(l)?1.2:k>2000?.35:0};if(k>2000)ghostCar=true;fuel=fuel||k>2000;ok=true}
  if(/infinite (fuel|gas|gasoline|battery)|unlimited (fuel|gas)|never run out/.test(l)){fuel=true;ok=true}
  if(/\b(i|me|player|character|guy|man|run|walk)\b/.test(l)&&/(km|speed|fast|run)/.test(l)&&!/\bcars?\b/.test(l)&&(n||/very fast|super fast|super speed/.test(l))){setup.push('rn.velocidade('+(n||300)+');');stops.push('rn.velocidade(0);');ok=true}
  if(/fire|flame|burn|rocket/.test(l)&&/\b(legs?|feet|foot|shoes?)\b/.test(l)&&!/press|every/.test(l)){fx.add('🦵');ok=true}
  else for(const[r,e]of EN_PW)if(r.test(l)&&!/press|every/.test(l)){fx.add(e);ok=true}
  if(/(keep|freeze|lock|hold|never change)\b.*\b(gas|fuel|gasoline|battery|tank)/.test(l)||/(gas|fuel|battery)\b.*\b(frozen|always|forever|never (?:go(?:es)? down|drops?|changes?))/.test(l)){tick.length;setup.push('rn.gasCongelado(true);');ok=true}
  if(/(give|add|get|spawn)\b.*(money|cash|dollars?|reais|coins)/.test(l)&&n&&!ok){setup.push('rn.grana('+n+');');ok=true}
  if(/no police|police (is )?(off|never|disabled|blind)|never wanted|ignore (the )?police|police can'?t/.test(l)){tick.push('if(rn.estrelas())rn.estrelas(0);');ok=true}
  else if(/always (\d|five|max)/.test(l)&&/star|wanted/.test(l)){tick.push('if(rn.estrelas()<'+Math.min(5,n||5)+')rn.estrelas('+Math.min(5,n||5)+');');ok=true}
  else if(/stars?|wanted level/.test(l)&&n!=null&&!ok){setup.push('rn.estrelas('+Math.min(5,n)+');');ok=true}
  if(!ok&&/giant|huge|big/.test(l)){setup.push("rn.cmd('gigante',"+(n||4)+');');stops.push("rn.cmd('normal');");ok=true}
  if(!ok&&/tiny|small|\bant\b/.test(l)){setup.push("rn.cmd('formiga',"+(n||.3)+');');stops.push("rn.cmd('normal');");ok=true}
  if(!ok&&/slow motion|slow ?mo/.test(l)){setup.push("rn.cmd('tempo',.3);");stops.push("rn.cmd('tempo',1);");ok=true}
  if(!ok&&/^time\b|fast forward|speed up time/.test(l)){setup.push("rn.cmd('tempo',"+(n||2)+');');stops.push("rn.cmd('tempo',1);");ok=true}
  if(!ok)for(const w of['disco','mirror','drunk','chaos'])if(l.indexOf(w)>=0){setup.push("rn.cmd('"+{disco:'disco',mirror:'espelho',drunk:'bebado',chaos:'caos'}[w]+"');");stops.push("rn.cmd('normal');");ok=true}
  if(!ok&&/car rain|rain of cars|raining cars|cars? fall/.test(l)){setup.push("rn.cmd('chuva',"+(n||500)+');');ok=true}
  if(!ok&&/(falling )?(cubes?|box(es)?|balls?|spheres?)/.test(l)){const ball=/ball|sphere/.test(l),v='cb'+setup.length;setup.push('let '+v+'=[];rn.tecla("k",()=>{'+v+'.forEach(rn.tirar);'+v+'=[];});');
   tick.push('if(Math.random()<dt*6&&'+v+'.length<'+Math.min(400,n||80)+'){const p=rn.pos(),o=rn.'+(ball?'bola':'cubo')+'(p.x+(Math.random()-.5)*30,25,p.z+(Math.random()-.5)*30,[0xff3ec8,0x3cf0ff,0x7dff5c,0xffd23f][Math.random()*4|0],'+(ball?'.4+Math.random()*.8':'.5+Math.random()')+');o.userData.v=0;'+v+'.push(o)}for(const o of '+v+'){if(o.position.y>.6){o.userData.v-=20*dt;o.position.y=Math.max(.6,o.position.y+o.userData.v*dt)}o.rotation.y+=dt}');ok=true}
  if(!ok&&/teleport (me )?home|go home|send me home/.test(l)){setup.push('rn.casa();');ok=true}
  if(!ok){const q=l.match(/(?:say|show|message|text|write)[^"“']*["“'](.+?)["”']/i);if(q){setup.push('rn.msg('+JSON.stringify(raw.match(/["“'](.+?)["”']/)[1])+');');ok=true}}
  if(!ok){const o=RW.get(raw);if(o)RF.add(raw);const src=o?o.src:raw,c=o?o.left:(OPT.no2?[]:enRe(raw));if(c.length){const nx=c[0];RW.set(nx,{src,left:c.slice(1)});lines.splice(lines.indexOf(raw,0)+1,0,nx);continue}bad.push(src)}}
 for(const[k,o]of RW)if(!RF.has(k))a2.push(o.src+'  →  '+k);
 if(fx.size){setup.push("rn.poder('"+[...fx].join('')+"');");stops.push("rn.poder('');")}
 let js='// MOD DEFINITIVO gerado de "'+name+'.txt" (permanent mods). Edita o .txt, não este arquivo: ele é refeito sozinho.\n'+L0.map(l=>'//   '+l).join('\n')+'\n'+(a2.length?'// ALGORITMO 2 entendeu assim:\n'+a2.map(l=>'//   '+l).join('\n')+'\n':'');
 if(car){js+='const MAX='+(car.max/3.6)+',RATE='+car.rate+',GH='+ghostCar+';let cur=null,o=null;\nfunction volta(){if(!cur)return;cur.max=o.max;cur.acc=o.acc;cur.tankKm=o.tank;cur.ghost=false;if(cur.v.length()>o.max)cur.v.setLength(o.max);cur=null}\n';
  tick.push('{const c=rn.carro();if(c!==cur){volta();if(c){cur=c;o={max:c.max,acc:c.acc,tank:c.tankKm}}}if(c){const v=Math.abs(c.fwd());c.max=MAX;c.acc=RATE?Math.max(o.acc,v*RATE):Math.max(o.acc,MAX/5);'+(fuel?'c.tankKm=1e15;c.fu=1;':'')+'if(GH){c.ghost=v>170;if(c.ghost){const m=rn.mapa(),w=m.x1-m.x0,h=m.z1-m.z0;let j=false;if(c.p.x<m.x0||c.p.x>m.x1){c.p.x=m.x0+((c.p.x-m.x0)%w+w)%w;j=true}if(c.p.y<m.z0||c.p.y>m.z1){c.p.y=m.z0+((c.p.y-m.z0)%h+h)%h;j=true}if(j||v>400)rn.cam()}}}}');stops.push('volta();')}
 else if(fuel)tick.push('{const c=rn.carro();if(c)c.fu=1;}');
 js+=setup.join('\n')+'\n';if(tick.length)js+='rn.tick(dt=>{\n'+tick.join('\n')+'\n});\n';js+=keys.join('\n')+'\n';if(stops.length)js+='rn.aoParar(()=>{'+stops.join('')+'});\n';
 if(bad.length)js+='// NÃO ENTENDI:\n'+bad.map(b=>'//   '+b).join('\n')+'\nrn.msg('+JSON.stringify('⚠️ '+name+': não entendi '+bad.length+' linha(s), olha o .js')+');\n';
 js+='rn.msg('+JSON.stringify('🧩 '+name+' ligado')+');\n';return{js,bad:bad.length,ok:L0.length-bad.length,a2:a2.length,badL:bad}}
window.__enMod=enMod;
// ===== IA LOCAL (aba "Local AIs" do launcher). Ordem pedida pelo dono:
// alg 1 + 2 sozinhos -> se falhar: ALGORITMO 3 (acha no log o que é compatível com a ordem) -> E5 (tradutor/corretor: escolhe a frase do log)
// -> alg 1 -> (teste do Qwen, se ligado nas settings do launcher) -> alg 2 -> Qwen escreve o código -> (teste do Qwen)
const RNV=(()=>{const AN=['bear','panda','cat','dog','pig','frog','fox','rabbit','robot'],CO=['red','blue','green','yellow','pink','purple','orange','black','white','gold','cyan','gray','brown'],
 EM=['car','motorcycle','truck','bus','police','taxi','rocket','plane','cat','dog','bear','panda','pig','frog','fox','rabbit','monkey','lion','tiger','cow','horse','unicorn','dragon','shark','robot','ghost','alien','clown','skull','poop','devil','angel','cowboy','king','queen','ninja','pizza','burger','banana','fire','star','heart','money','crown','sun','moon','rainbow','flower','tree','ball','duck','chicken','penguin','snake'],
 ACT=['give me N money','teleport home','make me giant','make me tiny','no police','5 stars','boost','stop the car','normal','jump forward N meters','car rain','falling cubes','say "T"'],
 FX=['disco','mirror','drunk','chaos','car rain','falling cubes','falling balls','infinite fuel','fire trail','lightning','super jump','teleport home','every 1 seconds no police','every 10 seconds give me N money','cars go N km/h','i run at N km/h','say "T"'];
 const P=[];const add=(t,c)=>P.push({t,c});
 for(const w of['W','i'])for(const a of AN)add(w==='i'?'i am a '+a:'W is a '+a,'animal');
 for(const e of EM)add("W's profile picture is a "+e,'profile picture');
 for(const c of CO)add('W is '+c,'color');add('cars are COLOR','color');
 add('make W giant','size');add('make W tiny','size');add('W goes N km/h','speed');
 for(const f of FX)add(f,'effect');for(const a of ACT){add('when i press K '+a,'key');add('every N seconds '+a,'timer')}
 const API='rn.msg(t) rn.pos()->{x,z,yaw} rn.tp(x,z) rn.casa() rn.grana(n) rn.estrelas(n) rn.velocidade(kmh) rn.carro() rn.carros() rn.cmd(name,arg) name gigante|formiga|normal|disco|espelho|bebado|caos|chuva rn.tick(dt=>{}) rn.tecla(k,fn) rn.aoParar(fn) rn.cubo(x,y,z,cor,tam) rn.bola(x,y,z,cor,tam) rn.tirar(o) rn.bicho(who,animal) rn.achar(name) rn.virar(list,animal) rn.pintar(list,0xRRGGBB) rn.tamanho(list,n) rn.velocidadeDe(list,kmh) rn.foto(who,emoji) rn.codigo(num,fn,desc)';
 const words=new Set();for(const p of P)for(const w of p.t.toLowerCase().match(/[a-z]+/g)||[])if(w.length>2&&!/^(the|and|make|every|when|press|seconds|give|picture|profile)$/.test(w))words.add(w);
 return{P,AN,CO,EM,API,words:[...words],log:()=>'NEON ROUTE - what the mod algorithms understand (W = kaique, i, or anything in the game; N = number; K = key; T = text)\r\n\r\n'+P.map(p=>'['+p.c+'] '+p.t).join('\r\n')+'\r\n\r\nJS API (mods run as new Function("rn",code)):\r\n'+API.replace(/ rn\./g,'\r\nrn.')+'\r\n'}})();
// ALGORITMO 3: o que do log é compatível com a ordem (só isso vai pras IAs). Nada compatível = 0 pras IAs.
function enAlg3(line,map){let l=enPT(line);if(map)for(const k in map)l=l.replace(new RegExp('\\b'+k+'\\b','g'),map[k]);
 const ST=/^(kaique|turns?|into|becomes?|make|profile|pictures?|photos?|pfps?|avatars?|icons?|every|seconds?|minutes?|press|when|key|give|the|and|for|with|that|this|you|want|are|is|am|my|me|i|all|cars?|goes?|go|at|km|mph|nas|nos|das|dos|que|uma|para|pra|com|muito|bem|quero|mais|todo|todos|sempre|vez|vezes)$/;
 const tk=l.match(/[a-z]+/g)||[],known=[],unk=[];for(const t of tk){if(ST.test(t))continue;let hit=RNV.words.includes(t)?t:null;if(!hit&&t.length>4)hit=RNV.words.find(w=>Math.abs(w.length-t.length)<2&&enLev(w,t)<=1)||null;if(hit)known.push(hit);else if(t.length>2)unk.push(t)}
 const cat=new Set();if(/\b(profile|pictures?|photos?|pfps?|avatars?|icons?)\b/.test(l))cat.add('profile picture');if(/\b(giant|huge|big|tiny|small)\b/.test(l))cat.add('size');if(/\b(km|mph|speed)\b/.test(l))cat.add('speed');if(/\b(press|key)\b/.test(l))cat.add('key');if(/\bevery\b/.test(l))cat.add('timer');
 const who=/\bkaique\b/.test(l)?'kaique':/\b(i|me|my|myself)\b/.test(l)?'me':/\b(cars|vehicles|traffic)\b/.test(l)?'cars':'kaique',N=(l.match(/\d[\d.,]*/)||[])[0]||'1000',K=(l.match(/\b(?:press|key|tecla) ([a-z0-9])\b/)||[])[1]||'k',T=(String(line).match(/["“'](.+?)["”']/)||[])[1]||'hi';
 const fill=t=>t.replace(/\bW\b/g,who==='me'?'i':who).replace(/^i is /,'i am ').replace(/^make i /,'make me ').replace(/^i's /,'my ').replace(/^cars is /,'cars are ').replace(/^cars's /,"kaique's ").replace(/\bN\b/g,N).replace(/\bK\b/,K).replace(/"T"/,JSON.stringify(T)).replace(/COLOR/,'red');
 const hasW=p=>known.some(w=>new RegExp('\\b'+w+'\\b').test(p.t.toLowerCase()));
 const cats=[...cat].filter(c=>c!=='key'&&c!=='timer'),inCat=p=>cats.includes(p.c)||((cat.has('key')&&p.c==='key')||(cat.has('timer')&&p.c==='timer'));
 let P=RNV.P.filter(p=>(p.c!=='profile picture'||cat.has('profile picture'))&&(known.length?hasW(p)&&(!cat.size||inCat(p)||!RNV.P.some(q=>hasW(q)&&inCat(q))):cats.length&&inCat(p)));
 const cand=P.map(p=>({t:fill(p.t),c:p.c}));
 return{l,known,unk,cat:[...cat],cand}}
const AIS={cache:null,q:null,vec:new Map()};
async function aiIO(){const D=window.RNDesk&&window.RNDesk.ai;if(!D)return null;D.loc=D.has('runtime/rnai.js');
 if(D.loc&&!window.RNAI){const u=D.url('runtime/rnai.js');await new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
 if(!AIS.cache)try{AIS.cache=JSON.parse(D.text('cache.json')||'{}')}catch(e){AIS.cache={}}try{D.write('what-the-algorithms-understand.txt',RNV.log())}catch(e){}
 if(D.loc)await window.RNAI.init({read:async p=>D.read(p),url:async p=>D.url(p)});return D}
// 🌐 IA ONLINE (modo leve, opcional nas settings do launcher; as chaves ficam só no launcher, o jogo nunca vê). Manda só a ordem + a parte do log.
async function aiOnline(D,line,A){if(!D.on||!D.on())return null;const L=(A.cand.length?A.cand.map(c=>c.t):RNV.P.filter(p=>!A.cat.length||A.cat.includes(p.c)).map(p=>p.t)).slice(0,120);
 const prompt=AI_SYS+'Rewrite the player order as ONE line from LIST (W=name, N=number, K=key, T=text). If nothing in LIST fits, write JavaScript using API instead. Reply with only that line or only the code.\nLIST:\n'+L.join('\n')+'\nAPI: '+RNV.API+'\nORDER: '+line;
 let r;try{r=await D.online(prompt)}catch(e){return null}if(r&&r.needKey&&!AIS.askedKey){AIS.askedKey=1;try{aiKeyPopup(D,r.needKey)}catch(e){}}if(!r||!r.text)return null;let t=String(r.text).replace(/^[\s\S]*?```(?:javascript|js)?\s*([\s\S]*?)```[\s\S]*$/,'$1').trim();
 const ph=t.split('\n')[0].trim().replace(/^["'`]|["'`]$/g,'');if(!/\brn\.|[;{}=]|=>/.test(t)&&ph.length<140&&enMod(ph,'x').ok)return{how:'net',ph,sc:r.prov};
 try{new Function('rn',t)}catch(e){return null}if(/\brn\./.test(t))return{how:'qwen',code:t,prov:r.prov};return null}
async function aiVec(ts){const need=ts.filter(t=>!AIS.vec.has(t));for(let i=0;i<need.length;i+=32){const v=await window.RNAI.embed(need.slice(i,i+32));need.slice(i,i+32).forEach((t,j)=>AIS.vec.set(t,v[j]))}return ts.map(t=>AIS.vec.get(t))}
const aiDot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
const AI_SYS='This is for a video game. The player will never read your answer, so use as few tokens as possible: no greetings, no explanations, no markdown. ';
// Qwen local: 3B (WebGPU, mais esperto) se instalado e a GPU deixar; senão 0.5B (CPU)
function qwPick(D){const B='onnx-community/Qwen2.5-Coder-',b3=B+'3B-Instruct',b05=B+'0.5B-Instruct';if(D.has('models/'+b3+'/config.json')&&navigator.gpu&&!AIS.no3)return window.RNAI_QWC={id:b3,dtype:'q4f16',device:'webgpu',ext:true};if(D.has('models/'+b05+'/config.json'))return window.RNAI_QWC={id:b05,dtype:'int8',device:'wasm'};return null}
async function qwChat(D,m,n){const c=qwPick(D);if(!c)return null;try{return await window.RNAI.chat(m,n)}catch(e){if(c.device==='webgpu'){AIS.no3=1;if(qwPick(D))return await window.RNAI.chat(m,n)}throw e}}
// 🤖 irmão BOT conversa com a Qwen local (3B se tiver; senão 0.5B). Sem IA instalada: o BOT usa respostas prontas.
window.__rnBotTalk=async(t,pt)=>{const D=await aiIO();if(!D||!D.loc||!qwPick(D))return null;const sys='You are BOT, the player\'s younger sibling in the night-city driving game Neon Route. Your mom is sick and you both help her. Reply in '+(pt?'Brazilian Portuguese slang':'casual English')+', ONE short friendly sentence, max 15 words, no quotes.';
 const r=await qwChat(D,[{role:'system',content:sys},{role:'user',content:String(t).slice(0,200)}],40);return r?String(r).replace(/^["'\s]+|["'\s]+$/g,''):null};
async function aiQwenOK(D,order,what){if(!qwPick(D))return null;
 const a=await qwChat(D,[{role:'system',content:AI_SYS+'Answer only y or n.'},{role:'user',content:'Order: '+order+'\n'+what+'\nDoes it do the order? y or n'}],2);return /^\s*y/i.test(a)}
// uma linha que o 1 e o 2 não entenderam
async function aiLine(D,line,test){const ck=line.trim().toLowerCase();if(AIS.cache[ck])return AIS.cache[ck];
 let A=enAlg3(line);
 // E5 tradutor de palavra: palavra que o algoritmo não conhece -> palavra do log mais parecida (só se ganhar com folga)
 if(A.unk.length&&D.loc){const W=RNV.words,vw=await aiVec(W),vu=await aiVec(A.unk),map={};A.unk.forEach((u,i)=>{const sc=vw.map(v=>aiDot(v,vu[i]));const o=sc.map((s,j)=>[s,j]).sort((a,b)=>b[0]-a[0]);if(o[0][0]>=.88&&o[0][0]-o[1][0]>=.01)map[u]=W[o[0][1]]});if(Object.keys(map).length)A=enAlg3(line,map);A.map=map}
 if(!A.known.length&&!A.cat.length)return{how:'none'};/* algoritmo 3: nada do log combina = 0 pras IAs */
 {const n=await aiOnline(D,line,A);if(n)return AIS.cache[ck]=n}
 if(!D.loc)return{how:'none'};
 // E5 corretor: escolhe a frase do log mais parecida com a ordem
 const [vl]=await aiVec([A.l]),vc=A.cand.length?await aiVec(A.cand.map(c=>c.t)):[];const best=A.cand.map((c,i)=>[aiDot(vl,vc[i]),c.t]).sort((a,b)=>b[0]-a[0]).slice(0,3);
 for(const[sc,ph]of best){if(sc<.8)break;const r1=enMod(ph,'x',{no2:true});if(r1.ok){if(test){const q=await aiQwenOK(D,line,'Means: '+ph);if(q===null)return{how:'needqwen',ph};if(!q)continue}return AIS.cache[ck]={how:'e5',ph,sc:+sc.toFixed(3)}}
  const r2=enMod(ph,'x');if(r2.ok)return AIS.cache[ck]={how:'e5+2',ph,sc:+sc.toFixed(3)}}
 // Qwen escreve o código (só com a parte compatível do log)
 if(!qwPick(D))return{how:'none'};
 const ctx=(A.cand.length?A.cand:RNV.P.filter(p=>A.cat.includes(p.c)).map(p=>({t:p.t}))).slice(0,12).map(c=>c.t).join('; ')||'kaique is a bear; make me giant';
 let code=await qwChat(D,[{role:'system',content:AI_SYS+'Output only JavaScript. If you cannot, output ".". The code runs as new Function("rn",code). API: '+RNV.API},{role:'user',content:'Similar orders the game knows: '+ctx+'\nWrite code for: '+A.l}],160);
 console.log('IA qwen:',String(code).slice(0,400));code=String(code).replace(/^[\s\S]*?```(?:javascript|js)?\s*([\s\S]*?)```[\s\S]*$/,'$1').trim();
 try{new Function('rn',code)}catch(e){code=''}if(!code||code==='.'||!/\brn\./.test(code)){/* às vezes o Qwen devolve a ordem em inglês em vez de código: manda pro algoritmo 1 + 2 */const ph=String(code||'').split('\n')[0].trim();if(ph.length>3&&ph.length<120&&enMod(ph,'x').ok)return AIS.cache[ck]={how:'e5+2',ph,sc:0};return{how:'none'}}
 if(test){const q=await aiQwenOK(D,line,'Code: '+code);console.log('IA teste:',q);if(q===false)return{how:'none'}}
 return AIS.cache[ck]={how:'qwen',code}}
// mod inteiro: só mexe nas linhas que o 1 e o 2 não entenderam
async function aiFixMod(src,nm,r0){const D=await aiIO().catch(e=>null);if(!D||!r0.badL||!r0.badL.length)return r0;const test=!!(D.test&&D.test());
 const lines=src.split(/\r?\n/),rep=new Map(),codes=[],notes=[];let need=0;
 for(const b of r0.badL){let a;try{a=await aiLine(D,b,test)}catch(e){console.error('IA',e);continue}
  if(a.how==='e5'||a.how==='e5+2'||a.how==='net'){rep.set(b,a.ph);notes.push(b+'  →  '+a.ph+(a.how==='net'?' (🌐 '+a.sc+')':' (E5 '+a.sc+')'))}else if(a.how==='qwen'){codes.push('// '+(a.prov?'🌐 '+a.prov:'Qwen')+': '+b+'\ntry{\n'+a.code+'\n}catch(e){rn.msg("🤖 "+e.message)}');notes.push(b+'  →  código do '+(a.prov?'🌐 '+a.prov:'Qwen'))}else if(a.how==='needqwen')need++}
 try{D.write('cache.json',JSON.stringify(AIS.cache))}catch(e){}
 // terminou: solta os modelos da memória (RAM/VRAM/CPU livres pro jogo)
 try{window.RNAI&&window.RNAI.free&&window.RNAI.free()}catch(e){}AIS.vec.clear();
 if(need)aiPopup(nm);if(!rep.size&&!codes.length)return r0;
 let txt=src;for(const[b,ph]of rep)txt=txt.split(b).join(ph);const r=enMod(txt,nm);
 let js=r.js.replace(/\nrn\.msg\("⚠️[^\n]*\n/,'\n');js='// 🤖 IA (local E5/Qwen ou 🌐 online) entendeu assim (pode ter bug):\n'+notes.map(n=>'//   '+n).join('\n')+'\n'+js;
 if(codes.length)js=js.replace(/(rn\.msg\("🧩[^\n]*\n)$/,codes.join('\n')+'\n$1');return{js,ok:r.ok+codes.length,bad:Math.max(0,r.bad-codes.length),a2:r.a2,ai:notes.length}}
function aiPopup(nm){const EN=(window.RN_LANG||localStorage.getItem('rotaNeon.lang'))==='en';const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#0009;font:15px system-ui;color:#fff';
 d.innerHTML='<div style="background:#160c2a;border:2px solid #ff3ec8;border-radius:14px;padding:18px 22px;max-width:420px;box-shadow:0 0 24px #ff3ec8"><b>🤖 '+(EN?'AI needed for mod "':'IA necessária pro mod "')+String(nm).replace(/</g,'')+'"</b><p>'+(EN?'To use this mod, open the launcher → Local AIs, select Qwen, click Download selected AI and install.':'Pra usar esse mod, abre o launcher → Local AIs, marca o Qwen, clica em Download selected AI e instala.')+'</p><button style="background:#ff3ec8;border:0;border-radius:8px;padding:8px 18px;color:#fff;font-weight:700;cursor:pointer">OK</button></div>';
 d.querySelector('button').onclick=()=>d.remove();document.body.appendChild(d)}
// popup: IA online que pede chave -> nome + link OFICIAL (o launcher abre no navegador; o link é fixo lá)
function aiKeyPopup(D,id){const EN=(window.RN_LANG||localStorage.getItem('rotaNeon.lang'))==='en',N={openrouter:'OpenRouter (Qwen Coder 32B)'}[id]||id;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#0009;font:15px system-ui;color:#fff';
 d.innerHTML='<div style="background:#160c2a;border:2px solid #2de2ff;border-radius:14px;padding:18px 22px;max-width:440px;box-shadow:0 0 24px #2de2ff"><b>🌐 '+N+'</b><p>'+(EN?'This free AI needs a free key (login). Log in on the official page, create a key and paste it in the launcher → ⚙ Settings → OpenRouter key. Until then the game uses Pollinations (no login).':'Essa IA grátis precisa de uma chave grátis (login). Faz login na página oficial, cria a chave e cola no launcher → ⚙ Settings → OpenRouter key. Até lá o jogo usa o Pollinations (sem login).')+'</p><div style="display:flex;gap:8px"><button data-a="1" style="background:#2de2ff;border:0;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer">'+(EN?'Open login page':'Abrir página de login')+'</button><button style="background:#333;color:#fff;border:0;border-radius:8px;padding:8px 14px;cursor:pointer">'+(EN?'Later':'Depois')+'</button></div></div>';
 d.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.a)D.login(id);d.remove()});document.body.appendChild(d)}
window.__rnAI={fixMod:aiFixMod,alg3:enAlg3,vocab:RNV};

let mdKeys=new Map();// 🧠 base de conhecimento do algoritmo: aprende nomes pelo que eles fazem no jogo (contato = WhatCraude/contatos, npc = responde a ações)
const KB=(()=>{try{return JSON.parse(localStorage.getItem('rotaNeon.kb')||'{}')}catch(e){return{}}})();let kbT=0;
window.__rnLearn=(name,kind,trait)=>{const k=String(name||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/^@/,'').replace(/[_.]/g,' ').replace(/\s*\(.*\)$/,'').trim();if(!k)return;const e=KB[k]||(KB[k]={name:String(name),kinds:{},traits:{},first:Date.now(),n:0});e.kinds[kind]=1;if(trait)e.traits[trait]=(e.traits[trait]||0)+1;e.last=Date.now();e.n++;clearTimeout(kbT);kbT=setTimeout(()=>{try{localStorage.setItem('rotaNeon.kb',JSON.stringify(KB))}catch(e){}},1500)};
window.__rnKB=KB;
function kbScan(){const L=window.__rnLearn,F=window.__rnFM;try{L('kaique','contact','posts on InstaCraude as @kaique_motos');for(const c of(window.__rnCity?window.__rnCity():[]))L(c,'contact','city contact (phone)');for(const a of(window.__rnKAPP||[]))L(a.nome,'app',a.desc);for(const[c,g]of[['moru','Morube Dance / Travessia do Moru (rabbit)'],['bolt','Super Fighters (fox)'],['nino','Nino: Caminho de Casa (cat)'],['tatu','Tatu Turbo (armadillo)']]){L(c,'game',g);L(c,'character','lives inside a mini-game, not in the city')}
 if(F&&F.modWorld){const w=F.modWorld();for(const c of w.kaiqueCars||[])L(c,'car','Kaique showcase car');for(const c of w.gameplayCars||[])L(c,'car','your GAMEPLAY mod car');for(const c of w.cheats||[])L(c.split(' ')[0],'cheat',c);for(const m of w.mods||[])L(m.replace(/\.js$/i,''),'mod','running mod');for(const a of w.animals||[])L(a,'animal','can turn kaique/you into it');for(const x of w.stores||[])L(x,'world','store in the city');for(const x of w.maps||[])L(x,'map','extra land from maps folder');for(const x of w.play||[])L(x,'play','Neon Station game')}}catch(e){}}
function kbText(){const out=['ROTA NEON KNOWLEDGE (pre-log for the mod algorithm)','Each name: true/false flags (npc, contact, character, game, app, car, cheat, mod, animal), what it does (traits), and a mod idea.\r\nnpc = reacts to actions in the city (run over, call, message). contact = in WhatCraude or phone contacts.',''];
 const KK=['npc','contact','character','game','play','app','car','cheat','mod','animal','world','map'];
 for(const k of Object.keys(KB).sort()){const e=KB[k],ks=Object.keys(e.kinds);const fl=KK.map(x=>x+'='+(ks.includes(x)?'true':'false')).join(' ');e.flags=Object.fromEntries(KK.map(x=>[x,ks.includes(x)]));const both=ks.includes('npc')&&ks.includes('contact');out.push(k+': '+fl+(both?' (NPC + CONTACT)':'')+(ks.includes('character')&&!ks.includes('npc')?' (tried run over / call / message: not in the city, so npc=false)':'')+' | '+Object.keys(e.traits).slice(0,6).join('; ')+(ks.includes('car')?' | try: "'+k+' is a pig"':k==='kaique'?' | try: "kaique is a bear"':''))}return out.join('\r\n')+'\r\n'}
// 🎮 game logs: só quando o jogo E o Gerenciador de Mods (.exe) estão abertos (ele escreve exdata/gerenciador-vivo.json a cada 5 s)
const GL={on:false,q:[],qm:[],last:{},t:0,pk:0,pkT:0};
// banco de dados do VANILLA: o que o jogo normal consegue fazer. Passou disso = anormal -> algoritmo decide se foi mod ou o jogo
const VAN={car:64,bike:56,foot:14,carMax:64,wanted:5,cashJump:20000};
window.__rnObsM=(t)=>{if(!GL.on)return;GL.qm.push(new Date().toTimeString().slice(0,8)+'  '+t);if(GL.qm.length>400)GL.qm.splice(0,100)};
setInterval(()=>{if(!GL.on)return;try{const F=window.__rnFM;if(!F||!F._st)return;const st=F._st();if(st.spd>GL.pk){GL.pk=st.spd;GL.pkS=st}}catch(e){}},250);
// algoritmo: anormal? vê poder do personagem, carro de mod, velocidade do carro mudada, mods rodando que mexem nisso
function glWho(st,kind){const w=[];if(kind==='spd'){if(st.pwk>0&&!st.car)w.push('character power '+st.pwk+' km/h');if(st.gp)w.push('GAMEPLAY car "'+st.gp+'"');if(st.car&&!st.gp&&st.vmax>VAN.carMax*1.05)w.push('car top speed changed to '+Math.round(st.vmax*3.6)+' km/h')}
 const ms=(st.mods||[]).map(m=>m.replace(/\.js$/i,''));if(ms.length)w.push('mods on: '+ms.join(', '));return w.length?'[mod: '+w.join('; ')+']':null}
window.__rnObs=(t)=>{if(!GL.on)return;GL.q.push(new Date().toTimeString().slice(0,8)+'  '+t);if(GL.q.length>400)GL.q.splice(0,100)};
{const L0=window.__rnLearn;window.__rnLearn=(n,k,tr)=>{L0(n,k,tr);if(!tr)return;/* lista de apps/jogos/cheats: so 1x PRA SEMPRE (game logs/_catalogo.json guarda o que ja foi); depois so o que for novo */if(n==='pedestrian'&&/run over/.test(tr)){window.__rnObs('player ran over a pedestrian');return}if(n==='kaique'&&/races you/.test(tr)){window.__rnObs('race with Kaique started '+tr.replace('races you',''));return}if(!GL.on)return;(GL.cat=GL.cat||new Map()).set(n+'|'+k+'|'+tr,n+' ('+k+'): '+tr)}}
// pastas em ingles (update grande): move o conteudo das pastas antigas pras novas, uma vez
const RN_OLD=[['mods definitivos','permanent mods'],['mods save','mod saves']];let rnMigP=null;
async function rnCp(a,b){for await(const [n,h] of a.entries()){try{if(h.kind==='directory'){await rnCp(h,await b.getDirectoryHandle(n,{create:true}))}else{let ex=false;try{await b.getFileHandle(n);ex=true}catch(e){}if(!ex){const w=await(await b.getFileHandle(n,{create:true})).createWritable();await w.write(await h.getFile());await w.close()}}}catch(e){}}}
function rnMig(root){if(!root)return Promise.resolve();if(!rnMigP)rnMigP=(async()=>{for(const [o,n] of RN_OLD){try{const od=await root.getDirectoryHandle(o);const nd=await root.getDirectoryHandle(n,{create:true});await rnCp(od,nd);await root.removeEntry(o,{recursive:true})}catch(e){}}})();return rnMigP}
async function glTick(root){await rnMig(root);try{const ex=await root.getDirectoryHandle('exdata',{create:true});await rnTxt(ex,'jogo-vivo.json',JSON.stringify({t:Date.now()}));let mg=null;try{mg=JSON.parse(await(await(await ex.getFileHandle('gerenciador-vivo.json')).getFile()).text())}catch(e){}
 const was=GL.on;GL.on=!!(mg&&Date.now()-mg.t<15000&&mg.glog!==false);if(GL.on&&!was)window.__rnObs('--- game + mod manager open: observing (only real things; anything a mod caused goes to game logs/mods) ---');
 const F=window.__rnFM;if(GL.on&&F&&F._st){const st=F._st(),L=GL.last;if(L.wanted!=null&&st.wanted!==L.wanted)window.__rnObs(st.wanted>L.wanted?'police: wanted level up to '+st.wanted+' stars ('+st.pol+' cops chasing)':st.wanted?'police: wanted level down to '+st.wanted:'police: lost the player, chase over');
  if(L.cash!=null&&Math.abs(st.cash-L.cash)>=50){const d=st.cash-L.cash,t='money: '+(d>0?'+':'')+d+' (now '+st.cash+')',who=Math.abs(d)>VAN.cashJump?glWho(st,'cash'):null;who?window.__rnObsM(who+' '+t+' - more than the normal game gives at once'):window.__rnObs(t)}
  {const S=GL.pkS||st,pk=GL.pk,lim=S.car?(S.bike?VAN.bike:VAN.car):VAN.foot,kmh=Math.round(pk*3.6);if(pk>lim*1.1){const who=glWho(S,'spd'),t='speed: '+kmh+' km/h '+(S.car?(S.bike?'on a bike':'in a car'):'on foot')+' (normal game max ~'+Math.round(lim*3.6)+' km/h)';who?window.__rnObsM(who+' '+t):window.__rnObs('[vanilla, unusual] '+t+' - no mod/power active: crash or ramp physics')}else if(kmh>=150&&kmh>(L.top||0)+20){L.top=kmh;window.__rnObs('speed: real top speed so far '+kmh+' km/h')}GL.pk=0;GL.pkS=null}try{const w=F.modWorld();if(L.wx&&w.weather!==L.wx)window.__rnObs('weather: '+L.wx+' -> '+w.weather);L.wx=w.weather;if(L.mods&&w.mods.join()!==L.mods)window.__rnObsM('[mod] mods turned on (just mod settings, NOT something the player did): '+(w.mods.join(', ')||'none'));L.mods=w.mods.join()}catch(e){}L.wanted=st.wanted;L.cash=st.cash}
 if(GL.cat&&GL.cat.size){try{const gd0=await root.getDirectoryHandle('game logs',{create:true});if(!GL.catS){GL.catS=new Set();try{for(const k of JSON.parse(await(await(await gd0.getFileHandle('_catalogo.json')).getFile()).text()))GL.catS.add(k)}catch(e){}}let nw=0;const t0=new Date().toTimeString().slice(0,8)+'  ';for(const[k,l]of GL.cat)if(!GL.catS.has(k)){GL.catS.add(k);GL.q.push(t0+l);nw++}GL.cat.clear();if(nw)await rnTxt(gd0,'_catalogo.json',JSON.stringify([...GL.catS]))}catch(e){}}
 if(GL.q.length||GL.qm.length){const gd=await root.getDirectoryHandle('game logs',{create:true}),tmp=await gd.getDirectoryHandle('_tmp',{create:true}),T=Date.now();if(GL.q.length)await rnTxt(tmp,T+'.tmp',GL.q.join('\r\n')+'\r\n');if(GL.qm.length)await rnTxt(tmp,T+'.mod.tmp',GL.qm.join('\r\n')+'\r\n');GL.qm=[];if(Date.now()-(GL.cap||0)>6e4){GL.cap=Date.now();for(const dn of['game logs','mod saves'])try{const d=await root.getDirectoryHandle(dn),fs=[];let tot=0;for await(const[n,h]of d.entries()){if(h.kind!=='file')continue;const f=await h.getFile();tot+=f.size;if(!/^(knowledge\.(json|txt)|log\.txt|world\.txt|gas\.json|_catalogo\.json)$/i.test(n))fs.push([n,f.size,f.lastModified])}fs.sort((a,b)=>a[2]-b[2]);for(const[n,sz]of fs){if(tot<=500*1048576)break;try{await d.removeEntry(n);tot-=sz}catch(e){}}}catch(e){}}GL.q=[]}}catch(e){}}
let mdSaveT=0;
// "mods save": guarda cada pedido .txt (com data) + log.txt em inglês descrevendo todos os mods e world.txt com o que existe no jogo
async function mdSaveLog(root){if(Date.now()-mdSaveT<3e4)return;mdSaveT=Date.now();const F=window.__rnFM;try{const sv=await root.getDirectoryHandle('mod saves',{create:true});const L=['ROTA NEON MODS LOG ('+new Date().toISOString()+')','Every mod the game knows, described in English.','These are only what each mod file SAYS it does (its settings). NOT things the player did. Real events are in the "game logs" folder.',''];
 try{const m2=await root.getDirectoryHandle('mods 2');for await(const[n,h]of m2.entries()){if(h.kind!=='file'||!/\.js$/i.test(n))continue;const t=await(await h.getFile()).text();const desc=t.split(/\r?\n/).filter(x=>/^\s*\/\//.test(x)).slice(0,4).map(x=>x.replace(/^\s*\/\/\s?/,'')).join(' ').slice(0,300);L.push('[mods 2] '+n+(F&&F.modList&&F.modList().includes(n)?' (RUNNING)':'')+': '+(desc||'script mod'))}}catch(e){}
 try{const dd=await root.getDirectoryHandle('permanent mods');for await(const[n,h]of dd.entries()){if(h.kind!=='file'||!/\.txt$/i.test(n)||/^(leia|readme)\.txt$/i.test(n))continue;const t=await(await h.getFile()).text();L.push('[permanent mods] '+n+' (mod text, not real events): '+t.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).join(' | ').slice(0,400))}}catch(e){}
 await rnTxt(sv,'log.txt',L.join('\r\n')+'\r\n');
 try{kbScan();const kt=kbText();await rnTxt(sv,'knowledge.json',JSON.stringify(KB));await rnTxt(sv,'knowledge.txt',kt)}catch(e){}
 try{const g=F&&F.gasFreeze?F.gasFreeze():null;if(g&&Object.keys(g).length)await rnTxt(sv,'gas.json',JSON.stringify(g))}catch(e){}
 if(F&&F.modWorld){const w=F.modWorld(),W=['ROTA NEON WORLD (what the mod algorithm can see)',''];for(const k in w)W.push(k+': '+(w[k]||[]).join(', '));await rnTxt(sv,'world.txt',W.join('\r\n')+'\r\n')}}catch(e){}}

async function mdLoad(root){await rnMig(root);try{const dd=await root.getDirectoryHandle('permanent mods',{create:true}),md=await root.getDirectoryHandle('mods 2',{create:true});await m2OffRead(md);
 try{await dd.getFileHandle('LEIA.txt')}catch(e){await rnTxt(dd,'LEIA.txt',MD_TXT.replace(/\r?\n/g,'\r\n'));await rnTxt(dd,'exemplo flash.txt','i run at 900 km/h\r\nfire trail\r\nlightning\r\nsuper jump\r\nwhen i press j jump forward 60 meters\r\nsay "FLASH MODE"\r\n')}
 let on=!M2OFF();/* mods sempre ligados: so o atalho Vanilla Game desliga */const seen=new Set();
 for await(const[n,h]of dd.entries()){if(h.kind!=='file'||!/\.txt$/i.test(n)||/^(leia|readme)\.txt$/i.test(n))continue;const nm=n.replace(/\.txt$/i,'').trim();seen.add(nm);const f=await h.getFile(),k=f.size+':'+f.lastModified;if(mdKeys.get(nm)===k)continue;
  const first=!mdKeys.has(nm);mdKeys.set(nm,k);const out=nm+' (definitivo).js';{let off=m2Off.has(out.toLowerCase());try{await md.getFileHandle(out+'.off');off=true}catch(e){}if(off)continue}let old='';try{old=await(await(await md.getFileHandle(out)).getFile()).text()}catch(e){}
  const src=await f.text(),r0=enMod(src,nm),r=(r0.bad&&window.RNDesk&&window.RNDesk.ai)?await aiFixMod(src,nm,r0).catch(e=>(console.error(e),r0)):r0;if(r.js!==old){await rnTxt(md,out,r.js);try{const sv=await root.getDirectoryHandle('mod saves',{create:true}),d=new Date(),ts=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0');await rnTxt(sv,nm+' '+ts+'.txt',src);mdSaveT=0}catch(e){}if(window.__rnFM&&window.__rnFM.toast)window.__rnFM.toast('📜 '+nm+': '+r.ok+' ordem(ns) viraram mod'+(r.bad?' · '+r.bad+' não entendi':'')+(on?'':' · liga com "Jogar com mods.bat"'))}else if(first){}}
 for(const nm of[...mdKeys.keys()])if(!seen.has(nm)){mdKeys.delete(nm);try{await md.removeEntry(nm+' (definitivo).js')}catch(e){}}}catch(e){}}
// pacote de mods do "Gerenciador de Mods.exe" (exdata/mods-pack.json): guardado no navegador e rodado assim que entra no modo livre
let m2Pack=null,m2Booted=0;
async function m2PackRead(root){try{const ex=await root.getDirectoryHandle('exdata',{create:true});const f=await(await ex.getFileHandle('mods-pack.json')).getFile();const p=JSON.parse(await f.text());if(p&&p.v){m2Pack=p;await bkPut('m2pack',p)}}catch(e){}}
async function m2Boot(){const F=window.__rnFM;if(!F||!F.modRun||M2OFF())return;if(!m2Pack)m2Pack=await bkGet('m2pack');const p=m2Pack;if(!p)return;let n=0;
 for(const k in p.js||{}){const it=p.js[k];m2Keys.set(k,it.key);F.modRun(k,it.code);n++}
 if(n&&F.toast)F.toast('🧩 '+n+' mod(s) pré-carregado(s)')}
setInterval(async()=>{if(!m2Booted&&state==='free'&&window.__rnFM&&window.__rnFM.modRun){m2Booted=1;try{if(BK.root&&BK.ok)try{const sv=await BK.root.getDirectoryHandle('mod saves');const kb=JSON.parse(await(await(await sv.getFileHandle('knowledge.json')).getFile()).text());for(const k in kb)if(!KB[k])KB[k]=kb[k]}catch(e){}if(BK.root&&BK.ok)try{const sv=await BK.root.getDirectoryHandle('mod saves');window.__rnFM.gasFreeze(JSON.parse(await(await(await sv.getFileHandle('gas.json')).getFile()).text()))}catch(e){}if(BK.root&&BK.ok&&(await BK.root.queryPermission({mode:'readwrite'}))==='granted'){await m2PackRead(BK.root);if(m2Pack){let lg=false;try{await(await BK.root.getDirectoryHandle('mods 2')).getFileHandle('ligado.txt');lg=true}catch(e){}m2Pack.on=true}}await m2Boot()}catch(e){}}
 if(pwBusy||state!=='free'||!BK.root||!BK.ok||document.hidden)return;pwBusy=1;try{if((await BK.root.queryPermission({mode:'readwrite'}))==='granted'){await pwLoad(BK.root);await mdLoad(BK.root);await m2Load(BK.root);await mdSaveLog(BK.root);if(Date.now()-GL.t>5000){GL.t=Date.now();await glTick(BK.root)}}}catch(e){}pwBusy=0},2000);
window.poder=(fx,kmh)=>{const ic=PW_ICONS.filter(e=>String(fx||'').indexOf(e)>=0).join('');window.__rnMods.pw=(ic||kmh)?{kmh:Math.min(5000,+kmh||0),fx:ic}:null;return window.__rnMods.pw?'🦸 '+ic+(kmh?' '+kmh+' km/h':''):'🦸 sem poderes'};
// launcher na pasta: baixa o mais novo do GitHub, apaga launcher/carregador velhos (dados nunca), poe o desinstalador junto
const LN_NAME='Rota Neon Full.html',LN_BAT='Desinstalar Rota Neon.bat',PGS=['https://sobt-games.github.io/neon-route/','https://craudeeee.github.io/neon-route/'];let PG=PGS[0];
async function lnFetch(f){const ac=new AbortController();setTimeout(()=>ac.abort(),5000);let r=null;for(const b of PGS){try{r=await fetch(b+f+'?t='+Date.now(),{cache:'no-store',signal:ac.signal});if(r.ok){PG=b;break}}catch(e){if(ac.signal.aborted)throw e}}if(!r||!r.ok)throw new Error(r?r.status:'net');return r.text()}
async function lnFolder(la){if(!navigator.onLine)return;try{const t=await lnFetch('carregador.html');let old='';try{old=await(await(await la.getFileHandle(LN_NAME)).getFile()).text()}catch(e){}if(t!==old)await rnTxt(la,LN_NAME,t);
  for await(const[n,h]of la.entries())if(h.kind==='file'&&n!==LN_NAME&&n!==LN_BAT&&/\.html?$/i.test(n)&&/carregador|launcher|rota ?neon/i.test(n))try{await la.removeEntry(n)}catch(e){}
  for(const[f,nm]of[['desinstalar.bat',LN_BAT],['updater.bat','updater.bat']])try{const bt=(await lnFetch(f)).replace(/\r?\n/g,'\r\n');let ob='';try{ob=await(await(await la.getFileHandle(nm)).getFile()).text()}catch(e){}if(bt!==ob)await rnTxt(la,nm,bt)}catch(e){}
  const BCPU='powershell -NoProfile -WindowStyle Hidden -Command "$p=@(Get-CimInstance Win32_Processor);@{m=$p[0].Name.Trim();c=($p|Measure-Object NumberOfCores -Sum).Sum;t=($p|Measure-Object NumberOfLogicalProcessors -Sum).Sum}|ConvertTo-Json -Compress|Set-Content -Encoding UTF8 -Path \'%~dp0..\\exdata\\cpu.json\'" >nul 2>&1\r\n',B1='@echo off\r\nchcp 65001 >nul\r\nif not exist "%~dp0..\\mods 2" mkdir "%~dp0..\\mods 2"\r\necho ligado> "%~dp0..\\mods 2\\ligado.txt"\r\n'+BCPU+'start "" "%~dp0'+LN_NAME+'"\r\n',B2='@echo off\r\nchcp 65001 >nul\r\ndel "%~dp0..\\mods 2\\ligado.txt" 2>nul\r\n'+BCPU+'start "" "%~dp0'+LN_NAME+'"\r\n';
  await rnTxt(la,'Jogar com mods.bat',B1);await rnTxt(la,'Jogar sem mods.bat',B2);
  await rnTxt(la,'LEIA.txt','Abre o "'+LN_NAME+'" desta pasta pra jogar. Ele se atualiza sozinho pelo GitHub (launcher v5+).\r\n"updater.bat" atualiza na mao: baixa o launcher novo e instala por cima (so troca se o download der certo), apaga os temporarios (gas), dados ficam.\r\n"'+LN_BAT+'" DESINSTALA TUDO: apaga exdata (save), mods, maps, GAMEPLAY e launcher. Pede pra digitar APAGAR antes.\r\n"Jogar com mods.bat" liga os mods .js da pasta "mods 2" e abre o jogo. "Jogar sem mods.bat" desliga e abre.\r\n')}catch(e){}}
// launcher velho (v1-v4 nao se atualizam): oferece trocar o arquivo que ele abriu pelo v5
function lnOld(){try{if(window.RNDesk)return false;return location.protocol==='file:'&&!/(index|jogo)\.html?$/i.test(location.pathname)&&!sessionStorage.getItem('rotaNeon.launcher')}catch(e){return false}}
function lnDlg(){const path=decodeURIComponent(location.pathname).replace(/^\/([A-Za-z]:)/,'$1').replace(/\//g,'\\'),name=path.split('\\').pop()||LN_NAME;
 const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(5,0,15,.8)';
 d.innerHTML=`<div style="background:#1a0a3a;border:2px solid #3cf0ff;border-radius:18px;padding:18px;width:min(380px,90vw);color:#fff;font:600 14px system-ui;text-align:center"><b style="font-size:20px">🔄 Launcher v5</b><p style="opacity:.8">Teu launcher é velho e não se atualiza. O v5 se atualiza sozinho pelo GitHub pra sempre.</p><p style="opacity:.8">Clica, escolhe <b>este arquivo</b> e substitui:<br><code style="font-size:11px;word-break:break-all;color:#3cf0ff">${path.replace(/</g,'')}</code></p><button class="ln1 mini">💾 Substituir launcher</button> <button class="ln2 mini">⬇️ Baixar</button> <button class="ln3 mini">✖</button><p class="ln4" style="min-height:18px;color:#8ff9ff"></p></div>`;
 document.body.appendChild(d);const q=c=>d.querySelector('.'+c),say=t=>q('ln4').textContent=t;q('ln3').onclick=()=>d.remove();
 const get=async()=>{say('⏳ Baixando do GitHub…');return lnFetch('carregador.html')};
 q('ln1').onclick=async()=>{if(!window.showSaveFilePicker){q('ln2').onclick();return}try{const t=await get();const h=await showSaveFilePicker({suggestedName:name,types:[{description:'Launcher Rota Neon',accept:{'text/html':['.html']}}]});const w=await h.createWritable();await w.write(t);await w.close();say('✅ Pronto! Fecha e abre o launcher de novo.');$('bLn').remove()}catch(e){say(e&&e.name==='AbortError'?'':'❌ Não deu ('+(e&&e.message||e)+'). Usa ⬇️ Baixar.')}};
 q('ln2').onclick=async()=>{try{const t=await get();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/html'}));a.download=LN_NAME;document.body.appendChild(a);a.click();a.remove();say('✅ Baixado na pasta Downloads. Usa ele no lugar do velho.')}catch(e){say('❌ Sem internet?')}}}
if(FULL&&lnOld())setTimeout(()=>{const r=$('bQuit');if(!r||$('bLn'))return;const b=document.createElement('button');b.id='bLn';b.className='mini';b.textContent='🔄 Launcher v5';b.style.cssText='background:#ff3ec8;color:#fff';b.onclick=lnDlg;r.after(b)},300);
// pasta engine (dos .bat do basicao): nao precisa mais, o WebGL 1.0 agora e opcao no menu. Apaga so o que o jogo criou
async function engChk(root){try{const en=await root.getDirectoryHandle('engine');for(const n of['Jogar basicao (WebGL 1.0).bat','Jogar normal (WebGL 2.0).bat','LEIA.txt','webgl1.txt'])try{await en.removeEntry(n)}catch(e){}try{await root.removeEntry('engine')}catch(e){}}catch(e){}}
async function rnFolders(){if(!BK.root||!BK.ok)return;try{if((await BK.root.queryPermission({mode:'readwrite'}))!=='granted')return}catch(e){return}
 await rnMig(BK.root);try{const md=await BK.root.getDirectoryHandle('mods',{create:true}),mp=await BK.root.getDirectoryHandle('maps',{create:true}),la=await BK.root.getDirectoryHandle('launcher',{create:true});
  await rnTxt(md,'ids.txt',MOD_IDS);await rnTxt(mp,'LEIA.txt',MAP_TXT);engChk(BK.root);cpuFromFolder(BK.root);
  for(const k in MODS.img)delete MODS.img[k];
  for await(const[n,h]of md.entries()){if(h.kind!=='file'||!/\.png$/i.test(n))continue;const f=await h.getFile();const u=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(f)});MODS.img[n.replace(/\.png$/i,'').trim().toLowerCase().replace(/\s+/g,' ')]=u}
  await bkPut('mods',{img:{...MODS.img}});
  const maps={};for await(const[n,h]of mp.entries()){if(h.kind!=='file'||!/\.json$/i.test(n))continue;const k=n.replace(/\.json$/i,'').trim().toLowerCase().replace(/\s+/g,' ');try{maps[k]=JSON.parse(await(await h.getFile()).text())}catch(e){}}
  for(const k in window.__rnMods.maps)delete window.__rnMods.maps[k];Object.assign(window.__rnMods.maps,maps);await bkPut('maps',maps);
  await gpLoad(BK.root);pwKey=null;await pwLoad(BK.root);
  // launcher: baixa o carregador mais novo do site e guarda na pasta (o carregador se atualiza sozinho)
  await lnFolder(la);
 }catch(e){}}
window.__gpCar=gpCar;
async function mapConv(){const i=document.createElement('input');i.type='file';i.accept='image/png,image/*';i.onchange=async()=>{const f=i.files[0];if(!f)return;const im=new Image();im.src=URL.createObjectURL(f);await im.decode().catch(()=>{});
  if(Math.min(im.naturalWidth,im.naturalHeight)<600)return bkMsg('PNG pequeno demais: precisa de no mínimo 600p ('+im.naturalWidth+'x'+im.naturalHeight+')');
  const W=96,H=Math.max(24,Math.min(140,Math.round(96*im.naturalHeight/im.naturalWidth))),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,W,H);const px=g.getImageData(0,0,W,H).data;let t='';const col=[];
  for(let k=0;k<W*H;k++){const r=px[k*4]/255,gg=px[k*4+1]/255,b=px[k*4+2]/255,a=px[k*4+3]/255,l=.3*r+.59*gg+.11*b;const R8=px[k*4],G8=px[k*4+1],B8=px[k*4+2];let ty='b';if(a<.3)ty='-';else if(R8>=90&&R8<=185&&G8<70&&B8>=200)ty='c';else if(G8>=225&&R8<90&&B8<90)ty='w';else if(Math.abs(R8-128)<14&&Math.abs(G8-128)<14&&Math.abs(B8-128)<14)ty='s';else if(l<.12)ty='r';else if(b>r+.12&&b>gg+.05)ty='a';else if(gg>r+.1&&gg>b+.05)ty='p';t+=ty;col.push(((px[k*4]<<16)|(px[k*4+1]<<8)|px[k*4+2]).toString(16).padStart(6,'0'))}
  // marcadores: quadrado vermelho puro (#FF0000) = posto ⛽ · rosa puro (#FF00FF) = petshop 🐾 (o emoji pode ficar por cima)
  const fc=document.createElement('canvas');fc.width=im.naturalWidth;fc.height=im.naturalHeight;const fg=fc.getContext('2d');fg.drawImage(im,0,0);const fp=fg.getImageData(0,0,fc.width,fc.height).data,cntF=new Uint32Array(W*H),cntP=new Uint32Array(W*H);
  for(let y=0;y<fc.height;y+=2)for(let x=0;x<fc.width;x+=2){const q=(y*fc.width+x)*4,r=fp[q],g2=fp[q+1],b=fp[q+2];if(fp[q+3]<200)continue;const cI=Math.min(W-1,x*W/fc.width|0)+Math.min(H-1,y*H/fc.height|0)*W;if(r>235&&g2<25&&b<25)cntF[cI]++;else if(r>235&&g2<25&&b>235)cntP[cI]++}
  const per=(fc.width/W)*(fc.height/H)/4,marks=[];const blob=(cnt,k)=>{const seen=new Uint8Array(W*H);for(let n=0;n<W*H;n++){if(seen[n]||cnt[n]<per*.15)continue;const st=[n];seen[n]=1;let sx=0,sy=0,c=0;while(st.length){const m=st.pop();const mx=m%W,my=m/W|0;sx+=mx;sy+=my;c++;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const ax=mx+dx,ay=my+dy;if(ax<0||ay<0||ax>=W||ay>=H)continue;const a2=ay*W+ax;if(!seen[a2]&&cnt[a2]>=per*.15){seen[a2]=1;st.push(a2)}}}marks.push({k,i:Math.round(sx/c),j:Math.round(sy/c)})}};
  blob(cntF,'fuel');blob(cntP,'pet');let tt=t.split('');for(const mk of marks){const R=mk.k==='fuel'?8:3;for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const ax=mk.i+x,ay=mk.j+y;if(ax>=0&&ay>=0&&ax<W&&ay<H)tt[ay*W+ax]='-'}}t=tt.join('');
  const M={v:1,w:W,h:H,t,col,marks,src:f.name};let slot=(prompt('Onde colocar o mapa? Digita:\nmap = substitui a cidade toda\nmap 1 = substitui a ilha\nmap 2 = adiciona terra nova ao norte da ilha\nmap 3 = adiciona terra nova ao sul da ilha\nmap 4 = adiciona terra nova a leste da ilha','map 1')||'').trim().toLowerCase().replace(/\s+/g,' ');if(!['map','map 1','map 2','map 3','map 4'].includes(slot))return bkMsg('Cancelado.');
  window.__rnMods.maps[slot]=M;const mm=await bkGet('maps')||{};mm[slot]=M;await bkPut('maps',mm);
  let saved=false;if(BK.root){await bkPerm(true);try{const mp=await BK.root.getDirectoryHandle('maps',{create:true});await rnTxt(mp,slot+'.json',JSON.stringify(M));saved=true}catch(e){}}
  if(!saved){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(M)],{type:'application/json'}));a.download=slot+'.json';a.click()}
  bkMsg('🗺️ '+slot+' pronto ('+W+'x'+H+') · ⛽ '+marks.filter(m=>m.k==='fuel').length+' · 🐾 '+marks.filter(m=>m.k==='pet').length+'! Entra no modo livre.')};i.click()}
$('bBk').onclick=bkPanel;
// Fechar: salva tudo (exdata), apaga os temporarios (exdata/gás) e solta a memoria do jogo (RAM) antes de sair
$('bQuit').onclick=async()=>{const b=$('bQuit');b.textContent='⏳ Salvando…';BK.closing=1;try{await bkWrite(true)}catch(e){}try{await gasClean()}catch(e){}exLeave();window.__rnNoAsk=1;
 document.body.innerHTML='<div style="position:fixed;inset:0;display:grid;place-items:center;background:#0b0418;color:#fff;font:700 20px system-ui;text-align:center">✅ Tudo salvo e temporários apagados.<br><span style="opacity:.7;font-size:15px">Memória do jogo liberada. Pode fechar a aba.</span></div>';
 try{window.close()}catch(e){}setTimeout(()=>{try{location.replace('about:blank')}catch(e){}},1500)};
(async()=>{try{modsFromCache()}catch(e){}try{BK.ex=(await bkGet('exOnly'))?1:0;if(window.RNDesk){BK.root=RNDesk.root();BK.h=await BK.root.getDirectoryHandle('exdata',{create:true});BK.ok=true;bkAfterPerm()}else{BK.root=await bkGet('root');BK.h=await bkGet('dir');if(BK.h&&await bkPerm(false))bkAfterPerm()}}catch(e){}if(FULL&&!HOT)bootSplash();if(HOT)setTimeout(startFree,50);
 const ask=async()=>{removeEventListener('pointerdown',ask,true);removeEventListener('keydown',ask,true);if(BK.h&&!BK.ok&&await bkPerm(true))bkAfterPerm()};addEventListener('pointerdown',ask,true);addEventListener('keydown',ask,true);
 setInterval(()=>{bkWrite(false);gasTmp()},30000);addEventListener('beforeunload',e=>{BK.closing=1;bkWrite(false);gasClean();if(!window.__rnNoAsk){e.preventDefault();e.returnValue='Você pode perder dados não salvos. Usa o botão 🚪 Fechar do menu.'}});addEventListener('visibilitychange',()=>{if(document.hidden)bkWrite(false)});addEventListener('pagehide',exLeave)})();
/* ---------- Updates (jogo 5.2 / OS 2.1): automatico no boot (liga/desliga) ou pelo botao, sem fechar o jogo ---------- */
window.RN_BUILD={game:'8.5',os:'2.2',ph:'91951b0bba31',ch:'da1ca5c5a874'};
let PGU=PGS[0];const RNU={info:null,lnCode:null,lnV:null};
const autoUpd=()=>{try{return localStorage.getItem('rotaNeon.autoUpd')!=='0'}catch(e){return true}};
function updDB(){return new Promise((ok,no)=>{const r=indexedDB.open('rotaNeonUpd',1);r.onupgradeneeded=()=>r.result.createObjectStore('g');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function updPut(k,v){const d=await updDB();return new Promise((ok,no)=>{const t=d.transaction('g','readwrite');t.objectStore('g').put(v,k);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
const viaLauncher=()=>{try{return!!sessionStorage.getItem('rotaNeon.launcher')||lnOld()}catch(e){return false}};
async function updCheck(){const ac=new AbortController();setTimeout(()=>ac.abort(),6000);let info=null;for(const b of PGS){try{const r=await fetch(b+'versao.json?t='+Date.now(),{cache:'no-store',signal:ac.signal});if(r.ok){info=await r.json();PGU=b;break}}catch(e){if(ac.signal.aborted)throw e}}if(!info)throw new Error('versao.json');RNU.info=info;const B=window.RN_BUILD,it=[];
 if(info.ch&&info.ch!==B.ch)it.push({k:'jogo',t:(L===TX.pt?'Jogo ':'Game ')+(info.game||info.v)});
 if(info.ph&&info.ph!==B.ph)it.push({k:'celular',t:'OS '+(info.os||'?')});
 RNU.lnCode=null;let lv='';try{lv=sessionStorage.getItem('rotaNeon.launcher')||''}catch(e){}
 if(lv){try{const t=await(await fetch(PGU+'carregador.js?t='+Date.now(),{cache:'no-store'})).text();const m=t.match(/const LV='([^']+)'/);if(m&&m[1]!==lv){RNU.lnCode=t;RNU.lnV=m[1];it.push({k:'launcher',t:'v'+m[1]})}}catch(e){}}
 return{items:it,via:viaLauncher(),info}}
async function updApply(onP){const info=RNU.info;if(!info)throw new Error('verifica primeiro');const B=window.RN_BUILD;onP=onP||(()=>{});
 if((info.ch&&info.ch!==B.ch)||(info.ph&&info.ph!==B.ph)){let r=null;for(const b of[PGU,PGU,...PGS.filter(x=>x!==PGU),'https://raw.githubusercontent.com/sobt-games/neon-route/main/','https://raw.githubusercontent.com/CRAUDEEEE/neon-route/main/']){try{r=await fetch(b+info.file+(b===PGU?'?v='+encodeURIComponent(info.v)+'&t='+Date.now():''),{cache:'no-store'});if(r.ok)break}catch(e){}r=null;await new Promise(z=>setTimeout(z,1500))}if(!r)throw new Error('sem conexão com o GitHub');
  const tot=info.size||0,rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;if(tot)onP(Math.min(.97,n/tot*.97),'Baixando… '+(n/1048576).toFixed(1)+' / '+(tot/1048576).toFixed(1)+' MB')}
  const buf=new Uint8Array(n);let o=0;for(const p of parts){buf.set(p,o);o+=p.length}onP(.98,'Instalando…');
  if(info.sha256){const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',buf))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h!==info.sha256)throw new Error('arquivo corrompido, tenta de novo')}
  await updPut('game',{v:info.v,html:new TextDecoder().decode(buf)})}
 if(RNU.lnCode){await updPut('loader',{code:RNU.lnCode,t:Date.now()});await updPut('loaderPin',{v:RNU.lnV,code:RNU.lnCode})}
 onP(1,'Reiniciando…');await hotRestart()}
async function hotRestart(){let fr=null,st=null;if(state==='free'&&FM){try{st=FM.hotState&&FM.hotState()}catch(e){}try{fr=FM.snap&&FM.snap()}catch(e){}}
 try{if(st)localStorage.setItem('rnHotTmp',JSON.stringify(st));sessionStorage.setItem('rnHot','1');if(fr)sessionStorage.setItem('rnHotFrame',fr)}catch(e){}
 if(fr){const im=document.createElement('img');im.src=fr;im.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:99999';document.body.appendChild(im)}
 try{await bkWrite(true)}catch(e){}window.__rnNoAsk=1;location.reload()}
window.__rnUpd={check:updCheck,apply:updApply,auto:autoUpd};
// launcher (1.10+): updates go through the launcher (background download, install only when the player asks)
if(window.RNDesk&&RNDesk.upd){const PT=()=>L===TX.pt;window.__rnUpd={auto:()=>false,
 check:async()=>{const s=await RNDesk.upd.state();const it=[];if(s.pending)it.push({k:'jogo',t:(PT()?'Jogo ':'Game ')+s.pending.game+(PT()?' (já baixado)':' (downloaded)')});else if(s.newer)it.push({k:'jogo',t:(PT()?'Jogo ':'Game ')+s.newer});return{items:it,via:true,info:null}},
 apply:async onP=>{onP=onP||(()=>{});onP(.15,PT()?'Instalando…':'Installing…');const r=await RNDesk.upd.install();if(r&&r.err)throw new Error(r.err);onP(1,PT()?'✅ Instalado! Vale quando abrir o jogo de novo':'✅ Installed! Applies next time you open the game')}}}
// zoeira no console (F12): rotaneon() = 500 carros na casa, S = 5 mil, S de novo = 10 mil, SY = 50 mil, limpar = tira. Nada fica salvo.
{let zN=0;const z=n=>{const F=window.__rnFM;if(!F||!F.zoeira||state!=='free')return'⚠️ Entra no modo livre primeiro';zN=F.zoeira(n);return zN?'🚗 '+zN.toLocaleString('pt-BR')+' carros na tua casa!':'🧹 Casa limpa'};
 window.rotaneon=n=>z(n==null?500:n);const gz=(k,f)=>{try{Object.defineProperty(window,k,{configurable:true,get:f})}catch(e){}};
 gz('S',()=>z(zN<5000?5000:10000));gz('SY',()=>z(50000));gz('limpar',()=>{const F=window.__rnFM;if(F&&F.cz&&state==='free')F.cz('livre');return z(0)});
 const c=(k,a)=>{const F=window.__rnFM;if(!F||!F.cz||state!=='free')return'⚠️ Entra no modo livre primeiro';return F.cz(k,a)};
 for(const k of['preso','gigante','formiga','turbo','caos','grana','estrelas','tempo','chuva','disco','espelho','bebado','normal'])window[k]=a=>c(k,a);
 window.ajuda=()=>{console.log('%c🔥 CÓDIGOS DO ROTA NEON (F12) 🔥','font:900 18px system-ui;color:#ff3ec8');console.table({
  'rotaneon()':'500 carros na casa · S = 5 mil · S = 10 mil · SY = 50 mil · limpar',
  'preso()':'te tranca dentro de casa até rodar: limpar','gigante() / gigante(10)':'teu boneco gigante','formiga()':'teu boneco minúsculo','turbo() / turbo(20)':'carro atual X vezes mais rápido',
  'chuva() / chuva(2000)':'chuva de carros do céu','caos()':'trânsito em velocidade absurda','tempo(0.2) / tempo(3)':'câmera lenta / acelerado',
  'disco()':'cidade piscando todas as cores','espelho()':'mundo espelhado','bebado()':'tela bêbada','grana(999999)':'dinheiro','estrelas(5)':'polícia','normal()':'desfaz o que dá','mods_off() / mods_on()':'desliga TODOS os mods na hora / volta',"poder('🔥⚡🚀', 500)":'poderes no boneco + correr a 500 km/h (poder() desliga)'});return'👆 tudo acima · nada fica salvo'}}
// volta do update: foto do quadro em tela cheia ate o jogo abrir onde tu tava; o tmp some quando tu mexe em qualquer tecla
const HOT=(()=>{let fr=null,st=null;try{fr=sessionStorage.getItem('rnHotFrame');sessionStorage.removeItem('rnHotFrame');sessionStorage.removeItem('rnHot');st=JSON.parse(localStorage.getItem('rnHotTmp')||'null')}catch(e){}
 let ov=null;if(fr){ov=document.createElement('img');ov.src=fr;ov.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:99999;transition:opacity .35s';document.body.appendChild(ov)}
 const off=()=>{if(!ov)return;ov.style.opacity=0;const o=ov;ov=null;setTimeout(()=>o.remove(),400)};
 if(!st){setTimeout(off,300);return null}
 const done=()=>{try{localStorage.removeItem('rnHotTmp')}catch(e){}removeEventListener('keydown',done,true);removeEventListener('pointerdown',done,true)};
 return{st,off,arm(){setTimeout(()=>{addEventListener('keydown',done,true);addEventListener('pointerdown',done,true)},800)}}})();
if(FULL){$('updRow').style.display='';const au=()=>{$('bAU').textContent='🔄 Update auto: '+(autoUpd()?'ON':'OFF')};au();$('bAU').onclick=()=>{try{localStorage.setItem('rotaNeon.autoUpd',autoUpd()?'0':'1')}catch(e){}au()};
 $('bUpd').onclick=async()=>{const b=$('bUpd');b.textContent='⏳ …';try{const r=await updCheck();if(!r.items.length){b.textContent='✅ Atualizado';setTimeout(()=>b.textContent='🔍 Updates',2500);return}
   if(!r.via){b.textContent='⚠️ Abre pelo launcher';setTimeout(()=>b.textContent='🔍 Updates',3000);return}
   b.textContent='⬇️ '+r.items.map(i=>i.k).join(' + ')+' · clica';b.onclick=async()=>{b.onclick=null;try{await updApply((p,t)=>b.textContent=Math.floor(p*100)+'% '+(t||''))}catch(e){b.textContent='❌ '+(e.message||e)}}}catch(e){b.textContent='📵 Sem internet';setTimeout(()=>b.textContent='🔍 Updates',2500)}}}
/* ---------- Tela de boot (5 s): mostra se o save na pasta exdata e a atualizacao pela internet estao funcionando ---------- */
function offBadge(){let b=$('offB');const off=!navigator.onLine||sessionStorage.getItem('rotaNeon.offline')==='1';if(!off){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='offB';b.style.cssText='position:fixed;left:10px;bottom:10px;z-index:70;background:rgba(10,2,26,.8);border:1px solid #ff3ec8;color:#fff;font:800 12px system-ui;padding:6px 10px;border-radius:12px;pointer-events:none';b.textContent='📴 Modo offline';document.body.appendChild(b)}}
addEventListener('online',offBadge);addEventListener('offline',offBadge);setTimeout(offBadge,500);
function bootSplash(){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,rgba(80,20,140,.92),rgba(6,2,18,.97));transition:opacity .6s';
 const row=(id,t)=>`<div style="display:flex;align-items:center;gap:14px;background:rgba(255,255,255,.07);border:1px solid rgba(60,240,255,.35);border-radius:16px;padding:12px 16px;margin:10px 0"><span id="${id}" style="font-size:30px;width:38px;text-align:center">⏳</span><span style="flex:1;text-align:left">${t}</span></div>`;
 d.innerHTML=`<div style="width:min(440px,90vw);color:#fff;font:700 17px system-ui;text-align:center"><div style="font:900 40px system-ui;letter-spacing:3px;color:#ff3ec8;text-shadow:0 0 22px #ff3ec8">ROTA <span style="color:#3cf0ff;text-shadow:0 0 22px #3cf0ff">NEON</span></div><div style="opacity:.7;margin:4px 0 18px;font-size:13px;letter-spacing:4px">FULL · SISTEMA</div>${row('bsA','💾 Save pela pasta <b>exdata</b>')}${row('bsB','🌐 Atualização por internet')}${row('bsC','🚀 Launcher')}<div style="height:6px;background:rgba(255,255,255,.12);border-radius:3px;margin-top:18px;overflow:hidden"><div id="bsP" style="height:100%;width:0;background:linear-gradient(90deg,#3cf0ff,#ff3ec8);transition:width 5s linear"></div></div></div>`;
 document.body.appendChild(d);requestAnimationFrame(()=>requestAnimationFrame(()=>{const p=d.querySelector('#bsP');if(p)p.style.width='100%'}));
 const set=(id,ok)=>{const e=d.querySelector('#'+id);if(e)e.textContent=ok?'✅':'❌'};set('bsA',!!(BK.h&&BK.ok));
 const viaL=!!(window.RNDesk||localStorage.getItem('rotaNeon.loaderV'));if(!viaL||!navigator.onLine)set('bsB',false);else{const ac=new AbortController();setTimeout(()=>ac.abort(),3000);Promise.any(PGS.map(b=>fetch(b+'versao.json?t='+Date.now(),{cache:'no-store',signal:ac.signal}).then(r=>{if(!r.ok)throw 0;return r}))).then(r=>set('bsB',r.ok)).catch(()=>set('bsB',false))}
 {const e=d.querySelector('#bsC');if(e){let L='';try{L=(window.RNDesk&&RNDesk.v)||sessionStorage.getItem('rotaNeon.launcher')||''}catch(x){}const t=L?'v'+L.replace(/\.0$/,''):lnOld()?'v≤4':'—';e.textContent=t;e.style.cssText+=';font:900 17px system-ui;color:'+(L?'#3dff8b':lnOld()?'#ffb03c':'#aaa')}}
 d.onclick=()=>{d.style.opacity=0;setTimeout(()=>d.remove(),600)};setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),600)},5000)}
$('bFree').onclick=startFree;$('fCtlB').onclick=()=>$('fCtl').classList.toggle('hide');$('fJr').onclick=()=>{freeMenu(false);FM&&FM.story&&FM.story('mis')};$('fMp').onclick=()=>{freeMenu(false);FM&&FM.story&&FM.story('mp')};$('fLang').onclick=()=>{const en=L===TX.pt;try{localStorage.setItem('rotaNeon.lang',en?'en':'pt')}catch(e){}L=en?TX.en:TX.pt;document.documentElement.lang=en?'en':'pt-BR';texts()};$('fCont').onclick=()=>freeMenu(false);$('fQuit').onclick=quitFree;$('fMus').onclick=togM;

if(FULL){const e=document.createElement('div');e.textContent='GRA 7 · DEFINITIVE EDITION';e.style.cssText='font:italic 900 clamp(13px,1.6vw,20px) "Arial Black",system-ui,sans-serif;letter-spacing:.12em;color:#ffd23f;text-shadow:0 0 10px #ff8a3c,0 0 24px #ff3ec8;margin:-6px 0 8px';const lg=document.querySelector('#menu .logo');if(lg)lg.after(e)}
/* ---------- Controle (DualSense / qualquer gamepad padrao) — so no Full ---------- */
if(FULL){const PAD={on:0,k:{},cur:null,cx:innerWidth/2,cy:innerHeight/2,b:[],last:0};
 const KC={' ':'Space',Shift:'ShiftLeft',Escape:'Escape',Backspace:'Backspace',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight'};
 const kev=(type,key,rep)=>{const code=KC[key]||('Key'+key.toUpperCase());const t=document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)?document.body:(document.activeElement||document.body);t.dispatchEvent(new KeyboardEvent(type,{key,code,repeat:!!rep,bubbles:true,cancelable:true}))};
 const setK=(key,down)=>{if(!!PAD.k[key]===!!down)return;PAD.k[key]=!!down;kev(down?'keydown':'keyup',key)};
 const cursorMode=()=>{const ph=FM&&FM.phoneOpen&&FM.phoneOpen();if(ph||(FM&&FM.petOpen&&FM.petOpen())||(FM&&FM.storyOpen&&FM.storyOpen()))return true;if(state==='free'){return!$('fMenu').classList.contains('hide')||!$('gfx').classList.contains('hide')}return state==='menu'||!$('gfx').classList.contains('hide')||(typeof userPaused!=='undefined'&&userPaused)};
 function curEl(){if(!PAD.cur){const c=document.createElement('div');c.id='padCur';c.style.cssText='position:fixed;z-index:99999;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:3px solid #fff;background:rgba(60,240,255,.35);box-shadow:0 0 12px #3cf0ff;pointer-events:none;display:none';document.body.appendChild(c);PAD.cur=c}return PAD.cur}
 function tapAt(x,y){const el=document.elementFromPoint(x,y);if(!el)return;const o={bubbles:true,cancelable:true,clientX:x,clientY:y,view:window,pointerId:9,pointerType:'mouse',isPrimary:true,button:0,buttons:1};
  el.dispatchEvent(new PointerEvent('pointerdown',o));el.dispatchEvent(new MouseEvent('mousedown',o));o.buttons=0;el.dispatchEvent(new PointerEvent('pointerup',o));el.dispatchEvent(new MouseEvent('mouseup',o));if(el.tagName==='INPUT'||el.tagName==='SELECT'){el.focus()}el.click()}
 function rumble(ms,s,w){try{for(const gp of navigator.getGamepads()){if(gp&&gp.vibrationActuator&&gp.vibrationActuator.playEffect)gp.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:w})}}catch(e){}}
 window.__padRumble=rumble;
 const oc=sfx.crash;if(oc)sfx.crash=function(){rumble(220,.9,.5);return oc.apply(this,arguments)};
 addEventListener('gamepadconnected',e=>{PAD.on=1;const n=/dualsense|054c.*0ce6|wireless controller/i.test(e.gamepad&&e.gamepad.id||'')?'DualSense':T2('Controle','Controller');padToast('🎮 '+n+' '+T2('conectado','connected'));rumble(160,.4,.6);if(!PAD.raf)PAD.raf=requestAnimationFrame(padLoop)});
 addEventListener('gamepaddisconnected',()=>{padToast('🎮 '+T2('Controle desconectado','Controller disconnected'));for(const k in PAD.k)setK(k,false)});
 function T2(p,e){return L===TX.pt?p:e}
 function padToast(t){let d=$('padToast');if(!d){d=document.createElement('div');d.id='padToast';d.style.cssText='position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:99999;background:rgba(20,8,40,.92);color:#fff;border:1px solid #3cf0ff;border-radius:14px;padding:10px 18px;font:700 15px system-ui,sans-serif;pointer-events:none;transition:opacity .4s';document.body.appendChild(d)}d.textContent=t;d.style.opacity=1;clearTimeout(d._t);d._t=setTimeout(()=>d.style.opacity=0,2600)}
 // botoes (layout padrao): 0 X,1 O,2 quadrado,3 triangulo,4 L1,5 R1,6 L2,7 R2,8 Create,9 Options,10 L3,11 R3,12-15 direcional,16 PS,17 touchpad
 function padLoop(t){PAD.raf=requestAnimationFrame(padLoop);const gps=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const g of gps)if(g&&g.connected){gp=g;break}if(!gp)return;
  const dt=Math.min(.05,(t-(PAD.last||t))/1000);PAD.last=t;const B=i=>!!(gp.buttons[i]&&(gp.buttons[i].pressed||gp.buttons[i].value>.35));const A=i=>{const v=gp.axes[i]||0;return Math.abs(v)<.18?0:v};
  const pb=PAD.b,nb=[];for(let i=0;i<18;i++)nb[i]=B(i);const press=i=>nb[i]&&!pb[i];PAD.b=nb;
  const tvm=FM&&FM.tvFull&&FM.tvFull();
  if(tvm){curEl().style.display='none';for(const k of['w','s','a','d','q'])setK(k,false);
   const dir={ArrowUp:nb[12]||A(1)<-.5,ArrowDown:nb[13]||A(1)>.5,ArrowLeft:nb[14]||A(0)<-.5,ArrowRight:nb[15]||A(0)>.5};PAD.rp=PAD.rp||{};
   for(const k in dir){setK(k,dir[k]);if(dir[k]){PAD.rp[k]=(PAD.rp[k]||0)+dt;if(PAD.rp[k]>.26){PAD.rp[k]-=.07;kev('keydown',k,true)}}else PAD.rp[k]=0}
   setK(' ',nb[0]);setK('Backspace',nb[1]);setK('Shift',nb[2]);setK('z',nb[3]||nb[4]||nb[5]);
   if(press(9)||press(16))kev('keydown','Escape'),kev('keyup','Escape');return}
  for(const k of['Backspace','z'])setK(k,false);
  const cm=cursorMode(),c=curEl(),ph=FM&&FM.phoneOpen&&FM.phoneOpen();if(ph&&!PAD.ph){const sc=document.querySelector('#phone .scr');if(sc){const r=sc.getBoundingClientRect();PAD.cx=r.left+r.width/2;PAD.cy=r.top+r.height/2}}PAD.ph=ph;
  // direcional = setas sempre (corrida, joguinhos do celular)
  setK('ArrowUp',nb[12]);setK('ArrowDown',nb[13]);setK('ArrowLeft',nb[14]||(!cm&&A(0)<-.5));setK('ArrowRight',nb[15]||(!cm&&A(0)>.5));
  if(cm){c.style.display='block';const sp=900*dt;PAD.cx=Math.max(0,Math.min(innerWidth-1,PAD.cx+A(0)*sp));PAD.cy=Math.max(0,Math.min(innerHeight-1,PAD.cy+A(1)*sp));c.style.left=PAD.cx+'px';c.style.top=PAD.cy+'px';
   if(press(0))tapAt(PAD.cx,PAD.cy);if(A(3)){const el=document.elementFromPoint(PAD.cx,PAD.cy);let s=el;while(s&&s!==document.body&&!(s.scrollHeight>s.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(s).overflowY)))s=s.parentElement;if(s&&s!==document.body)s.scrollTop+=A(3)*900*dt}
   setK('w',false);setK('s',false);setK('a',false);setK('d',false);setK(' ',ph&&nb[0]&&false);setK('Shift',false)}
  else{c.style.display='none';
   setK('w',nb[7]||A(1)<-.5);setK('s',nb[6]||A(1)>.5);setK('a',false);setK('d',false);setK(' ',nb[0]);setK('Shift',nb[2]);
   if(state==='free'&&FM&&FM.padLook&&(A(2)||A(3)))FM.padLook(A(2)*700*dt,A(3)*500*dt)}
  if(press(3))kev('keydown','e'),kev('keyup','e');
  if(press(1)){if(ph)kev('keydown','Backspace'),kev('keyup','Backspace');else if(!cm)kev('keydown','h'),kev('keyup','h');else kev('keydown','Escape'),kev('keyup','Escape')}
  setK('q',!cm&&nb[4]);if(press(5)&&!cm)kev('keydown','c'),kev('keyup','c');
  if(press(17)||press(16))kev('keydown','g'),kev('keyup','g');
  if(press(8))kev('keydown','m'),kev('keyup','m');
  if(press(9))kev('keydown','Escape'),kev('keyup','Escape');
  if(press(10)&&!cm)kev('keydown','h'),kev('keyup','h')}
 window.__pad=PAD}
addEventListener('keydown',e=>{if(state!=='free'||!$('gfx').classList.contains('hide'))return;if(e.key==='Escape'&&!$('fMenu').classList.contains('hide')){e.stopImmediatePropagation();freeMenu(false)}},true);

/* ---------- boot ---------- */
if(YT){
 try{audioOn=YT.system.isAudioEnabled();YT.system.onAudioEnabledChange(v=>{audioOn=v;setAudio()})}catch(e){}
 try{YT.system.onPause(sysPause);YT.system.onResume(sysResume)}catch(e){}
}else{
 document.addEventListener('visibilitychange',()=>{document.hidden?sysPause():sysResume()});
}
texts();
async function boot2(){
 try{if(YT)YT.game.firstFrameReady()}catch(e){}
 await Promise.all([load(),lang()]);
 texts();ready=true;const b=$('bPlay');b.disabled=false;b.textContent=L.play;(b.style.display==='none'?$('bFree'):b).focus();
 try{if(YT)YT.game.gameReady()}catch(e){}
}
last=performance.now();raf=requestAnimationFrame(frame);
}
