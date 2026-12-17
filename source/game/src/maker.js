// Criador de Jogos IA (Neon Station + app Craude): uma "IA" por regras que le a ideia em portugues
// e monta um jogo de verdade com 4 motores: desviar, pular, nave (tiro) e pegar. Tudo local, sem servidor.
const nrm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const pick=(a,r)=>a[Math.floor((r?r():Math.random())*a.length)];
const has=(n,re)=>re.test(n);
// [regex, emoji, nome]
const HEROES=[[/\bblue\b/,'🐱','Blue'],[/gat[oa]|gatinh|felin/,'🐱','Gato'],[/cachorr|doguinho|\bdog\b|cao\b|cachorrinh/,'🐶','Cachorro'],[/coelh|moru/,'🐰','Coelho'],[/rapos|bolt/,'🦊','Raposa'],
 [/\bf1\b|formula/,'🏎️','F1'],[/\bmoto/,'🏍️','Moto'],[/carr[oi]|carrinh|\bcar\b/,'🚗','Carro'],[/nave|foguete|rocket/,'🚀','Nave'],[/robo/,'🤖','Robô'],[/dino|dinossaur|rex\b/,'🦖','Dino'],
 [/pinguim/,'🐧','Pinguim'],[/tubara/,'🦈','Tubarão'],[/drag[aã]o/,'🐉','Dragão'],[/unicorni/,'🦄','Unicórnio'],[/sapo/,'🐸','Sapo'],[/urso/,'🐻','Urso'],[/passar|pombo|pato\b/,'🐦','Passarinho'],
 [/peix/,'🐟','Peixe'],[/ninja/,'🥷','Ninja'],[/macaco/,'🐵','Macaco'],[/abelh/,'🐝','Abelha'],[/pizza/,'🍕','Pizza'],[/fantasm/,'👻','Fantasma'],[/skate/,'🛹','Skate'],[/bicicl|bike/,'🚲','Bike'],
 [/menin[oa]|garot|pessoa|\beu\b|homem|mulher|herói|heroi/,'🧑','Herói']];
const FOES=[[/policia|viatura|\bpm\b|sargento/,'🚓','polícia'],[/meteor|asteroid/,'☄️','meteoros'],[/alien|\bet\b|invasor|ovni/,'👾','aliens'],[/zumbi/,'🧟','zumbis'],[/fantasm/,'👻','fantasmas'],
 [/bomba/,'💣','bombas'],[/tubara/,'🦈','tubarões'],[/cobra/,'🐍','cobras'],[/aranha/,'🕷️','aranhas'],[/cone|obstacul|buraco/,'🚧','obstáculos'],[/monstr/,'👹','monstros'],[/abelh/,'🐝','abelhas'],
 [/robo/,'🤖','robôs'],[/drag[aã]o/,'🐉','dragões'],[/cachorr|\bdog\b/,'🐕','cachorros'],[/carr[oi]|transit/,'🚙','carros'],[/fogo|chama/,'🔥','fogo'],[/raio|tempestad/,'⚡','raios'],[/pedra|rocha/,'🪨','pedras']];
const ITEMS=[[/moeda|dinheir|grana|ouro/,'🪙','moedas'],[/peix/,'🐟','peixinhos'],[/estrela/,'⭐','estrelas'],[/pizza/,'🍕','pizzas'],[/diamant|joia|cristal/,'💎','diamantes'],[/fruta|maca\b|maça/,'🍎','maçãs'],
 [/banana/,'🍌','bananas'],[/cora[cç]/,'❤️','corações'],[/osso/,'🦴','ossos'],[/cenour/,'🥕','cenouras'],[/doce|bala\b|bombom/,'🍬','doces'],[/sorvet/,'🍦','sorvetes'],[/chocolat/,'🍫','chocolates'],[/hamburg|lanche/,'🍔','lanches'],[/presente/,'🎁','presentes']];
