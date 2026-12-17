// Neon Route Launcher core (auto-updated from GitHub Pages)
const {app,BrowserWindow,ipcMain,shell,net,dialog}=require('electron');const fs=require('fs'),path=require('path'),crypto=require('crypto');
module.exports=function(C){
  const {UD,PAGES,get,cmp}=C;
  // "debug" mod test (Mod Manager -> Settings): --modtest=<mod.js> [--modtest-out=<result.json>]
  const ARG=k=>(process.argv.find(a=>a.startsWith(k))||'').slice(k.length),MT=ARG('--modtest='),VAN=process.argv.includes('--vanilla'),MTO=ARG('--modtest-out=')||(MT&&MT+'.result.json');
  // game folder (exdata, mods, maps...) lives next to the launcher, like the old version. Engine files sit in a hidden "useless" folder.
  const EXE=path.dirname(process.execPath),INU=/^\.?useless$/i.test(path.basename(EXE));
  let ROOT=process.env.NEON_ROUTE_DATA||(INU?path.dirname(EXE):EXE);
  try{fs.mkdirSync(path.join(ROOT,'exdata'),{recursive:true});fs.accessSync(ROOT,fs.constants.W_OK)}catch(e){ROOT=path.join(UD,'Neon Route')}
  const HID=INU?path.join(EXE,'data'):path.join(UD,'data');try{fs.mkdirSync(HID,{recursive:true})}catch(e){}
  for(const d of['exdata','mods','mods 2','maps','permanent mods','mod saves','GAMEPLAY'])try{fs.mkdirSync(path.join(ROOT,d),{recursive:true})}catch(e){}
  // desktop shortcut, made once by itself (and again if the player deletes the launcher folder and unzips a new one)
  function shortcut(){try{const desk=app.getPath('desktop');
    if(process.platform==='win32'){const tgt=INU?path.join(ROOT,'Neon Route Launcher.exe'):process.execPath;const lnk=path.join(desk,'Neon Route.lnk');
      if(S.sc!==tgt||!fs.existsSync(lnk)){shell.writeShortcutLink(lnk,{target:tgt,cwd:path.dirname(tgt),icon:INU?path.join(EXE,'Neon Route.exe'):process.execPath,iconIndex:0,description:'Neon Route'});S.sc=tgt;save()}
      const vl=path.join(desk,'Neon Route - Vanilla Game.lnk');if(S.sv!==tgt||!fs.existsSync(vl)){shell.writeShortcutLink(vl,{target:tgt,args:'--vanilla',cwd:path.dirname(tgt),icon:INU?path.join(EXE,'Neon Route.exe'):process.execPath,iconIndex:0,description:'Neon Route without mods'});S.sv=tgt;save()}}
    else if(process.platform==='linux'){const st=INU?path.join(ROOT,'start.sh'):process.execPath;const ico=path.join(C.dir,'icon.png');
      const t='[Desktop Entry]\nType=Application\nName=Neon Route\nComment=Neon Route Launcher\nExec="'+st+'"\nIcon='+ico+'\nCategories=Game;\nTerminal=false\n';
      const tv=t.replace('Name=Neon Route\n','Name=Neon Route - Vanilla Game\n').replace('Comment=Neon Route Launcher','Comment=Neon Route without mods').replace('"'+st+'"','"'+st+'" --vanilla');
      for(const f of[path.join(desk,'neon-route-vanilla.desktop')]){try{if(S.sv!==st||!fs.existsSync(f)){fs.writeFileSync(f,tv);fs.chmodSync(f,0o755);S.sv=st;save()}}catch(e){}}
      for(const f of[path.join(desk,'neon-route.desktop'),path.join(app.getPath('home'),'.local/share/applications/neon-route.desktop')]){try{if(S.sc!==st||!fs.existsSync(f)){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,t);fs.chmodSync(f,0o755)}}catch(e){}}
      S.sc=st;save()}}catch(e){}}
  if(!MT)setTimeout(shortcut,1500);
  if(INU&&process.platform==='win32')try{require('child_process').execFile('attrib',['+h',EXE],{windowsHide:true},()=>{})}catch(e){}const VD=path.join(UD,'versions');fs.mkdirSync(VD,{recursive:true});
  const SF=path.join(UD,'settings.json');let S=Object.assign({renderer:'webgl2',backend:'auto',keepOpen:false,bgUpd:false},C.settings);
  const save=()=>{try{fs.writeFileSync(SF,JSON.stringify(S))}catch(e){}};
  let gpuName='';app.getGPUInfo('basic').then(i=>{const d=(i.gpuDevice||[]).find(x=>x.active)||(i.gpuDevice||[])[0];gpuName=d?((d.driverVendor||'')+' '+(d.deviceString||('vendor 0x'+(d.vendorId||0).toString(16)))).trim():''}).catch(()=>{});
  let win=null,game=null,latest=null,rels=[],online=C.status!=='offline';
  const installed=()=>fs.readdirSync(VD).filter(d=>d[0]!=='.'&&fs.existsSync(path.join(VD,d,'game.html'))).map(d=>{let m={};try{m=JSON.parse(fs.readFileSync(path.join(VD,d,'meta.json'),'utf8'))}catch(e){}return{v:d,game:m.game||'',os:m.os||'',size:m.size||0}}).sort((a,b)=>b.v.localeCompare(a.v));
  async function refresh(){try{latest=JSON.parse((await get(PAGES+'versao.json',5000)).toString());online=true}catch(e){online=false}
    // every GitHub release = one game version (6.0, 6.1, 6.2...) the player can pick
    try{const a=JSON.parse((await get('https://api.github.com/repos/sobt-games/neon-route/releases?per_page=100',8000)).toString());
      rels=a.map(r=>{const g=(r.assets||[]).find(x=>/^Neon-Route-Game.*\.html$/i.test(x.name));return g&&{tag:String(r.tag_name).replace(/^v/,''),url:g.browser_download_url,size:g.size,date:r.published_at}}).filter(Boolean)
        .sort((x,y)=>cmp(y.tag,x.tag))}catch(e){}
    return state()}
  function state(){const i=info();const pi=pendInfo();return{bg:{on:!!S.bgUpd,busy:bgBusy,prog:bgProg,pending:pi?pi.game:null},dataDir:ROOT,latest,releases:rels,installed:installed(),settings:S,online,launcher:C.v,runtime:process.versions.electron,platform:process.platform,status:C.status,
    runtimeOld:!!(i&&i.runtime&&cmp(process.versions.electron,i.runtime)<0),runtimeUrl:i&&(process.platform==='win32'?i.win:i.linux),news:i&&i.news||null,gpu:app.getGPUFeatureStatus(),gpuName}}
  const info=()=>C.info;
  // smart update: content-defined chunks (same as release/tools/cdc.py). Chunks already in an older downloaded version are reused,
  // only changed bytes are downloaded (HTTP Range). Saves, videos, photos, mods and maps live in the game folder and are never touched.
  const GEAR=(()=>{let x=0x9E3779B9>>>0;const g=new Uint32Array(256);for(let i=0;i<256;i++){x=(x^(x<<13))>>>0;x=(x^(x>>>17))>>>0;x=(x^(x<<5))>>>0;g[i]=x}return g})();
  function cdc(b){const out=[];let s=0,h=0;const n=b.length;for(let i=0;i<n;){h=((h<<1)+GEAR[b[i]])>>>0;i++;const L=i-s;
    if((L>=16384&&(h&0x7FFF)===0)||L>=262144||i===n){out.push([s,L,crypto.createHash('sha256').update(b.subarray(s,i)).digest('hex').slice(0,16)]);s=i;h=0}}return out}
  // download que nunca fica preso: aborta se ficar 25 s sem receber nada (dai cai no download inteiro / tenta de novo)
  async function fetchIdle(url,opts,onData,ms){const ac=new AbortController();let t=setTimeout(()=>ac.abort(),ms||25000);const kick=()=>{clearTimeout(t);t=setTimeout(()=>ac.abort(),ms||25000)};
    try{const r=await net.fetch(url,Object.assign({},opts,{signal:ac.signal}));kick();if(!r.ok&&r.status!==206){clearTimeout(t);return{r,b:null}}const rd=r.body.getReader(),parts=[];for(;;){const{done,value}=await rd.read();if(done)break;kick();const v=Buffer.from(value);parts.push(v);if(onData)onData(v.length)}clearTimeout(t);return{r,b:Buffer.concat(parts)}}catch(e){clearTimeout(t);throw new Error('Download stalled, try again')}}
  async function smart(L,dir,slow){const man=JSON.parse((await get(PAGES+L.cdc,15000)).toString());if(!man||!man.c)throw 0;
    const have=new Map();for(const o of installed().slice(0,3)){try{const b=fs.readFileSync(path.join(VD,o.v,'game.html'));for(const[s0,l,h]of cdc(b))if(!have.has(h))have.set(h,b.subarray(s0,s0+l))}catch(e){}}
    if(!have.size&&!slow)throw 0;
    let off=0;const parts=[],need=[];for(const[l,h]of man.c){const b=have.get(h);if(b&&b.length===l)parts.push(b);else{parts.push(null);need.push([parts.length-1,off,l])}off+=l}
    const tot=need.reduce((a,x)=>a+x[2],0);let got=0;
    for(let i=0;i<need.length;){let j=i;while(j+1<need.length&&need[j+1][1]===need[j][1]+need[j][2])j++;
      const a=need[i][1],z=need[j][1]+need[j][2]-1;const bs=[];
      // background: small pieces, slowly while the game is open
      for(let q=a;q<=z;q+=slow?524288:1e12){const q2=Math.min(z,q+(slow?524287:1e12));let lt=0,gq=0;const{r,b:p}=await fetchIdle(PAGES+L.file,{headers:{Range:'bytes='+q+'-'+q2,'Accept-Encoding':'identity'},cache:'no-store'},n=>{gq+=n;const now=Date.now();if(!slow&&win&&now-lt>120){lt=now;win.webContents.send('prog',{got:got+(q-a)+gq,tot})}});
        if(r.status!==206||!p)throw 0;if(p.length!==q2-q+1)throw 0;bs.push(p);if(slow){bgProg=(got+(q2-a+1))/(tot||1);await new Promise(o=>setTimeout(o,game?1500:120))}}
      const b=Buffer.concat(bs);
      for(let k=i;k<=j;k++){const[pi,o,l]=need[k];parts[pi]=b.subarray(o-a,o-a+l)}got+=b.length;if(win)win.webContents.send('prog',{got,tot});i=j+1}
    const b=Buffer.concat(parts);if(crypto.createHash('sha256').update(b).digest('hex')!==(L.sha256||man.sha256))throw 0;return{b,saved:b.length-tot}}
  // ⬇ background updates (⚙, off by default): find + download a new game version slowly, never install it by itself.
  // Installs only with CHECK UPDATES (launcher) or the phone OS update screen in the game. Keeps running after closing until the download ends.
  const PD=path.join(VD,'.pending');let bgBusy=false,bgQuit=false,bgProg=0;
  const pendInfo=()=>{try{const m=JSON.parse(fs.readFileSync(path.join(PD,'meta.json'),'utf8'));return fs.existsSync(path.join(PD,'game.html'))?m:null}catch(e){return null}};
  const newer=()=>latest&&!installed().some(i=>i.v===String(latest.v))?latest:null;
  async function bgRun(){if(MT||!S.bgUpd||bgBusy)return;try{await refresh()}catch(e){}const L=newer();if(!L||!L.cdc){quitIfDone();return}const p=pendInfo();if(p&&p.v===String(L.v)){quitIfDone();return}
    bgBusy=true;bgProg=0;tell();try{const r=await smart(L,null,true);fs.rmSync(PD,{recursive:true,force:true});fs.mkdirSync(PD,{recursive:true});fs.writeFileSync(path.join(PD,'game.html'),r.b);
      fs.writeFileSync(path.join(PD,'meta.json'),JSON.stringify({v:String(L.v),game:L.game,os:L.os||'',size:r.b.length,rel:false}))}catch(e){}bgBusy=false;tell();quitIfDone()}
  function bgInstall(){const p=pendInfo();if(!p)return false;const d=path.join(VD,p.v);fs.rmSync(d,{recursive:true,force:true});fs.renameSync(PD,d);
    installed().filter(o=>!/^r/.test(o.v)).slice(1).forEach(o=>fs.rmSync(path.join(VD,o.v),{recursive:true,force:true}));return true}
  const tell=()=>{try{if(win&&!win.isDestroyed())win.webContents.send('st',state())}catch(e){}};
  function quitIfDone(){if(bgQuit&&!bgBusy)app.quit()}
  const quitSoon=()=>{if(bgBusy){bgQuit=true;try{if(process.platform==='darwin')app.dock.hide()}catch(e){}}else app.quit()};
  app.removeAllListeners('window-all-closed');app.on('window-all-closed',()=>quitSoon());
  setTimeout(bgRun,20000);setInterval(bgRun,10*60000);
  ipcMain.handle('bgState',()=>{const p=pendInfo(),n=newer();return{on:!!S.bgUpd,busy:bgBusy,prog:bgProg,pending:p?{game:p.game,v:p.v}:null,newer:n?n.game:null}});
  // CHECK UPDATES / phone OS: install what was downloaded; nothing downloaded yet -> download now and install
  ipcMain.handle('bgInstall',async()=>{try{if(bgInstall())return{ok:1,s:state()};await refresh();if(newer()){await download();return{ok:1,s:state()}}return{ok:1,none:1,s:state()}}catch(e){return{err:e.message}}});
  async function download(rv){let L,url;
    if(rv){const x=rels.find(o=>o.tag===String(rv).replace(/^r/,''));if(!x)throw new Error('Version not found');L={v:'r'+x.tag,game:x.tag,size:x.size,rel:1};url=x.url}
    else{if(!latest)await refresh();if(!latest)throw new Error('No internet');L=latest;url=PAGES+L.file+'?t='+Date.now()}
    const dir=path.join(VD,String(L.v));if(fs.existsSync(path.join(dir,'game.html')))return state();
    let sm=null;if(!L.rel&&L.cdc)try{sm=await smart(L,dir)}catch(e){sm=null}
    if(sm){const b=sm.b;fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'game.html'),b);fs.writeFileSync(path.join(dir,'meta.json'),JSON.stringify({game:L.game,os:L.os||'',size:b.length,rel:false,smart:sm.saved}));
      installed().filter(o=>!/^r/.test(o.v)).slice(1).forEach(o=>fs.rmSync(path.join(VD,o.v),{recursive:true,force:true}));return state()}
    let got=0,last=0,tot=L.size||0; /* L.size = real size (Pages sends it gzipped, so content-length is smaller) */
    const{r,b}=await fetchIdle(url,{cache:'no-store'},n=>{got+=n;const now=Date.now();if(now-last>80&&win){last=now;win.webContents.send('prog',{got:Math.min(got,tot||got),tot:tot||got})}});if(!r.ok||!b)throw new Error('HTTP '+r.status);if(L.sha256&&crypto.createHash('sha256').update(b).digest('hex')!==L.sha256)throw new Error('Download corrupted, try again');
    fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'game.html'),b);fs.writeFileSync(path.join(dir,'meta.json'),JSON.stringify({game:L.game,os:L.os||'',size:b.length,rel:!!L.rel}));
    // keep the 5 newest auto-downloaded builds (versions picked from releases stay until removed)
    installed().filter(o=>!/^r/.test(o.v)).slice(1).forEach(o=>fs.rmSync(path.join(VD,o.v),{recursive:true,force:true}));
    return state()}
  function play(v){const f=path.join(VD,String(v),'game.html');if(!fs.existsSync(f))throw new Error('Version not downloaded');
    if(game&&!game.isDestroyed()){game.focus();return}
    game=new BrowserWindow({width:1280,height:720,show:false,backgroundColor:'#000',autoHideMenuBar:true,title:'Neon Route',icon:path.join(C.dir,'icon.png'),
      webPreferences:{preload:path.join(C.dir,'preload-game.js'),additionalArguments:['--rn-r='+S.renderer,'--rn-d='+ROOT,'--rn-h='+HID,'--rn-v='+C.v,'--rn-ait='+(S.aiTest?1:0),'--rn-aion='+(S.aiOnline?1:0)].concat(VAN?['--rn-vanilla=1']:[]),sandbox:false,contextIsolation:false,backgroundThrottling:false}});
    // minimized = frozen: no audio, no rendering, ~0 CPU/GPU (the game's own pause), back on restore
    const zz=on=>{try{if(!game||game.isDestroyed())return;game.webContents.setAudioMuted(on);game.webContents.setBackgroundThrottling(on);game.webContents.executeJavaScript(on?'try{sysPause()}catch(e){}':'try{sysResume()}catch(e){}',true).catch(()=>{})}catch(e){}};
    game.on('minimize',()=>zz(true));game.on('restore',()=>zz(false));game.on('hide',()=>zz(true));
    game.setMenu(null);game.webContents.session.setPermissionCheckHandler(()=>true);game.webContents.session.setPermissionRequestHandler((w,p,cb)=>cb(true));game.maximize();game.once('ready-to-show',()=>game.show());
    game.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return{action:'deny'}});
    game.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){game.setFullScreen(!game.isFullScreen());e.preventDefault()}});
    game.loadFile(f,{hash:S.renderer==='webgl1'?'gl1':''});
    // 🐞 crash/trava do jogo: grava o motivo e os ultimos erros em "crash log.txt" na pasta do jogo e mostra uma caixa com o codigo
    {const errs=[];const CL=path.join(ROOT,'crash log.txt');const put=(t)=>{try{fs.appendFileSync(CL,'['+new Date().toISOString()+'] launcher '+C.v+' · '+t+'\r\n'+errs.slice(-15).join('\r\n')+'\r\n\r\n')}catch(e){}};
     game.webContents.on('console-message',(e,lv,msg,line,src)=>{if(lv>=2){errs.push('  '+String(msg).slice(0,300)+' ('+String(src).split('/').pop()+':'+line+')');if(errs.length>40)errs.shift()}});
     game.webContents.on('render-process-gone',(e,d)=>{const code='CRASH-'+String(d&&d.reason||'?').toUpperCase()+'-'+(d&&d.exitCode);put(code);try{dialog.showMessageBox({type:'error',title:'Neon Route',message:'The game closed unexpectedly ('+code+').',detail:'Details were saved to "crash log.txt" in the game folder. Send that file to the developer.'})}catch(x){}try{game.close()}catch(x){}});
     game.on('unresponsive',()=>put('FROZEN (window not responding)'));
     if(!global.__rnCPG){global.__rnCPG=1;app.on('child-process-gone',(e,d)=>{if(d&&d.type==='GPU')put('GPU-PROCESS-'+String(d.reason).toUpperCase()+'-'+d.exitCode)})}}
    game.on('closed',()=>{game=null;if(win&&!win.isDestroyed()){win.show();win.webContents.send('st',state())}else quitSoon()});
    // launcher closes when the game opens (frees its memory/GPU); closing the game quits
    if(!S.keepOpen&&win){const w=win;win=null;w.destroy()}}
  // runs the game hidden (offscreen, no video, tiny canvas, fresh test save), loads the mod, plays it very fast with random input, writes ok/error and quits
  async function modTest(){
    const out=o=>{o.mod=path.basename(MT);try{fs.writeFileSync(MTO,JSON.stringify(o))}catch(e){}try{process.stdout.write(JSON.stringify(o)+'\n')}catch(e){}app.exit(o.ok?0:1)};
    let code;try{code=fs.readFileSync(MT,'utf8')}catch(e){return out({ok:false,err:'mod file not found: '+MT})}
    let g=installed().filter(o=>!/^r/.test(o.v))[0]||installed()[0];
    if(!g){try{await refresh();await download();g=installed()[0]}catch(e){}}
    if(!g)return out({ok:false,err:'game not found (open the launcher once with internet to download it)'});
    const TR=path.join(UD,'modtest');try{fs.rmSync(TR,{recursive:true,force:true})}catch(e){}fs.mkdirSync(path.join(TR,'h'),{recursive:true});
    const T=Buffer.from(JSON.stringify({name:path.basename(MT),code})).toString('base64');
    const w=new BrowserWindow({width:160,height:90,show:false,webPreferences:{offscreen:true,partition:'modtest',preload:path.join(C.dir,'preload-game.js'),
      additionalArguments:['--rn-r=webgl1','--rn-d='+TR,'--rn-h='+path.join(TR,'h'),'--rn-v='+C.v,'--rn-test='+T],sandbox:false,contextIsolation:false,backgroundThrottling:false}});
    try{w.webContents.setFrameRate(1);w.webContents.setAudioMuted(true)}catch(e){}
    const to=setTimeout(()=>out({ok:false,err:'timeout: the game did not finish the test in 120 s'}),120000);
    ipcMain.once('modtest',(e,r)=>{clearTimeout(to);try{w.destroy()}catch(x){}try{fs.rmSync(TR,{recursive:true,force:true})}catch(x){}out(Object.assign(r,{game:g.game||g.v}))});
    w.webContents.on('render-process-gone',(e,d)=>{clearTimeout(to);out({ok:false,err:'game crashed ('+d.reason+')'})});
    w.loadFile(path.join(VD,String(g.v),'game.html'),{hash:'gl1'})}
  // 🛠 tools (Windows): Mod Manager + Map Converter in "tools" next to the game folders; downloaded from GitHub Pages if missing
  async function tools(){const t=path.join(ROOT,'tools');
    if(process.platform!=='win32')return{err:'The tools are Windows only'};
    const PK=path.join(t,'Neon Route Tools.exe');
    // only what is missing: the 32 KB picker first (opens right away), the 7 MB tools after, in the background
    if(!fs.existsSync(PK)||!fs.readdirSync(t).some(n=>/Gerenciador|Conversor/.test(n))){let j;try{j=JSON.parse((await get(PAGES+'ferramentas/ferramentas.json',8000)).toString())}catch(e){return{err:'Could not download the tools: '+e.message}}
      fs.mkdirSync(t,{recursive:true});const fetch1=async(n,f)=>{const b=await get(PAGES+'ferramentas/'+f.path.split('/').map(encodeURIComponent).join('/'),120000);
        if(f.sha256&&crypto.createHash('sha256').update(b).digest('hex')!==f.sha256)throw new Error('download corrupted');fs.writeFileSync(path.join(t,n),b)};
      const miss=Object.entries(j.files).filter(([n])=>!fs.existsSync(path.join(t,n)));const pk=miss.find(([n])=>n===path.basename(PK));
      if(pk)try{await fetch1(...pk)}catch(e){return{err:'Could not download the tools: '+e.message}}
      (async()=>{for(const m of miss)if(m!==pk)try{await fetch1(...m)}catch(e){}})()}
    shell.openPath(PK).then(e=>{if(e)shell.openPath(t)});
    // after opening: keep the picker up to date for next time (tools update themselves)
    (async()=>{try{const j=JSON.parse((await get(PAGES+'ferramentas/ferramentas.json',8000)).toString()),f=j.files[path.basename(PK)];if(!f)return;
      if(crypto.createHash('sha256').update(fs.readFileSync(PK)).digest('hex')===f.sha256)return;await new Promise(o=>setTimeout(o,4000));
      const b=await get(PAGES+'ferramentas/'+f.path.split('/').map(encodeURIComponent).join('/'),60000);if(crypto.createHash('sha256').update(b).digest('hex')===f.sha256)fs.writeFileSync(PK,b)}catch(e){}})();
    return{ok:1}}
  ipcMain.handle('state',()=>state());ipcMain.handle('refresh',()=>refresh());
  // a new build can be mid-deploy on GitHub Pages (404 for a few seconds): refresh and try again, 3 times
  ipcMain.handle('download',async(e,rv)=>{for(let i=0;i<3;i++){try{return{ok:1,s:await download(rv)}}catch(err){if(i===2||!/HTTP (404|5)/.test(String(err&&err.message)))return{err:err.message};if(win)win.webContents.send('prog',{got:0,tot:1});await new Promise(r=>setTimeout(r,15000));await refresh()}}});
  ipcMain.handle('play',(e,v)=>{try{play(v);return{ok:1}}catch(e){return{err:e.message}}});
  ipcMain.handle('set',(e,k,v)=>{const rs=k==='backend'&&S.backend!==v;S[k]=v;save();return{restart:rs}});
  ipcMain.handle('restart',()=>{app.relaunch();app.exit(0)});
  ipcMain.handle('open',(e,w)=>{if(w==='folder')shell.openPath(ROOT);else if(w==='readme')shell.openExternal('https://github.com/sobt-games/neon-route#readme');else if(w==='tools')return tools();else if(w==='versions')shell.openPath(VD);else if(w==='browser')shell.openExternal(PAGES);else if(w==='runtime'){const i=info();shell.openExternal(i&&(process.platform==='win32'?i.win:i.linux)||'https://github.com/sobt-games/neon-route/releases')}else if(w==='releases')shell.openExternal('https://github.com/sobt-games/neon-route/releases')});
  // 🧹 Clean: delete every downloaded game version except the newest (saves, mods and maps are not touched)
  // 🤖 Local AIs: catálogo em Pages ai/ais.json, arquivos vão pra <pasta do jogo>/local ais (runtime + models). Tudo grátis e offline depois de baixar.
  const AID=path.join(ROOT,'local ais');let aiCat=null,aiBusy=false;
  async function aiCatalog(){if(aiCat)return aiCat;const r=await net.fetch(PAGES+'ai/ais.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);return aiCat=await r.json()}
  const aiHas=f=>{try{return fs.statSync(path.join(AID,f.f)).size===f.size}catch(e){return false}};
  async function aiState(){let c;try{c=await aiCatalog()}catch(e){return{err:String(e.message||e),models:[]}}
    const ram=Math.round(require('os').totalmem()/1073741824);
    const lock=m=>m.minRam&&ram<m.minRam?'🔒 Needs '+m.minRam+' GB RAM or more (this PC has '+ram+' GB).':m.noBuild?'🔒 No in-game build of this model exists yet.':'';
    return{busy:aiBusy,dir:AID,test:!!S.aiTest,ram,models:c.models.map(m=>({id:m.id,name:m.name,role:m.role,license:m.license,def:m.def,lock:lock(m),size:m.size||m.files.reduce((a,f)=>a+f.size,0),inst:m.files.length>0&&m.files.every(aiHas)})),runtime:c.runtime.every(aiHas)}}
  async function aiFile(f,url,cb){const dst=path.join(AID,f.f),tmp=dst+'.part';fs.mkdirSync(path.dirname(dst),{recursive:true});
    for(let t=0;;t++){try{const r=await net.fetch(url,{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);const w=fs.createWriteStream(tmp),rd=r.body.getReader();
      for(;;){const {done,value}=await rd.read();if(done)break;cb(value.length);if(!w.write(Buffer.from(value)))await new Promise(o=>w.once('drain',o))}
      await new Promise((o,x)=>{w.end(o);w.on('error',x)});if(fs.statSync(tmp).size!==f.size)throw new Error('size');fs.renameSync(tmp,dst);return}
     catch(e){try{fs.rmSync(tmp,{force:true})}catch(_){}if(t>=2)throw e;await new Promise(o=>setTimeout(o,1500))}}}
  // 🌐 IA online (modo leve): DESLIGADA por padrão. Nunca pede login. Só modelos GRÁTIS:
  //  1) OpenRouter ":free" (Qwen2.5 Coder 32B -> Qwen3 Coder -> free router) — só se o jogador colar uma chave (opcional); antes de usar confere no catálogo público que o preço é 0
  //  2) Pollinations (sem chave, sem conta, modelo OpenAI) — último. Sem chave nenhuma = não tem como cobrar; 401/402 = pula.
  //  Acabou a cota / erro -> próximo; todos falharam -> o jogo usa a IA local.
  const ORM=['qwen/qwen-2.5-coder-32b-instruct:free','qwen/qwen3-coder:free','openrouter/free'];
  const oaCall=async(u,k,m,p,tries)=>{const h={'content-type':'application/json'};if(k)h.authorization='Bearer '+k;const b={model:m,messages:[{role:'user',content:p}]};if(k){b.temperature=0;b.max_tokens=300}const r=await net.fetch(u,{method:'POST',headers:h,body:JSON.stringify(b)});
    if(r.status===402&&!k&&!tries){/* Pollinations grátis: 1 resposta a cada ~45 s; espera e tenta 1x */const t=await r.text();const w=Math.min(55,+((t.match(/after (\d+)s/)||[])[1]||45)+1);await new Promise(o=>setTimeout(o,w*1000));return oaCall(u,k,m,p,1)}
    if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();return((j.choices||[])[0]||{message:{}}).message.content||''};
  async function orFree(){try{const r=await net.fetch('https://openrouter.ai/api/v1/models',{cache:'no-store'});const j=await r.json();const F=new Set((j.data||[]).filter(m=>m.pricing&&+m.pricing.prompt===0&&+m.pricing.completion===0&&+(m.pricing.request||0)===0).map(m=>m.id));return ORM.filter(m=>m==='openrouter/free'||F.has(m))}catch(e){return ORM.filter(m=>/:free$|^openrouter\/free$/.test(m))}}
  ipcMain.handle('aiOnline',async(e,prompt)=>{if(!S.aiOnline)return null;const P=String(prompt).slice(0,12000),errs=[];const K=(S.aiKeys||{}).openrouter;
    if(K)for(const m of await orFree()){try{const t=await oaCall('https://openrouter.ai/api/v1/chat/completions',K,m,P);if(t&&t.trim())return{text:t,prov:'OpenRouter '+m.replace(/^.*\//,'')}}catch(err){errs.push(m+': '+(err.message||err))}}
    try{const t=await oaCall('https://text.pollinations.ai/openai',null,'openai',P.slice(0,15000));if(t&&t.trim())return{text:t,prov:'Pollinations',needKey:K?null:'openrouter'}}catch(err){errs.push('Pollinations: '+(err.message||err))}
    return{err:errs.join(' · '),needKey:K?null:'openrouter'}});
  // login/chave: links OFICIAIS fixos aqui (nunca vindos de fora)
  const AILOG={openrouter:'https://openrouter.ai/keys'};
  ipcMain.handle('aiLogin',(e,id)=>{if(AILOG[id])shell.openExternal(AILOG[id])});
  ipcMain.handle('aiOnTest',async(e,id,key)=>{try{if(id==='pollinations')return'✓ '+String(await oaCall('https://text.pollinations.ai/openai',null,'openai','Reply with only: ok')).trim().slice(0,20);const L=await orFree();if(!L.length)return'❌ no free model';return'✓ '+String(await oaCall('https://openrouter.ai/api/v1/chat/completions',key,L[0],'Reply with only: ok')).trim().slice(0,20)}catch(err){return'❌ '+(err.message||err)}});
  ipcMain.handle('aiState',()=>aiState());
  ipcMain.handle('aiDownload',async(e,ids)=>{if(aiBusy)return aiState();aiBusy=true;try{const c=await aiCatalog();
    const L=c.runtime.map(f=>({f,url:PAGES+f.url})).concat(...c.models.filter(m=>ids.includes(m.id)&&m.files.length&&!m.noBuild&&!(m.minRam&&require('os').totalmem()/1073741824<m.minRam)).map(m=>m.files.map(f=>({f,url:f.url})))).filter(x=>!aiHas(x.f));
    const tot=L.reduce((a,x)=>a+x.f.size,0)||1;let got=0,last=0;
    for(const x of L)await aiFile(x.f,x.url,n=>{got+=n;const now=Date.now();if(now-last>120&&win){last=now;win.webContents.send('aiprog',{got,tot,file:x.f.f})}});
    if(win)win.webContents.send('aiprog',{got:tot,tot,done:1})}finally{aiBusy=false}return aiState()});
  ipcMain.handle('aiRemove',async(e,id)=>{const c=await aiCatalog();const m=c.models.find(o=>o.id===id);if(m)for(const f of m.files)try{fs.rmSync(path.join(AID,f.f),{force:true})}catch(_){}return aiState()});
  ipcMain.handle('clean',()=>{const all=installed();const keep=(latest&&all.find(o=>o.v===String(latest.v)))||all.filter(o=>!/^r/.test(o.v))[0]||all[0];let n=0,b=0;
    for(const o of all){if(keep&&o.v===keep.v)continue;b+=o.size||0;try{fs.rmSync(path.join(VD,o.v),{recursive:true,force:true});n++}catch(e){}}
    try{fs.rmSync(path.join(UD,'modtest'),{recursive:true,force:true})}catch(e){}return{n,mb:Math.round(b/1048576),s:state()}});
  ipcMain.handle('remove',(e,v)=>{fs.rmSync(path.join(VD,String(v)),{recursive:true,force:true});return state()});
  // laptops with 2 GPUs: always the strong one (NVIDIA/AMD dedicated). Windows per-app GPU preference + Chromium switch (relaunch once if this engine started without it)
  if(process.platform==='win32'&&S.hpGpu!==false){if(S.gpuReg!==process.execPath)try{require('child_process').execFile('reg',['add','HKCU\\Software\\Microsoft\\DirectX\\UserGpuPreferences','/v',process.execPath,'/t','REG_SZ','/d','GpuPreference=2;','/f'],{windowsHide:true},e=>{if(!e){S.gpuReg=process.execPath;save()}})}catch(e){}
    if(!MT&&!process.argv.includes('--force_high_performance_gpu')&&!process.env.RN_HP){process.env.RN_HP='1';app.relaunch({args:process.argv.slice(1).concat(['--force_high_performance_gpu'])});app.exit(0);return}}
  if(MT)return modTest();
  if(VAN){const ins=installed().filter(o=>!/^r/.test(o.v));const g=ins[0]||installed()[0];if(g){S.keepOpen=false;play(g.v);refresh().then(async s=>{try{if(latest&&!installed().some(i=>i.v===String(latest.v)))await download()}catch(e){}});return}}
  // lê a tela no boot: a janela nunca passa da área livre (sem barra de tarefas) e, se ficar menor que o layout, tudo é reduzido (zoom) pra caber
  const WA=(()=>{try{return require('electron').screen.getPrimaryDisplay().workAreaSize}catch(e){return{width:1920,height:1080}}})();
  const WW=Math.min(1100,WA.width-24),WH=Math.min(660,WA.height-24);
  win=new BrowserWindow({width:WW,height:WH,minWidth:Math.min(900,WW),minHeight:Math.min(560,WH),center:true,backgroundColor:'#090414',autoHideMenuBar:true,title:'Neon Route Launcher',icon:path.join(C.dir,'icon.png'),
    webPreferences:{preload:path.join(C.dir,'preload-ui.js'),contextIsolation:true,sandbox:false}});
  win.setMenu(null);win.loadFile(path.join(C.dir,'ui.html'));
  {const fit=()=>{if(!win)return;const [w,h]=win.getContentSize();const z=Math.max(.5,Math.min(1,w/900,h/560));win.webContents.setZoomFactor(z)};win.webContents.on('did-finish-load',fit);win.on('resize',fit)}
  win.on('closed',()=>{win=null;if(!game)quitSoon()});
  refresh().then(s=>win&&win.webContents.send('st',s));
};
