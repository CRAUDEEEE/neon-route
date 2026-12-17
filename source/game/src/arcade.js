// ARCADE NEON: jogos originais curtinhos que rodam no celular (app Rota Neon) e no Neon Station.
// Todos seguem a mesma interface: make*(o) -> {S,update(dt),draw(g,W,H,t),key(a,down,rep),reset(),overText()}
// o = {sfx(n), best, over(score)} · teclas: L R U D OK X
const PI=Math.PI;
const rr=(g,x,y,w,h,r)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)};
const tx=(g,s,x,y,sz,c,al='left',wt=800)=>{g.font=`${wt} ${Math.max(6,sz)}px system-ui,sans-serif`;g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)};
const vbg=(g,W,H,a,b)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,W,H)};
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// campo logico: o lado menor tem 90 unidades; o maior se adapta (celular em pe ou TV deitada)
function field(W,H){const k=Math.min(W,H)/90;return{k,fw:W/k,fh:H/k}}
function hud(g,W,H,em,sc,best,extra){const u=Math.min(W,H)/100;g.fillStyle='rgba(8,4,24,.6)';rr(g,u*2,u*2,u*30,u*8,u*4);g.fill();tx(g,em+' '+sc,u*4,u*6,u*4.4,'#fff');tx(g,'Recorde '+Math.max(best,sc),W-u*3,u*6,u*3.4,'#ffd23f','right');if(extra)tx(g,extra,W/2,u*6,u*3.4,'#8ff9ff','center')}
function hint(g,W,H,s,t){if(t>3.5)return;const u=Math.min(W,H)/100;tx(g,s,W/2,H*.22,u*3.6,`rgba(255,255,255,${Math.min(1,3.5-t)})`,'center',700)}
function base(o,S){return{done(sc){if(S.over)return;S.over=true;if(sc>S.best)S.best=sc;o.sfx&&o.sfx('bump');o.over&&o.over(sc)},sfx:n=>o.sfx&&o.sfx(n)}}

// ================= GRA (o original pixelado: F1 contra a policia) =================
export function makeGRA(o={}){const S={best:o.best||0,over:false},Hd=new Set();let G;const B=base(o,S);
 const lo=document.createElement('canvas');lo.width=640;lo.height=360;const l=lo.getContext('2d');
 function reset(){S.over=false;Hd.clear();G={t:0,x:80,v:60,sc:0,lives:3,stars:0,peds:[],cars:[],cops:[],spl:[],inv:0,nitro:0,nCd:0,shake:0,msg:'VAI!',msgT:1.5};S.sc=0}
 function hit(m){G.lives--;G.inv=2;G.shake=.5;G.msg=m;G.msgT=1.4;B.sfx('crash');if(G.lives<=0){G.dead=1;setTimeout(()=>B.done(G.sc),700)}}
 function update(dt){if(S.over||G.dead)return;G.t+=dt;const L=Hd.has('L'),R=Hd.has('R'),U=Hd.has('U'),Dn=Hd.has('D');
  const vmax=G.nitro>0?150:105;G.v+=((U?vmax:Dn?35:70)-G.v)*Math.min(1,dt*(U||G.nitro>0?1.4:2));G.x+=((R?1:0)-(L?1:0))*dt*(60+G.v*.35);G.x=clamp(G.x,46,114);
  if(G.nitro>0)G.nitro-=dt;if(G.nCd>0)G.nCd-=dt;if(G.inv>0)G.inv-=dt;if(G.msgT>0)G.msgT-=dt;G.shake=Math.max(0,G.shake-dt);const dy=G.v*dt;
  if(Math.random()<dt*(1.2+G.t*.01)){const Lf=Math.random()<.5;G.peds.push({x:Lf?38:122,y:-6,vx:(Lf?1:-1)*(10+Math.random()*14),d:0})}
  if(Math.random()<dt*(.8+G.t*.012))G.cars.push({x:52+Math.random()*56,y:-12,v:20+Math.random()*25,c:['#3cf0ff','#ffd23f','#7dff5c','#ffffff'][Math.random()*4|0]});
  for(const p of G.peds){p.y+=dy;if(!p.d)p.x+=p.vx*dt}for(const c of G.cars)c.y+=dy-c.v*dt;for(const s of G.spl){s.y+=dy;s.t+=dt}
  for(const p of G.peds)if(!p.d&&Math.abs(p.y-62)<5&&Math.abs(p.x-G.x)<6){p.d=1;G.sc+=100*(1+G.stars);G.spl.push({x:p.x,y:p.y,t:0});G.shake=.25;G.stars=Math.min(5,G.stars+1);B.sfx('smash');if(G.cops.length<G.stars)G.cops.push({x:G.x+(Math.random()<.5?-20:20),y:100})}
  for(const c of G.cars)if(G.inv<=0&&Math.abs(c.y-62)<10&&Math.abs(c.x-G.x)<8){hit('BATEU!');c.y=200}
  for(const c of G.cops){const tx2=G.x+Math.sin(G.t*2+c.x)*4,ty=G.nitro>0?100:66+Math.max(0,(G.v-60)*.25);c.x+=(tx2-c.x)*Math.min(1,dt*1.6);c.y+=(ty-c.y)*Math.min(1,dt*(G.nitro>0?2.5:.5));
   if(G.inv<=0&&Math.abs(c.y-62)<8&&Math.abs(c.x-G.x)<7){hit('PEGO!');G.cops.length=0;G.stars=0;break}}
  if(G.nitro>0&&G.cops.length&&G.cops[0].y>95){G.cops.length=0;G.stars=0;G.msg='DESPISTOU!';G.msgT=1.4}
  G.peds=G.peds.filter(p=>p.y<100);G.cars=G.cars.filter(c=>c.y<110&&c.y>-40);G.spl=G.spl.filter(s=>s.y<100);G.df=(G.df||0)+dy*.2;if(G.df>=1){G.sc+=G.df|0;G.df%=1};S.sc=G.sc}
 function draw(g,Wd,Hd2,tt){l.setTransform(4,0,0,4,0,0);const t=G.t,off=(G.t*G.v)%16;l.fillStyle='#1d6b2e';l.fillRect(0,0,160,90);l.fillStyle='#2a2a34';l.fillRect(40,0,80,90);
  for(let y=-16;y<90;y+=16){l.fillStyle='#e8e8e8';l.fillRect(79,y+off,2,8);l.fillStyle=((y/16|0)%2)?'#ff2b4a':'#fff';l.fillRect(38,y+off,3,8);l.fillRect(119,y+off,3,8)}
  for(let y=-24;y<90;y+=24){const yy=y+(off*1.5)%24;l.fillStyle='#7a4a1a';l.fillRect(16,yy,2,7);l.fillStyle='#2ad46a';l.fillRect(12,yy-3,10,4);l.fillStyle='#b56cff';l.fillRect(132,yy+12,20,14);l.fillStyle='#ffd23f';l.fillRect(136,yy+16,3,3);l.fillRect(144,yy+16,3,3)}
  for(const s of G.spl){l.fillStyle='#c0102a';l.fillRect(s.x-4,s.y-2,8,4);l.fillRect(s.x-2,s.y-4,4,8);if(s.t<1){l.fillStyle='#ffd23f';l.font='bold 7px monospace';l.fillText('+100',s.x-8,s.y-8-s.t*8)}}
  for(const p of G.peds)if(!p.d){const f=(t*8|0)%2;l.fillStyle='#e0b090';l.fillRect(p.x-1,p.y-4,3,3);l.fillStyle=['#3cf0ff','#ffd23f','#ff8a3c'][(p.x|0)%3];l.fillRect(p.x-2,p.y-1,5,4);l.fillStyle='#222';l.fillRect(p.x-2+f,p.y+3,2,2);l.fillRect(p.x+1-f,p.y+3,2,2)}
  for(const c of G.cars){const x=c.x|0,y=c.y|0;l.fillStyle=c.c;l.fillRect(x-4,y-7,8,14);l.fillStyle='#14143a';l.fillRect(x-3,y-3,6,4);l.fillStyle='#111';l.fillRect(x-5,y-5,1,3);l.fillRect(x+4,y-5,1,3);l.fillRect(x-5,y+3,1,3);l.fillRect(x+4,y+3,1,3)}
  const cx=G.x|0;if(!(G.inv>0&&(t*10|0)%2)){l.fillStyle='#111';l.fillRect(cx-6,56,3,5);l.fillRect(cx+3,56,3,5);l.fillRect(cx-6,65,3,5);l.fillRect(cx+3,65,3,5);l.fillStyle='#ff2b4a';l.fillRect(cx-2,54,4,17);l.fillRect(cx-5,54,10,2);l.fillRect(cx-5,69,10,2);l.fillStyle='#ffd23f';l.fillRect(cx-1,60,2,3);if(G.nitro>0){l.fillStyle=(t*20|0)%2?'#3cf0ff':'#fff';l.fillRect(cx-1,71,2,3+(t*30|0)%3)}}
  for(const c of G.cops){const x=c.x|0,y=c.y|0;l.fillStyle='#e8eaf0';l.fillRect(x-3,y-5,7,11);l.fillStyle='#14143a';l.fillRect(x-3,y-2,7,4);l.fillStyle=(t*6|0)%2?'#ff2b4a':'#2b6bff';l.fillRect(x-2,y-6,2,2);l.fillStyle=(t*6|0)%2?'#2b6bff':'#ff2b4a';l.fillRect(x+1,y-6,2,2)}
  l.fillStyle='#000';l.fillRect(0,0,160,10);l.font='bold 8px monospace';l.textAlign='left';l.textBaseline='alphabetic';l.fillStyle='#ffd23f';l.fillText('GRA',3,8);l.fillStyle='#fff';l.fillText(String(G.sc).padStart(6,'0'),56,8);l.fillStyle='#ff3ec8';l.fillText('★'.repeat(G.stars)+'☆'.repeat(5-G.stars),104,8);
  l.fillStyle='#ff2b4a';for(let i=0;i<G.lives;i++)l.fillRect(150-i*6,82,4,4);l.fillStyle=G.nCd>0?'#555':'#3cf0ff';l.fillRect(4,82,G.nCd>0?Math.max(1,24*(1-G.nCd/6)):24,4);
  if(G.msgT>0){l.font='bold 12px monospace';l.textAlign='center';l.fillStyle='#000';l.fillText(G.msg,81,41);l.fillStyle='#ffd23f';l.fillText(G.msg,80,40);l.textAlign='left'}
  const sh=G.shake>0?(Math.random()-.5)*G.shake*24:0;g.imageSmoothingEnabled=false;const k=Math.min(Wd/160,Hd2/90),w=160*k,h=90*k;g.fillStyle='#000';g.fillRect(0,0,Wd,Hd2);g.drawImage(lo,(Wd-w)/2+sh,(Hd2-h)/2,w,h);g.imageSmoothingEnabled=true;
  if(G.t<3){const u=Math.min(Wd,Hd2)/100;tx(g,'← → desvia · ↑ acelera · ↓ freia · ✕ nitro',Wd/2,(Hd2+h)/2-u*16,u*3.2,`rgba(255,255,255,${1-G.t/3})`,'center',700)}}
 function key(a,down,rep){if(!down){Hd.delete(a);return}Hd.add(a);if(!rep&&(a==='OK'||a==='X')&&G.nCd<=0&&!G.dead){G.nitro=1.6;G.nCd=6;G.msg='NITRO!';G.msgT=.8;B.sfx('power')}}
 reset();return{S,update,draw,key,reset,overText:()=>'FIM DA FUGA'}}

