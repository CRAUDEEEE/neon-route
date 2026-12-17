import * as esbuild from 'esbuild';
import path from 'path';
const W=path.resolve('src/three_gpu_shim.js');
await esbuild.build({entryPoints:['src/free.js'],bundle:true,minify:true,format:'iife',globalName:'FreeLibGPU',outfile:'build/free_gpu.js',logLevel:'warning',define:{__GPU__:'true'},
 plugins:[{name:'tgpu',setup(b){b.onResolve({filter:/^three$/},()=>({path:W}));b.onResolve({filter:/gpufx_stub\.js$/},()=>({path:path.resolve('src/gpufx.js')}))}}]});
