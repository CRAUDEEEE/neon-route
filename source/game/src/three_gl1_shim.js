// WebGL 1.0 "basicao": three r162 + materiais simples (Standard/Physical viram Lambert) + render targets 8 bits
export * from 'THREE162';
import {MeshLambertMaterial} from 'THREE162';
class Lb extends MeshLambertMaterial{constructor(p){super();this.roughness=1;this.metalness=0;this.roughnessMap=null;this.metalnessMap=null;this.envMapIntensity=1;this.clearcoat=0;this.clearcoatRoughness=0;this.transmission=0;this.ior=1.5;this.sheen=0;this.iridescence=0;this.thickness=0;this.specularIntensity=1;this.attenuationDistance=Infinity;if(p)this.setValues(p)}}
export {Lb as MeshStandardMaterial,Lb as MeshPhysicalMaterial};
export const HalfFloatType=1009;// UnsignedByteType: placa velha nao tem render target half float