// ================= Fio Neon: um rastro de luz que cresce pegando energia =================
export function makeFio(o={}){const S={best:o.best||0,over:false,sc:0};const B=base(o,S);let Z;
 function reset(){S.over=false;S.sc=0;Z={dir:[1,0],q:[],body:[],grow:3,step:0,iv:.12,food:null,cols:0,rows:0,t:0,dead:0,boost:0}}
 function place(){for(let n=0;n<200;n++){const f={x:Math.random()*Z.cols|0,y:Math.random()*Z.rows|0,gold:Math.random()<.15};if(!Z.body.some(b=>b.x===f.x&&b.y===f.y)){Z.food=f;return}}}
 function update(dt){if(S.over)return;Z.t+=dt;if(!Z.cols||Z.dead)return;Z.step+=dt;const iv=Math.max(.055,Z.iv-S.sc*.00004);if(Z.step<iv)return;Z.step=0;
  if(Z.q.length){const d=Z.q.shift();if(d[0]!==-Z.dir[0]||d[1]!==-Z.dir[1])Z.dir=d}
  const h=Z.body[0],n={x:h.x+Z.dir[0],y:h.y+Z.dir[1]};
  if(n.x<0||n.y<0||n.x>=Z.cols||n.y>=Z.rows||Z.body.some(b=>b.x===n.x&&b.y===n.y)){Z.dead=1;B.sfx('crash');setTimeout(()=>B.done(S.sc),600);return}
  Z.body.unshift(n);if(Z.food&&n.x===Z.food.x&&n.y===Z.food.y){const v=Z.food.gold?50:10;S.sc+=v;Z.grow+=Z.food.gold?5:3;B.sfx('coin');place()}if(Z.grow>0)Z.grow--;else Z.body.pop()}
 function draw(g,W,H,t){vbg(g,W,H,'#060418','#14062a');const{k,fw,fh}=field(W,H),c=5,top=11;
  if(!Z.cols){Z.cols=Math.floor(fw/c)-1;Z.rows=Math.floor((fh-top)/c)-1;const cx=Z.cols>>1,cy=Z.rows>>1;Z.body=[{x:cx,y:cy},{x:cx-1,y:cy},{x:cx-2,y:cy}];place()}
  const ox=(fw-Z.cols*c)/2*k,oy=(top+(fh-top-Z.rows*c)/2)*k,s=c*k;
  g.strokeStyle='rgba(60,240,255,.08)';g.lineWidth=1;for(let i=0;i<=Z.cols;i++){g.beginPath();g.moveTo(ox+i*s,oy);g.lineTo(ox+i*s,oy+Z.rows*s);g.stroke()}for(let j=0;j<=Z.rows;j++){g.beginPath();g.moveTo(ox,oy+j*s);g.lineTo(ox+Z.cols*s,oy+j*s);g.stroke()}
  g.strokeStyle='#ff3ec8';g.lineWidth=Math.max(2,k*.8);g.strokeRect(ox,oy,Z.cols*s,Z.rows*s);
  if(Z.food){const f=Z.food,pu=1+Math.sin(t*8)*.15;g.fillStyle=f.gold?'#ffd23f':'#7dff5c';g.beginPath();g.arc(ox+(f.x+.5)*s,oy+(f.y+.5)*s,s*.38*pu,0,7);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(ox+(f.x+.4)*s,oy+(f.y+.4)*s,s*.12,0,7);g.fill()}
  Z.body.forEach((b,i)=>{const a=1-i/Math.max(1,Z.body.length)*.6;g.fillStyle=i===0?'#ffffff':`rgba(60,240,255,${a})`;rr(g,ox+b.x*s+s*.08,oy+b.y*s+s*.08,s*.84,s*.84,s*.25);g.fill()});
  if(Z.dead){g.fillStyle='rgba(255,62,200,.18)';g.fillRect(0,0,W,H)}
  hud(g,W,H,'⚡',S.sc,S.best,'tamanho '+Z.body.length);hint(g,W,H,'setas: virar · pega as bolinhas de energia',Z.t)}
 function key(a,down){if(!down)return;const d={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]}[a];if(d&&Z.q.length<3)Z.q.push(d)}
 reset();return{S,update,draw,key,reset,overText:()=>'O FIO ENROSCOU!'}}

