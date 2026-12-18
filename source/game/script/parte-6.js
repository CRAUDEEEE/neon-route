// jogo.html script principal (8.5) - parte 6/6, linhas 1306-1563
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
