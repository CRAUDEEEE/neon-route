// NEON STATION: console de mesa embaixo da TV da casa (so no Full)
// Visual proprio (inspirado em console moderno, sem copiar marca nenhuma). Boot diz "4K" (mas roda na resolucao interna do celular).
// Perfis com saves separados. Jogos: GRA (jogavel), Super Morube Dance (3D), Super Fighters (continuar por R$ 10 do jogo), Blocos Neon.
import {makeRunner,makeFighters,SKINS} from './mini.js';
import {makeBlocks} from './blocks.js';
import {makeBlue,makePizza,makeRacha,makeDino} from './console2.js';
import {makeCat,CAT_LEVELS} from './cat.js';
import {parseIdea,makeCustom,IDEAS,isCalc,calcExpr,calcFmt} from './maker.js';
import {ARCADE} from './arcade.js';
import {makeMoruAdv} from './moru.js';
const MK={blk:makeBlocks,blue:makeBlue,piz:makePizza,rch:makeRacha,dino:makeDino},MKB={blk:'calm',blue:'calm',piz:'chip',rch:'md',dino:'md'};
for(const a of ARCADE)if(a.station!==false){MK[a.id]=a.mk;MKB[a.id]=a.m}

const SK='rotaNeon.ns';
const COLS=['#3cf0ff','#ff3ec8','#ffd23f','#7dff5c','#b56cff','#ff8a3c'];
const AV=['🦊','🐰','🐱','🐶','🦉','🐸','🐼','🦁'];