// ================= Pipa Voadora: puxa a linha pra pipa subir, desvia dos fios dos postes =================
export function makePipa(o={}){const S={best:o.best||0,over:false,sc:0};const B=base(o,S);let P;
 function reset(){S.over=false;S.sc=0;P={y:45,vy:0,t:0,obs:[],next:40,x:0,dead:0,tail:[],stars:Array.from({length:40},()=>[Math.random(),Math.random()*.6])}}
 function update(dt){if(S.over)return;P.t+=dt;if(P.dead){P.vy+=80*dt;P.y+=P.vy*dt;return}const sp=32+Math.min(30,S.sc*.6);P.x+=sp*dt;P.vy+=70*dt;P.vy=Math.min(P.vy,60);P.y+=P.vy*dt;
  if(P.x>P.next){P.obs.push({x:P.x+120,gap:rnd(.3,.7),h:Math.max(20,30-S.sc*.25),done:0});P.next=P.x+rnd(45,60)}
  P.tail.unshift(P.y);if(P.tail.length>14)P.tail.pop();
  const fh=P.fh||90;if(P.y<4||P.y>fh-6){P.dead=1;B.sfx('crash');setTimeout(()=>B.done(S.sc),800);return}
  for(const ob of P.obs){const dx=ob.x-P.x-P.px;if(Math.abs(dx)<5){const gy=ob.gap*fh;if(P.y<gy-ob.h/2+3||P.y>gy+ob.h/2-3){P.dead=1;B.sfx('crash');setTimeout(()=>B.done(S.sc),800);return}}if(!ob.done&&dx<-5){ob.done=1;S.sc++;B.sfx('coin')}}
  P.obs=P.obs.filter(ob=>ob.x-P.x>-60)}
 function draw(g,W,H,t){const{k,fw,fh}=field(W,H);P.fh=fh;P.px=fw*.28;vbg(g,W,H,'#2a0a4a','#ff7a4a');
  for(const s of P.stars){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(s[0]*W,s[1]*H*.5,2,2)}
  g.fillStyle='#ffd23f';g.beginPath();g.arc(W*.75,H*.62,H*.12,0,7);g.fill();
  g.fillStyle='#3a1a4a';for(let i=0;i<14;i++){const bw=W/10,x=((i*bw*1.3-P.x*k*.3)%(W*1.4)+W*1.4)%(W*1.4)-bw,h=H*(.18+((i*37)%5)*.05);g.fillRect(x,H-h,bw*.9,h)}
  for(const ob of P.obs){const x=(P.px+ob.x-P.x)*k,gy=ob.gap*fh*k,hh=ob.h/2*k;g.fillStyle='#2a2030';g.fillRect(x-k*1.2,0,k*2.4,gy-hh);g.fillRect(x-k*1.2,gy+hh,k*2.4,H-gy-hh);
   g.strokeStyle='#14101a';g.lineWidth=Math.max(1,k*.4);for(const yy of[gy-hh-k*3,gy-hh-k*6,gy+hh+k*3,gy+hh+k*6]){g.beginPath();g.moveTo(x-k*30,yy+k*2);g.quadraticCurveTo(x,yy+k*5,x+k*30,yy+k*2);g.stroke()}
   g.fillStyle='#ffd23f';g.fillRect(x-k*2,gy-hh-k*1.2,k*4,k*1.2);g.fillRect(x-k*2,gy+hh,k*4,k*1.2)}
  const kx=P.px*k,ky=P.y*k,ang=clamp(P.vy*.012,-.5,.6);
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();g.moveTo(kx,ky);g.lineTo(0,H);g.stroke();
  g.strokeStyle='#ff3ec8';g.lineWidth=Math.max(1,k*.5);g.beginPath();P.tail.forEach((y,i)=>{const x=kx-k*(3+i*1.6),yy=y*k+Math.sin(t*10+i)*k;i?g.lineTo(x,yy):g.moveTo(x,yy)});g.stroke();
  g.save();g.translate(kx,ky);g.rotate(ang);g.fillStyle='#3cf0ff';g.beginPath();g.moveTo(0,-k*5);g.lineTo(k*4,0);g.lineTo(0,k*5);g.lineTo(-k*4,0);g.closePath();g.fill();g.fillStyle='#ff3ec8';g.beginPath();g.moveTo(0,-k*5);g.lineTo(k*4,0);g.lineTo(0,0);g.fill();g.beginPath();g.moveTo(0,k*5);g.lineTo(-k*4,0);g.lineTo(0,0);g.fill();g.restore();
  hud(g,W,H,'🪁',S.sc,S.best);hint(g,W,H,'✕ ou ↑ = puxa a linha · passa entre os fios',P.t)}
 function key(a,down,rep){if(down&&!rep&&(a==='OK'||a==='U'||a==='X')&&!P.dead){P.vy=-34;B.sfx('jump')}}
 reset();return{S,update,draw,key,reset,overText:()=>'A PIPA ENROSCOU NO FIO!'}}