const THEMES=[[/espaco|galaxi|planeta|lua\b|universo/,'Espacial',['#05021a','#1a0a4a','#2a1a6a'],'#7a6cff'],[/mar\b|praia|ocean|agua|fundo do mar/,'do Mar',['#023a5a','#0a6a8a','#0a2a4a'],'#3cf0ff'],
 [/neve|gelo|inverno|natal/,'Gelado',['#a8d8ff','#5a8ac8','#e8f4ff'],'#ffffff'],[/florest|selva|mato|jardim/,'da Selva',['#0a3a1a','#1d6b2e','#0a2a12'],'#7dff5c'],[/desert|areia/,'do Deserto',['#ffb36b','#d97a2a','#7a4a1a'],'#ffd23f'],
 [/lava|vulca|infern/,'Vulcânico',['#2a0505','#8a1a0a','#1a0202'],'#ff5a1a'],[/doce|candy|confeit/,'Doce',['#ff9ad8','#ffd0ef','#b56cff'],'#ff3ec8'],[/noite|cidade|rua|neon|rota/,'Neon',['#05031a','#2a0a4a','#0a0620'],'#ff3ec8']];
const TYPES={dodge:'Desviar',jump:'Pular',shoot:'Nave',catch:'Pegar'};
const ADJ=['Fujão','Turbo','Maluco','Supremo','Lendário','Veloz','Noturno','Radical','Furioso','Mestre'];

