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
const has=async id=>!!(await IO.read('models/'+id+'/config.json'));
window.RNAI={E5,QW,
 init:async io=>{IO=io;return window.RNAI},
 has,
 // vetores normalizados (E5 quer "query: " na frente)
 embed:async(texts)=>{const t=await lib();if(!emb)emb=await t.pipeline('feature-extraction',E5,{dtype:'q8',device:'wasm'});const o=await emb(texts.map(s=>'query: '+s),{pooling:'mean',normalize:true});return o.tolist()},
 chat:async(msgs,max)=>{const t=await lib();if(!gen)gen=await t.pipeline('text-generation',(window.RNAI_QW||'onnx-community/Qwen2.5-Coder-0.5B-Instruct'),{dtype:'int8',device:'wasm'});const o=await gen(msgs,{max_new_tokens:max||48,do_sample:false});const g=o[0].generated_text;return Array.isArray(g)?g[g.length-1].content:String(g)},
 raw:async(prompt,max)=>{const t=await lib();if(!gen)gen=await t.pipeline('text-generation',(window.RNAI_QW||'onnx-community/Qwen2.5-Coder-0.5B-Instruct'),{dtype:'int8',device:'wasm'});const o=await gen(prompt,{max_new_tokens:max||12,do_sample:false,return_full_text:false});return String(o[0].generated_text)},
 free:()=>{try{emb&&emb.dispose&&emb.dispose()}catch(e){}try{gen&&gen.dispose&&gen.dispose()}catch(e){}emb=gen=null}};
})();