// ================= Quebra-Vitrine: bolinha neon quebrando letreiros =================
export function makeVitrine(o={}){const S={best:o.best||0,over:false,sc:0};const B=base(o,S);let V;const Hd=new Set();
 const COL=['#ff3ec8','#3cf0ff','#ffd23f','#7dff5c','#b56cff','#ff8a3c'];
 function level(n){V.br=[];const cols=V.cols,rows=Math.min(8,4+n);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(!(n>1&&(i+j+n)%7===0))V.br.push({i,j,hp:j<n-1?2:1,c:COL[(j+n)%COL.length]});V.ball.stuck=1}
 function reset(){S.over=false;S.sc=0;Hd.clear();V={px:0,pw:18,ball:{x:0,y:0,vx:0,vy:0,stuck:1},lives:3,lv:1,cols:0,br:[],t:0,fx:[]}}
 function update(dt){if(S.over)return;V.t+=dt;if(!V.cols)return;const fw=V.fw,fh=V.fh,b=V.ball,sp=55+V.lv*6;
  V.px+=((Hd.has('R')?1:0)-(Hd.has('L')?1:0))*95*dt;V.px=clamp(V.px,V.pw/2,fw-V.pw/2);
  if(b.stuck){b.x=V.px;b.y=fh-9;return}
  const steps=3;for(let s=0;s<steps;s++){b.x+=b.vx*dt/steps;b.y+=b.vy*dt/steps;
   if(b.x<2){b.x=2;b.vx=Math.abs(b.vx)}if(b.x>fw-2){b.x=fw-2;b.vx=-Math.abs(b.vx)}if(b.y<12){b.y=12;b.vy=Math.abs(b.vy)}
   if(b.vy>0&&b.y>fh-8&&b.y<fh-4&&Math.abs(b.x-V.px)<V.pw/2+1.5){const r=(b.x-V.px)/(V.pw/2);const a=r*1.05;b.vx=Math.sin(a)*sp;b.vy=-Math.cos(a)*sp;B.sfx('tap')}
   const bw=V.bw,bh=4;for(const k of V.br){const x=V.bx+k.i*bw,y=16+k.j*(bh+1.2);if(b.x>x-1&&b.x<x+bw-.6+1&&b.y>y-1&&b.y<y+bh+1){k.hp--;if(Math.abs(b.x-(x+bw/2))/bw>Math.abs(b.y-(y+bh/2))/bh)b.vx=-b.vx;else b.vy=-b.vy;S.sc+=k.hp<=0?20*V.lv:5;if(k.hp<=0)V.fx.push({x:x+bw/2,y:y+bh/2,t:0,c:k.c});B.sfx(k.hp<=0?'smash':'tap');break}}
   V.br=V.br.filter(k=>k.hp>0)}
  if(b.y>fh+4){V.lives--;B.sfx('crash');if(V.lives<=0){B.done(S.sc);return}b.stuck=1}
  if(!V.br.length){V.lv++;S.sc+=200;B.sfx('power');level(V.lv)}
  V.fx=V.fx.filter(f=>(f.t+=dt)<.5)}
 function draw(g,W,H,t){const{k,fw,fh}=field(W,H);vbg(g,W,H,'#0a0620','#1a0a30');
  if(!V.cols||V.fw!==fw){V.fw=fw;V.fh=fh;V.cols=Math.max(6,Math.floor((fw-6)/12));V.bw=(fw-6)/V.cols;V.bx=3;if(!V.br.length&&!V.started){V.started=1;level(1)}V.px=fw/2}
  for(const b of V.br){const x=(V.bx+b.i*V.bw)*k,y=(16+b.j*5.2)*k;g.fillStyle=b.c;g.globalAlpha=b.hp>1?1:.75;rr(g,x,y,(V.bw-.6)*k,4*k,k);g.fill();g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+k,y+k*.6,(V.bw-2.6)*k,k*.7)}
  for(const f of V.fx){g.fillStyle=f.c;g.globalAlpha=1-f.t*2;for(let i=0;i<6;i++){const a=i*1.05;g.fillRect((f.x+Math.cos(a)*f.t*20)*k,(f.y+Math.sin(a)*f.t*20)*k,k*1.2,k*1.2)}g.globalAlpha=1}
  g.fillStyle='#ffffff';rr(g,(V.px-V.pw/2)*k,(fh-7)*k,V.pw*k,2.4*k,k);g.fill();g.fillStyle='#ff3ec8';g.fillRect((V.px-V.pw/2)*k,(fh-5)*k,V.pw*k,k*.5);
  const b=V.ball;g.fillStyle='#3cf0ff';g.beginPath();g.arc(b.x*k,b.y*k,1.6*k,0,7);g.fill();
  for(let i=0;i<V.lives;i++){g.fillStyle='#ff2b4a';g.beginPath();g.arc(W-(4+i*4)*k,(fh-2.5)*k,k*1.2,0,7);g.fill()}
  hud(g,W,H,'🪩',S.sc,S.best,'fase '+V.lv);hint(g,W,H,'← → mexe · ✕ solta a bolinha',V.t)}
 function key(a,down,rep){if(!down){Hd.delete(a);return}Hd.add(a);const b=V.ball;if((a==='OK'||a==='U'||a==='X')&&b.stuck){b.stuck=0;const sp=55+V.lv*6;b.vx=rnd(-.4,.4)*sp;b.vy=-sp*.92}}
 reset();return{S,update,draw,key,reset,overText:()=>'ACABARAM AS BOLINHAS!'}}

