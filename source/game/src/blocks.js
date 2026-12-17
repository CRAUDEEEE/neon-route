// BLOCOS NEON: quebra-cabeca de blocos que caem (codigo e visual proprios do Rota Neon)
const PIECES=[
 {c:'#3cf0ff',m:[[0,1],[1,1],[2,1],[3,1]]},
 {c:'#ffd23f',m:[[1,0],[2,0],[1,1],[2,1]]},
 {c:'#b56cff',m:[[1,0],[0,1],[1,1],[2,1]]},
 {c:'#7dff5c',m:[[1,0],[2,0],[0,1],[1,1]]},
 {c:'#ff2b4a',m:[[0,0],[1,0],[1,1],[2,1]]},
 {c:'#2b6bff',m:[[0,0],[0,1],[1,1],[2,1]]},
 {c:'#ff8a3c',m:[[2,0],[0,1],[1,1],[2,1]]}];
const CW=10,CH=20;
export function makeBlocks(o={}){
 const S={grid:[],cur:null,next:[],hold:null,canHold:true,sc:0,lines:0,lvl:1,t:0,fall:0,soft:false,over:false,best:o.best||0,fx:[],flash:0,combo:0};
 let bag=[];
 const draw7=()=>{if(!bag.length){bag=[0,1,2,3,4,5,6];for(let i=6;i>0;i--){const j=Math.random()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}}return bag.pop()};
 function reset(){S.grid=Array.from({length:CH},()=>Array(CW).fill(null));S.next=[draw7(),draw7(),draw7()];S.hold=null;S.sc=0;S.lines=0;S.lvl=1;S.over=false;S.fx=[];spawn()}
 function cells(p,r=p.r,x=p.x,y=p.y){const n=p.k===0?4:3;return PIECES[p.k].m.map(([a,b])=>{let u=a,v=b;for(let i=0;i<r;i++){const t=u;u=n-1-v;v=t}return[x+u,y+v]})}
 function fits(p,r,x,y){return cells(p,r,x,y).every(([a,b])=>a>=0&&a<CW&&b<CH&&(b<0||!S.grid[b][a]))}
 function spawn(k){S.cur={k:k??S.next.shift(),r:0,x:3,y:-1};if(k==null)S.next.push(draw7());S.canHold=k==null?true:S.canHold;S.fall=0;if(!fits(S.cur,0,3,-1)){S.over=true;o.sfx&&o.sfx('crash');o.over&&o.over(S.sc)}}
 function ghostY(){let y=S.cur.y;while(fits(S.cur,S.cur.r,S.cur.x,y+1))y++;return y}
 function lock(){for(const[a,b]of cells(S.cur))if(b>=0)S.grid[b][a]=PIECES[S.cur.k].c;else{S.over=true}
  if(S.over){o.sfx&&o.sfx('crash');o.over&&o.over(S.sc);return}
  const full=[];for(let y=0;y<CH;y++)if(S.grid[y].every(Boolean))full.push(y);
  if(full.length){for(const y of full){S.fx.push({y,t:0});S.grid.splice(y,1);S.grid.unshift(Array(CW).fill(null))}
   S.combo++;const pts=[0,100,300,500,800][full.length]*S.lvl+(S.combo>1?50*(S.combo-1)*S.lvl:0);S.sc+=pts;S.lines+=full.length;S.lvl=1+Math.floor(S.lines/10);S.flash=full.length>=4?1:.4;S.pop={t:0,s:(full.length>=4?'NEON!! ':'')+'+'+pts};o.sfx&&o.sfx(full.length>=4?'power':'coin')}
  else{S.combo=0;o.sfx&&o.sfx('bump')}
  if(S.sc>S.best)S.best=S.sc;spawn()}
 function move(dx){if(fits(S.cur,S.cur.r,S.cur.x+dx,S.cur.y)){S.cur.x+=dx;return true}return false}
 function rot(d){if(S.cur.k===1)return;const r=(S.cur.r+d+4)%4;for(const k of[0,-1,1,-2,2])if(fits(S.cur,r,S.cur.x+k,S.cur.y)){S.cur.x+=k;S.cur.r=r;o.sfx&&o.sfx('jump');return}
  if(fits(S.cur,r,S.cur.x,S.cur.y-1)){S.cur.y--;S.cur.r=r}}
 function key(a,down,rep){if(a==='D'){S.soft=down;return}if(!down||S.over)return;
  if(a==='L')move(-1);else if(a==='R')move(1);else if(rep)return;
  else if(a==='U'||a==='Z')rot(a==='U'?1:-1);
  else if(a==='OK'){const y=ghostY();S.sc+=(y-S.cur.y)*2;S.cur.y=y;lock()}
  else if(a==='X'||a==='F'){if(!S.canHold)return;const k=S.cur.k;if(S.hold==null){S.hold=k;spawn()}else{const h=S.hold;S.hold=k;spawn(h)}S.canHold=false}}
 function update(dt){if(S.over)return;S.t+=dt;const iv=Math.max(.06,.8*Math.pow(.85,S.lvl-1))*(S.soft?.08:1);S.fall+=dt;
  while(S.fall>=iv){S.fall-=iv;if(fits(S.cur,S.cur.r,S.cur.x,S.cur.y+1)){S.cur.y++;if(S.soft)S.sc++}else{lock();break}}
  S.flash=Math.max(0,S.flash-dt*1.5);S.fx=S.fx.filter(f=>(f.t+=dt)<.5);if(S.pop&&(S.pop.t+=dt)>1.4)S.pop=null}
 let bdC=null,bdK='';const pcC=new Map();
 function cell(g,x,y,s,col,a){g.globalAlpha=a??1;g.fillStyle=col;g.fillRect(x+1,y+1,s-2,s-2);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+1,y+1,s-2,s*.18);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+1,y+s*.78,s-2,s*.2);g.globalAlpha=1}
 function mini(g,k,x,y,s){if(k==null)return;const p={k,r:0,x:0,y:0};for(const[a,b]of cells(p))cell(g,x+a*s,y+b*s,s,PIECES[k].c)}
 function draw(g,W,H,t){const s=Math.max(4,Math.floor(Math.min(H*.9/CH,W*.96/22))),bw=s*CW,bh=s*CH,x0=(W-bw)/2|0,y0=(H-bh)/2|0;
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#090320');gr.addColorStop(1,'#02010a');g.fillStyle=gr;g.fillRect(0,0,W,H);
  // grade de fundo que pulsa
  g.strokeStyle='rgba(60,240,255,.07)';g.lineWidth=1;for(let i=0;i<W;i+=s*2){g.beginPath();g.moveTo(i+((t*20)%(s*2)),0);g.lineTo(i+((t*20)%(s*2)),H);g.stroke()}
  g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x0,y0,bw,bh);{const pd=Math.ceil(s*2+8),kk=bw+'x'+bh;if(!bdC||bdK!==kk){bdK=kk;bdC=document.createElement('canvas');bdC.width=bw+pd*2;bdC.height=bh+pd*2;const q=bdC.getContext('2d');q.shadowColor='#3cf0ff';q.shadowBlur=s*.8;q.strokeStyle='#3cf0ff';q.lineWidth=Math.max(2,s*.12);q.strokeRect(pd-2,pd-2,bw+4,bh+4)}g.drawImage(bdC,x0-pd,y0-pd)}
  g.strokeStyle='rgba(255,255,255,.04)';for(let i=1;i<CW;i++){g.beginPath();g.moveTo(x0+i*s,y0);g.lineTo(x0+i*s,y0+bh);g.stroke()}
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(S.grid[y][x])cell(g,x0+x*s,y0+y*s,s,S.grid[y][x]);
  for(const f of S.fx){g.fillStyle=`rgba(255,255,255,${.8*(1-f.t*2)})`;g.fillRect(x0,y0+f.y*s,bw,s)}
  if(S.cur&&!S.over){const gy=ghostY();for(const[a,b]of cells(S.cur,S.cur.r,S.cur.x,gy))if(b>=0){g.strokeStyle=PIECES[S.cur.k].c;g.globalAlpha=.45;g.lineWidth=2;g.strokeRect(x0+a*s+2,y0+b*s+2,s-4,s-4);g.globalAlpha=1}
   {const col=PIECES[S.cur.k].c,kk=col+s;let sp=pcC.get(kk);const pd=Math.ceil(s+4);if(!sp){sp=document.createElement('canvas');sp.width=sp.height=s+pd*2;const q=sp.getContext('2d');q.shadowColor=col;q.shadowBlur=s*.5;cell(q,pd,pd,s,col);pcC.set(kk,sp);if(pcC.size>40)pcC.delete(pcC.keys().next().value)}for(const[a,b]of cells(S.cur))if(b>=0)g.drawImage(sp,x0+a*s-pd,y0+b*s-pd)}}
  if(S.flash>0){g.fillStyle=`rgba(255,62,200,${S.flash*.25})`;g.fillRect(0,0,W,H)}
  const tx=(x,y,str,sz,c,al)=>{g.font=`800 ${sz}px system-ui,sans-serif`;g.fillStyle=c;g.textAlign=al||'left';g.textBaseline='middle';g.fillText(str,x,y)};
  const L=x0-s*6,R=x0+bw+s*1.2;
  tx(L,y0+s,'GUARDADA',s*.6,'#8ff9ff');g.fillStyle='rgba(255,255,255,.06)';g.fillRect(L,y0+s*1.6,s*4.6,s*3.2);mini(g,S.hold,L+s*.6,y0+s*2.2,s*.85);
  tx(L,y0+s*6.4,'PONTOS',s*.6,'#8ff9ff');tx(L,y0+s*7.4,String(S.sc),s*.95,'#fff');
  tx(L,y0+s*9,'LINHAS',s*.6,'#8ff9ff');tx(L,y0+s*10,String(S.lines),s*.95,'#fff');
  tx(L,y0+s*11.6,'NÍVEL',s*.6,'#8ff9ff');tx(L,y0+s*12.6,String(S.lvl),s*.95,'#fff');
  tx(L,y0+s*14.2,'RECORDE',s*.6,'#ffd23f');tx(L,y0+s*15.2,String(S.best),s*.95,'#ffd23f');
  tx(R,y0+s,'PRÓXIMAS',s*.6,'#ff3ec8');S.next.slice(0,3).forEach((k,i)=>{g.fillStyle='rgba(255,255,255,.06)';g.fillRect(R,y0+s*(1.6+i*3.4),s*4.6,s*3);mini(g,k,R+s*.6,y0+s*(2.1+i*3.4),s*.85)});
  tx(R,y0+s*12.4,'← → mover',s*.48,'rgba(255,255,255,.55)');tx(R,y0+s*13.2,'↑ / △ girar',s*.48,'rgba(255,255,255,.55)');tx(R,y0+s*14,'↓ descer',s*.48,'rgba(255,255,255,.55)');tx(R,y0+s*14.8,'✕ largar',s*.48,'rgba(255,255,255,.55)');tx(R,y0+s*15.6,'□ guardar',s*.48,'rgba(255,255,255,.55)');
  if(S.pop){g.globalAlpha=Math.max(0,1-S.pop.t/1.4);tx(W/2,y0+bh*.4-S.pop.t*s*2,S.pop.s,s*1.1,'#ffd23f','center');g.globalAlpha=1}
  g.textAlign='left'}
 reset();
 return{S,update,draw,key,reset}}