export function parseIdea(raw,seed){const n=nrm(raw);let r=seed||Math.random;const notes=[];
 const find=(L,skip)=>{for(const x of L)if(x[1]!==skip&&x[0].test(n))return x;return null};
 let hero=find(HEROES),guess=!hero;if(!hero)hero=pick(HEROES.slice(0,12),r);
 let foe=find(FOES,hero[1]);if(foe&&foe[1]===hero[1])foe=null;const fG=!foe;
 let item=find(ITEMS,hero[1]);const iG=!item;
 let th=find(THEMES);const tG=!th;
 let t=has(n,/nave|espaco|tiro|atira|laser|invasor|alien|guerra|batalha/)?'shoot':has(n,/chuva de|cesta|caindo|cai do ceu/)?'catch':has(n,/pula|plataforma|correr|corre\b|runner|telhado|parkour|obstacul|infinit/)?'jump':has(n,/pega[rn]?\b|pegando|coleta|apanha/)?'catch':has(n,/corrida|estrada|fuga|foge|fugir|desvi|transito|racha|dirig/)?'dodge':null;
 const tG2=!t;if(!t)t=/🚗|🏎️|🏍️|🚲|🛹/.test(hero[1])?'dodge':hero[1]==='🚀'?'shoot':pick(['jump','catch','dodge','jump'],r);
 if(!foe)foe=t==='shoot'?pick([FOES[1],FOES[2]],r):t==='dodge'?(/🚗|🏎️|🏍️/.test(hero[1])?FOES[0]:FOES[9]):pick([FOES[9],FOES[5],FOES[10],FOES[7]],r);
 if(!item)item=t==='shoot'?ITEMS[2]:hero[1]==='🐱'?ITEMS[1]:hero[1]==='🐶'?ITEMS[10]:hero[1]==='🐰'?ITEMS[11]:pick(ITEMS.slice(0,4),r);
 if(!th)th=t==='shoot'?THEMES[0]:hero[1]==='🐟'||hero[1]==='🦈'?THEMES[1]:THEMES[7];
 let spd=1,lives=3;if(has(n,/facil|tranquil|bebe|crianca|calm/)){spd=.8;lives=5}if(has(n,/dificil|hard|impossivel|insano|hardcore|extrem/)){spd=1.35;lives=2}if(has(n,/rapid|veloz|turbo|acelera/))spd+=.25;if(has(n,/lent/))spd-=.2;
 let name=null;const m=raw.match(/(?:chamad[oa]|nome(?:\s+de)?|chama(?:r)?(?:\s+de)?)\s*[:"']?\s*([^,.!?\n"']{2,28})/i);if(m)name=m[1].trim().replace(/^(o|a)\s+/i,s=>s);
 const hn=hero[2]==='Blue'?'Blue':hero[2];if(!name)name=t==='shoot'?`${hn} contra os ${foe[2][0].toUpperCase()+foe[2].slice(1)}`:t==='catch'?`Chuva de ${item[2][0].toUpperCase()+item[2].slice(1)}`:`${hn} ${pick(ADJ,r)} ${th[1]}`;
 name=name.slice(0,30);
 notes.push('🧠 Tipo: '+TYPES[t]+(tG2?' (escolhi pra ti)':''));notes.push('🦸 Herói: '+hero[1]+' '+hero[2]+(guess?' (inventei)':''));notes.push('😈 Perigo: '+foe[1]+' '+foe[2]+(fG?' (inventei)':''));notes.push('✨ Coleta: '+item[1]+' '+item[2]+(iG?' (inventei)':''));notes.push('🎨 Cenário: '+th[1]+(tG?' (inventei)':''));notes.push('⚡ Dificuldade: '+(lives>=5?'fácil':lives<=2?'difícil':'normal')+(spd>1.1?' · rápido':spd<.95?' · calmo':''));
 const d=`${TYPES[t]}: ${t==='shoot'?'atira nos '+foe[2]+' e pega '+item[2]:t==='catch'?'pega '+item[2]+' e foge dos '+foe[2]:t==='jump'?'pula os '+foe[2]+' e pega '+item[2]:'desvia dos '+foe[2]+' e pega '+item[2]}.`;
 return{v:1,t,n:name,he:hero[1],hn,fe:foe[1],it:item[1],th:th[2],ac:th[3],spd:Math.max(.6,Math.min(1.7,spd)),lv:lives,d,idea:raw.slice(0,140),notes}}

export const IDEAS=['um gato pulando telhados pegando peixe','uma nave no espaço contra aliens','um carro fugindo da polícia rápido','chuva de pizza com bombas','um dino na selva pulando cones','um pinguim no gelo pegando estrelas','um robô no vulcão desviando de meteoros','um coelho pegando cenouras, fácil'];

// sprite de emoji em cache (desenhar texto todo frame e caro)
const _ec=new Map();
function emo(e,px){px=Math.max(8,Math.round(px));const k=e+px;let c=_ec.get(k);if(!c){c=document.createElement('canvas');c.width=c.height=Math.ceil(px*1.3);const x=c.getContext('2d');x.font=`${px}px system-ui,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(e,c.width/2,c.height/2+px*.06);_ec.set(k,c);if(_ec.size>60)_ec.delete(_ec.keys().next().value)}return c}
function dE(g,e,x,y,px,flip){const c=emo(e,px);if(flip){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(c,-c.width/2,-c.height/2);g.restore()}else g.drawImage(c,x-c.width/2,y-c.height/2)}

export function makeCustom(cfg,o={}){
 const S={sc:0,best:o.best||0,lives:cfg.lv,t:0,over:false,x:.5,vx:0,lane:1,y:0,vy:0,jumps:0,inv:0,objs:[],shots:[],fx:[],sp:0,spawn:0,cd:0,keys:new Set(),msg:'',msgT:0};
 const L=cfg.t==='dodge'?4:0;
 function reset(){Object.assign(S,{sc:0,lives:cfg.lv,t:0,over:false,x:.5,lane:1,y:0,vy:0,jumps:0,inv:1,objs:[],shots:[],fx:[],spawn:.6,cd:0,msg:'Bora!',msgT:1.2});S.keys.clear()}
 reset();
 const spd=()=>cfg.spd*(1+Math.min(1.2,S.t/70));
 function hit(){if(S.inv>0)return;S.lives--;S.inv=1.6;o.sfx&&o.sfx('crash');S.msg=S.lives>0?'Ai! '+'❤️'.repeat(S.lives):'';S.msgT=1;if(S.lives<=0){S.over=true;if(S.sc>S.best)S.best=S.sc;o.over&&o.over(S.sc)}}
 function got(ob){S.sc+=25;S.fx.push({x:ob.x,y:ob.y,t:0});o.sfx&&o.sfx('coin')}
 function update(dt){if(S.over)return;S.t+=dt;S.sc+=Math.round(dt*10*spd());if(S.inv>0)S.inv-=dt;if(S.msgT>0)S.msgT-=dt;if(S.cd>0)S.cd-=dt;
  const v=spd();S.spawn-=dt;
  for(const f of S.fx)f.t+=dt;S.fx=S.fx.filter(f=>f.t<.6);
  if(cfg.t==='jump'){// lado: heroi em x=.22, chao em y=0 (unidades = altura da tela)
   S.vy-=2.6*dt;S.y+=S.vy*dt;if(S.y<=0){S.y=0;S.vy=0;S.jumps=0}if(S.vy>0&&!S.keys.has('J'))S.vy-=2.2*dt;
   if(S.spawn<=0){S.spawn=(.75+Math.random()*.9)/v;if(Math.random()<.62)S.objs.push({k:'f',x:1.15,y:0,s:.09+Math.random()*.03});else S.objs.push({k:'i',x:1.15,y:.12+Math.random()*.22,s:.07})}
   for(const ob of S.objs){ob.x-=dt*.42*v;const dx=Math.abs(ob.x-.22),dy=Math.abs((ob.y+ob.s/2)-(S.y+.05));if(!ob.d&&dx<(ob.s*.5+.035)&&dy<(ob.s*.5+.04)){ob.d=1;if(ob.k==='i')got(ob);else hit()}}
  }else if(cfg.t==='dodge'){// cima: 4 faixas, heroi embaixo
   if(S.spawn<=0){S.spawn=(.5+Math.random()*.5)/v;const ln=Math.floor(Math.random()*L);S.objs.push({k:Math.random()<.7?'f':'i',ln,x:(ln+.5)/L,y:-.1,s:.1})}
   S.x+=(((S.lane+.5)/L)-S.x)*Math.min(1,dt*14);
   for(const ob of S.objs){ob.y+=dt*.55*v;if(!ob.d&&Math.abs(ob.y-.82)<.08&&Math.abs(ob.x-S.x)<.09){ob.d=1;if(ob.k==='i')got(ob);else hit()}}
  }else{// nave e pegar: heroi embaixo, anda livre
   const ax=(S.keys.has('R')?1:0)-(S.keys.has('L')?1:0);S.x=Math.max(.06,Math.min(.94,S.x+ax*dt*.75));
   if(cfg.t==='shoot'){if(S.keys.has('J')&&S.cd<=0){S.cd=.22;S.shots.push({x:S.x,y:.8});o.sfx&&o.sfx('tap')}for(const s of S.shots)s.y-=dt*1.4;S.shots=S.shots.filter(s=>s.y>-.05&&!s.d)}
   if(S.spawn<=0){S.spawn=(cfg.t==='shoot'?.55:.42)/v*(.7+Math.random()*.6);S.objs.push({k:Math.random()<(cfg.t==='shoot'?.8:.55)?'f':'i',x:.06+Math.random()*.88,y:-.08,s:.09,w:(Math.random()-.5)*.3})}
   for(const ob of S.objs){ob.y+=dt*(cfg.t==='shoot'?.28:.38)*v;if(cfg.t==='shoot')ob.x=Math.max(.05,Math.min(.95,ob.x+Math.sin(S.t*2+ob.w*20)*dt*.08));
    if(cfg.t==='shoot'&&ob.k==='f'&&!ob.d)for(const s of S.shots)if(!s.d&&Math.abs(s.x-ob.x)<.05&&Math.abs(s.y-ob.y)<.06){s.d=1;ob.d=1;S.sc+=50;S.fx.push({x:ob.x,y:ob.y,t:0,b:1});o.sfx&&o.sfx('crash')}
    if(!ob.d&&Math.abs(ob.y-.86)<.07&&Math.abs(ob.x-S.x)<.07){ob.d=1;if(ob.k==='i')got(ob);else hit()}}
  }
  S.objs=S.objs.filter(ob=>!ob.d&&ob.x>-.2&&ob.y<1.2)}
 function key(a,down,rep){if(cfg.t==='dodge'){if(down&&!rep){if(a==='L')S.lane=Math.max(0,S.lane-1);else if(a==='R')S.lane=Math.min(L-1,S.lane+1)}return}
  if(cfg.t==='jump'){if(a==='OK'||a==='U'||a==='X'){if(down&&!rep&&S.jumps<2){S.vy=S.jumps?1.05:1.2;S.jumps++;o.sfx&&o.sfx('tap')}if(down)S.keys.add('J');else S.keys.delete('J')}return}
  const m={L:'L',R:'R',OK:'J',U:'J',X:'J'}[a];if(!m)return;if(down)S.keys.add(m);else S.keys.delete(m)}
 function draw(g,W,H,t){const[c1,c2,c3]=cfg.th,u=H/100;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,W,H);
  // fundo: pontinhos (estrelas/bolhas/neve) e faixa de cor de destaque
  g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<30;i++){const px=((i*97.3+(cfg.t==='jump'?-t*20*(1+i%3):0))%W+W)%W,py=(((i*53.1)%H)+(cfg.t!=='jump'?t*30*(1+i%3):0))%H;g.fillRect(px,py,2+i%2,2+i%2)}
  if(cfg.t==='jump'){const gy=H*.82;g.fillStyle=c3;g.fillRect(0,gy,W,H-gy);g.fillStyle=cfg.ac;g.fillRect(0,gy,W,u*.8);for(let i=0;i<14;i++){const x=((i*W/12-(S.t*.42*spd()*W)%(W/12))+W)%W;g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,gy+u*3,W/24,u*2)}
   for(const ob of S.objs)dE(g,ob.k==='i'?cfg.it:cfg.fe,ob.x*W,gy-(ob.y+ob.s/2)*H,ob.s*H*1.1,ob.k==='f');
   if(!(S.inv>0&&(t*12|0)%2))dE(g,cfg.he,W*.22,gy-(S.y+.055)*H,H*.12,true)}
  else if(cfg.t==='dodge'){const rw=W*.5,rx=(W-rw)/2;g.fillStyle=c3;g.fillRect(rx,0,rw,H);g.fillStyle=cfg.ac;g.fillRect(rx-u,0,u,H);g.fillRect(rx+rw,0,u,H);g.fillStyle='rgba(255,255,255,.45)';
   for(let i=1;i<L;i++)for(let y=-1;y<11;y++){g.fillRect(rx+rw*i/L-u*.3,((y*H/8+(S.t*.55*spd()*H))%(H*1.25))-H*.1,u*.6,H/16)}
   for(const ob of S.objs)dE(g,ob.k==='i'?cfg.it:cfg.fe,rx+ob.x*rw,ob.y*H,rw/L*.7);
   if(!(S.inv>0&&(t*12|0)%2))dE(g,cfg.he,rx+S.x*rw,H*.82,rw/L*.75)}
  else{for(const s of S.shots){g.fillStyle=cfg.ac;g.fillRect(S.x*0+s.x*W-u*.4,s.y*H-u*2,u*.8,u*4)}
   for(const ob of S.objs)dE(g,ob.k==='i'?cfg.it:cfg.fe,ob.x*W,ob.y*H,H*.09);
   if(cfg.t==='catch'){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,H*.93,W,H*.07)}
   if(!(S.inv>0&&(t*12|0)%2))dE(g,cfg.he,S.x*W,H*.86,H*.1)}
  for(const f of S.fx){g.globalAlpha=1-f.t/.6;g.fillStyle=f.b?'#ffd23f':'#fff';g.font=`900 ${u*3}px system-ui,sans-serif`;g.textAlign='center';const fx=cfg.t==='dodge'?(W*.25+f.x*W*.5):f.x*W,fy=cfg.t==='jump'?H*.82-(f.y+.05)*H:f.y*H;g.fillText(f.b?'💥 +50':'+25',fx,fy-f.t*H*.08);g.globalAlpha=1}
  // HUD
  g.textAlign='left';g.textBaseline='middle';g.font=`900 ${u*4}px system-ui,sans-serif`;g.fillStyle='#fff';g.fillText(String(S.sc),u*3,u*6);g.font=`700 ${u*2.4}px system-ui,sans-serif`;g.fillStyle='rgba(255,255,255,.7)';g.fillText(cfg.n,u*3,u*11);
  g.textAlign='right';g.font=`${u*3.4}px system-ui,"Segoe UI Emoji",sans-serif`;g.fillText('❤️'.repeat(Math.max(0,S.lives)),W-u*3,u*6);
  g.font=`600 ${u*2.2}px system-ui,sans-serif`;g.fillStyle='rgba(255,255,255,.5)';g.fillText(cfg.t==='jump'?'✕ pular (2x = pulo duplo)':cfg.t==='dodge'?'← → trocar de faixa':cfg.t==='shoot'?'← → mover · ✕ atirar':'← → mover',W-u*3,H-u*4);
  if(S.msgT>0&&S.msg){g.textAlign='center';g.globalAlpha=Math.min(1,S.msgT*2);g.font=`900 ${u*6}px system-ui,sans-serif`;g.fillStyle='#fff';g.fillText(S.msg,W/2,H*.4);g.globalAlpha=1}}
 return{S,update,draw,key,reset,overText:()=>'FIM DE JOGO'}}

// ---------- Calculadora (usada pelo app Calculadora, Craude e Criador IA) ----------
// Le conta escrita ou falada: "quanto é 25 x 4", "raiz de 81", "2 elevado a 10", "15% de 200", "(3+4)*2". Sem eval.
export function calcPrep(raw){let s=nrm(raw).replace(/quanto (e|eh|da|fica)|calcula(r)?|resultado de|me (diz|fala)|por favor|pfv|\?|=|\bigual\b/g,' ');
 s=s.replace(/×|\bvezes\b/g,'*').replace(/÷|\bdividido por\b|\bsobre\b/g,'/').replace(/−|\bmenos\b/g,'-').replace(/\bmais\b/g,'+').replace(/\belevado (a|ao|na)\b|\*\*/g,'^').replace(/\bao quadrado\b/g,'^2').replace(/\bao cubo\b/g,'^3')
  .replace(/√|\braiz( quadrada)?( de)?\b/g,' r ').replace(/(\d),(\d)/g,'$1.$2').replace(/(\d)\s*x\s*(?=[\d(r])/g,'$1*').replace(/(\d+(?:\.\d+)?)\s*%\s*(de|do|da)\b/g,'($1/100)*').replace(/(\d+(?:\.\d+)?)\s*%/g,'($1/100)');
 s=s.replace(/[^0-9.+\-*/^()r ]/g,' ').replace(/\s+/g,'');return s}
export function calcExpr(raw){const s=calcPrep(raw);if(!/\d/.test(s))return null;let i=0;const pk=()=>s[i];
 function num(){const m=s.slice(i).match(/^\d*\.?\d+/);if(!m)throw 0;i+=m[0].length;return +m[0]}
 function prim(){if(pk()==='('){i++;const v=ex();if(pk()===')')i++;return v}if(pk()==='r'){i++;const v=un();if(v<0)throw 1;return Math.sqrt(v)}return num()}
 function un(){if(pk()==='-'){i++;return -un()}if(pk()==='+'){i++;return un()}return pw()}
 function pw(){let b=prim();while(pk()==='('||pk()==='r'){b*=prim()}if(pk()==='^'){i++;return Math.pow(b,un())}return b}
 function tm(){let v=un();while(pk()==='*'||pk()==='/'){const o=s[i++],w=un();if(o==='/'&&w===0)throw 2;v=o==='*'?v*w:v/w}return v}
 function ex(){let v=tm();while(pk()==='+'||pk()==='-'){const o=s[i++],w=tm();v=o==='+'?v+w:v-w}return v}
 try{const v=ex();if(i<s.length||!isFinite(v))return null;return v}catch(e){return e===2?'div0':e===1?'neg':null}}
export function calcFmt(v){if(v==='div0')return 'Não dá pra dividir por zero 😅';if(v==='neg')return 'Raiz de número negativo não existe nos reais 🤓';const a=Math.abs(v);return (a>=1e15||(a<1e-6&&a>0))?v.toExponential(6).replace('.',','):String(Math.round(v*1e10)/1e10).replace('.',',')}
// e uma conta? (tem numero e operador, ou raiz/elevado)
export function isCalc(raw){const s=calcPrep(raw);return /\d/.test(s)&&/[+\-*/^r(]|\/100/.test(s.replace(/^-/,''))&&calcExpr(raw)!=null}