// ================= Bate-Rebate: disco neon contra o Kaique (quem fizer 7 ganha) =================
export function makeRebate(o={}){const S={best:o.best||0,over:false,sc:0};const B=base(o,S);let P;const Hd=new Set();
 function reset(){S.over=false;S.sc=0;Hd.clear();P={me:0,ai:0,px:0,ax:0,b:{x:0,y:0,vx:0,vy:0},wait:1.2,t:0,fw:0,fh:0,rally:0}}
 function serve(dir){const b=P.b;b.x=P.fw/2;b.y=P.fh/2+5;const a=rnd(-.5,.5);b.vx=Math.sin(a)*45;b.vy=dir*Math.cos(a)*45;P.wait=1;P.rally=0}
 function update(dt){if(S.over||!P.fw)return;P.t+=dt;const fw=P.fw,fh=P.fh,b=P.b,pw=18;
  P.px+=((Hd.has('R')?1:0)-(Hd.has('L')?1:0))*100*dt;P.px=clamp(P.px,pw/2,fw-pw/2);
  const aiS=55+P.me*6;P.ax+=clamp(b.x-P.ax,-aiS*dt,aiS*dt);P.ax=clamp(P.ax,pw/2,fw-pw/2);
  if(P.wait>0){P.wait-=dt;return}
  b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<2||b.x>fw-2){b.vx=-b.vx;b.x=clamp(b.x,2,fw-2)}
  const sp=Math.min(110,45+P.rally*4);
  if(b.vy>0&&b.y>fh-8&&b.y<fh-3&&Math.abs(b.x-P.px)<pw/2+2){const r=(b.x-P.px)/(pw/2);P.rally++;b.vx=r*sp*.8;b.vy=-Math.sqrt(Math.max(100,sp*sp-b.vx*b.vx));B.sfx('tap')}
  if(b.vy<0&&b.y<18&&b.y>13&&Math.abs(b.x-P.ax)<pw/2+2){const r=(b.x-P.ax)/(pw/2);P.rally++;b.vx=r*sp*.8;b.vy=Math.sqrt(Math.max(100,sp*sp-b.vx*b.vx));B.sfx('tap')}
  if(b.y<8){P.me++;S.sc=P.me*100;B.sfx('coin');if(P.me>=7){S.sc+=1000;B.done(S.sc);return}serve(1)}
  if(b.y>fh+2){P.ai++;B.sfx('crash');if(P.ai>=7){B.done(S.sc);return}serve(-1)}}
 function draw(g,W,H,t){const{k,fw,fh}=field(W,H);if(P.fw!==fw||P.fh!==fh){P.fw=fw;P.fh=fh;P.px=P.ax=fw/2;serve(1)}vbg(g,W,H,'#08061e','#140a2e');
  g.strokeStyle='rgba(60,240,255,.25)';g.setLineDash([k*2,k*2]);g.beginPath();g.moveTo(0,(fh/2+5)*k);g.lineTo(W,(fh/2+5)*k);g.stroke();g.setLineDash([]);
  tx(g,String(P.ai),W/2,(fh/2-6)*k,k*10,'rgba(255,62,200,.35)','center',900);tx(g,String(P.me),W/2,(fh/2+16)*k,k*10,'rgba(60,240,255,.35)','center',900);
  g.fillStyle='#ff3ec8';rr(g,(P.ax-9)*k,14*k,18*k,2.4*k,k);g.fill();tx(g,'KAIQUE',P.ax*k,11.5*k,k*2.4,'#ff9ae0','center',800);
  g.fillStyle='#3cf0ff';rr(g,(P.px-9)*k,(fh-7)*k,18*k,2.4*k,k);g.fill();
  const b=P.b;g.fillStyle='#fff';g.beginPath();g.arc(b.x*k,b.y*k,1.7*k,0,7);g.fill();
  hud(g,W,H,'🏓',S.sc,S.best,'tu '+P.me+' × '+P.ai+' Kaique');hint(g,W,H,'← → mexe · quem fizer 7 ganha',P.t)}
 function key(a,down){if(!down)Hd.delete(a);else Hd.add(a)}
 reset();return{S,update,draw,key,reset,overText:()=>P.me>=7?'VENCEU O KAIQUE! 🏆':'O KAIQUE GANHOU'}}

// ================= Pega-Ladrao: ladroes aparecem nas janelas; nao bate no gato! =================
export function makeLadrao(o={}){const S={best:o.best||0,over:false,sc:0};const B=base(o,S);let L;
 function reset(){S.over=false;S.sc=0;L={cx:1,cy:1,w:Array.from({length:9},()=>({k:null,t:0})),time:45,t:0,spawn:0,fx:[],combo:0}}
 function update(dt){if(S.over)return;L.t+=dt;L.time-=dt;if(L.time<=0){L.time=0;B.done(S.sc);return}
  L.spawn-=dt;const rate=Math.max(.35,.9-L.t*.012);if(L.spawn<=0){L.spawn=rate;const free=L.w.map((w,i)=>w.k?-1:i).filter(i=>i>=0);if(free.length){const i=free[Math.random()*free.length|0];L.w[i]={k:Math.random()<.18?'gato':Math.random()<.12?'chefe':'ladrao',t:Math.max(.7,1.6-L.t*.02)}}}
  for(const w of L.w)if(w.k){w.t-=dt;if(w.t<=0){if(w.k!=='gato')L.combo=0;w.k=null}}L.fx=L.fx.filter(f=>(f.t+=dt)<.6)}
 function bonk(){const i=L.cy*3+L.cx,w=L.w[i];if(!w.k){L.combo=0;return}
  if(w.k==='gato'){S.sc=Math.max(0,S.sc-150);L.time-=3;L.fx.push({i,s:'NÃO! 🐱 -3s',c:'#ff5f6d',t:0});B.sfx('crash');L.combo=0}
  else{L.combo++;const v=(w.k==='chefe'?300:100)*(1+Math.min(4,L.combo>>2));S.sc+=v;L.fx.push({i,s:'+'+v,c:'#ffd23f',t:0});B.sfx('smash')}w.k=null}
 function crook(g,x,y,s,boss){g.fillStyle=boss?'#2a1a4a':'#1a1a2a';rr(g,x-s*.45,y-s*.1,s*.9,s*.7,s*.15);g.fill();g.fillStyle='#e0b090';g.beginPath();g.arc(x,y-s*.3,s*.3,0,7);g.fill();g.fillStyle='#111';g.fillRect(x-s*.32,y-s*.38,s*.64,s*.14);g.fillStyle='#fff';g.fillRect(x-s*.2,y-s*.35,s*.1,s*.08);g.fillRect(x+s*.1,y-s*.35,s*.1,s*.08);
  if(boss){g.fillStyle='#ffd23f';g.fillRect(x-s*.3,y-s*.66,s*.6,s*.12);}else{g.fillStyle='#ff3ec8';g.fillRect(x-s*.32,y-s*.62,s*.64,s*.14)}g.fillStyle='#7dff5c';tx(g,'$',x+s*.32,y+s*.3,s*.35,'#7dff5c','center',900)}
 function cat(g,x,y,s){g.fillStyle='#9aa0aa';g.beginPath();g.arc(x,y-s*.15,s*.32,0,7);g.fill();g.beginPath();g.moveTo(x-s*.3,y-s*.3);g.lineTo(x-s*.22,y-s*.6);g.lineTo(x-s*.05,y-s*.42);g.fill();g.beginPath();g.moveTo(x+s*.3,y-s*.3);g.lineTo(x+s*.22,y-s*.6);g.lineTo(x+s*.05,y-s*.42);g.fill();
  g.fillStyle='#3cb4ff';g.beginPath();g.arc(x-s*.12,y-s*.18,s*.06,0,7);g.arc(x+s*.12,y-s*.18,s*.06,0,7);g.fill();g.fillStyle='#fff';rr(g,x-s*.3,y+s*.1,s*.6,s*.4,s*.15);g.fill()}
 function draw(g,W,H,t){vbg(g,W,H,'#0a0620','#2a0a3a');const u=Math.min(W,H)/100,bw=Math.min(W*.8,H*.75),bx=(W-bw)/2,by=H*.17,cell=bw/3;
  g.fillStyle='#2a2040';rr(g,bx-u*2,by-u*2,bw+u*4,cell*3+u*4,u*2);g.fill();
  L.w.forEach((w,i)=>{const x=bx+(i%3)*cell,y=by+(i/3|0)*cell;g.fillStyle=w.k?'#ffd88a':'#1a1430';rr(g,x+cell*.1,y+cell*.1,cell*.8,cell*.8,u);g.fill();
   if(w.k==='gato')cat(g,x+cell/2,y+cell*.6,cell*.7);else if(w.k)crook(g,x+cell/2,y+cell*.62,cell*.6,w.k==='chefe');
   g.strokeStyle='#5a4a7a';g.lineWidth=u*.6;g.strokeRect(x+cell*.1,y+cell*.1,cell*.8,cell*.8)});
  {const x=bx+L.cx*cell,y=by+L.cy*cell;g.strokeStyle='#3cf0ff';g.lineWidth=u*1.2;rr(g,x+cell*.05,y+cell*.05,cell*.9,cell*.9,u*2);g.stroke();tx(g,'🔨',x+cell*.85,y+cell*.2,cell*.25,'#fff','center')}
  for(const f of L.fx){const x=bx+(f.i%3)*cell+cell/2,y=by+(f.i/3|0)*cell+cell*.3-f.t*40;g.globalAlpha=1-f.t/.6;tx(g,f.s,x,y,u*4,f.c,'center',900);g.globalAlpha=1}
  hud(g,W,H,'🚨',S.sc,S.best,'⏱ '+Math.ceil(L.time)+'s'+(L.combo>=4?' · combo x'+(1+Math.min(4,L.combo>>2)):''));hint(g,W,H,'setas: mira · ✕ pega o ladrão · não bate no gato!',L.t)}
 function key(a,down,rep){if(!down)return;if(a==='L')L.cx=Math.max(0,L.cx-1);if(a==='R')L.cx=Math.min(2,L.cx+1);if(a==='U')L.cy=Math.max(0,L.cy-1);if(a==='D')L.cy=Math.min(2,L.cy+1);if((a==='OK'||a==='X')&&!rep)bonk()}
 reset();return{S,update,draw,key,reset,overText:()=>'ACABOU O TEMPO!'}}

