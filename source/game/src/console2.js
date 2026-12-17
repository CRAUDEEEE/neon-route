// Jogos novos do Neon Station (ideias originais do Rota Neon). API igual ao Blocos Neon: {S,update(dt),draw(g,W,H,t),key(a,down,rep),reset()}
// brilho (shadowBlur) desenhado uma vez num sprite e reutilizado: mesmo visual, bem mais leve
const _gc=new Map();
function glow(key,R,blur,fn){let c=_gc.get(key);if(!c){const p=Math.ceil(R+blur*2);c=document.createElement('canvas');c.width=c.height=p*2;const x=c.getContext('2d');x.translate(p,p);fn(x);_gc.set(key,c);if(_gc.size>48)_gc.delete(_gc.keys().next().value)}return c}
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const txt=(g,s,x,y,sz,c,al,wt)=>{g.font=`${wt||800} ${sz}px system-ui,sans-serif`;g.fillStyle=c;g.textAlign=al||'left';g.textBaseline='middle';g.fillText(s,x,y)};
function sky(g,W,H,t,a,b){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<40;i++){const x=(i*137.5)%W,y=(i*71.3)%(H*.5);g.globalAlpha=.3+.4*Math.abs(Math.sin(t+i));g.fillRect(x,y,2,2)}g.globalAlpha=1}
function skyline(g,W,H,off,base,col,seed,hmax){g.fillStyle=col;let x=-((off)%120)-120,i=Math.floor(off/120);while(x<W+120){const r=Math.abs(Math.sin((i+seed)*12.9898)*43758.5)%1,w=60+r*60,h=hmax*(.35+r*.65);g.fillRect(x,base-h,w-6,h);x+=w;i++}}