export function makeStation(o){
 let hiRes=false,fullNow=false;// GRA em alta resolucao (so no Neon Station em tela cheia; multiplo de 360 = pixels iguais)
 const W0=()=>{const h=Math.round(hiRes&&fullNow?Math.max(o.res(),Math.min(1080,Math.max(720,Math.floor(innerHeight*(devicePixelRatio||1)/360)*360))):o.res());return[Math.round(h*16/9),h]};
 const c=document.createElement('canvas'),hud=document.createElement('canvas');
 const sz=()=>{const[w,h]=W0();if(c.width!==w||c.height!==h){c.width=hud.width=w;c.height=hud.height=h;return true}return false};sz();
 let D;try{D=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){D=null}
 if(!D||!D.profiles)D={profiles:[],cur:-1,set:{bright:.8}};
 const save=()=>{try{localStorage.setItem(SK,JSON.stringify(D))}catch(e){}};
 const prof=()=>D.profiles[D.cur]||null;
 const ps=k=>{const p=prof();if(!p)return{};p.sv=p.sv||{};return p.sv[k]||(p.sv[k]={})};
 // estado
 const S={mk:{txt:'',f:1,ph:'edit',t:0,cfg:null,game:null,ds:0},on:false,scr:'off',t:0,sel:0,row:0,top:0,boot:0,menu:0,game:null,g:null,paused:false,msg:'',msgT:0,over:null,pre:0,cfg:0,pf:0,skin:0};
 const BASE=[
  {id:'gra',n:'GRA',sub:'F1 contra a polícia',c1:'#ff2b4a',c2:'#14062a',em:'🏎️',d:'Atropela, foge das viaturas e usa o nitro. Pixel puro.'},
  {id:'smd',n:'Super Morube Dance',sub:'Corrida infinita 3D',c1:'#b56cff',c2:'#ff3ec8',em:'🐰',d:'Corre, pula nos bondinhos e foge do Sargento Pipoca.'},
  {id:'sfg',n:'Super Fighters',sub:'Plataforma de luta',c1:'#ff8a3c',c2:'#1b0a3a',em:'🦊',d:'Bolt contra a Gosma. Morreu? Continua da fase mais alta por R$ 10.'},
  {id:'blk',n:'Blocos Neon',sub:'Quebra-cabeça de blocos',c1:'#3cf0ff',c2:'#0a1a4a',em:'🧱',d:'Encaixa as peças e limpa as linhas.'},
  {id:'blue',n:'Blue: Noite nos Telhados',sub:'Corrida nos telhados',c1:'#3ea0ff',c2:'#1a0a3a',em:'🐱',d:'O Blue corre pelos telhados da cidade à noite pegando peixinhos. Pula as chaminés e não cai nos vãos!'},
  {id:'piz',n:'Pizzaiolo Neon',sub:'Monta a pizza do pedido',c1:'#ff8a3c',c2:'#2a0a1a',em:'🍕',d:'Os ingredientes caem do céu. Pega só o que o pedido pede, na ordem. Meia na pizza não vale!'},
  {id:'cat',n:'Nino: Caminho de Casa',sub:'Aventura 3D · 6 fases',c1:'#ff9a3c',c2:'#0a1030',em:'🐈',d:'O Nino se perdeu do outro lado da cidade. Pula por telhados, mercados e obras, acha as coisas da Lia e volta pra casa. Uma aventura de mais ou menos 1 hora, com save automático.'},
  {id:'mra',n:'Travessia do Moru: Super Adventure',sub:'3D, 2.5D, 4D ou 7D',c1:'#ffffff',c2:'#3a0a6a',em:'🐰',d:'Escolhe o modo: 3D (atravessa as avenidas pulando faixa por faixa, desvia dos carros e dos bondinhos) ou 2.5D (de lado, pula carro e bondinho por cima e agacha embaixo dos carros neon).'},
  {id:'dino',n:'Tatu Turbo',sub:'Corrida infinita',c1:'#b98a5a',c2:'#14062a',em:'🛞',d:'O Tatu Turbo corre pela caatinga no pôr do sol. Pula os mandacarus e vira bolinha pra passar por baixo dos carcarás. Cada vez mais rápido!'},
  {id:'rch',n:'Racha do Kaique',sub:'Arrancada de 402 m',c1:'#ff3ec8',c2:'#060418',em:'🏍️',d:'Troca a marcha com o ponteiro no verde e usa o nitro na hora certa. Cada vitória deixa o Kaique mais rápido.'}];
 BASE.push(...ARCADE.filter(a=>a.station!==false).map(({id,n,sub,c1,c2,em,d})=>({id,n,sub,c1,c2,em,d}))); // Arcade Neon
 // Criador de Jogos IA + jogos criados (biblioteca do console, D.lib, igual pra todos os perfis)
 const MKC={id:'mk',n:'Criador de Jogos IA',sub:'Tu fala, a IA cria',c1:'#ffd23f',c2:'#ff3ec8',em:'✨',d:'Escreve tua ideia (ex.: "um gato pulando telhados pegando peixe") e a IA do Neon Station monta um jogo novo na tua biblioteca.'};
 const TYN={dodge:'Desviar',jump:'Pular',shoot:'Nave',catch:'Pegar'};
 const GAMES=[];function rebuild(){D.lib=D.lib||[];GAMES.length=0;GAMES.push(...BASE,MKC,...D.lib.map(c=>({id:c.id,n:c.n,sub:'Criado pela IA · '+(TYN[c.t]||''),c1:c.ac,c2:c.th[1],em:c.he,d:c.d+' Ideia: "'+c.idea+'"',cfg:c})));if(S.sel>=GAMES.length)S.sel=0}
 const isMK=id=>!!MK[id]||(!!id&&id.startsWith('c_'));
 function addGame(cfg){const c={...cfg,id:'c_'+Date.now().toString(36)};delete c.notes;D.lib=D.lib||[];D.lib.unshift(c);if(D.lib.length>12)D.lib.length=12;save();rebuild();return c}
 rebuild();
 const TOPI=[['⚙️','Configurações'],['👤','Trocar perfil'],['⏻','Desligar']];
 const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
 let anim=0,lastSel=0,keysHeld=new Set();
 function power(on){if(on===S.on)return;S.on=on;if(on){S.scr='boot';S.boot=0;o.sfx&&o.sfx('power')}else{endGame();S.scr='off'}}
 function say(t){S.msg=t;S.msgT=2.6}
 // ---------- jogos ----------
 function startGame(id,opt){endGame();S.game=id;hiRes=id==='gra';S.paused=false;S.over=null;const p=ps(id);
  if(id==='smd'){S.g=makeRunner({best:p.best||0,sfx:o.sfx,skin:p.sel||'moru',over:(sc,why,cn)=>{if(sc>(p.best||0))p.best=sc;p.c=(p.c||0)+(cn||0);save();setTimeout(()=>{S.over={sc,why,cn}},1300)}});S.g.reset();o.bgm&&o.bgm('md')}
  else if(id==='sfg'){S.g=makeFighters({best:p.best||0,sfx:o.sfx,over:sc=>{if(sc>(p.best||0))p.best=sc;p.max=Math.max(p.max||1,S.g.S.stage);save();setTimeout(()=>{S.over={sc,st:S.g.S.stage}},600)}});S.g.reset(opt||1);o.bgm&&o.bgm('chip')}
  else if(id==='gra'){S.g=graNew();o.bgm&&o.bgm('chip')}
  else if(id==='mra'){const m=['3d','25d','4d','7d'].includes(opt)?opt:(p.mode||'3d');p.mode=m;save();S.g=makeMoruAdv({mode:m,best:p.best||0,sfx:o.sfx,skin:ps('smd').sel||'moru',over:sc=>{if(sc>(p.best||0))p.best=sc;save();setTimeout(()=>{if(S.game==='mra')S.over={sc}},300)}});S.g.reset(m);o.bgm&&o.bgm('md')}
  else if(id==='cat'){if(opt==='new'){p.lv=0;p.cp=0;p.it=[];p.fish=0;p.t=0}S.g=makeCat({sv:p,save,sfx:o.sfx,over:sc=>{if(sc>(p.best||0))p.best=sc;save();setTimeout(()=>{if(S.game==='cat')S.over={sc}},400)}});o.bgm&&o.bgm('calm')}
  else if(isMK(id)){const cf=!MK[id]&&(D.lib||[]).find(x=>x.id===id);if(!MK[id]&&!cf){S.game=null;S.scr='home';return}S.g=(MK[id]||(op=>makeCustom(cf,op)))({sfx:o.sfx,best:p.best||0,over:sc=>{if(sc>(p.best||0))p.best=sc;save();setTimeout(()=>{if(S.game===id)S.over={sc}},700)}});o.bgm&&o.bgm(MKB[id]||(cf&&cf.t==='dodge'?'md':'chip'))}
  S.scr='game'}
 function endGame(){hiRes=false;S.game=null;S.g=null;S.over=null;keysHeld.clear();o.bgm&&o.bgm(null)}
 // ---------- GRA jogavel (pixel 160x90) ----------
 function graNew(){return{t:0,x:80,v:60,sc:0,lives:3,stars:0,peds:[],cars:[],cops:[],spl:[],inv:0,nitro:0,nCd:0,over:false,shake:0,best:ps('gra').best||0,msg:'VAI!',msgT:1.5}}
 function graStep(G,dt){if(G.over)return;G.t+=dt;const L=keysHeld.has('L'),R=keysHeld.has('R'),U=keysHeld.has('U'),Dn=keysHeld.has('D');
  const vmax=G.nitro>0?150:105;G.v+=((U?vmax:Dn?35:70)-G.v)*Math.min(1,dt*(U||G.nitro>0?1.4:2));G.x+=((R?1:0)-(L?1:0))*dt*(60+G.v*.35);G.x=Math.max(46,Math.min(114,G.x));
  if(G.nitro>0)G.nitro-=dt;if(G.nCd>0)G.nCd-=dt;if(G.inv>0)G.inv-=dt;if(G.msgT>0)G.msgT-=dt;G.shake=Math.max(0,G.shake-dt);const dy=G.v*dt;
  if(Math.random()<dt*(1.2+G.t*.01)){const Lf=Math.random()<.5;G.peds.push({x:Lf?38:122,y:-6,vx:(Lf?1:-1)*(10+Math.random()*14),d:0})}
  if(Math.random()<dt*(.8+G.t*.012))G.cars.push({x:52+Math.random()*56,y:-12,v:20+Math.random()*25,c:['#3cf0ff','#ffd23f','#7dff5c','#ffffff'][Math.random()*4|0]});
  for(const p of G.peds){p.y+=dy;if(!p.d)p.x+=p.vx*dt}
  for(const c of G.cars)c.y+=dy-c.v*dt;
  for(const s of G.spl){s.y+=dy;s.t+=dt}
  // atropelou: pontos e estrelas (as viaturas ficam bravas)
  for(const p of G.peds)if(!p.d&&Math.abs(p.y-62)<5&&Math.abs(p.x-G.x)<6){p.d=1;G.sc+=100*(1+G.stars);G.spl.push({x:p.x,y:p.y,t:0});G.shake=.25;G.stars=Math.min(5,G.stars+1);o.sfx&&o.sfx('smash');if(G.cops.length<G.stars)G.cops.push({x:G.x+(Math.random()<.5?-20:20),y:100,v:0})}
  // bateu num carro: perde vida
  for(const c of G.cars)if(G.inv<=0&&Math.abs(c.y-62)<10&&Math.abs(c.x-G.x)<8){hit(G,'BATEU!');c.y=200}
  // viaturas perseguem por tras
  for(const c of G.cops){const tx=G.x+Math.sin(G.t*2+c.x)*4,ty=G.nitro>0?100:66+Math.max(0,(G.v-60)*.25);c.x+=(tx-c.x)*Math.min(1,dt*1.6);c.y+=(ty-c.y)*Math.min(1,dt*(G.nitro>0?2.5:.5));
   if(G.inv<=0&&Math.abs(c.y-62)<8&&Math.abs(c.x-G.x)<7){hit(G,'PEGO!');G.cops.length=0;G.stars=0;break}}
  if(G.nitro>0&&G.cops.length&&G.cops[0].y>95){G.cops.length=0;G.stars=0;G.msg='DESPISTOU!';G.msgT=1.4}
  G.peds=G.peds.filter(p=>p.y<100);G.cars=G.cars.filter(c=>c.y<110&&c.y>-40);G.spl=G.spl.filter(s=>s.y<100);G.df=(G.df||0)+dy*.2;if(G.df>=1){G.sc+=G.df|0;G.df%=1}}
 function hit(G,m){G.lives--;G.inv=2;G.shake=.5;G.msg=m;G.msgT=1.4;o.sfx&&o.sfx('crash');if(G.lives<=0){G.over=true;const p=ps('gra');if(G.sc>(p.best||0))p.best=G.sc;save();setTimeout(()=>{if(S.game==='gra')S.over={sc:G.sc}},900)}}
 const lo=document.createElement('canvas');lo.width=640;lo.height=360;const l=lo.getContext('2d');
 function graDraw(g,G,Wd,Hd){l.setTransform(4,0,0,4,0,0);const t=G.t,off=(G.t*G.v)%16;l.fillStyle='#1d6b2e';l.fillRect(0,0,160,90);l.fillStyle='#2a2a34';l.fillRect(40,0,80,90);
  for(let y=-16;y<90;y+=16){l.fillStyle='#e8e8e8';l.fillRect(79,y+off,2,8);l.fillStyle=((y/16|0)%2)?'#ff2b4a':'#fff';l.fillRect(38,y+off,3,8);l.fillRect(119,y+off,3,8)}
  for(let y=-24;y<90;y+=24){const yy=y+(off*1.5)%24;l.fillStyle='#7a4a1a';l.fillRect(16,yy,2,7);l.fillStyle='#2ad46a';l.fillRect(12,yy-3,10,4);l.fillStyle='#b56cff';l.fillRect(132,yy+12,20,14);l.fillStyle='#ffd23f';l.fillRect(136,yy+16,3,3);l.fillRect(144,yy+16,3,3)}
  for(const s of G.spl){l.fillStyle='#c0102a';l.fillRect(s.x-4,s.y-2,8,4);l.fillRect(s.x-2,s.y-4,4,8);if(s.t<1){l.fillStyle='#ffd23f';l.font='bold 7px monospace';l.fillText('+'+100,s.x-8,s.y-8-s.t*8)}}
  for(const p of G.peds)if(!p.d){const f=(t*8|0)%2;l.fillStyle='#e0b090';l.fillRect(p.x-1,p.y-4,3,3);l.fillStyle=['#3cf0ff','#ffd23f','#ff8a3c'][(p.x|0)%3];l.fillRect(p.x-2,p.y-1,5,4);l.fillStyle='#222';l.fillRect(p.x-2+f,p.y+3,2,2);l.fillRect(p.x+1-f,p.y+3,2,2)}
  for(const c of G.cars){const x=c.x|0,y=c.y|0;l.fillStyle=c.c;l.fillRect(x-4,y-7,8,14);l.fillStyle='#14143a';l.fillRect(x-3,y-3,6,4);l.fillStyle='#111';l.fillRect(x-5,y-5,1,3);l.fillRect(x+4,y-5,1,3);l.fillRect(x-5,y+3,1,3);l.fillRect(x+4,y+3,1,3)}
  const cx=G.x|0;if(!(G.inv>0&&(t*10|0)%2)){l.fillStyle='#111';l.fillRect(cx-6,56,3,5);l.fillRect(cx+3,56,3,5);l.fillRect(cx-6,65,3,5);l.fillRect(cx+3,65,3,5);l.fillStyle='#ff2b4a';l.fillRect(cx-2,54,4,17);l.fillRect(cx-5,54,10,2);l.fillRect(cx-5,69,10,2);l.fillStyle='#ffd23f';l.fillRect(cx-1,60,2,3);if(G.nitro>0){l.fillStyle=(t*20|0)%2?'#3cf0ff':'#fff';l.fillRect(cx-1,71,2,3+(t*30|0)%3)}}
  for(const c of G.cops){const x=c.x|0,y=c.y|0;l.fillStyle='#e8eaf0';l.fillRect(x-3,y-5,7,11);l.fillStyle='#14143a';l.fillRect(x-3,y-2,7,4);l.fillStyle=(t*6|0)%2?'#ff2b4a':'#2b6bff';l.fillRect(x-2,y-6,2,2);l.fillStyle=(t*6|0)%2?'#2b6bff':'#ff2b4a';l.fillRect(x+1,y-6,2,2)}
  l.fillStyle='#000';l.fillRect(0,0,160,10);l.font='bold 8px monospace';l.fillStyle='#ffd23f';l.fillText('GRA',3,8);l.fillStyle='#fff';l.fillText(String(G.sc).padStart(6,'0'),56,8);l.fillStyle='#ff3ec8';l.fillText('★'.repeat(G.stars)+'☆'.repeat(5-G.stars),104,8);
  l.fillStyle='#ff2b4a';for(let i=0;i<G.lives;i++)l.fillRect(150-i*6,82,4,4);l.fillStyle=G.nCd>0?'#555':'#3cf0ff';l.fillRect(4,82,G.nCd>0?Math.max(1,24*(1-G.nCd/6)):24,4);
  if(G.msgT>0){l.font='bold 12px monospace';l.textAlign='center';l.fillStyle='#000';l.fillText(G.msg,81,41);l.fillStyle='#ffd23f';l.fillText(G.msg,80,40);l.textAlign='left'}
  const sh=G.shake>0?(Math.random()-.5)*G.shake*24:0;g.imageSmoothingEnabled=false;const k=Math.min(Wd/160,Hd/90),w=160*k,h=90*k;g.fillStyle='#000';g.fillRect(0,0,Wd,Hd);g.drawImage(lo,(Wd-w)/2+sh,(Hd-h)/2,w,h);g.imageSmoothingEnabled=true}
 // ---------- entrada ----------
 function key(k,down,rep){const M=S.mk;if(S.on&&S.scr==='mk'&&down&&M.ph==='edit'){if(k.length===1&&k!=='z'&&!(k===' '&&M.f!==0)){if(M.ans){M.txt='';M.ans=null}if(M.txt.length<110)M.txt+=k;M.f=0;return true}if(k==='Backspace'&&M.f===0&&M.txt){M.txt=M.txt.slice(0,-1);M.ans=null;return true}}
  const a={ArrowLeft:'L',a:'L',A:'L',ArrowRight:'R',d:'R',D:'R',ArrowUp:'U',w:'U',W:'U',ArrowDown:'D',s:'D',S:'D',' ':'OK',Enter:'OK',Backspace:'BACK',Shift:'X',x:'X',X:'X',z:'Z',Z:'Z',f:'F',F:'F'}[k];if(!a)return false;
  if(!down){keysHeld.delete(a);if(S.game==='sfg'&&S.g&&(a==='L'||a==='R'))S.g.keys.delete(a);if((isMK(S.game)||S.game==='cat'||S.game==='mra')&&S.g)S.g.key(a,false);return true}
  if(!S.on)return true;
  if(S.scr==='boot'){if(S.boot>2.2&&!rep&&(a==='OK'))S.scr=D.profiles.length&&D.cur>=0?'home':'prof';return true}
  if(S.scr==='game')return gameKey(a,rep);
  if(S.scr==='mk')return mkKey(a,rep);
  if(rep&&a!=='L'&&a!=='R'&&a!=='U'&&a!=='D')return true;
  o.sfx&&o.sfx('tap');
  if(S.scr==='prof'){const n=D.profiles.length+1;if(a==='L')S.pf=(S.pf+n-1)%n;else if(a==='R')S.pf=(S.pf+1)%n;else if(a==='OK'){if(S.pf>=D.profiles.length){if(D.profiles.length>=6){say('Máximo de 6 perfis');return true}const i=D.profiles.length;D.profiles.push({n:'Jogador '+(i+1),c:COLS[i%COLS.length],av:AV[i%AV.length],sv:{}});save();S.pf=i;say('Perfil criado! Cada perfil tem seus próprios saves.')}else{D.cur=S.pf;save();S.scr='home';S.sel=0;S.row=0;say('Oi, '+prof().n+'! 👋')}}else if(a==='BACK'&&D.cur>=0)S.scr='home';return true}
  if(S.scr==='cfg'){const N=4;if(a==='U')S.cfg=(S.cfg+N-1)%N;else if(a==='D')S.cfg=(S.cfg+1)%N;else if(a==='BACK')S.scr='home';
   else if(S.cfg===0&&(a==='L'||a==='R')){D.set.bright=Math.max(.2,Math.min(1,(D.set.bright||.8)+(a==='R'?.1:-.1)));save();o.bright&&o.bright(D.set.bright)}
   else if(S.cfg===1&&(a==='L'||a==='R'||a==='OK')){const p=prof();if(p){const i=AV.indexOf(p.av);p.av=AV[(i+(a==='L'?AV.length-1:1))%AV.length];save()}}
   else if(S.cfg===2&&(a==='L'||a==='R'||a==='OK')){const p=prof();if(p){const i=COLS.indexOf(p.c);p.c=COLS[(i+(a==='L'?COLS.length-1:1))%COLS.length];save()}}
   else if(S.cfg===3&&a==='OK'){if(S.del){D.profiles.splice(D.cur,1);D.cur=-1;S.del=0;save();S.scr='prof';S.pf=0;say('Perfil apagado')}else{S.del=1;say('Aperta de novo pra apagar este perfil')}}
   return true}
  if(S.scr==='pre'){const g=GAMES[S.sel];const p=ps(g.id);const opts=preOpts(g.id);if(a==='U')S.pre=(S.pre+opts.length-1)%opts.length;else if(a==='D')S.pre=(S.pre+1)%opts.length;else if(a==='BACK')S.scr='home';
   else{const op=opts[S.pre];if(op.k==='skin'&&(a==='L'||a==='R')){const own=p.own||['moru'];let i=SKINS.findIndex(x=>x.id===(p.sel||'moru'));i=(i+(a==='L'?SKINS.length-1:1))%SKINS.length;S.skinView=SKINS[i].id;if(own.includes(SKINS[i].id)){p.sel=SKINS[i].id;save()}}
    else if(op.k==='catskin'&&(a==='L'||a==='R'||a==='OK')){const p=ps('cat');p.skin=p.skin==='blue'?'nino':'blue';save()}
    else if(a==='OK'&&op.k==='catc')startGame('cat','cont');
    else if(a==='OK'&&(op.k==='m3d'||op.k==='m25'||op.k==='m4d'||op.k==='m7d'))startGame('mra',{m3d:'3d',m25:'25d',m4d:'4d',m7d:'7d'}[op.k]);
    else if(a==='OK'&&op.k==='catn'){const p=ps('cat');if((p.lv||p.cp)&&!S.delG){S.delG=1;say('Aperta de novo pra começar do zero')}else{S.delG=0;startGame('cat','new')}}
    else if(a==='OK'){if(op.k==='del'){if(S.delG){D.lib=D.lib.filter(x=>x.id!==g.id);save();rebuild();S.scr='home';S.sel=Math.min(S.sel,GAMES.length-1);say('Jogo apagado')}else{S.delG=1;say('Aperta de novo pra apagar')}}else if(op.k==='play')startGame(g.id,1);else if(op.k==='cont'){if(o.pay(10)){say('R$ 10 pagos. Bora da fase '+(p.max||1)+'!');startGame('sfg',p.max||1)}else say('Sem R$ 10 na carteira 😢')}
     else if(op.k==='skin'){const k=S.skinView||p.sel||'moru',sk=SKINS.find(x=>x.id===k),own=p.own||['moru'];if(own.includes(k)){p.sel=k;save()}else if((p.c||0)>=sk.p){p.c-=sk.p;p.own=[...own,k];p.sel=k;save();say(sk.n+' desbloqueado! 🎉')}else say('Faltam '+(sk.p-(p.c||0))+' moedas')}}}
   return true}
  // home
  if(S.row===0){if(a==='L'){S.sel=(S.sel+GAMES.length-1)%GAMES.length}else if(a==='R'){S.sel=(S.sel+1)%GAMES.length}else if(a==='U'){S.row=1}else if(a==='OK'){if(GAMES[S.sel].id==='mk'){S.scr='mk';Object.assign(S.mk,{ph:'edit',f:S.mk.txt?0:1})}else{S.scr='pre';S.pre=0;S.skinView=null;S.delG=0}}}
  else{if(a==='L')S.top=(S.top+TOPI.length-1)%TOPI.length;else if(a==='R')S.top=(S.top+1)%TOPI.length;else if(a==='D'||a==='BACK')S.row=0;else if(a==='OK'){if(S.top===0){S.scr='cfg';S.cfg=0;S.del=0}else if(S.top===1){S.scr='prof';S.pf=Math.max(0,D.cur)}else{power(false);o.off&&o.off()}}}
  return true}
 function preOpts(id){const p=ps(id);const L=[{k:'play',t:id==='sfg'?'Jogar da fase 1 (grátis)':'Jogar'}];if(id==='sfg'&&(p.max||1)>1)L.unshift({k:'cont',t:'Continuar da fase '+p.max+' · R$ 10'});if(id==='smd')L.push({k:'skin',t:'Personagem'});if(id==='cat'){const p=ps('cat');L.length=0;if((p.lv||0)>0||(p.cp||0)>0)L.push({k:'catc',t:'Continuar · Fase '+((p.lv||0)+1)+' de '+CAT_LEVELS});L.push({k:'catn',t:(p.lv||p.cp)?(S.delG?'Confirma? Apaga o progresso ✕':'Nova aventura'):'Começar aventura'});L.push({k:'catskin',t:'‹ Gato: '+(p.skin==='blue'?'Blue':'Nino')+' ›'})}if(id==='mra'){const p=ps('mra');L.length=0;L.push({k:'m3d',t:'🧊 Modo 3D: atravessar avenidas'});L.push({k:'m25',t:'🎬 Modo 2.5D: pula e agacha'});L.push({k:'m4d',t:'🌀 Modo 4D: câmera inclinada'});L.push({k:'m7d',t:'🚀 Modo 7D: por trás na diagonal'})}if(id.startsWith('c_'))L.push({k:'del',t:S.delG?'Confirma? ✕':'Apagar jogo'});return L}
 // ---------- Criador de Jogos IA ----------
 const MKO=()=>[...IDEAS.slice(0,4).map(t=>({k:'idea',t})),{k:'rnd',t:'🎲 Ideia aleatória'},{k:'go',t:'✨ Criar jogo'}];
 function mkGo(){const M=S.mk;let tx=M.txt.trim();if(tx&&isCalc(tx)){M.ans=[tx,calcFmt(calcExpr(tx))];o.sfx&&o.sfx('coin');return}M.ans=null;if(!tx){tx=IDEAS[Math.floor(Math.random()*IDEAS.length)];M.txt=tx}M.cfg=parseIdea(tx);M.ph='think';M.t=0;M.t0=null;o.sfx&&o.sfx('power')}
 function mkKey(a,rep){const M=S.mk;
  if(M.ph==='think')return true;
  if(M.ph==='done'){if(a==='L'||a==='R')M.ds=1-M.ds;else if(a==='BACK'){M.ph='edit';M.txt=''}else if(a==='OK'&&!rep){const id=M.game.id;S.sel=GAMES.findIndex(x=>x.id===id);if(M.ds===0){S.scr='game';startGame(id,1)}else{M.ph='edit';M.txt='';M.f=0}}return true}
  const n=MKO().length+1;if(a==='U')M.f=(M.f+n-1)%n;else if(a==='D')M.f=(M.f+1)%n;else if(a==='BACK'){S.scr='home'}
  else if(a==='OK'&&!rep){if(M.f===0)mkGo();else{const op=MKO()[M.f-1];if(op.k==='idea'){M.txt=op.t;M.f=n-1}else if(op.k==='rnd'){M.txt=IDEAS[Math.floor(Math.random()*IDEAS.length)];M.f=n-1}else mkGo()}}
  o.sfx&&o.sfx('tap');return true}
 function mkDraw(W,H,u,t){const M=S.mk;bg(W,H,t,'#ffd23f','#3a0a3a');txt('✨ Criador de Jogos IA',W*.05,H*.1,u*5,'#fff','left',900);txt('Tu escreve a ideia, a IA do Neon Station monta o jogo',W*.05,H*.17,u*2.4,'rgba(255,255,255,.65)','left',600);
  if(M.ph==='edit'){const s0=M.f===0;g.fillStyle=s0?'rgba(255,255,255,.16)':'rgba(255,255,255,.07)';rr(W*.05,H*.23,W*.9,u*9,u*2.5);g.fill();g.strokeStyle=s0?'#ffd23f':'rgba(255,255,255,.2)';g.lineWidth=u*.35;g.stroke();
   const shown=M.txt||(s0?'':'Digite tua ideia…');g.save();rr(W*.05,H*.23,W*.9,u*9,u*2.5);g.clip();txt(shown+(s0&&(t*2|0)%2?'▏':''),W*.07,H*.23+u*4.5,u*3,M.txt?'#fff':'rgba(255,255,255,.4)','left',700);g.restore();
   MKO().forEach((op,i)=>{const s=M.f===i+1,y=H*(.4+i*.085),bx=op.k==='idea'?W*.05:W*.05;g.fillStyle=s?'#fff':op.k==='go'?'rgba(255,210,63,.25)':'rgba(255,255,255,.08)';rr(bx,y-u*3,W*.55,u*6,u*3);g.fill();txt((op.k==='idea'?'💡 ':'')+op.t,bx+u*3,y,u*2.5,s?'#111':'#fff','left',700)});
   if(M.ans){g.fillStyle='rgba(0,0,0,.45)';rr(W*.64,H*.36,W*.31,H*.48,u*2);g.fill();txt('🧮 Calculadora',W*.66,H*.41,u*2.8,'#3cf0ff','left',800);txt(M.ans[0].slice(0,26),W*.66,H*.5,u*2.6,'rgba(255,255,255,.7)','left',600);const rs=M.ans[1],fs=rs.length>12?u*2.6:u*7;txt((rs.length>12?'':'= ')+rs,W*.66,H*.64,fs,'#fff','left',900);txt('Digita outra conta ou uma ideia de jogo',W*.66,H*.78,u*2,'rgba(255,255,255,.5)','left',600)}
   else{g.fillStyle='rgba(0,0,0,.3)';rr(W*.64,H*.36,W*.31,H*.48,u*2);g.fill();txt('Como funciona',W*.66,H*.41,u*2.8,'#ffd23f','left',800);g.font=`600 ${u*2.2}px system-ui,sans-serif`;wrap('Fala o herói (gato, carro, nave, dino…), o perigo (polícia, aliens, bombas…), o que pegar (peixe, moedas…) e o lugar (espaço, mar, selva…). Pode pôr "fácil", "difícil", "rápido" e "chamado …". O jogo vai pra tua biblioteca! Também faz contas: 25 x 4, raiz de 81…',W*.66,H*.47,W*.27,u*3.1)}
   txt('Teclado: digita direto · ↑ ↓ escolher · ✕/Enter ok · ○ voltar',W*.05,H*.94,u*2.2,'rgba(255,255,255,.5)','left',600)}
  else if(M.ph==='think'){if(M.t0==null)M.t0=t;M.t=t-M.t0;const N=M.cfg.notes,k=Math.min(N.length,Math.floor(M.t*2.6));txt('“'+M.txt.slice(0,70)+'”',W*.05,H*.27,u*2.8,'#fff','left',700);
   N.slice(0,k).forEach((s2,i)=>txt(s2,W*.07,H*(.37+i*.07),u*2.8,'#fff','left',700));txt('A IA tá criando'+'.'.repeat(1+(t*3|0)%3),W*.07,H*(.37+k*.07),u*2.8,'#ffd23f','left',800);
   g.fillStyle='rgba(255,255,255,.15)';rr(W*.05,H*.88,W*.9,u*2,u);g.fill();g.fillStyle='#ffd23f';rr(W*.05,H*.88,W*.9*Math.min(1,M.t/3),u*2,u);g.fill();
   if(M.t>=3){M.game=addGame(M.cfg);M.ph='done';M.ds=0;o.sfx&&o.sfx('coin')}}
  else{const gm=GAMES.find(x=>x.id===M.game.id)||MKC;cardArt(gm,W*.05,H*.25,W*.4,H*.48,t,true);txt('Jogo criado! 🎉',W*.5,H*.3,u*4.5,'#fff','left',900);txt(gm.n,W*.5,H*.38,u*3.2,'#ffd23f','left',800);g.font=`600 ${u*2.4}px system-ui,sans-serif`;wrap(M.game.d,W*.5,H*.46,W*.44,u*3.3);txt('Já tá na biblioteca do Neon Station.',W*.5,H*.58,u*2.4,'rgba(255,255,255,.7)','left',600);
   ['▶ Jogar agora','✨ Criar outro'].forEach((s2,i)=>{const s=M.ds===i,x=W*(.5+i*.22);g.fillStyle=s?'#fff':'rgba(255,255,255,.1)';rr(x,H*.68,W*.2,u*7,u*3.5);g.fill();txt(s2,x+W*.1,H*.68+u*3.5,u*2.6,s?'#111':'#fff','center',800)});
   txt('← → escolher · ✕ ok · ○ voltar',W*.05,H*.94,u*2.2,'rgba(255,255,255,.5)','left',600)}
  msgDraw(W,H,u)}
 function gameKey(a,rep){const g=S.g;if(!g)return true;
  if(S.over){if(rep)return true;if(a==='OK'){const id=S.game;if(id==='sfg')S.scr='pre',S.pre=0,endGame();else startGame(id,1)}else if(a==='BACK'){endGame();S.scr='pre';S.pre=0}return true}
  if(a==='BACK'&&!rep){S.paused=!S.paused;S.pm=0;return true}
  if(S.paused){if(rep)return true;if(a==='U'||a==='D')S.pm=S.pm?0:1;else if(a==='OK'){if(S.pm===1){endGame();S.scr='pre';S.pre=0}else S.paused=false}return true}
  keysHeld.add(a);
  if(S.game==='smd'){if(!rep&&['L','R','D'].includes(a))g.input(a);if(!rep&&(a==='U'||a==='OK'))g.input('J')}
  else if(S.game==='sfg'){if(a==='L'||a==='R')g.keys.add(a);else if(!rep){if(a==='U'||a==='OK')g.input('J');else if(a==='X')g.input('X');else if(a==='Z'||a==='F')g.input('F');else if(a==='D')g.input('D')}}
  else if(S.game==='gra'){if(!rep&&(a==='OK'||a==='X')&&g.nCd<=0&&!g.over){g.nitro=1.6;g.nCd=6;g.msg='NITRO!';g.msgT=.8;o.sfx&&o.sfx('power')}}
  else if(isMK(S.game)||S.game==='cat'||S.game==='mra')g.key(a,true,rep);
  return true}
 // ---------- desenho ----------
 const g=c.getContext('2d'),gh=hud.getContext('2d');
 function bg(W,H,t,c1,c2){const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#05031a');gr.addColorStop(.6,c2||'#120a3a');gr.addColorStop(1,'#02020a');g.fillStyle=gr;g.fillRect(0,0,W,H);
  // ondas de luz (aurora neon)
  g.globalCompositeOperation='lighter';for(let i=0;i<3;i++){g.strokeStyle=(c1||'#3cf0ff')+(i?'22':'33');g.lineWidth=H*(.06+i*.03);g.beginPath();for(let x=0;x<=W;x+=W/24){const y=H*(.62+i*.06)+Math.sin(x/W*6+t*.5+i*1.7)*H*.05;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}g.globalCompositeOperation='source-over'}
 function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
 function txt(s,x,y,sz,col,al,wt){g.font=`${wt||700} ${sz}px system-ui,sans-serif`;g.fillStyle=col||'#fff';g.textAlign=al||'left';g.textBaseline='middle';g.fillText(s,x,y)}
 function clock(){const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
 function avatar(p,x,y,r,sel){g.save();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=p?p.c:'rgba(255,255,255,.12)';g.fill();if(sel){g.lineWidth=r*.12;g.strokeStyle='#fff';g.shadowColor=p?p.c:'#fff';g.shadowBlur=r*.6;g.stroke()}g.shadowBlur=0;g.font=`${r*1.05}px system-ui,"Segoe UI Emoji","Apple Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(p?p.av:'＋',x,y+r*.05);g.restore()}
 function cardArt(gm,x,y,w,h,t,big){const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,gm.c1);gr.addColorStop(1,gm.c2);g.fillStyle=gr;rr(x,y,w,h,h*.08);g.fill();
  g.save();rr(x,y,w,h,h*.08);g.clip();g.globalAlpha=.25;for(let i=0;i<6;i++){g.fillStyle='#fff';g.beginPath();g.arc(x+w*((i*.37+t*.02)%1),y+h*((i*.61)%1),h*(.05+i%3*.04),0,7);g.fill()}g.globalAlpha=1;
  g.font=`${h*.5}px system-ui,"Segoe UI Emoji","Apple Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(gm.em,x+w/2,y+h*.45);
  if(big){g.font=`italic 900 ${h*.13}px system-ui,sans-serif`;g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=8;g.fillText(gm.n.toUpperCase(),x+w/2,y+h*.84);g.shadowBlur=0}g.restore()}
 function draw(t){const W=c.width,H=c.height,u=H/100;S.t=t;
  if(S.scr==='off'){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
  if(S.scr==='boot'){const b=S.boot;g.fillStyle='#000';g.fillRect(0,0,W,H);const k=ease(b/1.4),cx=W/2,cy=H*.44;
   g.save();g.globalAlpha=Math.min(1,b*1.5);g.translate(cx,cy);g.rotate((1-k)*1.2);g.strokeStyle='#3cf0ff';g.lineWidth=u*.9;g.shadowColor='#3cf0ff';g.shadowBlur=u*4;g.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2-Math.PI/2;const r=u*11*k;i?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.stroke();
   g.strokeStyle='#ff3ec8';g.shadowColor='#ff3ec8';g.beginPath();g.arc(0,0,u*5*k,0,7);g.stroke();g.restore();
   if(b>.9){g.globalAlpha=Math.min(1,(b-.9)*2);txt('NEON STATION',cx,H*.68,u*7,'#fff','center',900);txt('4K · HDR · 120 Hz',cx,H*.77,u*2.6,'#8ff9ff','center',700);g.globalAlpha=1}
   if(b>2.2&&(t*2|0)%2)txt('Pressione ✕ / Enter',cx,H*.9,u*2.8,'rgba(255,255,255,.8)','center',600);return}
  const gm=GAMES[S.sel];
  if(S.scr==='prof'){bg(W,H,t,'#b56cff');txt('Quem vai jogar?',W/2,H*.2,u*6,'#fff','center',800);const n=D.profiles.length+1,gap=Math.min(W*.16,W*.9/n),x0=W/2-(n-1)*gap/2;
   for(let i=0;i<n;i++){const p=D.profiles[i],x=x0+i*gap,s=i===S.pf;avatar(p,x,H*.5,u*(s?9:7.5),s);txt(p?p.n:'Novo perfil',x,H*.66,u*(s?3:2.6),s?'#fff':'rgba(255,255,255,.6)','center',s?800:600)}
   txt('← → escolher · ✕ entrar'+(D.cur>=0?' · ○ voltar':''),W/2,H*.88,u*2.4,'rgba(255,255,255,.55)','center',600);msgDraw(W,H,u);return}
  if(S.scr==='cfg'){bg(W,H,t,'#3cf0ff');txt('Configurações',W*.08,H*.13,u*5.5,'#fff','left',800);const p=prof();
   const rows=[['Brilho da TV',Math.round((D.set.bright||.8)*100)+'%'],['Avatar do perfil',p?p.av:'-'],['Cor do perfil',''],['Apagar este perfil',S.del?'Confirma? ✕':'']];
   rows.forEach((r,i)=>{const y=H*(.28+i*.11),s=i===S.cfg;g.fillStyle=s?'rgba(255,255,255,.16)':'rgba(255,255,255,.05)';rr(W*.08,y-u*4,W*.6,u*8,u*2);g.fill();if(s){g.strokeStyle='#fff';g.lineWidth=u*.35;g.stroke()}txt(r[0],W*.1,y,u*3,'#fff','left',700);txt(r[1],W*.66,y,u*3,'#8ff9ff','right',700);if(i===2&&p){g.fillStyle=p.c;g.beginPath();g.arc(W*.64,y,u*2.2,0,7);g.fill()}});
   g.fillStyle='rgba(0,0,0,.35)';rr(W*.72,H*.24,W*.22,H*.5,u*2);g.fill();txt('Vídeo',W*.83,H*.31,u*3,'#fff','center',800);txt('4K (2160p)',W*.83,H*.4,u*3.4,'#3cf0ff','center',900);txt('resolução real: '+c.height+'p',W*.83,H*.49,u*2.2,'rgba(255,255,255,.6)','center',600);txt('(segue a resolução',W*.83,H*.56,u*2,'rgba(255,255,255,.45)','center',600);txt('interna do celular)',W*.83,H*.61,u*2,'rgba(255,255,255,.45)','center',600);
   txt('↑ ↓ escolher · ← → mudar · ○ voltar',W/2,H*.9,u*2.4,'rgba(255,255,255,.55)','center',600);msgDraw(W,H,u);return}
  if(S.scr==='pre'){const p=ps(gm.id);bg(W,H,t,gm.c1,gm.c2);cardArt(gm,W*.06,H*.18,W*.42,H*.5,t,true);txt(gm.n,W*.53,H*.22,u*5.5,'#fff','left',900);txt(gm.sub,W*.53,H*.3,u*2.8,'rgba(255,255,255,.7)','left',600);
   g.font=`600 ${u*2.6}px system-ui,sans-serif`;wrap(gm.d,W*.53,H*.39,W*.42,u*3.6);txt('Recorde: '+(p.best||0),W*.53,H*.52,u*2.8,'#ffd23f','left',800);if(gm.id==='smd')txt('🪙 '+(p.c||0),W*.53,H*.58,u*2.8,'#ffd23f','left',800);if(gm.id==='sfg')txt('Fase mais alta salva: '+(p.max||1),W*.53,H*.58,u*2.6,'#8ff9ff','left',700);
   preOpts(gm.id).forEach((op,i)=>{const y=H*(.7+i*.085),s=i===S.pre;g.fillStyle=s?'#fff':'rgba(255,255,255,.1)';rr(W*.53,y-u*3.2,W*.36,u*6.4,u*3.2);g.fill();let tt=op.t;if(op.k==='skin'){const k=S.skinView||p.sel||'moru',sk=SKINS.find(x=>x.id===k),own=(p.own||['moru']).includes(k);tt='‹ '+sk.n+' ›  '+(own?(k===(p.sel||'moru')?'✓':''):'🪙 '+sk.p)}txt(tt,W*.71,y,u*2.8,s?'#111':'#fff','center',800)});
   txt('○ voltar',W*.06,H*.92,u*2.4,'rgba(255,255,255,.55)','left',600);msgDraw(W,H,u);return}
  if(S.scr==='game'){gameDraw(W,H,u,t);msgDraw(W,H,u);return}
  if(S.scr==='mk'){mkDraw(W,H,u,t);return}
  // home
  const p=prof();bg(W,H,t,gm.c1,gm.c2);
  // arte grande do jogo escolhido ao fundo
  if(lastSel!==S.sel){lastSel=S.sel;anim=t}const fa=ease((t-anim)*3);g.globalAlpha=.35*fa;cardArt(gm,W*.45,H*.08,W*.6,H*.8,t,false);g.globalAlpha=1;
  const grd=g.createLinearGradient(0,0,W*.7,0);grd.addColorStop(0,'rgba(5,3,26,.95)');grd.addColorStop(1,'rgba(5,3,26,0)');g.fillStyle=grd;g.fillRect(0,0,W,H);
  // topo: perfil, icones, relogio
  avatar(p,W*.05,H*.08,u*3.2,false);txt(p?p.n:'',W*.08,H*.08,u*2.6,'#fff','left',700);
  TOPI.forEach((it,i)=>{const x=W*(.78+i*.05),s=S.row===1&&S.top===i;if(s){g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.arc(x,H*.08,u*3.2,0,7);g.fill()}txt(it[0],x,H*.08,u*2.8,'#fff','center',400);if(s)txt(it[1],x,H*.15,u*2,'#fff','center',600)});
  txt(clock(),W*.96,H*.08,u*2.6,'#fff','right',700);
  // fileira de jogos
  const cw=u*16,ch=u*16,gap=u*2.2,x0=W*.05-Math.max(0,(S.sel+1.3)*(cw+gap)-W*.9);GAMES.forEach((G,i)=>{const s=i===S.sel&&S.row===0,k=s?1.18:1,w=cw*k,h=ch*k,x=x0+i*(cw+gap)+(i>S.sel?cw*.18:0),y=H*.24-(s?u*1.4:0);cardArt(G,x,y,w,h,t,false);if(s){g.strokeStyle='#fff';g.lineWidth=u*.5;rr(x-u*.5,y-u*.5,w+u,h+u,h*.1);g.stroke()}});
  txt(gm.n,W*.05,H*.56,u*6,'#fff','left',900);txt(gm.sub,W*.05,H*.64,u*2.8,'rgba(255,255,255,.7)','left',600);
  const ps2=ps(gm.id);txt('Recorde: '+(ps2.best||0)+(gm.id==='smd'?'   🪙 '+(ps2.c||0):''),W*.05,H*.7,u*2.6,'#ffd23f','left',700);
  g.fillStyle=S.row===0?'#fff':'rgba(255,255,255,.25)';rr(W*.05,H*.76,u*18,u*6.4,u*3.2);g.fill();txt('Jogar',W*.05+u*9,H*.76+u*3.2,u*3,S.row===0?'#111':'#fff','center',800);
  txt('← → jogos · ↑ menu · ✕ abrir · Esc sair da TV',W*.05,H*.93,u*2.2,'rgba(255,255,255,.5)','left',600);msgDraw(W,H,u)}
 function wrap(s,x,y,mw,lh){const ws=s.split(' ');let line='';g.fillStyle='rgba(255,255,255,.85)';g.textAlign='left';g.textBaseline='middle';for(const w of ws){const t2=line?line+' '+w:w;if(g.measureText(t2).width>mw){g.fillText(line,x,y);y+=lh;line=w}else line=t2}if(line)g.fillText(line,x,y)}
 function msgDraw(W,H,u){if(S.msgT<=0)return;g.globalAlpha=Math.min(1,S.msgT);g.fillStyle='rgba(10,6,30,.9)';g.font=`700 ${u*2.6}px system-ui,sans-serif`;const w=g.measureText(S.msg).width+u*6;rr(W/2-w/2,H*.03,w,u*6,u*3);g.fill();g.strokeStyle='#3cf0ff';g.lineWidth=u*.25;g.stroke();txt(S.msg,W/2,H*.03+u*3,u*2.6,'#fff','center',700);g.globalAlpha=1}
 function overlay(W,H,u,gx){const X=gx||g;X.fillStyle='rgba(5,3,20,.75)';X.fillRect(0,0,W,H)}
 function gameDraw(W,H,u,t){const G=S.g;if(!G)return;
  if(S.game==='gra')graDraw(g,G,W,H);
  else if(S.game==='sfg')G.draw(g,W,H);
  else if(isMK(S.game))G.draw(g,W,H,t);
  else if(S.game==='smd'||S.game==='cat'||S.game==='mra'){g.clearRect(0,0,W,H)}
  // HUD/pausa/fim: no 3D vai num canvas separado por cima (transparente)
  const X=S.game==='smd'||S.game==='cat'||S.game==='mra'?gh:g;if(S.game==='cat'||S.game==='mra'){X.clearRect(0,0,W,H);G.hud(X,W,H,t)}if(S.game==='smd'){X.clearRect(0,0,W,H);const s=G.S;X.font=`900 ${u*5}px system-ui,sans-serif`;X.textAlign='center';X.fillStyle='#fff';X.shadowColor='#000';X.shadowBlur=u;X.fillText(String(s.score),W/2,H*.09);X.font=`800 ${u*2.6}px system-ui,sans-serif`;X.fillText('🪙 '+s.notes+'   '+Math.round(s.speed*.72)*5+' km/h'+(s.dance>0?'   🪩 x2':'')+(s.mag>0?'   🧲':''),W/2,H*.15);if(s.chase>0&&s.alive){X.fillStyle='#ffd23f';X.fillText('🐕 O Sargento Pipoca tá na tua cola!',W/2,H*.21)}X.shadowBlur=0}
  if(S.paused){overlay(W,H,u,X);X.textAlign='center';X.textBaseline='middle';X.font=`900 ${u*7}px system-ui,sans-serif`;X.fillStyle='#fff';X.fillText('PAUSA',W/2,H*.35);['Continuar','Sair do jogo'].forEach((s2,i)=>{X.fillStyle=i===S.pm?'#fff':'rgba(255,255,255,.15)';X.beginPath();X.roundRect(W/2-u*16,H*(.5+i*.12)-u*3.5,u*32,u*7,u*3.5);X.fill();X.font=`800 ${u*3}px system-ui,sans-serif`;X.fillStyle=i===S.pm?'#111':'#fff';X.fillText(s2,W/2,H*(.5+i*.12))})}
  if(S.over){overlay(W,H,u,X);X.textAlign='center';X.textBaseline='middle';X.fillStyle='#fff';X.font=`900 ${u*(S.over.why==='dog'?5:7)}px system-ui,sans-serif`;X.fillText(S.game==='smd'?(S.over.why==='dog'?'O SARGENTO PIPOCA TE PEGOU! 🐕':'BATEU!'):S.game==='gra'?'FIM DA FUGA':S.g&&S.g.overText?S.g.overText():'FIM DE JOGO',W/2,H*.32);X.font=`800 ${u*4}px system-ui,sans-serif`;X.fillText(S.over.sc+' pontos',W/2,H*.45);
   X.font=`700 ${u*2.6}px system-ui,sans-serif`;X.fillStyle='#ffd23f';X.fillText(S.game==='smd'?'+'+(S.over.cn||0)+' 🪙':S.game==='sfg'?'Fase '+S.over.st+' salva! Continua por R$ 10 no menu do jogo':'Recorde: '+(ps(S.game).best||0),W/2,H*.53);X.fillStyle='rgba(255,255,255,.75)';X.fillText(S.game==='sfg'?'✕ voltar pro menu do jogo':'✕ jogar de novo · ○ sair',W/2,H*.66)}}
 function update(dt,act){if(!S.on)return;fullNow=!!act;const changed=sz();if(S.msgT>0)S.msgT-=dt;if(S.scr==='boot')S.boot+=dt;
  if(S.scr==='game'&&S.g&&act&&!S.paused&&!S.over){if(S.game==='gra')graStep(S.g,dt);else if(S.game==='smd')S.g.update(dt);else if(S.game==='sfg')S.g.update(dt);else if(S.game==='cat'||S.game==='mra')S.g.update(dt);else if(isMK(S.game))S.g.update(dt)}
  else if(S.scr==='game'&&S.game==='smd'&&S.g&&S.over)S.g.update(dt);
  draw(performance.now()/1000);return changed}
 return{c,hud,S,D,power,key,update,addGame:c=>addGame(c),games:()=>{rebuild();return GAMES.map(g=>({id:g.id,n:g.n,sub:g.sub,d:g.d,em:g.em,ai:!!g.cfg}))},is3d:()=>S.on&&S.scr==='game'&&(S.game==='smd'||S.game==='cat'||S.game==='mra')&&!!S.g,scene3d:()=>S.g&&S.g.scene,cam3d:()=>S.g&&S.g.cam,bright:()=>D.set.bright||.8,
  title:()=>S.scr==='game'?GAMES.find(x=>x.id===S.game).n:'Neon Station'}}