// ================= Memoria Neon: acha os pares =================
export function makeMemoria(o={}){const S={best:o.best||0,over:false,sc:0};const B=base(o,S);let M;const EM=['🏍️','🍕','🐱','🛞','🎧','🌴','🚓','⚡','🧉','🪁','🐰','🦊'];
 function reset(){S.over=false;S.sc=0;const pool=EM.slice().sort(()=>Math.random()-.5).slice(0,8),c=[...pool,...pool].sort(()=>Math.random()-.5);M={c:c.map(e=>({e,up:0,ok:0})),cx:0,cy:0,open:[],t:0,miss:0,wait:0,pairs:0}}
 function update(dt){if(S.over)return;M.t+=dt;if(M.wait>0){M.wait-=dt;if(M.wait<=0){M.open.forEach(i=>M.c[i].up=0);M.open=[]}}S.sc=Math.max(0,Math.round(3000-M.t*15-M.miss*60))}
 function flip(){if(M.wait>0)return;const i=M.cy*4+M.cx,c=M.c[i];if(c.up||c.ok)return;c.up=1;M.open.push(i);B.sfx('tap');
  if(M.open.length===2){const[a,b]=M.open;if(M.c[a].e===M.c[b].e){M.c[a].ok=M.c[b].ok=1;M.open=[];M.pairs++;B.sfx('coin');if(M.pairs===8)setTimeout(()=>B.done(S.sc),500)}else{M.miss++;M.wait=.8}}}
 function draw(g,W,H,t){vbg(g,W,H,'#0a0a28','#22083a');const u=Math.min(W,H)/100,sz=Math.min(W*.86,H*.78),x0=(W-sz)/2,y0=H*.15+(H*.82-sz)/2,cs=sz/4;
  M.c.forEach((c,i)=>{const x=x0+(i%4)*cs,y=y0+(i/4|0)*cs,show=c.up||c.ok;g.fillStyle=c.ok?'rgba(125,255,92,.25)':show?'#2a1a4a':'#ff3ec8';rr(g,x+cs*.06,y+cs*.06,cs*.88,cs*.88,u*2);g.fill();
   if(show)tx(g,c.e,x+cs/2,y+cs/2+u*.5,cs*.45,'#fff','center',400);else tx(g,'?',x+cs/2,y+cs/2,cs*.4,'rgba(255,255,255,.6)','center',900)});
  {const x=x0+M.cx*cs,y=y0+M.cy*cs;g.strokeStyle='#3cf0ff';g.lineWidth=u;rr(g,x+cs*.03,y+cs*.03,cs*.94,cs*.94,u*2.4);g.stroke()}
  hud(g,W,H,'🧠',S.sc,S.best,'pares '+M.pairs+'/8');hint(g,W,H,'setas: escolhe · ✕ vira a carta',M.t)}
 function key(a,down,rep){if(!down)return;if(a==='L')M.cx=(M.cx+3)%4;if(a==='R')M.cx=(M.cx+1)%4;if(a==='U')M.cy=(M.cy+3)%4;if(a==='D')M.cy=(M.cy+1)%4;if((a==='OK'||a==='X')&&!rep)flip()}
 reset();return{S,update,draw,key,reset,overText:()=>'ACHOU TODOS! 🎉'}}

