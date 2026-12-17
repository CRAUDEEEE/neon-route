// applies the renderer chosen in the launcher before the game boots
const a=(process.argv.find(x=>x.startsWith('--rn-r='))||'').slice(7)||'webgl2';
try{localStorage.setItem('rotaNeon.gl1',a==='webgl1'?'1':'0');localStorage.setItem('rotaNeon.gpu',a==='webgpu'?'1':'0');localStorage.setItem('rotaNeon.launcher','1')}catch(e){}
