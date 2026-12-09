import {Vector3,MathUtils} from './three.module.min.js';
const {clamp,lerp,degToRad}=MathUtils,offset=new Vector3();
// Match the original 35 degree lens, right-hand island and low left title.
// The lens moves closer as the astronaut gets clear of the island.
export function setVoyageCamera(camera,_unused,{width:w,height:h,yaw=0,pitch=0,zoom=1,mid=0,u=0,focus=0,focusTarget}){
 const aspect=w/h,narrow=w<=740&&h>w;
 const az=.49+yaw+.15*Math.sin(2*Math.PI*u);
 const elevation=clamp(.43+pitch+.085*mid+.035*focus,.08,1.23);
 const mult=1+.055*Math.sin(2*Math.PI*u)**2-.49*mid;
 const portraitCompensation=narrow?1+Math.min(.055,.12*Math.abs(Math.sin(yaw*.5))):1;
 const spanW=(narrow?23.8:30.85)*mult*portraitCompensation/zoom;
 const spanH=(narrow?20:20.9)*mult/zoom;
 const distance=Math.max(spanW/aspect,spanH)/(2*Math.tan(degToRad(35/2)))*lerp(1,narrow?.8:.76,focus);
 const anchorX=narrow?.5:lerp(.608,.524,Math.max(mid,focus)),anchorY=narrow?(h<=640?.59:.54):.48;
 offset.set(Math.sin(az)*Math.cos(elevation),Math.sin(elevation),Math.cos(az)*Math.cos(elevation)).multiplyScalar(distance);
 camera.fov=35;camera.aspect=aspect;camera.setViewOffset(w,h,(.5-anchorX)*w,(.5-anchorY)*h,w,h);
 camera.position.copy(focusTarget).add(offset);camera.up.set(0,1,0);camera.lookAt(focusTarget);camera.updateMatrixWorld();
 return {azimuth:az,elevation,distance,anchorX,anchorY};
}