// ================= BLUE: NOITE NOS TELHADOS =================
// O Blue (gato cinza e branco de olho azul) corre pelos telhados da cidade a noite, pula chamines e pega peixinhos.
export function makeBlue(o={}){
 const S={x:0,y:0,vy:0,on:false,jumps:0,hold:0,sc:0,fish:0,best:o.best||0,over:false,t:0,spd:9,roofs:[],items:[],fx:[],land:0};
 const U=40;// 1 metro = 40 px (escala virtual, altura 450)
 function reset(){Object.assign(S,{x:0,y:0,vy:0,on:true,jumps:0,hold:0,sc:0,fish:0,over:false,t:0,spd:9,roofs:[],items:[],fx:[],land:0});let x=-4;for(let i=0;i<6;i++)x=addRoof(x,i===0);S.y=S.roofs[0].h}
 function addRoof(x,first){const gap=first?0:2+Math.random()*Math.min(4.2,1.6+S.spd*.18),w=first?18:5+Math.random()*9,h=1.5+Math.random()*3.5;const r={x:x+gap,w,h,ch:[]};
  if(!first&&Math.random()<.55)r.ch.push(r.x+1.5+Math.random()*(w-3));for(let k=0;k<3;k++)if(Math.random()<.7)S.items.push({x:r.x+1+Math.random()*(w-2),y:h+.9+Math.random()*1.6,k:Math.random()<.08?'star':'fish',got:0});
  S.roofs.push(r);return r.x+w}
 function roofAt(x){for(const r of S.roofs)if(x>=r.x&&x<=r.x+r.w)return r;return null}
 function key(a,down,rep){if(a==='OK'||a==='U'){if(down&&!rep&&!S.over&&S.jumps<2){S.vy=S.jumps?9.5:11.5;S.jumps++;S.on=false;S.hold=.22;o.sfx&&o.sfx('jump')}if(!down)S.hold=0}}
 function update(dt){if(S.over)return;S.t+=dt;S.spd=Math.min(17,9+S.t*.09);S.x+=S.spd*dt;S.sc=Math.floor(S.x)+S.fish*10;if(S.land>0)S.land-=dt;
  if(S.hold>0){S.hold-=dt;S.vy+=14*dt}S.vy-=34*dt;const py=S.y;S.y+=S.vy*dt;const r=roofAt(S.x+.3)||roofAt(S.x-.3);
  if(r&&S.vy<=0&&py>=r.h-.05&&S.y<=r.h){S.y=r.h;S.vy=0;if(!S.on)S.land=.15;S.on=true;S.jumps=0}else if(!r||S.y>r.h+.01)S.on=false;
  if(r&&S.y<r.h-.25&&!(py>=r.h-.05)){/* bateu na parede do predio: escorrega */}
  for(const rf of S.roofs)for(const c of rf.ch)if(Math.abs(S.x-c)<.45&&S.y<rf.h+1.1&&S.y>=rf.h-.1){S.over=true;S.why='ch'}
  for(const it of S.items)if(!it.got&&Math.abs(it.x-S.x)<.7&&Math.abs(it.y-(S.y+.4))<.8){it.got=1;if(it.k==='star'){S.fish+=10;o.sfx&&o.sfx('power')}else{S.fish++;o.sfx&&o.sfx('coin')}S.fx.push({x:it.x,y:it.y,t:0,s:it.k==='star'?'+100':'+10'})}
  if(S.y<-3){S.over=true;S.why='fall'}
  if(S.over){if(S.sc>S.best)S.best=S.sc;o.sfx&&o.sfx('bump');o.over&&o.over(S.sc)}
  const last=S.roofs[S.roofs.length-1];if(last.x+last.w<S.x+30)addRoof(last.x+last.w);S.roofs=S.roofs.filter(r=>r.x+r.w>S.x-12);S.items=S.items.filter(i=>i.x>S.x-12);S.fx=S.fx.filter(f=>(f.t+=dt)<.9)}
 function cat(g,x,y,k,t){// k = px por metro
  const run=S.on?Math.sin(t*S.spd*1.6):0,s=k/40;g.save();g.translate(x,y);g.scale(s,s);if(!S.on)g.rotate(-Math.max(-.4,Math.min(.4,S.vy*.03)));
  const G='#858b96',W='#eeeeee',D='#6e737d';
  // rabo
  g.strokeStyle=G;g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(-22,-22);g.quadraticCurveTo(-40,-30+run*4,-38,-50);g.stroke();g.strokeStyle=W;g.lineWidth=7;g.beginPath();g.moveTo(-38.5,-46);g.lineTo(-38,-50);g.stroke();
  // patas
  g.fillStyle=G;const lg=(dx,ph)=>{g.save();g.translate(dx,-12);g.rotate(Math.sin(t*S.spd*1.6+ph)*(S.on?.7:.2));g.fillRect(-3,0,6,12);g.fillStyle=W;g.fillRect(-3,9,6,4);g.fillStyle=G;g.restore()};lg(-16,0);lg(-10,Math.PI);lg(12,Math.PI);lg(18,0);
  // corpo
  rr(g,-26,-32,50,22,11);g.fillStyle=G;g.fill();g.fillStyle=W;rr(g,-14,-18,30,9,5);g.fill();g.fillStyle=D;for(const sx of[-16,-6,4])g.fillRect(sx,-31,3,6);
  // cabeca
  g.fillStyle=G;g.beginPath();g.arc(26,-36,14,0,7);g.fill();g.beginPath();g.moveTo(16,-46);g.lineTo(18,-60);g.lineTo(26,-49);g.fill();g.beginPath();g.moveTo(28,-49);g.lineTo(35,-60);g.lineTo(38,-45);g.fill();
  g.fillStyle='#f4a7b9';g.beginPath();g.moveTo(19,-49);g.lineTo(20,-56);g.lineTo(24,-50);g.fill();
  g.fillStyle=W;g.beginPath();g.moveTo(26,-50);g.lineTo(30,-36);g.lineTo(22,-36);g.fill();g.beginPath();g.ellipse(28,-29,9,6,0,0,7);g.fill();
  g.fillStyle='#3ea0ff';g.beginPath();g.ellipse(21,-38,3.2,3.6,0,0,7);g.ellipse(33,-38,3.2,3.6,0,0,7);g.fill();g.fillStyle='#0d1a2e';g.fillRect(21,-40,1.6,4);g.fillRect(33,-40,1.6,4);g.fillStyle='#fff';g.fillRect(20,-40,1.2,1.2);g.fillRect(32,-40,1.2,1.2);
  g.fillStyle='#ff9db0';g.beginPath();g.moveTo(26,-32);g.lineTo(30,-32);g.lineTo(28,-30);g.fill();g.restore()}
 function draw(g,W,H,t){const k=H/11.25,cx=W*.3,base=H*.92;sky(g,W,H,t,'#0a0626','#3a1450');
  {const R=H*.08,m=glow('moon'+Math.round(H),R,30,x=>{x.fillStyle='#fff6d8';x.shadowColor='#fff6d8';x.shadowBlur=30;x.beginPath();x.arc(0,0,R,0,7);x.fill()});g.drawImage(m,W*.78-m.width/2,H*.2-m.height/2)}
  skyline(g,W,H,S.x*8,H*.78,'#1c0e3a',3,H*.45);skyline(g,W,H,S.x*18,H*.88,'#2a1450',7,H*.32);
  for(const r of S.roofs){const x=cx+(r.x-S.x)*k,w=r.w*k,y=base-r.h*k;g.fillStyle='#160a2c';g.fillRect(x,y,w,H-y);g.fillStyle='#3cf0ff';g.fillRect(x,y,w,3);
   for(let wy=y+k*.6;wy<H;wy+=k*.9)for(let wx=x+k*.4;wx<x+w-k*.4;wx+=k*.9){const on=Math.sin(wx*.13+wy*.7)>.2;g.fillStyle=on?'rgba(255,210,63,.55)':'rgba(255,255,255,.06)';g.fillRect(wx,wy,k*.35,k*.45)}
   for(const c of r.ch){const chx=cx+(c-S.x)*k;g.fillStyle='#7a3a5a';g.fillRect(chx-k*.3,y-k*1.1,k*.6,k*1.1);g.fillStyle='#ff3ec8';g.fillRect(chx-k*.38,y-k*1.2,k*.76,k*.15);g.fillStyle='rgba(220,220,255,.25)';g.beginPath();g.arc(chx+Math.sin(t*2)*4,y-k*1.6-((t*20)%20),k*.22,0,7);g.fill()}}
  for(const it of S.items){if(it.got)continue;const x=cx+(it.x-S.x)*k,y=base-it.y*k+Math.sin(t*4+it.x)*4;
   if(it.k==='star'){const m=glow('star'+Math.round(k*4),k*.42,14,q=>{q.fillStyle='#ffd23f';q.shadowColor='#ffd23f';q.shadowBlur=14;q.beginPath();for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,rr2=(i%2?.18:.42)*k;q.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}q.fill()});g.drawImage(m,x-m.width/2,y-m.height/2)}
   else{g.fillStyle='#8ff9ff';g.beginPath();g.ellipse(x,y,k*.32,k*.16,0,0,7);g.fill();g.beginPath();g.moveTo(x-k*.28,y);g.lineTo(x-k*.5,y-k*.16);g.lineTo(x-k*.5,y+k*.16);g.fill();g.fillStyle='#0d1a2e';g.fillRect(x+k*.15,y-k*.05,3,3)}}
  cat(g,cx,base-S.y*k,k,t);
  for(const f of S.fx)txt(g,f.s,cx+(f.x-S.x)*k,base-f.y*k-f.t*40,k*.45,`rgba(255,210,63,${1-f.t})`,'center');
  rr(g,W*.02,H*.03,W*.3,H*.1,H*.05);g.fillStyle='rgba(10,6,30,.6)';g.fill();txt(g,'💙 '+S.sc,W*.04,H*.08,H*.05,'#fff');txt(g,'🐟 '+S.fish,W*.2,H*.08,H*.045,'#8ff9ff');
  txt(g,'Recorde: '+Math.max(S.best,S.sc),W*.97,H*.08,H*.035,'#ffd23f','right');
  if(S.t<3)txt(g,'✕ / ↑ pular (2x no ar) · segura pra pular mais alto',W/2,H*.2,H*.035,`rgba(255,255,255,${1-S.t/3})`,'center',700)}
 reset();return{S,update,draw,key,reset,overText:()=>'O Blue pousou macio 💙'}}

