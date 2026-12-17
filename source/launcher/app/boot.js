// Neon Route Launcher - bootstrap. Picks the newest "core" (bundled or downloaded) and keeps it auto-updated.
const {app,net}=require('electron');const fs=require('fs'),path=require('path'),crypto=require('crypto');
const PGS=['https://sobt-games.github.io/neon-route/','https://craudeeee.github.io/neon-route/'];let PAGES=PGS[0];
const UD=app.getPath('userData');
const rd=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return null}};
const cmp=(a,b)=>{a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
// renderer flags must be set before ready
const S=rd(path.join(UD,'settings.json'))||{};
const sw=(k,v)=>v===undefined?app.commandLine.appendSwitch(k):app.commandLine.appendSwitch(k,v);
sw('ignore-gpu-blocklist');if(S.hpGpu!==false)sw('force_high_performance_gpu');sw('enable-unsafe-webgpu');sw('enable-gpu-rasterization');sw('autoplay-policy','no-user-gesture-required');
const be=S.backend||'auto';
if(be==='d3d11'&&process.platform==='win32')sw('use-angle','d3d11');
else if(be==='gl')sw('use-angle','gl');
else if(be==='vulkan'){sw('use-angle','vulkan');sw('enable-features','Vulkan,VulkanFromANGLE,DefaultANGLEVulkan')}
else if(be==='software'){sw('use-angle','swiftshader');sw('enable-unsafe-swiftshader')}
else if(process.platform==='linux')sw('enable-features','Vulkan');
const BUN=path.join(__dirname,'core'),DL=path.join(UD,'core');
function pick(){const b=rd(path.join(BUN,'ver.json')),d=rd(path.join(DL,'ver.json'));
  if(d&&fs.existsSync(path.join(DL,'main.js'))&&cmp(d.v,b.v)>0)return{dir:DL,v:d.v};return{dir:BUN,v:b.v}}
async function get(u,ms){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms||8000);
  try{const r=await net.fetch(u+(u.includes('?')?'&':'?')+'t='+Date.now(),{signal:c.signal,cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);return Buffer.from(await r.arrayBuffer())}finally{clearTimeout(t)}}
// download a newer core (launcher/launcher.json {v,files:{name:sha256}}) -> userData/core
async function updCore(cur){
  let j=null;for(const b of PGS){try{j=JSON.parse((await get(b+'launcher/launcher.json',4000)).toString());PAGES=b;break}catch(e){}}if(!j)throw new Error('offline');
  if(!j||cmp(j.v,cur)<=0)return{v:cur,info:j};
  const tmp=path.join(UD,'core-new');fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp,{recursive:true});
  for(const [n,h] of Object.entries(j.files)){const b=await get(PAGES+'launcher/core/'+n,30000);
    if(crypto.createHash('sha256').update(b).digest('hex')!==h)throw new Error('bad hash '+n);fs.writeFileSync(path.join(tmp,n),b)}
  fs.writeFileSync(path.join(tmp,'ver.json'),JSON.stringify({v:j.v}));
  fs.rmSync(DL,{recursive:true,force:true});fs.renameSync(tmp,DL);return{v:j.v,info:j,fresh:true}}
app.whenReady().then(async()=>{
  let p=pick(),info=null,st='';
  try{const r=await updCore(p.v);info=r.info;if(r.fresh){p=pick();st='Launcher updated to v'+p.v}}catch(e){st='offline'}
  let core;try{core=require(path.join(p.dir,'main.js'))}catch(e){fs.rmSync(DL,{recursive:true,force:true});p={dir:BUN,v:rd(path.join(BUN,'ver.json')).v};core=require(path.join(BUN,'main.js'))}
  core({dir:p.dir,v:p.v,info,status:st,settings:S,UD,PAGES,get,cmp});
});
app.on('window-all-closed',()=>app.quit());
