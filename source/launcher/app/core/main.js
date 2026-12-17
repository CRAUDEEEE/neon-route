// Neon Route Launcher core (auto-updated from GitHub Pages)
const {app,BrowserWindow,ipcMain,shell,net}=require('electron');const fs=require('fs'),path=require('path'),crypto=require('crypto');
module.exports=function(C){
  const {UD,PAGES,get,cmp}=C;const VD=path.join(UD,'versions');fs.mkdirSync(VD,{recursive:true});
  const SF=path.join(UD,'settings.json');let S=Object.assign({renderer:'webgl2',backend:'auto',keepOpen:false},C.settings);
  const save=()=>{try{fs.writeFileSync(SF,JSON.stringify(S))}catch(e){}};
  let win=null,game=null,latest=null,online=C.status!=='offline';
  const installed=()=>fs.readdirSync(VD).filter(d=>fs.existsSync(path.join(VD,d,'game.html'))).map(d=>{let m={};try{m=JSON.parse(fs.readFileSync(path.join(VD,d,'meta.json'),'utf8'))}catch(e){}return{v:d,game:m.game||'',os:m.os||'',size:m.size||0}}).sort((a,b)=>b.v.localeCompare(a.v));
  async function refresh(){try{latest=JSON.parse((await get(PAGES+'versao.json',5000)).toString());online=true}catch(e){online=false}return state()}
  function state(){const i=info();return{latest,installed:installed(),settings:S,online,launcher:C.v,runtime:process.versions.electron,platform:process.platform,status:C.status,
    runtimeOld:!!(i&&i.runtime&&cmp(process.versions.electron,i.runtime)<0),runtimeUrl:i&&(process.platform==='win32'?i.win:i.linux),news:i&&i.news||null,gpu:app.getGPUFeatureStatus()}}
  const info=()=>C.info;
  async function download(){if(!latest)await refresh();if(!latest)throw new Error('No internet');
    const L=latest,dir=path.join(VD,String(L.v));if(fs.existsSync(path.join(dir,'game.html')))return state();
    const r=await net.fetch(PAGES+L.file+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);
    const tot=+r.headers.get('content-length')||L.size||0;const rd=r.body.getReader();const parts=[];let got=0,last=0;
    for(;;){const {done,value}=await rd.read();if(done)break;parts.push(Buffer.from(value));got+=value.length;const now=Date.now();if(now-last>80&&win){last=now;win.webContents.send('prog',{got,tot})}}
    const b=Buffer.concat(parts);if(L.sha256&&crypto.createHash('sha256').update(b).digest('hex')!==L.sha256)throw new Error('Download corrupted, try again');
    fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'game.html'),b);fs.writeFileSync(path.join(dir,'meta.json'),JSON.stringify({game:L.game,os:L.os,size:b.length}));
    // keep the 5 newest versions
    installed().slice(5).forEach(o=>fs.rmSync(path.join(VD,o.v),{recursive:true,force:true}));
    return state()}
  function play(v){const f=path.join(VD,String(v),'game.html');if(!fs.existsSync(f))throw new Error('Version not downloaded');
    if(game&&!game.isDestroyed()){game.focus();return}
    game=new BrowserWindow({width:1280,height:720,show:false,backgroundColor:'#000',autoHideMenuBar:true,title:'Neon Route',icon:path.join(C.dir,'icon.png'),
      webPreferences:{preload:path.join(C.dir,'preload-game.js'),additionalArguments:['--rn-r='+S.renderer],sandbox:false,contextIsolation:true,backgroundThrottling:false}});
    game.setMenu(null);game.maximize();game.once('ready-to-show',()=>game.show());
    game.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return{action:'deny'}});
    game.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){game.setFullScreen(!game.isFullScreen());e.preventDefault()}});
    game.loadFile(f,{hash:S.renderer==='webgl1'?'gl1':''});
    game.on('closed',()=>{game=null;if(win&&!win.isDestroyed()){win.show();win.webContents.send('st',state())}else app.quit()});
    if(!S.keepOpen&&win)win.hide()}
  ipcMain.handle('state',()=>state());ipcMain.handle('refresh',()=>refresh());
  ipcMain.handle('download',async()=>{try{return{ok:1,s:await download()}}catch(e){return{err:e.message}}});
  ipcMain.handle('play',(e,v)=>{try{play(v);return{ok:1}}catch(e){return{err:e.message}}});
  ipcMain.handle('set',(e,k,v)=>{const rs=k==='backend'&&S.backend!==v;S[k]=v;save();return{restart:rs}});
  ipcMain.handle('restart',()=>{app.relaunch();app.exit(0)});
  ipcMain.handle('open',(e,w)=>{if(w==='folder')shell.openPath(VD);else if(w==='browser')shell.openExternal(PAGES);else if(w==='runtime'){const i=info();shell.openExternal(i&&(process.platform==='win32'?i.win:i.linux)||'https://github.com/CRAUDEEEE/neon-route/releases/latest')}else if(w==='releases')shell.openExternal('https://github.com/CRAUDEEEE/neon-route/releases/latest')});
  ipcMain.handle('remove',(e,v)=>{fs.rmSync(path.join(VD,String(v)),{recursive:true,force:true});return state()});
  win=new BrowserWindow({width:1100,height:660,minWidth:900,minHeight:560,backgroundColor:'#090414',autoHideMenuBar:true,title:'Neon Route Launcher',icon:path.join(C.dir,'icon.png'),
    webPreferences:{preload:path.join(C.dir,'preload-ui.js'),contextIsolation:true,sandbox:false}});
  win.setMenu(null);win.loadFile(path.join(C.dir,'ui.html'));
  win.on('closed',()=>{win=null;if(!game)app.quit()});
  refresh().then(s=>win&&win.webContents.send('st',s));
};
