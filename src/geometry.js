import {buildHkuMemories} from './memories-hku.js';
import {buildInternetMemories} from './memories-internet.js';
import {buildAiMemories} from './memories-ai.js';
import {buildCreatorMemories} from './memories-creator.js';
import * as T from './three.module.min.js';
import {starPositions} from './stories.js';
import {buildTerrain,buildTree} from './terrain.js';
import {buildHKU} from './hku.js';
import {buildAli} from './ali.js';
import {buildEnterprise} from './enterprise.js';
import {buildCreator} from './creator.js';

const unitBox=new T.BoxGeometry(), unitBall=new T.SphereGeometry(1,14,10), palette=new Map();
function material(c){
 if(c?.isMaterial)return c;
 if(!palette.has(c)){
  const m=new T.MeshStandardMaterial({color:c,roughness:.84,metalness:.02});
  m.userData.tint=true;palette.set(c,m);
 }
 return palette.get(c);
}
function mesh(parent,geometry,c,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material(c));m.position.set(x,y,z);parent.add(m);return m;
}
function box(parent,x,y,z,w,h,d,c){const m=mesh(parent,unitBox,c,x,y,z);m.scale.set(w,h,d);return m}
function cylinder(parent,x,y,z,rt,rb,h,c,n=16){return mesh(parent,new T.CylinderGeometry(rt,rb,h,n),c,x,y,z)}
function ball(parent,x,y,z,rx,ry,rz,c){const m=mesh(parent,unitBall,c,x,y,z);m.scale.set(rx,ry,rz);return m}
export const anchors=starPositions.map(v=>new T.Vector3(...v));
export function makeIsland(index){
 const group=new T.Group(), landmarks=[], ambient=[];
 const k={THREE:T,group,mesh,material,box,cylinder,ball,
   tree:(parent,x,y,z,h,style)=>buildTree(k,parent,x,y,z,h,style),
   dynamic:node=>{node.userData.dynamic=true;return node},
   ambient:fn=>{ambient.push(fn)},
   hit:(id,node)=>{node.userData.hitId=id;return node},
   landmark:(id,p,run)=>{const pin={id,p:new T.Vector3(...p),run,activity:0};landmarks.push(pin);return pin}};
 buildTerrain(k,index);
 [buildHKU,buildAli,buildEnterprise,buildCreator][index](k);
 [buildHkuMemories,buildInternetMemories,buildAiMemories,buildCreatorMemories][index](k);
 return {group,landmarks,ambient};
}

