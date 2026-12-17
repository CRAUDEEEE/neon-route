import base64,os
raw=open('index.html').read();b=open('build/free.js').read().replace('</script','<\\/script')
assert raw.count('/*FREE_BUNDLE*/')==1 and raw.count('/*CC0_MUSIC*/')==1 and raw.count('/*CC0_MUSIC_FULL*/')==1
b64=lambda n:base64.b64encode(open(n,'rb').read()).decode()
# versao normal (congelada): mp3 da Synthwave Type
s=raw.replace('/*CC0_MUSIC*/','const CC0_MP3="'+b64('cc0_synthwave_type.mp3')+'";')
open('dist/index.html','w').write(s.replace('/*FREE_BUNDLE_GL1*/','').replace('/*FREE_BUNDLE_GPU*/','').replace('/*FREE_BUNDLE*/',b).replace('/*CC0_MUSIC_FULL*/',''))
# versao Full: musicas em Opus (mesma qualidade, menos da metade do tamanho)
f=raw.replace('/*CC0_MUSIC*/','const CC0_MP3="'+b64('op_synthwave_type.ogg')+'";')
f=f.replace('/*FREE_BUNDLE_GL1*/',open('build/free_gl1.js').read().replace('</script','<\\/script')).replace('/*FREE_BUNDLE_GPU*/',open('build/free_gpu.js').read().replace('</script','<\\/script')).replace('/*FREE_BUNDLE*/',b)
f=f.replace('/*CC0_MUSIC_FULL*/','const XMP3=['+','.join('"'+b64(n)+'"' for n in ['op_midnight_drive.ogg','op_space_city.ogg','op_synth_wave.ogg','op_slampe.ogg'])+'];')
assert f.count('const FULL=false;')==1 and f.count('<title>Rota Neon</title>')==1
os.makedirs('dist-full',exist_ok=True)
open('dist-full/index.html','w').write(f.replace('const FULL=false;','const FULL=true;').replace('<title>Rota Neon</title>','<title>Rota Neon Full</title>'))
# versao Linux/PC velho: SO o motor WebGL 1.0 (basicao), sem os outros 2 motores dentro
g=open('dist-full/index.html').read()
k1=g.index('<script type="text/rn-gl" id="rnGl">');k2=g.index('</script>',k1);g=g[:k1]+'<script type="text/rn-gl" id="rnGl">'+g[k2:]
k1=g.index('<script type="text/rn-gpu" id="rnGpu">');k2=g.index('</script>',k1);g=g[:k1]+'<script type="text/rn-gpu" id="rnGpu">'+g[k2:]
a="(localStorage.getItem('rotaNeon.gl1')==='1'||"
assert g.count(a)==1;g=g.replace(a,"(true||")
os.makedirs('dist-gl1',exist_ok=True);open('dist-gl1/index.html','w').write(g.replace('<title>Rota Neon Full</title>','<title>Rota Neon (WebGL 1.0)</title>'))
# versao APK (Android, WebView nativo): controle DualSense via ponte nativa, sem pasta/mods
SHIM="""<script>window.__rnAPK=1;(()=>{const B=[];for(let i=0;i<18;i++)B.push({pressed:false,touched:false,value:0});
const P={id:'DualSense Wireless Controller (Android)',index:0,connected:false,mapping:'standard',timestamp:0,buttons:B,axes:[0,0,0,0],
vibrationActuator:{type:'dual-rumble',playEffect(t,o){try{RNNative.rumble(Math.round((o&&o.duration)||100))}catch(e){}return Promise.resolve('complete')},reset(){return Promise.resolve('complete')}}};
try{Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[P.connected?P:null,null,null,null]})}catch(e){}
window.__np=(b,a)=>{for(let i=0;i<18;i++){B[i].value=b[i];B[i].pressed=b[i]>.35;B[i].touched=B[i].pressed}for(let i=0;i<4;i++)P.axes[i]=a[i];P.timestamp=performance.now();
 if(!P.connected){P.connected=true;const e=new Event('gamepadconnected');e.gamepad=P;dispatchEvent(e)}}})();</script><style>#bBk{display:none!important}</style>"""
a=open('dist-full/index.html').read();i=a.index('<head>')+6
os.makedirs('dist-apk',exist_ok=True);open('dist-apk/index.html','w').write(a[:i]+SHIM+a[i:])