// ================= Caca-Bergamota: o guri pega bergamota, desvia das pedras =================
export function makeBergamota(o={}){const S={best:o.best||0,over:false,sc:0};const B=base(o,S);let C;const Hd=new Set();
 function reset(){S.over=false;S.sc=0;Hd.clear();C={x:0,items:[],lives:3,t:0,sp:0,fx:[],fw:0,fh:0,inv:0}}
 function update(dt){if(S.over||!C.fw)return;C.t+=dt;C.x+=((Hd.has('R')?1:0)-(Hd.has('L')?1:0))*90*dt;C.x=clamp(C.x,6,C.fw-6);if(C.inv>0)C.inv-=dt;
  C.sp-=dt;if(C.sp<=0){C.sp=Math.max(.28,.8-C.t*.01);const r=Math.random();C.items.push({x:rnd(5,C.fw-5),y:8,v:rnd(22,32)+C.t*.5,k:r<.22?'pedra':r<.3?'ouro':r<.36?'cuia':'berg',r:rnd(0,6)})}
  for(const it of C.items){it.y+=it.v*dt;it.r+=dt*3;if(it.y>C.fh-12&&it.y<C.fh-4&&Math.abs(it.x-C.x)<8){it.got=1;
   if(it.k==='pedra'){if(C.inv<=0){C.lives--;C.inv=1;B.sfx('crash');C.fx.push({x:it.x,y:it.y,s:'AI!',c:'#ff5f6d',t:0});if(C.lives<=0){B.done(S.sc);return}}}
   else{const v=it.k==='ouro'?50:it.k==='cuia'?30:10;S.sc+=v;B.sfx('coin');C.fx.push({x:it.x,y:it.y,s:'+'+v,c:'#ffd23f',t:0})}}}
  C.items=C.items.filter(it=>!it.got&&it.y<C.fh+6);C.fx=C.fx.filter(f=>(f.t+=dt)<.6)}
 function draw(g,W,H,t){const{k,fw,fh}=field(W,H);if(C.fw!==fw){C.fw=fw;C.fh=fh;C.x=fw/2}vbg(g,W,H,'#3aa0ff','#bfe8ff');
  g.fillStyle='#4aa05a';g.beginPath();g.moveTo(0,H*.7);for(let x=0;x<=W;x+=W/12)g.lineTo(x,H*(.66+.04*Math.sin(x*.01)));g.lineTo(W,H);g.lineTo(0,H);g.fill();
  g.fillStyle='#6a4a2a';g.fillRect(W*.08,H*.25,W*.025,H*.45);g.fillStyle='#2f7a3a';g.beginPath();g.arc(W*.093,H*.24,W*.09,0,7);g.fill();
  for(const it of C.items){const x=it.x*k,y=it.y*k,s=k*2.6;g.save();g.translate(x,y);
   if(it.k==='pedra'){g.rotate(it.r);g.fillStyle='#6a6a78';g.beginPath();g.moveTo(-s,-s*.4);g.lineTo(-s*.2,-s);g.lineTo(s,-s*.5);g.lineTo(s*.8,s*.7);g.lineTo(-s*.6,s*.9);g.fill()}
   else if(it.k==='cuia'){g.fillStyle='#8a5a2a';g.beginPath();g.arc(0,0,s,0,PI);g.fill();g.fillStyle='#4a8a2a';g.fillRect(-s,-s*.2,s*2,s*.3);g.fillStyle='#c0c0c8';g.fillRect(s*.2,-s*1.6,s*.25,s*1.6)}
   else{g.fillStyle=it.k==='ouro'?'#ffd23f':'#ff8a1a';g.beginPath();g.arc(0,0,s,0,7);g.fill();g.fillStyle='#2f9a3a';g.beginPath();g.ellipse(s*.3,-s*1.05,s*.45,s*.2,-.5,0,7);g.fill();if(it.k==='ouro'){g.fillStyle='#fff';g.fillRect(-s*.4,-s*.5,s*.3,s*.3)}}
   g.restore()}
  const gx=C.x*k,gy=(fh-6)*k;if(!(C.inv>0&&(t*10|0)%2)){g.fillStyle='#8a5a2a';rr(g,gx-k*7,gy-k*3,k*14,k*5,k*2);g.fill();g.fillStyle='#e0b090';g.beginPath();g.arc(gx,gy-k*7,k*3,0,7);g.fill();g.fillStyle='#3cf0ff';g.fillRect(gx-k*3,gy-k*10.5,k*6,k*1.6);g.fillStyle='#ff3ec8';g.fillRect(gx-k*2.5,gy-k*4,k*5,k*1.5)}
  for(const f of C.fx){g.globalAlpha=1-f.t/.6;tx(g,f.s,f.x*k,(f.y-f.t*20)*k,k*4,f.c,'center',900);g.globalAlpha=1}
  for(let i=0;i<C.lives;i++)tx(g,'❤️',W-k*(4+i*5),(fh-3)*k,k*3.6,'#fff','center',400);
  hud(g,W,H,'🍊',S.sc,S.best);hint(g,W,H,'← → mexe · pega bergamota e cuia · desvia das pedras',C.t)}
 function key(a,down){if(!down)Hd.delete(a);else Hd.add(a)}
 reset();return{S,update,draw,key,reset,overText:()=>'BAH, LEVOU PEDRADA!'}}

// ================= Sinaleira: repete a sequencia das luzes =================
export function makeSinaleira(o={}){const S={best:o.best||0,over:false,sc:0};const B=base(o,S);let Q;const K=['U','R','D','L'],COL=['#2ad46a','#ffd23f','#ff2b4a','#3c8cff'],NM=['↑','→','↓','←'];
 function reset(){S.over=false;S.sc=0;Q={seq:[],ph:'show',i:0,t:0,lit:-1,lt:0,in:0,tt:0,round:0};next()}
 function next(){Q.seq.push(Math.random()*4|0);Q.ph='show';Q.i=0;Q.t=-.7;Q.in=0;Q.round=Q.seq.length}
 function update(dt){if(S.over)return;Q.tt+=dt;if(Q.lt>0){Q.lt-=dt;if(Q.lt<=0)Q.lit=-1}
  if(Q.ph==='show'){Q.t+=dt;const step=Math.max(.32,.65-Q.round*.02);if(Q.t>=step){Q.t=0;if(Q.i<Q.seq.length){Q.lit=Q.seq[Q.i];Q.lt=step*.7;B.sfx('tap');Q.i++}else{Q.ph='in';Q.in=0}}}}
 function draw(g,W,H,t){vbg(g,W,H,'#0a0818','#1a1030');const u=Math.min(W,H)/100,cx=W/2,cy=H*.56,r=Math.min(W,H)*.15;
  g.fillStyle='#202030';rr(g,cx-r*1.15,cy-r*3.3,r*2.3,r*6.6,r*.5);g.fill();
  const pos=[[cx,cy-r*2.15],[cx+r*2.5,cy],[cx,cy+r*2.15],[cx-r*2.5,cy]];
  pos.forEach((p,i)=>{const on=Q.lit===i;g.fillStyle=on?COL[i]:COL[i]+'33';g.beginPath();g.arc(p[0],p[1],r*.9,0,7);g.fill();if(on){g.strokeStyle='#fff';g.lineWidth=u;g.stroke()}tx(g,NM[i],p[0],p[1],r*.6,on?'#000':'rgba(255,255,255,.5)','center',900)});
  tx(g,Q.ph==='show'?'Olha a sinaleira…':'Tua vez! ('+Q.in+'/'+Q.seq.length+')',W/2,H*.15,u*4.4,Q.ph==='show'?'#ffd23f':'#7dff5c','center',900);
  hud(g,W,H,'🚦',S.sc,S.best,'rodada '+Q.round)}
 function key(a,down,rep){if(!down||rep||Q.ph!=='in')return;const i=K.indexOf(a);if(i<0)return;Q.lit=i;Q.lt=.25;
  if(Q.seq[Q.in]===i){Q.in++;B.sfx('tap');if(Q.in>=Q.seq.length){S.sc=Q.round*100;B.sfx('coin');Q.ph='wait';setTimeout(()=>{if(!S.over)next()},600)}}else{B.sfx('crash');Q.ph='dead';setTimeout(()=>B.done(S.sc),500)}}
 reset();return{S,update,draw,key,reset,overText:()=>'ERROU A SINALEIRA!'}}

