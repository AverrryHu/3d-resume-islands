import {extendHkuWalk} from './memories-hku.js';
import {extendInternetWalk} from './memories-internet.js';
import {extendAiWalk} from './memories-ai.js';
import {extendCreatorWalk} from './memories-creator.js';
import * as T from './three.module.min.js';
import {hkuWalk} from './hku-hills.js';
import {creatorWalk} from './creator.js';
const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp;

// Walkable strips follow the actual ground slabs and connect at authored junctions.
// Each node is [local x, elevation of the sole, local z]. Each edge has a half-width.
export const walks=[
 hkuWalk,
 {points:[[-4.83,.15,3.24],[-4.39,.15,3.13],[-2.20,.15,3.28],[.12,.15,3.14],[2.43,.15,3.28],[4.46,.15,3.12],[4.69,.15,3.22]],
  links:[[0,1,.23],[1,2,.36],[2,3,.37],[3,4,.37],[4,5,.36],[5,6,.20]], spawn:2, visits:{bytedance:1,kuaishou:3,alibaba:5}},
 {points:[[-6.04,.42,2.74],[-4.45,.42,2.50],[-1.32,.42,2.48],[.46,.42,2.87],[3.60,.42,2.62],[5.97,.42,2.81]],
  links:[[0,1,.33],[1,2,.33],[2,3,.42],[3,4,.42],[4,5,.35]], spawn:3, visits:{shanghai:1,inference:2,rack:4}},
 creatorWalk
].map((walk,i)=>{
 const def={...walk,points:walk.points.map(p=>p.slice()),links:walk.links.map(e=>e.slice()),visits:{...walk.visits}};
 [extendHkuWalk,extendInternetWalk,extendAiWalk,extendCreatorWalk][i](def);
 return def;
});
export function walkingSurface(definition){
 const nodes=definition.points.map(p=>new T.Vector3(...p));
 const edges=definition.links.map(([a,b,r])=>({a,b,r}));
 function closest(x,z,elevation){
   let best=null,score=Infinity;
   for(const edge of edges){
     const a=nodes[edge.a],b=nodes[edge.b],dx=b.x-a.x,dz=b.z-a.z;
     const s=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);
     const cx=a.x+dx*s,cz=a.z+dz*s,ox=x-cx,oz=z-cz,length=Math.hypot(ox,oz);
     const distance=length-edge.r;
     const y=mix(a.y,b.y,s);
     const rank=distance+(elevation===undefined?0:Math.max(0,Math.abs(y-elevation)-.08)*2);
     if(rank<score){
       const factor=length>edge.r?edge.r/length:1;
       best={p:new T.Vector3(cx+ox*factor,y,cz+oz*factor),edge,gap:distance};
       score=rank;
     }
   }
   return best;
 }
 function clear(a,b){
   const n=Math.max(1,Math.ceil(a.distanceTo(b)/.16));
   for(let i=1;i<n;i++){
     const u=i/n,y=mix(a.y,b.y,u),near=closest(mix(a.x,b.x,u),mix(a.z,b.z,u),y);
     if(near.gap>.006||Math.abs(near.p.y-y)>.105)return false;
   }
   return true;
 }
 function route(start,dest){
   if(clear(start,dest))return [dest.clone()];
   // Add both positions to our small walking graph and select the shortest
   // collision-free path. Never cut across a building on the way to a landmark.
   const pts=[start,...nodes,dest],last=pts.length-1;
   const neighbors=pts.map(()=>[]);
   function link(a,b){const w=pts[a].distanceTo(pts[b]);neighbors[a].push([b,w]);neighbors[b].push([a,w]);}
   for(const edge of edges)link(edge.a+1,edge.b+1);
   for(let i=1;i<last;i++){if(clear(start,pts[i]))link(0,i);if(clear(dest,pts[i]))link(last,i);}
   const dist=pts.map(()=>Infinity),prev=pts.map(()=>-1),used=new Set();
   dist[0]=0;
   while(used.size<pts.length){
     let a=-1;for(let i=0;i<pts.length;i++)if(!used.has(i)&&Number.isFinite(dist[i])&&(a<0||dist[i]<dist[a]))a=i;
     if(a<0||a===last)break;used.add(a);
     for(const [b,w] of neighbors[a])if(dist[a]+w<dist[b]){dist[b]=dist[a]+w;prev[b]=a;}
   }
   if(!Number.isFinite(dist[last]))return [];
   const result=[];for(let i=last;i>0;i=prev[i])result.unshift(pts[i].clone());
   return result;
 }
 return {closest,route,nodes,spawn:definition.spawn,visits:definition.visits};
}