// ================= PIZZAIOLO NEON =================
// Os ingredientes caem do ceu da Pizzaria Neon. Pega so o que o pedido pede, na ordem. Errou = perde uma vida.
const ING=[['tomate','#ff3b4a'],['queijo','#ffd23f'],['calabresa','#c0392b'],['cogumelo','#d8c8b0'],['azeitona','#2a2a2a'],['manjericão','#2ad46a'],['milho','#ffe66b']];
const BAD=[['meia','#b56cff'],['parafuso','#9aa0aa'],['peixe','#3cf0ff']];
export function makePizza(o={}){
 const S={x:.5,sc:0,lives:3,order:[],got:0,items:[],t:0,lvl:1,spawn:0,over:false,best:o.best||0,fx:[],oven:0,done:0,keys:new Set()};
 function newOrder(){const n=Math.min(6,3+Math.floor(S.done/2)),a=[];for(let i=0;i<n;i++)a.push(ING[(Math.random()*ING.length)|0][0]);S.order=a;S.got=0}
 function reset(){Object.assign(S,{x:.5,sc:0,lives:3,items:[],t:0,lvl:1,spawn:0,over:false,fx:[],oven:0,done:0});S.keys.clear();newOrder()}
 function key(a,down){if(a==='L'||a==='R'){down?S.keys.add(a):S.keys.delete(a)}}
 function update(dt){if(S.over)return;S.t+=dt;if(S.oven>0){S.oven-=dt;return}
  const sp=1.25;if(S.keys.has('L'))S.x-=sp*dt;if(S.keys.has('R'))S.x+=sp*dt;S.x=Math.max(.1,Math.min(.9,S.x));
  S.spawn-=dt;const rate=Math.max(.45,1.1-S.done*.05);if(S.spawn<=0){S.spawn=rate;const want=S.order[S.got],r=Math.random();let it;
   if(r<.4&&want)it=ING.find(i=>i[0]===want);else if(r<.82)it=ING[(Math.random()*ING.length)|0];else it=BAD[(Math.random()*BAD.length)|0];
   S.items.push({n:it[0],c:it[1],bad:BAD.includes(it),x:.08+Math.random()*.84,y:-.05,v:.22+Math.min(.35,S.done*.025)+Math.random()*.08,r:Math.random()*6})}
  for(const it of S.items){it.y+=it.v*dt;it.r+=dt*2;if(!it.hit&&it.y>.84&&it.y<.92&&Math.abs(it.x-S.x)<.085){it.hit=1;
    if(!it.bad&&it.n===S.order[S.got]){S.got++;S.sc+=50;o.sfx&&o.sfx('coin');S.fx.push({x:it.x,t:0,s:'+50 '+it.n,c:'#7dff5c'});if(S.got>=S.order.length){S.done++;S.sc+=200+S.done*50;S.oven=1.4;o.sfx&&o.sfx('power');S.fx.push({x:.5,t:0,s:'🍕 PIZZA PRONTA! +'+(200+S.done*50),c:'#ffd23f'});setTimeout(newOrder,1400)}}
    else{S.lives--;o.sfx&&o.sfx('crash');S.fx.push({x:it.x,t:0,s:it.bad?'eca, '+it.n+'! 🤢':'não era '+it.n+'!',c:'#ff4d6d'});if(S.lives<=0){S.over=true;if(S.sc>S.best)S.best=S.sc;o.over&&o.over(S.sc)}}}}
  S.items=S.items.filter(i=>!i.hit&&i.y<1.1);S.fx=S.fx.filter(f=>(f.t+=dt)<1.3)}
 function ingDraw(g,n,c,x,y,r,rot){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=c;
  if(n==='queijo'){g.beginPath();g.moveTo(-r,r*.7);g.lineTo(r,r*.7);g.lineTo(0,-r);g.fill();g.fillStyle='#e0b020';g.beginPath();g.arc(-r*.2,r*.2,r*.16,0,7);g.arc(r*.3,r*.35,r*.12,0,7);g.fill()}
  else if(n==='cogumelo'){g.beginPath();g.arc(0,0,r*.85,Math.PI,0);g.fill();g.fillStyle='#f4efe6';g.fillRect(-r*.25,0,r*.5,r*.7)}
  else if(n==='manjericão'){g.beginPath();g.ellipse(0,0,r*.45,r*.9,.6,0,7);g.fill()}
  else if(n==='milho'){for(let i=0;i<3;i++){g.beginPath();g.arc((i-1)*r*.5,0,r*.3,0,7);g.fill()}}
  else if(n==='meia'){g.fillRect(-r*.35,-r,r*.7,r*1.3);g.beginPath();g.ellipse(r*.15,r*.35,r*.6,r*.35,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(-r*.35,-r,r*.7,r*.25)}
  else if(n==='parafuso'){g.fillRect(-r*.15,-r*.6,r*.3,r*1.4);g.fillRect(-r*.45,-r*.8,r*.9,r*.3)}
  else if(n==='peixe'){g.beginPath();g.ellipse(0,0,r*.8,r*.4,0,0,7);g.fill();g.beginPath();g.moveTo(-r*.7,0);g.lineTo(-r*1.1,-r*.4);g.lineTo(-r*1.1,r*.4);g.fill()}
  else{g.beginPath();g.arc(0,0,r*.8,0,7);g.fill();if(n==='azeitona'){g.fillStyle='#111';g.beginPath();g.arc(0,0,r*.3,0,7);g.fill()}if(n==='tomate'){g.fillStyle='#2ad46a';g.fillRect(-r*.15,-r*.95,r*.3,r*.3)}if(n==='calabresa'){g.fillStyle='#ff8a7a';g.beginPath();g.arc(-r*.25,-r*.2,r*.15,0,7);g.arc(r*.25,r*.25,r*.13,0,7);g.fill()}}
  g.restore()}
 function draw(g,W,H,t){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2a0a1a');gr.addColorStop(1,'#120614');g.fillStyle=gr;g.fillRect(0,0,W,H);
  // azulejos e letreiro
  g.strokeStyle='rgba(255,255,255,.05)';for(let x=0;x<W;x+=H*.08){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=H*.08){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  txt(g,'PIZZARIA NEON',W/2,H*.06,H*.055,'#ff3ec8','center',900);
  const k=H*.05;for(const it of S.items)ingDraw(g,it.n,it.c,it.x*W,it.y*H,k*(it.bad?.9:.8),it.r);
  // pizza na mao do pizzaiolo
  const px=S.x*W,py=H*.88;g.fillStyle='#d9a066';g.beginPath();g.ellipse(px,py,W*.085,H*.045,0,0,7);g.fill();g.fillStyle='#ff5b4a';g.beginPath();g.ellipse(px,py,W*.072,H*.036,0,0,7);g.fill();
  for(let i=0;i<S.got;i++){const a=i*2.4,rr2=W*.04*Math.sqrt((i+1)/6);ingDraw(g,S.order[i],ING.find(q=>q[0]===S.order[i])[1],px+Math.cos(a)*rr2,py+Math.sin(a)*rr2*.5,k*.35,a)}
  g.fillStyle='#2a1a10';g.fillRect(px-W*.12,py+H*.04,W*.24,H*.02);
  // pedido
  rr(g,W*.02,H*.12,W*.2,H*(.12+S.order.length*.07),14);g.fillStyle='rgba(255,246,216,.95)';g.fill();txt(g,'PEDIDO #'+(S.done+1),W*.04,H*.16,H*.03,'#2a1a10','left',900);
  S.order.forEach((n,i)=>{const y=H*(.22+i*.07),c=ING.find(q=>q[0]===n)[1];ingDraw(g,n,c,W*.05,y,H*.022,0);txt(g,(i<S.got?'✓ ':i===S.got?'▶ ':'')+n,W*.075,y,H*.03,i<S.got?'#2a8a40':i===S.got?'#c0102a':'#555','left',i===S.got?900:700)});
  txt(g,S.sc+' pts',W*.97,H*.16,H*.045,'#fff','right',900);txt(g,'❤️'.repeat(Math.max(0,S.lives)),W*.97,H*.23,H*.04,'#fff','right');txt(g,'Recorde: '+Math.max(S.best,S.sc),W*.97,H*.29,H*.03,'#ffd23f','right');
  for(const f of S.fx)txt(g,f.s,f.x*W,H*.78-f.t*60,H*.035,f.c,'center',900);
  if(S.oven>0){g.fillStyle=`rgba(255,138,60,${.25*Math.sin(S.oven*6)+.25})`;g.fillRect(0,0,W,H);txt(g,'🔥 forno...',W/2,H*.45,H*.06,'#fff','center',900)}
  if(S.t<3)txt(g,'← → mexe a pizza · pega só o que o pedido pede, na ordem',W/2,H*.5,H*.032,`rgba(255,255,255,${1-S.t/3})`,'center',700)}
 reset();return{S,update,draw,key,reset,overText:()=>'Fechou a pizzaria! 🍕 '+S.done+' pizzas'}}

// ================= RACHA DO KAIQUE =================
// Arrancada de 402 m contra o Kaique. Troca a marcha (✕) quando o ponteiro estiver no verde. ↑ = nitro (1 por corrida).
export function makeRacha(o={}){
 const S={lvl:1,wins:0,sc:0,best:o.best||0,over:false,t:0,st:'cd',cd:3,p:{d:0,v:0,g:1,rpm:0,nit:1,nt:0},k:{d:0,v:0,g:1,rpm:0},msg:'',mt:0,res:null};
 const L=402,GR=[0,1,.78,.62,.5,.42];
 function reset(full){if(full!==false){S.lvl=1;S.wins=0;S.sc=0}Object.assign(S,{over:false,t:0,st:'cd',cd:3,p:{d:0,v:0,g:1,rpm:.2,nit:1,nt:0},k:{d:0,v:0,g:1,rpm:.2,sk:.82+Math.min(.14,S.lvl*.025)},msg:'',mt:0,res:null})}
 function say(m){S.msg=m;S.mt=1.2}
 function shift(){const p=S.p;if(p.g>=5)return;const r=p.rpm;let q;if(r>.82&&r<.93){q=1.0;say('PERFEITA! ⚡');p.v*=1.04;o.sfx&&o.sfx('power')}else if(r>.7&&r<=.98){q=.85;say('Boa!');o.sfx&&o.sfx('lane')}else{q=.6;say(r<=.7?'Cedo demais…':'Estourou! 💥');o.sfx&&o.sfx('bump')}p.g++;p.rpm=Math.max(.15,r*GR[p.g]/GR[p.g-1]*q)}
 function key(a,down,rep){if(!down||rep)return;if(S.st==='end'){if(a==='OK'){if(S.res==='win')reset(false);else{S.over=true;o.over&&o.over(S.sc)}}return}
  if(S.st!=='run')return;if(a==='OK'||a==='X')shift();else if(a==='U'&&S.p.nit){S.p.nit=0;S.p.nt=2.2;say('NITRO! 🔥');o.sfx&&o.sfx('power')}}
 function step(c,dt,isK){const top=[0,22,38,54,70,88][c.g],acc=(isK?c.sk:1)*([0,13,10,8,6.2,4.8][c.g]);c.rpm=Math.min(1.02,c.rpm+dt*(c.g<5?.42+.1/c.g:.18));
  let a=acc*(c.rpm>1?.25:1)*(c.nt>0?1.7:1);if(c.nt>0)c.nt-=dt;c.v=Math.min(top*(c.nt>0?1.15:1),c.v+a*dt);if(c.v>=top*.995&&c.g<5&&!isK)c.rpm=Math.min(1.02,c.rpm+dt*.3);c.d+=c.v*dt;
  if(isK&&c.g<5&&c.rpm>c.sk+.02+Math.random()*.04){c.g++;c.rpm*=GR[c.g]/GR[c.g-1]*(.85+c.sk*.15)}}
 function update(dt){if(S.over)return;S.t+=dt;if(S.mt>0)S.mt-=dt;
  if(S.st==='cd'){S.cd-=dt;if(S.cd<=0){S.st='run';o.sfx&&o.sfx('go')}else if(Math.ceil(S.cd)!==Math.ceil(S.cd+dt))o.sfx&&o.sfx('count');return}
  if(S.st==='run'){step(S.p,dt,false);step(S.k,dt,true);if(S.p.d>=L||S.k.d>=L){S.st='end';const win=S.p.d>=S.k.d;S.res=win?'win':'lose';if(win){S.wins++;S.lvl++;S.sc+=500*S.lvl+Math.max(0,Math.round((S.p.d-S.k.d)*10));o.sfx&&o.sfx('power')}else o.sfx&&o.sfx('crash');if(S.sc>S.best)S.best=S.sc}}}
 function bike(g,x,y,s,col,t,v,isK){g.save();g.translate(x,y);g.scale(s,s);const sp=t*v*.9;
  for(const wx of[-26,26]){g.strokeStyle='#111';g.lineWidth=7;g.beginPath();g.arc(wx,0,13,0,7);g.stroke();g.strokeStyle='#888';g.lineWidth=2;for(let i=0;i<3;i++){const a=sp+i*2.1;g.beginPath();g.moveTo(wx,0);g.lineTo(wx+Math.cos(a)*11,Math.sin(a)*11);g.stroke()}}
  g.fillStyle=col;g.beginPath();g.moveTo(-26,-6);g.lineTo(-8,-22);g.lineTo(18,-22);g.lineTo(28,-8);g.lineTo(6,-6);g.closePath();g.fill();g.fillStyle='#222';g.fillRect(-14,-30,20,6);
  g.fillStyle=isK?'#14143a':'#2a1a40';g.beginPath();g.moveTo(-6,-30);g.lineTo(4,-52);g.lineTo(14,-50);g.lineTo(8,-28);g.fill();g.fillStyle=isK?'#3cf0ff':'#ff3ec8';g.beginPath();g.arc(12,-56,8,0,7);g.fill();g.fillStyle='rgba(0,0,0,.5)';g.fillRect(14,-59,7,4);
  if(v>40){g.fillStyle=`rgba(${isK?'60,240,255':'255,62,200'},.5)`;for(let i=0;i<4;i++)g.fillRect(-60-i*18-(t*300%18),-18+i*5,14,2)}g.restore()}
 function draw(g,W,H,t){sky(g,W,H,t,'#060418','#2a0a3a');const cam=S.p.d,k=W/90;
  skyline(g,W,H,cam*1.5,H*.62,'#170a33',11,H*.35);skyline(g,W,H,cam*4,H*.7,'#24104a',5,H*.22);
  g.fillStyle='#1b1b26';g.fillRect(0,H*.7,W,H*.3);g.fillStyle='#ff3ec8';g.fillRect(0,H*.7,W,3);
  for(let i=-2;i<14;i++){const x=((i*10-cam)%10+10)%10*k+i*0;const xx=(i*10-(cam%10))*k;g.fillStyle='rgba(255,255,255,.5)';g.fillRect(xx,H*.84,k*4,4)}
  const fx=(L-cam)*k+W*.3;if(fx<W+50){g.fillStyle='#fff';for(let i=0;i<8;i++){g.fillStyle=i%2?'#111':'#fff';g.fillRect(fx,H*.7+i*H*.0375,k*.8,H*.0375)}txt(g,'CHEGADA',fx,H*.66,H*.035,'#ffd23f','center',900)}
  const sc=H/400;bike(g,W*.3+(S.k.d-cam)*k,H*.79,sc,'#3cf0ff',t,S.k.v,true);bike(g,W*.3,H*.92,sc*1.1,'#ff3ec8',t,S.p.v,false);
  txt(g,'KAIQUE',W*.3+(S.k.d-cam)*k,H*.62,H*.03,'#8ff9ff','center',900);
  // conta-giros
  const gx=W*.84,gy=H*.3,R=H*.17;g.lineWidth=R*.16;g.strokeStyle='rgba(255,255,255,.12)';g.beginPath();g.arc(gx,gy,R,Math.PI*.8,Math.PI*2.2);g.stroke();
  const A=v=>Math.PI*.8+Math.PI*1.4*v;g.strokeStyle='#2ad46a';g.beginPath();g.arc(gx,gy,R,A(.82),A(.93));g.stroke();g.strokeStyle='#ffd23f';g.beginPath();g.arc(gx,gy,R,A(.7),A(.82));g.stroke();g.beginPath();g.arc(gx,gy,R,A(.93),A(.98));g.stroke();g.strokeStyle='#ff2b4a';g.beginPath();g.arc(gx,gy,R,A(.98),A(1));g.stroke();
  const na=A(Math.min(1.02,S.p.rpm)+(S.p.rpm>.98?Math.sin(t*60)*.01:0));g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(gx,gy);g.lineTo(gx+Math.cos(na)*R*1.05,gy+Math.sin(na)*R*1.05);g.stroke();
  txt(g,String(S.p.g),gx,gy+R*.35,R*.45,'#fff','center',900);txt(g,Math.round(S.p.v*3.6)+' km/h',gx,gy+R*.8,R*.18,'#8ff9ff','center',800);
  txt(g,'Racha '+S.lvl+' · '+Math.max(0,Math.round(L-S.p.d))+' m',W*.03,H*.07,H*.045,'#fff','left',900);txt(g,S.sc+' pts · vitórias: '+S.wins,W*.03,H*.13,H*.032,'#ffd23f');txt(g,S.p.nit?'↑ NITRO pronto':'nitro usado',W*.03,H*.18,H*.03,S.p.nit?'#3cf0ff':'#666');
  {const bx=W*.3,bw=W*.4,by=H*.24;rr(g,bx,by-4,bw,8,4);g.fillStyle='rgba(255,255,255,.15)';g.fill();txt(g,'🏁',bx+bw+14,by,H*.035,'#fff','left');
   for(const[c,col,lb]of[[S.k,'#3cf0ff','K'],[S.p,'#ff3ec8','VOCÊ']]){const x=bx+bw*Math.min(1,c.d/L);g.fillStyle=col;g.beginPath();g.arc(x,by,H*.018,0,7);g.fill();txt(g,lb,x,by+(lb==='K'?-H*.04:H*.04),H*.022,col,'center',900)}
   const df=Math.round(S.p.d-S.k.d);if(S.st==='run')txt(g,(df>=0?'+':'')+df+' m',bx+bw/2,by+H*.08,H*.03,df>=0?'#7dff5c':'#ff4d6d','center',900)}
  if(S.mt>0)txt(g,S.msg,W/2,H*.35,H*.07,'#fff','center',900);
  if(S.st==='cd')txt(g,String(Math.ceil(S.cd)),W/2,H*.4,H*.18,'#ffd23f','center',900);
  if(S.st==='run'&&S.t<4.5)txt(g,'✕ troca a marcha com o ponteiro no VERDE',W/2,H*.5,H*.035,'rgba(255,255,255,.85)','center',700);
  if(S.st==='end'){g.fillStyle='rgba(5,3,20,.7)';g.fillRect(0,0,W,H);txt(g,S.res==='win'?'VENCEU O KAIQUE! 🏁':'O KAIQUE GANHOU 😤',W/2,H*.38,H*.08,S.res==='win'?'#7dff5c':'#ff3ec8','center',900);txt(g,S.res==='win'?'✕ próximo racha (ele fica mais rápido)':'✕ ver pontuação',W/2,H*.52,H*.04,'#fff','center',700)}}
 reset();return{S,update,draw,key,reset,overText:()=>S.wins+' rachas vencidos'}}

// ================= TATU TURBO =================
// Corrida infinita original: o Turbo (tatu de tenis e bone neon) corre pela caatinga no por do sol. Pula mandacarus, vira bolinha pra passar por baixo dos carcaras.
// Pula cones e barris, abaixa dos drones. A velocidade vai subindo.
export function makeDino(o={}){
 const S={x:0,y:0,vy:0,on:true,duck:false,hold:0,sc:0,best:o.best||0,over:false,t:0,spd:10,obs:[],fx:[],next:12,flash:0,mark:500};
 function reset(){Object.assign(S,{x:0,y:0,vy:0,on:true,duck:false,hold:0,sc:0,over:false,t:0,spd:10,obs:[],fx:[],next:14,flash:0,mark:500})}
 function spawn(){const r=Math.random(),late=S.t>18;let ob;
  if(late&&r<.28){const hy=[.35,1.25,2.6][Math.random()*3|0];ob={k:'bird',x:S.x+34,y:hy,w:1.1,h:.55}}
  else if(r<.62){const n=1+(Math.random()*(S.spd>15?3:2)|0);ob={k:'cone',x:S.x+34,y:0,w:.55*n+.1*(n-1),h:.9,n}}
  else{const tall=Math.random()<.5;ob={k:'barrel',x:S.x+34,y:0,w:tall?1.1:1.5,h:tall?1.7:1.15,tall}}
  S.obs.push(ob);const gap=Math.max(7,(12+Math.random()*10)*(S.spd/14));S.next=S.x+gap}
 function key(a,down,rep){if(S.over)return;
  if(a==='OK'||a==='U'){if(down&&!rep&&S.on){S.vy=10.5;S.on=false;S.hold=.2;S.duck=false;o.sfx&&o.sfx('jump')}if(!down)S.hold=0}
  if(a==='D'){S.duck=!!down;if(down&&!S.on)S.vy=Math.min(S.vy,-14)}}
 function box(){return S.duck&&S.on?{x0:S.x-.55,x1:S.x+.75,y0:S.y,y1:S.y+.95}:{x0:S.x-.4,x1:S.x+.5,y0:S.y,y1:S.y+1.75}}
 function update(dt){if(S.over)return;S.t+=dt;S.spd=Math.min(26,10+S.t*.16);S.x+=S.spd*dt;const sc=Math.floor(S.x*.8);
  if(sc>=S.mark){S.mark+=500;S.flash=1;o.sfx&&o.sfx('power');S.fx.push({x:S.x+2,y:3,t:0,s:'+'+(S.mark-500)})}S.sc=sc;if(S.flash>0)S.flash-=dt*1.5;
  if(S.hold>0){S.hold-=dt;S.vy+=16*dt}S.vy-=36*dt;S.y+=S.vy*dt;if(S.y<=0){if(!S.on)S.fx.push({x:S.x,y:0,t:.5,s:''});S.y=0;S.vy=0;S.on=true}
  if(S.x>=S.next)spawn();
  const b=box();for(const ob of S.obs){const x0=ob.x-ob.w/2+.12,x1=ob.x+ob.w/2-.12,y0=ob.y+.05,y1=ob.y+ob.h-.08;if(b.x1>x0&&b.x0<x1&&b.y1>y0&&b.y0<y1){S.over=true;break}}
  if(S.over){if(S.sc>S.best)S.best=S.sc;o.sfx&&o.sfx('bump');o.over&&o.over(S.sc)}
  S.obs=S.obs.filter(ob=>ob.x>S.x-14);S.fx=S.fx.filter(f=>(f.t+=dt)<.9)}
 function dino(g,x,y,k,t){const s=k/40,run=S.on?t*S.spd*1.5:0,dk=S.duck&&S.on;g.save();g.translate(x,y);g.scale(s,s);if(!S.on)g.rotate(-Math.max(-.25,Math.min(.25,S.vy*.02)));
  const SH='#b98a5a',SD='#8a6238',SK='#f0c9a0',BD='#ff3ec8';
  if(dk){// abaixado: vira bolinha rolando
   g.translate(0,-17);g.rotate(run*.9);g.fillStyle=SH;g.beginPath();g.arc(0,0,17,0,7);g.fill();g.strokeStyle=SD;g.lineWidth=3;for(let a=0;a<6;a++){g.beginPath();g.arc(0,0,17,a*1.05,a*1.05+.5);g.lineTo(0,0);g.stroke()}
   g.strokeStyle=BD;g.lineWidth=2;g.beginPath();g.arc(0,0,17,0,7);g.stroke();g.restore();return}
  // rabo
  g.fillStyle=SD;g.beginPath();g.moveTo(-26,-20);g.lineTo(-48,-10+Math.sin(run)*2);g.lineTo(-24,-14);g.fill();
  // patinhas com tenis
  const leg=(dx,ph,back)=>{const a=S.on?Math.sin(run+ph)*.8:(back?.5:-.4);g.save();g.translate(dx,-12);g.rotate(a);g.fillStyle=back?SD:SK;rr(g,-4,0,8,10,3);g.fill();g.fillStyle='#fff';rr(g,-5,8,12,5,2.5);g.fill();g.fillStyle=BD;g.fillRect(-5,11,12,2);g.restore()};
  leg(-16,Math.PI,true);leg(12,0,true);leg(-10,0,false);leg(18,Math.PI,false);
  // casco com faixas
  g.fillStyle=SH;g.beginPath();g.ellipse(-2,-24,30,17,0,Math.PI,0);g.lineTo(28,-14);g.lineTo(-32,-14);g.fill();
  g.strokeStyle=SD;g.lineWidth=3;for(const bx of[-16,-7,2,11]){g.beginPath();g.moveTo(bx,-40);g.quadraticCurveTo(bx+3,-26,bx,-14);g.stroke()}
  g.strokeStyle=BD;g.lineWidth=2;g.beginPath();g.ellipse(-2,-24,30,17,0,Math.PI,0);g.stroke();
  // cabeca com focinho comprido e orelhas
  g.fillStyle=SK;g.beginPath();g.ellipse(30,-24,11,9,-.2,0,7);g.fill();g.beginPath();g.moveTo(36,-28);g.lineTo(52,-20);g.lineTo(37,-17);g.fill();
  g.fillStyle='#4a2a3a';g.beginPath();g.arc(51,-20,2.2,0,7);g.fill();
  g.fillStyle=SH;g.beginPath();g.ellipse(25,-34,3.5,7,-.4,0,7);g.fill();
  g.fillStyle='#14062a';g.beginPath();g.arc(33,-27,S.over?1.2:2.6,0,7);g.fill();g.fillStyle='#fff';g.fillRect(33.5,-28.5,1.2,1.2);
  // bone neon
  g.fillStyle='#3cf0ff';g.beginPath();g.ellipse(27,-33,9,4,-.2,Math.PI,0);g.fill();g.fillRect(31,-34,9,2.5);
  g.restore()}
 function drawOb(g,ob,x,base,k,t){const w=ob.w*k,h=ob.h*k,y=base-ob.y*k;
  if(ob.k==='cone'){// mandacaru pequeno (1 a 3 juntos)
   for(let i=0;i<ob.n;i++){const cx=x-w/2+k*.275+i*k*.65,hh=h*(i%2?.85:1);g.fillStyle='#2fae6a';rr(g,cx-k*.13,y-hh,k*.26,hh,k*.13);g.fill();
    g.fillStyle='#24894f';g.fillRect(cx-k*.02,y-hh+k*.1,k*.04,hh-k*.1);g.fillStyle='#ff3ec8';g.beginPath();g.arc(cx,y-hh,k*.07,0,7);g.fill()}}
  else if(ob.k==='barrel'){// mandacaru grande com bracos
   const cx=x,th=k*.36;g.fillStyle='#2fae6a';rr(g,cx-th/2,y-h,th,h,th/2);g.fill();
   rr(g,cx-w/2,y-h*.62,th*.8,h*.34,th*.4);g.fill();g.fillRect(cx-w/2+th*.2,y-h*.34,w/2-th*.2,th*.6);
   rr(g,cx+w/2-th*.8,y-h*.8,th*.8,h*.4,th*.4);g.fill();g.fillRect(cx,y-h*.46,w/2-th*.2,th*.6);
   g.fillStyle='#24894f';g.fillRect(cx-k*.03,y-h+k*.15,k*.06,h-k*.15);g.fillStyle='#ffd23f';g.beginPath();g.arc(cx,y-h,k*.09,0,7);g.fill()}
  else{// carcara batendo asa
   const bob=Math.sin(t*5+ob.x)*k*.08,dy=y-h*.5+bob,fl=Math.sin(t*14+ob.x);g.save();g.translate(x,dy);
   g.fillStyle='#5a3a2a';g.beginPath();g.moveTo(-k*.1,0);g.lineTo(-k*.55,-k*.45*fl);g.lineTo(k*.15,-k*.05);g.fill();
   g.fillStyle='#7a5238';g.beginPath();g.ellipse(0,0,k*.42,k*.17,0,0,7);g.fill();g.fillStyle='#f3e6d0';g.beginPath();g.arc(-k*.4,-k*.05,k*.14,0,7);g.fill();
   g.fillStyle='#1a1018';g.beginPath();g.ellipse(-k*.42,-k*.12,k*.13,k*.06,0,0,7);g.fill();g.fillStyle='#ff8a3c';g.beginPath();g.moveTo(-k*.52,-k*.06);g.lineTo(-k*.68,0);g.lineTo(-k*.5,k*.02);g.fill();
   g.fillStyle='#14062a';g.fillRect(-k*.45,-k*.08,k*.05,k*.05);g.fillStyle='#5a3a2a';g.beginPath();g.moveTo(k*.35,0);g.lineTo(k*.6,-k*.1);g.lineTo(k*.6,k*.1);g.fill();
   g.fillStyle='#4a2e22';g.beginPath();g.moveTo(-k*.05,0);g.lineTo(-k*.4,k*.4*fl);g.lineTo(k*.2,k*.02);g.fill();g.restore()}}
 function hills(g,W,base,off,col,amp,seed){g.fillStyle=col;g.beginPath();g.moveTo(0,base);for(let x=0;x<=W+20;x+=20){const u=(x+off)*.004;g.lineTo(x,base-amp*(.55+.3*Math.sin(u+seed)+.15*Math.sin(u*2.7+seed*3)))}g.lineTo(W,base+2);g.lineTo(0,base+2);g.fill()}
 function draw(g,W,H,t){const k=H/11.25,cx=W*.22,base=H*.86;sky(g,W,H,t,'#1a0a3a','#ff6a5a');
  {const R=H*.1,m=glow('tsun'+Math.round(H),R,30,x=>{const gr=x.createLinearGradient(0,-R,0,R);gr.addColorStop(0,'#ffd23f');gr.addColorStop(1,'#ff3ec8');x.fillStyle=gr;x.shadowColor='#ff8a3c';x.shadowBlur=30;x.beginPath();x.arc(0,0,R,0,7);x.fill()});g.drawImage(m,W*.72-m.width/2,H*.42-m.height/2)}
  hills(g,W,H*.7,S.x*6,'#5a2a6a',H*.18,1);hills(g,W,base+2,S.x*16,'#3a1a4a',H*.2,4);
  // chao de terra da caatinga
  {const gr=g.createLinearGradient(0,base,0,H);gr.addColorStop(0,'#b5643a');gr.addColorStop(1,'#5a2a2a');g.fillStyle=gr;g.fillRect(0,base,W,H-base)}g.fillStyle='#ffd23f';g.fillRect(0,base,W,2);
  g.fillStyle='rgba(60,20,20,.45)';const off=(S.x*k)%(k*2.3);for(let x=-off;x<W;x+=k*2.3){g.fillRect(x,base+(H-base)*.35,k*.25,3);g.fillRect(x+k*1.1,base+(H-base)*.7,k*.4,3)}
  for(const ob of S.obs)drawOb(g,ob,cx+(ob.x-S.x)*k,base,k,t);
  dino(g,cx,base-S.y*k,k,t);
  for(const f of S.fx)if(f.s)txt(g,f.s,cx+(f.x-S.x)*k,base-f.y*k-f.t*40,k*.5,`rgba(255,210,63,${1-f.t})`,'center');
  if(S.flash>0){g.fillStyle=`rgba(255,210,63,${S.flash*.12})`;g.fillRect(0,0,W,H)}
  rr(g,W*.02,H*.03,W*.27,H*.1,H*.05);g.fillStyle='rgba(10,6,30,.6)';g.fill();txt(g,'🛞 '+String(S.sc).padStart(5,'0'),W*.04,H*.08,H*.05,'#fff');
  txt(g,'Recorde: '+Math.max(S.best,S.sc),W*.97,H*.08,H*.035,'#ffd23f','right');
  if(S.t<3)txt(g,'✕ / ↑ pular (segura = mais alto) · ↓ virar bolinha',W/2,H*.2,H*.035,`rgba(255,255,255,${1-S.t/3})`,'center',700)}
 reset();return{S,update,draw,key,reset,overText:()=>'O Tatu Turbo tropeçou!'}}