// Combine static material runs while retaining true glass, emitters, texture coordinates and live mechanisms.
export function prepareIsland(root){
 root.updateWorldMatrix(true,true);
 const bins=new Map(), inverse=root.matrixWorld.clone().invert();
 function walk(obj,parentId=null,insideRig=false){
  const id=obj.userData.hitId||parentId;
  if(id)obj.userData.hitId=id;
  const rig=insideRig||obj.userData.dynamic||obj.userData.keep;
  if(obj.isMesh&&rig){
    obj.receiveShadow=true;obj.castShadow=!obj.material.transparent;
  }
  if(obj.isMesh&&!rig&&!Array.isArray(obj.material)&&!obj.isInstancedMesh){
   const m=obj.material;
   const family=obj.userData.surface||m.userData.surface||obj.geometry.userData.surface||'matte';
   const key=m.userData.tint&&!m.map&&!m.emissive?.getHex()?'tint-'+family:m.uuid;
   const binKey=key+'|'+(id||'');
   if(!bins.has(binKey))bins.set(binKey,[]);bins.get(binKey).push(obj);
  }
  for(const child of obj.children)walk(child,id,rig);
 }
 walk(root);
 const mat4=new T.Matrix4(),mat3=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();
 for(const [key,list] of bins){
  const base=list[0].material, isTint=key.startsWith('tint-');
  let total=0,icount=0;
  for(const obj of list){const g=obj.geometry;total+=g.attributes.position.count;icount+=g.index?.count??g.attributes.position.count}
  const positions=new Float32Array(total*3),normals=new Float32Array(total*3),colors=new Uint8Array(total*3),uv=new Float32Array(total*2);
  const indices=total>65535?new Uint32Array(icount):new Uint16Array(icount);
  let start=0,idx=0;
  for(const obj of list){
   const g=obj.geometry;if(!g.attributes.normal)g.computeVertexNormals();
   const {position,normal,color,uv:tex}=g.attributes;
   const albedo=isTint?obj.material.color:WHITE;
   mat4.multiplyMatrices(inverse,obj.matrixWorld);mat3.getNormalMatrix(mat4);
   for(let i=0;i<position.count;i++){
    const vi=start+i;
    p.fromBufferAttribute(position,i).applyMatrix4(mat4).toArray(positions,vi*3);
    n.fromBufferAttribute(normal,i).applyMatrix3(mat3).normalize().toArray(normals,vi*3);
    colors[vi*3]=Math.round(255*albedo.r*(color?color.getX(i):1));colors[vi*3+1]=Math.round(255*albedo.g*(color?color.getY(i):1));colors[vi*3+2]=Math.round(255*albedo.b*(color?color.getZ(i):1));
    if(tex){uv[vi*2]=tex.getX(i);uv[vi*2+1]=tex.getY(i)}
   }
   if(g.index){for(let j=0;j<g.index.count;j++)indices[idx++]=start+g.index.getX(j)}
   else for(let j=0;j<position.count;j++)indices[idx++]=start+j;
   start+=position.count;obj.removeFromParent();
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));g.setAttribute('normal',new T.BufferAttribute(normals,3));
  g.setAttribute('color',new T.BufferAttribute(colors,3,true));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(indices,1));g.computeBoundingSphere();g.computeBoundingBox();
  const m=base.clone();m.vertexColors=true;
  if(isTint){
   m.color.set(0xffffff);
   const family=key.slice(5).split('|')[0], model={metal:[.42,.46],glass:[.21,.38],stone:[.93,.01],brick:[.93,.015],roof:[.68,.11],wood:[.80,.02],light:[.3,.08]};
   if(model[family])[m.roughness,m.metalness]=model[family];
   m.userData.surface=family;
  }
  if(m.isMeshStandardMaterial&&!m.map)detailSurface(m);
  else if(base.onBeforeCompile!==T.Material.prototype.onBeforeCompile){m.onBeforeCompile=base.onBeforeCompile;m.customProgramCacheKey=base.customProgramCacheKey}

  const out=new T.Mesh(g,m);out.castShadow=!m.transparent;out.receiveShadow=true;
  if(list[0].userData.hitId)out.userData.hitId=list[0].userData.hitId;root.add(out);
 }
 prune(root);
}
function prune(root){for(const c of [...root.children]){if(c.isGroup&&!c.userData.dynamic){prune(c);if(!c.children.length)c.removeFromParent()}}}
const WHITE=new T.Color(0xffffff);

let grit=null;
function detailSurface(mat){
 const family=mat.userData.surface||'matte';
 if(family==='glass'||family==='light')return;
 if(!grit){
  const side=96,bytes=new Uint8Array(side*side*4);let seed=1357;
  for(let i=0;i<bytes.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=seed>>>24;bytes[i]=bytes[i+1]=bytes[i+2]=v;bytes[i+3]=255}
  grit=new T.DataTexture(bytes,side,side,T.RGBAFormat);grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.magFilter=T.LinearFilter;grit.minFilter=T.LinearMipmapLinearFilter;grit.generateMipmaps=true;grit.needsUpdate=true;
 }
 const rough=/rock|stone|earth|brick|soil|bark/.test(family);
 mat.onBeforeCompile=shader=>{
   shader.uniforms.atlasGrain={value:grit};
   shader.vertexShader='varying vec3 vAtlasSurface;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAtlasSurface=position;');
   shader.fragmentShader='uniform sampler2D atlasGrain; varying vec3 vAtlasSurface;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 stoneUV=vec2(vAtlasSurface.x*.79+vAtlasSurface.z*.39,vAtlasSurface.y*.78+vAtlasSurface.z*.55);
    float gritSample=texture2D(atlasGrain,stoneUV*.92).r-.5;
    float patina=texture2D(atlasGrain,stoneUV*.058).r-.5;
    diffuseColor.rgb*=1.0+gritSample*${rough?'.32':'.11'}+patina*${rough?'.24':'.075'};`);
 };
 mat.customProgramCacheKey=()=>rough?'atlas-granite-v2':'atlas-micro-v2';
}