// ================= Travessia do Moru: o coelho atravessa as avenidas =================
export function makeTravessia(o={}){const S={best:o.best||0,over:false,sc:0};const B=base(o,S);let T;
 function lanes(lv){T.L=[];for(let i=0;i<T.rows;i++){if(i===0||i===T.rows-1||i===(T.rows>>1)){T.L.push(null);continue}const dir=i%2?1:-1,sp=(10+Math.random()*12+lv*2.5)*dir,n=2+(Math.random()*2|0),cars=[];for(let c=0;c<n;c++)cars.push({x:Math.random()*T.fw,w:rnd(9,15),c:['#3cf0ff','#ffd23f','#ff8a3c','#b56cff','#e8eaf0'][Math.random()*5|0]});T.L.push({sp,cars})}}
 function reset(){S.over=false;S.sc=0;T={fw:0,fh:0,rows:0,x:0,r:0,lives:3,lv:1,t:0,inv:0,hop:0}}
 function home(){T.r=T.rows-1;T.x=T.fw/2}
 function update(dt){if(S.over||!T.fw)return;T.t+=dt;if(T.inv>0)T.inv-=dt;if(T.hop>0)T.hop-=dt;
  for(const l of T.L)if(l)for(const c of l.cars){c.x+=l.sp*dt;if(c.x>T.fw+c.w)c.x=-c.w;if(c.x<-c.w)c.x=T.fw+c.w}
  const l=T.L[T.r];if(l&&T.inv<=0)for(const c of l.cars)if(Math.abs(c.x-T.x)<c.w/2+2.2){T.lives--;T.inv=1.2;B.sfx('crash');if(T.lives<=0){B.done(S.sc);return}home();break}}
 function draw(g,W,H,t){const{k,fw,fh}=field(W,H);if(T.fw!==fw||T.fh!==fh){T.fw=fw;T.fh=fh;T.rows=Math.max(7,Math.floor((fh-12)/9));T.lh=(fh-12)/T.rows;lanes(T.lv);home()}
  vbg(g,W,H,'#0a0618','#140a28');const y0=12;
  for(let i=0;i<T.rows;i++){const y=(y0+i*T.lh)*k,l=T.L[i];g.fillStyle=l?'#26222e':(i===0?'#1f6a3a':'#3a2a4a');g.fillRect(0,y,W,T.lh*k);
   if(l){g.fillStyle='rgba(255,210,63,.5)';for(let x=((t*0)%20);x<W;x+=k*10)g.fillRect(x,y+T.lh*k-k*.6,k*5,k*.4);
    for(const c of l.cars){const cx=c.x*k,cy=y+T.lh*k/2;g.fillStyle=c.c;rr(g,cx-c.w/2*k,cy-T.lh*.32*k,c.w*k,T.lh*.64*k,k);g.fill();g.fillStyle='#14143a';g.fillRect(cx-c.w*.15*k+(l.sp>0?c.w*.12*k:-c.w*.12*k),cy-T.lh*.22*k,c.w*.3*k,T.lh*.44*k);g.fillStyle='#fff';g.fillRect(cx+(l.sp>0?c.w/2-1:-c.w/2)*k,cy-T.lh*.2*k,k,k)}}
   else if(i===0){tx(g,'🥕 CHEGADA',W/2,y+T.lh*k/2,T.lh*k*.45,'#d0ffd8','center',900)}}
  const by=(y0+T.r*T.lh+T.lh/2)*k-(T.hop>0?Math.sin(T.hop/.15*PI)*k*2:0),bx=T.x*k,s=T.lh*k*.32;
  if(!(T.inv>0&&(t*10|0)%2)){g.fillStyle='#ffffff';g.beginPath();g.ellipse(bx,by,s*.8,s*.7,0,0,7);g.fill();g.beginPath();g.ellipse(bx-s*.35,by-s*1.1,s*.18,s*.55,-.2,0,7);g.fill();g.beginPath();g.ellipse(bx+s*.35,by-s*1.1,s*.18,s*.55,.2,0,7);g.fill();g.fillStyle='#ff9ae0';g.beginPath();g.ellipse(bx-s*.35,by-s*1.1,s*.08,s*.35,-.2,0,7);g.ellipse(bx+s*.35,by-s*1.1,s*.08,s*.35,.2,0,7);g.fill();g.fillStyle='#14062a';g.fillRect(bx-s*.35,by-s*.2,s*.15,s*.15);g.fillRect(bx+s*.2,by-s*.2,s*.15,s*.15)}
  for(let i=0;i<T.lives;i++)tx(g,'🐰',W-k*(4+i*5),k*15,k*3.4,'#fff','center',400);
  hud(g,W,H,'🐰',S.sc,S.best,'fase '+T.lv);hint(g,W,H,'setas: pula · atravessa até a 🥕',T.t)}
 function key(a,down,rep){if(!down||!T.fw)return;if(a==='U'&&T.r>0){T.r--;T.hop=.15;B.sfx('jump');S.sc+=5;if(T.r===0){S.sc+=100*T.lv;T.lv++;B.sfx('power');lanes(T.lv);home()}}if(a==='D'&&T.r<T.rows-1){T.r++;T.hop=.15}if(a==='L')T.x=Math.max(3,T.x-7);if(a==='R')T.x=Math.min(T.fw-3,T.x+7)}
 reset();return{S,update,draw,key,reset,overText:()=>'O MORU FOI ATROPELADO!'}}

// lista pros menus (id, nome, emoji, cores, descricao leve, fabrica, musica)
export const ARCADE=[
 {id:'agra',n:'GRA',em:'🏎️',sub:'F1 contra a polícia (pixel)',c1:'#ff2b4a',c2:'#14062a',d:'O GRA original pixelado: atropela, foge das viaturas e usa o nitro.',mk:makeGRA,m:'chip',station:false},
 {id:'fio',n:'Fio Neon',em:'⚡',sub:'Rastro de luz',c1:'#3cf0ff',c2:'#060418',d:'Um fio de luz que cresce pegando energia. Não bate na parede nem em ti mesmo.',mk:makeFio,m:'chip'},
 {id:'pipa',n:'Pipa Voadora',em:'🪁',sub:'Um botão só',c1:'#ff7a4a',c2:'#2a0a4a',d:'Puxa a linha pra pipa subir e passa entre os fios dos postes.',mk:makePipa,m:'calm'},
 {id:'vit',n:'Quebra-Vitrine',em:'🪩',sub:'Bolinha e letreiros',c1:'#ff3ec8',c2:'#0a0620',d:'Rebate a bolinha neon e quebra todos os letreiros da fase.',mk:makeVitrine,m:'chip'},
 {id:'reb',n:'Bate-Rebate',em:'🏓',sub:'Disco contra o Kaique',c1:'#3cf0ff',c2:'#140a2e',d:'Duelo de disco neon contra o Kaique. Quem fizer 7 ganha.',mk:makeRebate,m:'md'},
 {id:'lad',n:'Pega-Ladrão',em:'🚨',sub:'45 segundos',c1:'#ffd23f',c2:'#2a0a3a',d:'Ladrões aparecem nas janelas: mira e pega. Não bate no gato!',mk:makeLadrao,m:'chip'},
 {id:'mem',n:'Memória Neon',em:'🧠',sub:'Acha os pares',c1:'#b56cff',c2:'#0a0a28',d:'16 cartas, 8 pares. Quanto mais rápido, mais ponto.',mk:makeMemoria,m:'calm'},
 {id:'berg',n:'Caça-Bergamota',em:'🍊',sub:'Pega e desvia',c1:'#ff8a1a',c2:'#3aa0ff',d:'O guri pega bergamota e cuia de chimarrão e desvia das pedras. Bah!',mk:makeBergamota,m:'calm'},
 {id:'sin',n:'Sinaleira',em:'🚦',sub:'Repete a sequência',c1:'#2ad46a',c2:'#0a0818',d:'A sinaleira pisca uma sequência e tu repete com as setas. Cada rodada fica maior.',mk:makeSinaleira,m:'calm'},
 {id:'trav',n:'Travessia do Moru',em:'🐰',sub:'Atravessa as avenidas',c1:'#ffffff',c2:'#140a28',d:'Ajuda o Moru a atravessar as avenidas sem ser atropelado até a cenoura.',mk:makeTravessia,m:'md'}];
