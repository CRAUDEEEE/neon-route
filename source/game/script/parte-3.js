// jogo.html script principal (8.5) - parte 3/6, linhas 523-783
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