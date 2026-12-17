// Neon Route - IA local (roda dentro do jogo, offline). Só carrega modelos que o launcher baixou pra pasta "local ais".
// Uso: const ai=await RNAI.init({read:async p=>ArrayBuffer|null, url:async p=>blobURL}); await ai.embed([...]); await ai.chat(msgs)
// Modelos: Xenova/multilingual-e5-small (corretor/tradutor, 118 MB) e onnx-community/Qwen2.5-Coder-0.5B-Instruct (opcional, ~640 MB).
(function(){
const E5='Xenova/multilingual-e5-small',QW=window.RNAI_QW||'onnx-community/Qwen2.5-Coder-0.5B-Instruct';
let T=null,emb=null,gen=null,IO=null;
async function lib(){if(T)return T;T=await import(await IO.url('runtime/transformers.min.js'));const env=T.env;
 env.allowRemoteModels=false;env.allowLocalModels=true;env.localModelPath='rnai://models/';env.useBrowserCache=false;env.useFSCache=false;
 env.useCustomCache=true;env.customCache={match:async k=>{const p=String(k&&k.url||k).replace(/^.*?rnai:\/\/?/,'').replace(/^\/+/,'');const b=await IO.read(p);return b?new Response(b):undefined},put:async()=>{}};
 const o=env.backends.onnx.wasm;o.numThreads=1;o.proxy=false;o.wasmPaths={mjs:await IO.url('runtime/ort-wasm-simd-threaded.jsep.mjs'),wasm:await IO.url('runtime/ort-wasm-simd-threaded.jsep.wasm')};return T}
// Qwen escolhido pelo jogo: window.RNAI_QWC={id,dtype,device,ext} (3B na GPU via WebGPU, ou 0.5B na CPU)
let gk='';async function qw(){const c=window.RNAI_QWC||{id:QW,dtype:'int8',device:'wasm'};const k=JSON.stringify(c);if(gen&&gk===k)return gen;try{gen&&gen.dispose&&gen.dispose()}catch(e){}const t=await lib();gen=await t.pipeline('text-generation',c.id,{dtype:c.dtype,device:c.device,use_external_data_format:!!c.ext});gk=k;return gen}
const has=async id=>!!(await IO.read('models/'+id+'/config.json'));
window.RNAI={E5,QW,
 init:async io=>{IO=io;return window.RNAI},
 has,
 // vetores normalizados (E5 quer "query: " na frente)
 embed:async(texts)=>{const t=await lib();if(!emb)emb=await t.pipeline('feature-extraction',E5,{dtype:'q8',device:'wasm'});const o=await emb(texts.map(s=>'query: '+s),{pooling:'mean',normalize:true});return o.tolist()},
 chat:async(msgs,max)=>{const g=await qw();const o=await g(msgs,{max_new_tokens:max||48,do_sample:false});const x=o[0].generated_text;return Array.isArray(x)?x[x.length-1].content:String(x)},
 raw:async(prompt,max)=>{const g=await qw();const o=await g(prompt,{max_new_tokens:max||12,do_sample:false,return_full_text:false});return String(o[0].generated_text)},
 free:()=>{try{emb&&emb.dispose&&emb.dispose()}catch(e){}try{gen&&gen.dispose&&gen.dispose()}catch(e){}emb=gen=null}};
})();
