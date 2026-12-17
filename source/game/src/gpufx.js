// so no build WebGPU: efeitos (bloom, AO, MSAA, GI, sombras CSM, cones) em TSL
import {RenderPipeline,PostProcessing,MeshBasicNodeMaterial,PMREMGenerator,AdditiveBlending,DoubleSide} from 'three/webgpu';
import {pass,mrt,output,normalView,vec3,vec4,float,pow,abs,dot,clamp,normalize,cameraPosition,positionWorld,normalWorld,attribute} from 'three/tsl';
import {bloom} from 'three/examples/jsm/tsl/display/BloomNode.js';
import {ao} from 'three/examples/jsm/tsl/display/GTAONode.js';
import {CSMShadowNode} from 'three/examples/jsm/csm/CSMShadowNode.js';
const RP=RenderPipeline||PostProcessing;
export const GFX={
 coneMat(){const m=new MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide});
  const vH=attribute('position','vec3').y.negate().div(6.8),f=pow(abs(dot(normalize(normalWorld),normalize(cameraPosition.sub(positionWorld)))),1.6);
  const a=pow(float(1).sub(clamp(vH,0,1)),1.4).mul(f).mul(.2);m.colorNode=vec3(1,.6,.3).mul(a);m.opacityNode=float(1);m.fog=false;return m},
 env(renderer,sc){const pm=new PMREMGenerator(renderer);return pm.fromScene(sc,.04)},
 csm(light,o){const n=new CSMShadowNode(light,o);n.fade=true;light.shadow.shadowNode=n;return n},
 pipe(renderer,scene,camera){
  const P=new RP(renderer);let cfg='',bl=null,aoN=null;
  const api={bloom:null,ao:null,
   set(o){const k=[o.bloom?1:0,o.ao?1:0,o.aa?1:0].join();if(k===cfg)return;cfg=k;
    const sp=pass(scene,camera,{samples:o.aa?4:0});let col;
    if(o.ao){sp.setMRT(mrt({output,normal:normalView}));const c=sp.getTextureNode('output');aoN=ao(sp.getTextureNode('depth'),sp.getTextureNode('normal'),camera);aoN.resolutionScale=.5;aoN.radius.value=2.5;aoN.scale.value=1.2;col=vec4(c.rgb.mul(aoN.getTextureNode().r),c.a)}
    else{aoN=null;col=sp.getTextureNode('output')}
    if(o.bloom){bl=bloom(col,.85,.5,.86);col=col.add(bl)}else bl=null;
    api.bloom=bl;api.ao=aoN;P.outputNode=col;P.needsUpdate=true},
   render(){P.render()}};
  return api}
};
