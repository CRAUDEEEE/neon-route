(()=>{
// Logica do launcher (vem do GitHub toda vez que abre com internet; sem internet usa a ultima guardada)
const LV='5.7',BASES=['https://sobt-games.github.io/neon-route/','https://craudeeee.github.io/neon-route/'];let BASE=BASES[0];
const $s=document.getElementById('s'),$b=document.querySelector('#bar div'),$v=document.getElementById('lv');if($v)$v.textContent='Launcher v'+LV+' · updates itself';
const say=(t,p)=>{$s.textContent=t;if(p!=null)$b.style.width=(p*100).toFixed(1)+'%'};
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('rotaNeonUpd',1);r.onupgradeneeded=()=>r.result.createObjectStore('g');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function get(k){const d=await db();return new Promise(ok=>{const q=d.transaction('g').objectStore('g').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)})}
async function put(k,v){const d=await db();return new Promise((ok,no)=>{const t=d.transaction('g','readwrite');t.objectStore('g').put(v,k);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
async function sha(buf){const h=await crypto.subtle.digest('SHA-256',buf);return[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const mb=n=>(n/1048576).toFixed(1);
const RAWS=['https://raw.githubusercontent.com/sobt-games/neon-route/main/','https://raw.githubusercontent.com/CRAUDEEEE/neon-route/main/'],RAWB=RAWS[0];async function fetchGame(info){let e0;for(const b of[BASE,BASE,...BASES.filter(x=>x!==BASE),...RAWS]){try{return await fetchGame0(info,b)}catch(e){e0=e;say('🔁 Trying again…',null);await new Promise(r=>setTimeout(r,1500))}}throw e0}
async function fetchGame0(info,B0){const r=await fetch(B0+info.file+(RAWS.includes(B0)?'':'?v='+encodeURIComponent(info.v)+'&t='+Date.now()),{cache:'no-store'});if(!r.ok)throw new Error('http '+r.status);
 // tamanho real vem do versao.json (o GitHub manda comprimido, entao o content-length e menor que o arquivo)
 const tot=info.size||0,rd=r.body.getReader(),parts=[];let n=0;say('Downloading… 0.0'+(tot?' / '+mb(tot):'')+' MB',0);
 for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;say('Downloading… '+mb(n)+(tot?' / '+mb(tot):'')+' MB'+(tot?' ('+Math.min(99,Math.floor(n/tot*100))+'%)':''),tot?Math.min(.99,n/tot):null)}
 const buf=new Uint8Array(n);let o=0;for(const p of parts){buf.set(p,o);o+=p.length}
 if(info.sha256&&(await sha(buf))!==info.sha256)throw new Error('corrupted file (sha256 mismatch)');
 return new TextDecoder().decode(buf)}
function run(g){say('Opening version '+g.v+'…',1);try{localStorage.setItem('rotaNeon.loaderV',g.v);localStorage.setItem('rotaNeon.launcherV',LV);sessionStorage.setItem('rotaNeon.launcher',LV)}catch(e){}setTimeout(()=>{document.open();document.write(g.html);document.close()},50)}
(async()=>{let cur=null;try{cur=await get('game')}catch(e){}
 // update automatico no boot desligado: nada da internet, roda o jogo e o launcher que ja estao instalados (so atualiza pelo botao no jogo/celular)
 const AUTO=localStorage.getItem('rotaNeon.autoUpd')!=='0';
 try{const pin=await get('loaderPin');if(!AUTO&&!window.__rnPin&&pin&&pin.code&&pin.v!==LV){window.__rnPin=1;(0,eval)(pin.code);return}
  if(AUTO||!pin){const l=await get('loader');if(l&&l.code&&l.code.includes("const LV='"+LV+"'"))await put('loaderPin',{v:LV,code:l.code})}}catch(e){}
 // volta de update a quente: mostra o quadro salvo e abre direto
 let hot=null;try{hot=sessionStorage.getItem('rnHot');const fr=sessionStorage.getItem('rnHotFrame');if(fr){document.body.style.background='#000 url('+fr+') center/cover no-repeat';document.body.firstElementChild.style.visibility='hidden'}}catch(e){}
 if(cur&&(hot||!AUTO)){run(cur);return}
 try{if(!navigator.onLine||window.__rnNet===false)throw new Error('offline');const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),8000);let info=null;for(const b of BASES){try{const r=await fetch(b+'versao.json?t='+Date.now(),{cache:'no-store',signal:ac.signal});if(r.ok){info=await r.json();BASE=b;break}}catch(x){if(ac.signal.aborted)throw x}}if(!info)throw new Error('no versao.json');clearTimeout(tm);try{sessionStorage.removeItem('rotaNeon.offline')}catch(e){}
  if(!cur||cur.v!==info.v){const html=await fetchGame(info);const g={v:info.v,html};try{await put('game',g)}catch(e){}run(g);return}
 }catch(e){try{sessionStorage.setItem('rotaNeon.offline','1')}catch(e2){}if(!cur){say('No internet and no saved game yet. Connect and open again.');const b=document.createElement('button');b.textContent='Try again';b.onclick=()=>location.reload();$s.after(b);return}}
 run(cur)})();
})();
