import * as esbuild from 'esbuild';
import path from 'path';
// 3a versao: three r162 (ultima com WebGL 1.0), modo basicao: so 3D, sem pos/sombra/cone/ceu 3D
const T=path.resolve('gl1/node_modules/three'),S=path.resolve('src/three_gl1_shim.js');
await esbuild.build({entryPoints:['src/free.js'],bundle:true,minify:true,format:'iife',globalName:'FreeLib',outfile:'build/free_gl1.js',logLevel:'warning',define:{__GPU__:'false',__GL1__:'true'},
 plugins:[{name:'t162',setup(b){b.onResolve({filter:/^three$/},()=>({path:S}));b.onResolve({filter:/^THREE162$/},()=>({path:T+'/build/three.module.js'}));b.onResolve({filter:/^three\/examples\//},a=>({path:T+'/'+a.path.slice(6)}))}}]});
