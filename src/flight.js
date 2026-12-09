import {channels} from './classic-route.js';
import {Vector3} from './three.module.min.js';
import {islandPositions} from './island-camera.js';

const clamp01=x=>Math.max(0,Math.min(1,x));
function smooth(a,b,v) {
  const t=clamp01((v-a)/(b-a));
  return t*t*(3-2*t);
}
function smoother(a,b,v) {
  const t=clamp01((v-a)/(b-a));
  return t*t*t*(t*(6*t-15)+10);
}
function envelope(a,b,c,d,t) {
  return smooth(a,b,t)*(1-smooth(c,d,t));
}

// Use the original ribbons in both renderers. Two low approaches connect the
// centre court to the edge, then the traveller follows the ribbon by arc length.
const endpoints=islandPositions.map(x=>new Vector3(...x));
function legOf(a){
 let i=0;
 for(let k=1;k<3;k++)if(endpoints[k].distanceToSquared(a)<endpoints[i].distanceToSquared(a))i=k;
 return i;
}
const guidePoint=new Vector3(),guideEnd=new Vector3(),curveIn=new Vector3(),curveOut=new Vector3();
function lead(pad,track,end,t,out){
 const point=track.getPointAt(end,guidePoint),dir=track.getTangentAt(end,guideEnd);
 if(end)dir.negate();
 const dx=point.x-pad.x,dz=point.z-pad.z,len=Math.hypot(dx,dz);
 curveIn.copy(pad);curveIn.x+=dx*.38;curveIn.z+=Math.max(dz*.29,1.1);
 curveOut.copy(point).addScaledVector(dir,-Math.min(2.2,len*.35));
 const a=1-t;
 out.copy(pad).multiplyScalar(a*a*a).addScaledVector(curveIn,3*a*a*t).addScaledVector(curveOut,3*a*t*t).addScaledVector(point,t*t*t);
 out.y=pad.y+(point.y-pad.y)*smooth(0,1,t)+.97+1.95*Math.sin(Math.PI*t)**2;
 return out;
}
export function sampleFlight(departure,arrival,u,out=new Vector3()) {
 const p=clamp01(u),c=channels[legOf(departure)];
 if(p<=.086)return out.copy(departure);
 if(p>=.914)return out.copy(arrival);
 const q=smooth(.112,.888,p),start=.096,end=.848;
 if(q<start){
   lead(departure,c,0,q/start,out);
   out.y-=.97*(1-smooth(.086,.18,p));
 }else if(q>end){
   lead(arrival,c,1,(1-q)/(1-end),out);
   out.y-=.97*(1-smooth(.086,.18,1-p));
 }else{
   const d=(q-start)/(end-start);c.getPointAt(d,out);
   out.y+=.97+.12*Math.sin(Math.PI*d)**2*Math.sin(Math.PI*d*2);
 }
 return out;
}
export function routeLightSamples(a,b,count=150){
 const track=channels[legOf(a)],length=track.getLength();
 return Array.from({length:count+1},(_,j)=>({u:j/count,distance:length*j/count,point:track.getPointAt(j/count),shoreOpacity:1}));
}
export function routeSampleOpacity(){return 1;}
export function flightPhase(u,reverse=false) {
  const p=clamp01(reverse?1-u:u);
  const suit=envelope(.004,.08,.92,.996,p);
  const air=envelope(.078,.195,.805,.922,p);
  const coast=envelope(.155,.39,.65,.86,p);
  const push=envelope(.072,.148,.245,.395,p);
  // The dorsal main engines cushion the final vertical descent. The forward
  // manoeuvring ports handle the earlier horizontal deceleration.
  const cushion=.62*envelope(.775,.835,.876,.927,p);
  const correction=.13*envelope(.49,.508,.526,.557,p);
  const thrust=Math.max(push,cushion,correction,.27*coast);
  const brake=.94*envelope(.651,.742,.836,.904,p);
  const tilt=.78*coast+.19*push-.30*brake;
  const aim=envelope(.105,.25,.74,.868,p);
  return {suit,air,thrust,brake,coast,tilt,aim};
}

// The player itself occupies the trajectory. Orientation is damped independently
// of scroll position so a direction change mid-leg reads as a body turn.
export function createFlight(T,scene,actor) {
  const position=new T.Vector3(), direction=new T.Vector3(), ahead=new T.Vector3(), behind=new T.Vector3();
  const rotation=new T.Euler(0,0,0,'YXZ'), desired=new T.Quaternion();
  let active=false,phase=flightPhase(0),lastClock=0;
  function update({u,reverse=false,clock=0,dt=1/60,departure,arrival,baseHeading}){
    const p=clamp01(u);
    phase=flightPhase(p,reverse);lastClock=clock;
    sampleFlight(departure,arrival,p,position);
    // Avoid a zero tangent on the short dressing/landing hold at each end.
    const movingP=Math.max(.126,Math.min(.874,p));
    sampleFlight(departure,arrival,movingP-.001,behind);
    sampleFlight(departure,arrival,movingP+.001,ahead);
    direction.subVectors(ahead,behind);
    if(reverse)direction.negate();
    direction.normalize();
    const heading=Math.atan2(direction.x,direction.z);
    const ground=Number.isFinite(baseHeading)?baseHeading:heading;
    const delta=Math.atan2(Math.sin(heading-ground),Math.cos(heading-ground));
    const yaw=ground+delta*phase.air;
    const roll=phase.coast*(.06*Math.sin((reverse?1-p:p)*Math.PI*2)+.025*Math.sin(clock*.86));
    rotation.set(phase.tilt,yaw,roll,'YXZ');desired.setFromEuler(rotation);
    actor.group.position.copy(position);
    if(!active||dt>.25)actor.group.quaternion.copy(desired);
    else actor.group.quaternion.slerp(desired,1-Math.exp(-Math.max(0,dt)*13));
    if(phase.air<.05)actor.group.quaternion.slerp(desired,1-phase.air/.05);
    active=true;
    actor.update(clock,0,0,0,phase);
    return phase;
  }
  function clear(){
    if(!active)return;
    active=false;actor.update(lastClock,0,0,0);
    const r=rotation.setFromQuaternion(actor.group.quaternion,'YXZ');
    actor.group.rotation.set(0,r.y,0,'YXZ');
    phase=flightPhase(0);
  }
  return {update,clear,position,direction,get phase(){return phase;}};
}
