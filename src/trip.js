import {Vector3} from './three.module.min.js';
export function departurePoints(walks){
 // These rendezvous points sit on the original tram sidewalk, work street, quay and stage.
 return walks.map((walk,i)=>new Vector3(...walk.points[[2,3,3,0][i]]));
}
export const padFraction=len=>Math.min(.245,len/36);
export function planJourney(from,to,distanceAt){
 const lo=Math.min(from,to),hi=Math.max(from,to),parts=[];
 const travelMs=Math.max(2240,3680-680*(Math.ceil(hi-lo)-1));
 for(let i=Math.floor(lo);i<Math.ceil(hi)&&i<3;i++){
   const left=distanceAt(i),right=distanceAt(i+1),a=padFraction(left),b=padFraction(right);
   const walk=d=>d>1e-5?Math.min(2450,Math.max(220,1000*d/4.25)):0;
   for(const [x,y,dur] of [[0,a,walk(left)],[a,1-b,travelMs],[1-b,1,walk(right)]]){
     const l=Math.max(lo,i+x),r=Math.min(hi,i+y);
     if(r>l+1e-7)parts.push([l,r,dur*(r-l)/(y-x)]);
   }
 }
 if(to<from)parts.reverse();
 const duration=parts.reduce((n,p)=>n+p[2],0);
 return {duration,sample(t){
    if(t<=0)return from;if(t>=1)return to;
    let ms=t*duration;
    for(const [l,r,d] of parts){
      if(ms<=d&&d>0)return to<from?r-(r-l)*ms/d:l+(r-l)*ms/d;
      ms-=d;
    }
    return to;
 }};
}
