import {channels,monitorPose,tvOffsets,studioObjects} from './studio-catalog.js';
import {channelCanvas} from './studio-art.js';

// Freestanding road rack on the left of the soundstage. Every screen and its housing share a hit ID.
export function installMonitors(k,root,finish,group,axial,frontCylinder) {
 const {THREE:T,box:b,mesh,ball}=k;
 const {x,y,z,yaw,tilt}=monitorPose;
 const trolley=group(root,x,y-1.32,z+1.45,yaw);trolley.name='Studio · four channel video village';
 const steel=finish('#435054','metal'),graphite=finish('#1b2027','metal'),cream=finish('#dcceb0','stone'),bronze=finish('#b18051','metal'),gun=finish('#242835','metal');
 const housing=finish('#3e4044','metal'),rim=finish('#677778','metal'),copper=finish('#da9c60','metal');
 for(const u of [-1.17,1.17])for(const v of [-.284,.284]){
   axial(trolley,u,.115,v,.108,.10,graphite,13);b(trolley,u,.187,v,.17,.106,.16,rim);
 }
 b(trolley,0,.292,0,3.04,.147,.91,steel);
 b(trolley,0,.374,0,2.99,.055,.86,bronze);
 for(const u of [-1.5,1.5]){
   b(trolley,u,1.67,-.03,.083,2.78,.782,graphite);
   b(trolley,u,1.70,.38,.044,2.65,.075,copper);
   for(const h of [.47,1.70,2.90])b(trolley,u,h,.026,.118,.084,.815,steel);
 }
 b(trolley,0,1.696,0,3.03,.064,.84,steel);
 b(trolley,0,2.983,0,3.09,.105,.93,graphite);
 b(trolley,0,3.048,0,3.06,.036,.88,bronze);
 for(let i=0;i<4;i++){
  const ch=channels[i],[dx,dy]=tvOffsets[i],unit=k.hit(ch.id,group(trolley,dx,dy,0));unit.name=ch.name;
  unit.rotation.x=tilt;
  b(unit,0,.025,-.095,1.389,1.145,.536,housing);
  b(unit,0,0,.193,1.417,1.179,.333,gun);
  b(unit,0,.034,.365,1.36,1.039,.073,rim);
  b(unit,0,.034,.395,1.323,1.01,.077,graphite);
  b(unit,0,.035,.421,1.263,.946,.032,steel);
  // Convex glass, slightly rolled edges and a subtle scan-line pattern.
  if(typeof document!=='undefined'){
   const tex=new T.CanvasTexture(channelCanvas(i));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true;
   const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false});
   const geo=new T.PlaneGeometry(1.206,.896,18,14),p=geo.attributes.position;
   for(let j=0;j<p.count;j++){
    const a=p.getX(j)/.603,d=p.getY(j)/.448,corner=a*a*d*d;
    p.setXYZ(j,p.getX(j)*(1-.04*corner),p.getY(j)*(1-.054*corner),.055*(1-a*a)*(1-d*d));
   }
   geo.computeVertexNormals();const glass=mesh(unit,geo,mat,0,.035,.445);glass.name=ch.name+' · studio monitor';
  } else b(unit,0,.035,.445,1.20,.896,.037,finish(ch.color,'glass',.5));
  for(let j=0;j<5;j++)b(unit,-.557+.087*j,-.508,.397,.056,.027,.051,j===0?cream:steel);
  for(const u of [.32,.51])frontCylinder(unit,u,-.501,.401,.052,.062,.079,bronze,12);
  for(let j=0;j<6;j++)b(unit,.71,-.225+j*.087,-.064,.017,.031,.34,graphite);
  const lamp=new T.MeshStandardMaterial({color:ch.light,emissive:ch.light,emissiveIntensity:.51,roughness:.45});
  ball(unit,-.037,-.505,.405,.055,.034,.026,lamp);
  const point=studioObjects[i+1].p;
  k.landmark(ch.id,point,(level,time)=>{
    lamp.emissiveIntensity=.4+level*2.4+.35*Math.max(0,Math.cos(time*1.23-i*1.57))**10;
  });
 }
 // Instrument label and red tally lamp, bolted to the rack rather than floating over the set.
 const tag=group(trolley,-.36,3.241,.018);
 b(tag,0,0,0,1.56,.365,.227,graphite);
 b(tag,0,.002,.12,1.49,.31,.024,bronze);
 if(typeof document!=='undefined'){
  const board=document.createElement('canvas');board.width=560;board.height=114;
  const c=board.getContext('2d');c.fillStyle='#9c271f';c.fillRect(0,0,560,114);
  c.fillStyle='#fff2cf';c.font='900 90px "Avenir Next",sans-serif';c.textAlign='center';c.fillText('ON AIR',280,90,505);
  const t=new T.CanvasTexture(board);t.colorSpace=T.SRGBColorSpace;
  mesh(tag,new T.PlaneGeometry(1.437,.282),new T.MeshBasicMaterial({map:t,toneMapped:false}),0,0,.135);
 }
 b(trolley,.84,3.108,0,.35,.095,.345,steel);
 const live=new T.MeshStandardMaterial({color:'#fb644b',emissive:'#fe3b27',emissiveIntensity:.85});
 ball(trolley,.84,3.213,0,.144,.142,.144,live);
 k.ambient?.(t=>{live.emissiveIntensity=.88+.3*Math.sin(t*2.1)});
}
