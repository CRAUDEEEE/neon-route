// Neon Route Launcher -> game bridge (runs before the game, same window).
// 1) applies the renderer picked in the launcher
// 2) gives the game a real folder next to the launcher (exdata, mods, maps...) with no folder picker and no browser storage tricks
const fs=require('fs'),path=require('path');
const arg=k=>(process.argv.find(x=>x.startsWith(k))||'').slice(k.length);
const R=arg('--rn-r=')||'webgl2',ROOT=arg('--rn-d='),HID=arg('--rn-h='),LVER=arg('--rn-v=');
try{localStorage.setItem('rotaNeon.gl1',R==='webgl1'?'1':'0');localStorage.setItem('rotaNeon.gpu',R==='webgpu'?'1':'0');localStorage.setItem('rotaNeon.launcher','1')}catch(e){}
if(ROOT){
  const nf=()=>new DOMException('Not found','NotFoundError'),tm=()=>new DOMException('Type mismatch','TypeMismatchError');
  // folders the player never needs to see go to the hidden engine folder
  const MAP={launcher:1,engine:1,_tmp:1};
  const buf=async d=>{if(typeof d==='string')return Buffer.from(d);if(d instanceof Blob)return Buffer.from(await d.arrayBuffer());if(d instanceof ArrayBuffer)return Buffer.from(d);if(ArrayBuffer.isView(d))return Buffer.from(d.buffer,d.byteOffset,d.byteLength);if(d&&d.type==='write')return buf(d.data);return Buffer.from(String(d))};
  class FH{constructor(p){this.p=p;this.name=path.basename(p);this.kind='file'}
    async getFile(){let b,st;try{b=fs.readFileSync(this.p);st=fs.statSync(this.p)}catch(e){throw nf()}return new File([b],this.name,{lastModified:st.mtimeMs})}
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
  window.RNDesk={v:LVER||'',dir:ROOT,root:()=>new DH(ROOT,true),open:()=>{try{require('electron').shell.openPath(ROOT)}catch(e){}}};
  window.showDirectoryPicker=async()=>new DH(ROOT,true);
}
