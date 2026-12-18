// Rota Neon - Modo Livre (mundo aberto em 3D, foco em PC)
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {CSM} from 'three/examples/jsm/csm/CSM.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {GFX} from './gpufx_stub.js';
import {makePhone} from './phone.js';
import {makeStation} from './station.js';
import {makePets} from './pet.js';
import {makeStory} from './story.js';
export {makeRace3D} from './race3d.js';

export function createFree(H){
const $=id=>document.getElementById(id);
const PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a);
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rng=mulberry(20261213),R=(a,b)=>a+rng()*(b-a);
const wrapA=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};

/* ---------- mapa ---------- */
// 31 x 37 quarteiroes de 80 m: ~2,5 km de leste a oeste e ~3 km de norte a sul (os 500 m a mais ficam no norte, bairro Jardins)
const NX=31,NZ=37,CELL=80,ROAD=16,HALF=ROAD/2,SIZE=NX*CELL,SIZEZ=NZ*CELL,LANEOFF=3.6,ZC=20*CELL,IX0=SIZE+420,IX1=SIZE+760,IZ0=ZC-260,IZ1=ZC+260,EDGE=80,BARR=34;
const XMIN=(H.full?-EDGE-720:-EDGE-3),ZMIN=(H.full?-EDGE-520:-EDGE-3),ZMAX=(H.full?SIZEZ+EDGE+420:SIZEZ+EDGE+3);let XMAX=IX1+3;
const district=(i,j)=>{if(i<0||j<0||j>=NZ)return'outer';if(j>=NZ-4)return'port';if(j<6)return'hills';if(i<6)return'suburb';
 if(Math.hypot(i-NX*.56,j-NZ*.54)<5.4||Math.hypot(i-NX*.3,j-NZ*.74)<2.6)return'downtown';return'mid'};
let SIMR=150,CM=5,FPSCAP=0,lastDraw=0,TD=.5,PD=1;// CM: margem do culling em metros; FPSCAP: limite de fps (0 = sem limite)

// GPU: build WebGPU (experimental, via build_gpu.mjs). Sem bloom, AO, nuvens 3D e sombras CSM.
const GPU=typeof __GPU__!=='undefined'&&__GPU__;const GL1=typeof __GL1__!=='undefined'&&__GL1__;// WebGL 1.0 basicao (so 3D)
let gpuReady=!GPU,gpuInit=null,gpuSun=null;
let renderer,scene,camera,composer,bloom,gtao,vig,rain,ground,csm=null,hemi,envRT,built=false,running=false,paused=false,menuOpen=false,raf=0,last=0;
let gfx={bloom:1,shadows:1,aa:1,gi:1,ao:0,res:2,cones:1,rain:0,stats:0,sim:150,cm:5,fps:0};
const mats=[];
const M=o=>{const m=new THREE.MeshStandardMaterial(o);mats.push(m);if(csm)csm.setupMaterial(m);return m};
const B=o=>{const m=new THREE.MeshBasicMaterial(o);mats.push(m);return m};
const hdr=(hex,k)=>new THREE.Color(hex).multiplyScalar(k);
let nextId=1;const frustum=new THREE.Frustum(),_pm=new THREE.Matrix4(),_sph=new THREE.Sphere(),_m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_one=new THREE.Vector3(1,1,1),_col=new THREE.Color();
function inView(x,z,r=2){_sph.center.set(x,1,z);_sph.radius=r;return frustum.intersectsSphere(_sph)}
const ST={pf:0,pl:0,pi:0,cf:0,cl:0,ci:0,fps:0,ids:[]};

/* ---------- grade de colisao estatica ---------- */
const GS=20,grid=new Map();
const gk=(i,j)=>i*100003+j;
let BOXREC=null;
function addBox(x0,z0,x1,z1,h=0,barr=0){const b={x0,z0,x1,z1,h,barr};if(BOXREC)BOXREC.push(b);for(let i=Math.floor(x0/GS);i<=Math.floor(x1/GS);i++)for(let j=Math.floor(z0/GS);j<=Math.floor(z1/GS);j++){const k=gk(i,j);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(b)}return b}
function collide(p,r){
 let hit=null;
 const i0=Math.floor((p.x-r)/GS),i1=Math.floor((p.x+r)/GS),j0=Math.floor((p.z-r)/GS),j1=Math.floor((p.z+r)/GS);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const a=grid.get(gk(i,j));if(!a)continue;
  for(const b of a){const cx=clamp(p.x,b.x0,b.x1),cz=clamp(p.z,b.z0,b.z1);let dx=p.x-cx,dz=p.z-cz;const d2=dx*dx+dz*dz;
   if(d2>=r*r)continue;let nx,nz,pen;
   if(d2<1e-8){const l=p.x-b.x0,rr=b.x1-p.x,t=p.z-b.z0,bt=b.z1-p.z,m=Math.min(l,rr,t,bt);
    if(m===l){nx=-1;nz=0}else if(m===rr){nx=1;nz=0}else if(m===t){nx=0;nz=-1}else{nx=0;nz=1}pen=m+r}
   else{const d=Math.sqrt(d2);nx=dx/d;nz=dz/d;pen=r-d}
   p.x+=nx*pen;p.z+=nz*pen;hit={nx,nz,barr:b.barr}}}
 if(p.x<XMIN+r){p.x=XMIN+r;hit={nx:1,nz:0}}if(p.x>XMAX-r){p.x=XMAX-r;hit={nx:-1,nz:0}}
 if(p.z<ZMIN+r){p.z=ZMIN+r;hit={nx:0,nz:1}}if(p.z>ZMAX-r){p.z=ZMAX-r;hit={nx:0,nz:-1}}
 return hit;
}

function solidAt(x,y,z){const a=grid.get(gk(Math.floor(x/GS),Math.floor(z/GS)));if(!a)return false;for(const b of a)if(b.h>y&&x>b.x0-.3&&x<b.x1+.3&&z>b.z0-.3&&z<b.z1+.3)return true;return false}
/* ---------- texturas ---------- */
function canvasTex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}t.anisotropy=4;return t}
function winTextures(){
 const n=16,cs=32,cells=[];for(let i=0;i<n*n;i++){const r=Math.random();cells.push(r<.42?['#ffcf7a','#ff5fd2','#5ff3ff','#fff1d0','#ff9a5c'][Math.random()*5|0]:null)}
 const map=canvasTex(n*cs,n*cs,(c,w,h)=>{c.fillStyle='#8c8296';c.fillRect(0,0,w,h);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(i===0&&j===0)continue;c.fillStyle=cells[i*n+j]?'#d8d0e8':'#1b1a2a';if(FULL)c.fillRect(i*cs+11,j*cs+3,cs-22,cs-6);else c.fillRect(i*cs+7,j*cs+6,cs-14,cs-12)}},1);
 const em=canvasTex(n*cs,n*cs,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const col=cells[i*n+j];if(!col||(i===0&&j===0))continue;c.fillStyle=col;c.globalAlpha=.55+Math.random()*.45;if(FULL)c.fillRect(i*cs+11,j*cs+3,cs-22,cs-6);else c.fillRect(i*cs+7,j*cs+6,cs-14,cs-12)}},1);
 return{map,em};
}
const radialTex=()=>canvasTex(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const SIGNW=['MOTEL','SURF','24H','DISCO','TACOS','HOTEL','PALMS','BAR','CAFÉ','DANCE','PIZZA','ARCADE','CLUB','NEON'],NC=[0xff3ec8,0x3cf0ff,0xffe14a,0x7dff5c,0xff8a3c,0xb56cff];
function signTex(w,col){return canvasTex(512,192,(c)=>{const cs='#'+col.toString(16).padStart(6,'0');c.fillStyle='#0c021c';c.fillRect(0,0,512,192);c.shadowColor=cs;c.shadowBlur=24;c.strokeStyle=cs;c.lineWidth=8;c.strokeRect(14,14,484,164);
 c.font='italic 900 104px "Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=cs;c.fillText(w,256,100);c.fillText(w,256,100);c.shadowBlur=0;c.fillStyle='rgba(255,255,255,.6)';c.fillText(w,256,100)})}

/* ---------- construcao do mundo ---------- */
const traffic=[],peds=[],police=[],parked=[],coins=[];
const FULL=!!H.full;// versao Full: casa, lojas, pracas, estacionados, assaltos. A normal: celular + ajuste de carros
const STN=['Conveniência Lua 24h','Mercadinho Neon','Empório da Orla','Conveniência Coqueiro','Neon Market 24h','Quitanda Elétrica','Mini Mercado Pôr do Sol','Conveniência Maré Alta','Parada 24h','Mercado Palmeira','Conveniência Onda','Lojinha do Farol','Conveniência Brisa','Mercadinho Estrela','Conveniência Vila','Rota Market','Mercadinho do Píer','Conveniência Avenida'];
const gps={wp:null,route:null,t:0};let player=null,foot=null,inCar=true,lampsPos=[],cashMesh=null,phone=null,pizza=0,pizzaBuff=0,reportT=0,job=null;const drops=[],pizzaT=[],snapQ=[],PRIGS=[];
function noise3(){const N=48,C=6,cs=N/C;let d=new Uint8Array(N*N*N);let sd=1337;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 // nuvens 3D: sempre o mesmo resultado (semente fixa), entao guarda pronto e nas proximas aberturas nao recalcula (abre mais rapido)
 const tex=()=>{const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RedFormat;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t};
 try{const c=localStorage.getItem('rotaNeon.n3v1');if(c){const b=atob(c);if(b.length===d.length){for(let i=0;i<b.length;i++)d[i]=b.charCodeAt(i);return tex()}}}catch(e){}
 const pt=new Float32Array(C*C*C*3);for(let i=0;i<pt.length;i++)pt[i]=R();
 const L=[4,8,16],lat=L.map(n=>{const a=new Float32Array(n*n*n);for(let i=0;i<a.length;i++)a[i]=R();return a});
 const vn=(x,y,z,n,a)=>{const k=n/N;x*=k;y*=k;z*=k;const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),fx=x-xi,fy=y-yi,fz=z-zi,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),sz=fz*fz*(3-2*fz);const g=(i,j,l)=>a[((i%n+n)%n)+((j%n+n)%n)*n+((l%n+n)%n)*n*n];
  const l1=(j,l)=>g(xi,j,l)+(g(xi+1,j,l)-g(xi,j,l))*sx;const l2=l=>l1(yi,l)+(l1(yi+1,l)-l1(yi,l))*sy;return l2(zi)+(l2(zi+1)-l2(zi))*sz};
 let mn=9,mx=-9;const f=new Float32Array(N*N*N);
 for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const cx=Math.floor(x/cs),cy=Math.floor(y/cs),cz=Math.floor(z/cs);let md=9;
  for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=cx+i,Y=cy+j,Z=cz+k,w=((X%C+C)%C)+((Y%C+C)%C)*C+((Z%C+C)%C)*C*C;const dx=(X+pt[w*3])*cs-x,dy=(Y+pt[w*3+1])*cs-y,dz=(Z+pt[w*3+2])*cs-z;const dd=dx*dx+dy*dy+dz*dz;if(dd<md)md=dd}
  const wo=1-Math.min(1,Math.sqrt(md)/cs);const v=wo*.55+vn(x,y,z,4,lat[0])*.25+vn(x,y,z,8,lat[1])*.13+vn(x,y,z,16,lat[2])*.07;const o=x+y*N+z*N*N;f[o]=v;if(v<mn)mn=v;if(v>mx)mx=v}
 for(let i=0;i<f.length;i++)d[i]=Math.round((f[i]-mn)/(mx-mn)*255);
 try{let b='';for(let i=0;i<d.length;i+=8192)b+=String.fromCharCode.apply(null,d.subarray(i,i+8192));localStorage.setItem('rotaNeon.n3v1',btoa(b))}catch(e){}
 return tex()}
let bankS={debt:0,h:[]};const G={};let paint={},glassM,headM,tailM,wheelM,sirR,sirB,glowM,pedMats={},skinM,coinMesh,sunMesh,skyGroup,headSpot,map2d;

function gl1Renderer(){const c=document.createElement('canvas'),o={antialias:false,alpha:false,powerPreference:'high-performance'},x=c.getContext('webgl',o)||c.getContext('experimental-webgl',o);return x?new THREE.WebGLRenderer({canvas:c,context:x}):new THREE.WebGLRenderer(o)}
function build(){
 renderer=GPU?new THREE.WebGPURenderer({antialias:false,powerPreference:'high-performance',forceWebGL:localStorage.getItem('rotaNeon.gpuGL')==='1'}):GL1?gl1Renderer():new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});if(GPU)gpuInit=renderer.init().then(()=>{gpuReady=true;const d=renderer.backend&&renderer.backend.device;if(d&&d.lost)d.lost.then(i=>{if(i&&i.reason!=='destroyed'&&window.__gpuFail)window.__gpuFail()})}).catch(e=>{console.error(e);if(window.__gpuFail)window.__gpuFail()});
 renderer.domElement.addEventListener('webglcontextlost',()=>{msg(H.L()===undefined?'':(document.documentElement.lang==='pt-BR'?'A placa de vídeo reiniciou (driver). Recuperando…':'The graphics driver reset. Recovering…'),'#ffd23f')});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{try{buildComposer();applyGfx({})}catch(e){}});
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 renderer.shadowMap.type=THREE.PCFShadowMap;
 const cv=renderer.domElement;cv.id='c3';$('free').prepend(cv);
 scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x2a0c3c,.0042);
 camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.3,1400);

 // luz
 hemi=new THREE.HemisphereLight(0x7a4ac0,0x3a1830,1.1);scene.add(hemi);
 const SUND=new THREE.Vector3(-1,.16,-.42).normalize();
 if(GPU||GL1){gpuSun=new THREE.DirectionalLight(0xffffff,1.6);gpuSun.position.set(SUND.x*100,42,SUND.z*100);{const sh=gpuSun.shadow;sh.mapSize.set(1024,1024);sh.bias=-.0002;sh.camera.near=1;sh.camera.far=600;if(GFX)GFX.csm(gpuSun,{cascades:3,maxFar:260,mode:'practical',lightMargin:220})}scene.add(gpuSun,gpuSun.target);csm={lights:[gpuSun],setupMaterial(){},update(){},updateFrustums(){}}}else csm=new CSM({maxFar:260,cascades:3,mode:'practical',parent:scene,shadowMapSize:1024,lightDirection:new THREE.Vector3(-SUND.x,-.42,-SUND.z).normalize(),camera,lightIntensity:1.6,lightMargin:220,shadowBias:-.0002});
 csm.lights.forEach(l=>{l.color.set(0xff9a78);l.shadow.normalBias=.05});

 // ceu
 skyGroup=new THREE.Group();scene.add(skyGroup);
 const n3=FULL?noise3():null;
 const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{sd:{value:SUND},t:{value:0},q:{value:0},cov:{value:.35},wv:{value:0},fl:{value:0},co:{value:new THREE.Vector2()},n3:{value:n3}},
  vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 sd;uniform float t,q,cov,wv,fl;uniform vec2 co;uniform highp sampler3D n3;varying vec3 vP;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*ns(p);p*=2.03;a*=.5;}return v;}
float den(vec3 p){vec3 w=vec3(t*.018,0.,t*.006);float a=texture(n3,p*vec3(.22,.5,.22)+w).r;float b=texture(n3,p*vec3(.9,1.4,.9)+w*2.3).r;float hy=(p.y-1.)/.7;float sh=smoothstep(0.,.18,hy)*smoothstep(1.,.45,hy);float d=a*.78+b*.32-mix(.66,.36,cov)-(1.-sh)*.5;return max(d,0.)*3.2;}
void main(){vec3 v=normalize(vP);float h=v.y;vec3 top=vec3(.004,.0,.02),mid=vec3(.06,.008,.1),hor=vec3(.9,.16,.26);vec3 c=h>0.?mix(mix(hor,mid,smoothstep(0.,.22,h)),top,smoothstep(.22,.8,h)):vec3(.03,.008,.05);
float sg=pow(max(dot(v,sd),0.),6.);c+=vec3(1.,.42,.15)*sg*.7*(1.-clamp(h*2.,0.,1.));
if(q<.5){if(h>0.){vec2 uv=v.xz/(h+.12)*.9+vec2(t*.006,0.);float cl=smoothstep(.5,.86,fb(uv));vec3 cc=mix(vec3(.95,.32,.42),vec3(.1,.04,.16),smoothstep(0.,.45,h))+vec3(1.,.45,.2)*pow(max(dot(v,sd),0.),4.)*.6;c=mix(c,cc,cl*.8*smoothstep(0.,.06,h));}}
else{c=mix(c,c*vec3(.55,.5,.62)+vec3(.05,.045,.06),wv*.7);
 if(h>.03){vec2 su=vec2(atan(v.z,v.x),asin(h))*110.;vec2 ci=floor(su);vec2 r=vec2(hs(ci),hs(ci+7.3));float st=step(.975,hs(ci+3.1))*smoothstep(.2,0.,length(fract(su)-.2-r*.6))*1.6*(.6+.4*sin(t*2.+r.x*40.));c+=vec3(st)*.9*smoothstep(.03,.25,h)*(1.-wv);}
 if(h>.012){float t0=1./h,t1=min(1.7/h,t0+7.);const int N=16;float dt=(t1-t0)/float(N);float j=hs(gl_FragCoord.xy+fract(t*7.));float T=1.;vec3 acc=vec3(0.);float ph=pow(max(dot(v,sd),0.),3.);
  vec3 lit=mix(vec3(.85,.3,.48),vec3(1.15,.6,.32),ph)*(1.-.62*wv),shd=mix(vec3(.05,.02,.1),vec3(.16,.05,.16),1.-wv*.6),flc=vec3(.75,.8,1.2)*fl;
  for(int i=0;i<N;i++){float tt=t0+(float(i)+j)*dt;vec3 p=v*tt;p.xz+=co;float d=den(p);if(d>.002){float l=den(p+sd*.22+vec3(0.,.1,0.));float li=exp(-l*2.6);float hy=clamp((p.y-1.)/.7,0.,1.);
   vec3 cc=mix(shd,lit,li*(.35+.65*hy))+flc;float al=1.-exp(-d*dt*2.2);acc+=T*al*cc;T*=1.-al;if(T<.03)break;}}
  float fd=smoothstep(.012,.09,h);c=mix(c,c*T+acc,fd);}}
gl_FragColor=vec4(c,1.);}`});G.skyM=skyM;if(GPU||GL1)skyM.visible=false;
 G.skyMesh=new THREE.Mesh(new THREE.SphereGeometry(1000,32,16),skyM);G.skyMesh.renderOrder=1;skyGroup.add(G.skyMesh);
 const sp=[];for(let i=0;i<900;i++){const v=new THREE.Vector3(rnd(-1,1),rnd(.08,1),rnd(-1,1)).normalize().multiplyScalar(950);sp.push(v.x,v.y,v.z)}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
 G.stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.85}));skyGroup.add(G.stars);
 const sunT=canvasTex(512,512,(c)=>{const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#fff35c');g.addColorStop(.55,'#ff8a3c');g.addColorStop(1,'#ff2e88');c.fillStyle=g;c.beginPath();c.arc(256,256,256,0,7);c.fill();c.globalCompositeOperation='destination-out';for(let i=0;i<9;i++)c.fillRect(0,250+i*30,512,3+i*2.6)});
 sunMesh=new THREE.Mesh(new THREE.PlaneGeometry(230,230),new THREE.MeshBasicMaterial({map:sunT,transparent:true,fog:false,depthWrite:false,color:hdr(0xffffff,2.2)}));
 sunMesh.position.copy(SUND).multiplyScalar(900);sunMesh.position.y=70;sunMesh.lookAt(0,0,0);skyGroup.add(sunMesh);

 // chao / agua / areia
 ground=new THREE.Mesh(new THREE.PlaneGeometry(SIZE+2400,SIZEZ+2400).rotateX(-PI/2),M({color:0x1c1826,roughness:.55,metalness:.25}));
 ground.position.set(SIZE/2,0,SIZEZ/2);ground.receiveShadow=true;scene.add(ground);
 const sand=new THREE.Mesh(new THREE.PlaneGeometry(85,SIZEZ+2*EDGE+40).rotateX(-PI/2),M({color:0x4a3640,roughness:1}));
 sand.position.set(SIZE+HALF+3+42.5,.04,SIZEZ/2);sand.receiveShadow=true;scene.add(sand);
 const nrm=(()=>{const S=256,h=new Float32Array(S*S);for(let k=0;k<60;k++){const fx=(1+(Math.random()*6|0))*2*PI/S,fy=(1+(Math.random()*6|0))*2*PI/S,ph=Math.random()*7,a=1/(1+k*.15);for(let y=0;y<S;y++)for(let x=0;x<S;x++)h[y*S+x]+=Math.sin(x*fx*(k%3+1)+y*fy*((k+1)%3)+ph)*a}
  const c=document.createElement('canvas');c.width=c.height=S;const cx=c.getContext('2d'),img=cx.createImageData(S,S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=h[y*S+(x+1)%S]-h[y*S+(x+S-1)%S],dy=h[((y+1)%S)*S+x]-h[((y+S-1)%S)*S+x];let nx=-dx*.25,ny=-dy*.25,nz=1;const l=Math.hypot(nx,ny,nz);const i=(y*S+x)*4;img.data[i]=(nx/l*.5+.5)*255;img.data[i+1]=(ny/l*.5+.5)*255;img.data[i+2]=(nz/l*.5+.5)*255;img.data[i+3]=255}
  cx.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(60,110);return t})();
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(3000,SIZEZ+2400).rotateX(-PI/2),M({color:0x0b1a4a,roughness:.1,metalness:.75,normalMap:nrm,normalScale:new THREE.Vector2(.5,.5)}));G.sea=sea;
 sea.position.set(SIZE+96+1500,.06,SIZEZ/2);scene.add(sea);

 const {map:winMap,em:winEm}=winTextures();
 const bMat=M({map:winMap,emissiveMap:winEm,emissive:0xffffff,emissiveIntensity:FULL?.78:1.7,vertexColors:true,roughness:.75,metalness:.1});
 const bGeos=[],glassGeos=[],roofGeos=[],redGeos=[],sideGeos=[],grassGeos=[],stripGeos=NC.map(()=>[]),dashGeos=[],contGeos=[],signs=[];
 const palms=[],lamps=[],poolGeos=[],wallGeos=[],barrRed=[],barrBlue=[];G.guards=[];
 const TINT=[[.55,.45,.75],[.4,.5,.7],[.7,.5,.6],[.45,.42,.55],[.6,.6,.7],[.35,.55,.6],[.75,.6,.5]];
 function boxGeo(cx,cz,w,d,h,y0,tint,uvs){
  const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv,ox=(Math.random()*16|0)/16,oy=(Math.random()*16|0)/16;
  for(let f=0;f<6;f++)for(let v=0;v<4;v++){const k=f*4+v;
   if(!uvs||f===2||f===3){uv.setXY(k,.01,.99);continue}
   const span=f<2?d:w;uv.setXY(k,ox+uv.getX(k)*span/36,oy+uv.getY(k)*h/36)}
  if(FULL){const ix=g.index.array,nx=[];for(let i=0;i<ix.length;i++)if(i<18||i>=24)nx.push(ix[i]);g.setIndex(nx)}
  g.translate(cx,y0+h/2,cz);
  const c=new Float32Array(g.attributes.position.count*3);for(let i=0;i<c.length;i+=3){c[i]=tint[0];c[i+1]=tint[1];c[i+2]=tint[2]}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));return g}
 function cbox(w,h,d,x,y,z,c,yaw,geo){const g=geo||new THREE.BoxGeometry(w,h,d);if(yaw)g.rotateY(yaw);g.translate(x,y,z);
  const a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2]}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
 // viatura/van parada (geometria fundida, barata) para os bloqueios
 const WHITE=[.92,.92,.96],DARK=[.06,.06,.1],BLUE=[.08,.18,.6],TIRE=[.04,.04,.05];
 function copVeh(x,z,yaw,van){const parts=[],P=(g)=>{g.rotateY(yaw);g.translate(x,0,z);return g};
  const L=van?5.2:4.5,top=van?2.25:1.78;
  if(van){parts.push(cbox(2.1,1.9,L,0,1.2,0,WHITE),cbox(2.12,.32,L+.02,0,.95,0,BLUE),cbox(1.9,.75,.08,0,1.75,L/2,DARK),cbox(2.14,.6,2.4,0,1.75,-.6,DARK))}
  else{parts.push(cbox(2.0,.74,L,0,.76,0,WHITE),cbox(2.02,.24,2.4,0,.78,-.1,BLUE),cbox(1.74,.6,2.3,0,1.42,-.25,DARK),cbox(2.1,.22,.2,0,.5,L/2,DARK),cbox(2.1,.22,.2,0,.5,-L/2,DARK))}
  for(const[wx,wz]of[[-1,1],[1,1],[-1,-1],[1,-1]])parts.push(cbox(0,0,0,wx*1.0,.4,wz*(L/2-.95),TIRE,0,new THREE.CylinderGeometry(.4,.4,.3,10).rotateZ(PI/2)));
  parts.push(cbox(1.3,.12,.32,0,top-.06,van?.6:-.25,DARK));
  parts.forEach(g=>wallGeos.push(P(g)));
  barrRed.push(P(new THREE.BoxGeometry(.55,.15,.28).translate(-.34,top+.06,van?.6:-.25)));barrBlue.push(P(new THREE.BoxGeometry(.55,.15,.28).translate(.34,top+.06,van?.6:-.25)))}
 // bloqueio policial: fila de viaturas e vans atravessadas + cavaletes. alongX: a fila corre no eixo x
 function barricade(cx,cz,len,alongX,inward){const base=alongX?PI/2:0,n=Math.max(2,Math.round(len/5.4)),step=len/n;
  for(let k=0;k<n;k++){const o=-len/2+step*(k+.5),x=alongX?cx+o:cx,z=alongX?cz:cz+o,van=rng()<.33;copVeh(x+(alongX?0:R(-.4,.4)),z+(alongX?R(-.4,.4):0),base+R(-.28,.28)+(rng()<.5?PI:0),van)}
  // cavaletes listrados na frente
  for(let k=0;k<n;k++){const o=-len/2+step*(k+.5),off=inward*2.6,x=alongX?cx+o:cx+off,z=alongX?cz+off:cz+o;
   wallGeos.push(cbox(alongX?2.2:.12,.26,alongX?.12:2.2,x,.95,z,k%2?[1,.42,.05]:[.95,.95,.95]),cbox(.1,.95,.1,x+(alongX?-.9:0),.47,z+(alongX?0:-.9),DARK),cbox(.1,.95,.1,x+(alongX?.9:0),.47,z+(alongX?0:.9),DARK))}
  const hw=len/2,ht=1.6;addBox(alongX?cx-hw:cx-ht,alongX?cz-ht:cz-hw,alongX?cx+hw:cx+ht,alongX?cz+ht:cz+hw,1.8,1);
  if(rng()<.45){const gx=alongX?cx+R(-hw*.6,hw*.6):cx+inward*4.6,gz=alongX?cz+inward*4.6:cz+R(-hw*.6,hw*.6);G.guards.push([gx,gz,alongX?(inward>0?0:PI):(inward>0?PI/2:-PI/2)])}}
 function wallLine(x0,z0,x1,z1,h,th,col,neon){const w=Math.abs(x1-x0)||th,d=Math.abs(z1-z0)||th;wallGeos.push(cbox(w,h,d,(x0+x1)/2,h/2,(z0+z1)/2,col));
  if(neon!==undefined)stripGeos[neon].push(new THREE.BoxGeometry(w+.02,.14,d+.02).translate((x0+x1)/2,h+.07,(z0+z1)/2));addBox(Math.min(x0,x1)-(x0===x1?th/2:0),Math.min(z0,z1)-(z0===z1?th/2:0),Math.max(x0,x1)+(x0===x1?th/2:0),Math.max(z0,z1)+(z0===z1?th/2:0),h)}
 G.bfp=[];G.parks=[];G.poolsP=[];G.stores=[];G.play=[];const storeGlass=[],storeGlow=[],storeSign=[],houseGlow=[];
 function building(cx,cz,w,d,h,neon,glass){G.bfp.push([cx,cz,w,d,h,glass?1:0]);
  (glass?glassGeos:bGeos).push(boxGeo(cx,cz,w,d,h,.18,glass?[[.35,.5,.75],[.5,.4,.7],[.3,.6,.65]][Math.random()*3|0]:TINT[Math.random()*TINT.length|0],1));addBox(cx-w/2,cz-d/2,cx+w/2,cz+d/2,h);
  if(h>12){roofGeos.push(boxGeo(cx,cz,w+.9,d+.9,.6,h-.42,[.3,.28,.36],0),boxGeo(cx,cz,w+.5,d+.5,1.4,.18,[.24,.22,.3],0));if(!glass&&h>30)for(let y=16;y<h-6;y+=16)roofGeos.push(boxGeo(cx,cz,w+.35,d+.35,.35,y,[.32,.3,.38],0))}
  if(h>10){const n=1+(rng()*3|0);for(let k=0;k<n;k++){const aw=R(2,4.5),ad=R(2,4.5);roofGeos.push(boxGeo(cx+R(-w/2+aw,w/2-aw)*.8,cz+R(-d/2+ad,d/2-ad)*.8,aw,ad,R(1.2,2.6),h+.18,[.35,.33,.4],0))}
   if(h>45&&rng()<.7){const ah=R(8,18);roofGeos.push(boxGeo(cx,cz,.35,.35,ah,h+.18,[.3,.3,.35],0));redGeos.push(new THREE.BoxGeometry(.7,.7,.7).translate(cx,h+.18+ah,cz))}}
  if(neon&&rng()<.55){const ci=rng()*NC.length|0,t=.35,y=h+.18;const s=stripGeos[ci];
   s.push(new THREE.BoxGeometry(w+.2,t,t).translate(cx,y,cz-d/2),new THREE.BoxGeometry(w+.2,t,t).translate(cx,y,cz+d/2),new THREE.BoxGeometry(t,t,d+.2).translate(cx-w/2,y,cz),new THREE.BoxGeometry(t,t,d+.2).translate(cx+w/2,y,cz));
   if(rng()<.4)for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])s.push(new THREE.BoxGeometry(t,h,t).translate(cx+sx*w/2,h/2+.18,cz+sz*d/2))}
  if(neon&&h>14&&rng()<.16)signs.push({cx,cz,w,d,h});
 }

 // ---------- lojas de conveniencia (vitrine de vidro, NPCs parados e luzes neon falsas por dentro) ----------
 function buildStore(ix0,ix1,iz0,iz1,dist,pz){
  const IL=ix1-ix0,cx=(ix0+ix1)/2,W=16,D=11,H=4.6,fz=iz0+.6,bz=fz+D,sx0=cx-W/2,sx1=cx+W/2,dx0=cx+3,dx1=cx+5.2,zc=fz+D/2,WALL=[.78,.74,.84],DK=[.13,.11,.17],GL=H-1.55;
  wallGeos.push(cbox(W,.08,D,cx,.22,zc,[.86,.88,.94]),cbox(W,H,.3,cx,H/2,bz,WALL),cbox(.3,H,D,sx0,H/2,zc,WALL),cbox(.3,H,D,sx1,H/2,zc,WALL),cbox(W+.8,.45,D+.8,cx,H+.22,zc,DK),cbox(W+.3,1,.34,cx,H-.5,fz,DK),
   cbox(dx0-sx0,.55,.28,(sx0+dx0)/2,.45,fz,DK),cbox(sx1-dx1,.55,.28,(sx1+dx1)/2,.45,fz,DK));
  for(const x of[sx0+.1,cx-2.6,dx0,dx1,sx1-.1])wallGeos.push(cbox(.18,H-1,.32,x,(H-1)/2+.18,fz,DK));
  storeGlass.push(new THREE.PlaneGeometry(dx0-sx0,GL).translate((sx0+dx0)/2,.73+GL/2,fz),new THREE.PlaneGeometry(sx1-dx1,GL).translate((sx1+dx1)/2,.73+GL/2,fz));
  addBox(sx0-.15,bz-.15,sx1+.15,bz+.15,H);addBox(sx0-.15,fz,sx0+.15,bz,H);addBox(sx1-.15,fz,sx1+.15,bz,H);addBox(sx0,fz-.16,dx0,fz+.16,H);addBox(dx1,fz-.16,sx1,fz+.16,H);
  {const g=new THREE.PlaneGeometry(W-1.5,.85),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setY(k,(pz?0:.5)+uv.getY(k)*.5);g.translate(cx,H-.5,fz-.18);storeSign.push(g)}
  stripGeos[pz?4:0].push(new THREE.BoxGeometry(W+.9,.14,.14).translate(cx,H+.47,fz-.42));
  const ccx=sx0+3,ccz=fz+3.2;wallGeos.push(cbox(4,1.0,1,ccx,.72,ccz,[.32,.16,.48]),cbox(4.2,.07,1.15,ccx,1.25,ccz,[.92,.92,.96]),cbox(.55,.36,.42,ccx-1,1.46,ccz,DK));storeGlow.push(new THREE.PlaneGeometry(.45,.26).translate(ccx-1,1.5,ccz-.22));addBox(ccx-2,ccz-.5,ccx+2,ccz+.5,1.25);
  const tx=cx-1.2,tz=fz+1.05;wallGeos.push(cbox(0,0,0,tx,1.04,tz,[.9,.9,.95],0,new THREE.CylinderGeometry(.5,.5,.06,14)),cbox(0,0,0,tx,.62,tz,DK,0,new THREE.CylinderGeometry(.06,.06,.85,6)),cbox(.32,.09,.12,tx-.12,1.12,tz,[.95,.7,.3]),cbox(0,0,0,tx+.22,1.16,tz-.05,[.95,.2,.3],0,new THREE.CylinderGeometry(.06,.05,.18,8)));addBox(tx-.5,tz-.5,tx+.5,tz+.5,1.05);
  const PC=[[1,.25,.6],[.2,.9,1],[1,.85,.2],[.45,1,.3],[1,.5,.15],[.7,.4,1],[.95,.95,.95]];
  for(const sz of[fz+6.2,fz+8.6]){const L=10,scx=cx+.6;wallGeos.push(cbox(L,1.75,.72,scx,1.09,sz,[.22,.2,.28]));addBox(scx-L/2,sz-.36,scx+L/2,sz+.36,1.8);
   for(let k=0;k<14;k++)for(const y of[.62,1.08,1.54])for(const sd of[-1,1])wallGeos.push(cbox(.6,.3,.1,scx-L/2+.4+k*.71,y,sz+sd*.38,PC[(k*3+(y*10|0)+(sd>0?2:0))%PC.length]))}
  storeGlow.push(new THREE.BoxGeometry(W-2.4,2.3,.08).translate(cx,1.42,bz-.22));for(let k=0;k<=8;k++)wallGeos.push(cbox(.08,2.4,.14,cx-(W-2.4)/2+k*(W-2.4)/8,1.42,bz-.24,DK));
  for(const[k,zz]of[[0,fz+1.8],[1,fz+5],[5,fz+8.2]])stripGeos[k].push(new THREE.BoxGeometry(W-1.2,.1,.22).translate(cx,H-.12,zz));
  stripGeos[3].push(new THREE.BoxGeometry(.12,.12,D-.6).translate(sx0+.25,H-.3,zc),new THREE.BoxGeometry(.12,.12,D-.6).translate(sx1-.25,H-.3,zc));
  const name=pz?'Pizzaria Neon':STN[G.stores.length%STN.length];
  G.stores.push({x:cx,z:zc,fz,x0:sx0,x1:sx1,z0:fz,z1:bz,H,name,pz,clerk:[ccx,ccz+.95,PI],eat:[tx,tz+.78,PI],door:[(dx0+dx1)/2,fz-2.2],cd:0});
  const hb=dist==='downtown'?R(40,90):dist==='suburb'?R(6,10):R(14,32);building(cx,(bz+2+iz1)/2,IL-6,iz1-bz-4,hb,dist!=='suburb');
 }
 // ---------- casa do jogador (sempre comeca aqui): cama salva o jogo, geladeira guarda a pizza ----------
 function buildHouse(ix0,ix1,iz0,iz1){G.lot={x0:ix0,x1:ix1,z0:iz0,z1:iz1};
  const cx=(ix0+ix1)/2,cz=(iz0+iz1)/2,IL=ix1-ix0;grassGeos.push(new THREE.BoxGeometry(IL,.3,IL).translate(cx,.15,cz));
  const W=16,D=12,H=3.4,hx0=cx-W/2-2,hx1=hx0+W,hz0=cz-D/2,hz1=cz+D/2,dz0=cz-1.1,dz1=cz+1.1,mx=(hx0+hx1)/2,WALL=[.9,.82,.74],DK=[.13,.11,.17],WD=[.42,.27,.17];
  const kd0=cz-2.7,kd1=cz-1.3;wallGeos.push(cbox(W,.08,D,mx,.33,cz,WD),...(FULL?[cbox(.25,H,kd0-hz0,hx0,H/2+.3,(hz0+kd0)/2,WALL),cbox(.25,H,hz1-kd1,hx0,H/2+.3,(kd1+hz1)/2,WALL),cbox(.25,H-2.3,kd1-kd0,hx0,2.6+(H-2.3)/2,(kd0+kd1)/2,WALL)]:[cbox(.25,H,D,hx0,H/2+.3,cz,WALL)]),cbox(W,H,.25,mx,H/2+.3,hz0,WALL),cbox(W,H,.25,mx,H/2+.3,hz1,WALL),
   cbox(.25,H,dz0-hz0,hx1,H/2+.3,(hz0+dz0)/2,WALL),cbox(.25,H,hz1-dz1,hx1,H/2+.3,(dz1+hz1)/2,WALL),cbox(.25,H-2.3,dz1-dz0,hx1,2.6+(H-2.3)/2,cz,WALL),
   cbox(ix1+3-hx1,.06,7,(hx1+ix1+3)/2,.33,cz,[.5,.5,.55]),cbox(3.6,.03,2.6,mx+1,.38,cz+.5,[.55,.18,.5]),cbox(1.3,.03,.9,hx1+.9,.37,cz,[.3,.25,.35]));
  if(FULL){addBox(hx0-.13,hz0,hx0+.13,kd0,H+.3);addBox(hx0-.13,kd1,hx0+.13,hz1,H+.3)}else addBox(hx0-.13,hz0,hx0+.13,hz1,H+.3);addBox(hx0,hz0-.13,hx1,hz0+.13,H+.3);addBox(hx0,hz1-.13,hx1,hz1+.13,H+.3);addBox(hx1-.13,hz0,hx1+.13,dz0,H+.3);addBox(hx1-.13,dz1,hx1+.13,hz1,H+.3);
  for(const x of[mx-4,mx+3]){houseGlow.push(new THREE.PlaneGeometry(1.8,1.1).translate(x,2.1,hz0-.14),new THREE.PlaneGeometry(1.8,1.1).translate(x,2.1,hz1+.14))}
  if(!FULL)houseGlow.push(new THREE.PlaneGeometry(1.8,1.1).rotateY(PI/2).translate(hx0-.14,2.1,cz-2));
  const bx=hx0+1.45,bz=hz0+1.9;wallGeos.push(cbox(2.2,.4,3.1,bx,.55,bz,[.25,.15,.32]),cbox(2.05,.26,2.9,bx,.86,bz+.05,[.93,.92,.97]),cbox(2.1,.1,1.9,bx,1.02,bz+.55,[.92,.24,.62]),cbox(1.3,.18,.5,bx,1.06,bz-1.05,[1,1,1]),cbox(2.3,1.2,.16,bx,.95,hz0+.25,[.25,.15,.32]));
  stripGeos[1].push(new THREE.BoxGeometry(2.3,.08,.08).translate(bx,1.6,hz0+.36));addBox(bx-1.1,bz-1.55,bx+1.1,bz+1.55,1.1);
  const fx=hx1-.75,fz2=hz1-.62;wallGeos.push(cbox(1,2.1,.85,fx,1.38,fz2,[.93,.95,1]),cbox(.06,.7,.06,fx-.36,1.55,fz2-.45,DK),cbox(1,.03,.86,fx,1.75,fz2,[.6,.6,.66]));addBox(fx-.5,fz2-.43,fx+.5,fz2+.43,2.4);
  stripGeos[1].push(new THREE.BoxGeometry(.9,.05,.05).translate(fx,2.45,fz2-.43));
  wallGeos.push(cbox(3.6,.92,.7,fx-2.4,.79,hz1-.5,[.28,.28,.34]),cbox(3.7,.06,.76,fx-2.4,1.27,hz1-.5,[.9,.88,.84]));addBox(fx-4.2,hz1-.85,fx-.6,hz1-.15,1.3);
  const sx=FULL?hx0+6.6:hx0+4.2,sz=cz+2.6;wallGeos.push(cbox(1,.45,2.4,sx,.55,sz,[.32,.24,.62]),cbox(.3,.85,2.4,sx+.45,.95,sz,[.32,.24,.62]));addBox(sx-.5,sz-1.2,sx+.6,sz+1.2,1);
  if(FULL){wallGeos.push(cbox(.1,2.95,5.15,hx0+.17,1.95,sz,DK),cbox(.02,2.7,4.8,hx0+.23,1.95,sz,[.03,.03,.05]))}
  else{wallGeos.push(cbox(.5,.5,1.8,hx0+.45,.55,sz,DK),cbox(.08,1,1.75,hx0+.3,1.55,sz,DK));storeGlow.push(new THREE.PlaneGeometry(1.6,.85).rotateY(PI/2).translate(hx0+.36,1.55,sz))}
  wallGeos.push(cbox(0,0,0,hx1-1.2,1.0,hz0+.8,DK,0,new THREE.CylinderGeometry(.04,.04,1.4,6)));houseGlow.push(new THREE.SphereGeometry(.3,12,8).translate(hx1-1.2,1.85,hz0+.8));
  G.roof=new THREE.Mesh(mergeGeometries([cbox(W+1,.3,D+1,mx,H+.45,cz,[.24,.16,.28]),cbox(W+.4,.9,D-3,mx,H+.95,cz,[.3,.2,.34])]),M({vertexColors:true,roughness:.7}));G.roof.castShadow=true;G.roof.receiveShadow=true;scene.add(G.roof);
  stripGeos[0].push(new THREE.BoxGeometry(W+1.05,.12,.12).translate(mx,H+.6,hz0-.5),new THREE.BoxGeometry(W+1.05,.12,.12).translate(mx,H+.6,hz1+.5),new THREE.BoxGeometry(.12,.12,D+1).translate(hx1+.5,H+.6,cz));
  {const cl=new THREE.Mesh(new THREE.PlaneGeometry(W-.3,D-.3).rotateX(PI/2),M({color:0xe9e4f2,emissive:0x4a4258,roughness:.95}));cl.position.set(mx,H+.25,cz);cl.receiveShadow=true;scene.add(cl);G.ceil=cl;G.house_H=H+.25}
  {const tc=document.createElement('canvas');tc.width=FULL?960:640;tc.height=FULL?540:360;const tx=new THREE.CanvasTexture(tc);tx.colorSpace=THREE.SRGBColorSpace;const tm=new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(.56,.56,.56),fog:false});const tv=new THREE.Mesh(FULL?new THREE.PlaneGeometry(4.8,2.7).rotateY(PI/2):new THREE.PlaneGeometry(1.6,.9).rotateY(PI/2),tm);tv.position.set(FULL?hx0+.25:hx0+.4,FULL?1.95:1.55,sz);tv.visible=false;scene.add(tv);G.tv={m:tv,c:tc,tx,tm,on:false,t:0,x:hx0+.38,z:sz}
   if(FULL){/* rack + console Neon Station embaixo da TV */wallGeos.push(cbox(.6,.34,2.6,hx0+.52,.41,sz,[.07,.07,.09]),cbox(.36,.09,.56,hx0+.5,.625,sz+.55,[.93,.94,.98]),cbox(.32,.03,.5,hx0+.5,.685,sz+.55,[.08,.08,.12]),cbox(.16,.06,.24,hx0+.62,.61,sz-.5,[.1,.1,.13]),cbox(.16,.06,.24,hx0+.62,.61,sz-.85,[.93,.94,.98]));stripGeos[0].push(new THREE.BoxGeometry(.02,.025,.5).translate(hx0+.69,.64,sz+.55));addBox(hx0+.2,sz-1.3,hx0+.85,sz+1.3,.6)}}
  G.pizzaBox=new THREE.Mesh(new THREE.BoxGeometry(.5,.07,.5),M({color:0xe0b070,roughness:.8}));G.pizzaBox.position.set(fx-2.4,1.34,hz1-.5);G.pizzaBox.visible=false;scene.add(G.pizzaBox);
  palms.push([ix0+4,iz0+4,1],[ix0+4,iz1-4,1.1],[ix1-3,iz0+3,.9]);
  {const gx0=hx0,gx1=hx0+18,gz0=hz0-13.5,gz1=hz0-2.2,GH=3.6,GW=[.36,.34,.42],gm=(gz0+gz1)/2;
   wallGeos.push(cbox(gx1-gx0,.1,gz1-gz0,(gx0+gx1)/2,.24,gm,[.3,.3,.34]),cbox(.3,GH,gz1-gz0,gx0,GH/2+.2,gm,GW),cbox(gx1-gx0,GH,.3,(gx0+gx1)/2,GH/2+.2,gz0,GW),cbox(gx1-gx0,GH,.3,(gx0+gx1)/2,GH/2+.2,gz1,GW),cbox(.4,.7,gz1-gz0+.3,gx1,GH-.15,gm,GW));
   for(let k=1;k<6;k++)wallGeos.push(cbox(.12,.02,2.6,gx0+k*3,.3,gz1-1.6,[.85,.8,.3]));
   addBox(gx0-.15,gz0,gx0+.15,gz1,GH+.2);addBox(gx0,gz0-.15,gx1,gz0+.15,GH+.2);addBox(gx0,gz1-.15,gx1,gz1+.15,GH+.2);
   stripGeos[1].push(new THREE.BoxGeometry(.1,.1,gz1-gz0-1).translate(gx1-.3,GH-.55,gm));stripGeos[0].push(new THREE.BoxGeometry(gx1-gx0-2,.08,.08).translate((gx0+gx1)/2,GH-.1,gz0+.25));
   G.garRoof=new THREE.Mesh(cbox(gx1-gx0+.8,.3,gz1-gz0+.8,(gx0+gx1)/2,GH+.35,gm,[.22,.2,.26]),M({vertexColors:true,roughness:.7}));G.garRoof.castShadow=true;G.garRoof.receiveShadow=true;scene.add(G.garRoof);
   {const cl=new THREE.Mesh(new THREE.PlaneGeometry(gx1-gx0-.4,gz1-gz0-.4).rotateX(PI/2),M({color:0xc8c4d0,emissive:0x2a2834,roughness:.95}));cl.position.set((gx0+gx1)/2,GH+.18,gm);scene.add(cl)}
   G.gar={x0:gx0,x1:gx1,z0:gz0,z1:gz1}}
  let kit=null;if(FULL){// copa nos fundos: forno de pizza e o rack antigo da TV; porta por dentro e por fora
   const kx0=hx0-5.6,kx1=hx0,kz0=cz-5,kz1=cz+.6,kzc=(kz0+kz1)/2,KW=[.86,.8,.74],ed0=kzc-.7,ed1=kzc+.7;
   wallGeos.push(cbox(kx1-kx0,.08,kz1-kz0,(kx0+kx1)/2,.33,kzc,[.62,.6,.66]),cbox(kx1-kx0,H,.25,(kx0+kx1)/2,H/2+.3,kz0,KW),cbox(kx1-kx0,H,.25,(kx0+kx1)/2,H/2+.3,kz1,KW),
    cbox(.25,H,ed0-kz0,kx0,H/2+.3,(kz0+ed0)/2,KW),cbox(.25,H,kz1-ed1,kx0,H/2+.3,(ed1+kz1)/2,KW),cbox(.25,H-2.3,ed1-ed0,kx0,2.6+(H-2.3)/2,kzc,KW));
   addBox(kx0,kz0-.13,kx1,kz0+.13,H+.3);addBox(kx0,kz1-.13,kx1,kz1+.13,H+.3);addBox(kx0-.13,kz0,kx0+.13,ed0,H+.3);addBox(kx0-.13,ed1,kx0+.13,kz1,H+.3);
   wallGeos.push(cbox(4.2,.92,.7,(kx0+kx1)/2,.79,kz0+.5,[.28,.28,.34]),cbox(4.3,.06,.76,(kx0+kx1)/2,1.27,kz0+.5,[.9,.88,.84]));addBox(kx0+.4,kz0+.1,kx1-.4,kz0+.9,1.3);
   const ox=kx1-1.3,oz=kz0+.55;wallGeos.push(cbox(1.2,.95,.9,ox,1.78,oz,[.55,.24,.14]),cbox(1.3,.12,1,ox,2.3,oz,[.4,.16,.1]),cbox(.25,1.2,.25,ox+.3,2.9,oz-.2,[.3,.3,.32]));
   houseGlow.push(new THREE.PlaneGeometry(.7,.38).translate(ox,1.7,oz+.46));
   wallGeos.push(cbox(1.8,.5,.5,(kx0+kx1)/2-.6,.55,kz1-.45,DK));addBox((kx0+kx1)/2-1.5,kz1-.7,(kx0+kx1)/2+.3,kz1-.2,.8);
   wallGeos.push(cbox(1.1,.05,1.1,(kx0+kx1)/2,1.0,kzc+.3,[.85,.82,.78]),cbox(.12,.68,.12,(kx0+kx1)/2,.66,kzc+.3,DK));addBox((kx0+kx1)/2-.55,kzc-.25,(kx0+kx1)/2+.55,kzc+.85,1.05);
   wallGeos.push(cbox(1.1,.05,.3,kx0+1.6,2.35,kz1-.2,[.95,.95,.95]));
   {const cl=new THREE.Mesh(new THREE.PlaneGeometry(kx1-kx0-.3,kz1-kz0-.3).rotateX(PI/2),M({color:0xe9e4f2,emissive:0x4a4258,roughness:.95}));cl.position.set((kx0+kx1)/2,H+.25,kzc);scene.add(cl)}
   G.kRoof=new THREE.Mesh(cbox(kx1-kx0+.8,.3,kz1-kz0+.8,(kx0+kx1)/2,H+.45,kzc,[.24,.16,.28]),M({vertexColors:true,roughness:.7}));G.kRoof.castShadow=true;G.kRoof.receiveShadow=true;scene.add(G.kRoof);
   kit={x0:kx0,x1:kx1,z0:kz0,z1:kz1,oven:[ox,oz+1.1]}}
  G.house={x0:hx0,x1:hx1,z0:hz0,z1:hz1,spawn:[mx+2,cz],bed:[bx+1.6,bz],fridge:[fx-.2,fz2-1.2],drive:[hx1+13,cz,PI/2],kit};
 }
 for(let i=-1;i<NX;i++)for(let j=-1;j<=NZ;j++){
  const x0=i*CELL+HALF,x1=(i+1)*CELL-HALF,z0=j*CELL+HALF,z1=(j+1)*CELL-HALF,L=x1-x0,dist=district(i,j);
  sideGeos.push(new THREE.BoxGeometry(L,.18,L).translate((x0+x1)/2,.09,(z0+z1)/2));
  const ix0=x0+3,ix1=x1-3,iz0=z0+3,iz1=z1-3,IL=ix1-ix0,cx=(ix0+ix1)/2,cz=(iz0+iz1)/2;
  if(dist!=='outer'){for(const t of[.2,.5,.8]){lamps.push([x0+t*L,z0+.8,0,-1],[x0+t*L,z1-.8,0,1],[x0+.8,z0+t*L,-1,0],[x1-.8,z0+t*L,1,0])}}
  if(FULL&&i===NX-1&&j===16){buildHouse(ix0,ix1,iz0,iz1);continue}
  if(FULL&&i===NX-2&&j===16){buildStore(ix0,ix1,iz0,iz1,'mid',1);continue}
  if(FULL&&(dist==='mid'||dist==='downtown'||dist==='suburb')&&G.stores.length<18&&rng()<.06){buildStore(ix0,ix1,iz0,iz1,dist,0);continue}
  if(dist!=='outer'&&dist!=='port'&&rng()<.11){
   grassGeos.push(new THREE.BoxGeometry(IL,.3,IL).translate(cx,.15,cz));G.parks.push([cx,cz,IL]);if(FULL&&G.parks.length%3===1&&G.play.length<22)G.play.push([cx,cz,IL]);
   for(let k=0;k<9;k++)palms.push([R(ix0+3,ix1-3),R(iz0+3,iz1-3),R(.8,1.25)]);continue}
  if(dist==='hills'){// Jardins: mansoes com piscina
   grassGeos.push(new THREE.BoxGeometry(IL,.3,IL).translate(cx,.15,cz));G.parks.push([cx,cz,IL,1]);const flip=rng()<.5;
   for(const[a,b]of flip?[[0,0],[1,1]]:[[1,0],[0,1]]){const hx=ix0+IL*(.27+.46*a),hz=iz0+IL*(.27+.46*b),w=R(16,22),d=R(13,17),h=R(5.5,8),tint=[[.85,.82,.8],[.8,.72,.66],[.7,.74,.8],[.9,.86,.74]][rng()*4|0];
    building(hx,hz,w,d,h,rng()<.35);bGeos.push(boxGeo(hx+R(-2,2),hz+R(-1.5,1.5),w*.6,d*.62,R(3.4,4.4),h+.18,tint,1));
    const px=ix0+IL*(.27+.46*(1-a)),pz=hz;G.poolsP.push([px,pz]);poolGeos.push(new THREE.PlaneGeometry(R(8,11),R(4.5,6)).rotateX(-PI/2).translate(px,.34,pz));
    wallGeos.push(cbox(IL*.42,.25,.25,px,.3,pz-3.6,[.9,.9,.92]),cbox(IL*.42,.25,.25,px,.3,pz+3.6,[.9,.9,.92]));
    for(let k=0;k<3;k++)palms.push([px+R(-9,9),pz+(rng()<.5?-1:1)*R(5,9),R(.8,1.15)])}
   continue}
  if(dist==='suburb'){
   for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const hx=ix0+a*IL/2+IL/4,hz=iz0+b*IL/2+IL/4,w=R(12,16),d=R(11,15);building(hx,hz,w,d,R(5,9),rng()<.3);palms.push([hx+R(-1,1)*(IL/4-2),hz+(b?1:-1)*(IL/4-1.5),R(.7,1)])}
   continue}
  if(dist==='port'){
   const w=R(36,IL-4),d=R(20,28);building(cx,iz0+d/2+2,w,d,R(9,15),1);
   for(let k=0;k<10;k++){const cxx=R(ix0+4,ix1-4),czz=R(iz0+d+8,iz1-4),rot=rng()<.5,cw=rot?2.6:12,cd=rot?12:2.6,stack=1+(rng()*3|0);
    for(let s=0;s<stack;s++){const g=boxGeo(cxx,czz,cw,cd,2.6,.18+s*2.6,[[.8,.2,.25],[.2,.45,.8],[.9,.6,.15],[.25,.7,.45]][rng()*4|0],0);contGeos.push(g)}addBox(cxx-cw/2,czz-cd/2,cxx+cw/2,czz+cd/2,stack*2.6)}
   continue}
  const hmax=dist==='downtown'?R(70,150):dist==='outer'?R(30,70):R(20,48);const pat=rng();
  const gl=dist==='downtown'&&rng()<.6;
  if(pat<.35){const w=R(32,IL-4);building(cx,cz,w,R(32,IL-4),hmax,dist!=='outer',gl)}
  else if(pat<.7){const sx=rng()<.5;for(const s of[-1,1]){const w=sx?R(18,IL/2-3):R(36,IL-4),d=sx?R(36,IL-4):R(18,IL/2-3);building(cx+(sx?s*IL/4:0),cz+(sx?0:s*IL/4),w,d,hmax*R(.45,1),dist!=='outer',gl)}}
  else for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])building(cx+a*IL/4,cz+b*IL/4,R(16,IL/2-3),R(16,IL/2-3),hmax*R(.3,1),dist!=='outer',gl);
 }
 G.fuel=[];G.fuelSt=[];
 if(FULL){/* 7 postos de gasolina, montados em cima de 7 pracas (nao mexe no sorteio da cidade) */const sg=[],used=new Set();
  for(const[ti,tj]of[[4,3],[14,8],[24,5],[6,18],[NX-2,20],[20,26],[10,32]]){const tx=(ti+.5)*CELL,tz=(tj+.5)*CELL;let best=-1,bd=1e9;
   G.parks.forEach((p,i)=>{if(p[3]||used.has(i)||G.play.some(q=>q[0]===p[0]&&q[1]===p[1]))return;const d=Math.hypot(p[0]-tx,p[1]-tz);if(d<bd){bd=d;best=i}});if(best<0)continue;used.add(best);
   const[cx,cz,IL]=G.parks[best],gi=grassGeos.findIndex(g=>{g.computeBoundingBox();const b=g.boundingBox;return Math.abs((b.min.x+b.max.x)/2-cx)<.5&&Math.abs((b.min.z+b.max.z)/2-cz)<.5});if(gi>=0)grassGeos.splice(gi,1);
   for(let k=palms.length-1;k>=0;k--)if(Math.abs(palms[k][0]-cx)<IL/2+1&&Math.abs(palms[k][1]-cz)<IL/2+1)palms.splice(k,1);
   const kw0=wallGeos.length,ks0=stripGeos[0].length,kf0=G.fuel.length;if(!G.postoKit)BOXREC=[];
   const z0=cz-IL/2,cy=z0+15;wallGeos.push(cbox(IL,.05,IL,cx,.2,cz,[.4,.4,.44]),cbox(21,.6,12,cx,5.6,cy,[.97,.97,1]));
   for(const a of[-8.5,8.5])for(const b of[-4.5,4.5]){wallGeos.push(cbox(.5,5.2,.5,cx+a,2.9,cy+b,[.82,.82,.88]));addBox(cx+a-.3,cy+b-.3,cx+a+.3,cy+b+.3,5)}
   stripGeos[0].push(new THREE.BoxGeometry(21.1,.16,.16).translate(cx,5.3,cy-6),new THREE.BoxGeometry(21.1,.16,.16).translate(cx,5.3,cy+6));
   for(const a of[-4.2,4.2]){wallGeos.push(cbox(1.6,.25,3.8,cx+a,.34,cy,[.7,.7,.74]),cbox(.9,1.7,.6,cx+a,1.3,cy,[.9,.16,.22]),cbox(.72,.45,.62,cx+a,1.85,cy,[.08,.08,.1]));addBox(cx+a-.8,cy-1.9,cx+a+.8,cy+1.9,1.5);G.fuel.push({x:cx+a,z:cy})}
   wallGeos.push(cbox(16,4,9,cx,2.2,cz+IL/2-8,[.97,.9,.72]),cbox(16.4,.4,9.4,cx,4.35,cz+IL/2-8,[.16,.75,.4]));addBox(cx-8,cz+IL/2-12.5,cx+8,cz+IL/2-3.5,4);
   sg.push(new THREE.PlaneGeometry(9,1.6).rotateY(PI).translate(cx,5.6,cy-6.12),new THREE.PlaneGeometry(9,1.6).translate(cx,5.6,cy+6.12));G.fuelSt.push({x:cx,z:cz});G.parks.splice(best,1);used.clear();
   if(!G.postoKit){G.postoKit={w:wallGeos.slice(kw0).map(g=>g.clone().translate(-cx,0,-cz)),s:stripGeos[0].slice(ks0).map(g=>g.clone().translate(-cx,0,-cz)),b:BOXREC.map(b=>[b.x0-cx,b.z0-cz,b.x1-cx,b.z1-cz,b.h]),f:G.fuel.slice(kf0).map(f=>[f.x-cx,f.z-cz])};BOXREC=null}}
  const c=document.createElement('canvas');c.width=512;c.height=92;const g=c.getContext('2d');g.fillStyle='#0b3d2a';g.fillRect(0,0,512,92);g.font='900 58px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#7dff5c';g.shadowColor='#2ad46a';g.shadowBlur=14;g.fillText('POSTO NEON ⛽',256,48);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;if(sg.length)scene.add(new THREE.Mesh(mergeGeometries(sg),new THREE.MeshBasicMaterial({map:tx})))}
 // orla da praia
 sideGeos.push(new THREE.BoxGeometry(3,.18,SIZEZ+2*EDGE).translate(SIZE+HALF+1.5,.09,SIZEZ/2));
 for(let z=-BARR+8;z<SIZEZ+BARR-8;z+=11){palms.push([SIZE+HALF+7+R(-1,1),z+R(-2,2),R(.9,1.3)]);if(rng()<.45)palms.push([SIZE+HALF+R(20,70),z+R(-4,4),R(.8,1.2)])}
 for(let z=0;z<SIZEZ;z+=24)lamps.push([SIZE+HALF+.8,z,1,0]);
 // ponte (aterro) e ilha dos resorts
 const bridgeGeos=[];bridgeGeos.push(new THREE.BoxGeometry(IX0-SIZE-HALF+4,.3,ROAD+2).translate((SIZE+HALF+IX0)/2,.12,ZC));
 for(let x=SIZE+HALF+6;x<IX0;x+=6)dashGeos.push(new THREE.PlaneGeometry(3,.28).rotateX(-PI/2).translate(x,.3,ZC));
 for(const sz of[-1,1]){bridgeGeos.push(new THREE.BoxGeometry(IX0-SIZE-96,1,.4).translate((SIZE+96+IX0)/2,.6,ZC+sz*(HALF+.8)));addBox(SIZE+96,ZC+sz*(HALF+.8)-.2,IX0,ZC+sz*(HALF+.8)+.2,0)}
 for(let x=SIZE+110;x<IX0;x+=30){lamps.push([x,ZC-HALF-.3,0,1],[x+15,ZC+HALF+.3,0,-1])}
 addBox(SIZE+96,ZMIN-50,IX0,ZC-HALF-1);addBox(SIZE+96,ZC+HALF+1,IX0,ZMAX+50);
 addBox(IX0,ZMIN-50,IX1,IZ0);addBox(IX0,IZ1,IX1,ZMAX+50);
 // mureta visivel na beira do mar e em volta da ilha (no lugar das paredes invisiveis)
 const CON=[.42,.4,.46];
 wallLine(SIZE+96,ZMIN,SIZE+96,ZC-HALF-1.2,1.1,.8,CON,1);wallLine(SIZE+96,ZC+HALF+1.2,SIZE+96,ZMAX,1.1,.8,CON,1);
 const SDN=modSide(2),SDS=modSide(3);for(const[zz,on]of[[IZ0,SDN],[IZ1,SDS]]){if(on){const bx=mbx(zz===IZ0);wallLine(IX0,zz,bx-MBW-.6,zz,1.1,.8,CON,1);wallLine(bx+MBW+.6,zz,IX1,zz,1.1,.8,CON,1)}else wallLine(IX0,zz,IX1,zz,1.1,.8,CON,1)}const SDE=modSide(4);if(SDE){XMAX=IX1+MGAP+563;wallLine(IX1,IZ0,IX1,ZC-MBW-.6,1.1,.8,CON,1);wallLine(IX1,ZC+MBW+.6,IX1,IZ1,1.1,.8,CON,1);sideGeos.push(new THREE.BoxGeometry(32,.24,ROAD).translate(IX1-16,.12,ZC))}else wallLine(IX1,IZ0,IX1,IZ1,1.1,.8,CON,1);
 wallLine(IX0,IZ0,IX0,ZC-HALF-1.2,1.1,.8,CON,1);wallLine(IX0,ZC+HALF+1.2,IX0,IZ1,1.1,.8,CON,1);
 // muro do limite da cidade + bloqueios policiais em toda rua que sai do mapa
 const MUR=[.3,.27,.34];
 const GA=FULL?12*CELL:-1e9,GP=FULL?22*CELL:-1e9,GS_=FULL?24*CELL:-1e9,GW=HALF+1.5;// portoes: aeroporto (norte), porto (sul), serra (oeste)
 wallLine(-EDGE,-EDGE,GA-GW,-EDGE,3.4,1,MUR,0);wallLine(GA+GW,-EDGE,SIZE+96,-EDGE,3.4,1,MUR,0);if(!FULL)wallLine(-EDGE,-EDGE,SIZE+96,-EDGE,3.4,1,MUR,0);
 wallLine(-EDGE,SIZEZ+EDGE,GP-GW,SIZEZ+EDGE,3.4,1,MUR,0);wallLine(GP+GW,SIZEZ+EDGE,SIZE+96,SIZEZ+EDGE,3.4,1,MUR,0);
 wallLine(-EDGE,-EDGE,-EDGE,GS_-GW,3.4,1,MUR,0);wallLine(-EDGE,GS_+GW,-EDGE,SIZEZ+EDGE,3.4,1,MUR,0);
 for(const g of FULL?[[GA,-EDGE,1],[GP,SIZEZ+EDGE,1],[-EDGE,GS_,0]]:[])for(const s of[-1,1]){const x=g[2]?g[0]+s*(GW+1):g[0],z=g[2]?g[1]:g[1]+s*(GW+1);wallGeos.push(cbox(2.2,7,2.2,x,3.5,z,[.36,.32,.42]));stripGeos[1].push(new THREE.BoxGeometry(2.3,.3,2.3).translate(x,7,z));addBox(x-1.1,z-1.1,x+1.1,z+1.1,7)}
 for(let k=0;k<NX;k++){if(k*CELL!==GA)barricade(k*CELL,-BARR,ROAD+1.5,true,1);if(k*CELL!==GP)barricade(k*CELL,SIZEZ+BARR,ROAD+1.5,true,-1)}
 for(let k=0;k<=NZ;k++)if(k*CELL!==GS_)barricade(-BARR,k*CELL,ROAD+1.5,false,1);
 barricade((SIZE-HALF-.5+SIZE+96)/2,-BARR,SIZE+96-(SIZE-HALF-.5),true,1);barricade((SIZE-HALF-.5+SIZE+96)/2,SIZEZ+BARR,SIZE+96-(SIZE-HALF-.5),true,-1);
 const isl=new THREE.Mesh(new THREE.BoxGeometry(IX1-IX0,.3,IZ1-IZ0),M({color:0x4a3640,roughness:1}));isl.position.set((IX0+IX1)/2,.1,ZC);isl.receiveShadow=true;scene.add(isl);
 sideGeos.push(new THREE.BoxGeometry(IX1-IX0-60,.24,ROAD).translate((IX0+IX1)/2,.12,ZC));
 for(let k=0;k<7;k++){const hx=IX0+70+k*40,side=k%2?1:-1;building(hx,ZC+side*R(40,70),R(22,30),R(22,30),R(30,80),1);building(hx+20,ZC-side*R(120,200),R(18,26),R(18,26),R(18,50),1)}
 for(let k=0;k<120;k++){const x=R(IX0+8,IX1-8),z=R(IZ0+8,IZ1-8);if(Math.abs(z-ZC)>12&&!((SDN&&z<ZC&&Math.abs(x-mbx(1))<MBW+3)||(SDS&&z>ZC&&Math.abs(x-mbx(0))<MBW+3)))palms.push([x,z,R(.8,1.3)])}
 if(SDN)sideGeos.push(new THREE.BoxGeometry(MBW*2,.24,ZC-HALF-IZ0).translate(mbx(1),.12,(IZ0+ZC-HALF)/2));if(SDS)sideGeos.push(new THREE.BoxGeometry(MBW*2,.24,IZ1-ZC-HALF).translate(mbx(0),.12,(IZ1+ZC+HALF)/2));
 G.islandSpots=[];for(let k=0;k<30;k++)G.islandSpots.push([R(IX0+20,IX1-20),R(IZ0+20,IZ1-20)]);
 if(FULL){/* PET NEON: petshop na ilha, logo depois da ponte */const x0=IX0+28,x1=IX0+42,z0=ZC+14,z1=ZC+26,cx=(x0+x1)/2,cz=(z0+z1)/2,WH=4,WC=[.62,.9,.98],TR=[.24,.86,.95];
  const pw0=wallGeos.length,ps0=stripGeos[0].length;BOXREC=[];
  wallGeos.push(cbox(x1-x0,.1,z1-z0,cx,.3,cz,[.92,.9,.95]),cbox(x1-x0,WH,.3,cx,WH/2+.25,z1,WC),cbox(.3,WH,z1-z0,x0,WH/2+.25,cz,WC),cbox(.3,WH,z1-z0,x1,WH/2+.25,cz,WC),
   cbox(cx-1.5-x0,WH,.3,(x0+cx-1.5)/2,WH/2+.25,z0,WC),cbox(x1-cx-1.5,WH,.3,(x1+cx+1.5)/2,WH/2+.25,z0,WC),cbox(3,1.2,.3,cx,WH-.35,z0,WC),cbox(x1-x0+.6,.3,z1-z0+.6,cx,WH+.4,cz,TR),
   cbox(4.2,1.05,1,cx,.8,z0+7.4,[.24,.86,.95]),cbox(4.3,.08,1.1,cx,1.36,z0+7.4,[1,1,1]),
   cbox(.6,2.4,6,x0+.6,1.45,cz,[.55,.4,.7]),cbox(.6,2.4,6,x1-.6,1.45,cz,[.55,.4,.7]));
  for(let k=0;k<5;k++){wallGeos.push(cbox(.4,.55,.5,x0+.65,.9+(k%2)*.9,cz-2.2+k*1.1,[[1,.55,.25],[.3,.8,1],[1,.35,.7],[.5,1,.45],[1,.85,.3]][k]),cbox(.5,.4,.5,x1-.65,.85+(k%2)*.9,cz-2.2+k*1.1,[[.9,.9,.3],[1,.4,.4],[.4,.6,1],[1,.6,.9],[.6,1,.9]][k]))}
  for(let k=0;k<3;k++)wallGeos.push(cbox(1.1,.18,.8,x0+3+k*3.2,.42,z1-1.2,[[1,.4,.7],[.35,.75,1],[1,.8,.35]][k]));
  stripGeos[0].push(new THREE.BoxGeometry(x1-x0,.12,.12).translate(cx,WH+.1,z0-.2));
  addBox(x0,z1-.2,x1,z1+.2,0);addBox(x0-.2,z0,x0+.2,z1,0);addBox(x1-.2,z0,x1+.2,z1,0);addBox(x0,z0-.2,cx-1.5,z0+.2,0);addBox(cx+1.5,z0-.2,x1,z0+.2,0);addBox(cx-2.1,z0+6.9,cx+2.1,z0+7.9,1.4);
  const sc=document.createElement('canvas');sc.width=512;sc.height=128;const sg=sc.getContext('2d');sg.fillStyle='#14062a';sg.fillRect(0,0,512,128);sg.font='900 64px system-ui,sans-serif';sg.textAlign='center';sg.textBaseline='middle';sg.shadowColor='#ff3ec8';sg.shadowBlur=18;sg.fillStyle='#ff9ae0';sg.fillText('PET NEON',220,66);sg.shadowBlur=0;sg.font='64px system-ui,"Segoe UI Emoji",sans-serif';sg.fillText('🐾',430,66);
  const st=new THREE.CanvasTexture(sc);st.colorSpace=THREE.SRGBColorSpace;const sm=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5).rotateY(PI),new THREE.MeshBasicMaterial({map:st}));sm.position.set(cx,3.45,z0-.2);scene.add(sm);
  G.petShop={x0,x1,z0,z1,spot:[cx,z0+6.2]};G.petKit={w:wallGeos.slice(pw0).map(g=>g.clone().translate(-cx,0,-cz)),s:stripGeos[0].slice(ps0).map(g=>g.clone().translate(-cx,0,-cz)),b:BOXREC.map(b=>[b.x0-cx,b.z0-cz,b.x1-cx,b.z1-cz,b.h]),sign:sm,r:[x0-cx,z0-cz,x1-cx,z1-cz]};BOXREC=null}
 // faixas
 for(let k=0;k<=NX;k++)for(let s=-1;s<=NZ;s++){for(let t=s*CELL+HALF+2;t<(s+1)*CELL-HALF-2;t+=6){if(t<-BARR+3||t>SIZEZ+BARR-6)continue;
  dashGeos.push(new THREE.PlaneGeometry(.28,3).rotateX(-PI/2).translate(k*CELL,.03,t+1.5))}}
 for(let k=0;k<=NZ;k++)for(let s=-1;s<NX;s++){for(let t=s*CELL+HALF+2;t<(s+1)*CELL-HALF-2;t+=6){if(t<-BARR+3)continue;
  dashGeos.push(new THREE.PlaneGeometry(3,.28).rotateX(-PI/2).translate(t+1.5,.03,k*CELL))}}
 // ---------- AREAS NOVAS (8.3): SERRA (oeste), AEROPORTO (norte) e PORTO (sul), ligadas por um anel de estrada fora do muro ----------
 const extGlow=[],extMtn=[],extAsph=[],extRwy=[],extWater=[],extSign=[];G.ext={roads:[],rects:[],lbl:[]};
 if(FULL){let sd=987654;const r2=()=>(sd=(sd*16807)%2147483647)/2147483647,R2=(a,b)=>a+(b-a)*r2();
  const SEGS=[];
  const road=(pts,W=ROAD,lamp=1,dash=1)=>{G.ext.roads.push({pts,W});for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz,nz=ux,yw=Math.atan2(dx,dz);SEGS.push([ax,az,bx,bz,W]);
    extAsph.push(new THREE.PlaneGeometry(W,L+W*.9).rotateX(-PI/2).rotateY(yw).translate((ax+bx)/2,.025+i%2*.002,(az+bz)/2));
    if(dash)for(let t=4;t<L-3;t+=8)dashGeos.push(new THREE.PlaneGeometry(.28,3).rotateX(-PI/2).rotateY(yw).translate(ax+ux*t,.04,az+uz*t));
    if(lamp)for(let t=18;t<L-6;t+=42){const s=((t/42|0)+i)%2?1:-1,o=W/2+.8;lamps.push([ax+ux*t+nx*o*s,az+uz*t+nz*o*s,-nx*s,-nz*s])}}};
  const dSeg=(x,z)=>{let m=1e9;for(const[ax,az,bx,bz,W]of SEGS){const dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-ax-dx*t,z-az-dz*t)-W/2;if(d<m)m=d}return m};
  const box=(w,h,d,x,y,z,c,yaw,col=1,arr=wallGeos)=>{arr.push(cbox(w,h,d,x,y,z,c,yaw));if(col){const hw=yaw?Math.max(w,d)/2:w/2,hd=yaw?Math.max(w,d)/2:d/2;addBox(x-hw,z-hd,x+hw,z+hd,y+h/2)}};
  const XW=XMIN+6,ZN=ZMIN+6,ZS=ZMAX-6;
  // estradas: 3 saidas da cidade + anel
  const SJ=24*CELL,AI=12*CELL,PX=22*CELL;G.ext.gates={w:SJ,n:AI,s:PX};
  road([[-BARR,SJ],[-170,SJ],[-260,SJ-80],[-300,SJ-220],[-420,SJ-280],[-520,SJ-220],[-640,SJ-320],[-660,SJ-500],[-560,SJ-620],[-600,SJ-800],[-700,SJ-900],[-712,SJ-1010]]);// serra ate o mirante
  road([[-300,SJ-220],[-250,1400],[-330,1100],[-260,800],[-330,500],[-250,200],[-200,-170],[1720,-170]]);// serra -> aeroporto (passa na frente do terminal)
  road([[AI,-BARR],[AI,-170]]);
  road([[-260,SJ-80],[-200,2200],[-300,2550],[-220,2900],[-160,3100],[2300,3100]]);// serra -> porto
  road([[PX,SIZEZ+BARR],[PX,3100]]);
  // ===== SERRA =====
  const MC=[[.16,.12,.24],[.2,.14,.3],[.13,.16,.22],[.22,.16,.26]],TOP=[.5,.36,.62];
  let nm=0;for(let k=0;k<900&&nm<70;k++){const r=R2(45,130),x=R2(XMIN-40,-EDGE-60-r*.4),z=R2(ZMIN-40,ZMAX+40);if(dSeg(x,z)<r+16)continue;if(Math.hypot(x+712,z-(SJ-1030))<r+40)continue;
   const h=R2(.8,1.7)*r,yw=R2(0,6.3);extMtn.push(cbox(0,0,0,x,h/2,z,MC[nm%4],yw,new THREE.ConeGeometry(r,h,10,2)));(G.ext.mtn=G.ext.mtn||[]).push([x,z,r]);
   extMtn.push(cbox(0,0,0,x,h*.87,z,TOP,yw,new THREE.ConeGeometry(r*.27,h*.26,7,1)));addBox(x-r*.6,z-r*.6,x+r*.6,z+r*.6,h*.5);nm++}
  const PG=[.08,.24,.18],PT=[.2,.12,.1];let np=0;for(let k=0;k<9000&&np<1100;k++){const x=R2(XMIN+10,-EDGE-14),z=R2(ZMIN+10,ZMAX-10),ds=dSeg(x,z);if(ds<6||(ds>90&&r2()<.75))continue;const s=R2(.8,1.5);
   const g=mergeGeometries([cbox(0,0,0,x,1.2*s,z,PT,0,new THREE.CylinderGeometry(.25*s,.3*s,2.4*s,5)),cbox(0,0,0,x,4*s,z,PG,0,new THREE.ConeGeometry(2.2*s,4.4*s,6)),cbox(0,0,0,x,6.4*s,z,PG,0,new THREE.ConeGeometry(1.5*s,3.4*s,6))]);if(!g)continue;extMtn.push(g);addBox(x-.35,z-.35,x+.35,z+.35,6);np++}
  {const mx=-712,mz=SJ-1035;box(34,.5,22,mx,.25,mz,[.36,.34,.42],0,0);for(const[a,b,c,d]of[[-17,-11,17,-11],[-17,-11,-17,11],[17,-11,17,11]])wallLine(mx+a,mz+b,mx+c,mz+d,1.1,.25,[.7,.7,.78],2);
   for(const o of[-8,0,8])box(3.2,.5,.9,mx+o,.75,mz-6,[.45,.3,.2],0,1);extSign.push({t:'MIRANTE DA SERRA',c:'#ff3ec8',x:mx,z:mz-11.4,y:5,w:22,yaw:0});box(.5,5,.5,mx-10,2.5,mz-11.4,[.2,.2,.24],0,1);box(.5,5,.5,mx+10,2.5,mz-11.4,[.2,.2,.24],0,1);G.ext.mir={x:mx,z:mz}}
  // ===== AEROPORTO =====
  const RZ=-450,RX0=0,RX1=2300;extRwy.push(new THREE.PlaneGeometry(RX1-RX0,46).rotateX(-PI/2).translate((RX0+RX1)/2,.03,RZ));
  for(let x=RX0+30;x<RX1-30;x+=30){dashGeos.push(new THREE.PlaneGeometry(14,.5).rotateX(-PI/2).translate(x,.045,RZ));extGlow.push(new THREE.BoxGeometry(.5,.3,.5).translate(x,.15,RZ-24),new THREE.BoxGeometry(.5,.3,.5).translate(x,.15,RZ+24))}
  for(const xe of[RX0+20,RX1-20])for(let k=-5;k<=5;k++)dashGeos.push(new THREE.PlaneGeometry(14,1.6).rotateX(-PI/2).rotateY(PI/2).translate(xe,.045,RZ+k*3.8));
  G.ext.rects.push(['#3a3448',RX0,RZ-23,RX1,RZ+23]);
  extAsph.push(new THREE.PlaneGeometry(1000,70).rotateX(-PI/2).translate(950,.028,-300));G.ext.rects.push(['#3a3448',450,-335,1450,-265]);// patio
  for(const tx of[650,1250]){extAsph.push(new THREE.PlaneGeometry(22,95).rotateX(-PI/2).translate(tx,.027,-380));G.ext.rects.push(['#3a3448',tx-11,-427,tx+11,-333])}
  extAsph.push(new THREE.PlaneGeometry(320,70).rotateX(-PI/2).translate(AI,.027,-125));G.ext.rects.push(['#33304a',AI-160,-160,AI+160,-90]);// estacionamento
  glassGeos.push(boxGeo(AI,-232,420,56,16,.18,[.35,.5,.75],1));addBox(AI-210,-260,AI+210,-204,16);G.bfp.push([AI,-232,420,56,16,1]);
  box(430,.8,66,AI,16.6,-232,[.85,.86,.92],0,0);stripGeos[0].push(new THREE.BoxGeometry(431,.3,.3).translate(AI,17.1,-199));
  extSign.push({t:'AEROPORTO NEON',c:'#3cf0ff',x:AI,z:-198.6,y:11,w:70,yaw:0});
  {const tx=1300,tz=-240;box(7,34,7,tx,17,tz,[.8,.8,.86],0,1);glassGeos.push(boxGeo(tx,tz,13,13,6,34,[.3,.6,.65],1));box(14,.6,14,tx,40.3,tz,[.3,.3,.36],0,0);extGlow.push(new THREE.BoxGeometry(.8,.8,.8).translate(tx,41.4,tz))}
  const plane=(x,z,yaw,arr,col)=>{const P=(w,h,d,ox,oy,oz,c,g)=>{const q=g||new THREE.BoxGeometry(w,h,d);q.translate(ox,oy,oz);q.rotateY(yaw);q.translate(x,0,z);const a=new Float32Array(q.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2]}q.setAttribute('color',new THREE.BufferAttribute(a,3));arr.push(q)};
   const W=[.92,.93,.97],K=[1,.24,.78],D=[.2,.2,.26];P(0,0,0,0,4,0,W,new THREE.CylinderGeometry(2.2,2.2,36,10).rotateX(PI/2));P(0,0,0,0,4,19.5,W,new THREE.ConeGeometry(2.2,4,10).rotateX(PI/2));P(0,0,0,0,4,-20,W,new THREE.ConeGeometry(2.2,5,10).rotateX(-PI/2));
   P(36,.6,7,0,3,1,W);P(.6,7,6,0,9,-17,K);P(13,.5,3.6,0,5,-18,W);P(4.5,.2,36.2,0,4,0,K);for(const s of[-1,1])P(0,0,0,s*7,1.8,3,D,new THREE.CylinderGeometry(1.2,1.2,4.5,8).rotateX(PI/2));
   for(const[ox,oz]of[[0,14],[-3,0],[3,0]])P(.4,2,.4,ox,1,oz,D);if(col){const c=Math.cos(yaw),s=Math.sin(yaw);addBox(x-2.4-Math.abs(s)*16,z-2.4-Math.abs(c)*16,x+2.4+Math.abs(s)*16,z+2.4+Math.abs(c)*16,6);addBox(x-Math.abs(c)*18-1,z-Math.abs(s)*18-1,x+Math.abs(c)*18+1,z+Math.abs(s)*18+1,3.4)}};
  for(const px of[650,950,1250])plane(px,-300,PI,wallGeos,1);G.ext.planeFn=plane;G.ext.rwy={z:RZ,x0:RX0,x1:RX1};
  wallLine(-60,ZN,SIZE+90,ZN,2.4,.3,[.4,.4,.46]);
  // ===== PORTO =====
  const QZ=3290,BX0=1500;extWater.push(new THREE.PlaneGeometry(SIZE+96-BX0,ZMAX+40-QZ).rotateX(-PI/2).translate((BX0+SIZE+96)/2,.08,(QZ+ZMAX+40)/2));addBox(BX0,QZ+.6,SIZE+96,ZMAX+50,.4);G.ext.basin=[BX0,QZ,SIZE+96,ZMAX+50];
  box(SIZE+96-BX0,.35,90,(BX0+SIZE+96)/2,.17,QZ-45,[.42,.42,.46],0,0);box(SIZE+96-BX0,.6,1,(BX0+SIZE+96)/2,.3,QZ,[.9,.75,.2],0,0);for(let x=BX0+12;x<SIZE+90;x+=24)box(.8,.9,.8,x,.45,QZ-1.4,[.15,.15,.18],0,1);
  wallLine(BX0,QZ,BX0,ZMAX,1.1,.8,[.42,.4,.46],1);
  for(const cx of[1720,2000,2280]){const O=[1,.45,.1];for(const[a,b]of[[-9,-6],[9,-6],[-9,14],[9,14]])box(1.4,34,1.4,cx+a,17,QZ-10+b,O,0,1);box(22,3,3,cx,34,QZ-16,O,0,0);box(22,3,3,cx,34,QZ+4,O,0,0);box(3,3,78,cx-9,36,QZ+14,O,0,0);box(3,3,78,cx+9,36,QZ+14,O,0,0);box(8,5,8,cx,33,QZ+28,[.2,.3,.5],0,0);extGlow.push(new THREE.BoxGeometry(1,1,1).translate(cx,39,QZ+52))}
  for(const[sx,sc]of[[1660,[.5,.08,.12]],[2060,[.1,.18,.4]]]){const sz=QZ+60;box(170,12,28,sx+85,2,sz,sc,0,0);box(170,1,28,sx+85,8.4,sz,[.3,.3,.32],0,0);box(20,18,26,sx+12,17,sz,[.92,.92,.95],0,0);box(3,8,3,sx+8,30,sz,[.2,.2,.22],0,0);
   for(let x=sx+30;x<sx+162;x+=13)for(let k=0;k<2;k++)contGeos.push(cbox(12,2.6,22,x,10.2+k*2.6,sz,[[.8,.2,.25],[.2,.45,.8],[.9,.6,.15],[.25,.7,.45]][(x/13+k|0)%4]))}
  for(let x=1880;x<2540;x+=16)for(let zz=3125;zz<3200;zz+=30){const n=1+(r2()*4|0);for(let k=0;k<n;k++)contGeos.push(cbox(12,2.6,2.6*2,x,1.3+k*2.6,zz,[[.8,.2,.25],[.2,.45,.8],[.9,.6,.15],[.25,.7,.45]][r2()*4|0]));addBox(x-6,zz-2.6,x+6,zz+2.6,n*2.6)}
  for(const[wx,wz,ww]of[[1560,3160,80],[1660,3160,90],[1300,3170,120],[1100,3170,90],[700,3175,140]]){bGeos.push(boxGeo(wx,wz,ww-6,60,R2(10,14),.18,[.45,.42,.5],0));addBox(wx-ww/2+3,wz-30,wx+ww/2-3,wz+30,12);G.bfp.push([wx,wz,ww-6,60,12,0])}
  {const lx=2540,lz=QZ-20;for(let k=0;k<6;k++)wallGeos.push(cbox(0,0,0,lx,2.5+k*5,lz,k%2?[.9,.15,.2]:[.95,.95,.97],0,new THREE.CylinderGeometry(3.4-k*.25,3.6-k*.25,5,12)));addBox(lx-3.5,lz-3.5,lx+3.5,lz+3.5,30);extGlow.push(new THREE.CylinderGeometry(1.6,1.6,2.4,10).translate(lx,31.4,lz));G.ext.farol={x:lx,z:lz}}
  extSign.push({t:'PORTO NEON',c:'#ffd23f',x:1560,z:3129.6,y:9,w:40,yaw:PI});
  wallLine(XMIN+40,ZS,BX0,ZS,2.4,.3,[.4,.4,.46]);
  G.ext.lbl=[['SERRA',-560,1500],['AEROPORTO',AI,-520],['PORTO',2000,3020]]}
 const CH=320;G.chunks=0;G.chunkList=[];
 const add=(geos,mat,shadow,recv,far)=>{if(!geos.length)return;const bins=new Map();for(const g of geos){g.computeBoundingBox();const c=g.boundingBox.getCenter(_v);const k=Math.floor(c.x/CH)+','+Math.floor(c.z/CH);let a=bins.get(k);if(!a)bins.set(k,a=[]);a.push(g)}
  for(const[k,a]of bins){const m=new THREE.Mesh(mergeGeometries(a,false),mat);m.castShadow=!!shadow;m.receiveShadow=!!(shadow||recv);scene.add(m);G.chunks++;const[ci,cj]=k.split(',').map(Number);G.chunkList.push({m,x:(ci+.5)*CH,z:(cj+.5)*CH,near:mat,far:FULL?far:null})}};
 const chunkInst=(geo,mat,items,fn,shadow)=>{const bins=new Map();items.forEach(it=>{const k=Math.floor(it[0]/CH)+','+Math.floor(it[1]/CH);let a=bins.get(k);if(!a)bins.set(k,a=[]);a.push(it)});const out=[];
  for(const[k,a]of bins){const im=new THREE.InstancedMesh(geo,mat,a.length);a.forEach((it,i)=>{fn(it);im.setMatrixAt(i,mtx)});im.computeBoundingSphere();im.castShadow=!!shadow;scene.add(im);out.push(im);G.chunks++;const[ci,cj]=k.split(',').map(Number);G.chunkList.push({m:im,x:(ci+.5)*CH,z:(cj+.5)*CH})}return out};
 const mtx=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),vs=new THREE.Vector3(),vp=new THREE.Vector3();
 const farM=FULL?new THREE.MeshLambertMaterial({map:winMap,emissiveMap:winEm,emissive:0xffffff,emissiveIntensity:.78,vertexColors:true}):null;
 add(bGeos,bMat,1,0,farM);
 const glassMat=M({map:winMap,emissiveMap:winEm,emissive:0xffffff,emissiveIntensity:FULL?.72:1.5,vertexColors:true,roughness:.12,metalness:.85,envMapIntensity:FULL?.45:1});add(glassGeos,glassMat,1,0,farM);
 add(roofGeos,bMat,1,0,farM);G.red=B({color:hdr(0xff1020,4)});add(redGeos,G.red,0);
 add(bridgeGeos,M({color:0x26202e,roughness:.6,metalness:.3}),1);add(contGeos,M({vertexColors:true,roughness:.6,metalness:.4}),1);
 add(sideGeos,M({color:0x3a3348,roughness:.9}),0,1);
 add(grassGeos,M({color:0x123a2c,roughness:1}),0,1);
 add(wallGeos,M({vertexColors:true,roughness:.45,metalness:.35}),1);add(poolGeos,B({color:hdr(0x1ad8ff,1.25)}),0);
 G.bR=B({color:hdr(0xff1030,5)});G.bB=B({color:hdr(0x2050ff,5)});add(barrRed,G.bR,0);add(barrBlue,G.bB,0);
 add(dashGeos,B({color:hdr(0xffe28a,.9)}),0);
 add(storeGlass,M({color:0x9fd8ff,transparent:true,opacity:.14,roughness:.05,metalness:.2,depthWrite:false,side:THREE.DoubleSide}),0);
 add(storeGlow,B({color:hdr(0x6ff6ff,1.5),side:THREE.DoubleSide}),0);add(houseGlow,B({color:hdr(0xffb070,1.7),side:THREE.DoubleSide}),0);
 {const st=canvasTex(1024,256,(c)=>{c.fillStyle='#0c021c';c.fillRect(0,0,1024,256);c.font='italic 900 84px "Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';
  for(const[t,y,col]of[['CONVENIÊNCIA 24H',64,'#ff3ec8'],['PIZZARIA NEON',192,'#ff8a3c']]){c.shadowColor=col;c.shadowBlur=26;c.fillStyle=col;c.fillText(t,512,y);c.fillText(t,512,y);c.shadowBlur=0;c.fillStyle='rgba(255,255,255,.7)';c.fillText(t,512,y)}});
  add(storeSign,B({map:st,color:hdr(0xffffff,1.4)}),0)}
 stripGeos.forEach((g,i)=>add(g,B({color:hdr(NC[i],3.2)}),0));
 if(extAsph.length){add(extAsph,M({color:0x2b2636,roughness:.8,metalness:.1}),0,1);add(extRwy,M({color:0x34303e,roughness:.7}),0,1);add(extMtn,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,1);
  add(extGlow,B({color:hdr(0x9fe8ff,3)}),0);if(extWater.length)add(extWater,G.sea.material,0);
  for(const s of extSign){const tx=canvasTex(1024,160,(c)=>{c.fillStyle='#0c021c';c.fillRect(0,0,1024,160);c.font='italic 900 96px "Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.shadowColor=s.c;c.shadowBlur=26;c.fillStyle=s.c;c.fillText(s.t,512,84);c.fillText(s.t,512,84);c.shadowBlur=0;c.fillStyle='rgba(255,255,255,.75)';c.fillText(s.t,512,84)});
   const m=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.w*.156),B({map:tx,color:hdr(0xffffff,1.5),side:THREE.DoubleSide}));m.position.set(s.x,s.y,s.z);m.rotation.y=s.yaw;scene.add(m)}
  // aviao decolando de tempos em tempos
  {const a=[];G.ext.planeFn(0,0,0,a,0);const pm=new THREE.Mesh(mergeGeometries(a),M({vertexColors:true,roughness:.4,metalness:.3}));pm.castShadow=true;pm.visible=false;scene.add(pm);const R_=G.ext.rwy;let t=30;
   G.plTick=dt=>{t+=dt;const T=t%90;if(T<6){pm.visible=false;return}const tt=T-6,v=Math.min(85,tt*4.2),x=R_.x0+60+(tt<20.2?2.1*tt*tt:2.1*20.2*20.2+85*(tt-20.2));const lift=Math.max(0,x-1300),y=lift*.16;
    pm.visible=x<R_.x1+3200;pm.position.set(x,y,R_.z);pm.rotation.set(0,PI/2,0);pm.rotation.order='YXZ';pm.rotation.x=lift>0?-.16:0;}}}
 const sTex=SIGNW.map((w,i)=>signTex(w,NC[i%NC.length]));
 // letreiros: mesma aparencia, mas fundidos por pedaco do mapa e material compartilhado (bem menos draw calls)
 const signGeos=SIGNW.map(()=>[]);
 for(const s of signs){const f=rng()*4|0,sw=Math.min(14,(f<2?s.w:s.d)*.7),geo=new THREE.PlaneGeometry(sw,sw*.375),k=rng()*SIGNW.length|0;const y=s.h*R(.5,.8);
  if(f===0){geo.translate(s.cx,y,s.cz+s.d/2+.2)}else if(f===1){geo.rotateY(PI).translate(s.cx,y,s.cz-s.d/2-.2)}else if(f===2){geo.rotateY(PI/2).translate(s.cx+s.w/2+.2,y,s.cz)}else{geo.rotateY(-PI/2).translate(s.cx-s.w/2-.2,y,s.cz)}signGeos[k].push(geo)}
 signGeos.forEach((g,k)=>add(g,new THREE.MeshBasicMaterial({map:sTex[k],color:hdr(0xffffff,1.6)}),0));
 // coqueiros instanciados
 const pg=[];const trunkC=[.28,.16,.2],leafC=[.06,.3,.24];
 const vc=(g,c)=>{const a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2]}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g.toNonIndexed?g:g};
 for(let s=0;s<8;s++)pg.push(vc(new THREE.CylinderGeometry(.19-s*.011,.215-s*.011,1.2,8,1,true).translate(Math.sin(s*.25)*.6*s/8,s*1.17+.6,0),s%2?trunkC:[.34,.2,.24]));
 for(let l=0;l<9;l++){const g=new THREE.PlaneGeometry(.95,4.2,1,8);const a=g.attributes.position;for(let i=0;i<a.count;i++){const t=(a.getY(i)+2.1)/4.2,x=a.getX(i)*(Math.sin(t*PI)*.95+.08);a.setXYZ(i,x,-t*t*1.9+Math.abs(x)*.25,t*4.2)}g.computeVertexNormals();g.rotateX(-.25);g.rotateY(l*2*PI/9+(l%2)*.2);g.translate(.6,9.35,0);pg.push(vc(g,l%2?leafC:[.05,.36,.27]))}
 const palmGeo=mergeGeometries(pg.map(g=>g.index?g.toNonIndexed():g),false);
 // versao leve pra coqueiros longe (mesma silhueta, ~70 triangulos)
 const pl=[];for(let k=0;k<3;k++){const s0=k*8/3,s1=(k+1)*8/3,x0=Math.sin(s0*.25)*.6*s0/8,x1=Math.sin(s1*.25)*.6*s1/8,g=new THREE.CylinderGeometry(.215-s1*.011,.215-s0*.011,3.14,6,1,true);g.rotateZ(-Math.atan2(x1-x0,3.12)).translate((x0+x1)/2,s0*1.17+1.57,0);pl.push(vc(g,trunkC))}
 for(let l=0;l<9;l++){const g=new THREE.PlaneGeometry(.95,4.2,1,3);const a=g.attributes.position;for(let i=0;i<a.count;i++){const t=(a.getY(i)+2.1)/4.2,x=a.getX(i)*(Math.sin(t*PI)*.95+.08);a.setXYZ(i,x,-t*t*1.9+Math.abs(x)*.25,t*4.2)}g.computeVertexNormals();g.rotateX(-.25);g.rotateY(l*2*PI/9+(l%2)*.2);g.translate(.6,9.35,0);pl.push(vc(g,l%2?leafC:[.05,.36,.27]))}
 const palmLo=mergeGeometries(pl.map(g=>g.index?g.toNonIndexed():g),false);
 const palmMat=M({vertexColors:true,roughness:.8,emissive:0x0a2a22,emissiveIntensity:.6,side:THREE.DoubleSide});
 // colisao dos troncos e postes (antes dava pra atravessar)
 for(const p of palms)addBox(p[0]-.3*p[2],p[1]-.3*p[2],p[0]+.3*p[2],p[1]+.3*p[2],0);for(const l of lamps)addBox(l[0]-.17,l[1]-.17,l[0]+.17,l[1]+.17,0);
 palms.forEach(p=>p.r=[R(-.08,.08),R(0,6.3),R(-.08,.08)]);const palmFn=p=>{e.set(p.r[0],p.r[1],p.r[2]);q.setFromEuler(e);vs.setScalar(p[2]);vp.set(p[0],.1,p[1]);mtx.compose(vp,q,vs)};
 const pH=chunkInst(palmGeo,palmMat,palms,palmFn,1),pLo=chunkInst(palmLo,palmMat,palms,palmFn,1);pH.forEach(m=>m.userData.lod=1);pLo.forEach((m,i)=>{m.userData.lod=2;m.userData.pairHi=pH[i]});
 palms.forEach(p=>addBox(p[0]-.3,p[1]-.3,p[0]+.3,p[1]+.3));
 // postes, luz e cones de luz (volumetrico falso)
 lampsPos=lamps;G.palmsP=palms;
 const lampM=(l,kind)=>{const yaw=Math.atan2(l[2],l[3]);vs.setScalar(1);
  if(kind===0){q.setFromEuler(e.set(0,yaw,0));vp.set(l[0],0,l[1])}
  else if(kind===1){q.setFromEuler(e.set(0,yaw+PI/2,0));vp.set(l[0]+l[2]*.8,0,l[1]+l[3]*.8)}
  else if(kind===2){q.setFromEuler(e.set(0,yaw,0));vp.set(l[0]+l[2]*2.8,.05,l[1]+l[3]*2.8);vs.set(17,1,17)}
  else{q.identity();vp.set(l[0]+l[2]*.8,6.9,l[1]+l[3]*.8)}
  mtx.compose(vp,q,vs)};
 chunkInst(new THREE.CylinderGeometry(.1,.14,7,8,1,true).translate(0,3.5,0),M({color:0x1a1424,roughness:.6,metalness:.6}),lamps,l=>lampM(l,0),1);
 chunkInst(new THREE.BoxGeometry(1.6,.25,.6).translate(0,7,0),B({color:hdr(0xffc890,4)}),lamps,l=>lampM(l,1));
 chunkInst(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:radialTex(),color:new THREE.Color(1,.5,.22).multiplyScalar(.55),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,alphaTest:.003}),lamps,l=>lampM(l,2)).forEach(m=>m.userData.optOld=1);
 const coneM=GPU&&GFX?GFX.coneMat():new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'varying float vH;varying vec3 vN;varying vec3 vV;void main(){vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);vH=-position.y/6.8;vN=normalize(mat3(modelMatrix*instanceMatrix)*normal);vV=normalize(cameraPosition-wp.xyz);gl_Position=projectionMatrix*viewMatrix*wp;}',
  fragmentShader:'varying float vH;varying vec3 vN;varying vec3 vV;void main(){float h=1.-clamp(vH,0.,1.);float d=abs(dot(vN,vV));if(h*d<.004)discard;float a=pow(h,1.4)*pow(d,1.6)*.2;if(a<.0005)discard;gl_FragColor=vec4(vec3(1.,.6,.3)*a,1.);}'});
 G.cones=chunkInst(new THREE.ConeGeometry(4.2,6.8,14,1,true).translate(0,-3.4,0),coneM,lamps,l=>lampM(l,3));G.cones.forEach(m=>{m.userData.cone=1;m.userData.optOld=1});
 // ILUMINACAO OTIMIZADA (Graficos): piramide de 4 lados com textura de luz (degrade) + disco claro no chao. Sem luz de verdade, quase de graca.
 {const pyr=new THREE.ConeGeometry(3.4,6.8,4,1,true).rotateY(PI/4).translate(0,-3.4,0);
  const cv=document.createElement('canvas');cv.width=64;cv.height=128;const cg=cv.getContext('2d'),id=cg.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const t=y/127,e=Math.sin(x/63*PI),a=(.04+.96*Math.pow(1-t,2.2))*Math.pow(e,1.5)*Math.min(1,t*12),o=(y*64+x)*4;id.data[o]=255;id.data[o+1]=230;id.data[o+2]=190;id.data[o+3]=Math.round(255*Math.min(1,a*.3))}cg.putImageData(id,0,0);
  const ptx=new THREE.CanvasTexture(cv);ptx.wrapS=THREE.RepeatWrapping;ptx.repeat.set(4,1);
  const pm=new THREE.MeshBasicMaterial({map:ptx,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
  chunkInst(pyr,pm,lamps,l=>lampM(l,3)).forEach(m=>m.userData.optc=1);
  chunkInst(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:radialTex(),color:new THREE.Color(1,.88,.7).multiplyScalar(.9),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,alphaTest:.003}),lamps,l=>{lampM(l,2);vs.set(8,1,8);vp.set(l[0]+l[2]*.8,.06,l[1]+l[3]*.8);mtx.compose(vp,q,vs)}).forEach(m=>m.userData.optc=1)}
 lamps.forEach(l=>addBox(l[0]-.15,l[1]-.15,l[0]+.15,l[1]+.15));

 // ambiente (iluminacao global aproximada)
 const envScene=new THREE.Scene();envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10,32,16),skyM));
 [[0xff3ec8,-6,2,0],[0x3cf0ff,6,1.5,2],[0xff8a3c,-8,1,-5],[0xb56cff,0,6,6]].forEach(([c,x,y,z])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(3,1.2,3),new THREE.MeshBasicMaterial({color:hdr(c,2.5)}));m.position.set(x,y,z);envScene.add(m)});
 if(GPU||GL1){envRT={texture:null};const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(10,32,16),new THREE.MeshBasicMaterial({color:0x2a1450,side:THREE.BackSide})));envScene.children.slice(1).forEach(m=>es.add(m.clone()));if(GFX&&gpuInit)gpuInit.then(()=>{try{envRT=GFX.env(renderer,es);if(gfx.gi)scene.environment=envRT.texture}catch(e){console.error(e)}})}else{const pm=new THREE.PMREMGenerator(renderer);envRT=pm.fromScene(envScene,.04);pm.dispose()}
 scene.environmentIntensity=.8;

 // geometrias dos carros e pedestres
 G.body=new RoundedBoxGeometry(2.05,.72,4.5,3,.2);
 G.cab=new RoundedBoxGeometry(1.75,.62,2.3,3,.17);{const a=G.cab.attributes.position;for(let i=0;i<a.count;i++){if(a.getY(i)>0){a.setX(i,a.getX(i)*.86);a.setZ(i,a.getZ(i)*.8-.08)}}G.cab.computeVertexNormals()}
 G.wheel=new THREE.CylinderGeometry(.4,.4,.32,24).rotateZ(PI/2);G.rim=new THREE.CylinderGeometry(.25,.25,.34,24).rotateZ(PI/2);G.hub=new THREE.CylinderGeometry(.08,.08,.36,12).rotateZ(PI/2);
 G.bumper=new RoundedBoxGeometry(2.14,.26,.32,2,.11);G.mirror=new RoundedBoxGeometry(.26,.15,.12,2,.05);G.grille=new RoundedBoxGeometry(1.15,.22,.06,2,.03);G.plate=new THREE.BoxGeometry(.5,.14,.02);
 G.lamp=new THREE.BoxGeometry(.5,.16,.06);G.bar=new RoundedBoxGeometry(.62,.2,.4,3,.07);G.glow=new THREE.PlaneGeometry(3.6,6.4).rotateX(-PI/2);G.spoiler=new THREE.BoxGeometry(2,.08,.45);
 G.leg=new THREE.CapsuleGeometry(.1,.62,6,14).translate(0,-.41,0);G.torso=new THREE.CapsuleGeometry(.21,.38,8,18).scale(1.22,1,.72);G.head=new THREE.SphereGeometry(.17,24,16);G.arm=new THREE.CapsuleGeometry(.07,.52,6,12).translate(0,-.33,0);
 G.neck=new THREE.CylinderGeometry(.06,.072,.14,14);G.hand=new THREE.SphereGeometry(.068,14,10).scale(1,1.15,.8);G.shoe=new RoundedBoxGeometry(.14,.1,.29,3,.045);
 G.rimM=M({color:0xc8c8d8,roughness:.2,metalness:1});G.trimM=M({color:0x15121c,roughness:.5,metalness:.5});G.plateM=M({color:0xf0f0f6,roughness:.6});
 glassM=M({color:0x0c0a18,roughness:.05,metalness:.9,transparent:true,opacity:.55});headM=B({color:hdr(0xfff4dd,5)});tailM=B({color:hdr(0xff2050,3.5)});wheelM=M({color:0x0a0a10,roughness:.8});
 sirR=B({color:hdr(0xff1030,5)});sirB=B({color:hdr(0x2050ff,5)});glowM=new THREE.MeshBasicMaterial({map:radialTex(),color:hdr(0x3cf0ff,1.6),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
 skinM=M({color:0xc58c6a,roughness:.8});
 G.eye=new THREE.SphereGeometry(.019,12,10);G.sclera=new THREE.SphereGeometry(.036,16,12);G.lid=new THREE.BoxGeometry(.085,.035,.03);G.nose=new RoundedBoxGeometry(.036,.065,.045,2,.015);G.ear=new THREE.SphereGeometry(.04,12,10).scale(.45,1,.75);G.mouth=new THREE.BoxGeometry(.1,.024,.02);G.brow=new THREE.BoxGeometry(.075,.016,.02);G.cap=new THREE.CylinderGeometry(.19,.19,.09,24);G.visor=new THREE.BoxGeometry(.3,.02,.14);G.hair=new THREE.SphereGeometry(.178,20,10,0,PI*2,0,PI*.52);
 G.eyeM=B({color:0x0a0a0a});G.shoeM=M({color:0x15121a,roughness:.5});G.whiteM=B({color:0xeeeeee});G.copM=pedMat(0x101830);G.mouthM=B({color:0x5a1020});G.browM=B({color:0x2a1a12});

 // moedas
 if(!FULL){coinMesh=new THREE.InstancedMesh(new THREE.TorusGeometry(.55,.16,6,14),B({color:hdr(0xffd23f,3)}),150);coinMesh.frustumCulled=false;scene.add(coinMesh);for(let i=0;i<150;i++){coins.push({x:0,z:0});placeCoin(coins[i])}}
 {const g1=new THREE.BoxGeometry(.52,.16,.28),g2=new THREE.BoxGeometry(.12,.17,.29);cashMesh=new THREE.InstancedMesh(mergeGeometries([g1,g2]),M({color:0x3dff8b,emissive:0x1a9a50,emissiveIntensity:1.3,roughness:.5}),80);cashMesh.frustumCulled=false;cashMesh.count=0;scene.add(cashMesh)}

 try{if(FULL){MODK={boxGeo,bMat,glassMat,farM};applyModMaps()}}catch(e){console.error(e)}
 // mapa 2D detalhado (2048 px): quarteiroes, predios, parques, piscinas, praia, ilha, bloqueios e icones
 const MS=2048;map2d=document.createElement('canvas');map2d.width=map2d.height=MS;const mc=map2d.getContext('2d'),ms=MS/(Math.max(XMAX-XMIN,ZMAX-ZMIN)+20);
 const X=x=>(x-XMIN)*ms,Z=z=>(z-ZMIN)*ms,RC=(x0,z0,x1,z1)=>mc.fillRect(X(x0),Z(z0),(x1-x0)*ms,(z1-z0)*ms);
 mc.fillStyle='#0d0618';mc.fillRect(0,0,MS,MS);
 mc.fillStyle='#0b2a6a';RC(SIZE+96,ZMIN-200,XMAX+400,ZMAX+400);
 {const g=mc.createLinearGradient(X(SIZE+96),0,X(SIZE+400),0);g.addColorStop(0,'rgba(60,240,255,.25)');g.addColorStop(1,'rgba(60,240,255,0)');mc.fillStyle=g;RC(SIZE+96,ZMIN,SIZE+400,ZMAX)}
 mc.fillStyle='#6a4a50';RC(SIZE+HALF+3,-BARR,SIZE+96,SIZEZ+BARR);RC(IX0,IZ0,IX1,IZ1);
 mc.fillStyle='#1a1426';RC(-EDGE,-EDGE,SIZE-HALF,SIZEZ+EDGE);
 mc.fillStyle='#2a2238';for(let i=-1;i<NX;i++)for(let j=-1;j<=NZ;j++)RC(i*CELL+HALF,j*CELL+HALF,(i+1)*CELL-HALF,(j+1)*CELL-HALF);
 mc.fillStyle='#1c6a4a';for(const[x,z,L,h]of G.parks){mc.fillStyle=h?'#1f5a40':'#1f7a50';RC(x-L/2,z-L/2,x+L/2,z+L/2)}
 for(const[x,z,w,d,h,gl]of G.bfp){const k=Math.min(1,h/120);mc.fillStyle=gl?`rgb(${60+k*40|0},${90+k*60|0},${140+k*80|0})`:`rgb(${70+k*90|0},${58+k*60|0},${92+k*90|0})`;RC(x-w/2,z-d/2,x+w/2,z+d/2)}
 mc.fillStyle='#3cf0ff';for(const[x,z]of G.poolsP)RC(x-4.5,z-2.5,x+4.5,z+2.5);
 mc.fillStyle='#4a3c66';for(let k=0;k<=NX;k++)RC(k*CELL-HALF,-BARR,k*CELL+HALF,SIZEZ+BARR);for(let k=0;k<=NZ;k++)RC(-BARR,k*CELL-HALF,SIZE+HALF,k*CELL+HALF);RC(SIZE,ZC-HALF,IX1-60,ZC+HALF);
 mc.fillStyle='rgba(255,226,138,.55)';for(let k=0;k<=NX;k++)RC(k*CELL-.4,-BARR,k*CELL+.4,SIZEZ+BARR);for(let k=0;k<=NZ;k++)RC(-BARR,k*CELL-.4,SIZE,k*CELL+.4);
 mc.fillStyle='#ff2050';for(let k=0;k<NX;k++){RC(k*CELL-HALF,-BARR-2,k*CELL+HALF,-BARR+2);RC(k*CELL-HALF,SIZEZ+BARR-2,k*CELL+HALF,SIZEZ+BARR+2)}for(let k=0;k<=NZ;k++)RC(-BARR-2,k*CELL-HALF,-BARR+2,k*CELL+HALF);
 RC(SIZE-HALF,-BARR-2,SIZE+96,-BARR+2);RC(SIZE-HALF,SIZEZ+BARR-2,SIZE+96,SIZEZ+BARR+2);
 mc.strokeStyle='#8a7aa8';mc.lineWidth=3;mc.strokeRect(X(-EDGE),Z(-EDGE),(SIZE+96+EDGE)*ms,(SIZEZ+2*EDGE)*ms);
 if(G.ext&&G.ext.roads.length){const E=G.ext;mc.fillStyle='#160f22';RC(XMIN,ZMIN,SIZE+96,-EDGE);RC(XMIN,-EDGE,-EDGE,SIZEZ+EDGE);RC(XMIN,SIZEZ+EDGE,SIZE+96,ZMAX);
  if(E.basin){mc.fillStyle='#0b2a6a';RC(E.basin[0],E.basin[1],E.basin[2],ZMAX)}for(const r of E.rects){mc.fillStyle=r[0];RC(r[1],r[2],r[3],r[4])}
  for(const[x,z,r]of E.mtn||[]){const g=mc.createRadialGradient(X(x),Z(z),0,X(x),Z(z),r*ms);g.addColorStop(0,'#6a4a8a');g.addColorStop(1,'rgba(40,26,60,.2)');mc.fillStyle=g;mc.beginPath();mc.arc(X(x),Z(z),r*ms,0,7);mc.fill()}
  mc.lineCap='round';mc.lineJoin='round';for(const r of E.roads){mc.strokeStyle='#4a3c66';mc.lineWidth=r.W*ms;mc.beginPath();r.pts.forEach((p,i)=>i?mc.lineTo(X(p[0]),Z(p[1])):mc.moveTo(X(p[0]),Z(p[1])));mc.stroke()}
  mc.fillStyle='#2a3a2a';for(const[x,z,w,d]of G.bfp)if(x<-EDGE||z<-EDGE||z>SIZEZ+EDGE){mc.fillStyle='#5a6a8a';RC(x-w/2,z-d/2,x+w/2,z+d/2)}
  mc.font='900 58px sans-serif';mc.textAlign='center';mc.textBaseline='middle';for(const[t,x,z]of E.lbl){mc.lineWidth=9;mc.strokeStyle='rgba(13,6,24,.9)';mc.strokeText(t,X(x),Z(z));mc.fillStyle='#fff';mc.fillText(t,X(x),Z(z))}}
 // icones (circulo + simbolo)
 const icon=(x,z,em,col,r=15)=>{mc.beginPath();mc.arc(X(x),Z(z),r,0,7);mc.fillStyle=col;mc.fill();mc.lineWidth=2.5;mc.strokeStyle='#fff';mc.stroke();mc.font=`${r*1.15|0}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;mc.textAlign='center';mc.textBaseline='middle';mc.fillStyle='#fff';mc.fillText(em,X(x),Z(z)+1)};
 for(const r of G.modDraw||[]){mc.fillStyle=r.c;RC(r.x-r.s/2,r.z-r.s/2,r.x+r.s/2,r.z+r.s/2)}for(const p of G.petShops||[])icon((p.x0+p.x1)/2,(p.z0+p.z1)/2,'🐾','#ff3ec8',17);
 {const lb=(x,z,t,f)=>{mc.font='bold '+f+'px sans-serif';mc.textAlign='center';mc.textBaseline='middle';mc.lineWidth=6;mc.strokeStyle='#000';mc.strokeText(t,X(x),Z(z));mc.fillStyle='#fff';mc.fillText(t,X(x),Z(z))};
  mc.strokeStyle='#3cf0ff';mc.lineWidth=4;mc.strokeRect(X(IX0),Z(IZ0),(IX1-IX0)*ms,(IZ1-IZ0)*ms);lb((IX0+IX1)/2,IZ0+40,'🏝️ ILHA',30);
  mc.fillStyle='#4a3c66';for(const b of G.modBridge||[])RC(b[0],b[1],b[2],b[3]);for(const L of G.modLbl||[]){mc.strokeStyle='#ff3ec8';mc.lineWidth=4;mc.strokeRect(X(L.x0||IX0),Z(L.z0),((L.x1||IX1)-(L.x0||IX0))*ms,(L.z1-L.z0)*ms);lb(L.x,L.z,'🏝️ '+L.t,30)}}
 G.parks.forEach(([x,z,L,h],i)=>{if(!h&&i%3===0)icon(x,z,'🌳','#1f9a5a',17)});
 for(let z=200;z<SIZEZ;z+=520)icon(SIZE+50,z,'⛱','#e0a040',22);
 for(const f of G.fuelSt||[])icon(f.x,f.z,'⛽','#2ad46a',19);for(const st of G.stores)icon(st.x,st.z,st.pz?'🍕':'🛒',st.pz?'#e0602a':'#d03a9a',st.pz?24:19);if(G.house)icon((G.house.x0+G.house.x1)/2,(G.house.z0+G.house.z1)/2,'🏠','#ff3ec8',26);if(FULL){icon(KQ.x,4*CELL-26,'🏍','#14c8e0',28);mc.font='900 30px sans-serif';mc.textAlign='center';mc.lineWidth=7;mc.strokeStyle='rgba(13,6,24,.9)';mc.strokeText('KAIQUE',X(KQ.x),Z(4*CELL-26)-34);mc.fillStyle='#8ff9ff';mc.fillText('KAIQUE',X(KQ.x),Z(4*CELL-26)-34)}
 icon((IX0+IX1)/2,ZC-130,'🏨','#c040c0',30);if(G.ext&&G.ext.mir){icon(12*CELL,-262,'✈️','#3a8ad0',30);icon(G.ext.mir.x,G.ext.mir.z,'⛰️','#8a50c0',28);icon(2000,3250,'🏗️','#d08a2a',28)}icon(14*CELL,NZ*CELL-1.4*CELL,'⚓','#3a6ad0',30);icon(NX*.56*CELL,NZ*.54*CELL-60,'🏙','#7a50e0',30);icon(13*CELL,2.5*CELL,'🏡','#40a080',30);
 mc.font='900 58px sans-serif';mc.textAlign='left';mc.textBaseline='alphabetic';const lbl=[['JARDINS',13,3.6],['SUBÚRBIO',.8,16],['CENTRO',16,19.6],['CENTRO VELHO',6.5,27.6],[FULL?'DOCAS':'PORTO',14,35.4],['PRAIA',NX+.3,8],['ILHA',(IX0+120)/CELL,(ZC-100)/CELL]];
 lbl.forEach(([t,a,b])=>{mc.lineWidth=9;mc.strokeStyle='rgba(13,6,24,.9)';mc.strokeText(t,X(a*CELL),Z(b*CELL));mc.fillStyle='rgba(255,255,255,.9)';mc.fillText(t,X(a*CELL),Z(b*CELL))});
 G.ms=ms;G.MS=MS;

 // carros
 headSpot=new THREE.SpotLight(0xfff0dd,60,70,.55,.5,1.2);headSpot.castShadow=false;scene.add(headSpot,headSpot.target);
 for(let i=0;i<RIG_N;i++)RIGS.push(makeRig());
 for(let i=0;i<CRIG_N;i++){const m=carMesh(0xffffff,'civ');m.visible=false;scene.add(m);CRIGS.push(m)}
 for(let i=0;i<BRIG_N;i++){const m=bikeMesh(0xffffff,true);m.visible=false;scene.add(m);BRIGS.push(m)}
 {const pb=new THREE.BoxGeometry(.5,1.55,.3).translate(0,.78,0),ph=new THREE.SphereGeometry(.17,6,4).translate(0,1.74,0);pedLOD=new THREE.InstancedMesh(mergeGeometries([pb.toNonIndexed(),ph.toNonIndexed()].map(g=>{g.deleteAttribute('uv');return g})),M({roughness:.85}),1600);
  const vcol=(g,c)=>{const a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c;a[i+1]=c;a[i+2]=c}g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g.toNonIndexed()};
  carLOD=new THREE.InstancedMesh(mergeGeometries([vcol(new THREE.BoxGeometry(2.05,.72,4.5).translate(0,.76,0),1),vcol(new THREE.BoxGeometry(1.75,.62,2.3).translate(0,1.42,-.25),.08)]),lampLit(M({vertexColors:true,roughness:.3,metalness:.6})),400);
  tailLOD=new THREE.InstancedMesh(mergeGeometries([new THREE.BoxGeometry(.5,.16,.06).translate(-.64,.9,-2.26),new THREE.BoxGeometry(.5,.16,.06).translate(.64,.9,-2.26)]),tailM,400);
  headLOD=new THREE.InstancedMesh(mergeGeometries([new THREE.BoxGeometry(.5,.16,.06).translate(-.64,.86,2.26),new THREE.BoxGeometry(.5,.16,.06).translate(.64,.86,2.26)]),headM,400);
  bikeLOD=new THREE.InstancedMesh(mergeGeometries([vcol(new THREE.BoxGeometry(.4,.55,1.9).translate(0,.7,0),1),vcol(new THREE.BoxGeometry(.42,.8,.42).translate(0,1.35,-.1),.15)]),M({vertexColors:true,roughness:.35,metalness:.5}),300);
  // carros estacionados: modelo detalhado igual ao normal, mas instanciado (2 chamadas pra todos). Vira modelo de verdade quando voce rouba
  {const pa=[],re=[],P=(arr,g,x,y,z,c)=>{let n=g.index?g.toNonIndexed():g.clone();if(n.attributes.uv)n.deleteAttribute('uv');n.translate(x,y,z);const a=new Float32Array(n.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2]}n.setAttribute('color',new THREE.BufferAttribute(a,3));arr.push(n)};
   const W1=[1,1,1],GL=[.06,.08,.12],TI=[.04,.04,.05],RI=[.55,.55,.6],TR=[.1,.1,.12],PL=[.85,.85,.8],TL=[.45,.04,.07],HL=[.75,.75,.7];
   P(pa,G.body,0,.76,0,W1);for(const x of[-1.1,1.1])P(pa,G.mirror,x,1.18,.62,W1);P(re,G.cab,0,1.42,-.25,GL);for(const[x,z]of[[-1.02,1.45],[1.02,1.45],[-1.02,-1.45],[1.02,-1.45]]){P(re,G.wheel,x,.4,z,TI);P(re,G.rim,x,.4,z,RI)}
   for(const z of[2.24,-2.24]){P(re,G.bumper,0,.48,z,TR);P(re,G.plate,0,.55,z+(z>0?.17:-.17),PL)}P(re,G.grille,0,.74,2.27,TR);for(const x of[-.64,.64]){P(re,G.lamp,x,.86,2.26,HL);P(re,G.lamp,x,.9,-2.26,TL)}
   parkPaint=new THREE.InstancedMesh(mergeGeometries(pa),M({vertexColors:true,roughness:.28,metalness:.65}),96);parkRest=new THREE.InstancedMesh(mergeGeometries(re),M({vertexColors:true,roughness:.35,metalness:.4}),96);
   for(const im of[parkPaint,parkRest]){im.castShadow=true;im.receiveShadow=true}parkPaint.setColorAt(0,_col.setHex(0xffffff))}
  for(const im of[pedLOD,carLOD,tailLOD,headLOD,bikeLOD,parkPaint,parkRest]){im.frustumCulled=false;im.count=0;scene.add(im)}bikeLOD.setColorAt(0,_col.setHex(0xffffff));pedLOD.setColorAt(0,_col.setHex(0xffffff));carLOD.setColorAt(0,_col.setHex(0xffffff));pedLOD.castShadow=true}
 const startC=carMesh(0xff2e9a,'player');player=new Veh(startC,44,20);player.mine=true;player.col=0xff2e9a;player.p.set(SIZE+3.6,ZC-3.5*CELL);player.yaw=PI;scene.add(startC);
 {const bcol=[0xff3ec8,0x3cf0ff,0xffd23f,0x7dff5c,0xb56cff];const spots=[[SIZE+10.6,ZC-3.5*CELL+14,0],[SIZE+13.4,ZC-3.5*CELL+14,0]];for(let k=0;k<40;k++)spots.push([R(1,NX-1)*CELL|0,0,1]);
  spots.forEach(([x,z,rnd2],i)=>{let px=x,pz=z,yaw=PI;if(rnd2){const ii=1+(rng()*(NX-2)|0),jj=1+(rng()*(NZ-2)|0);px=ii*CELL+HALF+2.2;pz=jj*CELL+R(12,60);yaw=PI*(rng()<.5?0:1)}const m=bikeMesh(bcol[i%5],false);const v=new Veh(m,48,24).setBike();v.world=1;v.col=bcol[i%5];v.p.set(px,pz);v.yaw=yaw;v.sync();scene.add(m);parked.push(v)})}
 foot=makePed(0xff3ec8,0x2a1a40);foot.hairC=0x120a06;foot.skin=0xc58c6a;try{const k=+localStorage.getItem('rotaNeon.skin')||0;if(FULL&&k)skinApply(foot,k)}catch(e){}foot.mood='happy';foot.perm=true;foot.r=makeRig();dressRig(foot.r,foot);foot.r.m.visible=true;foot.vel=new THREE.Vector2();footIn();
 SIMR=clamp(gfx.sim||150,50,500);ND=clamp(gfx.nd??30,0,500);TD=clamp((gfx.td??50)/100,.1,2);PD=clamp((gfx.pd??100)/100,.1,2);{const T=popTarget();for(let i=0;i<T.t;i++)spawnTraffic(2);for(let i=0;i<T.w;i++)spawnPed(2);for(let i=0;i<T.g;i++)spawnGroup(2)}
 for(const[x,z,y]of G.guards){const o=makePed(0x1c2a5a,0x101830,true);o.p.set(x,z);o.yaw=o.iy=y;o.state='idle';o.fixed=true;o.guard=true;o.mood='calm';peds.push(o)}
 for(const s of G.stores){const c=makePed(s.pz?0xd02a2a:0x1fa3a0,0x1a1a2a);c.p.set(s.clerk[0],s.clerk[1]);c.yaw=c.iy=s.clerk[2];c.state='idle';c.fixed=true;c.stay=1;c.mood='calm';peds.push(c);s.c=c;
  const e=makePed(SHIRT[Math.random()*SHIRT.length|0],0x2a3a6a);e.p.set(s.eat[0],s.eat[1]);e.yaw=e.iy=s.eat[2];e.state='idle';e.fixed=true;e.stay=1;e.eat=1;e.mood='happy';peds.push(e);s.e=e}
 const KIDC=[0xff5fb0,0x3cf0ff,0xffd23f,0x7dff5c,0xff8a3c,0xb56cff];
 for(const[px,pz,IL]of G.play){const n=2+(Math.random()<.35?1:0),r0=Math.min(IL/2-6,R(5,8));
  for(let k=0;k<n;k++){const o=makePed(KIDC[Math.random()*KIDC.length|0],[0x2a3a6a,0x3a2a1a,0xdddddd][k%3]);const r=r0*(1-.22*k);o.kid=1;o.sc=.62;o.state='kid';o.fixed=true;o.stay=1;o.mood='happy';
   o.path={cx:px,cz:pz,r,a:rnd(0,2*PI),w:(1.7+rnd(0,.7))/r*(k%2?-1:1),fig:Math.random()<.4};o.p.set(px+Math.cos(o.path.a)*r,pz+Math.sin(o.path.a)*r*.75);peds.push(o)}
  const np=1+(Math.random()<.5?1:0);for(let k=0;k<np;k++){const a=rnd(0,2*PI),x=px+Math.cos(a)*(r0+3.2),z=pz+Math.sin(a)*(r0+3.2);const o=makePed(SHIRT[Math.random()*SHIRT.length|0],[0x1a1a2a,0x2a3a6a][k]);o.p.set(x,z);o.yaw=o.iy=Math.atan2(px-x,pz-z);o.state='idle';o.fixed=true;o.stay=1;o.parent=1;o.mood='happy';peds.push(o)}}
 if(FULL){const T=popTarget();for(let i=0;i<Math.round(T.t*.22);i++)spawnParked(1)}
 G.myCar=player;if(FULL){const h=G.house;player.p.set(h.drive[0],h.drive[1]);player.yaw=h.drive[2];player.v.set(0,0);player.sync();parked.push(player);inCar=false;footOut();/* comeca FORA de casa, do lado do carro (sem o loading da casa no boot); so dentro se um mod precisar da casa */if(window.__rnHouseStart){foot.p.set(h.spawn[0],h.spawn[1]);foot.yaw=-PI/2;camYaw=PI/2}else{foot.p.set(h.drive[0]-3.2,h.drive[1]+2.5);foot.yaw=PI/2;camYaw=-PI/2}
  const sv=H.loadFree&&H.loadFree();if(sv){cash=Math.max(0,sv.cash|0);pizza=Math.max(0,sv.pizza|0);ownBikes=Math.max(0,Math.min(6,sv.moto|0));cooked=Math.max(0,sv.ck|0);if(sv.bk&&typeof sv.bk==='object')bankS={debt:Math.max(0,sv.bk.debt|0),h:Array.isArray(sv.bk.h)?sv.bk.h.slice(0,40):[]}}
  const gr=G.gar,gar=sv&&Array.isArray(sv.gar)?sv.gar:null;
  if(gar){for(const e of gar.slice(0,12)){if(e.my){player.p.set(e.x,e.z);player.yaw=e.y;player.sync();if(e.fu!=null)player.fu=+e.fu;if(e.tn){player.tn=e.tn;player.tnB={mx:player.max,ac:player.acc};player.max*=1+.12*(e.tn.m|0);player.acc*=1+.2*(e.tn.t|0)}continue}spawnOwned(e)}}
  else for(let i=0;i<ownBikes;i++)spawnOwned({b:1,col:i%2?0x3cf0ff:0xff3ec8,x:gr.x0+2+i*1.7,z:gr.z0+2.6,y:0,mx:55.6,ac:26})
  spawnModCars();
  try{kqShowcase()}catch(e){console.error(e)}
  // carro eletrico do Kaique: depois de ganho e teu pra sempre (volta pra garagem mesmo se esquecer de dormir)
  try{if(!localStorage.getItem('rotaNeon.evfix')){localStorage.setItem('rotaNeon.evfix','1');localStorage.setItem('rotaNeon.evown','1')}if(localStorage.getItem('rotaNeon.evown')&&!(gar&&gar.some(e=>e.ev)))spawnOwned({b:0,col:0x3cf0ff,x:(gr.x0+gr.x1)/2+1.6,z:(gr.z0+gr.z1)/2,y:0,mx:52,ac:23,ev:1,fu:1})}catch(e){}}
  gasLoad();
 G.marker=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,8,28,1,true).translate(0,4,0),new THREE.MeshBasicMaterial({color:hdr(0xffd23f,2),transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));G.marker.visible=false;scene.add(G.marker);
 phone=makePhone({root:$('free'),pt:PTL,music:H.musicApi,addGame:c=>station?station.addGame(c):null,bgm:k=>H.bgm&&H.bgm(k),cash:d=>{if(d<0&&cash<-d)return false;cash+=d;return true},bal:()=>cash,bank:()=>bankS,netEnv:()=>{const q=pp2(),h=G.house;let st=null;if(FULL)for(const s of G.stores){if(Math.hypot(s.x-q.x,s.z-q.y)<45){st=s.name;break}}const lt=G.lot;return{rain:WX.k!=='sol',wx:WX.k,home:!!(lt&&q.x>lt.x0-20&&q.x<lt.x1+20&&q.y>lt.z0-20&&q.y<lt.z1+20),indoor:!!G.indoor,store:st}},sfx:n=>H.sfx(n),full:FULL,race:(k,stk)=>startRace(k,stk),kqLater:t=>{if(!G.kqInv)G.kqInvT=t},racePrize:()=>race&&race.prize?{n:race.prize.n,kmh:Math.round(race.prize.mx*3.6),bike:race.prize.bike}:null,camp:()=>!!(story&&story.camp()),stGames:()=>{try{return station&&station.games?station.games():[]}catch(e){return[]}},raceCancel:()=>{const r=race;if(!r||r.st!=='go'||(inCar&&player===r.bk))return false;scene.remove(r.km);const i=parked.indexOf(r.bk);if(i>=0)parked.splice(i,1);if(r.bk.m.parent)scene.remove(r.bk.m);G.marker.visible=false;gps.wp=null;gps.route=null;G.wpMarker.visible=false;race=null;return true},kqInv:()=>G.kqInv?{x:G.kqInv.x,z:G.kqInv.z}:null,kqHome:()=>({x:KQ.x,z:4*CELL-26}),stats:()=>{let K={};try{K=JSON.parse(localStorage.getItem('rotaNeon.kq')||'{}')}catch(e){}let ev=false;try{ev=!!localStorage.getItem('rotaNeon.evown')}catch(e){}return{kqW:K.w|0,kqL:K.l|0,kqLast:K.last||null,kqD:K.d||0,ev,bikes:ownBikes|0,cash:cash|0,wanted:wanted|0,inCar:!!inCar,race:!!race}},charging:()=>FULL&&!inCar&&(inHouse(foot.p.x,foot.p.y,0)||G.stores.some(s=>foot.p.x>s.x0&&foot.p.x<s.x1&&foot.p.y>s.z0&&foot.p.y<s.z1)),tv:(on,mode)=>tvConnect(on,mode),tvBright:v=>tvBright(v),phoneVol:v=>H.phoneVol&&H.phoneVol(v),tvState:()=>tvState(),active:()=>running&&!paused,fps:()=>ST.fps||0,stores:()=>FULL?G.stores:STN.slice(0,8).map(n=>({name:n})),call:phoneCall,res:()=>clamp(+gfx.pres||600,360,1440),map:()=>({canvas:map2d,toMap:(x,z)=>[(x-XMIN)*G.ms,(z-ZMIN)*G.ms],player:()=>{const q=pp2();return{x:q.x,z:q.y,yaw:inCar?player.yaw:foot.yaw}},
  police:()=>police.map(c=>({x:c.p.x,z:c.p.y})),route:()=>gps.route,wp:()=>gps.wp,dist:()=>gps.wp?Math.hypot(gps.wp.x-pp2().x,gps.wp.z-pp2().y):0,setWp:(x,z)=>{if(x===null){gps.wp=null;gps.route=null;G.wpMarker.visible=false}else{gps.wp={x:clamp(x,XMIN,XMAX),z:clamp(z,ZMIN,ZMAX)};gps.t=0}}})});
 if(FULL){const SM={power:'boot',jump:'lane',roll:'lane',bump:'tap',tap:'tap',coin:'coin',crash:'crash',smash:'smash',nitro:'nitro',lane:'lane'};
  station=makeStation({res:()=>clamp(+gfx.pres||600,360,1440),sfx:n=>H.sfx(SM[n]||'tap'),bgm:k=>H.bgm&&H.bgm(k),pay:n=>{if(cash>=n){cash-=n;return true}return false},bright:v=>tvBright(v),off:()=>tvStOff()});window.__st=station;
  pets=makePets({scene,root:$('free'),pt:PTL,sfx:n=>H.sfx(n),post:p=>phone.post(p),toast:(i,t)=>msg(i+' '+t,'#7dff5c',2),shot:petShot,
   getP:()=>({x:foot.p.x,z:foot.p.y,y:(foot.y||0)+.25,yaw:foot.yaw,car:inCar}),onLand,seaDir});window.__pets=pets}
 if(FULL&&!story){try{story=makeStory({THREE,scene,pins:l=>{G.pins=window.__rnPins=l||[]},root:$('free'),pt:PTL,pos:()=>{const q=pp2();return{x:q.x,z:q.y}},inCar:()=>inCar,car:()=>inCar?player:null,yaw:()=>inCar?player.yaw:foot.yaw,cash:d=>{if(d)cash+=d;return cash},msg:(t,c)=>msg(t,c,2),wanted:()=>wanted,arrested:()=>!!arrest,setWp:(x,z)=>{if(x===null){gps.wp=null;gps.route=null;G.wpMarker.visible=false}else{gps.wp={x:clamp(x,XMIN,XMAX),z:clamp(z,ZMIN,ZMAX)};gps.t=0}},house:()=>G.house,stores:()=>G.stores,island:{x0:IX0,x1:IX1,z0:IZ0,z1:IZ1},modIsland:()=>!!G.modIsland,modCity:()=>!!MODCITY,carMesh:c=>carMesh(c,'park'),bikeMesh:c=>bikeMesh(c,false),repaint:repaintCar,noRender:on=>{G.noR=!!on;G.blindC=0},cam:()=>({p:camera.position.toArray().map(v=>Math.round(v*100)/100),q:camera.quaternion.toArray().map(v=>Math.round(v*1e4)/1e4),f:camera.fov}),rview:rView,skins:()=>SKINS,setSkin,skin:()=>foot&&foot.sk|0,remPed,remPedDel,blind:(on,x,z)=>{G.blind=!!on;G.blindC=0;if(x!=null)G.bp={x,z}},net:{spec:netSpec,med:netMed,snap:netSnap,apply:netApply,guest:netGuest,isG:()=>NET.g,event:netEvent,setEv:f=>{NET.ev=f}},wc:(n,ic,t)=>{try{phone&&phone.wcMsg&&phone.wcMsg(n,ic,t)}catch(e){}},sfx:n=>{try{H.sfx(n)}catch(e){}},setMenu:on=>{menuOpen=on;keys.clear()},clearKeys:()=>keys.clear(),npc:(sh,pa,ha,x,z,y)=>{const o=remPed(0);o.shirt=sh;o.pants=pa;o.hairC=ha;o.p.set(x,z);o.yaw=y||0;o.rsp=0;return o},cine:f=>{G.cine=f;if(!f)camInit=false},solid:(x,y,z)=>solidAt(x,y,z)});window.__story=story}catch(e){console.error(e)}}
 G.wpMarker=new THREE.Mesh(G.marker.geometry,new THREE.MeshBasicMaterial({color:hdr(0xff3ec8,2),transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));G.wpMarker.visible=false;scene.add(G.wpMarker);
 for(let k=0;k<70;k++){if(k>=34&&G.modIsland)break;const x=k<34?R(SIZE+HALF+12,SIZE+90):G.islandSpots[k%30][0]+R(-8,8),z=k<34?R(0,SIZEZ):G.islandSpots[k%30][1]+R(-8,8);const n=1+(Math.random()*3|0);for(let q=0;q<n;q++)idlePed(x+Math.cos(q*2.1)*1,z+Math.sin(q*2.1)*1,Math.atan2(-Math.cos(q*2.1),-Math.sin(q*2.1)),n>1)}
 {const n=4000,pos=new Float32Array(n*6);for(let i=0;i<n;i++){const x=rnd(-60,60),y=rnd(0,40),z=rnd(-60,60);pos.set([x,y,z,x-.05,y-.9,z],i*6)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x9ab0ff,transparent:true,opacity:.35}));rain.frustumCulled=false;rain.visible=false;scene.add(rain)}
 renderer.info.autoReset=false;
 built=true;
}
function placeCoin(c){const t=rnd(HALF+4,CELL-HALF-4);if(Math.random()<.5){c.x=(Math.random()*(NX+1)|0)*CELL;c.z=(Math.random()*NZ|0)*CELL+t}else{c.z=(Math.random()*(NZ+1)|0)*CELL;c.x=(Math.random()*NX|0)*CELL+t}}

/* ---------- veiculos ---------- */
function repaintCar(c,col){const o=paintM(c.col??0xff2e9a),n=paintM(col);c.m.traverse(m=>{if(m.material===o)m.material=n});c.col=col}
function paintM(col){if(!paint[col])paint[col]=lampLit(M({color:col,roughness:.28,metalness:.65}));return paint[col]}
// luz do poste em cima do carro (iluminacao otimizada): sem luz de verdade. Os 8 postes mais perto vao num uniform;
// o shader ve se o pixel ta dentro da piramide invisivel do poste e soma o amarelo/branco so onde ela encosta (mais no teto/capo).
const LAMPU={uLP:{value:Array.from({length:8},()=>new THREE.Vector3(0,-99,0))},uLOn:{value:0}};
function lampLit(m){if(GPU||!m||m.userData.lampLit)return m;m.userData.lampLit=1;const prev=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);sh.uniforms.uLP=LAMPU.uLP;sh.uniforms.uLOn=LAMPU.uLOn;
  sh.vertexShader='varying vec3 vLW;varying vec3 vLN;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{mat4 lm=modelMatrix;\n#ifdef USE_INSTANCING\nlm=modelMatrix*instanceMatrix;\n#endif\nvLW=(lm*vec4(transformed,1.)).xyz;vLN=normalize(mat3(lm)*objectNormal);}');
  sh.fragmentShader='uniform vec3 uLP[8];uniform float uLOn;varying vec3 vLW;varying vec3 vLN;\n'+sh.fragmentShader.replace('#include <dithering_fragment>','if(uLOn>.5){vec3 la=vec3(0.);for(int i=0;i<8;i++){vec3 L=uLP[i];float dp=L.y-vLW.y;if(dp<=.1)continue;float rr=dp*.5;float f=1.-smoothstep(rr*.55,rr,length(vLW.xz-L.xz));la+=vec3(1.,.84,.6)*f*(.2+.8*max(vLN.y,0.))*(.55+.45*(1.-dp/7.));}gl_FragColor.rgb+=la*(gl_FragColor.rgb*.6+.18);}\n#include <dithering_fragment>')};m.customProgramCacheKey=()=>'lampLit';m.needsUpdate=true;return m}
function lampLitTick(){const on=FULL&&!!gfx.optl&&!GPU;LAMPU.uLOn.value=on?1:0;if(!on)return;G.llT=(G.llT||0)-1;if(G.llT>0)return;G.llT=6;const pp=pp2(),c=[];for(const l of lampsPos){const x=l[0]+l[2]*.8,z=l[1]+l[3]*.8,d=Math.abs(x-pp.x)+Math.abs(z-pp.y);if(d<120)c.push([d,x,z])}c.sort((a,b)=>a[0]-b[0]);for(let i=0;i<8;i++){const q=c[i];LAMPU.uLP.value[i].set(q?q[1]:0,q?6.9:-99,q?q[2]:0)}}
function carMesh(col,kind){
 const g=new THREE.Group(),sh=new THREE.Group();g.add(sh);
 const body=new THREE.Mesh(G.body,paintM(kind==='police'?0xeeeef4:col));body.position.y=.76;body.castShadow=true;sh.add(body);
 const cab=new THREE.Mesh(G.cab,kind==='police'?paintM(0x14142a):glassM);cab.position.set(0,1.42,-.25);cab.castShadow=true;sh.add(cab);
 if(kind==='police'){const w=new THREE.Mesh(G.cab,glassM);w.scale.set(1.01,.7,1.01);w.position.set(0,1.4,-.25);sh.add(w);const r=new THREE.Mesh(G.bar,sirR),b=new THREE.Mesh(G.bar,sirB);r.position.set(-.34,1.84,-.25);b.position.set(.34,1.84,-.25);sh.add(r,b);g.userData.bar=[r,b]}
 if(kind==='player'){const s=new THREE.Mesh(G.spoiler,paintM(0x14081a));s.position.set(0,1.3,-2.1);sh.add(s);const gl=new THREE.Mesh(G.glow,glowM);gl.position.y=.06;g.add(gl)}
 for(const x of[-.64,.64]){const h=new THREE.Mesh(G.lamp,headM);h.position.set(x,.86,2.26);sh.add(h);const t=new THREE.Mesh(G.lamp,tailM);t.position.set(x,.9,-2.26);sh.add(t)}
 const wh=[];for(const[x,z]of[[-1.02,1.45],[1.02,1.45],[-1.02,-1.45],[1.02,-1.45]]){const w=new THREE.Mesh(G.wheel,wheelM);w.position.set(x,.4,z);w.rotation.order='YXZ';w.add(new THREE.Mesh(G.rim,G.rimM),new THREE.Mesh(G.hub,G.trimM));g.add(w);wh.push(w)}
 for(const z of[2.24,-2.24]){const b=new THREE.Mesh(G.bumper,G.trimM);b.position.set(0,.48,z);sh.add(b);const pl=new THREE.Mesh(G.plate,G.plateM);pl.position.set(0,.55,z+(z>0?.17:-.17));sh.add(pl)}
 const gr=new THREE.Mesh(G.grille,G.trimM);gr.position.set(0,.74,2.27);sh.add(gr);
 const mir=[];for(const x of[-1.1,1.1]){const mi=new THREE.Mesh(G.mirror,kind==='police'?paintM(0x14142a):paintM(col));mi.position.set(x,1.18,.62);sh.add(mi);mir.push(mi)}
 if(kind==='civ'){const dt=new THREE.Mesh(G.torso,pedMat(SHIRT[Math.random()*SHIRT.length|0]));dt.position.set(-.42,.82,-.3);const dh=new THREE.Mesh(G.head,pedMat(SKIN[Math.random()*4|0]));dh.position.set(-.42,1.36,-.3);sh.add(dt,dh)}
 // junta pecas paradas do mesmo material (farois, lanternas, para-choques, placas, retrovisores): mesmo visual, menos chamadas de desenho
 const mg=mergeSh(sh,g.userData.bar||[]);g.userData.wh=wh;g.userData.sh=sh;g.userData.body=mg.get(body)||body;g.userData.mir=mir.map(m=>mg.get(m)||m);return g;
}
const MGC=new Map();
function mergeSh(sh,keep){const by=new Map(),out=new Map();for(const c of sh.children){if(!c.isMesh||c.children.length||keep.includes(c))continue;let a=by.get(c.material);if(!a)by.set(c.material,a=[]);a.push(c)}
 for(const[mat,a]of by){if(a.length<2)continue;let key='';for(const m of a){m.updateMatrix();const e=m.matrix.elements;key+=m.geometry.uuid+e[12].toFixed(3)+e[13].toFixed(3)+e[14].toFixed(3)+e[0].toFixed(2)+e[5].toFixed(2)+'|'}
  const hit=MGC.get(key);if(hit){const mm=new THREE.Mesh(hit,mat);mm.castShadow=a.some(m=>m.castShadow);mm.receiveShadow=a.some(m=>m.receiveShadow);a.forEach(m=>{sh.remove(m);out.set(m,mm)});sh.add(mm);continue}
  const gs=a.map(m=>{m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);return q});
  const nm=Object.keys(gs[0].attributes).filter(n=>gs.every(q=>q.attributes[n]));gs.forEach(q=>{for(const n of Object.keys(q.attributes))if(!nm.includes(n))q.deleteAttribute(n);q.morphAttributes={};q.clearGroups()});
  let geo=null;try{geo=mergeGeometries(gs,false)}catch(e){geo=null}gs.forEach(q=>q.dispose());if(!geo)continue;MGC.set(key,geo);
  const mm=new THREE.Mesh(geo,mat);mm.castShadow=a.some(m=>m.castShadow);mm.receiveShadow=a.some(m=>m.receiveShadow);a.forEach(m=>{sh.remove(m);out.set(m,mm)});sh.add(mm)}
 return out}
// moto original: quadro, tanque, banco, guidao, farol e lanterna (geometria propria)
// translacao que mantem o eixo traseiro (y .38, z -.72) parado quando a moto empina 'a' radianos
function bikeT(a){const c=Math.cos(a),s=Math.sin(a);return[.38-(.38*c-.72*s),-.72-(-.38*s-.72*c)]}
function bikeMesh(col,rider){
 const g=new THREE.Group(),sh=new THREE.Group();g.add(sh);g.rotation.order='YXZ';const pm=paintM(col);
 const box=(w,h,d,x,y,z,m,rx)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;o.castShadow=true;sh.add(o);return o};
 if(!G.bw){G.bw=new THREE.TorusGeometry(.3,.085,8,20).rotateY(PI/2);G.bhub=new THREE.CylinderGeometry(.12,.12,.14,12).rotateZ(PI/2)}
 const wh=[];for(const z of[.72,-.72]){const w=new THREE.Group();w.position.set(0,.38,z);w.rotation.order='YXZ';const t=new THREE.Mesh(G.bw,wheelM);t.castShadow=true;w.add(t,new THREE.Mesh(G.bhub,G.trimM));g.add(w);wh.push(w)}
 box(.12,.08,1.3,0,.62,0,G.trimM,-.25);box(.1,.7,.1,0,.72,.62,G.trimM,-.35);// quadro e garfo
 box(.36,.26,.6,0,.92,.22,pm);box(.3,.12,.62,0,.92,-.28,paintM(0x15121a));box(.34,.2,.42,0,.78,-.62,pm,-.2);// tanque, banco, rabeta
 box(.7,.05,.05,0,1.12,.62,G.trimM);box(.26,.3,.3,0,.88,.86,pm,-.3);// guidao e carenagem
 const hl=new THREE.Mesh(G.lamp,headM);hl.scale.set(.5,1.3,1);hl.position.set(0,.9,1.02);sh.add(hl);const tl=new THREE.Mesh(G.lamp,tailM);tl.scale.set(.45,1,1);tl.position.set(0,.84,-.86);sh.add(tl);
 box(.1,.1,.5,.16,.42,-.4,G.trimM);// escapamento
 if(rider){const dt=new THREE.Mesh(G.torso,pedMat(SHIRT[Math.random()*SHIRT.length|0]));dt.position.set(0,1.32,-.12);dt.rotation.x=.35;const dh=new THREE.Mesh(G.head,pedMat(0x15121a));dh.position.set(0,1.78,.05);sh.add(dt,dh)}
 g.userData.wh=wh;g.userData.sh=sh;g.userData.body=sh.children[2];g.userData.bike=1;return g}
class Veh{
 constructor(m,max,acc){this.id=nextId++;this.m=m;this.p=new THREE.Vector2();this.v=new THREE.Vector2();this.yaw=0;this.steer=0;this.max=max;this.acc=acc;this.spin=0;this.roll=0;this.stuck=0;this.rev=0;this.path=[];this.pt=0;this.cs=[1.25,0,-1.25];this.cr=[1.04,1.08,1.04];this.wp=0;this.pv=0;this.lean=0}
 setBike(){this.bike=1;this.cs=[.62,-.62];this.cr=[.48,.48];return this}
 get fx(){return Math.sin(this.yaw)}get fz(){return Math.cos(this.yaw)}
 fwd(){return this.v.x*this.fx+this.v.y*this.fz}
 step(dt,thr,brk,str,hb){
  const fx=this.fx,fz=this.fz,rx=-fz,rz=fx;let vf=this.v.x*fx+this.v.y*fz,vl=this.v.x*rx+this.v.y*rz;
  if(thr>0&&vf<this.max)vf+=thr*this.acc*dt*(1-Math.max(0,vf)/this.max*.6);
  if(brk>0){if(vf>.5)vf-=brk*32*dt;else vf=Math.max(-13,vf-brk*12*dt)}
  if(thr<=0&&brk<=0)vf-=vf*.5*dt+Math.sign(vf)*Math.min(Math.abs(vf),1.5*dt);
  if(hb){vf-=Math.sign(vf)*Math.min(Math.abs(vf),9*dt)+vf*.6*dt}// freio de mao: trava a traseira, perde velocidade e derrapa
  vl*=Math.exp(-(hb?.9:9)*dt);
  this.steer+=(str-this.steer)*Math.min(1,dt*8);
  const sp=Math.abs(vf),sf=Math.min(1,sp/4)*(1-Math.min(.55,sp/90));
  this.yaw-=this.steer*sf*(hb?3.4:2.1)*dt*Math.sign(vf||1);if(hb&&sp>8)this.skid=(this.skid||0)+dt;
  const nfx=Math.sin(this.yaw),nfz=Math.cos(this.yaw);
  this.v.set(nfx*vf+(-nfz)*vl,nfz*vf+nfx*vl);
  // sub-passos: em alta velocidade o carro anda no maximo 0,45 m por teste, entao nao atravessa muro fino
  let imp=0;const V=Math.hypot(this.v.x,this.v.y),GH=this.ghost&&(this!==player||V>=278);// carro do jogador: so atravessa as coisas a partir de 1000 km/h
  const nsub=GH?1:Math.min(V<280?60:12,Math.max(1,Math.ceil(V*dt/.45)));
  for(let k=0;k<nsub;k++){this.p.x+=this.v.x*dt/nsub;this.p.y+=this.v.y*dt/nsub;
  if(!GH)for(let ci=0;ci<this.cs.length;ci++){const s=this.cs[ci],c={x:this.p.x+nfx*s,z:this.p.y+nfz*s},ox=c.x,oz=c.z;const h=collide(c,this.cr[ci]);
   if(h){this.p.x+=c.x-ox;this.p.y+=c.z-oz;const vn=this.v.x*h.nx+this.v.y*h.nz;if(vn<0){if(h.barr)this.barrImp=Math.max(this.barrImp||0,-vn);this.v.x-=1.35*vn*h.nx;this.v.y-=1.35*vn*h.nz;imp=Math.max(imp,-vn)}}}}
  this.spin+=vf*dt/.4;this.roll+=((-vl*.03-this.steer*sp*.0025)-this.roll)*Math.min(1,dt*6);
  return imp;
 }
 sync(){const m=this.m;
  if(this.bike){const sp=Math.abs(this.fwd());this.lean+=(clamp(-this.steer*sp/22,-.62,.62)*(this.wp>.1?.3:1)-this.lean)*.2;
   // empinar: gira em volta do eixo traseiro
   if(this.fallen)this.lean=PI/2.3;const a=this.wp,[ty,tz]=bikeT(a);m.position.set(this.p.x+Math.sin(this.yaw)*tz,ty,this.p.y+Math.cos(this.yaw)*tz);m.rotation.set(-a,this.yaw,this.lean);
   const wh=m.userData.wh;wh[0].rotation.x=this.spin;wh[1].rotation.x=this.spin;wh[0].rotation.y=-this.steer*.35;return}
  m.position.set(this.p.x,0,this.p.y);m.rotation.y=this.yaw;const wh=m.userData.wh;wh.forEach((w,i)=>{w.rotation.x=this.spin;w.rotation.y=i<2?-this.steer*.45:0});m.userData.sh.rotation.z=this.roll}
}
const circles=(x,z,yaw)=>{const fx=Math.sin(yaw)*1.3,fz=Math.cos(yaw)*1.3;return[x+fx,z+fz,x-fx,z-fz]};

/* ---------- transito ---------- */
const TCOL=[0x24d6c8,0xffd23f,0xe9e6f5,0xff7a2f,0x8b5cff,0x3dff8b,0xff4560,0x3a8bff,0x222233,0xc0c0cc];
const nodeP=(i,j)=>[i*CELL,j*CELL];
function nbrs(i,j){const a=[];if(i>0)a.push([i-1,j]);if(i<NX)a.push([i+1,j]);if(j>0)a.push([i,j-1]);if(j<NZ)a.push([i,j+1]);return a}
function spawnTraffic(near){
 {const q=pp2(),mg=modNavAt(q.x,q.y,140);if(mg&&mg.car.p.length>1)return spawnTrafficMod(near,mg.car);if(MODCITY)return null}
 let a,b;
 const pp=pp2(),R0=spawnR(),kk=Math.ceil(R0/CELL)+1,ci=Math.round(pp.x/CELL),cj=Math.round(pp.y/CELL);let ok=false,s0=0;
 for(let tries=0;tries<40;tries++){a=[clamp(ci+(Math.random()*(2*kk+1)|0)-kk,0,NX),clamp(cj+(Math.random()*(2*kk+1)|0)-kk,0,NZ)];const ns=nbrs(...a);b=ns[Math.random()*ns.length|0];s0=rnd(5,CELL-5);
  const A=nodeP(...a),Bp=nodeP(...b),x=A[0]+(Bp[0]-A[0])/CELL*s0,z=A[1]+(Bp[1]-A[1])/CELL*s0,d=Math.hypot(x-pp.x,z-pp.y);
  if(near===2?d<R0&&d>28:d<R0&&d>R0*.5&&(tries>25||!inView(x,z,4))){ok=true;break}}
 if(!ok&&near!==2)return null;
 const t={id:nextId++,r:null,bike:Math.random()<.16,col:TCOL[Math.random()*TCOL.length|0],a,b,s:s0,sp:0,max:rnd(9,14),kx:0,kz:0,kvx:0,kvz:0,stun:0,x:0,z:0,yaw:0,ry:null,spin:0};trafficPos(t);t.ry=t.yaw;t.x=t.lx;t.z=t.lz;t.init=1;t.sim=true;modTrafPick(t);traffic.push(t);return t;
}
function trafficPos(t){let A,Bp,lo=LANEOFF;if(t.g){A=t.g.p[t.a];Bp=t.g.p[t.b];lo=t.g.lo;t.L=Math.hypot(Bp[0]-A[0],Bp[1]-A[1])||1}else{A=nodeP(...t.a);Bp=nodeP(...t.b)}const dx=Math.sign(Bp[0]-A[0]),dz=Math.sign(Bp[1]-A[1]);t.lx=A[0]+dx*t.s+(-dz)*lo;t.lz=A[1]+dz*t.s+dx*lo;t.yaw=Math.atan2(dx,dz);t.dx=dx;t.dz=dz}
const TG=new Map(),tgk=(x,z)=>(Math.floor(x/12)+2000)*8192+Math.floor(z/12)+2000;
function tgridBuild(){TG.clear();for(const t of traffic){if(!t.sim)continue;const k=tgk(t.x,t.z);let a=TG.get(k);if(!a)TG.set(k,a=[]);a.push(t)}}
function tgridNear(x,z,f){const i=Math.floor(x/12),j=Math.floor(z/12);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=TG.get((i+a+2000)*8192+j+b+2000);if(l)for(const t of l)f(t)}}
function updTraffic(dt){
 const pp=pp2();tgridBuild();
 for(const t of traffic){
  if(t.net){netCarTick(t,dt,pp);continue}
  const dd=Math.hypot(t.x-pp.x,t.z-pp.y);t.dd=dd;
  // fora do raio de simulacao: sem colisao e sem IA. so anda no trilho se estiver na tela, senao fica parado (so a posicao)
  if(dd>SIMR){t.sim=false;if(t.vis){t.s+=t.sp*dt;if(t.s>=(t.g?t.L:CELL))advNode(t);trafficPos(t);t.x=t.lx+t.kx;t.z=t.lz+t.kz;t.ry=t.yaw;t.spin+=t.sp*dt/.4}continue}
  t.sim=true;
  if(t.stun>0){t.stun-=dt;t.sp=0}
  else{
   let tgt=t.max;
   tgridNear(t.x+t.dx*6,t.z+t.dz*6,o=>{if(o===t)return;const ddx=o.x-t.x,ddz=o.z-t.z,ahead=ddx*t.dx+ddz*t.dz,side=Math.abs(ddx*-t.dz+ddz*t.dx);if(ahead>0&&ahead<11&&side<2.4){tgt=Math.min(tgt,(ahead-6)*1.5)}});
   const obs=[];if(inCar)obs.push([player.p.x,player.p.y]);else obs.push([foot.p.x,foot.p.y]);for(const c of police)obs.push([c.p.x,c.p.y]);for(const c of parked)obs.push([c.p.x,c.p.y]);
   for(const[ox,oz]of obs){const ddx=ox-t.x,ddz=oz-t.z,ahead=ddx*t.dx+ddz*t.dz,side=Math.abs(ddx*-t.dz+ddz*t.dx);if(ahead>0&&ahead<12&&side<2.6)tgt=Math.min(tgt,(ahead-6)*1.4)}
   tgt=Math.max(0,tgt);t.sp+=(tgt-t.sp)*Math.min(1,dt*(tgt<t.sp?4:1.2));
   t.s+=t.sp*dt;
   if(t.s>=(t.g?t.L:CELL))advNode(t);
  }
  trafficPos(t);
  t.kx+=t.kvx*dt;t.kz+=t.kvz*dt;t.kvx*=Math.exp(-3*dt);t.kvz*=Math.exp(-3*dt);if(t.stun<=0){t.kx*=Math.exp(-1.2*dt);t.kz*=Math.exp(-1.2*dt)}
  const nx=t.lx+t.kx,nz=t.lz+t.kz;t.x+=(nx-t.x)*Math.min(1,dt*7);t.z+=(nz-t.z)*Math.min(1,dt*7);if(!t.init){t.x=nx;t.z=nz;t.init=1}
  t.ry+=wrapA(t.yaw-t.ry)*Math.min(1,dt*6);t.spin+=t.sp*dt/.4;
  t.dd=Math.hypot(t.x-pp.x,t.z-pp.y);
 }
}
function advNode(t){if(t.g){const L=t.L||CELL,pa=t.a,g=t.g,ns=g.n[t.b].filter(x=>x!==pa);t.a=t.b;t.b=ns.length?ns[Math.random()*ns.length|0]:pa;t.s-=L;if(t.s<0)t.s=0;return}const ns=nbrs(...t.b).filter(n=>n[0]!==t.a[0]||n[1]!==t.a[1]);t.a=t.b;t.b=ns.length?ns[Math.random()*ns.length|0]:t.a;t.s-=CELL;if(t.b===t.a){t.b=nbrs(...t.a)[0]}}
/* ---------- raio de simulacao: so existe/calcula o que esta perto ---------- */
function spawnR(){return Math.min(SIMR,360)}
function popTarget(){const r=spawnR(),a=PI*r*r*.025;return{t:Math.round(clamp(a/14,10,300)*TD),w:Math.round(clamp(a/6,24,600)*PD),g:Math.round(clamp(a/40,4,100)*PD)}}
let popT=0;
function maintain(dt){popT-=dt;if(popT>0)return;popT=.25;
 const pp=pp2(),T=popTarget(),gone=d=>d>SIMR+150,out=(d,vis)=>d>SIMR+20&&!vis;
 for(let i=traffic.length-1;i>=0;i--){const t=traffic[i];if(t.net)continue;const d=Math.hypot(t.x-pp.x,t.z-pp.y);if(gone(d)||out(d,t.vis)||traffic.length>T.t+12&&d>SIMR*.7&&!t.vis){trDrop(t);if(t.r){t.r.visible=false;(t.bike?BRIGS:CRIGS).push(t.r);t.r=null}traffic.splice(i,1)}}
 let w=0;const gids=new Set();
 for(let i=peds.length-1;i>=0;i--){const o=peds[i];if(o.net)continue;if(o.dead){const d=Math.hypot(o.p.x-pp.x,o.p.y-pp.y);o.deadT=(o.deadT||0)+.25;if(o.deadT>45&&!o.vis||d>SIMR+60){if(o.r){o.r.m.visible=false;RIGS.push(o.r);o.r=null}peds.splice(i,1)}continue}
  if(o.perm||o.cop||o.guard||o.state==='down')continue;if(o.fixed&&!o.home)continue;
  const d=Math.hypot(o.p.x-pp.x,o.p.y-pp.y);if(gone(d)||out(d,o.vis)){if(o.r){o.r.m.visible=false;RIGS.push(o.r);o.r=null}peds.splice(i,1);continue}
  if(o.home)gids.add(o.gid);else w++}
 if(!NET.g){for(let n=0;n<8&&traffic.length<T.t;n++)if(!spawnTraffic(1))break;
 for(let n=0;n<10&&w<T.w;n++,w++)if(!spawnPed(1))break;
 if(gids.size<T.g)spawnGroup(1);if(gids.size<T.g-1)spawnGroup(1)}
 if(FULL){const PK=Math.round(T.t*.22);let pc=0;for(let i=parked.length-1;i>=0;i--){const o=parked[i];if(!o.pk)continue;const d=Math.hypot(o.p.x-pp.x,o.p.y-pp.y);if(gone(d)||out(d,o.inV)){parked.splice(i,1);continue}pc++}
  for(let n=0;n<4&&pc<PK;n++,pc++)if(!spawnParked(0))break}
 ST.sim=SIMR;
}

/* ---------- multiplayer: o HOST simula carros e NPCs, o convidado so espelha (mesmo lugar nos dois) ---------- */
const NET={g:false,cars:new Map(),peds:new Map(),ev:null,lt:0};
function netSpec(){let th=navigator.hardwareConcurrency||4,mem=navigator.deviceMemory||4,gpu='';try{const c=JSON.parse(localStorage.getItem('rotaNeon.cpu')||'null');if(c&&c.t)th=+c.t}catch(e){}
 try{const gl=renderer.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');gpu=String(x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))}catch(e){}
 const g=gpu.toLowerCase();let tier=2;if(/rtx|rx ?[5-9]\d{3}|radeon pro|apple m\d|arc a/.test(g))tier=6;else if(/gtx|rx ?\d{3}|radeon(?! graphics)|quadro/.test(g))tier=4;else if(/iris|radeon graphics|vega|adreno \(tm\) 7|adreno 7|mali-g7|xclipse/.test(g))tier=3;else if(/swiftshader|llvmpipe|software|hd graphics [2-4]|ironlake|mali-[t4]|adreno [3-5]/.test(g))tier=1;
 return{sc:tier*100+Math.min(64,th)*4+Math.min(32,mem),gpu:gpu.slice(0,80),th,mem}}
// tempo de TRABALHO do frame (CPU + envio pro render), mediana; so conta quando ta parado num lugar calmo
const NMS=new Float32Array(512),NMT=new Float64Array(512),NMC=new Uint8Array(512);let nmI=0,nmCalm=1,nmK=0;
function netMs(iv,wk){if(++nmK>=10){nmK=0;const pp=pp2(),sp=inCar?Math.abs(player.fwd()):(foot.vel?foot.vel.length():0);let n=0;if(sp<1){for(const t of traffic)if(Math.abs(t.x-pp.x)<80&&Math.abs(t.z-pp.y)<80)n++;for(const o of peds)if(Math.abs(o.p.x-pp.x)<60&&Math.abs(o.p.y-pp.y)<60)n++}nmCalm=sp<1&&n<18?1:0}
 const k=nmI++&511;NMS[k]=wk;NMT[k]=performance.now();NMC[k]=nmCalm}
// mediana dos ultimos 2 s (sem pico) + se ficou parado num lugar calmo nesses 2 s
function netMed(){const now=performance.now(),a=[];let c=0;for(let i=0;i<512;i++)if(now-NMT[i]<2000){a.push(NMS[i]);c+=NMC[i]}a.sort((x,y)=>x-y);return{ms:a.length?Math.round(a[a.length>>1]*100)/100:0,calm:a.length>=15&&c>=a.length*.9}}
function netSnap(gx,gz){const c=[],p=[];for(const t of traffic){if(t.net||Math.hypot(t.x-gx,t.z-gz)>280)continue;c.push([t.id,Math.round(t.x*10)/10,Math.round(t.z*10)/10,Math.round(t.ry*100)/100,t.col,t.bike?1:0,Math.round(t.sp*10)/10])}
 for(const o of peds){if(o.net||o.cop||o.dead||o.perm||o.guard||o.kid||o.state==='down'||Math.hypot(o.p.x-gx,o.p.y-gz)>170)continue;p.push([o.id,Math.round(o.p.x*10)/10,Math.round(o.p.y*10)/10,Math.round(o.yaw*100)/100,o.shirt,o.pants,o.skin,o.hairC==null?-1:o.hairC,o.state==='walk'?Math.round((o.sp||1.4)*10)/10:0])}
 return{c,p}}
function netGuest(on){if(on===NET.g)return;NET.g=on;
 for(let i=traffic.length-1;i>=0;i--){const t=traffic[i];if(on?!t.net:t.net){trDrop(t);if(t.r){t.r.visible=false;(t.bike?BRIGS:CRIGS).push(t.r);t.r=null}traffic.splice(i,1)}}
 for(let i=peds.length-1;i>=0;i--){const o=peds[i];if(o.cop||o.perm||o.guard||o.kid||o.dead||o.state==='down')continue;if(on?!o.net:o.net){if(o.r){o.r.m.visible=false;RIGS.push(o.r);o.r=null}peds.splice(i,1)}}
 NET.cars.clear();NET.peds.clear();popT=0}
function netApply(o){if(!NET.g)netGuest(true);const now=performance.now(),seen=new Set();
 for(const a of o.c||[]){const id=a[0];seen.add('c'+id);let t=NET.cars.get(id);if(!t){t={id:nextId++,nid:id,net:1,r:null,bike:!!a[5],col:a[4],a:[0,0],b:[0,0],s:0,sp:a[6],max:12,kx:0,kz:0,kvx:0,kvz:0,stun:0,x:a[1],z:a[2],yaw:a[3],ry:a[3],spin:0,dx:Math.sin(a[3]),dz:Math.cos(a[3]),init:1,sim:true,lx:a[1],lz:a[2],L:CELL};NET.cars.set(id,t);traffic.push(t)}
  t.tx=a[1];t.tz=a[2];t.ty=a[3];t.sp=a[6];t.dx=Math.sin(a[3]);t.dz=Math.cos(a[3]);t.nt=now}
 for(const a of o.p||[]){const id=a[0];let q=NET.peds.get(id);if(!q){q=makePed(a[4],a[5]);q.skin=a[6];q.hairC=a[7]<0?null:a[7];q.nid=id;q.net=1;q.p.set(a[1],a[2]);q.yaw=a[3];q.state='walk';NET.peds.set(id,q);peds.push(q)}
  q.tx=a[1];q.tz=a[2];q.ty=a[3];q.nsp=a[8];q.nt=now}
 for(const[id,t]of NET.cars)if(now-t.nt>1500){const i=traffic.indexOf(t);if(i>=0){trDrop(t);if(t.r){t.r.visible=false;(t.bike?BRIGS:CRIGS).push(t.r);t.r=null}traffic.splice(i,1)}NET.cars.delete(id)}
 for(const[id,q]of NET.peds)if(now-q.nt>1500){const i=peds.indexOf(q);if(i>=0){if(q.r){q.r.m.visible=false;RIGS.push(q.r);q.r=null}peds.splice(i,1)}NET.peds.delete(id)}}
function netCarTick(t,dt,pp){const ex=t.tx+t.dx*t.sp*.06,ez=t.tz+t.dz*t.sp*.06,k=Math.min(1,dt*8);t.x+=(ex-t.x)*k;t.z+=(ez-t.z)*k;if(Math.hypot(ex-t.x,ez-t.z)>25){t.x=ex;t.z=ez}t.ry+=wrapA(t.ty-t.ry)*Math.min(1,dt*8);t.yaw=t.ty;t.lx=t.x;t.lz=t.z;t.spin+=t.sp*dt/.4;t.dd=Math.hypot(t.x-pp.x,t.z-pp.y);t.sim=t.dd<SIMR}
function netPedTick(o,dt){const k=Math.min(1,dt*8);o.p.x+=(o.tx-o.p.x)*k;o.p.y+=(o.tz-o.p.y)*k;if(Math.hypot(o.tx-o.p.x,o.tz-o.p.y)>15)o.p.set(o.tx,o.tz);o.yaw+=wrapA(o.ty-o.yaw)*Math.min(1,dt*8);animPed(o,o.nsp||0,dt);o.sim=true;
 if(inCar){const sp=player.v.length();if(sp>4){const cc=circles(player.p.x,player.p.y,player.yaw);for(let k2=0;k2<4;k2+=2)if(Math.hypot(o.p.x-cc[k2],o.p.y-cc[k2+1])<1.6){NET.ev&&NET.ev({k:'kp',id:o.nid,vx:player.v.x,vz:player.v.y});NET.peds.delete(o.nid);o.net=0;o.wg=null;o.li=Math.min(NX-1,nearestNode(o.p.x,o.p.y)[0]);o.lj=Math.min(NZ-1,nearestNode(o.p.x,o.p.y)[1]);o.s=0;o.dir=1;o.sp=1.4;knockPed(o,player.v.x,player.v.y,1);break}}}}
function netEvent(o){if(o.k==='tk'){const i=traffic.findIndex(t=>t.id===o.id);if(i>=0){const t=traffic[i];trDrop(t);if(t.r){t.r.visible=false;(t.bike?BRIGS:CRIGS).push(t.r);t.r=null}traffic.splice(i,1)}}
 else if(o.k==='kp'){const q=peds.find(x=>x.id===o.id);if(q&&q.state!=='down')knockPed(q,o.vx,o.vz,0)}}

/* ---------- render remoto: o host desenha a visao de um jogador lento (>=800 ms por frame) e manda como video ---------- */
let RVC=null;
function rView(cp,w,h,out){if(!RVC)RVC=new THREE.PerspectiveCamera(60,16/9,.1,1000);RVC.fov=cp.f||60;RVC.aspect=w/h;RVC.far=camera.far;RVC.position.fromArray(cp.p);RVC.quaternion.fromArray(cp.q);RVC.updateProjectionMatrix();RVC.updateMatrixWorld();
 const pr=renderer.getPixelRatio(),cw=renderer.domElement.width,ch=renderer.domElement.height,vw=Math.min(w,cw),vh=Math.min(h,ch);renderer.setRenderTarget(null);renderer.setScissorTest(true);renderer.setScissor(0,0,vw/pr,vh/pr);renderer.setViewport(0,0,vw/pr,vh/pr);renderer.render(scene,RVC);
 out.drawImage(renderer.domElement,0,ch-vh,vw,vh,0,0,w,h);renderer.setScissorTest(false);renderer.setViewport(0,0,cw/pr,ch/pr);G.blindC=0}
/* ---------- skins dos irmaos (multiplayer): so muda roupa e corte de cabelo ---------- */
// corte: [escala x, y, z, sobe, frente/tras]
const HCUT=[[1,1,1,0,0],[1.02,.45,1.02,-.02,0],[1,1.7,1.05,.03,.01],[1.08,1.15,1.4,0,-.035],[.42,1.85,1.12,.03,0],[1.28,1.4,1.28,.02,0],[1.05,1,1.18,0,.025],[1,.72,1,-.01,0],[1.15,1.25,1.55,.01,-.05],[.9,1.35,.95,.02,.02]];
const SKINS=[{s:0xff3ec8,p:0x2a1a40,h:0x120a06,c:0},{s:0x3cf0ff,p:0x1a1a2a,h:0x3a2010,c:1},{s:0xffe14a,p:0x2a3a6a,h:0x120a06,c:2},{s:0x7dff5c,p:0x222222,h:0x6a4020,c:3},{s:0xff8a3c,p:0x3a2a1a,h:0x101010,c:4},
 {s:0xb56cff,p:0x1a1a2a,h:0x120a06,c:5},{s:0xffffff,p:0x2a3a6a,h:0xd8b060,c:6},{s:0xe04040,p:0x101010,h:0x101010,c:7},{s:0x2a2a3a,p:0x5a5a6a,h:0x3a2010,c:8},{s:0x22d3a0,p:0x3a1a40,h:0x8a2020,c:9}];
function skinApply(o,k){const S=SKINS[k|0]||SKINS[0];o.shirt=S.s;o.pants=S.p;o.hairC=S.h;o.cut=S.c;o.skin=0xc58c6a;o.sk=k|0}
function setSkin(k){try{localStorage.setItem('rotaNeon.skin',String(k|0))}catch(e){}if(foot&&foot.r){skinApply(foot,k);dressRig(foot.r,foot)}}
// jogador remoto a pe = um NPC "fixo" com a skin dele (usa os rigs normais, anima pela velocidade)
function remPed(k){const o=makePed(0,0);skinApply(o,k);o.perm=true;o.rp=1;o.state='walk';o.mood='happy';peds.push(o);return o}
function remPedDel(o){const i=peds.indexOf(o);if(i>=0){if(o.r&&o.r!==foot.r){o.r.m.visible=false;RIGS.push(o.r);o.r=null}peds.splice(i,1)}}
/* ---------- pedestres ---------- */
const SHIRT=[0xff3ec8,0x3cf0ff,0xffe14a,0xffffff,0x7dff5c,0xff8a3c,0xb56cff,0x2a2a3a,0xe04040];
function pedMat(c){if(!pedMats[c])pedMats[c]=M({color:c,roughness:.85});return pedMats[c]}
const SKIN=[0xf0c8a8,0xc58c6a,0x8d5a3c,0x5a3826];
const HAIRC=[0x1a1008,0x3a2010,0x6a4020,0xd8b060,0x101010,0x8a2020];
function makePed(shirt,pants,cop){
 return{id:nextId++,shirt,pants,skin:SKIN[Math.random()*4|0],hairC:cop?null:(Math.random()<.85?HAIRC[Math.random()*HAIRC.length|0]:null),r:null,blink:rnd(1,4),expr:'calm',mood:Math.random()<.4?'happy':'calm',talkPh:rnd(0,6),tt:rnd(1,4),talk:false,cop:!!cop,
  p:new THREE.Vector2(),yaw:0,ph:0,amp:0,armL:null,armR:null,legL:null,legR:null,sit:0,bodyRx:0,hy:0,vx:0,vz:0,state:'walk',t:0,y:0,vy:0,d:0,vis:false};
}
function makeRig(){const R=makeRig0();ALLR.push(R);return R}
function makeRig0(){
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);const dm=skinM;
 const lL=new THREE.Mesh(G.leg,dm),lR=new THREE.Mesh(G.leg,dm);lL.position.set(-.13,.86,0);lR.position.set(.13,.86,0);
 const to=new THREE.Mesh(G.torso,dm);to.position.y=1.22;to.castShadow=true;
 const hd=new THREE.Mesh(G.head,dm);hd.position.y=1.74;hd.castShadow=true;
 const face=new THREE.Group();hd.add(face);
 const wL=new THREE.Mesh(G.sclera,G.whiteM),wR=new THREE.Mesh(G.sclera,G.whiteM);wL.position.set(-.06,.025,.138);wR.position.set(.06,.025,.138);
 const eL=new THREE.Mesh(G.eye,G.eyeM),eR=new THREE.Mesh(G.eye,G.eyeM);eL.position.set(-.06,.025,.168);eR.position.set(.06,.025,.168);
 const lidL=new THREE.Mesh(G.lid,dm),lidR=new THREE.Mesh(G.lid,dm);lidL.position.set(-.06,.07,.16);lidR.position.set(.06,.07,.16);
 const bL=new THREE.Mesh(G.brow,G.browM),bR=new THREE.Mesh(G.brow,G.browM);bL.position.set(-.06,.085,.158);bR.position.set(.06,.085,.158);
 const nose=new THREE.Mesh(G.nose,dm);nose.position.set(0,-.015,.168);
 const mo=new THREE.Mesh(G.mouth,G.mouthM);mo.position.set(0,-.075,.152);
 const earL=new THREE.Mesh(G.ear,dm),earR=new THREE.Mesh(G.ear,dm);earL.position.set(-.17,0,0);earR.position.set(.17,0,0);
 face.add(wL,wR,eL,eR,lidL,lidR,bL,bR,nose,mo);hd.add(earL,earR);
 const cap=new THREE.Mesh(G.cap,G.copM);cap.position.y=.13;const visor=new THREE.Mesh(G.visor,G.copM);visor.position.set(0,.1,.13);
 const hair=new THREE.Mesh(G.hair,dm);hair.position.y=.01;hair.rotation.x=-.25;hd.add(cap,visor,hair);
 const aL=new THREE.Mesh(G.arm,dm),aR=new THREE.Mesh(G.arm,dm);aL.position.set(-.35,1.54,0);aR.position.set(.35,1.54,0);
 const neck=new THREE.Mesh(G.neck,dm);neck.position.y=1.6;const hL=new THREE.Mesh(G.hand,dm),hR=new THREE.Mesh(G.hand,dm);hL.position.y=hR.position.y=-.67;aL.add(hL);aR.add(hR);
 const sL=new THREE.Mesh(G.shoe,G.shoeM),sR=new THREE.Mesh(G.shoe,G.shoeM);sL.position.set(0,-.82,.05);sR.position.set(0,-.82,.05);lL.add(sL);lR.add(sR);
 body.add(lL,lR,to,hd,aL,aR,neck);g.visible=false;scene.add(g);
 // orelhas e nariz (mesma pele, nao se mexem em relacao a cabeca) viram parte da cabeca: mesmo visual, 3 chamadas a menos por pessoa
 {const parts=[[hd.geometry,null],[earL.geometry,earL],[earR.geometry,earR],[nose.geometry,nose]];const gs=parts.map(([q,m])=>{const c=q.index?q.toNonIndexed():q.clone();if(m){m.updateMatrix();c.applyMatrix4(m.matrix)}return c});
  const nm=Object.keys(gs[0].attributes).filter(n=>gs.every(q=>q.attributes[n]));gs.forEach(q=>{for(const n of Object.keys(q.attributes))if(!nm.includes(n))q.deleteAttribute(n);q.morphAttributes={};q.clearGroups()});
  let mg=G.hdMg||null;if(!mg){try{mg=mergeGeometries(gs,false)}catch(e){}G.hdMg=mg}gs.forEach(q=>q.dispose());if(mg){hd.geometry=mg;hd.remove(earL,earR);face.remove(nose)}}
 return{neck,hL,hR,sL,sR,m:g,body,lL,lR,to,hd,face,wL,wR,eL,eR,lidL,lidR,bL,bR,nose,mo,earL,earR,aL,aR,cap,visor,hair};
}
// PESSOAS EM LOTE: cada parte do corpo (perna, tronco, cabeca, olho...) de TODAS as pessoas vira 1 desenho so (InstancedMesh
// com a cor por instancia). Os bonecos continuam existindo (animacao igual), so nao sao desenhados um por um (layer 1).
// Parte com material de mod (textura, pintar) continua sendo desenhada normal.
const ALLR=[],PIB=new Map();let pedWhite=null;
let carWhite=null;const KMS=new Set();
function pedFam(m){if(!m)return null;if(m===skinM||m===G.shoeM||m===G.copM)return'p';for(const k in pedMats)if(pedMats[k]===m)return'p';for(const k in paint)if(paint[k]===m)return'c';
 if(!KMS.size)for(const q of[G.eyeM,G.whiteM,G.mouthM,G.browM,glassM,headM,tailM,wheelM,G.rimM,G.trimM,G.plateM,glowM,sirR,sirB])if(q)KMS.add(q);return KMS.has(m)?'b':null}
const _pc=new THREE.Color(),_pw=new THREE.Color(1,1,1),_pmx=new THREE.Matrix4(),_pfr=new THREE.Frustum(),_psp=new THREE.Sphere();
function pedInst(){if(GPU||GL1)return;const roots=[];for(const r of ALLR)roots.push(r.m);for(const c of scene.children)if(c.userData.wh&&c.userData.sh)roots.push(c);
 const reset=m=>m.traverse(o=>{if(o.isMesh&&o.layers.mask===2)o.layers.set(0)});
 if(window.__noPI){roots.forEach(reset);for(const B of PIB.values())B.im.visible=false;return}
 if(!pedWhite){pedWhite=M({color:0xffffff,roughness:.85});carWhite=lampLit(M({color:0xffffff,roughness:.28,metalness:.65}))}
 for(const B of PIB.values())B.n=0;let nIn=0;
 const vis=o=>{for(let q=o;q;q=q.parent){if(!q.visible)return false;if(q.parent===scene)return true}return false};
 camera.updateMatrixWorld();_pfr.setFromProjectionMatrix(_pmx.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 for(const rm of roots){if(!rm.visible||rm.parent!==scene){reset(rm);continue}_psp.center.copy(rm.position);_psp.radius=8;const inV=_pfr.intersectsSphere(_psp);rm.updateMatrixWorld(true);
  rm.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const f=o.material&&!Array.isArray(o.material)&&!o.material.map&&!o.userData.mod&&!o.morphTargetInfluences?pedFam(o.material):null;if(!f){if(o.layers.mask===2)o.layers.set(0);return}
   if(o.layers.mask!==2)o.layers.set(1);if(!inV||!vis(o))return;nIn++;
   const k=o.geometry.uuid+'|'+(f==='b'?o.material.uuid:f)+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0);let B=PIB.get(k);
   if(!B||B.n>=B.cap){const cap=B?B.cap*2:64,im=new THREE.InstancedMesh(o.geometry,f==='p'?pedWhite:f==='c'?carWhite:o.material,cap);im.frustumCulled=false;im.castShadow=o.castShadow;im.receiveShadow=o.receiveShadow;im.renderOrder=o.renderOrder;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.setColorAt(0,_pw);scene.add(im);
    if(B){for(let i=0;i<B.n;i++){B.im.getMatrixAt(i,_pmx);im.setMatrixAt(i,_pmx);B.im.getColorAt(i,_pc);im.setColorAt(i,_pc)}scene.remove(B.im);B.im.dispose();B.im=im;B.cap=cap}else{B={im,n:0,cap};PIB.set(k,B)}}
   B.im.setMatrixAt(B.n,o.matrixWorld);B.im.setColorAt(B.n,f==='b'?_pw:o.material.color);B.n++})}
 let nd=0;for(const B of PIB.values()){B.im.count=B.n;B.im.visible=B.n>0;if(B.n){nd++;B.im.instanceMatrix.needsUpdate=true;B.im.instanceColor.needsUpdate=true}}window.__piStat={roots:roots.length,parts:nIn,draws:nd}}
function dressRig(r,o){const sk=pedMat(o.skin);r.lL.material=r.lR.material=pedMat(o.pants);r.to.material=r.aL.material=r.aR.material=pedMat(o.shirt);
 r.hd.material=r.neck.material=r.hL.material=r.hR.material=r.nose.material=r.earL.material=r.earR.material=r.lidL.material=r.lidR.material=sk;r.cap.visible=r.visor.visible=o.cop;r.hair.visible=!!o.hairC&&!o.cop;if(r.hair.visible)r.hair.material=pedMat(o.hairC);{const hc=HCUT[o.cut|0]||HCUT[0];r.hair.scale.set(hc[0],hc[1],hc[2]);r.hair.position.set(0,.01+hc[3],hc[4])}if(FULL&&window.__rnMods)try{modRig(r,o)}catch(e){}}
function tickFace(o,dt){o.blink-=dt;if(o.blink<-.13)o.blink=rnd(1.5,4.5);o.talkPh+=dt*14}
function poseRig(o,faceOn){
 const r=o.r;r.m.scale.setScalar(o.sc||1);r.m.position.set(o.p.x,o.y,o.p.y);r.m.rotation.y=o.yaw;const s=Math.sin(o.ph)*o.amp;
 r.lL.rotation.x=o.legL??s;r.lR.rotation.x=o.legR??-s;r.aL.rotation.x=o.armL??-s*.8;r.aR.rotation.x=o.armR??s*.8;r.body.rotation.x=o.bodyRx;r.body.position.y=o.sit;r.hd.rotation.y=o.hy;
 r.face.visible=faceOn;if(!faceOn)return;
 const ex=o.expr;let ey=o.blink<0?.1:1,mx=1,my=1,by=0,brz=0,lid=0;
 if(ex==='scared'){mx=.7;my=4.5;by=.022;brz=-.28;ey*=1.3}
 else if(ex==='angry'){brz=.4;by=-.014;mx=1.15;my=.8;lid=.012}
 else if(ex==='talk'){my=1+Math.abs(Math.sin(o.talkPh))*3.2*(Math.sin(o.talkPh*.23)>-.3?1:0)}
 else if(ex==='happy'){mx=1.45;my=1.4}
 else if(ex==='cool'){lid=.016;mx=1.2;brz=.12}
 r.eL.scale.y=r.eR.scale.y=ey;r.wL.scale.y=r.wR.scale.y=ey<.5?.2:1;r.lidL.position.y=r.lidR.position.y=.07-lid-(ey<.5?.04:0);
 r.bL.position.y=r.bR.position.y=.085+by;r.bL.rotation.z=-brz;r.bR.rotation.z=brz;r.mo.scale.set(mx,my,1);
 const look=o.look||0;r.eL.position.x=-.06+look*.012;r.eR.position.x=.06+look*.012;
}
function animPed(o,sp,dt){o.ph+=sp*dt*2.4;o.amp=Math.min(.8,sp*.12);o.armL=o.armR=null}
function ringPos(o){if(o.wg)return walkPos(o);const i=o.li,j=o.lj,x0=i*CELL+HALF+1.4,z0=j*CELL+HALF+1.4,L=CELL-ROAD-2.8,P=4*L;let s=((o.s%P)+P)%P,x,z,yaw;
 if(s<L){x=x0+s;z=z0;yaw=PI/2}else if(s<2*L){x=x0+L;z=z0+s-L;yaw=0}else if(s<3*L){x=x0+L-(s-2*L);z=z0+L;yaw=-PI/2}else{x=x0;z=z0+L-(s-3*L);yaw=PI}
 if(o.dir<0)yaw+=PI;return[x,z,yaw]}
function spawnPed(near){
 const o=makePed(SHIRT[Math.random()*SHIRT.length|0],[0x1a1a2a,0x2a3a6a,0x3a2a1a,0xdddddd][Math.random()*4|0]);
 const pp=pp2();
 o.dir=Math.random()<.5?1:-1;o.sp=rnd(1.2,1.8);if(!pedSpot(o,near))return null;const[x,z,y]=ringPos(o);o.p.set(x,z);o.yaw=y;peds.push(o);return o;
}
function idlePed(x,z,yaw,talk){const o=makePed(SHIRT[Math.random()*SHIRT.length|0],[0x1a1a2a,0x2a3a6a,0x3a2a1a,0xdddddd][Math.random()*4|0]);o.p.set(x,z);o.yaw=o.iy=yaw;o.state='idle';o.fixed=true;o.talk=talk&&Math.random()<.5;o.canTalk=talk;peds.push(o);return o}
function pedSpot(o,near){const pp=pp2(),R0=spawnR(),kk=Math.ceil(R0/CELL)+1,ci=Math.floor(pp.x/CELL),cj=Math.floor(pp.y/CELL);
 {const mg=modNavAt(pp.x,pp.y,100);if(mg&&mg.walk.p.length>1){const g=mg.walk;for(let k=0;k<40;k++){const a=Math.random()*g.p.length|0;if(!g.n[a].length)continue;o.wg=g;o.wa=a;o.wb=g.n[a][Math.random()*g.n[a].length|0];o.s=0;o.dir=1;const P=g.p[a],d=Math.hypot(P[0]-pp.x,P[1]-pp.y);if(near===2?d<R0&&d>6:d<R0&&d>R0*.35&&(k>30||!inView(P[0],P[1],2)))return true}o.wg=null;return false}if(MODCITY)return false}
 for(let k=0;k<40;k++){o.li=clamp(ci+(Math.random()*(2*kk+1)|0)-kk,0,NX-1);o.lj=clamp(cj+(Math.random()*(2*kk+1)|0)-kk,0,NZ-1);o.s=Math.random()*250;const[x,z]=ringPos(o),d=Math.hypot(x-pp.x,z-pp.y);
  if(near===2?d<R0&&d>6:d<R0&&d>R0*.45&&(k>30||!inView(x,z,2)))return true}return near===2}
let groupId=0;
function spawnGroup(near){const ref={dir:1};if(!pedSpot(ref,near))return;const[x,z]=ringPos(ref);const n=2+(Math.random()*2|0),gid=++groupId;
 for(let q=0;q<n;q++){const a=q*2*PI/n,o=idlePed(x+Math.sin(a)*.9,z+Math.cos(a)*.9,a+PI,true);o.li=ref.li;o.lj=ref.lj;o.wg=ref.wg;o.wa=ref.wa;o.wb=ref.wb;o.dir=1;o.sp=1.4;o.s=ref.s;o.home=true;o.gid=gid}}
function knockPed(o,vx,vz,byPlayer){
 if(o.state==='down'||o.kid)return;o.state='down';o.t=4.5;o.vx=vx*.6;o.vz=vz*.6;o.vy=Math.min(9,Math.hypot(vx,vz)*.35+2);o.y=0;
 H.sfx('smash');if(byPlayer){crime(1,'ped');if(FULL&&Math.hypot(vx,vz)>11&&!o.cop&&!o.guard&&!o.perm){o.dead=1;o.t=1e9;dropCash(o.p.x+vx*.3,o.p.y+vz*.3,5+(Math.random()*76|0));queueSnap('runover',.3,25)}}
}
function updPeds(dt){
 const pp=pp2();
 for(const o of peds){
  if(o.net){netPedTick(o,dt);continue}
  if(o.rp){animPed(o,o.rsp||0,dt);o.sim=true;continue}
  const dpl=Math.hypot(o.p.x-pp.x,o.p.y-pp.y);
  if(dpl>SIMR&&!o.perm&&o.state!=='down'){o.sim=false;// fora do raio: sem IA/colisao
   if(o.vis&&o.state==='walk'){o.s+=o.sp*dt*o.dir;const[x,z,y]=ringPos(o);o.p.set(x,z);o.yaw=y;animPed(o,o.sp,dt)}else if(o.vis&&o.state==='flee'){o.state='walk';o.fixed=!!o.home;o.s=nearestS(o)}continue}
  o.sim=true;
  if(o.state==='down'){o.t-=dt;o.p.x+=o.vx*dt;o.p.y+=o.vz*dt;o.vx*=Math.exp(-2*dt);o.vz*=Math.exp(-2*dt);o.vy-=20*dt;o.y=Math.max(0,o.y+o.vy*dt);
   o.bodyRx+=(-PI/2-o.bodyRx)*Math.min(1,dt*8);o.amp=0;const c={x:o.p.x,z:o.p.y};collide(c,.4);o.p.set(c.x,c.z);o.expr='scared';
   if(o.t<=0){o.bodyRx=0;o.y=0;if(o.cop){o.state='cop'}else{o.state='flee';o.t=4}}}
  else if(o.state==='cop'){o.expr='angry'}
  else{
   const danger=(wanted>0&&dpl<25)||(inCar&&dpl<10&&player.v.length()>11);
   if(danger&&o.state!=='flee'&&!o.guard&&!o.stay){o.state='flee';o.t=rnd(3.5,5)}
   if(o.state==='flee'){o.t-=dt;if(o.hop){o.vy-=20*dt;o.y=Math.max(0,o.y+o.vy*dt);if(o.y<=0&&o.vy<0){o.hop=0;o.y=0}}const dx=o.p.x-pp.x,dz=o.p.y-pp.y,d=Math.hypot(dx,dz)||1,vx=dx/d*5.5,vz=dz/d*5.5;const c={x:o.p.x+vx*dt,z:o.p.y+vz*dt};collide(c,.4);o.p.set(c.x,c.z);
    o.yaw+=wrapA(Math.atan2(vx,vz)-o.yaw)*Math.min(1,dt*8);animPed(o,5.5,dt);o.expr='scared';
    if(o.t<=0){if(o.fixed&&!o.home){o.state='idle'}else{o.state='walk';o.fixed=false;o.s=nearestS(o)}}}
   else if(o.state==='walk'){const[x,z]=ringPos(o);const dx=x-o.p.x,dz=z-o.p.y,d=Math.hypot(dx,dz);
    if(d>1.5){const v=o.sp*1.6;o.p.x+=dx/d*v*dt;o.p.y+=dz/d*v*dt;o.yaw+=wrapA(Math.atan2(dx,dz)-o.yaw)*Math.min(1,dt*8);animPed(o,v,dt)}
    else{o.s+=o.sp*dt*o.dir;const[x2,z2,y2]=ringPos(o);o.p.x+=(x2-o.p.x)*Math.min(1,dt*4);o.p.y+=(z2-o.p.y)*Math.min(1,dt*4);o.yaw+=wrapA(y2-o.yaw)*Math.min(1,dt*8);animPed(o,o.sp,dt)}
    o.expr=o.mood}
   else if(o.state==='kid'){const P=o.path;P.a+=P.w*dt;const a=P.a,x=P.fig?P.cx+Math.sin(a)*P.r:P.cx+Math.cos(a)*P.r,z=P.fig?P.cz+Math.sin(a*2)*P.r*.5:P.cz+Math.sin(a)*P.r*.75;
    const vx=x-o.p.x,vz=z-o.p.y,sp=Math.hypot(vx,vz)/Math.max(dt,1e-3);o.p.set(x,z);if(sp>.1)o.yaw+=wrapA(Math.atan2(vx,vz)-o.yaw)*Math.min(1,dt*10);animPed(o,Math.min(sp,4.5),dt);
    o.hopT=(o.hopT??rnd(2,6))-dt;if(o.hopT<0&&o.y<=0){o.vy=3.2;o.hopT=rnd(3,7)}if(o.vy||o.y>0){o.vy-=14*dt;o.y=Math.max(0,o.y+o.vy*dt);if(o.y<=0)o.vy=0}
    o.expr=Math.sin(time*.8+o.id)>.2?'happy':'talk'}
   else if(o.state==='idle'){animPed(o,0,dt);o.yaw+=wrapA(o.iy-o.yaw)*Math.min(1,dt*4);
    if(o.canTalk){o.tt-=dt;if(o.tt<0){o.talk=!o.talk;o.tt=rnd(1.5,4)}}
    o.talkPh2=(o.talkPh2||0)+dt;if(o.talk){o.armR=-.5-Math.sin(o.talkPh2*2.3)*.35;o.armL=-.2-Math.sin(o.talkPh2*1.7)*.2}
    o.expr=o.talk?'talk':o.guard&&wanted>0?'angry':o.mood;
    if(o.robT>0){o.robT-=dt;o.armL=o.armR=-2.9;o.expr='scared'}
    else if(o.eat){o.eatT=(o.eatT??rnd(0,3))+dt;const c=o.eatT%3.4;o.armR=c<1.3?-2.35:-.5;o.armL=-.35;o.expr=c<1.3||c>2.6?'talk':'happy'}}
  }
  if(o.state!=='down'){
   const vs=[];if(inCar)vs.push([player,1]);for(const c of police)vs.push([c,0]);
   for(const[v,byP]of vs){if(o.kid||o.perm&&!byP)continue;const sp=v.v.length();if(sp<4)continue;const cc=circles(v.p.x,v.p.y,v.yaw);for(let k=0;k<4;k+=2){if(Math.hypot(o.p.x-cc[k],o.p.y-cc[k+1])<1.6){knockPed(o,v.v.x,v.v.y,byP);break}}}
   if(!o.perm&&!o.kid)tgridNear(o.p.x,o.p.y,t=>{if(t.sp>5&&o.state!=='down'&&Math.hypot(o.p.x-t.x,o.p.y-t.z)<1.8)knockPed(o,t.dx*t.sp,t.dz*t.sp,0)});
   if(!inCar&&!o.cop&&!o.perm){const dx=o.p.x-foot.p.x,dz=o.p.y-foot.p.y,d=Math.hypot(dx,dz);if(d<.8&&d>0){o.p.x+=dx/d*(.8-d);o.p.y+=dz/d*(.8-d)}}
  }
  if(o.r){let hy=0;if(dpl<14&&o.state!=='down'){hy=clamp(wrapA(Math.atan2(pp.x-o.p.x,pp.y-o.p.y)-o.yaw),-.9,.9)}o.hy+=(hy-o.hy)*Math.min(1,dt*5);o.look=clamp(hy*.8,-1,1);tickFace(o,dt)}
  o.far=dpl>300;
 }
}
function nearestS(o){if(o.wg)return Math.max(0,o.s||0);let best=0,bd=1e9;for(let s=0;s<4*(CELL-ROAD-2.8);s+=2){const[x,z]=ringPos({...o,s,dir:1});const d=Math.hypot(x-o.p.x,z-o.p.y);if(d<bd){bd=d;best=s}}return best*(o.dir<0?1:1)}

/* ---------- culling por ID + LOD ---------- */
const BRIGS=[],BRIG_N=14,RIGS=[],RIG_N=72,CRIGS=[],CRIG_N=44,RIG_MAX=18,CRIG_MAX=14;let pedLOD,carLOD,tailLOD,headLOD,bikeLOD,parkPaint,parkRest;
function setInst(im,n,x,y,z,yaw,rx,sx,col){_e.set(rx||0,yaw,0,'YXZ');_q.setFromEuler(_e);_v.set(x,y,z);_m4.compose(_v,_q,sx?_v.clone().set(sx,sx,sx):_one);im.setMatrixAt(n,_m4);if(col!==undefined)im.setColorAt(n,_col.setHex(col))}
// Suave leve: pessoas de longe com o MESMO modelo bonito, animado, mas desenhadas por instancias
// (pernas, tronco, bracos, cabeca e cabelo de todas juntas = 5 chamadas de desenho no total)
const PI_={ok:0,N:160};
function prettyInit(){if(PI_.ok)return;const scr=makeRig();PI_.scr=scr;const N=PI_.N,mk=(geo,n)=>{const im=new THREE.InstancedMesh(geo,M({color:0xffffff,roughness:.85}),n);im.count=0;im.frustumCulled=false;im.setColorAt(0,_col.setHex(0xffffff));scene.add(im);return im};
 PI_.leg=mk(G.leg,N*2);PI_.torso=mk(G.torso,N);PI_.arm=mk(G.arm,N*2);PI_.head=mk(scr.hd.geometry,N);PI_.hair=mk(G.hair,N);PI_.ok=1}
function prettyPut(o,i){const r=PI_.scr;o.r=r;try{poseRig(o,false)}finally{o.r=null}r.m.updateMatrixWorld(true);
 PI_.leg.setMatrixAt(i*2,r.lL.matrixWorld);PI_.leg.setMatrixAt(i*2+1,r.lR.matrixWorld);_col.setHex(o.pants);PI_.leg.setColorAt(i*2,_col);PI_.leg.setColorAt(i*2+1,_col);
 PI_.torso.setMatrixAt(i,r.to.matrixWorld);_col.setHex(o.shirt);PI_.torso.setColorAt(i,_col);PI_.arm.setMatrixAt(i*2,r.aL.matrixWorld);PI_.arm.setMatrixAt(i*2+1,r.aR.matrixWorld);PI_.arm.setColorAt(i*2,_col);PI_.arm.setColorAt(i*2+1,_col);
 PI_.head.setMatrixAt(i,r.hd.matrixWorld);_col.setHex(o.skin);PI_.head.setColorAt(i,_col);
 if(o.hairC){const h=PI_.hc++;PI_.hair.setMatrixAt(h,r.hair.matrixWorld);_col.setHex(o.hairC);PI_.hair.setColorAt(h,_col)}}
function lodPass(){
 const pp=pp2();ST.ids.length=0;
 // pedestres
 const want=[],SUAVE=FULL&&(gfx.ndm??1)>=1,LEVE=FULL&&gfx.ndm===2,RMAX=SUAVE?RIG_N:Math.min(RIG_N,ND<=38?RIG_MAX:Math.round(RIG_MAX+(ND-38)/3)),PRr=SUAVE?Math.max(ND,gfx.rd||660):ND,PRg=LEVE?ND:PRr;if(LEVE)prettyInit();let pc=0;PI_.hc=0;
 for(const o of peds){if(o.perm)continue;const d=Math.hypot(o.p.x-pp.x,o.p.y-pp.y);o.d=d;o.vis=d<Math.max(240,PRr)&&(d<CM||inView(o.p.x,o.p.y,1.6+CM));if(d<PRg&&(o.vis||d<Math.min(10,ND)))want.push(o)}
 want.sort((a,b)=>a.d-b.d);const keep=new Set(want.slice(0,RMAX));
 for(const o of peds){if(!o.perm&&o.r&&!keep.has(o)){o.r.m.visible=false;RIGS.push(o.r);o.r=null}}
 {let nw=0;for(const o of keep){if(!o.r){if(nw>=4)break;const r=RIGS.pop();if(!r)break;nw++;o.r=r;dressRig(r,o);r.m.visible=true}}}
 for(const o of peds)if(o.rp&&!o.r){const r=RIGS.pop()||makeRig();o.r=r;dressRig(r,o);r.m.visible=true}// jogador remoto / irmão BOT a pé: sempre com boneco// troca aos poucos (max 4 por quadro): sem travadinha
 let n=0,pf=0,pi=0;
 for(const o of peds){if(o.r){pf++;poseRig(o,(o.perm?true:o.d<34));const nd=o.perm||o.d<ND||!SUAVE,r=o.r;if(r.hL.visible!==nd){r.hL.visible=r.hR.visible=r.sL.visible=r.sR.visible=nd}const nl=nd||!LEVE;if(r.neck.visible!==nl){r.neck.visible=nl;r.to.castShadow=r.hd.castShadow=nl}continue}
  if(o.vis&&LEVE&&!PI_.bad&&!o.cop&&o.d<PRr&&pc<PI_.N){try{prettyPut(o,pc);pc++;continue}catch(e){console.error(e);PI_.bad=1}}
  if(o.vis){if(WKS.length)wkPush('ped',o.p.x,o.y,o.p.y,o.yaw,o.bodyRx,o.sc,o.shirt);else setInst(pedLOD,n++,o.p.x,o.y,o.p.y,o.yaw,o.bodyRx,o.sc||0,o.shirt)}else{pi++;if(showStats&&ST.ids.length<5&&o.d<=SIMR+20)ST.ids.push(['P',o.id,o.d])}}
 if(PI_.ok){PI_.leg.count=PI_.arm.count=pc*2;PI_.torso.count=PI_.head.count=pc;PI_.hair.count=PI_.hc;for(const k of['leg','arm','torso','head','hair']){PI_[k].instanceMatrix.needsUpdate=true;PI_[k].instanceColor.needsUpdate=true}ST.pg=pc}
 if(WKS.length)n=wkFlush('ped',[pedLOD],pedLOD);else{pedLOD.count=n;pedLOD.instanceMatrix.needsUpdate=true;if(pedLOD.instanceColor)pedLOD.instanceColor.needsUpdate=true}ST.pf=pf;ST.pl=n;ST.pi=pi;
 // carros de transito
 const cw=[];for(const t of traffic){const d=Math.hypot(t.x-pp.x,t.z-pp.y);t.d=d;t.vis=d<650&&(d<CM+2.5||inView(t.x,t.z,3+CM));if(t.mod)continue;if(d<(SUAVE?PRr:ND*1.7)&&(t.vis||d<18))cw.push(t)}
 cw.sort((a,b)=>a.d-b.d);const ck=new Set(cw.slice(0,SUAVE?CRIG_N:Math.min(CRIG_N,ND<=38?CRIG_MAX:Math.round(CRIG_MAX+(ND-38)/4))));
 for(const t of traffic){if(t.r&&!ck.has(t)){t.r.visible=false;(t.bike?BRIGS:CRIGS).push(t.r);t.r=null}}
 {let nc=0;for(const t of ck){if(!t.r){if(nc>=3)break;const r=(t.bike?BRIGS:CRIGS).pop();if(!r)continue;nc++;t.r=r;r.userData.body.material=paintM(t.col);r.visible=true}}}
 let cn=0,cf=0,ci=0,bn=0;
 for(const t of traffic){if(t.mod){modTrafDraw(t);if(t.vis)cf++;continue}if(t.r){cf++;t.r.position.set(t.x,0,t.z);t.r.rotation.y=t.ry;const ud=t.r.userData,lt=LEVE&&t.d>ND*1.7;ud.wh.forEach(w=>{w.rotation.x=t.spin;if(ud.lt!==lt)w.children.forEach(c=>c.visible=!lt)});if(ud.lt!==lt){ud.lt=lt;if(ud.body)ud.body.castShadow=!lt}continue}
  if(t.vis&&t.bike){if(WKS.length){wkPush('bike',t.x,0,t.z,t.ry,0,0,t.col);bn++}else setInst(bikeLOD,bn++,t.x,0,t.z,t.ry,0,0,t.col);continue}
  if(t.vis){if(WKS.length)wkPush('car',t.x,0,t.z,t.ry,0,0,t.col);else{setInst(carLOD,cn,t.x,0,t.z,t.ry,0,0,t.col);setInst(tailLOD,cn,t.x,0,t.z,t.ry);setInst(headLOD,cn,t.x,0,t.z,t.ry)}cn++}else ci++}
 // policia e estacionados: o modelo sai da cena quando vira so um bloco com ID
 let pn=0;for(const list of[police,parked]){for(const c of list){if(c===player)continue;if(c.pk){const d=Math.hypot(c.p.x-pp.x,c.p.y-pp.y),vis=d<650&&(d<CM+2.5||inView(c.p.x,c.p.y,3+CM));c.inV=vis;if(vis&&pn<96){if(WKS.length)wkPush('park',c.p.x,0,c.p.y,c.yaw,0,0,c.col);else{setInst(parkPaint,pn,c.p.x,0,c.p.y,c.yaw,0,0,c.col);setInst(parkRest,pn,c.p.x,0,c.p.y,c.yaw)}pn++;cf++}else ci++;continue}const d=Math.hypot(c.p.x-pp.x,c.p.y-pp.y),vis=d<650&&(d<CM+2.5||inView(c.p.x,c.p.y,3+CM)),full=d<(c.pk?55:90)*Math.max(.5,ND/38)&&(vis||d<25);c.inV=vis;
  if(full){if(!c.m.parent)scene.add(c.m);cf++}else{if(c.m.parent)scene.remove(c.m);if(vis){const cc=list===police?0xeeeef4:c.col||0xff2e9a;if(WKS.length)wkPush('car',c.p.x,0,c.p.y,c.yaw,0,0,cc);else{setInst(carLOD,cn,c.p.x,0,c.p.y,c.yaw,0,0,cc);setInst(tailLOD,cn,c.p.x,0,c.p.y,c.yaw);setInst(headLOD,cn,c.p.x,0,c.p.y,c.yaw)}cn++}else{ci++;if(list===police)ST.ids.unshift(['POL',c.id,d])}}}}
 if(WKS.length)wkFlush('park',[parkPaint,parkRest],parkPaint);else{parkPaint.count=parkRest.count=pn;for(const im of[parkPaint,parkRest])im.instanceMatrix.needsUpdate=true;if(parkPaint.instanceColor)parkPaint.instanceColor.needsUpdate=true}
 if(WKS.length)wkFlush('bike',[bikeLOD],bikeLOD);else{bikeLOD.count=bn;bikeLOD.instanceMatrix.needsUpdate=true;if(bikeLOD.instanceColor)bikeLOD.instanceColor.needsUpdate=true}
 if(WKS.length)wkFlush('car',[carLOD,tailLOD,headLOD],carLOD);else{carLOD.count=tailLOD.count=headLOD.count=cn;for(const im of[carLOD,tailLOD,headLOD]){im.instanceMatrix.needsUpdate=true}if(carLOD.instanceColor)carLOD.instanceColor.needsUpdate=true}
 ST.cf=cf;ST.cl=cn;ST.ci=ci;
 poseRig(foot,true);
}

/* ---------- policia ---------- */
let wanted=0,evade=0,crimeCD=0,bustT=0,cash=0,arrest=null;
// estrelas por contagem: batidas (carros, viaturas, predios) 2/7/10/15/20 e atropelamentos 7/12/15/20/25
let crashN=0,pedN=0,crashCD=0,cleanT=0,ND=38;
// Workers (opcional, multi-nucleo): um pool de threads (ate threads da CPU - 2). Chuva e as matrizes de pessoas, carros,
// motos e estacionados de longe sao calculadas em paralelo, cada tarefa na sua thread. Resultado entra 1 quadro depois.
let WKS=[],wkRain=null,wkBR=0,wkRdt=0,wkSpare=null;const wkQ={},WKID={r:0,ped:1,car:2,bike:3,park:4};
const WKSRC=`onmessage=e=>{const d=e.data;if(d.k==='r'){const a=d.a,dt=d.dt,cx=d.cx,cz=d.cz,wd=d.wd,sl=d.sl;for(let i=0;i<a.length;i+=6){let y=a[i+1]-dt*32;if(y<0){y+=40;a[i]=cx-60+Math.random()*120;a[i+2]=cz-60+Math.random()*120;a[i+5]=a[i+2]}a[i]+=wd*dt;a[i+3]=a[i]-.05-sl;a[i+1]=y;a[i+4]=y-.9}postMessage({k:'r',a},[a.buffer])}
else if(d.k==='p'){const p=d.p,n=d.n,m=d.m&&d.m.length>=n*16?d.m:new Float32Array(Math.max(16,n*16));for(let i=0;i<n;i++){const j=i*6,x=p[j],y=p[j+1],z=p[j+2],ya=p[j+3],rx=p[j+4],s=p[j+5]||1,cy=Math.cos(ya),sy=Math.sin(ya),cx=Math.cos(rx),sx=Math.sin(rx),o=i*16;
m[o]=cy*s;m[o+1]=0;m[o+2]=-sy*s;m[o+3]=0;m[o+4]=sy*sx*s;m[o+5]=cx*s;m[o+6]=cy*sx*s;m[o+7]=0;m[o+8]=sy*cx*s;m[o+9]=-sx*s;m[o+10]=cy*cx*s;m[o+11]=0;m[o+12]=x;m[o+13]=y;m[o+14]=z;m[o+15]=1}postMessage({k:'p',id:d.id,n,m,c:d.c,p},[m.buffer,d.c.buffer,p.buffer])}}`;
let WKN=0;const wkCount=()=>clamp(+gfx.wkn||Math.min(8,navigator.hardwareConcurrency||4),1,256);// threads escolhidas (limite = CPU detectado, teto 256)
function wkSet(on){if(on&&WKS.length&&WKN!==wkCount())wkSet(false);if(on&&!WKS.length){try{const url=URL.createObjectURL(new Blob([WKSRC],{type:'text/javascript'})),N=WKN=wkCount();
  for(let i=0;i<N;i++){const w=new Worker(url);w.onmessage=e=>{const d=e.data;if(d.k==='r'){wkRain=d.a;wkBR=0}else{const q=wkQ[d.id];if(q){q.res=d;q.P=d.p;q.busy=0}}};w.onerror=()=>wkSet(false);WKS.push(w)}}catch(e){wkSet(false)}}
 else if(!on&&WKS.length){WKS.forEach(w=>w.terminate());WKS=[];wkRain=null;wkBR=0;for(const k in wkQ)delete wkQ[k]}}
let wkRR=0;const wkW=id=>WKS[(wkRR++)%WKS.length];// rodizio: espalha os trabalhos por todas as threads
function wkPush(id,x,y,z,ya,rx,sc,col){const q=wkQ[id]||(wkQ[id]={a:[],busy:0,res:null});q.a.push(x,y,z,ya,rx||0,sc||0,col===undefined?0xffffff:col)}
function wkFlush(id,ims,cim){const q=wkQ[id]||(wkQ[id]={a:[],busy:0,res:null}),cap=ims[0].instanceMatrix.count;if(cim&&!cim.instanceColor)cim.setColorAt(0,_col.setHex(0xffffff));
 if(q.res){const r=q.res,k=Math.min(r.n,cap);for(const im of ims){im.count=k;im.instanceMatrix.array.set(r.m.subarray(0,k*16));im.instanceMatrix.needsUpdate=true}if(cim){cim.instanceColor.array.set(r.c.subarray(0,k*3));cim.instanceColor.needsUpdate=true}q.M=r.m;q.C=r.c;q.res=null}
 const n=Math.min(q.a.length/7,cap);if(!q.busy&&!q.res){const P=q.P&&q.P.length>=cap*6?q.P:new Float32Array(cap*6),C=q.C&&q.C.length>=cap*3?q.C:new Float32Array(cap*3),M=q.M&&q.M.length>=cap*16?q.M:null;q.P=q.C=q.M=null;for(let i=0;i<n;i++){const j=i*7;for(let t=0;t<6;t++)P[i*6+t]=q.a[j+t];_col.setHex(q.a[j+6]);C[i*3]=_col.r;C[i*3+1]=_col.g;C[i*3+2]=_col.b}q.busy=1;const tr=[P.buffer,C.buffer];if(M)tr.push(M.buffer);wkW(id).postMessage({k:'p',id,n,p:P,c:C,m:M},tr)}
 q.a.length=0;return n}const CR=[2,7,10,15,20],PR=[7,12,15,20,25];
const lvl=(n,T)=>T.reduce((s,t)=>s+(n>=t?1:0),0);
function crime(n,kind){
 if(kind==='ped'){pedN++;try{window.__rnLearn&&window.__rnLearn('pedestrian','npc','can be run over')}catch(e){}}else{if(crashCD>0)return;crashCD=.8;crashN++}
 cleanT=0;const st=Math.max(lvl(crashN,CR),lvl(pedN,PR));
 if(st>wanted){const before=wanted;wanted=st;evade=0;}else if(wanted>0)evade=Math.max(0,evade-3);
}
function clearCrimes(){crashN=0;pedN=0;cleanT=0}
function nearestNode(x,z){return[clamp(Math.round(x/CELL),0,NX),clamp(Math.round(z/CELL),0,NZ)]}
function bfs(a,b){const key=n=>n[0]*100+n[1],prev=new Map([[key(a),null]]),Q=[a];while(Q.length){const c=Q.shift();if(c[0]===b[0]&&c[1]===b[1])break;for(const n of nbrs(...c)){const k=key(n);if(!prev.has(k)){prev.set(k,c);Q.push(n)}}}
 const path=[];let c=b;while(c&&!(c[0]===a[0]&&c[1]===a[1])){path.unshift(c);c=prev.get(key(c))}return path}
function spawnPolice(){
 const pp=pp2();let n=null;
 const pr=clamp(SIMR*.85,45,200),kk=Math.ceil(pr/CELL)+1,ci=Math.round(pp.x/CELL),cj=Math.round(pp.y/CELL);
 for(let k=0;k<50;k++){const c=[clamp(ci+(Math.random()*(2*kk+1)|0)-kk,0,NX),clamp(cj+(Math.random()*(2*kk+1)|0)-kk,0,NZ)],p=nodeP(...c),d=Math.hypot(p[0]-pp.x,p[1]-pp.y);if(d>pr*.55&&d<pr&&(k>35||!inView(p[0],p[1],4))){n=p;break}}
 if(!n)return;const m=carMesh(0,'police');scene.add(m);const v=new Veh(m,39+wanted,22);v.p.set(n[0]+rnd(-2,2),n[1]+rnd(-2,2));v.yaw=Math.atan2(pp.x-n[0],pp.y-n[1]);v.re=0;police.push(v);
}
/* ---------- Resetar arredores (Full): tudo que nao e da casa some; voce, o celular, seus carros e a garagem ficam ---------- */
function resetArea(){wanted=0;evade=0;cleanT=0;reportT=0;crimeCD=0;bustT=0;arrest=null;clearCrimes();
 for(const c of police)scene.remove(c.m);police.length=0;
 for(const t of traffic){trDrop(t);if(t.r){t.r.visible=false;(t.bike?BRIGS:CRIGS).push(t.r);t.r=null}}traffic.length=0;
 for(let i=peds.length-1;i>=0;i--){const o=peds[i];if(!o.cop&&(o.perm||o.guard||o.fixed))continue;if(o.r){o.r.m.visible=false;RIGS.push(o.r);o.r=null}peds.splice(i,1)}
 const L=G.lot;if(L)for(let i=parked.length-1;i>=0;i--){const o=parked[i];if(o===G.myCar||o.mine||o===player||inGar(o.p.x,o.p.y))continue;if(o.p.x>L.x0-45&&o.p.x<L.x1+45&&o.p.y>L.z0-45&&o.p.y<L.z1+45){if(o.m&&o.m.parent)scene.remove(o.m);parked.splice(i,1)}}
 popT=2;msg(PTL()?'🧹 Arredores resetados':'🧹 Surroundings reset','#7dff5c',2);H.sfx('coin')}
/* ---------- POLICIA ESPERTA (8.1): helicoptero com holofote (3+ estrelas), cercos na rua a frente (4+), fuga em becos ---------- */
const HELI={m:null,cone:null,disc:null,p:new THREE.Vector3(0,60,0),v:new THREE.Vector2(),sp:new THREE.Vector2(),on:0,sees:0,lk:null,search:0,out:0};
function heliMesh(){const g=new THREE.Group(),M=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0}),B=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};
 const bd=M(0x1c2a5a),wh=M(0xe8ecf4),gl=M(0x0a1830,0x0a2a50),dk=M(0x222228);
 B(2.4,2,4.6,bd,0,0,0);B(2.42,.5,4.62,wh,0,-.4,0);B(2.2,1.3,1.6,gl,0,.25,2.2);B(.5,.5,5.2,bd,0,.4,-4.6);B(.15,1.6,1,wh,0,1,-7.1);
 for(const s of[-1,1]){B(.15,.15,4.4,dk,s*1.1,-1.55,0);B(.12,.6,.12,dk,s*1.1,-1.2,1.2);B(.12,.6,.12,dk,s*1.1,-1.2,-1.2)}
 const rot=new THREE.Group();rot.position.set(0,1.35,0);const rm=M(0x111114);for(const a of[0,PI/2]){const b=new THREE.Mesh(new THREE.BoxGeometry(12,.08,.45),rm);b.rotation.y=a;rot.add(b)}g.add(rot);
 const tr=new THREE.Group();tr.position.set(.2,1.1,-7);for(const a of[0,PI/2]){const b=new THREE.Mesh(new THREE.BoxGeometry(.06,1.8,.2),rm);b.rotation.x=a;tr.add(b)}g.add(tr);
 const lr=new THREE.Mesh(new THREE.BoxGeometry(.3,.2,.3),new THREE.MeshBasicMaterial({color:0xff2040})),lb=new THREE.Mesh(new THREE.BoxGeometry(.3,.2,.3),new THREE.MeshBasicMaterial({color:0x2060ff}));lr.position.set(-.8,1.05,-.6);lb.position.set(.8,1.05,-.6);g.add(lr,lb);
 g.userData={rot,tr,lr,lb};g.traverse(o=>{o.castShadow=false;o.frustumCulled=false});return g}
function heliSpot(){const cm=new THREE.MeshBasicMaterial({color:0xfff2c8,transparent:true,opacity:.11,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
 const cone=new THREE.Mesh(new THREE.CylinderGeometry(.06,1,1,20,1,true).translate(0,-.5,0),cm);cone.frustumCulled=false;
 const disc=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:radialTex(),color:0xfff0c8,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));disc.frustumCulled=false;return[cone,disc]}
// beco = fora da pista, dentro da quadra e nao numa praca aberta (o helicoptero nao enxerga entre os predios)
function inAlley(x,z){const dx=Math.abs(x-Math.round(x/CELL)*CELL),dz=Math.abs(z-Math.round(z/CELL)*CELL);if(Math.min(dx,dz)<HALF+1.5)return false;if(x<0||z<0||x>SIZE||z>SIZEZ)return false;
 for(const p of G.parks)if(Math.abs(x-p[0])<p[2]/2+1&&Math.abs(z-p[1])<p[2]/2+1)return false;return true}
function heliTick(dt,pp,cov){const H_=HELI,want=wanted>=3&&!G.indoor&&!arrest;
 if(want&&!H_.m){H_.m=heliMesh();[H_.cone,H_.disc]=heliSpot();scene.add(H_.m,H_.cone,H_.disc);const a=Math.random()*PI*2;H_.p.set(pp.x+Math.sin(a)*260,70,pp.y+Math.cos(a)*260);H_.v.set(0,0);H_.sp.set(pp.x,pp.y);H_.out=0;H_.lk=null;
  msg(PTL()?'🚁 Helicóptero da polícia! Some num beco':'🚁 Police chopper! Hide in an alley','#ff8f8f',2)}
 if(!H_.m){H_.sees=0;return}
 const m=H_.m,u=m.userData;
 if(!want){H_.out+=dt;H_.p.y+=dt*8;H_.v.multiplyScalar(1+dt*.4);H_.p.x+=H_.v.x*dt;H_.p.z+=H_.v.y*dt;if(H_.out>9){scene.remove(m,H_.cone,H_.disc);H_.m=null;H_.sees=0;H_.cone.geometry.dispose();return}}
 else{H_.out=0;const hd=Math.hypot(H_.p.x-pp.x,H_.p.z-pp.y);
  const seeNow=!cov&&hd<95;if(seeNow){H_.lk=[pp.x,pp.y];H_.search=0}else H_.search+=dt;
  let tx,tz;if(seeNow||!H_.lk){tx=pp.x;tz=pp.y}else{const a=H_.search*.6;tx=H_.lk[0]+Math.sin(a)*35;tz=H_.lk[1]+Math.cos(a*1.3)*35}
  // trava a perseguicao se voce sumir por muito tempo: vai chegando perto de onde voce esta (a central avisa)
  if(H_.search>14&&!cov){H_.lk=[pp.x,pp.y];H_.search=8}
  const ax=tx-H_.p.x,az=tz-H_.p.z,ad=Math.hypot(ax,az)||1,vmax=34,dv=Math.min(vmax,ad*.9);H_.v.x+=(ax/ad*dv-H_.v.x)*Math.min(1,dt*1.2);H_.v.y+=(az/ad*dv-H_.v.y)*Math.min(1,dt*1.2);
  H_.p.x+=H_.v.x*dt;H_.p.z+=H_.v.y*dt;const dn=district(Math.floor(H_.p.x/CELL),Math.floor(H_.p.z/CELL))==='downtown'?165:52;H_.p.y+=(dn-H_.p.y)*Math.min(1,dt*.5);
  const sx=seeNow?pp.x:tx,sz=seeNow?pp.y:tz;H_.sp.x+=(sx-H_.sp.x)*Math.min(1,dt*(seeNow?3:1.2));H_.sp.y+=(sz-H_.sp.y)*Math.min(1,dt*(seeNow?3:1.2));
  H_.sees=seeNow?1:0}
 m.position.copy(H_.p);const yw=Math.atan2(H_.v.x,H_.v.y),sp=H_.v.length();m.rotation.set(Math.min(.25,sp*.008),0,0);m.rotation.y=yw;m.rotation.order='YXZ';
 u.rot.rotation.y+=dt*38;u.tr.rotation.x+=dt*45;const on=(time*3|0)%2;u.lr.visible=!!on;u.lb.visible=!on;
 const c=H_.cone,d=H_.disc,ex=H_.sp.x-H_.p.x,ey=-H_.p.y+.2,ez=H_.sp.y-H_.p.z,L=Math.hypot(ex,ey,ez),R=6.5;c.visible=d.visible=H_.out<1;
 c.position.set(H_.p.x,H_.p.y-1.4,H_.p.z);c.quaternion.setFromUnitVectors(_hUp,_hDir.set(ex,ey,ez).normalize().negate());c.scale.set(R,L,R);c.material.opacity=(H_.sees?.08:.045)*clamp((Math.hypot(camera.position.x-H_.sp.x,camera.position.z-H_.sp.y)-4)/18,.15,1);
 d.position.set(H_.sp.x,.25,H_.sp.y);d.scale.set(R*2.6,1,R*2.6);d.material.opacity=H_.sees?.75:.45;
 if(H.heli){const hd=Math.hypot(H_.p.x-pp.x,H_.p.z-pp.y,H_.p.y),[rx,rz]=rightOf(inCar?player.yaw:foot.yaw);H.heli(G.indoor?0:clamp(1-hd/260,0,1),((H_.p.x-pp.x)*rx+(H_.p.z-pp.y)*rz)/(hd||1))}}
const _hUp=new THREE.Vector3(0,1,0),_hDir=new THREE.Vector3();window.__heli=HELI;window.__dyn=()=>({k:G.dynK||1,fps:ST.fps,on:gfx.dyn,pr:renderer.getPixelRatio()});window.__inAlley=inAlley;window.__scn=()=>scene;window.__heliCam=(c,l)=>{if(c){camera.position.set(...c);camera.lookAt(...l)}else{camera.position.set(HELI.p.x+14,HELI.p.y+4,HELI.p.z+22);camera.lookAt(HELI.p.x,HELI.p.y-8,HELI.p.z)}camera.updateMatrixWorld();renderer.render(scene,camera);return renderer.domElement.toDataURL("image/png")};window.__rb=y=>{if(y!=null)foot.yaw=y;return roadBlock(pp2())};window.__parks=()=>G.parks;window.__polDbg=()=>({w:wanted,ev:+evade.toFixed(1),n:police.length,rb:police.filter(c=>c.rb).length,seen:G.polSeen,cov:inAlley(pp2().x,pp2().y),p:[pp2().x|0,pp2().y|0]});
// cerco: 2-3 viaturas atravessadas na pista, um cruzamento a sua frente
let blockT=12;
function roadBlock(pp){const yw=inCar?player.yaw:foot.yaw,fx=Math.sin(yw),fz=Math.cos(yw),ci=Math.round(pp.x/CELL),cj=Math.round(pp.y/CELL),onX=Math.abs(pp.y-cj*CELL)<HALF+2,onZ=Math.abs(pp.x-ci*CELL)<HALF+2;
 let alongX=onX&&(!onZ||Math.abs(fx)>Math.abs(fz)),pts,ry;if(!onX&&!onZ)return false;const f=alongX?fx:fz;if(Math.abs(f)<.3)return false;const sg=Math.sign(f),offs=wanted>=5?[-5.4,0,5.4]:[-4.4,4.4];
 if(alongX){const i=ci+sg*2;if(i<0||i>NX)return false;const x=i*CELL-sg*(HALF+7);ry=0;pts=offs.map(o=>[x,cj*CELL+o])}
 else{const j=cj+sg*2;if(j<0||j>NZ)return false;const z=j*CELL-sg*(HALF+7);ry=PI/2;pts=offs.map(o=>[ci*CELL+o,z])}
 if(Math.hypot(pts[0][0]-pp.x,pts[0][1]-pp.y)<70)return false;
 for(const[x,z]of pts){const m=carMesh(0,'police');scene.add(m);const v=new Veh(m,40,22);v.p.set(x,z);v.yaw=ry+(Math.random()-.5)*.25;v.re=0;v.rb=1;v.sync&&v.sync();police.push(v)}
 msg(PTL()?'🚧 Cerco policial à frente!':'🚧 Police roadblock ahead!','#ffb04a',2);return true}
function updPolice(dt){
 const pp=pp2(),pv=inCar?player.v:foot.vel;
 const cov=inAlley(pp.x,pp.y);heliTick(dt,pp,cov);
 const want=wanted===0?0:Math.min(6,wanted+(wanted>=3?1:0)),nCh=police.reduce((n,c)=>n+(c.rb?0:1),0);
 if(!arrest&&nCh<want&&Math.random()<dt*1.5)spawnPolice();
 if(wanted>=4&&!arrest&&!G.indoor){blockT-=dt;if(blockT<=0)blockT=roadBlock(pp)?28:3}else blockT=Math.max(blockT,10);
 // quem sabe onde voce esta: viatura perto (sem beco no meio) ou o helicoptero
 const seenP=G.polSeen;if(seenP||!G.polLK)G.polLK=[pp.x,pp.y];const lk=G.polLK;
 let nearest=1e9,seen=HELI.sees;
 for(let i=police.length-1;i>=0;i--){const c=police[i];const d=Math.hypot(c.p.x-pp.x,c.p.y-pp.y);
  c.lost=wanted===0?(c.lost||0)+dt:0;if(!(arrest&&arrest.c===c)&&((wanted===0&&(d>45||c.lost>8))||d>SIMR+150||(d>SIMR+20&&!c.inV&&!c.m.parent))){scene.remove(c.m);police.splice(i,1);continue}
  c.ghost=d>SIMR&&!c.m.parent;// fora do raio e fora da tela: sem colisao
  nearest=Math.min(nearest,d);
  let thr=0,brk=0,str=0;
  if(wanted>0){
   c.re-=dt;let tx,tz;
   if(c.rb){thr=0;brk=1;str=0}
   else{
   const sees=d<(cov?18:45);if(sees)seen=1;const gx=seenP||sees?pp.x:lk[0],gz=seenP||sees?pp.y:lk[1];
   if(sees){tx=pp.x+pv.x*.4;tz=pp.y+pv.y*.4}
   else if(Math.hypot(gx-c.p.x,gz-c.p.y)<14){c.srch=(c.srch||Math.random()*6)+dt;tx=gx+Math.sin(c.srch*.7)*30;tz=gz+Math.cos(c.srch*.5)*30}
   else{if(c.re<=0||!c.path.length){c.path=bfs(nearestNode(c.p.x,c.p.y),nearestNode(gx,gz));c.re=1}
    let w=c.path[0];if(w){const p=nodeP(...w);if(Math.hypot(p[0]-c.p.x,p[1]-c.p.y)<10){c.path.shift();w=c.path[0]}}
    if(w){[tx,tz]=nodeP(...w)}else{tx=gx;tz=gz}}
   const des=Math.atan2(tx-c.p.x,tz-c.p.y),diff=wrapA(des-c.yaw),sp=c.fwd();
   str=clamp(-diff*2.2,-1,1);thr=Math.abs(diff)<1.3?1:.45;
   if(Math.abs(diff)>.8&&sp>17)brk=.7,thr=0;
   const psp=Math.hypot(pv.x,pv.y);if(psp<8&&d<18){thr=Math.min(thr,clamp((d-9)/9,0,1));if(d<11){thr=0;brk=Math.min(1,Math.abs(sp)*.15)}}
   if(c.rev>0){c.rev-=dt;thr=0;brk=1;str=-str}
   else if(thr>0&&Math.abs(sp)<1.5){c.stuck+=dt;if(c.stuck>1.3){c.rev=1.1;c.stuck=0}}else c.stuck=0;
  }}else{brk=1}
  if(arrest){thr=0;brk=1;str=0}
  c.step(dt,thr,brk,str,false);
  const on=(time*6|0)%2;c.m.userData.bar[0].visible=!!on;c.m.userData.bar[1].visible=!on;c.sync();
 }
 // nivel de procurado
 crimeCD-=dt;crashCD-=dt;if(wanted===0){cleanT+=dt;if(cleanT>20&&(crashN||pedN)){cleanT=0;crashN=Math.max(0,crashN-1);pedN=Math.max(0,pedN-1)}}
 G.polSeen=seen;
 if(wanted>0){if(!seen&&nearest>(cov?20:85))evade+=dt*(cov?1.6:1);else if(seen)evade=Math.max(0,evade-dt*2);
  if(evade>10){wanted=0;evade=0;clearCrimes()}
  let nc=null,nd=1e9;for(const c of police){const d=Math.hypot(c.p.x-pp.x,c.p.y-pp.y);if(d<nd){nd=d;nc=c}}
  const close=nc&&(inCar?nd<11&&player.v.length()<3:nd<8);
  if(!arrest){if(close){bustT+=dt;if(bustT>(inCar?3:1.8))startArrest(nc)}else bustT=Math.max(0,bustT-dt*1.5)}}
 else{bustT=0}
 H.siren(wanted>0&&nearest<400?clamp(1-nearest/220,0,1)*.5:0,nearest);
 if(H.traffic){G.trT=(G.trT||0)-dt;if(G.trT<=0){G.trT=.2;const yw=inCar?player.yaw:foot.yaw,[rx,rz]=rightOf(yw),L=[];for(const t of traffic){const dx=t.x-pp.x,dz=t.z-pp.y,d=Math.hypot(dx,dz);if(d<45)L.push([d,Math.abs(t.sp||0),(dx*rx+dz*rz)/(d||1)])}for(const c of police){const dx=c.p.x-pp.x,dz=c.p.y-pp.y,d=Math.hypot(dx,dz);if(d<45&&c!==player)L.push([d,c.v.length(),(dx*rx+dz*rz)/(d||1)])}L.sort((a,b)=>a[0]-b[0]);H.traffic(G.indoor?[]:L.slice(0,3))}}
}
const rightOf=y=>[-Math.cos(y),Math.sin(y)];
function startArrest(c){
 bustT=0;const off=makePed(0x1c2a5a,0x101830,true);off.perm=true;off.r=makeRig();dressRig(off.r,off);off.r.m.visible=true;off.state='cop';off.expr='angry';const[rx,rz]=rightOf(c.yaw);off.p.set(c.p.x-rx*2.2,c.p.y-rz*2.2);off.yaw=c.yaw;
 peds.push(off);arrest={c,off,t:0,phase:'approach'};H.sfx('door');
}
function updArrest(dt){
 const a=arrest,off=a.off;a.t+=dt;
 if(off.state==='down'&&a.phase==='approach'){scene.remove(off.r.m);peds.splice(peds.indexOf(off),1);arrest=null;return}
 let tx,tz;
 if(inCar){const[rx,rz]=rightOf(player.yaw);tx=player.p.x-rx*2.6;tz=player.p.y-rz*2.6}else{tx=foot.p.x+Math.sin(foot.yaw)*1.1;tz=foot.p.y+Math.cos(foot.yaw)*1.1}
 if(a.phase==='approach'){const dx=tx-off.p.x,dz=tz-off.p.y,d=Math.hypot(dx,dz);
  if(d>.45&&a.t<7){const v=3.4;const c={x:off.p.x+dx/d*v*dt,z:off.p.y+dz/d*v*dt};collide(c,.35);off.p.set(c.x,c.z);off.yaw+=wrapA(Math.atan2(dx,dz)-off.yaw)*Math.min(1,dt*8);animPed(off,v,dt)}
  else{if(inCar){const[rx,rz]=rightOf(player.yaw);foot.p.set(player.p.x-rx*1.3,player.p.y-rz*1.3);a.pull={x:player.p.x-rx*2.0,z:player.p.y-rz*2.0};a.off2={x:player.p.x-rx*3.2,z:player.p.y-rz*3.2};
    player.v.set(0,0);player.steer=0;player.sync();parked.push(player);inCar=false;footOut();foot.vel.set(0,0);camYaw=player.yaw+PI*.75;H.sfx('door')}
   a.phase='pull';a.t2=0;msg(H.L().busted,'#ff3ec8',1);queueSnap('wasted',.7,30)}}
 else{a.t2+=dt;
  if(a.pull){const k=Math.min(1,dt*3);foot.p.x+=(a.pull.x-foot.p.x)*k;foot.p.y+=(a.pull.z-foot.p.y)*k;off.p.x+=(a.off2.x-off.p.x)*k;off.p.y+=(a.off2.z-off.p.y)*k}
  off.yaw=Math.atan2(foot.p.x-off.p.x,foot.p.y-off.p.y);foot.yaw=off.yaw+PI;animPed(off,0,dt);animPed(foot,0,dt);
  off.armR=off.armL=-1.35;foot.armL=foot.armR=-PI*.95;foot.expr='scared';off.expr='angry';
  if(a.t2>2.4&&a.phase==='pull'){a.phase='fade';$('fFade').style.opacity=1}
  if(a.t2>3.6){scene.remove(off.r.m);peds.splice(peds.indexOf(off),1);arrest=null;cash=Math.floor(cash*.8);respawn();foot.expr='calm';setTimeout(()=>{$('fFade').style.opacity=0},250)}}
 
}
function respawn(){// WASTED: volta pra casa a pe; o carro rosa volta pra garagem
 if(race&&(race.st==='go'||race.st==='cd'||race.st==='run'))raceEnd(false,true);
 if(!FULL){wanted=0;evade=0;clearCrimes();reportT=0;for(const c of police)scene.remove(c.m);police.length=0;if(!inCar){inCar=true}footIn();{const i=parked.indexOf(player);if(i>=0)parked.splice(i,1)}foot.armL=foot.armR=null;player.p.set(SIZE+3.6,ZC-3.5*CELL);player.v.set(0,0);player.yaw=PI;player.sync();camInit=false;return}
 wanted=0;evade=0;clearCrimes();reportT=0;for(const c of police)scene.remove(c.m);police.length=0;
 const h=G.house;if(inCar){player.v.set(0,0);parked.push(player)}inCar=false;footOut();foot.armL=foot.armR=null;foot.p.set(h.spawn[0],h.spawn[1]);foot.yaw=-PI/2;foot.vel.set(0,0);camYaw=PI/2;
 const my=G.myCar;if(my){if(parked.indexOf(my)<0)parked.push(my);my.p.set(h.drive[0],h.drive[1]);my.yaw=h.drive[2];my.v.set(0,0);my.sync()}
 camInit=false;
}

/* ---------- jogador ---------- */
function pp2(){return inCar?player.p:foot.p}
const keys=new Set();let mdx=0,camYaw=PI,camPitch=.32,camOff=0,dragging=false,lastMX=0,lastMY=0;
function enterExit(){
 if(inCar){
  if(player.v.length()>6)return;
  const fx=player.fx,fz=player.fz,c={x:player.p.x-(-fz)*2.1,z:player.p.y-fx*2.1};collide(c,.4);
  foot.p.set(c.x,c.z);foot.yaw=player.yaw;footOut();foot.vel=new THREE.Vector2();
  player.v.set(0,0);player.steer=0;player.sync();parked.push(player);inCar=false;camYaw=player.yaw+PI;
  while(parked.filter(p=>!p.world).length>8){const o=parked.find(p=>!p.mine&&!p.world&&Math.hypot(p.p.x-foot.p.x,p.p.y-foot.p.y)>60);if(!o)break;if(o.m.parent)scene.remove(o.m);parked.splice(parked.indexOf(o),1)}
  if(FULL){gasRem(player);gasSave()}H.sfx('door');
 }else{
  const cand=nearCar();if(!cand)return;
  if(cand.kind==='parked'){const o=cand.o;if(o.pk){o.m=carMesh(o.col,'park');scene.add(o.m);o.sync()}if(FULL&&!o.mine&&!o.taken)witnessCheck(o.p.x,o.p.y,false);o.taken=1;parked.splice(parked.indexOf(o),1);player=o;if(player.bike){player.wp=0;player.pv=0;player.fallen=0;player.lean=0}player.world=0;player.pk=0}
  else{const t=cand.o;if(t.net){NET.ev&&NET.ev({k:'tk',id:t.nid});NET.cars.delete(t.nid)}traffic.splice(traffic.indexOf(t),1);trDrop(t);if(t.r){t.r.visible=false;(t.bike?BRIGS:CRIGS).push(t.r);t.r=null}const m=t.bike?bikeMesh(t.col,false):carMesh(t.col,'stolen');scene.add(m);const tmx=t.mod?Math.max(10,(t.mod.kmh||200)/3.6):0,v=new Veh(m,t.bike?48:tmx||40,t.bike?24:tmx?19*Math.pow(tmx/40,.8):19);if(t.bike)v.setBike();v.col=t.col;if(t.mod)modTag(v,t.mod);v.p.set(t.x,t.z);v.yaw=t.ry;v.sync();player=v;v.taken=1;if(FULL)witnessCheck(t.x,t.z,true);queueSnap('theft',.55,8);
   const d=makePed(SHIRT[Math.random()*SHIRT.length|0],0x1a1a2a);d.li=Math.min(NX-1,nearestNode(t.x,t.z)[0]);d.lj=Math.min(NZ-1,nearestNode(t.x,t.z)[1]);d.s=0;d.dir=1;d.sp=1.5;d.p.set(t.x+(-Math.cos(t.ry))*2,t.z+Math.sin(t.ry)*2);d.s=nearestS(d);d.state='flee';d.t=6;d.vy=4;d.hop=1;peds.push(d);
   }
  inCar=true;footIn();H.sfx('door');
 }
}
function seatBike(){const b=player,a=b.wp,fx=b.fx,fz=b.fz;// piloto montado, acompanha empinada e inclinacao
 const[ty,tz]=bikeT(a),c=Math.cos(a),s=Math.sin(a),ly=.3,lz=-.12,oy=ty+ly*c+lz*s,oz=tz+(-ly*s+lz*c);
 foot.p.set(b.p.x+fx*oz,b.p.y+fz*oz);foot.yaw=b.yaw;foot.y=oy;foot.sit=-.18;foot.legL=foot.legR=-1.0;foot.armL=foot.armR=-1.25;foot.bodyRx=.32-a*.5;foot.amp=0;
 foot.r.m.rotation.order='YXZ';foot.r.m.rotation.z=b.lean;foot.r.m.rotation.x=-a}
function footOut(){foot.bodyRx=0;if(foot.r){foot.r.m.rotation.x=0;foot.r.m.rotation.z=0}foot.sit=0;foot.legL=foot.legR=null;foot.armL=foot.armR=null;foot.y=0}
function footIn(){foot.sit=-.42;foot.legL=foot.legR=-1.45;foot.armL=foot.armR=-1.1;foot.amp=0}
function seatFoot(){if(player.bike){seatBike();return}const[rx,rz]=rightOf(player.yaw),fx=player.fx,fz=player.fz;foot.p.set(player.p.x-rx*.42-fx*.25,player.p.y-rz*.42-fz*.25);foot.yaw=player.yaw;foot.y=-.02;foot.r.m.rotation.z=player.roll}
function nearCar(){let best=null,bd=3.6;
 for(const o of parked){const d=Math.hypot(o.p.x-foot.p.x,o.p.y-foot.p.y);if(d<bd){bd=d;best={kind:'parked',o}}}
 for(const t of traffic){const d=Math.hypot(t.x-foot.p.x,t.z-foot.p.y);if(d<bd){bd=d;best={kind:'traffic',o:t}}}
 return best}
let stam=1,tired=false;
function stepFoot(dt){
 let mx=0,mz=0;if(keys.has('w')||keys.has('arrowup'))mz+=1;if(keys.has('s')||keys.has('arrowdown'))mz-=1;if(keys.has('a')||keys.has('arrowleft'))mx-=1;if(keys.has('d')||keys.has('arrowright'))mx+=1;
 const run=keys.has('shift')&&(mx||mz);if(run&&pizzaBuff>0){stam=1;tired=false}else if(run&&stam>0&&!tired){stam=Math.max(0,stam-dt/6);if(stam<=0)tired=true}else{stam=Math.min(1,stam+dt/(run?9:4));if(tired&&stam>.3)tired=false}
 const PWp=pwGet(),PWk=PWp&&PWp.kmh>0?PWp.kmh/3.6:0;if(PWk&&run){stam=1;tired=false}const sp=run?(PWk||(tired?6:12)):4.2;const fwdA=camYaw+PI;
 let vx=0,vz=0;if(mx||mz){const l=Math.hypot(mx,mz);mx/=l;mz/=l;const fx=Math.sin(fwdA),fz=Math.cos(fwdA);vx=(fx*mz+(-fz)*mx)*sp;vz=(fz*mz+fx*mx)*sp;foot.yaw+=wrapA(Math.atan2(vx,vz)-foot.yaw)*Math.min(1,dt*12)}
 foot.vel.set(vx,vz);
 const nS=Math.max(1,Math.min(80,Math.ceil(Math.hypot(vx,vz)*dt/.35))),gh=pwHas('ghost')&&!ZC2.jail,c={x:foot.p.x,z:foot.p.y};for(let q=0;q<nS;q++){c.x+=vx*dt/nS;c.z+=vz*dt/nS;if(!gh)collide(c,.4)}if(gh){c.x=clamp(c.x,4,SIZE-4);c.z=clamp(c.z,4,SIZEZ-4)}
 if(pwHas('jump')){if(keys.has(' ')&&!(foot.y>.01)){foot.vy=11;H.sfx('door')}if(foot.vy||foot.y>0){foot.vy=(foot.vy||0)-26*dt;foot.y=(foot.y||0)+foot.vy*dt;if(foot.y<=0){foot.y=0;foot.vy=0}}}else if(foot.y>0&&!inCar){foot.y=0;foot.vy=0}
 const nr=(x,z)=>Math.abs(x-c.x)<5&&Math.abs(z-c.z)<5,others=[];for(const o of parked)if(nr(o.p.x,o.p.y))others.push([o.p.x,o.p.y,o.yaw]);for(const t of traffic)if(nr(t.x,t.z))others.push([t.x,t.z,t.ry]);for(const o of police)if(nr(o.p.x,o.p.y))others.push([o.p.x,o.p.y,o.yaw]);
 for(const[x,z,y]of others){const cc=circles(x,z,y);for(let k=0;k<4;k+=2){const dx=c.x-cc[k],dz=c.z-cc[k+1],d=Math.hypot(dx,dz);if(d<1.5&&d>0){c.x+=dx/d*(1.5-d);c.z+=dz/d*(1.5-d)}}}
 foot.p.set(c.x,c.z);animPed(foot,Math.hypot(vx,vz),dt);if(foot.punchT>0){foot.punchT-=dt;foot.armR=-1.6}
}
function carHits(a,dt){
 let imp=0;const ca=circles(a.p.x,a.p.y,a.yaw);
 const res=(bx,bz,bv,onB,rr=a.bike?1.55:2.25)=>{for(let i=0;i<4;i+=2){const dx=ca[i]-bx,dz=ca[i+1]-bz,d=Math.hypot(dx,dz);if(d<rr&&d>0){const nx=dx/d,nz=dz/d,pen=rr-d;a.p.x+=nx*pen*.6;a.p.y+=nz*pen*.6;
  const rv=(a.v.x-bv.x)*nx+(a.v.y-bv.y)*nz;if(rv<0){a.v.x-=1.1*rv*nx*.7;a.v.y-=1.1*rv*nz*.7;imp=Math.max(imp,-rv);onB&&onB(nx,nz,-rv,pen)}return true}}return false};
 for(const t of traffic){if(Math.abs(t.x-a.p.x)>7||Math.abs(t.z-a.p.y)>7)continue;const cb=circles(t.x,t.z,t.ry);for(let k=0;k<4;k+=2)if(res(cb[k],cb[k+1],{x:t.dx*t.sp,y:t.dz*t.sp},(nx,nz,r,pen)=>{t.kvx-=nx*r*.8;t.kvz-=nz*r*.8;t.stun=2.5;t.kx-=nx*pen*.4;t.kz-=nz*pen*.4;if(a===player&&inCar&&r>12)crime(1,'car')}))break}
 for(const o of parked){if(o===a||Math.abs(o.p.x-a.p.x)>7||Math.abs(o.p.y-a.p.y)>7)continue;const cb=o.bike?[o.p.x,o.p.y,o.p.x,o.p.y]:circles(o.p.x,o.p.y,o.yaw);for(let k=0;k<4;k+=2)if(res(cb[k],cb[k+1],{x:0,y:0},(nx,nz,r)=>{o.p.x-=nx*.15;o.p.y-=nz*.15;o.sync()},(a.bike||o.bike)?1.55:2.25))break}
 for(const o of police){if(o===a||Math.abs(o.p.x-a.p.x)>7||Math.abs(o.p.y-a.p.y)>7)continue;const cb=circles(o.p.x,o.p.y,o.yaw);for(let k=0;k<4;k+=2)if(res(cb[k],cb[k+1],o.v,(nx,nz,r)=>{o.v.x-=nx*r*.5;o.v.y-=nz*r*.5;if(a===player&&r>12)crime(1,'cop')}))break}
 if(a!==player&&inCar){const cb=circles(player.p.x,player.p.y,player.yaw);for(let k=0;k<4;k+=2)if(res(cb[k],cb[k+1],player.v,(nx,nz,r)=>{player.v.x-=nx*r*.5;player.v.y-=nz*r*.5}))break}
 if(a!==player&&!inCar){const dx=foot.p.x-a.p.x,dz=foot.p.y-a.p.y,d=Math.hypot(dx,dz);if(d<2.2&&d>0){foot.p.x+=dx/d*(2.2-d);foot.p.y+=dz/d*(2.2-d)}}
 return imp;
}


/* ---------- vida da cidade: estacionados, dinheiro, assaltos, casa, celular, entregas ---------- */
const PTL=()=>document.documentElement.lang==='pt-BR';
function curbSpot(near){const pp=pp2(),R0=spawnR(),kk=Math.ceil(R0/CELL)+1,ci=Math.round(pp.x/CELL),cj=Math.round(pp.y/CELL);
 for(let k=0;k<20;k++){const side=Math.random()<.5?1:-1;let x,z,yaw,i,j;
  if(Math.random()<.5){i=clamp(ci+(Math.random()*(2*kk+1)|0)-kk,1,NX);j=clamp(cj+(Math.random()*(2*kk+1)|0)-kk,0,NZ-1);x=i*CELL+side*6.4;z=j*CELL+HALF+6+Math.random()*(CELL-ROAD-12);yaw=side<0?0:PI;if(district(Math.min(i,NX-1),j)==='port')continue}
  else{i=clamp(ci+(Math.random()*(2*kk+1)|0)-kk,0,NX-1);j=clamp(cj+(Math.random()*(2*kk+1)|0)-kk,1,NZ-1);z=j*CELL+side*6.4;x=i*CELL+HALF+6+Math.random()*(CELL-ROAD-12);yaw=side>0?PI/2:-PI/2;if(district(i,j)==='port')continue}
  const d=Math.hypot(x-pp.x,z-pp.y);if(near?d>R0:(d>R0||d<R0*.35||inView(x,z,3)))continue;
  if(parked.some(o=>Math.abs(o.p.x-x)<7&&Math.abs(o.p.y-z)<7))continue;return[x,z,yaw]}return null}
function spawnParked(near){if(MODCITY)return false;const s=curbSpot(near);if(!s)return false;const col=TCOL[Math.random()*TCOL.length|0],m=new THREE.Group();m.userData.wh=[];m.userData.sh=new THREE.Group();
 const v=new Veh(m,40,19);v.col=col;v.world=1;v.pk=1;v.p.set(s[0],s[1]);v.yaw=s[2];v.sync();parked.push(v);return true}
function dropCash(x,z,v){drops.push({x,z,v,t:0});if(drops.length>70)drops.shift()}
const pcd={};function queueSnap(kind,delay=.4,cd=10){if(time<(pcd[kind]||0)||snapQ.length>2)return;pcd[kind]=time+cd;if(FULL&&Math.random()<.5)return;snapQ.push({kind,t:delay})}
function witnessCheck(x,z,occ){// a policia viu (chance alta) ou alguem por perto denuncia (chance) -> 1 estrela depois de uns segundos
 for(const c of police){if(Math.hypot(c.p.x-x,c.p.y-z)<55&&Math.random()<.8){wanted=Math.max(wanted,1);evade=0;cleanT=0;return}}
 let n=0;for(const o of peds){if(o.state==='down'||o.kid||o.cop||o.perm||o.sim===false)continue;if(Math.abs(o.p.x-x)<30&&Math.abs(o.p.y-z)<30)n++}
 const p=occ?Math.min(.75,.35+n*.08):(n?Math.min(.5,.15+n*.06):0);if(Math.random()<p)reportT=rnd(4,8)}
const nearSpot=(p,r)=>p&&Math.hypot(p[0]-foot.p.x,p[1]-foot.p.y)<r;
const robbable=o=>(o.state==='walk'||o.state==='idle')&&!o.kid&&!o.cop&&!o.guard&&!o.stay&&!o.perm&&!o.robbed&&o.sim!==false;
function storeNear(r){for(const s of G.stores){if(!s.c||Math.abs(s.x-foot.p.x)>14||Math.abs(s.z-foot.p.y)>14)continue;if(Math.hypot(s.c.p.x-foot.p.x,s.c.p.y-foot.p.y)<r)return s}return null}
function pedNear(r){let best=null,bd=r;for(const o of peds){if(Math.abs(o.p.x-foot.p.x)>r||Math.abs(o.p.y-foot.p.y)>r||!robbable(o))continue;const d=Math.hypot(o.p.x-foot.p.x,o.p.y-foot.p.y);if(d<bd){bd=d;best=o}}return best}
function tryInteract(){if(!FULL)return false;
 const h=G.house;if(h){if(nearSpot(h.bed,2.4)){sleepSave();return true}if(nearSpot(h.fridge,1.9)){eatPizza();return true}if(h.kit&&nearSpot(h.kit.oven,1.9)){cookPizza();return true}}
 if(station&&nearTV()){if(!G.tv.st)stOn();else stFull(true);return true}
 if(pets&&inPetShop()){pets.openEd();return true}
 if(fuelNear(2.8)){buyGalao();return true}
 if(pets&&pets.near(1.5)){pets.pat();return true}
 if(chef&&nearSpot(chef.spot,2.6)){chefBake();return true}
 const s=storeNear(3.4);if(s){robStore(s);return true}
 const o=pedNear(1.9);if(o&&!nearCar()){robPed(o);return true}if(o){const c=nearCar(),dc=c?Math.hypot((c.o.p?c.o.p.x:c.o.x)-foot.p.x,(c.o.p?c.o.p.y:c.o.z)-foot.p.y):9;if(Math.hypot(o.p.x-foot.p.x,o.p.y-foot.p.y)<dc){robPed(o);return true}}
 return false}
function robStore(s){if(s.cd>0){msg(PTL()?'O caixa tá vazio. Volta mais tarde.':'The register is empty. Come back later.','#ffd23f',2);return}
 s.cd=150;s.c.robT=5;if(s.e)s.e.robT=5;foot.punchT=.35;H.sfx('smash');const v=150+(Math.random()*251|0);
 for(let k=0;k<3;k++)dropCash(s.clerk[0]+rnd(-1.2,1.2),s.fz+2.1+rnd(-.3,.3),Math.round(v/3));
 wanted=Math.max(wanted,2);evade=0;cleanT=0;queueSnap('store',.5,20)}
function robPed(o){o.robbed=1;foot.punchT=.35;foot.yaw=Math.atan2(o.p.x-foot.p.x,o.p.y-foot.p.y);H.sfx('smash');
 dropCash(o.p.x+(foot.p.x-o.p.x)*.4,o.p.y+(foot.p.y-o.p.y)*.4,10+(Math.random()*51|0));o.state='flee';o.t=rnd(4,6);o.expr='scared';
 witnessCheck(o.p.x,o.p.y,true);queueSnap('rob',.35,15)}
function spawnOwned(e){const m=e.b?bikeMesh(e.col,false):carMesh(e.col,'park'),v=new Veh(m,e.mx||(e.b?48:40),e.ac||(e.b?24:19));if(e.b)v.setBike();v.col=e.col;v.world=1;v.mine=1;if(e.fu!=null)v.fu=+e.fu;if(e.ev)v.ev=1;if(e.tn){v.tn=e.tn;v.tnB={mx:v.max,ac:v.acc};v.max*=1+.12*(e.tn.m|0);v.acc*=1+.2*(e.tn.t|0)}if(e.md&&!e.b){const c=(window.__rnMods&&window.__rnMods.cars||[]).find(q=>q.n===e.md);if(c)modTag(v,c)}v.p.set(e.x,e.z);v.yaw=e.y||0;v.sync();scene.add(m);parked.push(v);return v}
function inGar(x,z){const g=G.gar;return g&&x>g.x0+.2&&x<g.x1+.5&&z>g.z0+.2&&z<g.z1-.2}
function garList(){const out=[];for(const o of parked){if(!o.m||o.pk||o.modCar||!inGar(o.p.x,o.p.y))continue;o.mine=1;o.world=1;out.push({b:o.bike?1:0,col:o.col??0xff2e9a,x:+o.p.x.toFixed(2),z:+o.p.y.toFixed(2),y:+o.yaw.toFixed(3),mx:o.max,ac:o.acc,my:o===G.myCar?1:0,fu:o.fu!=null?+o.fu.toFixed(3):undefined,ev:o.ev?1:undefined,mx:o.tnB?o.tnB.mx:o.max,ac:o.tnB?o.tnB.ac:o.acc,md:o.modT?o.modN:undefined,tn:o.tn&&(o.tn.m||o.tn.t)?o.tn:undefined})}return out.slice(0,12)}
function sleepSave(){if(wanted>0){msg(PTL()?'Não dá pra dormir sendo procurado.':'You can\'t sleep while wanted.','#ffd23f',2);return}
 $('fFade').style.opacity=1;H.sfx('door');try{story&&story.onSleep()}catch(e){}setTimeout(()=>{$('fFade').style.opacity=0;const gl=garList();if(H.saveFree)H.saveFree({cash:story&&story.realCash?story.realCash(cash):cash,pizza,moto:ownBikes,gar:gl,ck:cooked,bk:bankS});const nv=gl.length;msg((PTL()?'💾 Jogo salvo':'💾 Game saved')+(nv?(PTL()?' · '+nv+(nv>1?' veículos':' veículo')+' na garagem':' · '+nv+' in the garage'):''),'#7dff5c',2)},1000)}
function eatPizza(){if(pizza>0){pizza--;stam=1;tired=false;pizzaBuff=60;H.sfx('coin');msg(PTL()?'🍕 Pizza! Corre sem cansar por 60 s':'🍕 Pizza! Sprint without tiring for 60 s','#ffd23f',2)}
 else msg(PTL()?'Geladeira vazia. Peça pizza: celular (G) → 200':'Fridge is empty. Order pizza: phone (G) → 200','#8ff9ff',2)}
function phoneCall(n){const T=(a,b)=>PTL()?a:b;try{const NM={'987654321':'mae','190':'police','195':'pizzaria neon','200':'disk pizza','7770':'pizza chef'};if(NM[n]&&window.__rnLearn)window.__rnLearn(NM[n],'npc','answers phone calls ('+n+')')}catch(e){}
 if(FULL&&n==='7770'){const nm=T('Pizzaria Neon — vagas','Pizzaria Neon — jobs');if(chef)return{icon:'👨‍🍳',name:nm,lines:[T('Fala, chef!','Hey, chef!'),T('Turno encerrado. Bom trabalho!','Shift over. Good job!')],after:chefEnd};
  if(cooked<10)return{icon:'👨‍🍳',name:nm,lines:[T('Pizzaria Neon, vagas de pizzaiolo.','Pizzaria Neon, pizza chef jobs.'),T('Você ainda não tem experiência. Asse 10 pizzas no forno de casa ('+cooked+'/10) e liga de novo!','You have no experience yet. Bake 10 pizzas in your home oven ('+cooked+'/10) and call back!')]};
  if(wanted>0||job||race&&race.st!=='end'&&race.st!=='away')return{icon:'👨‍🍳',name:nm,lines:[T('Agora não dá: resolve o que tá fazendo primeiro.','Not now: finish what you are doing first.')]};
  return{icon:'👨‍🍳',name:nm,lines:[T('Pizzaria Neon, vagas de pizzaiolo.','Pizzaria Neon, pizza chef jobs.'),T('10 pizzas assadas? Contratado! 👨‍🍳','10 pizzas baked? Hired! 👨‍🍳'),T('Já tô te trazendo pra cá…','Bringing you here now…')],after:chefStart}}
 if(FULL&&story&&story.bot&&/^#?0987654321#?$/.test(n)){const on=story.botOn();return{icon:'🤖',name:T('Irmão BOT','BOT sibling'),lines:on?[T('Fala aí!','Hey!'),T('Beleza, vou nessa. Até mais! 👋','Alright, heading out. See ya! 👋')]:[T('*bip* Irmão BOT na linha.','*beep* BOT sibling on the line.'),T('Tô indo aí jogar contigo! 🤖🏎️','On my way to play with you! 🤖🏎️')],after:()=>story.bot()}}
 if(ZC2.dial&&ZC2.dial[n]){const d=ZC2.dial[n];return{icon:'🧩',name:T('Código ','Code ')+n,lines:[T('*bip* Código aceito.','*beep* Code accepted.'),d.desc||'🧩 mod'],after:()=>{try{d.fn()}catch(e){console.error(e)}}}}
 if(n==='190')return{icon:'🚓',name:T('Polícia — 190','Police — 190'),lines:[T('190, qual a sua emergência?','190, what is your emergency?'),T('…Ok. Já localizamos você.','…Okay. We have your location.'),T('Uma viatura está a caminho.','A patrol car is on the way.')],after:()=>{wanted=Math.max(wanted,1);evade=0;cleanT=0}};
 if(n==='195'&&race&&race.st!=='end'&&race.st!=='away')return{icon:'🏍️',name:'Pizzaria Neon',lines:[T('Você tá num racha! Termina primeiro.','You are in a race! Finish it first.')]};
 if(n==='195'){if(job)return{icon:'🍕',name:'Pizzaria Neon',lines:[T('Você já tá no turno! Vai largar?','You are already on shift! Quitting?'),T('Beleza, turno encerrado.','Alright, shift over.')],after:()=>endJob(false)};
  return{icon:'🍕',name:'Pizzaria Neon',lines:[T('Pizzaria Neon, boa noite!','Pizzaria Neon, good evening!'),T('Quer trabalhar de entregador? Fechado!','Want to work as a delivery driver? Deal!'),T('Vem buscar as pizzas aqui na loja. Tá marcado no mapa.','Come get the pizzas at the shop. It is marked on the map.')],after:startJob}}
 if(n==='200'){if(cash<100)return{icon:'🍕',name:'Disk Pizza',lines:[T('Disk Pizza, boa noite!','Disk Pizza, good evening!'),T('A pizza custa R$ 100… seu saldo não dá.','The pizza costs $100… you don\'t have enough.')]};
  return{icon:'🍕',name:'Disk Pizza',lines:[T('Disk Pizza, boa noite!','Disk Pizza, good evening!'),T('Uma pizza grande, R$ 100. Pago!','One large pizza, $100. Paid!'),T('Chega na sua geladeira em uns 20 segundos.','It will be in your fridge in about 20 seconds.')],after:()=>{if(cash>=100){cash-=100;pizzaT.push(20)}}}}
 if(n==='250')return{icon:'🕶️',name:T('Código 250','Code 250'),lines:[T('*bip* Código aceito.','*beep* Code accepted.'),T('A polícia perdeu seu rastro.','The police lost your trail.')],after:()=>{wanted=0;evade=0;cleanT=0;reportT=0;clearCrimes();H.sfx('coin');msg(PTL()?'🕶️ Cheat: polícia despistada':'🕶️ Cheat: police lost you','#7dff5c',2)}};
 if(n==='1234567890')return{icon:'🔓',name:T('Código 1234567890','Code 1234567890'),lines:[T('*bip* Código aceito.','*beep* Code accepted.'),T('Menu completo liberado (corridas, extras).','Full menu unlocked (races, extras).')],after:()=>{try{localStorage.setItem('rotaNeon.unlock','1');window.__rnUnlock&&window.__rnUnlock()}catch(e){}}};
 if(n==='##02##'&&FULL)return{icon:'🏠',name:T('Código ##02##','Code ##02##'),lines:[T('*bip* Código aceito.','*beep* Code accepted.'),T('Indo pra casa…','Going home…')],after:()=>goHome()};
 if(n==='555'&&FULL)return{icon:'🚨',name:T('Código 555','Code 555'),lines:[T('*bip* Código aceito.','*beep* Code accepted.'),T('A polícia inteira tá atrás de você!','The whole police force is after you!')],after:()=>{crashN=Math.max(crashN,20);wanted=5;evade=0;cleanT=0;H.sfx('crash');msg(PTL()?'🚨 Cheat: 5 estrelas!':'🚨 Cheat: 5 stars!')}};
 if(n==='2500')return{icon:'💰',name:T('Código 2500','Code 2500'),lines:[T('*bip* Código aceito.','*beep* Code accepted.'),T('R$ 1000 na sua conta.','$1000 in your account.')],after:()=>{cash+=1000;G.popV=1000;G.popT=1.6;H.sfx('coin');msg(PTL()?'💰 Cheat: +R$ 1000':'💰 Cheat: +$1000','#7dff5c',2)}};
 if(n==='987654321')return{icon:'👩',name:T('Mãe','Mom'),lines:[T('Alô? Filho?','Hello? Is that you?'),T('Tá comendo direito? Tem pizza na geladeira?','Are you eating well? Is there pizza in the fridge?'),T('Juízo, hein! Beijo.','Behave! Love you.')]};
 return{icon:'❔',name:n,lines:[T('O número chamado não existe.','The number you dialed does not exist.')]}}
/* casa: loading ao entrar/sair; dentro, o resto da cidade para de ser carregado (garagem nao conta) */
/* clima (Full): sol, chuva, chuva forte e temporal (vento forte, raro). A opcao Chuva liga o clima dinamico. */
const WX={k:'sol',t:150,v:0,tv:0,wind:0,flash:0,apply:1};
const WXT={sol:0,chuva:.45,forte:.8,temporal:1};
function wxSet(k,t){WX.k=k;WX.t=t||(k==='sol'?150+Math.random()*240:k==='temporal'?60+Math.random()*60:90+Math.random()*150);WX.tv=WXT[k];if(phone&&phone.weather)phone.weather(k)}
function wxTick(dt){if(!gfx.rain&&!ZC2.wxF){if(WX.k!=='sol'||WX.v>0){WX.k='sol';WX.v=0;WX.tv=0;WX.apply=1}}else{WX.t-=dt;if(WX.t<=0){const r=Math.random();wxSet(WX.k==='sol'?(r<.55?'chuva':r<.9?'forte':'temporal'):(r<.55?'sol':r<.8?'chuva':r<.95?'forte':'temporal'))}}
 const v0=WX.v;WX.v+=(WX.tv-WX.v)*Math.min(1,dt*.12);WX.wind+=((WX.k==='temporal'?16:WX.v*3)-WX.wind)*Math.min(1,dt*.3);
 if(Math.abs(WX.v-v0)>1e-4||WX.apply){WX.apply=0;const v=WX.v;rain.visible=v>.03&&!G.indoor;rain.material.opacity=.18+.3*v;ground.material.roughness=.55-.33*Math.min(1,v*1.6);scene.fog.density=.0042+.0016*v+(WX.k==='temporal'?.0012*v:0)}
 if(WX.k==='temporal'&&WX.v>.7&&!G.indoor&&Math.random()<dt/9){WX.flash=.35;H.sfx('crash')}
 if(WX.flash>0){WX.flash-=dt;renderer.toneMappingExposure=1.15+(WX.flash>.2?2.2:WX.flash>.1?.4:1.4)*Math.max(0,WX.flash)*3}else if(renderer.toneMappingExposure!==1.15)renderer.toneMappingExposure=1.15}
function inHouse(x,z,m){const h=G.house;if(!h)return false;if(x>h.x0-.05&&x<h.x1-m&&z>h.z0&&z<h.z1)return true;const k=h.kit;return!!(k&&x>k.x0+m&&x<k.x1+.05&&z>k.z0&&z<k.z1)}
function indoorTick(){const hs=G.house;if(!hs||G.inBusy)return;const x=foot.p.x,z=foot.p.y;
 const want=!!ZC2.jail||!inCar&&inHouse(x,z,G.indoor?.15:1.1);if(want===!!G.indoor)return;
 G.inBusy=true;const f=$('fFade');f.dataset.t=PTL()?'CARREGANDO…':'LOADING…';f.classList.add('ld');f.style.transition='opacity .25s';f.style.opacity=1;
 setTimeout(()=>{G.indoor=want;applyIndoor();setTimeout(()=>{f.style.opacity=0;setTimeout(()=>{f.classList.remove('ld');f.style.transition='';G.inBusy=false},260)},want?550:750)},260)}
function applyIndoor(){const i=!!G.indoor;camera.far=i?48:1400;camera.updateProjectionMatrix();csm.updateFrustums();skyGroup.scale.setScalar(i?.04:1);G.cullT=0;
 for(const im of[pedLOD,carLOD,tailLOD,headLOD,bikeLOD,parkPaint,parkRest,coinMesh,cashMesh])if(im)im.visible=!i;

 rain.visible=!!gfx.rain&&!i&&(!FULL||WX.v>.03);if(H.indoor)H.indoor(i)}
/* copa: assar pizza no forno de casa; 10 pizzas liberam a vaga de pizzaiolo (ligar 7770) */
function cookPizza(){const pt=PTL();if(cookT>0){msg(pt?'🍕 Já tá assando…':'🍕 Already baking…','#ffd23f',1.5);return}cookT=6;H.sfx('door');msg(pt?'🔥 Assando… (6 s)':'🔥 Baking… (6 s)','#ff8a3c',2)}
function chefStart(){const s=G.stores.find(x=>x.pz);if(!s)return;$('fFade').style.opacity=1;setTimeout(()=>{if(inCar){player.v.set(0,0);if(parked.indexOf(player)<0)parked.push(player);inCar=false;footOut()}
 const sp=[s.clerk[0]+1.3,s.clerk[1]];foot.armL=foot.armR=null;foot.p.set(sp[0],sp[1]);foot.yaw=PI;foot.vel.set(0,0);camYaw=0;camInit=false;chef={s,spot:sp,n:0,earn:0,t:0};$('fFade').style.opacity=0;H.sfx('door');
 msg(PTL()?'👨‍🍳 Você é pizzaiolo!':'👨‍🍳 You are a pizza chef!','#ffd23f',2.5)},700)}
function chefEnd(){if(!chef)return;msg((PTL()?'Fim do turno: R$ ':'Shift over: $')+chef.earn,'#7dff5c',2.5);chef=null}
function chefBake(){if(chef.t>0){msg(PTL()?'Calma…':'Hold on…','#ffd23f',1.2);return}chef.t=4;H.sfx('door');msg(PTL()?'🍕 Fazendo…':'🍕 Making…','#ff8a3c',1.5)}
function cookTick(dt){if(cookT>0){cookT-=dt;if(cookT<=0){cookT=0;cooked++;pizza++;H.sfx('coin');const pt=PTL();msg(cooked===10?(pt?'🍕 10 pizzas! Liga 7770':'🍕 10 pizzas! Call 7770'):(pt?'🍕 Pizza pronta! ('+Math.min(cooked,10)+'/10)':'🍕 Pizza ready! ('+Math.min(cooked,10)+'/10)'),'#7dff5c',2.5)}}
 if(chef&&chef.t>0){chef.t-=dt;if(chef.t<=0){chef.t=0;chef.n++;chef.earn+=40;cash+=40;H.sfx('coin');msg(PTL()?'+R$ 40 🍕':'+$40 🍕','#7dff5c',1.4)}}}
function goHome(){const h=G.house;if(!h)return;$('fFade').style.opacity=1;setTimeout(()=>{if(inCar){player.v.set(0,0);player.p.set(h.drive[0],h.drive[1]);player.yaw=h.drive[2];player.sync();if(parked.indexOf(player)<0)parked.push(player);inCar=false;footOut()}
 foot.armL=foot.armR=null;foot.p.set(h.spawn[0],h.spawn[1]);foot.yaw=-PI/2;foot.vel.set(0,0);camYaw=PI/2;camInit=false;H.sfx('door');$('fFade').style.opacity=0;msg(PTL()?'🏠 Em casa':'🏠 Home','#7dff5c',2)},700)}
function jobTarget(minD,maxD){const pp=pp2();for(let k=0;k<80;k++){const o={li:clamp(Math.floor(pp.x/CELL)+(Math.random()*15|0)-7,0,NX-1),lj:clamp(Math.floor(pp.y/CELL)+(Math.random()*15|0)-7,0,NZ-1),s:Math.random()*200,dir:1};const[x,z]=ringPos(o),d=Math.hypot(x-pp.x,z-pp.y);if(d>minD&&d<maxD&&district(o.li,o.lj)!=='port')return[x,z]}return[clamp(pp.x-250,40,SIZE-40),pp.y]}
function startJob(){const s=G.stores.find(s=>s.pz);job={stage:'pick',n:0,tot:3,tgt:s?[s.door[0],s.door[1]]:jobTarget(60,200),t:0,lim:0,dist:0}}
function nextDrop(){const t=jobTarget(150,520),pp=pp2();job.tgt=t;job.dist=Math.hypot(t[0]-pp.x,t[1]-pp.y);job.t=0;job.lim=job.dist/8+20}
function endJob(done){if(!job)return;if(done){cash+=50;msg(PTL()?'🍕 Turno completo! +R$ 50 de bônus':'🍕 Shift complete! +$50 bonus','#ffd23f',2)}job=null;G.marker.visible=false}
function lifeTick(dt,pp){
 // dinheiro no chao: passa por cima pra pegar
 let cn=0;const d1=_o3,MAG=pwHas('mag');for(let i=drops.length-1;i>=0;i--){const c=drops[i];c.t+=dt;if(MAG){const mx=pp.x-c.x,mz=pp.y-c.z,md=Math.hypot(mx,mz);if(md<40&&md>.1){const st=Math.min(md,30*dt);c.x+=mx/md*st;c.z+=mz/md*st}}const dx=c.x-pp.x,dz=c.z-pp.y,dd=dx*dx+dz*dz;
  if(dd<(inCar?7.8:2.2)){cash+=c.v;G.popV=c.v;G.popT=1.6;H.sfx('coin');drops.splice(i,1);continue}
  if(c.t>90){drops.splice(i,1);continue}
  if(dd>9e4||cn>=80)continue;d1.position.set(c.x,.3+Math.abs(Math.sin(time*2.5+i))*.18,c.z);d1.rotation.set(0,time*1.6+i,0);d1.updateMatrix();cashMesh.setMatrixAt(cn++,d1.matrix)}
 cashMesh.count=cn;cashMesh.instanceMatrix.needsUpdate=true;G.popT=(G.popT||0)-dt;
 if(!FULL){let n2=0;coins.forEach((c,i)=>{if(Math.hypot(c.x-pp.x,c.z-pp.y)<(inCar?2.6:1.4)){cash+=10;H.sfx('coin');placeCoin(c)}const cdx=c.x-pp.x,cdz=c.z-pp.y;if(cdx*cdx+cdz*cdz>1e5)return;
  d1.position.set(c.x,1.3+Math.sin(time*3+i)*.2,c.z);d1.rotation.set(0,time*2+i,0);d1.updateMatrix();coinMesh.setMatrixAt(n2++,d1.matrix)});coinMesh.count=n2;coinMesh.instanceMatrix.needsUpdate=true}
 for(const s of G.stores)if(s.cd>0)s.cd-=dt;
 if(reportT>0){reportT-=dt;if(reportT<=0){wanted=Math.max(wanted,1);evade=0;cleanT=0}}
 if(pizzaBuff>0)pizzaBuff-=dt;
 for(let i=pizzaT.length-1;i>=0;i--){pizzaT[i]-=dt;if(pizzaT[i]<=0){pizzaT.splice(i,1);H.sfx('coin');if(FULL){pizza++;msg(PTL()?'🍕 Sua pizza chegou na geladeira!':'🍕 Your pizza is in the fridge!','#ffd23f',2)}else{pizzaBuff=60;stam=1;tired=false;msg(PTL()?'🍕 Pizza entregue! Você comeu e corre sem cansar por 60 s':'🍕 Pizza delivered! You ate it: sprint without tiring for 60 s','#ffd23f',2)}}}
 if(G.pizzaBox)G.pizzaBox.visible=pizza>0;
 for(const q of snapQ)q.t-=dt;
 if(gps.wp){gps.t-=dt;const d=Math.hypot(gps.wp.x-pp.x,gps.wp.z-pp.y);if(d<14){gps.wp=null;gps.route=null;G.wpMarker.visible=false;H.sfx('coin');msg(PTL()?'📍 Você chegou no destino!':'📍 You arrived!','#ff8ad8',2)}
  else{if(gps.t<=0){gps.t=.6;const a=nearestNode(pp.x,pp.y),b=nearestNode(gps.wp.x,gps.wp.z),path=bfs(a,b).map(n=>nodeP(...n));const r=[[pp.x,pp.y]];const a0=nodeP(...a);if(path.length===0||Math.hypot(a0[0]-pp.x,a0[1]-pp.y)<CELL*.5)r.push(a0);r.push(...path,[gps.wp.x,gps.wp.z]);gps.route=r}else if(gps.route)gps.route[0]=[pp.x,pp.y];
   G.wpMarker.position.set(gps.wp.x,0,gps.wp.z);G.wpMarker.visible=true}}
 if(job){job.t+=dt;const d=Math.hypot(job.tgt[0]-pp.x,job.tgt[1]-pp.y);
  if(d<4.5){if(job.stage==='pick'){job.stage='go';nextDrop();H.sfx('coin');msg(PTL()?'🍕 Pegou 3 pizzas! Leve até o ponto amarelo.':'🍕 Got 3 pizzas! Take them to the yellow marker.','#ffd23f',2)}
   else{const ok=job.t<job.lim,pay=Math.round(35+job.dist*.06+(ok?25:0));cash+=pay;G.popV=pay;G.popT=1.6;job.n++;H.sfx('coin');queueSnap('pizza',.2,60);msg((PTL()?'🍕 Entregue! +R$ ':'🍕 Delivered! +$')+pay+(ok?(PTL()?' (no tempo)':' (on time)'):''),'#7dff5c',2);if(job.n>=job.tot)endJob(true);else nextDrop()}}
  if(job){G.marker.position.set(job.tgt[0],0,job.tgt[1]);G.marker.visible=true}}
}
/* ---------- racha do Kaique (celular 2.0, so no Full): casa dele nos Jardins -> ilha, de moto a 200 km/h ---------- */
let race=null,ownBikes=0,cooked=0,cookT=0,chef=null;const KQ={x:8*CELL+30,z:4*CELL};
function racePts(){const L=LANEOFF+1.4,raw=[[KQ.x,KQ.z+L],[SIZE-L,KQ.z+L],[SIZE-L,ZC+L],[IX0+150,ZC+L]],pts=[raw[0]],RC=14;
 for(let i=1;i<raw.length-1;i++){const a=raw[i-1],b=raw[i],c=raw[i+1],d1=Math.hypot(b[0]-a[0],b[1]-a[1]),d2=Math.hypot(c[0]-b[0],c[1]-b[1]),u1=[(b[0]-a[0])/d1,(b[1]-a[1])/d1],u2=[(c[0]-b[0])/d2,(c[1]-b[1])/d2],p0=[b[0]-u1[0]*RC,b[1]-u1[1]*RC],p2=[b[0]+u2[0]*RC,b[1]+u2[1]*RC];
  for(let k=0;k<=8;k++){const t=k/8,m=1-t;pts.push([m*m*p0[0]+2*m*t*b[0]+t*t*p2[0],m*m*p0[1]+2*m*t*b[1]+t*t*p2[1]])}}
 pts.push(raw[raw.length-1]);const S=[0];for(let i=1;i<pts.length;i++)S.push(S[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 const turns=[];for(let i=1;i<pts.length-1;i++){const a=Math.atan2(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]),b=Math.atan2(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);let d=Math.abs(b-a);if(d>PI)d=2*PI-d;if(d>.05)turns.push(S[i])}
 return{pts,S,len:S[S.length-1],turns}}
function pathAt(R,s){const{pts,S}=R;let i=1;while(i<S.length-1&&S[i]<s)i++;const t=clamp((s-S[i-1])/Math.max(.001,S[i]-S[i-1]),0,1),a=pts[i-1],b=pts[i];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1])]}
function pathProg(R,x,z){let best=1e9,bs=0;const{pts,S}=R;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l2,0,1),px=a[0]+dx*t,pz=a[1]+dz*t,d=(x-px)**2+(z-pz)**2;if(d<best){best=d;bs=S[i-1]+Math.sqrt(l2)*t}}return bs}
function nameTag(t,col){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='rgba(20,6,40,.75)';g.beginPath();g.roundRect(8,8,240,48,18);g.fill();g.font='900 30px sans-serif';g.textAlign='center';g.fillStyle=col;g.fillText(t,128,43);
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true,fog:false}));s.scale.set(2.6,.65,1);s.position.y=2.6;s.renderOrder=5;return s}
function startRace(kind,stk){if(!FULL)return'no';if(race)return'busy';if(job)return'job';if(wanted>0)return'wanted';const CAR=kind==='car';stk=stk||{t:CAR?'carro':'moto'};if(stk.t==='grana'){stk.v=clamp(Math.round(+stk.v||0),1,5000);if(cash<stk.v)return'broke'}G.kqInv=null;
 const R=racePts(),[kx,kz,ky]=pathAt(R,0);
 let prize=null;if(stk.t==='moto'||(stk.t==='carro'&&localStorage.getItem('rotaNeon.evown'))){prize=kqPrize(!CAR);if(!prize)return'allwon'}
 const km=prize?(CAR?carMesh(prize.col,'park'):bikeMesh(prize.col,true)):CAR?carMesh(0x3cf0ff,'park'):bikeMesh(0x3cf0ff,true);try{modKq(km)}catch(e){}km.add(nameTag(CAR?'KAIQUE ⚡':'KAIQUE','#8ff9ff'));scene.add(km);
 const bm=CAR?carMesh(0xff3ec8,'park'):bikeMesh(0xff3ec8,false),bk=CAR?new Veh(bm,54,25):new Veh(bm,55.6,26).setBike();bk.col=0xff3ec8;bk.world=1;bk.mine=1;bk.raceBike=1;const[rx,rz]=rightOf(ky);bk.p.set(kx-rx*3.4,kz-rz*3.4);bk.yaw=ky;bk.sync();scene.add(bm);parked.push(bk);
 try{window.__rnLearn&&window.__rnLearn('kaique','npc','races you ('+(CAR?'car':'bike')+')')}catch(e){}race={st:'go',stk,prize,R,km,bk,car:CAR,s:0,v:0,yaw:ky,lean:0,t:0,cd:0,cdN:4,time:0,away:0,warn:0};kqSync(kx,kz,ky,0);
 gps.wp={x:kx,z:kz};gps.t=0;H.sfx('beep');return'ok'}
function kqSync(x,z,yaw,dt){const m=race.km;const dy=Math.atan2(Math.sin(yaw-race.yaw),Math.cos(yaw-race.yaw));race.yaw+=dy*Math.min(1,dt*8||1);race.lean+=(clamp(-dy*race.v*.25,-.55,.55)-race.lean)*Math.min(1,dt*5||1);
 m.position.set(x,0,z);m.rotation.set(0,race.yaw,race.car?0:race.lean);const wh=m.userData.wh;wh[0].rotation.x+=race.v*(dt||0)/.3;wh[1].rotation.x=wh[0].rotation.x}
function raceEnd(won,silent){const r=race;if(!r)return;try{const K=JSON.parse(localStorage.getItem('rotaNeon.kq')||'{}');if(won)K.w=(K.w|0)+1;else K.l=(K.l|0)+1;K.d=Date.now();K.last=won?'w':'l';K.car=r.car?1:0;localStorage.setItem('rotaNeon.kq',JSON.stringify(K))}catch(e){}const pt=PTL();G.marker.visible=false;gps.wp=null;gps.route=null;G.wpMarker.visible=false;
 const sk=r.stk||{t:r.car?'carro':'moto'};
 if(sk.t==='nada'||sk.t==='grana'){// racha de zueira ou valendo dinheiro: ninguem perde veiculo
  r.bk.mine=0;r.bk.raceBike=0;
  if(won){r.st='end';r.endT=0;H.sfx('can');if(sk.t==='grana')cash+=sk.v;msg(pt?'VOCÊ VENCEU! 🏁':'YOU WON! 🏁','#7dff5c',1);setTimeout(()=>{if(running)msg(sk.t==='grana'?(pt?'💰 Ganhou R$ '+sk.v+' do Kaique!':'💰 You won $'+sk.v+' from Kaique!'):(pt?'😂 Ganhou! Mas era só zueira':'😂 You won! Just for fun though'),'#7dff5c',2)},3600);
   if(phone&&phone.kqWc)setTimeout(()=>phone.kqWc(sk.t==='grana'?pk2(['perdi R$ '+sk.v+' pra ti 😤 já te mandei, revanche!','toma teus R$ '+sk.v+' 😤 próxima é minha']):pk2(['ganhou na sorte kkkk revanche?','tá bom, tá bom, tu ganhou 😂 bora outro?'])),8000)}
  else{r.st='away';r.endT=0;let paid=0;if(sk.t==='grana'){paid=Math.min(cash,sk.v);cash-=paid}if(!silent){H.sfx('crash');msg(pt?'O KAIQUE VENCEU':'KAIQUE WON','#ff3ec8',1);setTimeout(()=>{if(running)msg(sk.t==='grana'?(pt?'😭 Perdeu R$ '+paid+' pro Kaique':'😭 Lost $'+paid+' to Kaique'):(pt?'😂 Perdeu, mas era só zueira':'😂 You lost, just for fun though'),'#ff8ad8',2)},3600)}
   if(phone&&phone.kqWc)setTimeout(()=>phone.kqWc(sk.t==='grana'?pk2(['valeu pelos R$ '+paid+' 🤑 kkkk','R$ '+paid+' no bolso 😎 quer revanche?']):pk2(['KKKKK comeu poeira 😂','fácil demais 😎 bora outro?'])),silent?2000:7000)}
  return}
 if(won){if(!r.car)ownBikes+=2;r.st='end';r.endT=0;H.sfx('can');msg(pt?'VOCÊ VENCEU! 🏁':'YOU WON! 🏁','#7dff5c',1);setTimeout(()=>{if(running)msg(r.prize?(pt?'🏆 '+r.prize.n+' ('+Math.round(r.prize.mx*3.6)+' km/h) agora é tua! Leva pra garagem':'🏆 '+r.prize.n+' is yours now!'):r.car?(pt?'⚡ O carro elétrico do Kaique agora é teu! Carrega na garagem':'⚡ Kaique\'s electric car is yours! Charge it in the garage'):(pt?'🏍️ A moto do Kaique agora é sua (e a rosa também)':'🏍️ Kaique\'s bike is yours now (and the pink one too)'),'#7dff5c',2)},3600);
  if(phone&&phone.kq)setTimeout(()=>phone.kq(r.car?(pt?'perdi meu carro elétrico num racha 😭 quem mandou apostar':'lost my electric car in a race 😭'):(pt?'perdi minha moto num racha hoje 😭 revanche amanhã, pode esperar':'lost my bike in a race tonight 😭 rematch tomorrow, you\'ll see')),9000)}
 else{r.st='away';r.endT=0;const b=r.bk;if(inCar&&player===b){enterExit()}const i=parked.indexOf(b);if(i>=0)parked.splice(i,1);if(b.m.parent)scene.remove(b.m);
  if(r.car){const pay=Math.min(cash,500);cash-=pay;r.paid=pay}if(!silent){H.sfx('crash');msg(pt?'O KAIQUE VENCEU':'KAIQUE WON','#ff3ec8',1);setTimeout(()=>{if(running)msg(r.car?(pt?'😭 Perdeu a aposta: R$ '+r.paid+' pro Kaique':'😭 Lost the bet: $'+r.paid+' to Kaique'):(pt?'😭 Ele ficou com a tua moto':'😭 He kept your bike'),'#ff8ad8',2)},3600)}
  if(phone&&phone.kq)setTimeout(()=>phone.kq(pt?'mais uma moto pra coleção 😎 valeu pela moto rosa kkkk':'another bike for the collection 😎 thanks for the pink bike lol'),silent?2000:7000)}}
const pk2=a=>a[Math.random()*a.length|0];
/* convites de racha de zueira: o Kaique chama no WhatCraude e marca a largada no mapa (sem valer nada) */
function kqInvTick(dt,pp){if(!FULL||!phone)return;if(G.kqInv){const v=G.kqInv;v.t-=dt;if(race){G.kqInv=null;return}
  if(v.t<=0){G.kqInv=null;if(phone.kqWc)phone.kqWc(pk2(['amarelou? 😂 fica pra próxima','dormiu? deixa pra depois então 😴']));return}
  if(Math.hypot(pp.x-v.x,pp.y-v.z)<16&&!wanted&&!job){const k=inCar&&player&&!player.bike?'car':'bike',r=startRace(k,{t:'nada'});if(r==='ok')msg(PTL()?(k==='car'?'🏁 Racha de zueira! Entra no carro rosa':'🏁 Racha de zueira! Sobe na moto rosa'):'🏁 Fun race! Get on the pink ride','#8ff9ff',2.5)}return}
 G.kqInvT=(G.kqInvT??420)-dt;if(G.kqInvT>0)return;G.kqInvT=480+Math.random()*420;if(race||wanted||job||G.indoor)return;
 const[sx,sz]=pathAt(racePts(),0);G.kqInv={x:sx,z:sz,t:300};if(phone.kqWc)phone.kqWc(pk2(['bora um racha de zueira? só pra brincar, sem valer nada 😂 tô te esperando na frente de casa (🏁 no teu mapa)','tô entediado… racha de brincadeira? sem aposta. vem na minha casa, marquei no teu mapa 🏁','bora correr só pela zoeira? 🏍️ largada na frente da minha casa, tá no mapa 🏁']))}
/* catalogo da garagem do Kaique: cada veiculo tem nome e velocidade; o premio do racha e o mais rapido que tu ainda nao tem */
const KQN=['Viper','Raio','Cometa','Fantasma','Trovão','Neon X','Falcão','Sombra','Turbo','Zênite','Lince','Nitro','Jaguar','Orca','Blitz','Vulcão','Pulsar','Cobra','Ícaro','Faísca','Tufão','Áries','Corsário','Fênix','Ômega'];
const KQCAT=(()=>{const cols=[0x3cf0ff,0xff3ec8,0xffd23f,0x7dff5c,0xff5a2a,0xb06cff,0xf4f4f8],o=[];for(let i=0;i<25;i++){const bike=i%2===1;o.push({i,bike,col:cols[i%7],mx:bike?54+(i*7)%11:46+(i*5)%15,ac:bike?24+(i%4):21+(i%5),n:(bike?'Moto ':'')+KQN[i]})}return o})();
function kqWon(){try{return JSON.parse(localStorage.getItem('rotaNeon.kqWon')||'[]')}catch(e){return[]}}
function kqPrize(bike){const w=kqWon();return KQCAT.filter(c=>c.bike===bike&&!w.includes(c.i)).sort((a,b)=>b.mx-a.mx)[0]||null}
/* vitrine do Kaique: 25 carros e motos na frente da casa dele (tudo fundido por material: poucas chamadas de desenho) */
function kqShowcase(){if(!FULL)return;if(G.kqShow){scene.remove(G.kqShow);G.kqShow.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose()});const k=G.chunkList.findIndex(o=>o.m===G.kqShow);if(k>=0)G.chunkList.splice(k,1)}G.kqBox=G.kqBox||[];const won=kqWon(),by=new Map(),tmp=[];let x=650.5;const z=4*CELL-HALF-2.4;
 for(let i=0;i<25;i++){const C=KQCAT[i],bike=C.bike,col=C.col;const w=bike?.7:2.1;x+=w/2;if(won.includes(i)){if(G.kqBox[i]){G.kqBox[i].x0=G.kqBox[i].x1=1e9}x+=w/2+(bike?.65:.6);continue}const m=bike?bikeMesh(col,false):carMesh(col,'park');m.position.set(x,0,z);m.rotation.y=0;m.updateMatrixWorld(true);
  if(!G.kqBox[i])G.kqBox[i]=addBox(x-w/2,z-(bike?1.1:2.3),x+w/2,z+(bike?1.1:2.3),1.4);x+=w/2+(bike?.65:.6);
  m.traverse(o=>{if(!o.isMesh)return;const nm=Object.keys(o.geometry.attributes).sort().join(','),k=o.material.uuid+'|'+nm;let e=by.get(k);if(!e)by.set(k,e={mat:o.material,cs:false,g:[]});e.cs=e.cs||o.castShadow;const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld);q.morphAttributes={};q.clearGroups();e.g.push(q)});tmp.push(m)}
 const grp=new THREE.Group();for(const e of by.values()){let geo=null;try{geo=mergeGeometries(e.g,false)}catch(er){}e.g.forEach(q=>q.dispose());if(!geo)continue;const mm=new THREE.Mesh(geo,e.mat);mm.castShadow=e.cs;mm.receiveShadow=true;grp.add(mm)}
 // letreiro neon
 const c=document.createElement('canvas');c.width=1024;c.height=160;const g=c.getContext('2d');g.fillStyle='#08121e';g.fillRect(0,0,1024,160);g.font='900 78px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#3cf0ff';g.shadowBlur=22;g.fillStyle='#8ff9ff';g.fillText('GARAGEM DO KAIQUE',512,84);
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const sg=new THREE.Mesh(new THREE.PlaneGeometry(14,2.2),new THREE.MeshBasicMaterial({map:tx}));sg.position.set((650.5+x)/2,4.6,z-3.2);grp.add(sg);
 const post=new THREE.Mesh(mergeGeometries([new THREE.BoxGeometry(.25,4.6,.25).translate((650.5+x)/2-6.6,2.3,z-3.3),new THREE.BoxGeometry(.25,4.6,.25).translate((650.5+x)/2+6.6,2.3,z-3.3)]),G.trimM);grp.add(post);
 scene.add(grp);G.chunkList.push({m:grp,x:KQ.x,z:z});G.chunks++;G.kqShow=grp}
function raceTick(dt,pp){const r=race;if(!r)return;const pt=PTL();
 if(r.st==='go'){const[sx,sz]=pathAt(r.R,0);G.marker.position.set(sx,0,sz);G.marker.visible=true;kqSync(sx,sz,r.R.turns.length?pathAt(r.R,0)[2]:r.yaw,dt);
  if(inCar&&player===r.bk&&Math.hypot(r.bk.p.x-sx,r.bk.p.y-sz)<14){r.st='cd';r.cd=0;r.cdN=4;gps.wp=null;gps.route=null;G.wpMarker.visible=false;r.hold=[r.bk.p.x,r.bk.p.y,r.bk.yaw]}return}
 if(r.st==='cd'){if(!(inCar&&player===r.bk)){r.st='go';return}r.cd-=dt;player.v.set(0,0);player.p.set(r.hold[0],r.hold[1]);player.yaw=r.hold[2];
  if(r.cd<=0){r.cdN--;r.cd=1;if(r.cdN>0){msg(String(r.cdN),'#ffd23f',1);H.sfx('count')}else{msg(pt?'VAI!':'GO!','#7dff5c',1);H.sfx('go');r.st='run';const e=r.R.pts[r.R.pts.length-1];gps.wp={x:e[0],z:e[1]};gps.t=0}}return}
 const e=r.R.pts[r.R.pts.length-1];
 if(r.st==='run'){r.time+=dt;
  // Kaique: acelera nas retas, freia antes das curvas; um pouco de "elastico" pra disputa ficar boa
  const ps=pathProg(r.R,pp.x,pp.y),gap=ps-r.s;let vmax=gap>120?54:gap<-180?43:gap<-60?47:50.5;let lim=vmax;for(const ts of r.R.turns){const dd=ts-r.s;if(dd>-14&&dd<0)lim=Math.min(lim,17);else if(dd>=0)lim=Math.min(lim,Math.sqrt(17*17+2*24*dd))}
  if(r.v<lim)r.v=Math.min(lim,r.v+11*dt*(1-r.v/62));else r.v=Math.max(lim,r.v-26*dt);r.s+=r.v*dt;const[x,z,y]=pathAt(r.R,Math.min(r.s,r.R.len));kqSync(x,z,y,dt);
  G.marker.position.set(e[0],0,e[1]);G.marker.visible=true;r.prog=ps;
  if(Math.hypot(pp.x-e[0],pp.y-e[1])<16){if(inCar&&player===r.bk){raceEnd(true);return}if(r.warn<=0){msg(r.car?(pt?'Tem que chegar no carro do racha!':'You have to arrive in the race car!'):(pt?'Tem que chegar na moto do racha!':'You have to arrive on the race bike!'),'#ffd23f',2);r.warn=4}}
  r.warn-=dt;if(r.s>=r.R.len){raceEnd(false);return}return}
 if(r.st==='away'){// perdeu: o Kaique continua andando pela ilha e some
  r.endT+=dt;r.v=Math.min(30,r.v);r.yaw+=dt*.0;const fx=Math.sin(r.yaw),fz=Math.cos(r.yaw);r.km.position.x+=fx*r.v*dt;r.km.position.z+=fz*r.v*dt;
  if(r.endT>9){scene.remove(r.km);race=null}return}
 if(r.st==='end'){// ganhou: o Kaique chega, desce da moto e ela fica pra voce
  if(r.s<r.R.len){r.v=Math.min(r.v,40);r.s+=r.v*dt;const[x,z,y]=pathAt(r.R,Math.min(r.s,r.R.len));kqSync(x,z,y,dt);return}
  const[x,z,y]=pathAt(r.R,r.R.len);scene.remove(r.km);const P=r.prize&&(r.stk&&(r.stk.t==='moto'||r.stk.t==='carro'))?r.prize:null,pc=P?P.col:0x3cf0ff,m=r.car?carMesh(pc,'park'):bikeMesh(pc,false),v=r.car?new Veh(m,P?P.mx:52,P?P.ac:23):new Veh(m,P?P.mx:55.6,P?P.ac:26).setBike();if(P){try{const w=kqWon();if(!w.includes(P.i))w.push(P.i);localStorage.setItem('rotaNeon.kqWon',JSON.stringify(w))}catch(e){}try{kqShowcase()}catch(e){}}const sk2=r.stk||{t:r.car?'carro':'moto'},give=sk2.t==='carro'||sk2.t==='moto';if(r.car&&give&&!P){v.ev=1;v.fu=.6;try{localStorage.setItem('rotaNeon.evown','1')}catch(e){}}v.col=0x3cf0ff;v.world=1;v.mine=give?1:0;const[rx,rz]=rightOf(y);v.p.set(x+rx*2,z+rz*2);v.yaw=y;v.sync();scene.add(m);parked.push(v);
  const k=idlePed(x+rx*3.6,z+rz*3.6,y+PI,false);k.stay=1;race=null}}
/* ---------- sombras irrealistas (Full): sem shadow map; manchas no chao. Irrealista = retangulos nos predios e carros; Ultra = borrao em tudo ---------- */
let shB=null,shS=null,shD=null,shMode=0;
function shTex(round){return canvasTex(128,128,c=>{c.fillStyle='#000';c.fillRect(0,0,128,128);c.filter='blur(10px)';c.fillStyle='#fff';if(round){c.beginPath();c.ellipse(64,64,42,42,0,0,7);c.fill()}else{c.fillRect(22,22,84,84)}})}
function ensureShadows(mode){shMode=mode;
 if(!shB){const geo=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);G.shRect=shTex(0);G.shRound=shTex(1);
  const mk=(n)=>{const m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:0x000000,alphaMap:G.shRect,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),n);m.frustumCulled=false;m.renderOrder=1;m.count=0;scene.add(m);return m};
  const lx=.92,lz=.39,o=new THREE.Object3D();
  shB=mk(G.bfp.length+2);G.bfp.forEach((b,i)=>{const off=Math.min(b[4]*.9,45);o.position.set(b[0]+lx*off*.5,.2,b[1]+lz*off*.5);o.rotation.set(0,0,0);o.scale.set(b[2]+lx*off+2,1,b[3]+lz*off+2);o.updateMatrix();shB.setMatrixAt(i,o.matrix)});shB.count=G.bfp.length;shB.instanceMatrix.needsUpdate=true;
  const st=[...(G.palmsP||[]).map(p=>[p[0]+1.6,p[1]+.7,3.4*p[2]]),...lampsPos.map(l=>[l[0]+.8,l[1]+.3,1.6])];shS=mk(st.length+1);st.forEach((p,i)=>{o.position.set(p[0],.2,p[1]);o.scale.set(p[2],1,p[2]);o.updateMatrix();shS.setMatrixAt(i,o.matrix)});shS.count=st.length;shS.instanceMatrix.needsUpdate=true;
  shD=mk(320)}
 const on=mode>0;shB.visible=on;shS.visible=mode===2;shD.visible=on;
 const tx=mode===2?G.shRound:G.shRect;for(const m of[shB,shD]){if(m.material.alphaMap!==tx){m.material.alphaMap=tx;m.material.needsUpdate=true}}shS.material.alphaMap=G.shRound;
 shB.material.opacity=mode===2?.45:.55}
const _so=new THREE.Object3D();
function shTick(){if(!shD||!shMode)return;let n=0;const pp=pp2(),R2=140*140,lx=.92,lz=.39;
 const put=(x,z,yaw,w,l,y)=>{if(n>=320)return;_so.position.set(x+lx*.5,y,z+lz*.5);_so.rotation.set(0,yaw,0);_so.scale.set(w,1,l);_so.updateMatrix();shD.setMatrixAt(n++,_so.matrix)};
 const car=(x,z,yaw,bike)=>{const dx=x-pp.x,dz=z-pp.y;if(dx*dx+dz*dz>R2)return;if(shMode===2)put(x,z,yaw,bike?1.2:2.8,bike?2.4:5.2,.05);else put(x,z,yaw,bike?.9:2.3,bike?2:4.8,.05)};
 if(inCar)car(player.p.x,player.p.y,player.yaw,player.bike);
 for(const t of traffic)car(t.x,t.z,t.ry,t.bike);for(const c of police)car(c.p.x,c.p.y,c.yaw,false);for(const o of parked)car(o.p.x,o.p.y,o.yaw,o.bike);
 if(race&&race.km)car(race.km.position.x,race.km.position.z,race.yaw,true);
 if(shMode===2){put(foot.p.x,foot.p.y,0,1,1,.21);for(const o of peds){if(o.dead)continue;const dx=o.p.x-pp.x,dz=o.p.y-pp.y;if(dx*dx+dz*dz>90*90)continue;const k=o.sc||1;put(o.p.x,o.p.y,0,.95*k,.95*k,.21)}}
 shD.count=n;shD.instanceMatrix.needsUpdate=true}
/* ---------- TV da sala: espelha a tela do celular (Dev Tools > Depuracao USB > app Espelhar) ---------- */
function tvConnect(on,mode){const t=G.tv;if(!t)return'no';if(!on){t.on=false;if(!t.st)t.m.visible=false;return'off'}
 const hs=G.house,pp=pp2();
 if(mode==='wifi'){if(Math.hypot(pp.x-t.x,pp.y-t.z)>100)return'far100'}
 else if(inCar||!inHouse(foot.p.x,foot.p.y,0))return'far';
 t.on=true;t.mode=mode||'usb';t.m.visible=true;t.t=0;t.buf=t.buf||[];t.buf.length=0;t.dl=500;t.dlT=600;t.dlN=0;return'ok'}
function tvBright(v){const t=G.tv;if(!t)return;const k=clamp(+v||.7,.1,1)*.8;t.tm.color.setScalar(k)}
function tvState(){const t=G.tv;return t&&t.on?{on:1,mode:t.mode,delay:Math.round(t.dl||0)}:{on:0}}
let tvCamCv=null,tvMgCv=null;const mgCv=()=>tvMgCv&&performance.now()-tvMgCv.live<1500?tvMgCv:null;
// Wi-Fi: imagem com atraso de proposito (200 ms a 1,2 s, sorteado e mudando com o tempo)
// ajusta a imagem a proporcao do poligono da TV (le o tamanho da malha e da textura): corta o excesso em vez de esticar
function tvUV(a){const t=G.tv,pa=t.m.geometry.parameters,A=pa.width/pa.height,uv=t.m.geometry.attributes.uv;if(t.uvA===a)return;t.uvA=a;
 let u0=0,u1=1,v0=0,v1=1;if(a>0){if(a<A){const f=a/A;v0=(1-f)/2;v1=1-v0}else{const f=A/a;u0=(1-f)/2;u1=1-u0}}
 uv.setXY(0,u0,v1);uv.setXY(1,u1,v1);uv.setXY(2,u0,v0);uv.setXY(3,u1,v0);uv.needsUpdate=true}
function tvTick(dt){const t=G.tv;if(t.st)return;tvRes();t.t-=dt;const cam=phone.camRect&&phone.camRect()&&fpRT;
 if(t.mode==='wifi'){const pp=pp2();if(Math.hypot(pp.x-t.x,pp.y-t.z)>100){t.on=false;t.m.visible=false;if(phone.tvLost)phone.tvLost();return}
  t.dlN-=dt;if(t.dlN<=0){t.dlT=200+Math.random()*1000;t.dlN=1.5+Math.random()*3.5}t.dl+=(t.dlT-t.dl)*Math.min(1,dt*1.5);
  if(t.tm.map!==t.tx){t.tm.map=t.tx;t.tm.needsUpdate=true}
  const now=performance.now();if(t.t<=0){t.t=1/12;const free=t.pool&&t.pool.length?t.pool.pop():document.createElement('canvas');free.width=t.c.width;free.height=t.c.height;try{phone.mirror(free.getContext('2d'),t.c.width,t.c.height,cam?tvCamCv:mgCv())}catch(e){}t.buf.push({t:now,c:free})}
  let pick=null;while(t.buf.length&&t.buf[0].t<=now-t.dl){const f=t.buf.shift();if(pick){(t.pool=t.pool||[]).push(pick.c)}pick=f}
  if(pick){t.c.getContext('2d').drawImage(pick.c,0,0);t.tx.needsUpdate=true;(t.pool=t.pool||[]).push(pick.c)}
  while(t.buf.length>40)(t.pool=t.pool||[]).push(t.buf.shift().c);return}
 if(inCar||!inHouse(foot.p.x,foot.p.y,0)){t.on=false;t.m.visible=false;tvUV(0);if(phone.tvLost)phone.tvLost('usb');return}
 if(cam){if(t.tm.map!==fpRT.texture){t.tm.map=fpRT.texture;t.tm.needsUpdate=true}tvUV(fpRT.width/fpRT.height);return}tvUV(0);
 if(t.tm.map!==t.tx){t.tm.map=t.tx;t.tm.needsUpdate=true}
 if(t.t>0)return;t.t=Math.max(0,t.t+1/60);try{phone.mirror(t.c.getContext('2d'),t.c.width,t.c.height,mgCv());t.tx.needsUpdate=true}catch(e){if(!t.err){t.err=1;console.error('mirror',e)}}}
// TV segue a resolucao interna do celular (360p..1440p) em 16:9
function tvRes(){const t=G.tv,h=clamp(+gfx.pres||600,360,1440),w=Math.round(h*16/9);if(t.c.width===w&&t.c.height===h)return;t.c.width=w;t.c.height=h;const nt=new THREE.CanvasTexture(t.c);nt.colorSpace=THREE.SRGBColorSpace;const was=t.tm.map===t.tx;t.tx.dispose();t.tx=nt;if(was){t.tm.map=nt;t.tm.needsUpdate=true}}
/* ---------- Neon Station (console embaixo da TV) ---------- */
let pets=null,story=null;
/* ---------- gasolina (Full): tanque, reserva, galao, 7 postos; carro eletrico carrega na garagem ---------- */
const FUEL_R=7000,FUEL_RES=.12;
// tanque de cada carro: fixo pelo modelo/cor (sem precisar salvar). Motos 15 km, eletrico 26 km, carros entre 16 e 38 km
function tankM(v){if(!v)return 20000;if(v.tankKm)return v.tankKm*1000;if(v.bike)return 15000;if(v.ev)return 26000;const h=Math.abs(Math.sin(((v.col??0)%100003)*12.9898+(v.max||40)*78.233)*43758.5453)%1;return Math.round(16000+h*22000)}let galao=0,fuelLast=null;
function fuelNear(r){const pp=pp2();for(const f of G.fuel||[])if(Math.hypot(f.x-pp.x,f.z-pp.y)<r)return f;return null}
function fuelCost(){return Math.ceil((1-(player.fu??1))*100)}
function fuelHere(){return FULL&&inCar&&player.fu!=null&&!player.raceBike&&player.v.length()<4&&!!fuelNear(6.5)}
function refuel(){const pt=PTL();if(player.ev){msg(pt?'🔌 Carro elétrico carrega na garagem de casa':'🔌 Electric cars charge in your home garage','#8ff9ff',2);return}
 if(player.fu>.98){msg(pt?'⛽ O tanque já tá cheio':'⛽ Tank is already full','#8ff9ff',2);return}
 let c=fuelCost();if(cash<=0){msg(pt?'⛽ Sem dinheiro pra gasolina 😢':'⛽ No money for fuel 😢','#ff8ad8',2);return}const add=cash>=c?1-player.fu:cash/100;if(cash<c)c=cash;cash-=c;player.fu=Math.min(1,player.fu+add);H.sfx('coin');msg((pt?'⛽ Abasteceu! −R$ ':'⛽ Refueled! −$')+c,'#7dff5c',2)}
function buyGalao(){const pt=PTL();if(galao){msg(pt?'⛽ Tu já tá com um galão':'⛽ You already have a gas can','#8ff9ff',2);return}if(cash<30){msg(pt?'⛽ O galão custa R$ 30':'⛽ The gas can costs $30','#ff8ad8',2);return}cash-=30;galao=1;H.sfx('coin');msg(pt?'⛽ Galão comprado (R$ 30). Entra num carro com pouca gasolina que tu coloca':'⛽ Gas can bought ($30). Get in a car low on fuel to use it','#7dff5c',2)}
// gasolina/bateria dos carros da garagem: salva sozinho a cada 3 s (nao precisa dormir). carros de fora: so na memoria (e no exdata/gás/gás.tmp)
// carros ja conhecidos neste boot (RAM): mesmo carro (cor+modelo) perto de onde tu largou volta com a MESMA gasolina (sem sortear de novo)
const GASR=[];function gasRem(v){if(!v||v.fu==null)return;const k=(v.bike?1:0)+'|'+(v.col??0)+'|'+(+(v.max||0)).toFixed(1);let e=GASR.find(q=>q.v===v)||GASR.find(q=>q.k===k&&Math.hypot(q.x-v.p.x,q.z-v.p.y)<60);if(!e){e={k};GASR.push(e);if(GASR.length>60)GASR.shift()}e.v=v;e.x=v.p.x;e.z=v.p.y;e.fu=v.fu}
function gasKnown(v){const k=(v.bike?1:0)+'|'+(v.col??0)+'|'+(+(v.max||0)).toFixed(1);const e=GASR.find(q=>q.v===v)||GASR.find(q=>q.k===k&&Math.hypot(q.x-v.p.x,q.z-v.p.y)<60);return e?e.fu:null}
const gasKey=o=>o.modCar?'mod|'+o.modN:(o.bike?1:0)+'|'+(o.col??0)+'|'+(+(o.max||0)).toFixed(1)+(o.ev?'|ev':'');let gasT=0;
function gasMine(){const out=[];for(const o of parked)if(o.fu!=null&&(o.modCar||(o.mine&&inGar(o.p.x,o.p.y))))out.push(o);if(inCar&&player&&player.fu!=null&&(player.mine||player===G.myCar||player.modCar))out.push(player);return out}
function gasSave(){try{const g={};for(const o of gasMine())g[gasKey(o)]=+o.fu.toFixed(4);localStorage.setItem('rotaNeon.gas',JSON.stringify(g))}catch(e){}}
function gasLoad(){try{const g=JSON.parse(localStorage.getItem('rotaNeon.gas')||'{}');for(const o of parked.concat(player?[player]:[])){const k=gasKey(o);if(g[k]!=null)o.fu=+g[k]}}catch(e){}}
window.__rnGas=()=>{const t=GASR.map(e=>({x:+e.x.toFixed(1),z:+e.z.toFixed(1),carro:e.k,gas:+e.fu.toFixed(3)}));for(const o of parked)if(o.taken&&!o.mine&&o.fu!=null)t.push({x:+o.p.x.toFixed(1),z:+o.p.y.toFixed(1),cor:(o.col??0).toString(16),gas:+o.fu.toFixed(3)});if(inCar&&player&&player.fu!=null&&!player.mine)t.push({dirigindo:1,cor:(player.col??0).toString(16),gas:+player.fu.toFixed(3)});return{garagem:JSON.parse(localStorage.getItem('rotaNeon.gas')||'{}'),fora:t}};
function fuelTick(dt){if(!FULL)return;const pt=PTL();gasT-=dt;if(gasT<=0){gasT=3;gasSave();if(inCar)gasRem(player)}
 if(inCar){if(player!==fuelLast){fuelLast=player;if(player.fu==null){const kn=gasKnown(player);player.fu=kn!=null?kn:player.ev?1:player===G.myCar?.85:.2+Math.random()*.8}
   if(galao&&!player.ev&&player.fu<.35){galao=0;player.fu=Math.min(1,player.fu+.3);H.sfx('coin');msg(pt?'⛽ Colocou o galão no tanque':'⛽ Poured the gas can in','#7dff5c',2)}
   else if(player.fu<=0)msg(player.ev?(pt?'🔋 Bateria do carro zerada':'🔋 Car battery is dead'):(pt?'⛽ Esse tá sem gasolina':'⛽ This one is out of gas'),'#ff8ad8',2)}
  if(!player.raceBike){const d=Math.abs(player.fwd())*dt,was=player.fu;if(d>0&&was>0){player.fu=Math.max(0,was-d/tankM(player));
   if(was>FUEL_RES&&player.fu<=FUEL_RES){const rm=Math.round(FUEL_RES*tankM(player)/100)/10;msg(player.ev?(pt?`🔋 Bateria na reserva! Dá pra uns ${rm} km`:`🔋 Battery low! About ${rm} km left`):(pt?`⛽ Entrou na reserva! Dá pra uns ${rm} km até um posto`:`⛽ Fuel reserve! About ${rm} km left`),'#ffd23f',2)}
   if(player.fu<=0)msg(player.ev?(pt?'🔋 Acabou a bateria! Carrega na garagem':'🔋 Out of battery! Charge it in the garage'):(pt?'⛽ Acabou a gasolina! Compra um galão no posto (R$ 30)':'⛽ Out of gas! Buy a gas can at a station ($30)'),'#ff4d6d',2)}}
  if(player.ev&&inGar(player.p.x,player.p.y))player.fu=Math.min(1,player.fu+dt/60)}else fuelLast=null;
 for(const o of parked)if(o.ev&&inGar(o.p.x,o.p.y))o.fu=Math.min(1,(o.fu??1)+dt/60);
 let el=$('fFuel');if(!el){el=document.createElement('div');el.id='fFuel';el.style.cssText='position:fixed;right:24px;bottom:190px;font:800 14px system-ui,sans-serif;color:#fff;text-shadow:0 0 6px #000;background:rgba(20,6,40,.6);border-radius:10px;padding:4px 9px;z-index:3;pointer-events:none';$('free').appendChild(el)}
 const show=inCar&&player.fu!=null;el.style.display=show?'block':'none';if(show){const f=player.fu,n=Math.ceil(f*10),t=(player.ev?'🔋 ':'⛽ ')+'▮'.repeat(n)+'<span style="opacity:.25">'+'▮'.repeat(10-n)+'</span> '+Math.round(f*100)+'% · '+Math.round(tankM(player)*player.fu/1000)+' km'+(player.ev&&inGar(player.p.x,player.p.y)?' ⚡':'')+(galao?' · 🛢️':'');if(el._t!==t){el._t=t;el.innerHTML=t;el.style.color=f<=FUEL_RES?'#ff4d6d':'#fff'}}}
function onLand(x,z){for(const r of(G.modLand||[]).concat(G.modBridge||[]))if(x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3])return true;if(x>=XMIN-6&&x<=SIZE+96&&z>=ZMIN-6&&z<=ZMAX+6){const b=G.ext&&G.ext.basin;if(!(b&&x>b[0]&&z>b[1]))return true}if(x>=IX0&&x<=IX1&&z>=IZ0&&z<=IZ1)return true;return x>SIZE+90&&x<IX0+1&&Math.abs(z-ZC)<HALF+1.2}
function seaDir(x,z){if(x<IX0||x>IX1||z<IZ0||z>IZ1)return null;const d=[[IX1-x,1,0],[z-IZ0,0,-1],[IZ1-z,0,1],[Math.abs(z-ZC)>14?x-IX0:99,-1,0]].sort((a,b)=>a[0]-b[0])[0];return d[0]<7?[d[1],d[2]]:null}
function petShot(cb){const r=pets&&pets.rig();if(!r)return;const S=512,rt=new THREE.WebGLRenderTarget(S,S);rt.texture.colorSpace=THREE.SRGBColorSpace;const cam=new THREE.PerspectiveCamera(36,1,.05,80);
 const hx=r.x+Math.sin(r.yaw)*1.25,hz=r.z+Math.cos(r.yaw)*1.25;cam.position.set(hx,r.y+.5,hz);cam.lookAt(r.x,r.y+.36,r.z);const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
 renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=au;if(GPU){renderer.readRenderTargetPixelsAsync(rt,0,0,S,S).then(buf=>{rt.dispose();const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S);id.data.set(buf.subarray(0,S*S*4));g.putImageData(id,0,0);cb(c.toDataURL('image/jpeg',.85))}).catch(()=>{});return}const buf=new Uint8Array(S*S*4);renderer.readRenderTargetPixels(rt,0,0,S,S,buf);rt.dispose();
 const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S);for(let y=0;y<S;y++)id.data.set(buf.subarray((S-1-y)*S*4,(S-y)*S*4),y*S*4);g.putImageData(id,0,0);cb(c.toDataURL('image/jpeg',.85))}
function inPetShop(){if(inCar)return false;for(const s of[G.petShop,...(G.petShops||[])])if(s&&foot.p.x>s.x0&&foot.p.x<s.x1&&foot.p.y>s.z0&&foot.p.y<s.z1)return true;return false}
let station=null,tvFull=false,stTx=null,stRT=null,stHudTx=null,tvQ=null;
function nearTV(){const t=G.tv;return!!(t&&!inCar&&inHouse(foot.p.x,foot.p.y,0)&&Math.abs(foot.p.y-t.z)<2.8&&foot.p.x-t.x<5.6)}
function stOn(){const t=G.tv;t.st=true;t.m.visible=true;station.power(true);tvBright(station.bright());stFull(true)}
function tvStOff(){const t=G.tv;if(!t)return;stFull(false);station.power(false);t.st=false;if(t.hud)t.hud.visible=false;t.uvA=-1;tvUV(0);t.tm.map=t.tx;t.tm.needsUpdate=true;if(!t.on)t.m.visible=false;else tvBright(phone.tvBr?phone.tvBr():.7);H.bgm&&H.bgm(null)}
function stFull(on){if(tvFull===on)return;tvFull=on;$('free').classList.toggle('tvfull',on);if(!on)tvDomHide();keys.clear();if(on&&phone&&phone.open)phone.toggle();H.sfx('tap')}
function stTick(dt){const t=G.tv;if(!t||!t.st||!station)return;if(!tvFull&&!inHouse(foot.p.x,foot.p.y,0))return;const ch=station.update(dt,tvFull);
 if(station.is3d()){const c=station.c,w=c.width,h=c.height;if(!stRT)stRT=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:gfx.aa?4:0});if(stRT.width!==w||stRT.height!==h)stRT.setSize(w,h);
  const cam=station.cam3d();cam.aspect=w/h;cam.updateProjectionMatrix();const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(stRT);renderer.render(station.scene3d(),cam);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=au;
  if(!tvFull){if(!stHudTx||ch||stHudTx.image!==station.hud){if(stHudTx)stHudTx.dispose();stHudTx=new THREE.CanvasTexture(station.hud);stHudTx.colorSpace=THREE.SRGBColorSpace}stHudTx.needsUpdate=true}
  if(t.tm.map!==stRT.texture){t.tm.map=stRT.texture;t.tm.needsUpdate=true}
  if(!t.hud){t.hud=new THREE.Mesh(t.m.geometry.clone(),new THREE.MeshBasicMaterial({transparent:true,fog:false,depthWrite:false}));t.hud.position.copy(t.m.position);t.hud.position.x+=.012;t.hud.renderOrder=2;scene.add(t.hud)}
  if(stHudTx&&t.hud.material.map!==stHudTx){t.hud.material.map=stHudTx;t.hud.material.needsUpdate=true}t.hud.material.color.copy(t.tm.color);t.hud.visible=!tvFull&&!!stHudTx}
 else if(tvFull){}
 else{if(!stTx||ch||stTx.image!==station.c){if(stTx)stTx.dispose();stTx=new THREE.CanvasTexture(station.c);stTx.colorSpace=THREE.SRGBColorSpace}stTx.needsUpdate=true;if(t.tm.map!==stTx){t.tm.map=stTx;t.tm.needsUpdate=true}if(t.hud)t.hud.visible=false}
 tvUV(0)}
// Tela cheia da TV: o canvas do Neon Station vai direto pra tela (sem passar pelo 3D/textura). No 3D so o jogo e renderizado e o HUD fica por cima.
let tvDom=null;
function tvDomHide(){if(tvDom)tvDom.box.style.display='none'}
function tvDomTick(){const d3=station.is3d();if(!tvDom){const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:2147483000;pointer-events:none;display:none';const fr=document.createElement('div');fr.style.cssText='position:absolute;overflow:hidden';const dim=document.createElement('div');dim.style.cssText='position:absolute;inset:0;background:#000;pointer-events:none';
  for(const cv of[station.c,station.hud]){for(const[k,v]of[['position','absolute'],['inset','0'],['width','100%'],['height','100%'],['display','none']])cv.style.setProperty(k,v,'important');fr.appendChild(cv)}fr.appendChild(dim);box.appendChild(fr);document.body.appendChild(box);tvDom={box,fr,dim,k:''}}
 const D=tvDom,W=innerWidth,Hh=innerHeight;let w=W,h=W*9/16;if(h>Hh){h=Hh;w=Hh*16/9}const k=W+'|'+Hh+'|'+d3;
 if(D.k!==k){D.k=k;D.box.style.display='block';D.box.style.background=d3?'transparent':'#000';Object.assign(D.fr.style,{left:(W-w)/2+'px',top:(Hh-h)/2+'px',width:w+'px',height:h+'px'});station.c.style.setProperty('display',d3?'none':'block','important');station.hud.style.setProperty('display',d3?'block':'none','important')}
 if(D.box.style.display!=='block'){D.box.style.display='block'}const op=(1-clamp(station.bright()*1.25,.25,1)).toFixed(3);if(D.dim.style.opacity!==op)D.dim.style.opacity=op}
// F perto da TV: a TV vira a tela inteira (16:9, com faixas pretas se a tela nao for 16:9)
function renderTvFull(){if(!tvQ){const s2=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,2);cam.position.z=1;const mk=tr=>new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({transparent:tr,depthTest:false,depthWrite:false,toneMapped:false}));const m1=mk(false),m2=mk(true);m2.renderOrder=1;s2.add(m1,m2);tvQ={s:s2,cam,m1,m2}}
 const t=G.tv,d3=station.is3d(),sz=renderer.getSize(_v2a),W=sz.x,Hh=sz.y;let w=W,h=W*9/16;if(h>Hh){h=Hh;w=Hh*16/9}
 const mp=t.tm.map;if(tvQ.m1.material.map!==mp){tvQ.m1.material.map=mp;tvQ.m1.material.toneMapped=d3;tvQ.m1.material.needsUpdate=true}tvQ.m1.material.color.setScalar(clamp(station.bright()*1.25,.25,1));
 tvQ.m2.visible=false;
 renderer.setRenderTarget(null);renderer.setViewport(0,0,W,Hh);renderer.setClearColor(0x000000,1);renderer.clear();const ac=renderer.autoClear;renderer.autoClear=false;renderer.setViewport((W-w)/2,(Hh-h)/2,w,h);renderer.render(tvQ.s,tvQ.cam);renderer.autoClear=ac;renderer.setViewport(0,0,W,Hh)}
/* ---------- Modo "viajando na maionese" (Alt+1 depois Alt+0, ate 5 s): para de desenhar a cidade, so o teu corpo num mundo rosa louco ---------- */
let mayo=null,mayoOn=false,mayoK=0;
function mayoInit(){const sc=new THREE.Scene(),u={t:{value:0}};
 const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,16),new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float t;varying vec3 vP;void main(){float a=atan(vP.z,vP.x),b=vP.y;float s=sin(a*6.+t*.7+sin(b*8.+t)*2.)*.5+.5,r=sin(length(vP.xz)*12.-t*2.+b*9.)*.5+.5;vec3 c=mix(vec3(1.,.25,.7),vec3(1.,.6,.9),s);c=mix(c,vec3(.6,.2,1.),r*.45);c+=vec3(.2,.9,1.)*pow(max(0.,sin(a*3.-t*1.3+b*5.)),12.)*.6;gl_FragColor=vec4(c,1.);}'}));
 const fl=new THREE.Mesh(new THREE.CircleGeometry(220,48).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:'varying vec2 vU;void main(){vU=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float t;varying vec2 vU;void main(){float d=length(vU);float g=sin(d*.6-t*3.)*.5+.5;vec2 q=floor(vU*.25+vec2(t*.3,0.));float ch=mod(q.x+q.y,2.);vec3 c=mix(vec3(1.,.4,.8),vec3(1.,.85,.95),ch*.6+g*.4);gl_FragColor=vec4(c,clamp(1.2-d/220.,0.,1.));}'}));fl.position.y=.01;
 const g=new THREE.Group();g.add(sky,fl);const bl=[];const gs=[new THREE.TorusKnotGeometry(1.2,.35,80,10),new THREE.IcosahedronGeometry(1.4,0),new THREE.TorusGeometry(1.4,.4,10,30),new THREE.OctahedronGeometry(1.5,0)];
 for(let i=0;i<22;i++){const m=new THREE.Mesh(gs[i%4],new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(.8+Math.random()*.25,.9,.65),emissive:new THREE.Color().setHSL(.85+Math.random()*.2,.9,.35),roughness:.3,metalness:.3,flatShading:true}));
  const a=Math.random()*Math.PI*2,r=10+Math.random()*40;m.userData={a,r,y:2+Math.random()*16,s:.2+Math.random()*.6};m.scale.setScalar(.6+Math.random()*1.8);g.add(m);bl.push(m)}
 sc.add(g,new THREE.HemisphereLight(0xffd0f0,0xff60c0,2.2));const dl=new THREE.DirectionalLight(0xffffff,1.6);dl.position.set(5,12,6);sc.add(dl);mayo={sc,g,bl,u}}
function mayoToggle(){mayoOn=!mayoOn;msg(mayoOn?'🌸 MAIONESE: cidade desligada · Alt+1, Alt+0 volta':'🏙️ De volta pra cidade',mayoOn?'#ff6ad8':'#3cf0ff',3)}
function renderMayo(dt){const bo=inCar?(player&&player.m):(foot&&foot.r&&foot.r.m);const t=performance.now()/1000;mayo.u.t.value=t;
 if(bo){bo.getWorldPosition(_v3m);mayo.g.position.set(_v3m.x,0,_v3m.z)}for(const m of mayo.bl){const d=m.userData;const a=d.a+t*d.s*.3;m.position.set(Math.cos(a)*d.r,d.y+Math.sin(t*d.s*2+d.r)*1.5,Math.sin(a)*d.r);m.rotation.x+=dt*d.s;m.rotation.y+=dt*d.s*1.3}
 const par=bo&&bo.parent;if(bo&&par)mayo.sc.attach(bo);renderer.setRenderTarget(null);renderer.render(mayo.sc,camera);if(bo&&par)par.attach(bo)}
const _v3m=new THREE.Vector3();
addEventListener('keydown',e=>{if(!running||!e.altKey)return;if(e.code==='Digit1'){mayoK=performance.now();e.preventDefault()}else if(e.code==='Digit0'&&mayoK&&performance.now()-mayoK<5000){mayoK=0;e.preventDefault();mayoToggle()}},true);

/* ---------- MODS: mapas do conversor (pasta maps) e PNGs por id (pasta mods, so visual) ---------- */
const MGAP=60,MBW=7,mbx=n=>n?IX0+101:IX0+140;function modSide(n){const M=FULL&&window.__rnMods&&window.__rnMods.maps&&window.__rnMods.maps['map '+n];return!!(M&&M.w&&M.h&&M.t&&M.col)}
function modBoxesOff(f){for(const a of grid.values())for(const b of a)if(f(b)){b.x0=b.x1=1e9}}
function modChunksOff(f){G.chunkList=G.chunkList.filter(o=>{if(f(o.x,o.z)){scene.remove(o.m);return false}return true})}
// cais: abre rua da ponte ate a primeira rua do mapa (atravessando agua/predio), pra ponte nunca dar no mar
function modPier(M,n,c0,c1){const W=M.w,H=M.h,t=M.t.split(''),col=M.col.slice();const a=Math.max(0,Math.floor(c0)),b=Math.min(W-1,Math.ceil(c1));let done=0;
 for(let s=0;s<H*.7&&!done;s++){const j=n?H-1-s:s;let rd=0;for(let i=a;i<=b;i++)if(t[j*W+i]==='r'||t[j*W+i]==='c')rd++;if(rd>=1){done=1;break}for(let i=a;i<=b;i++){t[j*W+i]='r';col[j*W+i]='1c1826'}}
 return Object.assign({},M,{t:t.join(''),col})}
// predios do mapa: pixels vizinhos da mesma cor viram UM predio (tamanho em metros), feito com o MESMO gerador da cidade (janelas, telhado, LOD)
let MODK=null;function modBuildings(M,ox,oz,cs){const K=MODK;if(!K)return;const W=M.w,H=M.h,used=new Uint8Array(W*H),q=k=>{const c=parseInt(M.col[k],16);return((c>>20)&15)+','+((c>>12)&15)+','+((c>>4)&15)};
 const bg=[],gg=[],CHK=320,bins=new Map(),put=(g,glass)=>{g.computeBoundingBox();const c=g.boundingBox.getCenter(new THREE.Vector3()),k=Math.floor(c.x/CHK)+','+Math.floor(c.z/CHK)+(glass?'g':'b');let a=bins.get(k);if(!a)bins.set(k,a=[]);a.push(g)};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(used[k]||M.t[k]!=='b')continue;const key=q(k);let w=1,h=1;
  while(i+w<W&&w<12&&!used[k+w]&&M.t[k+w]==='b'&&q(k+w)===key)w++;
  grow:while(j+h<H&&h<12){for(let a=0;a<w;a++){const kk=(j+h)*W+i+a;if(used[kk]||M.t[kk]!=='b'||q(kk)!==key)break grow}h++}
  for(let b=0;b<h;b++)for(let a=0;a<w;a++)used[(j+b)*W+i+a]=1;
  const c=parseInt(M.col[k],16),r=((c>>16)&255)/255,g=((c>>8)&255)/255,bl=(c&255)/255,l=.3*r+.59*g+.11*bl,mx=Math.max(r,g,bl),sat=mx?(mx-Math.min(r,g,bl))/mx:0;
  const inset=Math.min(1.4,cs*.18),bw=w*cs-inset*2,bd=h*cs-inset*2,cx=ox+(i+w/2)*cs,cz=oz+(j+h/2)*cs;if(bw<1.5||bd<1.5)continue;
  const house=l<.28,glass=!house&&sat<.18,ht=house?4+l*12:glass?24+l*60:8+l*52,tint=glass?[[.35,.5,.75],[.5,.4,.7],[.3,.6,.65]][(i+j)%3]:[Math.max(.25,r),Math.max(.25,g),Math.max(.25,bl)];
  put(K.boxGeo(cx,cz,bw,bd,ht,.22,tint,1),glass);addBox(cx-bw/2,cz-bd/2,cx+bw/2,cz+bd/2,ht);
  if(house)put(K.boxGeo(cx,cz,bw+.6,bd+.6,.5,ht+.22,[.3,.2,.22],0),0);else if(ht>12)put(K.boxGeo(cx,cz,bw+.9,bd+.9,.6,ht-.2,[.3,.28,.36],0),0)}
 for(const[k,a]of bins){const glass=k.endsWith('g'),m=new THREE.Mesh(mergeGeometries(a,false),glass?K.glassMat:K.bMat);m.castShadow=m.receiveShadow=true;scene.add(m);G.chunks++;const[ci,cj]=k.slice(0,-1).split(',').map(Number);G.chunkList.push({m,x:(ci+.5)*CHK,z:(cj+.5)*CHK,near:m.material,far:K.farM})}}
// ===== transito e pessoas nos mapas mod =====
// roxo (c) = rua com carro · verde neon (w) = calcada com gente · cinza (s) = calcada vazia · preto (r) = rua vazia
// mapa antigo sem c/w: carros nas ruas pretas e gente no parque/calcada colado nelas
let MODCITY=false;
function modNav(M,ox,oz,cs,rect){const W=M.w,H=M.h,T=M.t,hasC=T.includes('c'),hasW=T.includes('w');
 const isC=t=>hasC?t==='c':(t==='r'||t==='c'),R=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&isC(T[j*W+i]),ths=[];
 const scan=hor=>{const A=hor?W:H,B=hor?H:W,mp=new Map();
  for(let u=0;u<A;u++){let v=0;while(v<B){if(!(hor?R(u,v):R(v,u))){v++;continue}let e=v;while(e+1<B&&(hor?R(u,e+1):R(e+1,u)))e++;const k=e-v+1;if(k<=4){const c2=v+e;let l=mp.get(c2);if(!l)mp.set(c2,l=[]);l.push(u);ths.push(k)}v=e+1}}
  const out=[];for(const[c2,us]of mp){us.sort((a,b)=>a-b);let s0=us[0],p=us[0];for(let q=1;q<=us.length;q++){const v=us[q];if(v===p+1){p=v;continue}if(p-s0>=2)out.push({c:c2/2,a:s0,b:p,pts:[]});s0=p=v}}return out};
 const HS=scan(true),VS=scan(false),GP=5;
 for(const h of HS)for(const v of VS)if(v.c>=h.a-GP&&v.c<=h.b+GP&&h.c>=v.a-GP&&h.c<=v.b+GP){const n=[v.c,h.c];h.pts.push(n);v.pts.push(n)}
 const ids=new Map(),p=[],n=[],id=q=>{let k=ids.get(q);if(k===undefined){k=p.length;ids.set(q,k);p.push([ox+(q[0]+.5)*cs,oz+(q[1]+.5)*cs]);n.push([])}return k};
 const link=(a,b)=>{if(a!==b&&!n[a].includes(b)){n[a].push(b);n[b].push(a)}};
 for(const[segs,ax]of[[HS,0],[VS,1]])for(const sg of segs){const ends=ax?[[sg.c,sg.a],[sg.c,sg.b]]:[[sg.a,sg.c],[sg.b,sg.c]];
  for(const e of ends)if(!sg.pts.some(q=>Math.abs(q[ax]-e[ax])<GP))sg.pts.push(e);
  sg.pts.sort((a,b)=>a[ax]-b[ax]);for(let i=1;i<sg.pts.length;i++)if(Math.abs(sg.pts[i][ax]-sg.pts[i-1][ax])>.4)link(id(sg.pts[i-1]),id(sg.pts[i]))}
 ths.sort((a,b)=>a-b);const lo=clamp((ths[ths.length>>1]||2)*cs/4,1.2,LANEOFF);
 // calcadas: grafo de celulas
 const isW=(i,j)=>{if(i<0||j<0||i>=W||j>=H)return false;const t=T[j*W+i];if(hasW)return t==='w';return(t==='p'||t==='s')&&(R(i+1,j)||R(i-1,j)||R(i,j+1)||R(i,j-1))};
 const wi=new Int32Array(W*H).fill(-1),wp=[],wn=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(isW(i,j)){wi[j*W+i]=wp.length;wp.push([ox+(i+.5)*cs,oz+(j+.5)*cs]);wn.push([])}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=wi[j*W+i];if(a<0)continue;if(i+1<W&&wi[j*W+i+1]>=0){wn[a].push(wi[j*W+i+1]);wn[wi[j*W+i+1]].push(a)}if(j+1<H&&wi[(j+1)*W+i]>=0){wn[a].push(wi[(j+1)*W+i]);wn[wi[(j+1)*W+i]].push(a)}}
 return{rect,car:{p,n,lo},walk:{p:wp,n:wn}}}
function modNavAt(x,z,pad){for(const g of G.modNav||[]){const r=g.rect;if(x>r[0]-pad&&x<r[2]+pad&&z>r[1]-pad&&z<r[3]+pad)return g}return null}
function spawnTrafficMod(near,g){const pp=pp2(),R0=spawnR(),P=g.p;if(P.length<2)return null;let a,b,s0,ok=false;
 for(let tries=0;tries<40;tries++){a=Math.random()*P.length|0;if(!g.n[a].length)continue;b=g.n[a][Math.random()*g.n[a].length|0];const A=P[a],B=P[b],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<1)continue;s0=Math.random()*L;
  const x=A[0]+(B[0]-A[0])*s0/L,z=A[1]+(B[1]-A[1])*s0/L,d=Math.hypot(x-pp.x,z-pp.y);if(near===2?d<R0&&d>28:d<R0&&d>R0*.4&&(tries>25||!inView(x,z,4))){ok=true;break}}
 if(!ok)return null;const t={id:nextId++,g,r:null,bike:Math.random()<.16,col:TCOL[Math.random()*TCOL.length|0],a,b,s:s0,sp:0,max:rnd(8,12),kx:0,kz:0,kvx:0,kvz:0,stun:0,x:0,z:0,yaw:0,ry:null,spin:0};trafficPos(t);t.ry=t.yaw;t.x=t.lx;t.z=t.lz;t.init=1;t.sim=true;modTrafPick(t);traffic.push(t);return t}
function walkNext(o){const g=o.wg,ns=g.n[o.wb].filter(x=>x!==o.wa);const A=g.p[o.wa],B=g.p[o.wb];let nx=o.wa;
 if(ns.length){const st=ns.find(x=>{const C=g.p[x];return Math.abs((C[0]-B[0])-(B[0]-A[0]))<.1&&Math.abs((C[1]-B[1])-(B[1]-A[1]))<.1});nx=st!==undefined&&Math.random()<.8?st:ns[Math.random()*ns.length|0]}o.wa=o.wb;o.wb=nx}
function walkPos(o){const g=o.wg;let A=g.p[o.wa],B=g.p[o.wb],L=Math.hypot(B[0]-A[0],B[1]-A[1])||1;let k=0;while(o.s>=L&&k++<8){o.s-=L;walkNext(o);A=g.p[o.wa];B=g.p[o.wb];L=Math.hypot(B[0]-A[0],B[1]-A[1])||1}if(o.s<0)o.s=0;
 const f=Math.min(1,o.s/L);return[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,Math.atan2(B[0]-A[0],B[1]-A[1])]}
function buildModMap(M,x0,z0,x1,z1,al=0,alx=0){const W=M.w,H=M.h,cs=Math.min((x1-x0)/W,(z1-z0)/H),ox=alx?x0:(x0+x1)/2-W*cs/2,oz=al>0?z1-H*cs:al<0?z0:(z0+z1)/2-H*cs/2,sea=/[a-]/.test(M.t);
 if(sea&&M.marks&&M.marks.length){const t=M.t.split(''),col=M.col.slice();for(const mk of M.marks){const R=mk.k==='fuel'?8:3;for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const ax=mk.i+x,ay=mk.j+y;if(ax>=0&&ay>=0&&ax<W&&ay<H&&t[ay*W+ax]==='-'){t[ay*W+ax]='r';col[ay*W+ax]='1c1826'}}}M=Object.assign({},M,{t:t.join(''),col})}
 G.modDraw=G.modDraw||[];if(!sea)G.modDraw.push({x:(x0+x1)/2,z:(z0+z1)/2,s:Math.max(x1-x0,z1-z0),c:'#2a2238'});
 if(sea){// agua de verdade: sem chao inteiro, celula de agua/transparente vira mar com colisao (faixas por linha)
  for(let j=0;j<H;j++){let i=0;while(i<W){const ty=M.t[j*W+i];if(ty==='a'||ty==='-'){let e=i;while(e+1<W&&(M.t[j*W+e+1]==='a'||M.t[j*W+e+1]==='-'))e++;addBox(ox+i*cs,oz+j*cs,ox+(e+1)*cs,oz+(j+1)*cs);i=e+1}else i++}}
  if(oz>z0+.5)addBox(x0,z0,x1,oz);if(oz+H*cs<z1-.5)addBox(x0,oz+H*cs,x1,z1);if(ox>x0+.5){addBox(x0,z0,ox,z1);addBox(ox+W*cs,z0,x1,z1)}}
 if(!sea){const ground=new THREE.Mesh(new THREE.BoxGeometry(x1-x0+8,.3,z1-z0+8),new THREE.MeshStandardMaterial({color:0x4a3640,roughness:1}));ground.position.set((x0+x1)/2,.1,(z0+z1)/2);ground.receiveShadow=true;scene.add(ground)}
 const flat=[],bld=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,t=M.t[k];if(t==='-')continue;const c=parseInt(M.col[k],16),x=ox+(i+.5)*cs,z=oz+(j+.5)*cs;G.modDraw.push({x,z,s:cs*(t==='b'?.86:1),c:t==='b'?'#'+M.col[k]:t==='r'||t==='c'?'#1c1826':t==='a'?'#1a6aff':t==='w'||t==='s'?'#4a4458':'#2ad46a'});if(sea&&t==='a')continue;if(t==='b'){if(sea)flat.push([x,z,0x4a3640,'s']);const l=(((c>>16)&255)*.3+((c>>8)&255)*.59+(c&255)*.11)/255;bld.push([x,z,c,4+l*46])}else flat.push([x,z,t==='r'||t==='c'?0x1c1826:t==='a'?0x1a6aff:t==='w'||t==='s'?0x4a4458:0x2ad46a,t])}
 const box=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),m4=new THREE.Matrix4(),col=new THREE.Color();
 if(flat.length){const im=new THREE.InstancedMesh(box,new THREE.MeshStandardMaterial({roughness:.6}),flat.length);flat.forEach((f,n)=>{if(sea){m4.makeScale(cs*1.002,.3,cs*1.002);m4.setPosition(f[0],-.05,f[1])}else{m4.makeScale(cs,f[3]==='a'?.04:.06,cs);m4.setPosition(f[0],.25,f[1])}im.setMatrixAt(n,m4);im.setColorAt(n,col.setHex(f[2]))});im.receiveShadow=true;scene.add(im)}
 if(bld.length)modBuildings(M,ox,oz,cs);
 try{(G.modNav=G.modNav||[]).push(modNav(M,ox,oz,cs,[x0,z0,x1,z1]))}catch(e){console.error(e)}
 for(const mk of M.marks||[]){const x=ox+(mk.i+.5)*cs,z=oz+(mk.j+.5)*cs;if(mk.k==='fuel'){pasteKit(G.postoKit,x,z);(G.fuelSt=G.fuelSt||[]).push({x,z})}else if(mk.k==='pet')pasteKit(G.petKit,x,z)}}

let KITM=null;function pasteKit(K,x,z){if(!K)return;if(!KITM)KITM={w:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.35}),s:new THREE.MeshBasicMaterial({color:0xff3ec8})};
 const wg=mergeGeometries(K.w.map(g=>g.clone().translate(x,0,z)),false);if(wg){const m=new THREE.Mesh(wg,KITM.w);m.castShadow=m.receiveShadow=true;scene.add(m)}
 if(K.s.length){const sg=mergeGeometries(K.s.map(g=>g.clone().translate(x,0,z)),false);if(sg)scene.add(new THREE.Mesh(sg,KITM.s))}
 for(const b of K.b)addBox(b[0]+x,b[1]+z,b[2]+x,b[3]+z,b[4]);if(K.f)for(const f of K.f)G.fuel.push({x:f[0]+x,z:f[1]+z});
 if(K.sign){const sm=K.sign.clone();sm.position.x+=x-((G.petShop.x0+G.petShop.x1)/2);sm.position.z+=z-((G.petShop.z0+G.petShop.z1)/2);scene.add(sm)}
 if(K.r){(G.petShops=G.petShops||[]).push({x0:K.r[0]+x,z0:K.r[1]+z,x1:K.r[2]+x,z1:K.r[3]+z})}}
function applyModMaps(){const MP=window.__rnMods&&window.__rnMods.maps;if(!MP)return;const ok=M=>M&&M.w&&M.h&&M.t&&M.col;
 // map = substitui a cidade toda
 if(ok(MP.map)){MODCITY=true;modChunksOff((x,z)=>x<SIZE&&z<SIZEZ&&x>0&&z>0);modBoxesOff(b=>b.x0>4&&b.x1<SIZE-4&&b.z0>4&&b.z1<SIZEZ-4&&b.x0<1e8);buildModMap(MP.map,8,8,SIZE-8,SIZEZ-8)}
 // map 1 = substitui a ilha
 if(ok(MP['map 1'])){G.modIsland=1;modChunksOff(x=>x>IX0-20);modBoxesOff(b=>b.x0>=IX0+2&&b.x1<=IX1-2&&b.z0>=IZ0+2&&b.z1<=IZ1-2);buildModMap(MP['map 1'],IX0+6,IZ0+6,IX1-6,IZ1-6)}
 // map 2 = adiciona terra nova ao norte da ilha · map 3 = ao sul (os outros cantos do mar)
 const sideMap=(M,n)=>{const MBX=mbx(n),za=n?IZ0-MGAP-560:IZ1+MGAP,zb=n?IZ0-MGAP:IZ1+MGAP+560,ge=n?IZ0:IZ1,gn=n?zb:za;modBoxesOff(b=>b.x0===IX0&&b.x1===IX1&&(n?b.z1===IZ0:b.z0===IZ1));modBoxesOff(b=>b.x0>=IX0-2&&b.x1<=IX1+2&&b.z1-b.z0<3&&Math.abs((b.z0+b.z1)/2-(n?IZ0:IZ1))<2);
  // muretas da ilha (com abertura da ponte) + mar entre a ilha e a terra nova + bordas da terra nova
  const g0=Math.min(ge,gn),g1=Math.max(ge,gn);addBox(IX0,ge-.4,MBX-MBW-.6,ge+.4);addBox(MBX+MBW+.6,ge-.4,IX1,ge+.4);addBox(IX0,g0,MBX-MBW-.6,g1);addBox(MBX+MBW+.6,g0,IX1+2,g1);
  addBox(IX1,za-2,IX1+2,zb+2);addBox(IX0-2,za-2,IX0,zb+2);n?addBox(IX0-2,za-2,IX1+2,za):addBox(IX0-2,zb,IX1+2,zb+2);
  // ponte
  const bg=[new THREE.BoxGeometry(MBW*2,.3,g1-g0+12).translate(MBX,.12,(g0+g1)/2)];for(const sx of[-1,1]){bg.push(new THREE.BoxGeometry(.4,1,g1-g0).translate(MBX+sx*(MBW+.4),.6,(g0+g1)/2));addBox(MBX+sx*(MBW+.4)-.2,g0,MBX+sx*(MBW+.4)+.2,g1,0)}
  for(let z=g0+3;z<g1;z+=6)bg.push(new THREE.BoxGeometry(.28,.02,3).translate(MBX,.29,z));
  const bm=new THREE.Mesh(mergeGeometries(bg,false),new THREE.MeshStandardMaterial({color:0x26202e,roughness:.6,metalness:.3}));bm.receiveShadow=true;scene.add(bm);
  const lm=new THREE.MeshBasicMaterial({color:0x3cf0ff});for(const sx of[-1,1]){const l=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,g1-g0),lm);l.position.set(MBX+sx*(MBW+.4),1.15,(g0+g1)/2);scene.add(l)}
  (G.modBridge=G.modBridge||[]).push([MBX-MBW,g0-6,MBX+MBW,g1+6]);if(n)G.modBridge.push([MBX-MBW,IZ0,MBX+MBW,ZC]);else G.modBridge.push([MBX-MBW,ZC,MBX+MBW,IZ1]);
  (G.modLand=G.modLand||[]).push([IX0,za,IX1,zb]);
  {const e0=n?zb-4:za,e1=n?zb:za+4;addBox(IX0,e0,MBX-MBW,e1);addBox(MBX+MBW,e0,IX1,e1)}
  buildModMap(modPier(M,n,(MBX-MBW-IX0-4)/((IX1-IX0-8)/M.w),(MBX+MBW-IX0-4)/((IX1-IX0-8)/M.w)),IX0+4,za+4,IX1-4,zb-4,n?1:-1);(G.modLbl=G.modLbl||[]).push({x:(IX0+IX1)/2,z:(za+zb)/2,z0:za,z1:zb,t:n?'MAP 2':'MAP 3'})};
 if(ok(MP['map 2']))sideMap(MP['map 2'],1);if(ok(MP['map 3']))sideMap(MP['map 3'],0);
 // map 4 = adiciona terra nova a leste da ilha (ultimo lado), ponte no fim da avenida da ilha
 if(ok(MP['map 4'])){const M=MP['map 4'],xa=IX1+MGAP,xb=xa+560,za=IZ0-20,zb=IZ1+20;modBoxesOff(b=>b.x0===IX1&&b.x1===IX1+2);
  addBox(IX1,ZMIN-50,XMAX+50,za);addBox(IX1,zb,XMAX+50,ZMAX+50);addBox(IX1+.4,za,xa,ZC-MBW-.6);addBox(IX1+.4,ZC+MBW+.6,xa,zb);addBox(xa,za,xa+4,ZC-MBW);addBox(xa,ZC+MBW,xa+4,zb);
  const bg=[new THREE.BoxGeometry(MGAP+12,.3,MBW*2).translate(IX1+MGAP/2,.12,ZC)];for(const sz of[-1,1]){bg.push(new THREE.BoxGeometry(MGAP,1,.4).translate(IX1+MGAP/2,.6,ZC+sz*(MBW+.4)));addBox(IX1,ZC+sz*(MBW+.4)-.2,xa,ZC+sz*(MBW+.4)+.2,0)}
  for(let x=IX1+3;x<xa;x+=6)bg.push(new THREE.BoxGeometry(3,.02,.28).translate(x,.29,ZC));
  const bm=new THREE.Mesh(mergeGeometries(bg,false),new THREE.MeshStandardMaterial({color:0x26202e,roughness:.6,metalness:.3}));bm.receiveShadow=true;scene.add(bm);
  const lm=new THREE.MeshBasicMaterial({color:0x3cf0ff});for(const sz of[-1,1]){const l=new THREE.Mesh(new THREE.BoxGeometry(MGAP,.12,.12),lm);l.position.set(IX1+MGAP/2,1.15,ZC+sz*(MBW+.4));scene.add(l)}
  (G.modBridge=G.modBridge||[]).push([IX1-32,ZC-MBW,xa+6,ZC+MBW]);(G.modLand=G.modLand||[]).push([xa,za,xb,zb]);
  const X0=xa+4,X1=xb-4,Z0=za+4,Z1=zb-4,cs=Math.min((X1-X0)/M.w,(Z1-Z0)/M.h),oz=(Z0+Z1)/2-M.h*cs/2;
  buildModMap(modPierX(M,(ZC-MBW-oz)/cs,(ZC+MBW-oz)/cs),X0,Z0,X1,Z1,0,1);(G.modLbl=G.modLbl||[]).push({x:(xa+xb)/2,z:ZC,x0:xa,x1:xb,z0:za,z1:zb,t:'MAP 4'})}}
function modPierX(M,r0,r1){const W=M.w,H=M.h,t=M.t.split(''),col=M.col.slice();const a=Math.max(0,Math.floor(r0)),b=Math.min(H-1,Math.ceil(r1));
 for(let i=0;i<W*.7;i++){let rd=0;for(let j=a;j<=b;j++)if(t[j*W+i]==='r'||t[j*W+i]==='c')rd++;if(rd>=1)break;for(let j=a;j<=b;j++){t[j*W+i]='r';col[j*W+i]='1c1826'}}
 return Object.assign({},M,{t:t.join(''),col})}
const MODTX=new Map();function modTex(id){const u=window.__rnMods&&window.__rnMods.img[id];if(!u)return null;let t=MODTX.get(id);if(!t){t=new THREE.TextureLoader().load(u);t.colorSpace=THREE.SRGBColorSpace;MODTX.set(id,t)}return t}
const MODMAT=new Map();function modMat(id){const t=modTex(id);if(!t)return null;let m=MODMAT.get(id);if(!m){m=new THREE.MeshStandardMaterial({map:t,roughness:.7});MODMAT.set(id,m)}return m}
let modFaceGeo=null;function modRig(r,o){const id=o===foot?'01':o.cop?'03':'02';const ft=modTex(id),bm=modMat('corpo '+id);
 if(bm)r.to.material=r.aL.material=r.aR.material=bm;
 if(ft){if(!modFaceGeo)modFaceGeo=new THREE.PlaneGeometry(.36,.4);if(!r.modF){r.modF=new THREE.Mesh(modFaceGeo,new THREE.MeshBasicMaterial({transparent:true,alphaTest:.05}));r.modF.position.set(0,0,.175);r.hd.add(r.modF)}r.modF.material.map=ft;r.modF.material.needsUpdate=true;r.modF.visible=true}else if(r.modF)r.modF.visible=false}
function modKq(km){const m=modMat('corpo 00');if(!m)return;km.traverse(c=>{if(c.isMesh&&!c.isSprite&&c.material&&!c.material.isSpriteMaterial)c.material=m})}

// ===== carro 3D a partir de ate 6 vistas (escultura pelo contorno: lado x frente x cima) =====
function voxImg(im){const W=128,H=Math.max(8,Math.min(256,Math.round(128*im.height/im.width))),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data;
 const cs=[0,W-1,(H-1)*W,H*W-1].map(n=>[d[n*4],d[n*4+1],d[n*4+2],d[n*4+3]]).filter(q=>q[3]>200);const bg=cs.length>=3?[0,1,2].map(i=>cs.reduce((a,q)=>a+q[i],0)/cs.length):null;
 const on=new Uint8Array(W*H);for(let n=0;n<W*H;n++){if(d[n*4+3]<110)continue;if(bg&&Math.abs(d[n*4]-bg[0])+Math.abs(d[n*4+1]-bg[1])+Math.abs(d[n*4+2]-bg[2])<60)continue;on[n]=1}
 const lab=new Int32Array(W*H).fill(-1);let best=-1,ba=0,bb=null;for(let n=0;n<W*H;n++){if(!on[n]||lab[n]>=0)continue;const id=n,st=[n];lab[n]=id;let a=0,x0=W,y0=H,x1=0,y1=0;
  while(st.length){const m=st.pop(),x=m%W,y=m/W|0;a++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(const q of[x>0?m-1:-1,x<W-1?m+1:-1,m-W,m+W])if(q>=0&&q<W*H&&on[q]&&lab[q]<0){lab[q]=id;st.push(q)}}
  if(a>ba){ba=a;best=id;bb=[x0,y0,x1,y1]}}
 if(best<0)return null;for(let n=0;n<W*H;n++)if(lab[n]!==best)on[n]=0;const[x0,y0,x1,y1]=bb;
 const at=(u,v)=>{const x=Math.min(x1,Math.floor(x0+u*(x1-x0+1))),y=Math.min(y1,Math.floor(y0+v*(y1-y0+1)));return y*W+x};
 return{w:x1-x0+1,h:y1-y0+1,in:(u,v)=>on[at(u,v)]===1,col:(u,v)=>{let n=at(u,v);if(!on[n]){const x=n%W,y=n/W|0;for(let r=1;r<6&&!on[n];r++)for(const q of[[x+r,y],[x-r,y],[x,y+r],[x,y-r]])if(q[0]>=0&&q[1]>=0&&q[0]<W&&q[1]<H&&on[q[1]*W+q[0]]){n=q[1]*W+q[0];break}}return[d[n*4],d[n*4+1],d[n*4+2]]}}}
const VOXC=new Map();let VOXM=null;const voxMat=()=>VOXM||(VOXM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.35,flatShading:true}));
// geometria do carro de pixel: feita 1 vez por carro e reaproveitada (garagem + transito)
function modVoxGeo(c){const k=c.key||c.n;let p=VOXC.get(k);if(p)return p;const V=c.views||{lado:c.img},ks=Object.keys(V).filter(k=>V[k]);
 p=Promise.all(ks.map(k=>new Promise(ok=>{const im=new Image();im.onload=()=>ok([k,im]);im.onerror=()=>ok([k,null]);im.src=V[k]}))).then(arr=>{const I={};for(const[k,im]of arr)if(im){const q=voxImg(im);if(q)I[k]=q}try{return buildVox(I)}catch(e){console.error(e);return null}});VOXC.set(k,p);return p}
function modVoxCar(v,c){modVoxGeo(c).then(g=>{if(!g||!v.m)return;const mesh=new THREE.Mesh(g,voxMat());mesh.castShadow=mesh.receiveShadow=true;v.m.traverse(o=>{if(o.isMesh){o.visible=false;o.layers.set(31)}});v.m.add(mesh);v.voxCar=mesh})}
function modTag(v,c){v.modT=1;v.modN=c.n;if(c.km)v.tankKm=c.km;modVoxCar(v,c)}
// GAMEPLAY no transito: 5% dos carros que nascem (dentro do raio de simulacao que tu escolhe) viram um carro da pasta GAMEPLAY
function modTrafPick(t){const CS=FULL&&window.__rnMods&&window.__rnMods.cars;if(!CS||!CS.length||Math.random()>=.05)return;t.mod=CS[Math.random()*CS.length|0];t.bike=false;t.col=t.mod.col||t.col}
function modTrafDraw(t){if(!t.mm){const g=new THREE.Group();t.mm=g;scene.add(g);modVoxGeo(t.mod).then(geo=>{if(!geo||t.mm!==g)return;const m=new THREE.Mesh(geo,voxMat());m.receiveShadow=true;g.add(m)})}
 const g=t.mm;g.visible=!!t.vis;if(t.vis){g.position.set(t.x,0,t.z);g.rotation.y=t.ry;const m=g.children[0];if(m)m.castShadow=t.d<70}}
function trDrop(t){if(t.mm){scene.remove(t.mm);t.mm=null}}
// carros da pasta GAMEPLAY do lado da garagem (de novo a cada recarga, na hora)
function spawnModCars(){const gr=G.gar,CS=window.__rnMods&&window.__rnMods.cars;if(!FULL||!gr)return 0;
 for(let i=parked.length-1;i>=0;i--){const o=parked[i];if(o.modCar&&o!==player){if(o.m.parent)scene.remove(o.m);parked.splice(i,1)}}
 if(!CS||!CS.length)return 0;const keep=inCar&&player&&player.modCar?player.modN:null;let n=0;
 try{CS.slice(0,10).forEach((c,i)=>{if(c.n===keep)return;const mx=Math.max(10,(c.kmh||200)/3.6),v=spawnOwned({b:0,col:c.col||0xff3ec8,x:gr.x1+4+Math.floor(i/5)*3.4,z:gr.z0+2.6+(i%5)*5.2,y:0,mx,ac:19*Math.pow(mx/40,.8)});v.modCar=1;v.modN=c.n;if(c.km)v.tankKm=c.km;modVoxCar(v,c);n++})}catch(e){console.error(e)}return n}
function buildVox(I){
 // a vista que falta copia a outra (espelhada quando precisa)
 const mir=q=>q&&{w:q.w,h:q.h,in:(u,w)=>q.in(1-u,w),col:(u,w)=>q.col(1-u,w)};
 if(!I.lado&&I.lado2)I.lado=mir(I.lado2);if(!I.lado)return null;if(!I.lado2)I.lado2=mir(I.lado);
 const realF=!!I.frente,realB=!!I.tras,realT=!!I.cima;if(!I.frente&&I.tras)I.frente=I.tras;if(!I.tras&&I.frente)I.tras=I.frente;if(!I.cima&&I.baixo)I.cima=mir(I.baixo);if(!I.baixo&&I.cima)I.baixo=mir(I.cima);
 const L=4.6,Hm=clamp(L*I.lado.h/I.lado.w,.7,3.2),Wm=clamp(I.frente?Hm*I.frente.w/I.frente.h:I.cima?L*I.cima.w/I.cima.h:1.9,1.2,3);
 const NL=64,NH=Math.max(6,Math.round(NL*Hm/L)),NW=Math.max(6,Math.round(NL*Wm/L)),vox=new Uint8Array(NL*NH*NW),ix=(x,y,z)=>(z*NH+y)*NW+x;
 for(let z=0;z<NL;z++)for(let y=0;y<NH;y++){const zz=(z+.5)/NL,yy=(y+.5)/NH;if(!I.lado.in(zz,1-yy)||!I.lado2.in(1-zz,1-yy))continue;
  for(let x=0;x<NW;x++){const xx=(x+.5)/NW;if(realF&&!I.frente.in(xx,1-yy))continue;if(realB&&!I.tras.in(1-xx,1-yy))continue;if(realT&&!I.cima.in(1-xx,1-zz))continue;vox[ix(x,y,z)]=1}}
 const P=[],C=[],cl=new THREE.Color(),sx=Wm/NW,sy=Hm/NH,sz=L/NL,has=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<NW&&y<NH&&z<NL&&vox[ix(x,y,z)];
 const FACES=[[[-1,0,0],[[0,0,1],[0,1,1],[0,1,0],[0,0,0]]],[[1,0,0],[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]],[[0,0,1],[[1,0,1],[1,1,1],[0,1,1],[0,0,1]]],[[0,0,-1],[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]],[[0,1,0],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]],[[0,-1,0],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]]];
 for(let z=0;z<NL;z++)for(let y=0;y<NH;y++)for(let x=0;x<NW;x++){if(!vox[ix(x,y,z)])continue;const xx=(x+.5)/NW,yy=(y+.5)/NH,zz=(z+.5)/NL;
  for(let f=0;f<6;f++){const[nv,cs]=FACES[f];if(has(x+nv[0],y+nv[1],z+nv[2]))continue;let rgb;
   if(f===0)rgb=I.lado.col(zz,1-yy);else if(f===1)rgb=I.lado2.col(1-zz,1-yy);else if(f===2)rgb=realF||realB?I.frente.col(xx,1-yy):I.lado.col(zz,1-yy);else if(f===3)rgb=realF||realB?I.tras.col(1-xx,1-yy):I.lado.col(zz,1-yy);
   else if(f===4)rgb=I.cima?I.cima.col(1-xx,1-zz):I.lado.col(zz,1-yy);else rgb=I.baixo?I.baixo.col(xx,1-zz):[30,30,36];
   cl.setRGB(rgb[0]/255,rgb[1]/255,rgb[2]/255,THREE.SRGBColorSpace);const q=cs.map(o=>[((x+o[0])/NW-.5)*Wm,(y+o[1])*sy,((z+o[2])/NL-.5)*L]);
   for(const k of[0,1,2,0,2,3]){P.push(q[k][0],q[k][1],q[k][2]);C.push(cl.r,cl.g,cl.b)}}}
 if(!P.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();
 return g}
function modDecal(m,img){if(!img)return;const ps=[];const t=new THREE.TextureLoader().load(img,tx=>{const a=tx.image.width/Math.max(1,tx.image.height),h=Math.min(1.15,4.3/a),w=h*a;for(const p of ps)p.scale.set(w,h,1)});t.colorSpace=THREE.SRGBColorSpace;
 const mat=new THREE.MeshBasicMaterial({map:t,color:0xb4b4b4,transparent:true,alphaTest:.05,side:THREE.FrontSide});// cinza = nunca passa do bloom
 for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat);p.scale.set(4.2,1.1,1);p.rotation.y=s*Math.PI/2;p.position.set(s*1.02,.72,0);m.add(p);ps.push(p)}}
/* ---------- Camera do celular (2.0): primeira pessoa renderizada direto na tela do celular ---------- */
let fpCam=null,fpRT=null,fpQ=null,fpLast=-1;
// gravacao 1040p: antes da cena principal, desenha a camera do celular grandona num canto da tela, copia pro video e a cena principal pinta por cima (ninguem ve)
function recPre(){const rc=phone&&phone.recCv&&fpQ?phone.recCv():null;if(!rc)return;const cm=fpQ.cam;try{const cv=renderer.domElement,pr=renderer.getPixelRatio(),bw=cv.width,bh=cv.height,W=rc.width,H=rc.height;
 // video maior que a tela (1440p/4K): desenha em pedacos (tiles) e monta no video em resolucao cheia
 const ar=fpRT.width/fpRT.height,ac=W/H;let L,R,T,B;if(ar<ac){L=-1;R=1;T=ar/ac;B=-ar/ac}else{T=1;B=-1;R=ac/ar;L=-ac/ar}
 const nx=Math.ceil(W/bw),ny=Math.ceil(H/bh),tw=Math.ceil(W/nx),th=Math.ceil(H/ny),g=rc.getContext('2d');
 renderer.setRenderTarget(null);renderer.setScissorTest(false);const au=renderer.autoClear;renderer.autoClear=false;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x0=i*tw,x1=Math.min(W,x0+tw),y0=j*th,y1=Math.min(H,y0+th),w=x1-x0,h=y1-y0;
  cm.left=L+(R-L)*x0/W;cm.right=L+(R-L)*x1/W;cm.top=T-(T-B)*y0/H;cm.bottom=T-(T-B)*y1/H;cm.updateProjectionMatrix();
  renderer.setViewport(0,0,w/pr,h/pr);renderer.render(fpQ.scene,cm);g.drawImage(cv,0,bh-h,w,h,x0,y0,w,h)}
 renderer.autoClear=au}catch(e){}cm.left=-1;cm.right=1;cm.top=1;cm.bottom=-1;cm.updateProjectionMatrix();const sz=renderer.getSize(_v2a);renderer.setViewport(0,0,sz.x,sz.y)}
function phoneHz(){// "165 Hz" (de mentirinha) roda a 60 e segue o FPS do jogo; modo "60 Hz" roda a 30
 return phone&&phone.hz?phone.hz():60}
function renderFP(r){const sz=renderer.getSize(_v2a),rk=phone&&phone.rk?phone.rk():1,k=sz.x/innerWidth,pr=renderer.getPixelRatio();let w=Math.max(2,Math.round(r.width*k*pr*rk));let h=Math.max(2,Math.round(r.height*k*pr*rk));
 if(!fpCam){fpCam=new THREE.PerspectiveCamera(68,1,.1,900);fpRT=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:gfx.aa?4:0});
  const qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:fpRT.texture,depthTest:false,depthWrite:false}));fpQ={scene:new THREE.Scene(),cam:new THREE.OrthographicCamera(-1,1,1,-1,.1,2)};fpQ.cam.position.z=1;fpQ.scene.add(qm)}
 {const rs=phone.recSize&&phone.recSize();if(rs){const need=Math.max(rs[0]/w,rs[1]/h);if(need>1){w=Math.round(w*need);h=Math.round(h*need)}}}
 if(fpRT.width!==w||fpRT.height!==h)fpRT.setSize(w,h);
 const hz=Math.max(phoneHz(),phone.recFps?phone.recFps():0),now=performance.now();
 if(now-fpLast>=1000/hz-2){fpLast=now;
  const c=phone.cam(),seat=inCar,hy=seat?(player.bike?1.78:1.2):1.6*(foot.sc||1),yaw=(seat?player.yaw:foot.yaw)+c.yaw,fx=Math.sin(yaw),fz=Math.cos(yaw),x=foot.p.x,z=foot.p.y;
  if(!c.selfie){fpCam.position.set(x+fx*.2,hy,z+fz*.2);fpCam.lookAt(x+fx*10,hy+Math.tan(c.pitch)*10,z+fz*10)}
  else{fpCam.position.set(x+fx*.9,hy+.1+Math.sin(c.pitch)*.4,z+fz*.9);fpCam.lookAt(x,hy-.05,z)}
  fpCam.aspect=w/h;fpCam.updateProjectionMatrix();
  const fr=foot.r.m,was=fr.visible;if(!c.selfie)fr.visible=false;const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
  renderer.setRenderTarget(fpRT);renderer.render(scene,fpCam);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=au;fr.visible=was}
 // copia a ultima imagem pra area da tela do celular (rapido; mantem a imagem entre os quadros do celular)
 const vx=r.left*k,vy=sz.y-r.bottom*k;renderer.setViewport(vx,vy,r.width*k,r.height*k);renderer.setScissor(vx,vy,r.width*k,r.height*k);renderer.setScissorTest(true);
 const ac=renderer.autoClear;renderer.autoClear=false;renderer.render(fpQ.scene,fpQ.cam);renderer.autoClear=ac;
 if(G.tv&&G.tv.on&&G.tv.mode==='wifi'){try{const cv=renderer.domElement;if(!tvCamCv){tvCamCv=document.createElement('canvas')}const sw=r.width*k*pr,sh=r.height*k*pr;tvCamCv.width=Math.min(360,Math.round(sw));tvCamCv.height=Math.round(tvCamCv.width*sh/sw);tvCamCv.getContext('2d').drawImage(cv,r.left*k*pr,r.top*k*pr,sw,sh,0,0,tvCamCv.width,tvCamCv.height)}catch(e){}}

 if(phone.wantShot()){try{const cv=renderer.domElement,sx=r.left*k*pr,sy=r.top*k*pr,sw=r.width*k*pr,sh=r.height*k*pr,q=Math.min(sw,sh),o=document.createElement('canvas');o.width=o.height=680;o.getContext('2d').drawImage(cv,sx+(sw-q)/2,sy+(sh-q)/2,q,q,0,0,680,680);phone.shot(o.toDataURL('image/jpeg',.85))}catch(e){phone.shot(null)}}
 renderer.setScissorTest(false);renderer.setViewport(0,0,sz.x,sz.y)}
let mgRT=null,mgQ=null;
function renderMini(m){const r=m.rect,sz=renderer.getSize(_v2a),rk=phone.rk?phone.rk():1,k=sz.x/innerWidth,pr=renderer.getPixelRatio();const w=Math.max(2,Math.round(r.width*k*pr*rk)),h=Math.max(2,Math.round(r.height*k*pr*rk));
 if(!mgRT){mgRT=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:gfx.aa?4:0});const qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:mgRT.texture,depthTest:false,depthWrite:false}));mgQ={scene:new THREE.Scene(),cam:new THREE.OrthographicCamera(-1,1,1,-1,.1,2)};mgQ.cam.position.z=1;mgQ.scene.add(qm)}
 if(mgRT.width!==w||mgRT.height!==h)mgRT.setSize(w,h);
 m.cam.aspect=w/h;m.cam.updateProjectionMatrix();const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(mgRT);renderer.render(m.scene,m.cam);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=au;
 const vx=r.left*k,vy=sz.y-r.bottom*k;renderer.setViewport(vx,vy,r.width*k,r.height*k);renderer.setScissor(vx,vy,r.width*k,r.height*k);renderer.setScissorTest(true);
 const ac=renderer.autoClear;renderer.autoClear=false;renderer.render(mgQ.scene,mgQ.cam);renderer.autoClear=ac;renderer.setScissorTest(false);renderer.setViewport(0,0,sz.x,sz.y);if(G.tv&&G.tv.on){const n=performance.now();if(!tvMgCv||n-tvMgCv.t>(G.tv.mode==='wifi'?70:0)){try{const cv=renderer.domElement;if(!tvMgCv){tvMgCv=document.createElement('canvas')}const sw=r.width*k*pr,sh=r.height*k*pr;tvMgCv.width=Math.min(400,Math.round(sw));tvMgCv.height=Math.round(tvMgCv.width*sh/sw);tvMgCv.getContext('2d').drawImage(cv,r.left*k*pr,(sz.y-r.bottom*k)*0+r.top*k*pr,sw,sh,0,0,tvMgCv.width,tvMgCv.height);tvMgCv.t=n;tvMgCv.live=n}catch(e){}}}}
const _v2a=new THREE.Vector2();
const _o3=new THREE.Object3D();
/* ---------- loop ---------- */
let wheelT=0,wheelT2=0;
const GEARS=[0,6,13,21,30,40,52];// m/s onde cada marcha comeca (1a..6a)
function gearOf(v){if(v<-.5)return'R';const a=Math.abs(v);if(a<.4)return'N';let g=1;for(let i=1;i<GEARS.length;i++)if(a>=GEARS[i])g=i+1;return String(Math.min(6,g))}
function rpmOf(v,bike){const a=Math.abs(v),g=gearOf(v);if(g==='N'||g==='R')return a*1.5+6;const i=+g-1,lo=GEARS[i],hi=GEARS[i+1]||lo+14,f=clamp((a-lo)/(hi-lo),0,1);return (bike?12:8)+f*(bike?36:30)}
function bikeFall(){// passou do ponto: a moto tomba e voce cai
 const b=player;H.sfx('crash');shake=.8;b.v.multiplyScalar(.2);b.steer=0;b.lean=PI/2.3;b.sync();b.m.rotation.z=PI/2.3;b.fallen=1;
 const fx=b.fx,fz=b.fz;foot.p.set(b.p.x-fx*2.2,b.p.y-fz*2.2);footOut();foot.vel=new THREE.Vector2();parked.push(b);inCar=false;camYaw=b.yaw+PI;wheelT=0}
let time=0,shake=0,fovK=0,hornT=0,faceCam=false;const camPos=new THREE.Vector3(),camLook=new THREE.Vector3();let camInit=false;
const ZC2={ts:1,sz:1,rain:null};
/* GAMEPLAY personagem: velocidade + poderes por emoji (GAMEPLAY/personagem.txt / personagem*.png / mods 2) */
const PWE={legs:'🦵',fire:'🔥',ele:'⚡',rain:'🌈',ice:'❄',jump:'🚀',mag:'🧲',ghost:'👻',smoke:'💨'};
function pwGet(){return FULL&&window.__rnMods&&window.__rnMods.pw||null}
function pwHas(k){const p=pwGet();return!!(p&&p.fx&&p.fx.indexOf(PWE[k])>=0)}
function pwSet(o){if(!window.__rnMods)window.__rnMods={img:{},maps:{}};const p=window.__rnMods.pw||{kmh:0,fx:''};window.__rnMods.pw={kmh:o.kmh!=null?+o.kmh||0:p.kmh,fx:o.fx!=null?String(o.fx):p.fx}}
let PT=null;
function ptInit(){const N=1200,g=new THREE.BufferGeometry(),pos=new Float32Array(N*3),col=new Float32Array(N*3);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(.35,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
 const m=new THREE.PointsMaterial({size:.6,map:new THREE.CanvasTexture(c),vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true,fog:false});
 const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=5;p.visible=false;scene.add(p);
 PT={N,p,g,pos,col,cb:new Float32Array(N*3),v:new Float32Array(N*3),life:new Float32Array(N),ml:new Float32Array(N),k:new Uint8Array(N),i:0,acc:{},al:0}}
function ptAdd(k,x,y,z,vx,vy,vz,ml,r,g,b){const i=PT.i;PT.i=(i+1)%PT.N;PT.pos[i*3]=x;PT.pos[i*3+1]=y;PT.pos[i*3+2]=z;PT.v[i*3]=vx;PT.v[i*3+1]=vy;PT.v[i*3+2]=vz;PT.life[i]=PT.ml[i]=ml;PT.k[i]=k;PT.cb[i*3]=r;PT.cb[i*3+1]=g;PT.cb[i*3+2]=b}
function pwTick(dt){const p=pwGet(),on=!!(p&&p.fx)&&!inCar&&foot.r&&foot.r.m.visible;if(!on&&(!PT||!PT.al))return;if(!PT)ptInit();
 if(on){const sc=foot.sc||1,fx=Math.sin(foot.yaw),fz=Math.cos(foot.yaw),spd=Math.hypot(foot.vel.x,foot.vel.y),mv=spd>.5,R=q=>(Math.random()*2-1)*q;
  const bx=foot.p.x-fx*.28*sc,bz=foot.p.y-fz*.28*sc,by=(foot.y||0)+1.15*sc,bk=1.5+spd*.08;
  const em=(key,rate,fn)=>{PT.acc[key]=(PT.acc[key]||0)+rate*dt;let n=0;while(PT.acc[key]>=1&&n<200){PT.acc[key]--;n++;fn()}};
  const f=p.fx;
  if(f.indexOf('🔥')>=0)em('f',mv?220:90,()=>ptAdd(1,bx+R(.15*sc),by+R(.25*sc),bz+R(.15*sc),-fx*bk+R(.6),.8+Math.random()*1.6,-fz*bk+R(.6),.35+Math.random()*.35,1,.8,.3));
  if(f.indexOf('🦵')>=0){const rx=-fz*.16*sc,rz=fx*.16*sc,fy=(foot.y||0)+.12*sc;em('l',mv?260:120,()=>{const sd=Math.random()<.5?1:-1;ptAdd(1,foot.p.x+rx*sd+R(.08),fy+R(.05),foot.p.y+rz*sd+R(.08),-fx*bk*.6+R(.5),-.2-Math.random()*.6+(foot.y>.1?-2:0),-fz*bk*.6+R(.5),.3+Math.random()*.3,1,.8,.3)})}
  if(f.indexOf('⚡')>=0)em('e',mv?140:40,()=>ptAdd(2,foot.p.x+R(.4*sc),(foot.y||0)+Math.random()*1.8*sc,foot.p.y+R(.4*sc),R(1.5),R(1.5),R(1.5),.18+Math.random()*.2,.4,.9,1));
  if(f.indexOf('🌈')>=0&&mv){const h=(time*.6)%1,cc=new THREE.Color().setHSL(h,1,.55);em('r',160,()=>ptAdd(3,bx+R(.2),by-.3*sc+R(.4*sc),bz+R(.2),0,0,0,1.1,cc.r,cc.g,cc.b))}
  if(f.indexOf('❄')>=0)em('i',mv?110:30,()=>ptAdd(4,foot.p.x+R(.5*sc),(foot.y||0)+.2+Math.random()*1.5*sc,foot.p.y+R(.5*sc),R(.3),-.4,R(.3),1.4,.55,.8,1));
  if(f.indexOf('💨')>=0&&mv)em('s',90,()=>ptAdd(5,foot.p.x-fx*.3+R(.2),(foot.y||0)+.15,foot.p.y-fz*.3+R(.2),-fx*1.2+R(.4),.5+Math.random()*.5,-fz*1.2+R(.4),.8,.35,.35,.4))}
 let al=0;const P=PT.pos,C=PT.col,V=PT.v,dmp=Math.exp(-2*dt);
 for(let i=0;i<PT.N;i++){let l=PT.life[i];if(l<=0){if(C[i*3]||C[i*3+1]||C[i*3+2]){C[i*3]=C[i*3+1]=C[i*3+2]=0}continue}l-=dt;PT.life[i]=l;if(l<=0){C[i*3]=C[i*3+1]=C[i*3+2]=0;continue}al++;
  const k=PT.k[i],a=l/PT.ml[i];if(k===1)V[i*3+1]+=2.2*dt;V[i*3]*=dmp;V[i*3+2]*=dmp;P[i*3]+=V[i*3]*dt;P[i*3+1]+=V[i*3+1]*dt;P[i*3+2]+=V[i*3+2]*dt;if(P[i*3+1]<.05)P[i*3+1]=.05;
  if(k===1){C[i*3]=1.3*a+.2*a;C[i*3+1]=(.15+.75*a*a)*a;C[i*3+2]=.25*a*a*a*a}
  else{const fl=k===2?(.4+Math.random()*.9):1;C[i*3]=PT.cb[i*3]*a*fl;C[i*3+1]=PT.cb[i*3+1]*a*fl;C[i*3+2]=PT.cb[i*3+2]*a*fl}}
 PT.al=al;PT.p.visible=al>0;PT.g.attributes.position.needsUpdate=true;PT.g.attributes.color.needsUpdate=true}

/* bichos (mods definitivos: "kaique is a bear", "i am a cat"...): bonecos originais feitos de esferas */
const BICHOS={bear:{c:0x6b4423,b:0xc9a27a,ear:'round'},panda:{c:0xf2f2f2,b:0xf2f2f2,ear:'round',patch:0x151515},cat:{c:0x8a8f99,b:0xe9e6e0,ear:'tri'},dog:{c:0xc28a4a,b:0xf0d9b5,ear:'flop'},pig:{c:0xf5a3b5,b:0xff8fa8,ear:'tri',snout:1},frog:{c:0x4fbf3a,b:0xc8f08a,ear:'none',frog:1},fox:{c:0xe0621f,b:0xfff3e6,ear:'tri'},rabbit:{c:0xe8e4ee,b:0xffffff,ear:'long'},robot:{c:0x9aa4b8,b:0x3cf0ff,ear:'ant',robot:1}};
function bicho(k){const d=BICHOS[k]||BICHOS.bear,g=new THREE.Group(),mt=c=>new THREE.MeshStandardMaterial({color:c,roughness:d.robot?.35:.9,metalness:d.robot?.6:0}),S=(r,c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(d.robot?new THREE.BoxGeometry(r*2,r*2,r*2):new THREE.SphereGeometry(r,18,14),mt(c));m.position.set(x,y,z);m.scale.set(sx||1,sy||1,sz||1);m.castShadow=true;g.add(m);return m};
 S(.42,d.c,0,.78,0,1,1.15,.9);S(.27,d.b,0,.78,.22,1,1.2,.5);// corpo + barriga
 for(const sx of[-1,1]){S(.13,d.c,sx*.2,.25,.02,1,1.6,1);S(.11,d.c,sx*.42,.88,.08,1,1.7,1)}// pernas e bracos
 const hy=1.42;S(.3,d.c,0,hy,0);S(.13,d.b,0,hy-.06,.25,1.2,.85,1);// cabeca + focinho
 if(d.snout)S(.08,0xd8607a,0,hy-.04,.36,1.3,1,.5);S(.045,0x111111,0,hy+.01,d.snout?.4:.37);// nariz
 for(const sx of[-1,1]){const e=S(.05,d.frog?0xffffff:0x111111,sx*.11,hy+.09,.25);if(d.frog){e.position.y+=.15;e.scale.setScalar(2.2);S(.035,0x111111,sx*.11,hy+.27,.33)}
  if(d.patch)S(.08,d.patch,sx*.11,hy+.08,.22,1,1.3,.6);
  if(d.ear==='round')S(.1,d.patch||d.c,sx*.21,hy+.24,0,1,1,.6);else if(d.ear==='tri'){const m=new THREE.Mesh(new THREE.ConeGeometry(.1,.2,4),mt(d.c));m.position.set(sx*.17,hy+.3,0);g.add(m)}else if(d.ear==='flop')S(.1,d.c,sx*.3,hy-.02,0,.5,1.4,.8);else if(d.ear==='long')S(.07,d.c,sx*.1,hy+.42,0,1,3,.7);else if(d.ear==='ant'){S(.02,0x9aa4b8,sx*.15,hy+.35,0,1,6,1);S(.05,0xff3ec8,sx*.15,hy+.48,0)}}
 if(d.robot)g.children.forEach(m=>{if(m.material.color.getHex()===0x3cf0ff){m.material.emissive=new THREE.Color(0x3cf0ff);m.material.emissiveIntensity=.8}});
 g.userData.bicho=k;return g}
function bichoAv(k){const d=BICHOS[k]||BICHOS.bear,c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),h=n=>'#'+n.toString(16).padStart(6,'0'),C=(cx,cy,r,col,sy)=>{x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,r,r*(sy||1),0,0,7);x.fill()};
 const gr=x.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#ff3ec8');gr.addColorStop(1,'#3cf0ff');x.fillStyle=gr;x.fillRect(0,0,256,256);
 if(d.ear==='round')for(const s of[-1,1])C(128+s*62,62,30,h(d.patch||d.c));if(d.ear==='tri')for(const s of[-1,1]){x.fillStyle=h(d.c);x.beginPath();x.moveTo(128+s*30,70);x.lineTo(128+s*80,20);x.lineTo(128+s*90,95);x.fill()}
 if(d.ear==='long')for(const s of[-1,1])C(128+s*32,40,18,h(d.c),2.4);if(d.ear==='flop')for(const s of[-1,1])C(128+s*82,140,24,h(d.c),1.8);
 C(128,140,88,h(d.c));C(128,168,40,h(d.b),.8);if(d.patch)for(const s of[-1,1])C(128+s*32,128,20,h(d.patch),1.3);
 for(const s of[-1,1]){if(d.frog){C(128+s*36,70,26,'#fff');C(128+s*36,72,11,'#111')}else{C(128+s*32,126,10,d.patch?'#fff':'#111');if(d.patch)C(128+s*32,126,5,'#111')}}
 C(128,156,d.snout?20:12,d.snout?'#d8607a':'#111',.75);if(d.robot){x.fillStyle='#3cf0ff';x.fillRect(84,118,88,18)}return c.toDataURL()}
function bichoTick(){const A=ZC2.an;if(!A)return;
 // Kaique: na corrida o piloto (tronco + cabeca) some e o bicho senta na moto/carro
 if(race&&race.km){const m=race.km;if(m.userData.anK!==A.kq){if(m.userData.anG){m.remove(m.userData.anG);m.userData.anG=null}m.traverse(o=>{if(o.isMesh&&(o.geometry===G.torso||o.geometry===G.head))o.visible=!A.kq});
  if(A.kq){const b=bicho(A.kq);if(race.car){b.position.set(-.45,.35,-.2);b.scale.setScalar(.85)}else{b.position.set(0,.62,-.12);b.rotation.x=.25;b.scale.setScalar(.95)}m.add(b);m.userData.anG=b}m.userData.anK=A.kq}}
 // eu
 const r=foot&&foot.r;if(!r)return;if(r.anK!==A.eu){if(r.anG){r.m.remove(r.anG);r.anG=null}r.body.visible=!A.eu;if(A.eu){r.anG=bicho(A.eu);r.m.add(r.anG)}r.anK=A.eu}
 if(r.anG){r.body.visible=false;r.anG.position.y=(foot.sit||0)+Math.abs(Math.sin(foot.ph||0))*(foot.amp||0)*.08;r.anG.rotation.x=foot.bodyRx||0}}

const nrm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function achar(q){q=nrm(q).replace(/^(the|a|an|all|every|my|o|a|os|as) /,'').replace(/s$/,'');if(!q)return[];const out=[],seen=new Set(),hit=n=>{n=nrm(n);return n&&(n===q||n.replace(/s$/,'')===q||(q.length>3&&(n.indexOf(q)>=0||q.indexOf(n)>=0&&n.length>3)))},push=(o,v,nome,tipo)=>{if(!o||seen.has(o))return;seen.add(o);out.push({o,v,nome,tipo})};
 for(const[mn,M]of MODT)for(const o of M.objs)if(hit(o.userData.nome||o.name)||hit(o.userData.mod))push(o,null,o.userData.nome||o.userData.mod,'mod');
 for(const v of parked.concat(police))if(v.m&&(hit(v.modN)||hit(v.nome)))push(v.m,v,v.modN||v.nome,'carro');
 for(const t of traffic)if(t.mod&&hit(t.mod.n)&&t.m)push(t.m,null,t.mod.n,'transito');
 if(G.kqShow)G.kqShow.traverse(o=>{if(o.userData&&o.userData.kqn&&hit(o.userData.kqn))push(o,null,o.userData.kqn,'kaique')});
 if(/^(car|cars|carro|vehicle)$/.test(q)){for(const v of parked)if(v.m)push(v.m,v,'carro','carro')}
 if(/^(police|cop|cops|policia)$/.test(q)){for(const v of police)if(v.m)push(v.m,v,'policia','carro')}
 if(!out.length&&q.length>2)scene.traverse(o=>{if(o.name&&hit(o.name))push(o,null,o.name,'cena')});
 return out}
/* gasolina congelada (mod "keep car gas always on its current"): guarda o nível de cada carro pra sempre (localStorage + mods save/gas.json) */
let GASF=null;function gasFLoad(){if(GASF)return GASF;try{GASF=JSON.parse(localStorage.getItem('rotaNeon.gasFreeze')||'{}')}catch(e){GASF={}}return GASF}
function gasFSave(){try{localStorage.setItem('rotaNeon.gasFreeze',JSON.stringify(GASF||{}))}catch(e){}}
function gasFreezeTick(){const F=gasFLoad();let ch=0;const hold=v=>{if(!v||v.fu==null)return;const k=gasKey(v);if(!(k in F)){F[k]=v.fu;ch=1}else v.fu=F[k]};
 if(inCar)hold(player);for(const o of parked)if(o.mine||o.modCar||(G.gar&&inGar(o.p.x,o.p.y)))hold(o);if(ch)gasFSave()}
function modWorld(){return({stores:(G.stores||[]).map(x=>x.name).filter(Boolean),maps:Object.keys((window.__rnMods&&window.__rnMods.maps)||{}).filter(k=>{const M=window.__rnMods.maps[k];return M&&M.w}),play:(()=>{try{return station&&station.games?station.games().map(g=>g.name||g.n||g.id).filter(Boolean):[]}catch(e){return[]}})(),weather:(typeof WX!=='undefined'?WX.k:''),apps:(window.__rnKAPP||[]).map(a=>a.nome),cheats:['250 lose police','2500 +1000 money','##02## go home','555 five stars','7770 pizza chef job','190 police','195 pizza delivery job','200 order pizza'].concat(Object.keys(ZC2.dial||{}).map(k=>k+' (mod)')),
   kaiqueCars:KQN.slice(),gameplayCars:((window.__rnMods&&window.__rnMods.cars)||[]).map(c=>c.n),npcs:['kaique (@kaique_motos, racer)','mom (987654321)','pizza chef','police','street people','pets'],animals:Object.keys(BICHOS),
   mods:[...MODT.keys()],consoleCodes:['gigante','formiga','turbo','chuva','caos','tempo','disco','espelho','bebado','grana','estrelas','preso','normal']})}
/* mods em script: arquivos .js da pasta "mods 2" (ligados pelo "Jogar com mods.bat"); API rn */
const MODT=new Map();
function modStop(name){const M=MODT.get(name);if(!M)return;for(const f of M.stops)try{f()}catch(e){console.error(e)}for(const o of M.objs){if(o.parent)o.parent.remove(o);try{o.traverse(q=>{if(q.geometry)q.geometry.dispose()})}catch(e){}}MODT.delete(name)}
function modTick(dt){if(!MODT.size)return;for(const[n,M]of MODT)for(let j=M.ticks.length-1;j>=0;j--)try{M.ticks[j](dt)}catch(e){console.error('mod '+n,e);msg('❌ mod '+n+': '+e.message,'#ff5c7a',4);M.ticks.splice(j,1)}}
function modKey(k){for(const[n,M]of MODT)for(const[k2,f]of M.keys)if(k2===k)try{f()}catch(e){console.error('mod '+n,e)}}
function modRun(fm,name,code){modStop(name);if(code==null)return true;const M={ticks:[],keys:[],stops:[],objs:[]};MODT.set(name,M);const own=o=>{if(o&&o.userData&&!o.userData.mod)o.userData.mod=name.replace(/\.js$/i,'').replace(/ \(definitivo\)$/,'');M.objs.push(o);return o};
 // desligar o mod desfaz o que ele mudou (velocidade, cor, tamanho, bicho, clima...)
 const U=new Map(),undo=(k,f)=>{if(!U.has(k)){U.set(k,1);M.stops.push(f)}};
 const pw0=()=>{const p=window.__rnMods&&window.__rnMods.pw;undo('pw',()=>{if(window.__rnMods)window.__rnMods.pw=p?{...p}:null})};
 const pos=()=>inCar?{x:player.p.x,z:player.p.y,y:0,carro:true,yaw:player.yaw}:{x:foot.p.x,z:foot.p.y,y:foot.y||0,carro:false,yaw:foot.yaw};
 const rn={nome:name,THREE,scene,
  msg:(t,c)=>msg(String(t),c||'#8ff9ff',3),log:(...a)=>console.log('['+name+']',...a),
  pos,noCarro:()=>inCar,tempo:()=>time,
  tp:(x,z)=>{if(inCar)enterExit();foot.p.set(+x,+z);camInit=false},
  casa:()=>goHome(),
  grana:n=>{if(n){cash+=+n||0;if(n>0){G.popV=n;G.popT=1.6}}return cash},
  estrelas:n=>{if(n!=null){wanted=clamp(n|0,0,5);crashN=Math.max(crashN,[0,2,7,10,15,20][wanted]);evade=0;cleanT=0}return wanted},
  velocidade:kmh=>{pw0();pwSet({kmh})},poder:fx=>{pw0();pwSet({fx})},poderes:()=>pwGet(),
  carroVel:kmh=>{if(!inCar)return false;{const c=player,m=c.max,a=c.acc;undo(c,()=>{c.max=m;c.acc=a})}player.max=kmh/3.6;player.acc=Math.max(player.acc,player.max/2.5);return true},
  cmd:(k,a)=>fm.cz(k,a),
  tick:fn=>{M.ticks.push(fn)},tecla:(k,fn)=>{M.keys.push([String(k).toLowerCase(),fn])},aoParar:fn=>{M.stops.push(fn)},
  add:o=>{scene.add(o);return own(o)},nomear:(o,n)=>{if(o){o.userData.nome=String(n);o.name=String(n)}return o},
  cubo:(x,y,z,cor,t)=>{const c=cor==null?0xff3ec8:cor,m=new THREE.Mesh(new THREE.BoxGeometry(t||1,t||1,t||1),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.35}));m.position.set(x,y,z);m.castShadow=true;scene.add(m);return own(m)},
  bola:(x,y,z,cor,r)=>{const c=cor==null?0x3cf0ff:cor,m=new THREE.Mesh(new THREE.SphereGeometry(r||.5,16,12),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.35}));m.position.set(x,y,z);m.castShadow=true;scene.add(m);return own(m)},
  tirar:o=>{if(o&&o.parent)o.parent.remove(o)},
  carro:()=>inCar?player:null,carros:()=>({parados:parked,transito:traffic,policia:police}),mapa:()=>({x0:XMIN,x1:XMAX,z0:ZMIN,z1:ZMAX}),cam:()=>{camInit=false},
  clima:k=>{if(k&&FULL){{const k0=WX.k,f0=ZC2.wxF;undo('wx',()=>{ZC2.wxF=f0;try{wxSet(k0)}catch(e){}})}ZC2.wxF=k!=='sol';wxSet(k)}return{tipo:WX.k,forca:WX.v,flash:WX.flash,dentro:!!G.indoor}},raio:()=>{WX.flash=.35;H.sfx('crash')},postes:()=>lampsPos||[],camera:()=>camera,
  bicho:(quem,k)=>{ZC2.an=ZC2.an||{};{const a0={...ZC2.an},v0=window.__rnMods&&window.__rnMods.kqAv;undo('an',()=>{ZC2.an=a0;if(window.__rnMods){if(v0)window.__rnMods.kqAv=v0;else delete window.__rnMods.kqAv}})}const kk=k&&BICHOS[k]?k:null;if(/kaique/i.test(quem)){ZC2.an.kq=kk;if(window.__rnMods){if(kk)window.__rnMods.kqAv=bichoAv(kk);else delete window.__rnMods.kqAv}}else ZC2.an.eu=kk},bichos:()=>Object.keys(BICHOS),
  codigo:(n,fn,desc)=>{ZC2.dial=ZC2.dial||{};ZC2.dial[String(n)]={fn,desc};M.stops.push(()=>{if(ZC2.dial)delete ZC2.dial[String(n)]})},
  mundo:()=>modWorld(),gasCongelado:on=>{if(on){M.ticks.push(gasFreezeTick)}},gasDesbloquear:()=>{GASF={};gasFSave()},
  // busca em tempo real no jogo (inclusive coisas criadas por outros mods): nome do objeto, mod que criou, carros GAMEPLAY, carros do Kaique
  achar:q=>achar(q),
  virar:(alvo,k)=>{for(const a of[].concat(alvo||[])){const o=a.o||a;if(!o||!o.isObject3D)continue;if(o.userData.anB===k)continue;{const k0=o.userData.anB||null;undo(o.uuid+'v',()=>rn.virar(o,k0))}if(o.userData.anG){o.remove(o.userData.anG);o.userData.anG=null}if(!k||!BICHOS[k]){o.userData.anB=null;continue}
    const b=bicho(k),bb=new THREE.Box3().setFromObject(o),sz=new THREE.Vector3();bb.getSize(sz);const sc=1/Math.max(1e-3,o.scale.x);b.scale.setScalar(sc*(a.v?1:Math.max(.4,Math.min(3,sz.y/1.7))));b.position.set(0,a.v?(bb.max.y-o.position.y)*sc:0,0);if(!a.v)o.traverse(m=>{if(m.isMesh&&m!==b)m.visible=false});o.add(b);o.userData.anG=b;o.userData.anB=k}},
  pintar:(alvo,cor)=>{for(const a of[].concat(alvo||[])){const o=a.o||a;if(!o||!o.isObject3D||o.userData.cor===cor)continue;{const c0=o.userData.cor,ms=[];o.traverse(m=>{if(m.isMesh&&m.material&&m.material.color)ms.push([m,m.material.color.getHex()])});undo(o.uuid+'p',()=>{o.userData.cor=c0;for(const[m,h]of ms)try{m.material.color.setHex(h)}catch(e){}})}o.userData.cor=cor;o.traverse(m=>{if(m.isMesh&&m.material&&m.material.color&&!(o.userData.anG&&o.userData.anG.getObjectById(m.id))){if(!m.userData.mc){m.material=m.material.clone();m.userData.mc=1}m.material.color.setHex(cor)}})}},
  tamanho:(alvo,n)=>{for(const a of[].concat(alvo||[])){const o=a.o||a;if(!o||!o.isObject3D||o.userData.tam===n)continue;{const t0=o.userData.tam||1;undo(o.uuid+'t',()=>rn.tamanho(o,t0))}const b=o.userData.tam||1;o.scale.multiplyScalar(n/b);o.userData.tam=n}},
  foto:(quem,ic)=>{try{phone&&phone.modFoto&&phone.modFoto(quem,ic)}catch(e){}if(ic)M.stops.push(()=>{try{phone&&phone.modFoto&&phone.modFoto(quem,null)}catch(e){}})},
  velocidadeDe:(alvo,kmh)=>{for(const a of[].concat(alvo||[]))if(a.v){{const v=a.v,m=v.max,c=v.acc;undo(v,()=>{v.max=m;v.acc=c})}a.v.max=kmh/3.6;a.v.acc=Math.max(a.v.acc,a.v.max/3)}}};
 try{new Function('rn',code)(rn);msg('🧩 mod ligado: '+name,'#7dff5c',2);return true}catch(e){console.error('mod '+name,e);msg('❌ mod '+name+': '+e.message,'#ff5c7a',4);modStop(name);return false}}

// preso(): muro de predio de 5 m de grossura em volta da casa toda (frente, fundos, copa) + carros de barreira por fora e por dentro
function zJail(on){const J=ZC2.jg;if(J){scene.remove(J.g);J.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const b of J.bx){b.x0=b.x1=1e9}ZC2.jg=null}if(!on||!G.house)return;
 const h=G.house,k=h.kit;let x0=h.x0,x1=h.x1,z0=h.z0,z1=h.z1;if(k){x0=Math.min(x0,k.x0);x1=Math.max(x1,k.x1);z0=Math.min(z0,k.z0);z1=Math.max(z1,k.z1)}
 const T=5,Hh=8,o=.5,g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0x2c2548,roughness:.85,emissive:0x120a26}),bx=[];
 const wall=(a,b,c,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(c-a,Hh,d-b),mat);m.position.set((a+c)/2,Hh/2,(b+d)/2);m.castShadow=m.receiveShadow=true;g.add(m);bx.push(addBox(a,b,c,d,Hh))};
 wall(x0-o-T,z0-o-T,x1+o+T,z0-o);wall(x0-o-T,z1+o,x1+o+T,z1+o+T);wall(x0-o-T,z0-o,x0-o,z1+o);wall(x1+o,z0-o,x1+o+T,z1+o);
 const P=[];// [x,z,yaw]
 const row=(ax,az,bx2,bz,yaw)=>{const L=Math.hypot(bx2-ax,bz-az),n=Math.max(1,Math.floor(L/4.8));for(let i=0;i<n;i++){const t=(i+.5)/n;P.push([ax+(bx2-ax)*t,az+(bz-az)*t,yaw])}};
 const e=o+T+1.3;row(x0-e,z0-e,x1+e,z0-e,PI/2);row(x0-e,z1+e,x1+e,z1+e,PI/2);row(x0-e,z0-e+3,x0-e,z1+e-3,0);row(x1+e,z0-e+3,x1+e,z1+e-3,0);// por fora
 for(const r of[h,k])if(r){const i=1.2;row(r.x0+i,r.z0+2.6,r.x0+i,r.z1-2.6,0);row(r.x1-i,r.z0+2.6,r.x1-i,r.z1-2.6,0)}// por dentro, nas paredes das portas
 const im=new THREE.InstancedMesh(carLOD.geometry,carLOD.material,P.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),one=new THREE.Vector3(1,1,1),c=new THREE.Color();
 P.forEach((p,i)=>{q.setFromAxisAngle(new THREE.Vector3(0,1,0),p[2]);v.set(p[0],0,p[1]);m4.compose(v,q,one);im.setMatrixAt(i,m4);im.setColorAt(i,c.setHex(TCOL[i%TCOL.length]));const w=p[2]?2.3:1.1,d=p[2]?1.1:2.3;bx.push(addBox(p[0]-w,p[1]-d,p[0]+w,p[1]+d,1.5))});
 im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.computeBoundingSphere();g.add(im);scene.add(g);ZC2.jg={g,bx}}
function zCss(){if(document.getElementById('zcss'))return;const st=document.createElement('style');st.id='zcss';st.textContent='@keyframes zdisco{to{filter:hue-rotate(360deg) saturate(2.2)}}@keyframes zbeb{0%{transform:rotate(-3deg) scale(1.06);filter:blur(1px)}50%{transform:rotate(3deg) scale(1.1);filter:blur(2.5px)}100%{transform:rotate(-3deg) scale(1.06);filter:blur(1px)}}.z_disco{animation:zdisco 1.2s linear infinite}.z_espelho{transform:scaleX(-1)}.z_bebado{animation:zbeb 3s ease-in-out infinite}';document.head.appendChild(st)}
// chuva de carros: caem do ceu em volta de ti, quicam e ficam no chao (1 desenho so)
function zRainStart(n){if(ZC2.rain){scene.remove(ZC2.rain.m);ZC2.rain.m.dispose()}const m=new THREE.InstancedMesh(carLOD.geometry,carLOD.material,n),q=pp2(),c=new THREE.Color(),P=new Float32Array(n*6);
 for(let i=0;i<n;i++){const a=Math.random()*PI*2,r=4+Math.random()*60;P[i*6]=q.x+Math.cos(a)*r;P[i*6+1]=30+Math.random()*120;P[i*6+2]=q.y+Math.sin(a)*r;P[i*6+3]=0;P[i*6+4]=Math.random()*PI*2;P[i*6+5]=(Math.random()-.5)*4;m.setColorAt(i,c.setHex(TCOL[i%TCOL.length]))}
 m.frustumCulled=false;if(m.instanceColor)m.instanceColor.needsUpdate=true;scene.add(m);ZC2.rain={m,P,n}}
const _zm=new THREE.Matrix4(),_zq=new THREE.Quaternion(),_ze=new THREE.Euler(),_zp=new THREE.Vector3(),_zs=new THREE.Vector3(1,1,1);
function zRain(dt){const R=ZC2.rain;if(!R)return;const P=R.P;for(let i=0;i<R.n;i++){const o=i*6;if(P[o+1]>0||P[o+3]!==0){P[o+3]-=30*dt;P[o+1]+=P[o+3]*dt;P[o+4]+=P[o+5]*dt;if(P[o+1]<=0){P[o+1]=0;P[o+3]=Math.abs(P[o+3])>4?-P[o+3]*.35:0;P[o+5]*=.5}}
  _ze.set(P[o+1]>0?P[o+4]*.3:0,P[o+4],0);_zq.setFromEuler(_ze);_zp.set(P[o],P[o+1],P[o+2]);_zm.compose(_zp,_zq,_zs);R.m.setMatrixAt(i,_zm)}R.m.instanceMatrix.needsUpdate=true}
function update(dt){dt*=ZC2.ts;lampLitTick();if(G.blind){if(inCar)enterExit();if(G.bp)foot.p.set(G.bp.x,G.bp.z);wanted=0}zRain(dt);pwTick(dt);modTick(dt);bichoTick();if(ZC2.jail&&G.house){if(inCar){player.v.set(0,0);enterExit()}if(!inCar){if(inHouse(foot.p.x,foot.p.y,0))ZC2.lp=[foot.p.x,foot.p.y];else{const h=G.house,l=ZC2.lp||h.spawn;foot.p.set(l[0],l[1])}}}
 time+=dt;
 if(story&&!menuOpen)try{story.tick(dt)}catch(e){console.error(e)}
 if(arrest)updArrest(dt);
 // carros da zoeira: viram parede (hitbox) do tamanho da pilha; ninguem morre
 if(G.zoeF&&G.zoe){const F=G.zoeF;F.v+=30*dt;G.zoe.position.y=Math.max(0,G.zoe.position.y-F.v*dt);if(G.zoe.position.y<=0){G.zoeF=null;const h=G.house;
   if(!G.zoeB)G.zoeB=addBox(h.x0+.2,h.z0+.2,h.x1-.2,h.z1-.2,F.H);else{G.zoeB.x0=h.x0+.2;G.zoeB.x1=h.x1-.2;G.zoeB.z0=h.z0+.2;G.zoeB.z1=h.z1-.2;G.zoeB.h=F.H}}}
 if(inCar){
  const k=s=>keys.has(s);let thr=(k('w')||k('arrowup'))?1:0,brk=(k('s')||k('arrowdown'))?1:0,str=((k('d')||k('arrowright'))?1:0)-((k('a')||k('arrowleft'))?1:0);
  if(arrest){thr=0;brk=1;str=0}
  if(FULL&&player.fu!=null&&player.fu<=0)thr=0;
  if(player.bike&&!arrest){const back=k('shift')?1:0,fwdL=k('q')?1:0,vf=player.fwd();
   if(player.wp>0||back){let tq=-3.4*(.95-player.wp)+back*2.7+(thr&&vf>2&&vf<30?2.4:thr?.8:0)-fwdL*4-brk*4;if(player.wp<=0&&tq<0)tq=0;
    player.pv+=tq*dt;player.pv*=Math.exp(-1.1*dt);player.wp+=player.pv*dt;if(player.wp<0){player.wp=0;player.pv=Math.max(0,-player.pv*.2)}}
   if(player.wp>.12){const w0=wheelT;wheelT+=dt;wheelT2=wheelT;if(!FULL&&(wheelT*2|0)!==(w0*2|0))cash+=2;if(wheelT>3)queueSnap('wheelie',0,45)}else wheelT=wheelT2=0;
   if(player.wp>1.42){player.wp=0;player.pv=0;bikeFall();return}
   if(player.wp>.2)str*=.45}
  const si=player.step(dt,thr,brk,str,k(' ')),imp=Math.max(si,carHits(player,dt));player.sync();if(si>14&&!(player.barrImp>10))crime(1,'wall');
  if(imp>14){H.sfx('crash');shake=.6}else if(imp>5){H.sfx('smash');shake=.25}if(imp>5&&H.hit)H.hit(imp);
  if(H.tire){const[rx,rz]=rightOf(player.yaw),lat=Math.abs(player.v.x*rx+player.v.y*rz),sp=player.v.length();H.tire(player.bike?0:Math.max(clamp((lat-2.2)/7,0,1),brk&&sp>9?clamp((sp-9)/25,0,.6):0))}
  if(player.barrImp>10){shake=.8;if(wanted<5){wanted=5;evade=0;crimeCD=2.5;}}player.barrImp=0;
  const fx=player.fx,fz=player.fz;headSpot.position.set(player.p.x+fx*2.4,1.1,player.p.y+fz*2.4);headSpot.target.position.set(player.p.x+fx*20,0,player.p.y+fz*20);headSpot.visible=true;
  H.engine(rpmOf(player.fwd(),player.bike),player.bike?4:player.cop?3:player.max>55?1:[0,2,3][((player.col??0)>>>0)%3]);seatFoot();{const vh=!player.voxCar;if(foot.r.m.visible!==vh)foot.r.m.visible=vh}
  const sp=Math.abs(player.fwd());foot.expr=wanted>0?'scared':sp>28?'cool':hornT>0?'talk':'happy';
 }else{if(!foot.r.m.visible)foot.r.m.visible=true;if(!arrest)stepFoot(dt);headSpot.visible=false;H.engine(null);if(H.tire)H.tire(0);if(!arrest)foot.expr=wanted>0?'scared':hornT>0?'talk':'happy';foot.r.m.rotation.z=0}
 hornT-=dt;tickFace(foot,dt);foot.look=Math.sin(time*.7)*.5;
 for(const c of police)if(!c.ghost)carHits(c,dt);
 if(FULL)indoorTick();const skipW=FULL&&G.indoor;
 if(!skipW){maintain(dt);updTraffic(dt);updPeds(dt)}if(!skipW||wanted>0||police.length)updPolice(dt);
 const pp=pp2();lifeTick(dt,pp);if(G.plTick)G.plTick(dt);if(FULL){cookTick(dt);wxTick(dt)}if(race)raceTick(dt,pp);if(FULL)try{kqInvTick(dt,pp)}catch(e){}if(shMode)shTick();if(G.tv&&G.tv.on)tvTick(dt);if(station&&G.tv&&G.tv.st)stTick(dt);if(pets)pets.update(dt,time);fuelTick(dt);
 // camera
 const tgt=inCar?player:foot;let yawC=inCar?(player.yaw+PI+camOff):camYaw;if(faceCam)yawC=(inCar?player.yaw:foot.yaw)+.35;
 if(inCar){camOff*=Math.exp(-1.5*dt*(dragging?0:1))}
 const hs=G.house,inH=!inCar&&hs&&(FULL?inHouse(foot.p.x,foot.p.y,0):foot.p.x>hs.x0&&foot.p.x<hs.x1&&foot.p.y>hs.z0&&foot.p.y<hs.z1);if(G.roof)G.roof.visible=!inH;if(G.kRoof)G.kRoof.visible=!inH;if(G.garRoof)G.garRoof.visible=!inGar(tgt.p.x,tgt.p.y);
 let inS=null;if(!inCar)for(const s of G.stores){if(foot.p.x>s.x0&&foot.p.x<s.x1&&foot.p.y>s.z0&&foot.p.y<s.z1){inS=s;break}}
 let dist=inCar?9+Math.min(6,Math.abs(player.fwd())*.1):5,hgt=inCar?3.6:2.4;if(inH){dist=3.4;hgt=2.3}if(inS){dist=3.2;hgt=2.6}const inG=FULL&&inGar(tgt.p.x,tgt.p.y);if(inG&&!inCar){dist=3.4;hgt=2.3}if(faceCam){dist=inCar?4.2:1.7;hgt=inCar?1.9:1.75}
 const want=new THREE.Vector3(tgt.p.x+Math.sin(yawC)*dist*Math.cos(camPitch-.2),hgt+Math.sin(camPitch-.32)*dist,tgt.p.y+Math.cos(yawC)*dist*Math.cos(camPitch-.2));
 want.y=Math.max(faceCam?1.2:1,want.y);if(inS)want.y=Math.min(want.y,inS.H-.5);if(inH)want.y=Math.min(want.y,G.house_H-.3);if(inG)want.y=Math.min(want.y,3.4);
 {const ox=tgt.p.x,oz=tgt.p.y,oy=inCar?1.3:1.5;for(let k=1;k<=12;k++){const f=k/12,x=ox+(want.x-ox)*f,y=oy+(want.y-oy)*f,z=oz+(want.z-oz)*f;if(solidAt(x,y,z)){const g=Math.max(.15,(k-1.5)/12);want.set(ox+(want.x-ox)*g,oy+(want.y-oy)*g+.3,oz+(want.z-oz)*g);break}}}
 if(!camInit){camPos.copy(want);camInit=true}camPos.lerp(want,1-Math.exp(-dt*(inCar?6:10)));
 if(ZC2.jail&&hs){const k=hs.kit,ik=k&&foot.p.x>=k.x0&&foot.p.x<=k.x1&&foot.p.y>=k.z0&&foot.p.y<=k.z1,r=ik?k:hs;camPos.set((r.x0+r.x1)/2,(G.house_H||3)-.35,(r.z0+r.z1)/2)}
 camLook.set(tgt.p.x,faceCam?(inCar?1.25:1.68):inCar?1.3:1.5,tgt.p.y);
 camera.position.copy(camPos);if(shake>0){camera.position.x+=rnd(-1,1)*shake;camera.position.y+=rnd(-1,1)*shake;shake*=Math.exp(-6*dt)}
 camera.lookAt(camLook);
 if(G.cine){keys.clear();let r=null;try{r=G.cine(dt)}catch(e){console.error(e)}if(r){camera.position.set(r.p[0],r.p[1],r.p[2]);camera.lookAt(r.l[0],r.l[1],r.l[2])}else{G.cine=null;camInit=false}}
 const fov=62+(inCar?Math.min(14,Math.abs(player.fwd())*.3):0);if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*Math.min(1,dt*3);camera.updateProjectionMatrix();csm.updateFrustums()}
 skyGroup.position.copy(camera.position);{const u=G.skyM.uniforms;u.t.value=time;if(u.q.value){const wv=FULL?WX.v:0;u.wv.value=wv;u.cov.value=.42+.55*Math.min(1,wv*1.2);u.fl.value=FULL&&WX.flash>0?Math.min(1,WX.flash*3):0;u.co.value.set(camera.position.x*.0006,camera.position.z*.0006)}}
 if(rain.visible){const a=rain.geometry.attributes.position.array,cx=camera.position.x,cz=camera.position.z;const wd=FULL?WX.wind:0,sl=wd*.045;if(WKS.length){wkRdt+=dt;if(wkRain){if(wkRain.length===a.length)a.set(wkRain);wkSpare=wkRain;wkRain=null}if(!wkBR){wkBR=1;const c=wkSpare&&wkSpare.length===a.length?wkSpare:new Float32Array(a.length);wkSpare=null;c.set(a);wkW('r').postMessage({k:'r',a:c,dt:Math.min(wkRdt,.1),cx,cz,wd,sl},[c.buffer]);wkRdt=0}}else for(let i=0;i<a.length;i+=6){let y=a[i+1]-dt*32;if(y<0){y+=40;a[i]=cx+rnd(-60,60);a[i+2]=cz+rnd(-60,60);a[i+5]=a[i+2]}a[i]+=wd*dt;a[i+3]=a[i]-.05-sl;a[i+1]=y;a[i+4]=y-.9}if(FULL)rain.geometry.setDrawRange(0,Math.max(2,Math.floor(a.length/3*Math.min(1,.25+WX.v*.85))));rain.geometry.attributes.position.needsUpdate=true}

 csm.update();
 if(gfx.shadows&&!(FULL&&gfx.fsh>0)){G.sf=(G.sf||0)+1;const L=csm.lights;for(let i=0;i<L.length;i++){const sh=L[i].shadow;sh.autoUpdate=false;sh.needsUpdate=i===0||(i%2)===(G.sf%2)}}
 camera.updateMatrixWorld();_pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(_pm);
 lodPass();
 hud(dt);
}
let showStats=false,fpsN=0,fpsT=0;
function drawStats(){const L=H.L(),S=L.st,i=renderer.info.render;
 $('fStats').textContent=`FPS ${ST.fps}  ·  ${S[5]} ${i.calls}  ·  ${S[6]} ${(i.triangles/1000|0)}k
${S[0]}: ${ST.pf} ${S[2]} · ${ST.pl} ${S[3]} · ${ST.pi} ${S[4]}
${S[1]}: ${ST.cf} ${S[2]} · ${ST.cl} ${S[3]} · ${ST.ci} ${S[4]}
${S[8]}: ${G.chunkList.filter(o=>o.m.visible).length}/${G.chunks} · SIM ${SIMR} m
CPU: ${ST.cu.toFixed(1)} ms + ${ST.cr.toFixed(1)} ms
${S[7]}:
`+ST.ids.slice(0,6).map(([k,id,d])=>`  ■ ID ${id} ${k==='POL'?S[9]:S[10]} · ${d|0} m`).join('\n')}
const stars=()=>'★'.repeat(wanted)+'☆'.repeat(5-wanted);
function drawSpeedo(v){let c=$('fSpd2');if(!c){c=document.createElement('canvas');c.id='fSpd2';c.width=c.height=360;c.style.cssText='position:fixed;top:auto;left:auto;right:14px;bottom:12px;width:180px;height:180px;pointer-events:none;z-index:3';$('free').appendChild(c);
  const w=document.createElement('div');w.id='fWheel';w.style.cssText='position:fixed;left:50%;bottom:70px;transform:translateX(-50%);font:italic 900 26px "Arial Black",sans-serif;color:#ffd23f;text-shadow:0 0 12px #ff8a3c;display:none;z-index:3';$('free').appendChild(w)}
 c.style.display=v===null?'none':'block';if(v===null)return;const g=c.getContext('2d'),S=360,cx=180,cy=196,R=150,kmh=Math.abs(v)*3.6,MAX=260,a0=PI*.78,a1=PI*2.22,ang=a0+(a1-a0)*Math.min(1,kmh/MAX);
 g.clearRect(0,0,S,S);g.lineCap='round';g.beginPath();g.arc(cx,cy,R,a0,a1);g.lineWidth=16;g.strokeStyle='rgba(20,6,40,.75)';g.stroke();
 const gr=g.createLinearGradient(30,0,330,0);gr.addColorStop(0,'#3cf0ff');gr.addColorStop(.6,'#ff3ec8');gr.addColorStop(1,'#ff2040');g.beginPath();g.arc(cx,cy,R,a0,ang);g.lineWidth=16;g.strokeStyle=gr;g.shadowColor='#ff3ec8';g.shadowBlur=14;g.stroke();g.shadowBlur=0;
 g.fillStyle='#e6dcff';g.font='bold 20px sans-serif';g.textAlign='center';g.textBaseline='middle';for(let k=0;k<=MAX;k+=40){const t=a0+(a1-a0)*k/MAX;g.fillText(k,cx+Math.cos(t)*(R-34),cy+Math.sin(t)*(R-34))}
 g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(ang)*(R-12),cy+Math.sin(ang)*(R-12));g.stroke();g.fillStyle='#ff3ec8';g.beginPath();g.arc(cx,cy,10,0,7);g.fill();
 g.font='italic 900 56px "Arial Black",sans-serif';g.fillStyle='#fff';g.shadowColor='#22e5ff';g.shadowBlur=12;g.fillText(Math.round(kmh),cx,cy+70);g.shadowBlur=0;g.font='bold 18px sans-serif';g.fillStyle='#8ff9ff';g.fillText('km/h',cx,cy+108);
 const gear=gearOf(v);g.font='italic 900 50px "Arial Black",sans-serif';g.fillStyle=gear==='R'?'#ff4d6d':'#ffd23f';g.shadowColor='#ff8a3c';g.shadowBlur=14;g.fillText(gear,cx,cy-62);g.shadowBlur=0}
let msgT=0;function msg(t,col,big){const b=$('fBanner');b.textContent=t;b.style.color=col||'#8ff9ff';b.style.fontSize=big===2?'clamp(18px,2.4vw,30px)':big?'clamp(48px,11vw,120px)':'';b.style.letterSpacing=big?'.12em':'';b.style.textShadow=big===1?'0 0 18px #ff3ec8,0 0 50px #ff3ec8,0 0 90px #b56cff':'';b.classList.remove('hide');msgT=big===1?3.6:3}
let mapBig=false;
function snapNow(){const q=snapQ.shift();try{const cv=renderer.domElement,c=document.createElement('canvas');c.width=c.height=680;const k=Math.min(cv.width,cv.height);c.getContext('2d').drawImage(cv,(cv.width-k)/2,(cv.height-k)/2,k,k,0,0,680,680);phone.post({kind:q.kind,img:c.toDataURL('image/jpeg',.78)})}catch(e){}}
function hud(dt){
 const L=H.L();$('fCash').textContent='$ '+cash+(G.popT>0?'  +'+G.popV:'');
 const st=$('fStars');st.textContent=stars();{let c=$('fCnt');if(!c){c=document.createElement('div');c.id='fCnt';c.style.cssText='font:700 13px sans-serif;color:#ffd0e8;text-shadow:0 0 6px #000;margin-top:2px';st.after(c)}const nc=CR.find(t=>t>crashN),np=PR.find(t=>t>pedN);c.textContent=(crashN||pedN)&&wanted<5?L.crashes+' '+crashN+(nc?'/'+nc:'')+' · '+L.runover+' '+pedN+(np?'/'+np:''):''}st.style.opacity=wanted>0&&evade>0?(Math.sin(time*12)>0?1:.35):1;
 {let b=$('fStam');if(!b){b=document.createElement('div');b.id='fStam';b.style.cssText='position:fixed;left:50%;bottom:22px;transform:translateX(-50%);width:min(260px,50vw);height:9px;border:2px solid #7dff5c;border-radius:6px;background:rgba(0,0,0,.45);overflow:hidden;z-index:3';b.innerHTML='<div style="height:100%;width:100%;background:linear-gradient(90deg,#3dff8b,#d8ff5c)"></div>';$('free').appendChild(b)}b.style.display=!inCar&&stam<.999?'block':'none';b.firstChild.style.width=(stam*100).toFixed(1)+'%';b.style.borderColor=tired?'#ff4d6d':'#7dff5c'}
 $('fSpeed').textContent='';drawSpeedo(inCar?player.fwd():null);{const wh=$('fWheel');if(wh){wh.style.display=wheelT>.3?'block':'none';wh.textContent=(document.documentElement.lang==='pt-BR'?'EMPINANDO ':'WHEELIE ')+wheelT.toFixed(1)+'s'}}
 let hint='';if(inCar){if(fuelHere())hint=player.ev?(PTL()?'🔌 Carro elétrico: carrega na garagem':'🔌 Electric: charge in the garage'):(PTL()?'E: abastecer (R$ '+fuelCost()+')':'E: refuel ($'+fuelCost()+')');else if(player.v.length()<6)hint=L.exitHint}else{const pt=PTL(),h=G.house;
  if(h&&nearSpot(h.bed,2.4))hint=pt?'E: dormir e salvar o jogo':'E: sleep and save';else if(h&&nearSpot(h.fridge,1.9))hint=(pt?'E: comer pizza (':'E: eat pizza (')+pizza+')';
  else if(FULL&&h&&h.kit&&nearSpot(h.kit.oven,1.9))hint=(pt?'E: assar pizza (':'E: bake pizza (')+Math.min(cooked,10)+'/10)';else if(FULL&&fuelNear(2.8))hint=galao?(pt?'🛢️ Tu já tem um galão':'🛢️ You have a gas can'):(pt?'E: comprar galão de gasolina (R$ 30)':'E: buy a gas can ($30)');else if(pets&&inPetShop())hint=pt?'E: montar teu pet (Pet Neon 🐾)':'E: build your pet (Pet Neon 🐾)';else if(pets&&pets.near(1.5)&&pets.D.pets[pets.D.act])hint=(pt?'E: fazer carinho no ':'E: pet ')+pets.D.pets[pets.D.act].n+' 💙';else if(station&&nearTV())hint=pt?(G.tv.st?'F: voltar pro Neon Station (tela cheia)':'F: ligar o Neon Station na TV'):'F: Neon Station on the TV';else if(chef&&nearSpot(chef.spot,2.6))hint=pt?'E: fazer pizza (R$ 40)':'E: make pizza ($40)';
  else if(storeNear(3.4))hint=pt?'E: assaltar a loja':'E: rob the store';else if(nearCar())hint=L.enterHint;else if(FULL&&pedNear(1.9))hint=pt?'E: assaltar':'E: rob'}$('fHint').textContent=hint;
 {let jb=$('fJob');if(!jb){jb=document.createElement('div');jb.id='fJob';jb.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);font:800 17px "Trebuchet MS",sans-serif;color:#ffd23f;background:rgba(20,6,40,.75);border:2px solid #ffd23f;border-radius:12px;padding:6px 14px;z-index:3;pointer-events:none;display:none';$('free').appendChild(jb)}
  if(race&&race.st!=='end'&&race.st!=='away'){const pp=pp2(),R=race.R,s=race.st,pt=PTL();jb.style.display='block';const[sx,sz]=pathAt(R,0),e=R.pts[R.pts.length-1];
   if(s==='go'){const d=Math.hypot(sx-pp.x,sz-pp.y)|0;jb.textContent=d<40?(inCar&&player===race.bk?(pt?'🏁 Pare do lado do Kaique':'🏁 Pull up next to Kaique'):race.car?(pt?'🚗 Entra no carro rosa (E)':'🚗 Get in the pink car (E)'):(pt?'🏍️ Suba na moto rosa (E)':'🏍️ Get on the pink bike (E)')):(pt?'🏍️ Racha: vá até a casa do Kaique (Jardins) · ':'🏍️ Race: go to Kaique\'s house (Jardins) · ')+d+' m'}
   else if(s==='cd')jb.textContent=pt?'🏍️ Prepara…':'🏍️ Get ready…';
   else{const d=Math.hypot(e[0]-pp.x,e[1]-pp.y)|0,first=(race.prog||0)>=race.s;jb.textContent=(pt?'🏁 Racha até a ilha · ':'🏁 Race to the island · ')+(first?'1º':'2º')+' · '+d+' m · '+race.time.toFixed(1)+' s'}}
  else if(job){const pp=pp2(),d=Math.hypot(job.tgt[0]-pp.x,job.tgt[1]-pp.y)|0,pt=PTL();jb.style.display='block';jb.textContent=job.stage==='pick'?(pt?'🍕 Busque as pizzas na Pizzaria Neon · ':'🍕 Pick up the pizzas at Pizzaria Neon · ')+d+' m':(pt?'🍕 Entrega ':'🍕 Delivery ')+(job.n+1)+'/'+job.tot+' · '+d+' m · '+Math.max(0,Math.ceil(job.lim-job.t))+' s'}else jb.style.display='none'}
 const bb=$('fBust');bb.style.display=bustT>0&&!arrest?'block':'none';bb.firstChild.style.width=Math.min(100,bustT/(inCar?3:1.8)*100)+'%';
 G.sea.material.normalMap.offset.x+=dt*.004;G.sea.material.normalMap.offset.y+=dt*.002;G.red.color.setScalar(0).r=(time%1.6<.5)?4:.2;
 if(!G.bRc){G.bRc=G.bR.color.clone();G.bBc=G.bB.color.clone()}const fl=(time*5|0)%2;G.bR.color.copy(G.bRc).multiplyScalar(fl?1:.05);G.bB.color.copy(G.bBc).multiplyScalar(fl?.05:1);
 G.cullT=(G.cullT||0)-dt;if(G.cullT<=0){G.cullT=.3;{const ol=FULL&&!!gfx.optl;for(const[,M]of MODT)for(const o of M.objs)if(o&&o.isLight){if(ol){if(o.visible){o.visible=false;o.userData.optH=1}}else if(o.userData.optH){o.visible=true;o.userData.optH=0}}}const bmOn=FULL&&gfx.bm!==0;if(bmOn&&!G.batches)buildBatches();warmTick();if(G.batches)for(const b of G.batches)b.visible=bmOn;const cx=camera.position.x,cz=camera.position.z,VD=FULL?(G.indoor?1:(gfx.rd||660)):scene.fog.density>.005?560:660;for(const o of G.chunkList){const dd=Math.hypot(Math.max(0,Math.abs(o.x-cx)-160),Math.max(0,Math.abs(o.z-cz)-160)),lod=o.m.userData.lod;const ud=o.m.userData;if(lod===1)ud.hi=ud.hi?dd<145:dd<120;const v=dd<VD&&(!lod||(lod===1?ud.hi:!ud.pairHi.userData.hi))&&(!o.m.userData.cone||!!gfx.cones)&&(!ud.optc||(FULL&&!!gfx.optl))&&(!ud.optOld||!(FULL&&gfx.optl));if(o.m.visible!==v)o.m.visible=v;if(FULL){if(ud.cs===undefined)ud.cs=o.m.castShadow;let nice=true;if(o.far){nice=Math.hypot(Math.abs(o.x-cx)+160,Math.abs(o.z-cz)+160)<=VD;const mt=nice?o.near:o.far;if(o.m.material!==mt)o.m.material=mt}const cs=ud.cs&&v&&nice&&dd<420;if(o.m.castShadow!==cs)o.m.castShadow=cs;if(o.bt){const inB=bmOn&&v&&o.m.material===o.near;if(o.bt.v!==inB){o.bt.v=inB;o.bt.b.setVisibleAt(o.bt.i,inB)}if(inB)o.m.visible=false}}}}
 if(msgT>0){msgT-=dt;if(msgT<=0)$('fBanner').classList.add('hide')}
 // minimapa
 const mc=$('fMap');{const want=mapBig?Math.min(2048,Math.round(Math.min(innerWidth,innerHeight)*.78*(devicePixelRatio||1))):380;if(mc.width!==want)mc.width=mc.height=want}const c=mc.getContext('2d'),S=mc.width,ms=G.ms,pp=pp2(),u=G.MS/1024;
 c.save();c.clearRect(0,0,S,S);
 if(mapBig){c.drawImage(map2d,0,0,S,S);const k=S/G.MS;const P=(x,z)=>[(x-XMIN)*ms*k,(z-ZMIN)*ms*k];
  const q=S/380;if(gps.route){c.lineJoin=c.lineCap='round';c.strokeStyle='#ff3ec8';c.lineWidth=4*q;c.beginPath();gps.route.forEach(([x,y],i)=>{const[a,b]=P(x,y);i?c.lineTo(a,b):c.moveTo(a,b)});c.stroke()}if(job){const[a,b]=P(job.tgt[0],job.tgt[1]);c.fillStyle='#ffd23f';c.strokeStyle='#000';c.lineWidth=2*q;c.beginPath();c.arc(a,b,8*q,0,7);c.fill();c.stroke()}for(const o of police){const[a,b]=P(o.p.x,o.p.y);c.fillStyle=(time*6|0)%2?'#ff2040':'#3060ff';c.fillRect(a-4*q,b-4*q,8*q,8*q)}
  for(const g of G.pins||[]){const[a,b]=P(g.x,g.z);c.fillStyle=g.c;c.strokeStyle='#fff';c.lineWidth=2*q;c.beginPath();c.arc(a,b,10*q,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.font='900 '+(12*q|0)+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(g.t,a,b+q)}
  const[a,b]=P(pp.x,pp.y);c.translate(a,b);c.rotate(-(inCar?player.yaw:foot.yaw)+PI);c.scale(q,q);c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(0,-9);c.lineTo(6,7);c.lineTo(-6,7);c.closePath();c.stroke();c.fill()}
 else{const z=3.2/u;c.translate(S/2,S/2);c.beginPath();c.arc(0,0,S/2-2,0,7);c.clip();c.rotate((inCar?player.yaw:foot.yaw)-PI);c.scale(z,z);c.translate(-(pp.x-XMIN)*ms,-(pp.y-ZMIN)*ms);c.drawImage(map2d,0,0);
  if(G.kqInv){const a=(G.kqInv.x-XMIN)*ms,b=(G.kqInv.z-ZMIN)*ms,r=(7+2*Math.sin(time*6))*u;c.fillStyle='#3cf0ff';c.strokeStyle='#fff';c.lineWidth=2*u;c.beginPath();c.arc(a,b,r,0,7);c.fill();c.stroke();c.font=(10*u|0)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🏁',a,b)}
  for(const o of police){c.fillStyle=(time*6|0)%2?'#ff2040':'#3060ff';c.fillRect((o.p.x-XMIN)*ms-1.5*u,(o.p.y-ZMIN)*ms-1.5*u,3*u,3*u)}
  if(!FULL){c.fillStyle='#ffd23f';for(const o of coins){const dx=o.x-pp.x,dz=o.z-pp.y;if(dx*dx+dz*dz<9e4)c.fillRect((o.x-XMIN)*ms-.6*u,(o.z-ZMIN)*ms-.6*u,1.2*u,1.2*u)}}
  c.fillStyle='#3dff8b';for(const o of drops){const dx=o.x-pp.x,dz=o.z-pp.y;if(dx*dx+dz*dz<9e4)c.fillRect((o.x-XMIN)*ms-.9*u,(o.z-ZMIN)*ms-.9*u,1.8*u,1.8*u)}
  if(gps.route){c.lineJoin=c.lineCap='round';c.strokeStyle='#ff3ec8';c.lineWidth=5/z;c.beginPath();gps.route.forEach(([x,y],i)=>{const a=(x-XMIN)*ms,b=(y-ZMIN)*ms;i?c.lineTo(a,b):c.moveTo(a,b)});c.stroke();
   let dx=gps.wp.x-pp.x,dz=gps.wp.z-pp.y;const L2=Math.hypot(dx,dz),mx=(S/2-12)/(ms*z);if(L2>mx){dx*=mx/L2;dz*=mx/L2}c.fillStyle='#ff3ec8';c.strokeStyle='#fff';c.lineWidth=1.5/z;c.beginPath();c.arc((pp.x+dx-XMIN)*ms,(pp.y+dz-ZMIN)*ms,6/z,0,7);c.fill();c.stroke()}
  if(job){let dx=job.tgt[0]-pp.x,dz=job.tgt[1]-pp.y;const L2=Math.hypot(dx,dz),mx=(S/2-12)/(ms*z);if(L2>mx){dx*=mx/L2;dz*=mx/L2}c.fillStyle='#ffd23f';c.strokeStyle='#000';c.lineWidth=1.5/z;c.beginPath();c.arc((pp.x+dx-XMIN)*ms,(pp.y+dz-ZMIN)*ms,7/z,0,7);c.fill();c.stroke()}
  c.setTransform(1,0,0,1,0,0);if(G.pins&&G.pins.length){const th=(inCar?player.yaw:foot.yaw)-PI,cs=Math.cos(th),sn=Math.sin(th),R=S/2-14;for(const g of G.pins){const dx=(g.x-pp.x)*ms*z,dz=(g.z-pp.y)*ms*z;let x=dx*cs-dz*sn,y=dx*sn+dz*cs;const L=Math.hypot(x,y);if(L>R){x*=R/L;y*=R/L}x+=S/2;y+=S/2;c.fillStyle=g.c;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(x,y,11,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.font='900 13px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(g.t,x,y+1)}}c.fillStyle='#fff';c.beginPath();c.moveTo(S/2,S/2-8);c.lineTo(S/2+6,S/2+7);c.lineTo(S/2-6,S/2+7);c.fill()}
 c.restore();
}
function loop(t){
 if(!running||paused)return;raf=requestAnimationFrame(loop);
 if(innerWidth!==rzW||innerHeight!==rzH){if(!rzT)rzT=t;else if(t-rzT>120)resize()}// janela mudou sem evento (tela cheia, modo PC no celular, menu aberto): reajusta sozinho
 const stM=tvFull&&station&&G.tv&&G.tv.st;
 if(FPSCAP&&!stM&&t-lastDraw<1000/FPSCAP-1.5)return;lastDraw=FPSCAP&&!stM?Math.max(lastDraw+1000/FPSCAP,t-1000/FPSCAP):t;// limite sem deriva (30 nao cai pra 20)
 const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
 let c0,c1,c2;try{c0=performance.now();if(stM)stTick(dt);else if(!menuOpen)update(dt);else if(story)story.bg(dt);c1=performance.now();
 try{pedInst()}catch(e){console.error(e)}if(showStats)renderer.info.reset();if(stM){tvDomTick();if(station.is3d())renderTvFull();H.music();c2=performance.now()}else{if(mayoOn){renderer.setRenderTarget(null);renderer.setClearColor(0xff6ad8,1);renderer.clear()}else if(G.blind||G.noR){if(!G.blindC){G.blindC=1;renderer.setRenderTarget(null);renderer.setClearColor(0x2b3646,1);renderer.clear()}}else{G.blindC=0;recPre();composer.render()}if(snapQ.length&&snapQ[0].t<=0)snapNow();if(phone&&phone.camRect){const cr=phone.camRect(),mp=$('fMap');if(mp){const hv=cr||(FULL&&phone.open)?'hidden':'';if(mp.style.visibility!==hv)mp.style.visibility=hv}if(cr&&cr.width>4&&!mayoOn)renderFP(cr)}if(phone&&phone.mini){const mg=phone.mini();if(mg&&mg.rect.width>4)renderMini(mg)}H.music();c2=performance.now()}}catch(e){console.error(e);running=false;cancelAnimationFrame(raf);if(window.__freeErr)window.__freeErr(e);return}if(showStats){ST.cu=(ST.cu||0)*.9+(c1-c0)*.1;ST.cr=(ST.cr||0)*.9+(c2-c1)*.1}
 try{const iv=t-(NET.lt||t);NET.lt=t;netMs(iv,performance.now()-c0)}catch(e){}
 fpsN++;fpsT+=dt;if(fpsT>=.5){ST.fps=Math.round(fpsN/fpsT);fpsN=0;fpsT=0;if(showStats)drawStats();dynRes()}
}

/* ---------- graficos ---------- */
// resolucao dinamica: se o FPS cai, a imagem fica um pouco menor (ate 50%) e volta sozinha quando sobra folga. Liso no celular.
function dynRes(){const k0=G.dynK||1;if(!gfx.dyn||!running||paused||menuOpen){if(!gfx.dyn&&k0!==1){G.dynK=1;resize()}return}
 const tg=gfx.fps||60,f=ST.fps;G.dynLo=f<Math.min(27,tg*.85)?(G.dynLo||0)+1:0;G.dynHi=f>=tg*.93-2?(G.dynHi||0)+1:0;G.dynCd=(G.dynCd||0)-1;if(G.dynCd>0)return;
 if(G.dynLo>=3&&k0>.5){G.dynK=Math.max(.5,k0-.15);G.dynCd=6;G.dynLo=0;resize()}else if(G.dynHi>=14&&k0<1){G.dynK=Math.min(1,k0+.1);G.dynCd=6;G.dynHi=0;resize()}}
const prK=()=>clamp((gfx.bat?720:[720,900,1080,1080][gfx.res])/innerHeight*(gfx.dyn?G.dynK||1:1),gfx.bat?.2:.3,2);
function buildComposer(){
 const w=innerWidth,h=innerHeight;
 if(GPU||GL1){renderer.setPixelRatio(prK());renderer.setSize(w,h,false);rzW=w;rzH=h;rzT=0;if(!G.gpuP&&GFX)G.gpuP=GFX.pipe(renderer,scene,camera);const gp=G.gpuP;if(gp)gp.set(gfx);composer={render(){if(gp)gp.render();else renderer.render(scene,camera)},setSize(){},setPixelRatio(){},renderTarget1:{dispose(){}},renderTarget2:{dispose(){}}};bloom={enabled:!!gfx.bloom,strength:.85,radius:.5,threshold:.86};gtao=null;if(!G.gpuBg){G.gpuBg=1;scene.background=new THREE.Color(0x1c0a34)}return}
 renderer.setPixelRatio(prK());renderer.setSize(w,h,false);rzW=w;rzH=h;rzT=0;
 const sz=renderer.getDrawingBufferSize(new THREE.Vector2());
 if(composer){composer.renderTarget1.dispose();composer.renderTarget2.dispose()}
 const rt=new THREE.WebGLRenderTarget(sz.x,sz.y,{type:THREE.HalfFloatType,samples:gfx.aa?4:0});
 // AO reaproveita a profundidade do render principal (antes renderizava a cidade inteira 2x)
 if(gfx.ao){rt.depthTexture=new THREE.DepthTexture(sz.x,sz.y);rt.depthTexture.type=THREE.UnsignedIntType}
 composer=new EffectComposer(renderer,rt);composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(w,h);
 composer.addPass(new RenderPass(scene,camera));
 if(gfx.ao){gtao=new GTAOPass(scene,camera,w,h,{depthTexture:rt.depthTexture});{const ss=GTAOPass.prototype.setSize;gtao.setSize=function(a,b){ss.call(this,Math.max(1,a>>1),Math.max(1,b>>1))};gtao.setSize(sz.x,sz.y)}gtao.updateGtaoMaterial({radius:2.5,distanceExponent:1,thickness:1,scale:1.2});{const gr=gtao.render.bind(gtao);gtao.render=function(...a){const tv=G.tv&&G.tv.m,v=tv&&tv.visible,hu=G.tv&&G.tv.hud,hv=hu&&hu.visible;if(tv)tv.visible=false;if(hu)hu.visible=false;gr(...a);if(tv)tv.visible=v;if(hu)hu.visible=hv}}composer.addPass(gtao)}
 bloom=new UnrealBloomPass(new THREE.Vector2(w,h),.85,.5,.86);bloom.enabled=!!gfx.bloom;composer.addPass(bloom);
 composer.addPass(new OutputPass());// sem pass de efeito de camera (aberracao/grao/vinheta): removido pra ganhar FPS
}
function applyGfx(g){
 gfx={...gfx,...g};if(GL1)gfx={...gfx,shadows:0,fsh:0,gi:0,cones:0,sky:0,bloom:0,ao:0,aa:0,bm:0,rain:0};if(!built)return;
 const realSh=!!gfx.shadows&&!(FULL&&gfx.fsh>0);renderer.shadowMap.enabled=realSh;csm.lights.forEach(l=>l.castShadow=realSh);if(FULL&&(gfx.fsh>0||shB))ensureShadows(gfx.shadows?(+gfx.fsh||0):0);mats.forEach(m=>m.needsUpdate=true);
 scene.environment=gfx.gi?envRT.texture:null;hemi.intensity=gfx.gi?1.1:.45;
 G.cones.forEach(m=>m.visible=!!gfx.cones&&!(FULL&&gfx.optl));{const s3=FULL&&gfx.sky!==0?1:0;G.skyM.uniforms.q.value=s3;G.stars.visible=!s3}rain.visible=!!gfx.rain&&!G.indoor&&(!FULL||WX.v>.03);ground.material.roughness=gfx.rain?.22:.55;scene.fog.density=gfx.rain?.0058:.0042;if(FULL)WX.apply=1;
 SIMR=clamp(gfx.sim||150,50,500);ND=clamp(gfx.nd??30,0,500);wkSet(FULL&&!!gfx.wk);CM=clamp(gfx.cm??5,0,10);FPSCAP=+gfx.fps||0;G.cullT=0;showStats=!!gfx.stats;$('fStats').classList.toggle('hide',!showStats);
 buildComposer();
}
// BatchedMesh: pedacos da cidade com o mesmo material viram 1 objeto (1 chamada de desenho por material, com culling por pedaco)
function buildBatches(){G.batches=[];const groups=new Map();for(const o of G.chunkList){const m=o.m;if(!m.isMesh||m.isInstancedMesh||m.isBatchedMesh||m.userData.lod||m.userData.cone)continue;const mat=o.near||m.material;let a=groups.get(mat);if(!a)groups.set(mat,a=[]);a.push(o)}
 for(const[mat,a]of groups){if(a.length<3)continue;const idx=!!a[0].m.geometry.index;if(a.some(o=>!!o.m.geometry.index!==idx))continue;let vc=0,ic=0;for(const o of a){const q=o.m.geometry;vc+=q.attributes.position.count;ic+=q.index?q.index.count:0}
  let b=null;try{b=new THREE.BatchedMesh(a.length,vc,Math.max(ic,1),mat);b.perObjectFrustumCulled=true;b.sortObjects=false;b.castShadow=a.some(o=>o.m.userData.cs??o.m.castShadow);b.receiveShadow=a.some(o=>o.m.receiveShadow);
   for(const o of a){const gi=b.addGeometry(o.m.geometry),ii=b.addInstance(gi);b.setVisibleAt(ii,false);o.bt={b,i:ii,v:false}}}catch(e){console.error(e);for(const o of a)o.bt=null;continue}
  scene.add(b);G.batches.push(b)}
 try{if(renderer.compileAsync)renderer.compileAsync(scene,camera).catch(()=>{})}catch(e){}try{freeCPU()}catch(e){console.error(e)}}
// RAM -> VRAM: a cidade parada (predios/ruas juntados) fica so na placa de video; a copia na RAM e solta logo depois de subir pra GPU.
// Nada visivel muda. So pra geometria grande e unica (as pequenas compartilhadas continuam, o jogo ainda junta elas em runtime).
function freeCPU(){if(GPU)return;const rel=function(){this.array=new this.array.constructor(0)},seen=new Set(),refs=new Map();scene.traverse(o=>{if(o.geometry)refs.set(o.geometry,(refs.get(o.geometry)||0)+1)});
 const relG=(g,min)=>{if(!g||seen.has(g)||!g.attributes.position||g.attributes.position.count<min)return;seen.add(g);if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();
  for(const k in g.attributes){const a=g.attributes[k];if(a.isInterleavedBufferAttribute||!a.onUpload)continue;a.onUpload(rel)}if(g.index&&g.index.onUpload)g.index.onUpload(rel)};
 for(const b of G.batches||[]){const n=b._geometryInfo?b._geometryInfo.length:0;for(let i=0;i<n;i++){try{b.getBoundingBoxAt(i,new THREE.Box3());b.getBoundingSphereAt(i,new THREE.Sphere())}catch(e){}}try{b.computeBoundingBox();b.computeBoundingSphere()}catch(e){}relG(b.geometry,0)}
 const kq=new Set();if(G.kqShow)G.kqShow.traverse(o=>{if(o.geometry)kq.add(o.geometry)});const warm=[];
 for(const o of G.chunkList){const m=o.m;if(m&&m.isMesh&&!m.isInstancedMesh&&!m.isBatchedMesh&&!m.userData.lod&&!m.userData.cone&&!kq.has(m.geometry)&&(refs.get(m.geometry)||0)<=1&&!seen.has(m.geometry)){relG(m.geometry,300);if(seen.has(m.geometry))warm.push(m.geometry)}}
 G.warmQ=warm}
// sobe pra VRAM aos poucos (40 por vez, num alvo de 1x1 pixel) a cidade que ainda nao apareceu: ai a copia na RAM ja pode sair
function warmTick(){const q=G.warmQ;if(!q||!q.length)return;try{const s=new THREE.Scene(),rt=G.warmRT||(G.warmRT=new THREE.WebGLRenderTarget(1,1)),mat=G.warmM||(G.warmM=new THREE.MeshBasicMaterial());
 for(let i=0;i<40&&q.length;i++){const m=new THREE.Mesh(q.pop(),mat);m.frustumCulled=false;s.add(m)}const prev=renderer.getRenderTarget(),au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.render(s,camera);renderer.setRenderTarget(prev);renderer.shadowMap.autoUpdate=au;s.clear()}catch(e){G.warmQ=null}}
let rzW=0,rzH=0,rzT=0;
function resize(){if(!built||!running)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();csm.updateFrustums();buildComposer()}
addEventListener('resize',resize);

/* ---------- entrada ---------- */
addEventListener('keydown',e=>{if(!running)return;if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;const k=e.key.toLowerCase();if(story&&story.typing&&story.typing()){story.key(k);e.preventDefault();return}
 if(pets&&pets.isOpen()){if(k==='escape'){e.preventDefault();pets.close()}return}
 if(tvFull){e.preventDefault();if(k==='escape'){if(!e.repeat)stFull(false);return}station.key(e.key,true,e.repeat);return}
 if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
 if(k==='escape'||k==='p'){H.openMenu();return}
 if(story&&story.isOpen()){if(story.key(k))e.preventDefault();return}
 if(menuOpen||paused)return;
 if(!e.repeat&&!(phone&&phone.open)&&story&&story.key(k)){e.preventDefault();return}
 if(!e.repeat&&k==='g'&&!arrest&&phone){phone.toggle();return}
 if(phone&&phone.key(e)){e.preventDefault();return}
 if(!e.repeat&&(k==='e'||k==='f')&&!arrest){if(fuelHere())refuel();else if(inCar||!tryInteract())enterExit();faceCam=false}
 if(!e.repeat&&k==='m'){mapBig=!mapBig;$('fMap').classList.toggle('big',mapBig)}
 if(!e.repeat&&k==='h'){H.sfx('horn');hornT=1}
 if(!e.repeat&&k==='c')faceCam=!faceCam;
 if(!e.repeat&&k==='f3'){e.preventDefault();showStats=!showStats;$('fStats').classList.toggle('hide',!showStats)}
 if(!e.repeat&&MODT.size)modKey(k);
 keys.add(k)});
addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());if(tvFull&&station){station.key(e.key,false);return}if(phone&&phone.keyUp)phone.keyUp(e)});
addEventListener('blur',()=>keys.clear());
function bindMouse(){
 const cv=renderer.domElement;
 cv.addEventListener('pointerdown',e=>{dragging=true;lastMX=e.clientX;lastMY=e.clientY;H.initAudio()});
 addEventListener('pointerup',()=>dragging=false);
 addEventListener('pointermove',e=>{if(!running||!dragging)return;const dx=e.clientX-lastMX,dy=e.clientY-lastMY;lastMX=e.clientX;lastMY=e.clientY;
  if(inCar)camOff-=dx*.006;else camYaw-=dx*.006;camPitch=clamp(camPitch+dy*.004,.05,1.1)});
 $('fMap').addEventListener('click',()=>{mapBig=!mapBig;$('fMap').classList.toggle('big',mapBig)});
}

return{
 start(g){gfx={...gfx,...g};$('free').classList.remove('hide');
  const first=!built;window.__rnBoot={t0:performance.now()};if(!built){build();bindMouse()}window.__rnBoot.tb=performance.now();
  const go=()=>{window.__rnBoot.tg=performance.now();$('fLoad').classList.add('hide');running=true;if(innerWidth!==rzW||innerHeight!==rzH)resize();paused=false;menuOpen=false;last=performance.now();camInit=false;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)};
  applyGfx({});
  // compila os shaders aos poucos antes do 1o quadro: evita o "travadao" que faz o driver resetar a placa
  if(GPU&&!gpuReady){$('fLoad').classList.remove('hide');(gpuInit||Promise.resolve()).then(go,go);return}
  if(first&&renderer.compileAsync){setTimeout(()=>$('fLoad').classList.remove('hide'),0);renderer.compileAsync(scene,camera).then(go,go)}else go()},
 stop(){if(phone&&phone.open)phone.toggle();running=false;cancelAnimationFrame(raf);keys.clear();$('free').classList.add('hide');H.siren(0);H.engine(null);H.heli&&H.heli(0)},
 pause(){paused=true;cancelAnimationFrame(raf);keys.clear()},
 resume(){if(!running)return;paused=false;last=performance.now();raf=requestAnimationFrame(loop)},
 setMenu(on){menuOpen=on;keys.clear()},
 story(t){if(story){story.open(t)}},storyOpen(){return!!(story&&story.isOpen())},
 applyGfx,
 resetArea(){if(FULL&&running)resetArea()},
 padLook(dx,dy){if(!running)return;if(inCar)camOff-=dx*.006;else camYaw-=dx*.006;camPitch=clamp(camPitch+dy*.004,.05,1.1)},
 phoneOpen(){return!!(phone&&phone.open)},tvFull(){return tvFull},petOpen(){return!!(pets&&pets.isOpen())},
 _tp(x,z,y){player.p.set(x,z);player.yaw=y;player.v.set(Math.sin(y)*25,Math.cos(y)*25);player.sync();camInit=false},_c(){return{crashN,pedN,wanted,SIMR,t:traffic.length,p:peds.length,pol:police.length,vis:G.chunkList.filter(o=>o.m.visible).length}},
 _tri(){const out={};scene.updateMatrixWorld();scene.traverseVisible(o=>{if(!o.isMesh&&!o.isInstancedMesh)return;const g=o.geometry;if(!g)return;if(o.frustumCulled!==false){if(!g.boundingSphere)g.computeBoundingSphere();_sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(o.isInstancedMesh){if(!o.boundingSphere)o.computeBoundingSphere();_sph.copy(o.boundingSphere).applyMatrix4(o.matrixWorld)}if(!frustum.intersectsSphere(_sph))return}
  const t=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);const k=(o.isInstancedMesh?'I:':'M:')+(g.type||'')+':'+(!o.isInstancedMesh&&g.type==='BufferGeometry'?'merged:'+(o.material.map?'tex':'')+(o.material.vertexColors?'vc':'')+o.material.type:Math.round((g.index?g.index.count:g.attributes.position.count)/3))+(o.castShadow?':sh':'');out[k]=(out[k]||0)+t});return Object.entries(out).sort((a,b)=>b[1]-a[1]).slice(0,18)},
 _bike(){const b=parked.find(p=>p.bike);if(!b)return'none';if(inCar)enterExit();foot.p.set(b.p.x+1,b.p.y);enterExit();return !!player.bike},_bk(){return{wp:+player.wp.toFixed(2),bike:!!player.bike,inCar,v:+player.fwd().toFixed(1),gear:gearOf(player.fwd()),tb:traffic.filter(t=>t.bike).length,wheel:+wheelT.toFixed(1)}},
  setCull(v){gfx.cm=v;CM=clamp(v,0,10)},setFps(v){gfx.fps=v;FPSCAP=+v||0},
 _life(){return{cash,pizza,inCar,foot:[foot.p.x|0,foot.p.y|0],stores:G.stores.length,play:G.play.length,pk:parked.filter(p=>p.pk).length,drops:drops.length,wanted,reportT:+reportT.toFixed(1),job:job&&{st:job.stage,n:job.n,tgt:job.tgt.map(v=>v|0)},ph:phone.open,kids:peds.filter(o=>o.kid).length,dead:peds.filter(o=>o.dead).length,snap:snapQ.length}},
 modCars(){return spawnModCars()},
 modRun(name,code){return modRun(this,name,code)},gasFreeze(o){if(o&&typeof o==='object'){const F=gasFLoad();for(const k in o)if(!(k in F))F[k]=o[k];gasFSave()}return gasFLoad()},modWorld(){return modWorld()},modList(){return[...MODT.keys()]},
 // zoeira do console: N carros empilhados dentro da casa (1 desenho so, sem fisica, nada salvo)
 // mais zoeira do console (nada salvo): FM.cz(nome,valor)
 cz(k,a){const pl=inCar?player:null,cv=renderer.domElement;switch(k){
  case'gigante':case'formiga':{const s=a||(k==='gigante'?4:.3);ZC2.sz=s;foot.r.m.scale.setScalar(s);foot.sc=s;return(k==='gigante'?'🦖 Gigante x':'🐜 Formiga x')+s}
  case'turbo':{if(!pl)return'⚠️ Entra num carro primeiro';const k2=a||5;pl.max*=k2;pl.acc*=k2;return'🚀 Carro '+k2+'x mais rápido ('+Math.round(pl.max*3.6)+' km/h)'}
  case'caos':{for(const t of traffic){t.max*=a||4}for(const o of peds)if(o.sp)o.sp*=3;return'🌪️ Trânsito '+(a||4)+'x mais rápido'}
  case'preso':{const h=G.house;if(!h)return'?';ZC2.jail=1;ZC2.lp=null;zJail(true);if(inCar){player.v.set(0,0);enterExit()}foot.p.set(h.spawn[0],h.spawn[1]);camInit=false;return'🔒 Preso em casa! Só sai com: limpar'}
  case'livre':ZC2.jail=0;zJail(false);return'🔓 Livre';
  case'grana':cash+=a||100000;return'💸 +R$ '+(a||100000).toLocaleString('pt-BR');
  case'estrelas':wanted=clamp(a==null?5:a,0,5);return'🚨 '+wanted+' estrelas';
  case'tempo':ZC2.ts=clamp(a||.3,.05,4);return'⏱️ Tempo x'+ZC2.ts;
  case'chuva':{const n=clamp(a||300,1,5000);zRainStart(n);return'🌧️🚗 Chovendo '+n+' carros!'}
  case'disco':case'espelho':case'bebado':{cv.classList.toggle('z_'+k);zCss();return cv.classList.contains('z_'+k)?'✅ '+k+' ligado (de novo = desliga)':'⛔ '+k+' desligado'}
  case'normal':{ZC2.ts=1;ZC2.sz=1;foot.r.m.scale.setScalar(1);foot.sc=1;cv.classList.remove('z_disco','z_espelho','z_bebado');if(ZC2.rain){scene.remove(ZC2.rain.m);ZC2.rain.m.dispose();ZC2.rain=null}return'😇 Tudo normal (menos o que já tava quebrado)'}}
  return'?'},
 zoeira(n){n=Math.max(0,Math.min(50000,n|0));if(G.zoe){scene.remove(G.zoe);G.zoe.dispose();G.zoe=null}if(G.zoeB){G.zoeB.x0=G.zoeB.x1=1e9}G.zoeF=null;if(!n||!G.house)return 0;const h=G.house;
  const cols=Math.max(1,Math.floor((h.x1-h.x0-.4)/2.3)),rows=Math.max(1,Math.floor((h.z1-h.z0-.4)/4.7)),per=cols*rows,im=new THREE.InstancedMesh(carLOD.geometry,carLOD.material,n),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),one=new THREE.Vector3(1,1,1),p=new THREE.Vector3(),c=new THREE.Color();
  for(let i=0;i<n;i++){const L=Math.floor(i/per),k=i%per;p.set(h.x0+.2+1.15+(k%cols)*2.3,L*1.55,h.z0+.2+2.35+Math.floor(k/cols)*4.7);m4.compose(p,q,one);im.setMatrixAt(i,m4);im.setColorAt(i,c.setHex(TCOL[(i*7+L)%TCOL.length]))}
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.computeBoundingSphere();im.frustumCulled=false;im.position.y=0;scene.add(im);G.zoe=im;G.zoeF={v:0,H:Math.ceil(n/per)*1.55};return n},
 // update a quente: foto do quadro atual + onde tu tava (volta no mesmo lugar depois de reiniciar)
 snap(){try{try{composer.render()}catch(e){renderer.render(scene,camera)}return renderer.domElement.toDataURL('image/jpeg',.82)}catch(e){return null}},
 hotState(){const c=inCar?player:null;return{x:c?c.p.x:foot.p.x,z:c?c.p.y:foot.p.y,yaw:c?c.yaw:foot.yaw,cash,wanted,car:c?{my:c===G.myCar?1:0,b:c.bike?1:0,col:c.col,mx:c.max,ac:c.acc,fu:c.fu,ev:c.ev?1:0,md:(c.modT||c.modCar)?c.modN:null,mine:c.mine?1:0}:null}},
 hotApply(s){if(!s)return;try{cash=Math.max(0,s.cash|0);if(s.wanted)wanted=s.wanted|0;
  if(s.car){let v=null;if(s.car.my&&G.myCar)v=G.myCar;else{v=spawnOwned({b:s.car.b,col:s.car.col,x:s.x,z:s.z,y:s.yaw,mx:s.car.mx,ac:s.car.ac,fu:s.car.fu,ev:s.car.ev,md:s.car.md});v.mine=s.car.mine?1:0;v.world=0;v.taken=1}
   if(inCar&&player!==v)enterExit();v.p.set(s.x,s.z);v.yaw=s.yaw;v.v.set(0,0);v.sync();const i=parked.indexOf(v);if(i>=0)parked.splice(i,1);player=v;v.pk=0;if(v.bike){v.wp=0;v.pv=0;v.fallen=0;v.lean=0}inCar=true;footIn()}
  else{if(inCar)enterExit();foot.p.set(s.x,s.z);foot.yaw=s.yaw}camInit=false}catch(e){console.error(e)}},toast(t){try{msg(t,"#8ff9ff",3)}catch(e){}},_go(x,z){if(inCar)enterExit();foot.p.set(x,z);camInit=false},_cash(n){cash=n},_st(){let spd=0,vmax=0,gp=0;try{spd=inCar&&player?Math.abs(player.fwd()):foot&&foot.vel?foot.vel.length():0;vmax=inCar&&player?player.max:0;gp=inCar&&player&&player.modCar?(player.modN||1):0}catch(e){}const PW=pwGet();return{spd,vmax,car:inCar,bike:!!(inCar&&player&&player.bike),gp,pwk:PW&&PW.kmh||0,pwf:PW&&PW.fx||'',mods:[...MODT.keys()],wanted,cash,pol:police.length,tr:traffic.length,md:traffic.filter(t=>t.mod).length,mdv:traffic.filter(t=>t.mm&&t.mm.children.length).length,pd:peds.length,T:popTarget().t,R:spawnR(),pt:popT}},_spT(){try{return !!spawnTraffic(1)}catch(e){return String(e)}},_race(){return race?{st:race.st,s:race.s|0,v:race.v|0,len:race.R.len|0,onB:inCar&&player===race.bk}:{none:1,own:ownBikes,parkedMine:parked.filter(p=>p.mine&&p.bike).length}},_raceMount(){const b=race.bk;if(inCar)enterExit();foot.p.set(b.p.x+.8,b.p.y);enterExit();return inCar&&player===b},_raceFin(){const e=race.R.pts[race.R.pts.length-1];player.p.set(e[0]-3,e[1]);player.sync()},_raceLose(){race.s=race.R.len+1},_raceStart(){return startRace()},_save(){sleepSave()},_gar(){return{g:G.gar,in:parked.filter(o=>inGar(o.p.x,o.p.y)).map(o=>({b:!!o.bike,mine:!!o.mine,my:o===G.myCar}))}},_putCar(){const g=G.gar,c=G.myCar;c.p.set(g.x0+12,(g.z0+g.z1)/2);c.yaw=PI/2;c.sync()},_tv(){return G.tv&&{on:G.tv.on,map:G.tv.tm.map===G.tv.tx?'canvas':'rt'}},_ceil(){return!!G.ceil},_mg(){return{tv:!!(G.tv&&G.tv.on),mode:G.tv&&G.tv.mode,c:tvMgCv&&{w:tvMgCv.width,h:tvMgCv.height,age:performance.now()-tvMgCv.live,px:Array.from(tvMgCv.getContext('2d').getImageData(tvMgCv.width>>1,tvMgCv.height>>1,1,1).data)}}},_in(){return{indoor:!!G.indoor,far:camera.far,rain:rain.visible,cooked,chef:!!chef,cash,pizza,fp:[foot.p.x,foot.p.y],kit:G.house&&G.house.kit,tvw:G.tv&&G.tv.m.geometry.parameters?G.tv.m.geometry.parameters.width:0}},_cook(n){cooked=n},_wx(k){wxSet(k);WX.v=WXT[k];WX.apply=1;return WX.k},_foot(x,z){if(inCar){inCar=false;footOut()}foot.p.set(x,z);foot.vel.set(0,0)},_E(){return tryInteract()},_tick(){cookT=Math.min(cookT,.01);if(chef)chef.t=Math.min(chef.t,.01)},_want(n){wanted=n},_G(){return G},_dbg(){return{scene,renderer,camera}},_drop(){dropCash(foot.p.x+3,foot.p.y,77)},
 setPhoneRes(v){gfx.pres=v;if(phone)phone.fit()},setRD(v){gfx.rd=v;G.cullT=0},
 setDens(t,p){gfx.td=t;gfx.pd=p;TD=clamp(t/100,.1,2);PD=clamp(p/100,.1,2)},
 setSim(v){gfx.sim=v;SIMR=clamp(v,50,500)},
 _w(n){wanted=n},_cop(){const m=carMesh(0,'police');scene.add(m);const v=new Veh(m,40,22);v.p.set(pp2().x+7,pp2().y+3);v.re=0;police.push(v)},_s(){return{wanted,police:police.length,traffic:traffic.length,peds:peds.length,inCar,bust:bustT,arrest:arrest?arrest.phase:0,p:[pp2().x|0,pp2().y|0],pol:police.map(c=>[c.p.x|0,c.p.y|0,Math.round(c.fwd())])}},
 get running(){return running}
};
}
