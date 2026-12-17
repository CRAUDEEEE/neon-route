// Neon Route Launcher -> game bridge (runs before the game, same window).
// 1) applies the renderer picked in the launcher
// 2) gives the game a real folder next to the launcher (exdata, mods, maps...) with no folder picker and no browser storage tricks
const fs=require('fs'),path=require('path');
const arg=k=>(process.argv.find(x=>x.startsWith(k))||'').slice(k.length);
const R=arg('--rn-r=')||'webgl2',ROOT=arg('--rn-d='),HID=arg('--rn-h='),LVER=arg('--rn-v=');
// "Neon Route - Vanilla Game" shortcut: game without mods
if(arg('--rn-vanilla=')==='1')try{sessionStorage.setItem('rnModsOff','1')}catch(e){}
try{localStorage.setItem('rotaNeon.gl1',R==='webgl1'?'1':'0');localStorage.setItem('rotaNeon.gpu',R==='webgpu'?'1':'0');localStorage.setItem('rotaNeon.launcher','1')}catch(e){}
if(ROOT){
  const FC=new Map();
  const nf=()=>new DOMException('Not found','NotFoundError'),tm=()=>new DOMException('Type mismatch','TypeMismatchError');
  // folders the player never needs to see go to the hidden engine folder
  const MAP={launcher:1,engine:1,_tmp:1};
  const buf=async d=>{if(typeof d==='string')return Buffer.from(d);if(d instanceof Blob)return Buffer.from(await d.arrayBuffer());if(d instanceof ArrayBuffer)return Buffer.from(d);if(ArrayBuffer.isView(d))return Buffer.from(d.buffer,d.byteOffset,d.byteLength);if(d&&d.type==='write')return buf(d.data);return Buffer.from(String(d))};
  class FH{constructor(p){this.p=p;this.name=path.basename(p);this.kind='file'}
    // o jogo olha as pastas a cada 2 s: arquivo pequeno que não mudou (mesmo tamanho + data) vem do cache, sem ler o disco de novo (menos travadinha)
    async getFile(){let st;try{st=fs.statSync(this.p)}catch(e){throw nf()}const c=FC.get(this.p);if(c&&c.m===st.mtimeMs&&c.s===st.size)return c.f;let b;try{b=fs.readFileSync(this.p)}catch(e){throw nf()}const f=new File([b],this.name,{lastModified:st.mtimeMs});if(st.size<2097152){if(FC.size>400)FC.clear();FC.set(this.p,{m:st.mtimeMs,s:st.size,f})}else FC.delete(this.p);return f}
    async createWritable(){const p=this.p,parts=[];return{write:async d=>{parts.push(await buf(d))},close:async()=>{const t=p+'.tmp';fs.writeFileSync(t,Buffer.concat(parts));fs.renameSync(t,p)},abort:async()=>{}}}
    async queryPermission(){return'granted'}async requestPermission(){return'granted'}async isSameEntry(o){return!!o&&o.p===this.p}}
  class DH{constructor(p,top){this.p=p;this.top=!!top;this.name=path.basename(p);this.kind='directory'}
    _q(n){return this.top&&MAP[n]&&HID?path.join(HID,n):path.join(this.p,n)}
    async getDirectoryHandle(n,o){const q=this._q(n);let st=null;try{st=fs.statSync(q)}catch(e){}if(!st){if(o&&o.create){fs.mkdirSync(q,{recursive:true});return new DH(q)}throw nf()}if(!st.isDirectory())throw tm();return new DH(q)}
    async getFileHandle(n,o){const q=path.join(this.p,n);let st=null;try{st=fs.statSync(q)}catch(e){}if(!st){if(o&&o.create){fs.writeFileSync(q,'');return new FH(q)}throw nf()}if(st.isDirectory())throw tm();return new FH(q)}
    async removeEntry(n,o){const q=this._q(n);if(!fs.existsSync(q))throw nf();fs.rmSync(q,{recursive:!!(o&&o.recursive),force:false})}
    async *entries(){let l=[];try{l=fs.readdirSync(this.p,{withFileTypes:true})}catch(e){}for(const d of l){if(d.name.endsWith('.tmp'))continue;const q=path.join(this.p,d.name);yield[d.name,d.isDirectory()?new DH(q):new FH(q)]}}
    async *keys(){for await(const[n]of this.entries())yield n}async *values(){for await(const[,h]of this.entries())yield h}[Symbol.asyncIterator](){return this.entries()}
    async resolve(h){if(!h||!h.p)return null;const r=path.relative(this.p,h.p);return r.startsWith('..')?null:r.split(path.sep).filter(Boolean)}
    async queryPermission(){return'granted'}async requestPermission(){return'granted'}async isSameEntry(o){return!!o&&o.p===this.p}}
  try{fs.mkdirSync(ROOT,{recursive:true})}catch(e){}
  const IR=require('electron').ipcRenderer;
  window.RNDesk={upd:{state:()=>IR.invoke('bgState'),install:()=>IR.invoke('bgInstall')},v:LVER||'',dir:ROOT,root:()=>new DH(ROOT,true),open:()=>{try{require('electron').shell.openPath(ROOT)}catch(e){}}};
  // IA local (aba Local AIs do launcher): arquivos em <pasta do jogo>/local ais. Só existe se o runtime foi baixado.
  {const AD=path.join(ROOT,'local ais'),P=p=>path.join(AD,...String(p).split('/').filter(x=>x&&x!=='..')),U=new Map(),AIT=arg('--rn-ait=')==='1';
   const AION=arg('--rn-aion=')==='1';
   if(AION||fs.existsSync(path.join(AD,'runtime','rnai.js')))window.RNDesk.ai={dir:AD,test:()=>AIT,on:()=>AION,online:p=>IR.invoke('aiOnline',p),login:id=>IR.invoke('aiLogin',id),has:p=>fs.existsSync(P(p)),
    read:p=>{try{const b=fs.readFileSync(P(p));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}catch(e){return null}},
    text:p=>{try{return fs.readFileSync(P(p),'utf8')}catch(e){return ''}},write:(p,t)=>{fs.mkdirSync(path.dirname(P(p)),{recursive:true});fs.writeFileSync(P(p),t)},
    drop:()=>{for(const u of U.values())try{URL.revokeObjectURL(u)}catch(e){}U.clear()},url:p=>{if(U.has(p))return U.get(p);const u=URL.createObjectURL(new Blob([fs.readFileSync(P(p))],{type:/\.wasm$/.test(p)?'application/wasm':'text/javascript'}));U.set(p,u);return u}}}
  window.showDirectoryPicker=async()=>new DH(ROOT,true);
}
// "debug" mod test: no video (offscreen 160x90), no traffic/NPCs unless the mod uses them, game time runs as fast as the CPU can, input 10000x faster than a human
const TST=arg('--rn-test=');
if(TST){const T=JSON.parse(Buffer.from(TST,'base64').toString('utf8'));const {ipcRenderer}=require('electron');
  const NEED=/tr[aá]fego|traffic|npcs?\b|pedestre|peds?\b|pol[ií]cia|police|carros\b|rn\.carros|pessoas/i.test(T.code);
  try{localStorage.setItem('rotaNeon.lang','pt');localStorage.setItem('rotaNeon.gfx',JSON.stringify({bloom:0,shadows:0,aa:0,gi:0,ao:0,res:1,sim:NEED?80:40,cm:1,fps:0,td:NEED?40:0,pd:NEED?60:0,pres:200,rd:200,fsh:0}))}catch(e){}
  // hidden window must not pause the game
  try{Object.defineProperty(Document.prototype,'hidden',{configurable:true,get:()=>false});Object.defineProperty(Document.prototype,'visibilityState',{configurable:true,get:()=>'visible'});Document.prototype.hasFocus=()=>true}catch(e){}
  // virtual clock: every frame = 1/60 s of game time, frames run back to back
  let VT=0;const P0=performance.now.bind(performance);performance.now=()=>VT;
  // frames back to back with no 4 ms timer clamp (MessageChannel), volume 0
  const MQ=new Map();let MID=0;const MC=new MessageChannel();MC.port1.onmessage=()=>{const a=[...MQ.values()];MQ.clear();VT+=1000/60;for(const cb of a)try{cb(VT)}catch(e){LE.push(String(e&&e.stack||e).slice(0,400))}};
  window.requestAnimationFrame=cb=>{const id=++MID;MQ.set(id,cb);if(MQ.size===1)MC.port2.postMessage(0);return id};window.cancelAnimationFrame=id=>MQ.delete(id);
  try{const AC=window.AudioContext;window.AudioContext=window.webkitAudioContext=class extends AC{constructor(o){super(o);try{this.suspend()}catch(e){}}resume(){return Promise.resolve()}};HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()}}catch(e){}
  const errs=[],GE=[],LE=[];let done=false;const nm=T.name;
  const oe=console.error.bind(console);console.error=(...a)=>{const s=a.map(x=>x&&x.stack?x.stack:String(x)).join(' ');if(String(a[0]).startsWith('mod '+nm))errs.push(s.slice(0,600));oe(...a)};
  addEventListener('error',e=>{const st=(e.error&&e.error.stack)||e.message||'';GE.push(String(st).slice(0,200));if(/anonymous|Function|eval/.test(st))errs.push(String(st).slice(0,600))});
  const fin=o=>{if(done)return;done=true;ipcRenderer.send('modtest',Object.assign({needs:NEED,frames:Math.round(VT/(1000/60)),ticks:window.__rnT|0,loopErr:LE.slice(0,2)},o))};
  const G=n=>{try{return(0,eval)(n)}catch(e){return undefined}};
  const KEYS=['w','a','s','d','w','w',' ','Shift','e','ArrowUp','ArrowLeft','ArrowRight'];
  const kev=(t,k)=>{const code=k===' '?'Space':k==='Shift'?'ShiftLeft':k.length>1?k:'Key'+k.toUpperCase();const ev=new KeyboardEvent(t,{key:k,code,bubbles:true,cancelable:true});(document.activeElement||document.body).dispatchEvent(ev)};
  const click=()=>{const x=Math.random()*innerWidth,y=Math.random()*innerHeight,el=document.elementFromPoint(x,y)||document.body;if(el.closest&&el.closest('a,[data-ext]'))return;for(const t of['mousedown','mouseup','click'])el.dispatchEvent(new MouseEvent(t,{clientX:x,clientY:y,bubbles:true,cancelable:true,button:0}))};
  addEventListener('load',()=>{let t0=Date.now(),step=0,started=0,frames0=0;
    const iv=setInterval(()=>{
      if(Date.now()-t0>(+process.env.RN_MT_WAIT||100000)){clearInterval(iv);return fin({ok:false,err:'the game did not start (no free roam; startFree='+typeof G('startFree')+', errors: '+(GE.slice(0,2).join(' | ')||'none')+')'})}
      const F=window.__rnFM;
      if(!started){if(!F||!F.modRun){if(typeof G('startFree')==='function'&&step++%1500===0)try{G('startFree')()}catch(e){GE.push(String(e).slice(0,200))}return}started=1;frames0=VT;
        try{F.modRun('__probe','rn.tick(()=>{window.__rnT=(window.__rnT||0)+1})')}catch(e){}let ok=false;try{ok=F.modRun(nm,T.code)}catch(e){errs.push(String(e&&e.stack||e))}
        if(!ok){clearInterval(iv);return fin({ok:false,err:errs[0]||'the mod did not load'})}return}
      // menus/popups (first-run screens, pause) must not stop the game during the test
      if(step++%5===0)try{const fm=G('freeMenu');if(typeof fm==='function')fm(false);else if(F.setMenu)F.setMenu(false)}catch(e){}
      // ~20 s of game time with random keys + clicks
      if(!process.env.RN_MT_NOINPUT)for(let i=0;i<24;i++){const k=KEYS[Math.random()*KEYS.length|0];kev('keydown',k);setTimeout(()=>kev('keyup',k),Math.random()*15)}for(let i=0;i<8;i++)click();
      if(errs.length){clearInterval(iv);return fin({ok:false,err:errs[0]})}
      if(VT-frames0>20000&&((window.__rnT|0)>=300||VT-frames0>90000)){clearInterval(iv);try{F.modRun(nm,null)}catch(e){}setTimeout(()=>fin(errs.length?{ok:false,err:errs[0]}:{ok:true}),50)}},2)})}

