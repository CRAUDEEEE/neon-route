// jogo.html script principal (8.5) - parte 2/6, linhas 262-522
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