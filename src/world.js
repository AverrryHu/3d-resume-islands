import * as T from './three.module.min.js';
import {makeIsland,prepareIsland,anchors} from './geometry.js';
import {buildCosmos} from './cosmos.js';
import {createFlight} from './flight.js';
import {createTimeFlow} from './classic-route.js';
import {departurePoints,planJourney,padFraction} from './trip.js';
import {setVoyageCamera} from './voyage-camera.js';
import {buildDistantIsland} from './distant-island.js';
import {createAvatar} from './avatar.js';
import {walks,walkingSurface} from './walkways.js';


const clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp;
const eased=t=>t*t*(3-2*t);

// Small warm and cool reflection sources leave the shaded sides of the buildings in relief.
function studioEnvironment(renderer){
 const data=new Uint8Array(192*96*4);
 for(let y=0;y<96;y++)for(let x=0;x<192;x++){
   const u=x/192,v=y/96,h=Math.sin(Math.PI*v);
   const cool=Math.exp(-((u-.72)**2/.01+(v-.49)**2/.035));
   const warm=Math.exp(-((u-.19)**2/.004+(v-.28)**2/.018)),p=(y*192+x)*4;
   data[p]=Math.min(255,18+h*16+cool*50+warm*210);
   data[p+1]=Math.min(255,20+h*19+cool*93+warm*143);
   data[p+2]=Math.min(255,27+h*27+cool*160+warm*89);data[p+3]=255;
 }
 const map=new T.DataTexture(data,192,96,T.RGBAFormat);
 map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true;
 const pm=new T.PMREMGenerator(renderer),rt=pm.fromEquirectangular(map);
 pm.dispose();map.dispose();return rt.texture;
}

export function createWorld(view){
 const renderer=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'high-performance'});
 renderer.setClearColor(0x0a0d1c,1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
 const scene=new T.Scene();scene.environment=studioEnvironment(renderer);scene.environmentIntensity=.53;
 scene.fog=new T.FogExp2(0x111526,.0083);
 const camera=new T.PerspectiveCamera(35,1,.15,780);
 const cosmos=buildCosmos(T,scene);
 const hemi=new T.HemisphereLight(0xb0c5e6,0x514c55,1.12);
 const key=new T.DirectionalLight(0xffdaab,2.82),rim=new T.DirectionalLight(0x9dc8ff,2.18),fill=new T.DirectionalLight(0xffa477,.38);
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:90});
 key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.018;key.shadow.bias=-.00016;
 scene.add(hemi,key,key.target,rim,rim.target,fill,fill.target);
 const lighting=[
  [16770230,12704499,8756915,8155226,13819080,2.64,1.86,1.25,.46,.55],
  [0xb8c5ff,0x6ce2ff,0x9ba5df,0x554365,0xfc85b4,1.63,2.52,1.26,.8,.49],
  [16767146,10741221,12443373,7829856,16760206,2.88,1.92,1.31,.54,.59],
  [16759930,10534911,9543357,7100239,16751201,2.57,2.31,1.11,.65,.5]
 ].map(row=>[...row.slice(0,5).map(v=>new T.Color(v)),...row.slice(5)]);
 const keyAngles=[[-12,22,14],[-17,15,11],[-12,22,14],[-12,22,14]].map(v=>new T.Vector3(...v).normalize());
 const rimAngles=[[10,10,-11],[14,9,-15],[10,10,-11],[10,10,-11]].map(v=>new T.Vector3(...v).normalize());
 const sunDirection=new T.Vector3(),rimDirection=new T.Vector3();
 const skies=[0x101422,0x0e1120,0x101523,0x171320].map(c=>new T.Color(c));

 const lightColors=[key.color,rim.color,hemi.color,hemi.groundColor,fill.color];
 function setLight(leg,u){
  const a=lighting[leg],b=lighting[leg+1];
  for(let i=0;i<lightColors.length;i++)lightColors[i].lerpColors(a[i],b[i],u);
  sunDirection.lerpVectors(keyAngles[leg],keyAngles[leg+1],u).normalize();
  rimDirection.lerpVectors(rimAngles[leg],rimAngles[leg+1],u).normalize();
  key.intensity=mix(a[5],b[5],u);rim.intensity=mix(a[6],b[6],u);
  hemi.intensity=mix(a[7],b[7],u);fill.intensity=mix(a[8],b[8],u);
  scene.environmentIntensity=mix(a[9],b[9],u);
  scene.fog.color.lerpColors(skies[leg],skies[leg+1],u);
 }
 const surfaces=walks.map(w=>walkingSurface(w));
 const islands=[],cameraFrustum=new T.Frustum(),viewProjection=new T.Matrix4();
 function load(i){
  if(islands[i])return islands[i];
  const model=makeIsland(i);prepareIsland(model.group);model.group.name='Chapter '+(i+1);model.group.position.copy(anchors[i]);scene.add(model.group);
  model.bounds=new T.Sphere(anchors[i].clone(),19);
  model.targets=[];model.opaque=[];model.walkSurface=surfaces[i];
  model.group.traverse(m=>{if(!m.isMesh)return;if(m.userData.hitId)model.targets.push(m);
    if(!m.material.transparent||m.material.opacity>.72)model.opaque.push(m);});
  model.group.updateWorldMatrix(true,true);
  model.distant=buildDistantIsland(T,model.group);
  if(model.distant){
    model.distant.name='Horizon '+(i+1);model.distant.position.copy(anchors[i]);model.distant.visible=false;
    scene.add(model.distant);model.distant.updateWorldMatrix(true,true);
    model.distantTargets=[];model.distant.traverse(m=>{if(m.isMesh)model.distantTargets.push(m)});
  }
  islands[i]=model;return model;
 }
 const forward=new T.Vector3(),target=new T.Vector3(),offset=new T.Vector3(),projected=new T.Vector3(),objectCenter=new T.Vector3(),focusCenter=new T.Vector3();
 let w=0,h=0,lastShadowAt=new T.Vector3(Infinity,Infinity,Infinity),shadowClock=-1,lastClock=0,focusAmount=0,lastFocus=null,lastP=0;
 const raycaster=new T.Raycaster(),ndc=new T.Vector2();
 const actor=createAvatar(T),player=actor.group;
 player.traverse(o=>{if(o.isMesh)o.castShadow=false});
 scene.add(player);const flyer=createFlight(T,scene,actor);
 const footShadow=new T.Mesh(new T.PlaneGeometry(1.13,.65),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{weight:{value:.48}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 vUv;uniform float weight;void main(){float r=length((vUv-.5)*2.);gl_FragColor=vec4(.014,.018,.020,weight*(1.-smoothstep(.0,1.,r)));}'
 }));
 footShadow.rotation.x=-Math.PI/2;footShadow.renderOrder=1;scene.add(footShadow);
 const ports=departurePoints(walks);
 const course=createTimeFlow(scene);
 // Four peach or cyan ticks mark the launch point on the ground as Avery
 // seals the suit. They stay with the paving and fade before liftoff.
 const pinLight=new T.Group(),pinMat=new T.MeshBasicMaterial({color:0xc8fbff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const arc=new T.RingGeometry(.58,.613,18,1,.2,1.11);
 for(let i=0;i<4;i++){const tick=new T.Mesh(arc,pinMat);tick.rotation.z=i*Math.PI/2;pinLight.add(tick)}
 pinLight.rotation.x=-Math.PI/2;scene.add(pinLight);
 const overviewCamera=camera.clone();
 const reduceMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const avatars=ports.map(p=>({p:p.clone(),heading:.29,desired:.29,route:[],walking:false,targetId:null,arrivedId:null,manual:0}));
 let lastStation=-1,azimuth=.44,aboard=false,navSign=1;
 const travel=new T.Vector3(),desiredDir=new T.Vector3(),flightStart=new T.Vector3(),flightEnd=new T.Vector3();
 function interactive(){return Math.abs(lastP-Math.round(lastP))<.001;}
 function selectPath(model,state,end,id){
   const points=model.walkSurface.route(state.p,end);
   if(!points.length)return false;
   state.route=points;state.targetId=id;state.arrivedId=null;state.manual=0;state.walking=true;
   return true;
 }
 function walkToObject(id){
   if(!interactive())return false;const i=Math.round(lastP),model=load(i),state=avatars[i];
   const n=model.walkSurface.visits[id];if(n===undefined)return false;
   return selectPath(model,state,model.walkSurface.nodes[n],id);
 }
 function setRay(x,y){
   const bounds=view.getBoundingClientRect?.()||{left:0,top:0,width:w,height:h};
   const u=(x-bounds.left)/(bounds.width||w),v=(y-bounds.top)/(bounds.height||h);
   if(u<0||v<0||u>1||v>1)return false;
   ndc.set(2*u-1,1-2*v);raycaster.near=0;raycaster.far=Infinity;raycaster.setFromCamera(ndc,camera);return true;
 }
 function visibleHit(hit){
   for(let o=hit.object;o;o=o.parent)if(!o.visible)return false;
   return hit.object.material.opacity>.07;
 }
 function pick(x,y,stageIndex=Math.round(lastP)){
   if(!interactive()||stageIndex!==Math.round(lastP)||!setRay(x,y))return null;
   const model=load(stageIndex);model.group.updateWorldMatrix(true,true);
   const target=raycaster.intersectObjects(model.targets,false).find(visibleHit);if(!target)return null;
   raycaster.far=target.distance+.008;
   const front=raycaster.intersectObjects(model.opaque,false).find(visibleHit);
   raycaster.far=Infinity;
   return !front||front.distance>=target.distance-.025||front.object.userData.hitId===target.object.userData.hitId?target.object.userData.hitId:null;
 }
 function pickIsland(x,y){
   if(!interactive()||!setRay(x,y))return null;
   let which=null,nearest=Infinity;
   for(let i=0;i<islands.length;i++){
     const model=islands[i];if(!model||(!model.group.visible&&!model.distant?.visible)||!raycaster.ray.intersectsSphere(model.bounds))continue;
     raycaster.far=nearest;
     const meshes=model.distant?.visible?model.distantTargets:model.opaque;
     const hit=raycaster.intersectObjects(meshes,false).find(visibleHit);
     if(hit&&hit.distance<nearest){nearest=hit.distance;which=i}
   }
   raycaster.far=Infinity;return which;
 }
 function walkGround(x,y){
   if(!interactive()||!setRay(x,y))return false;const i=Math.round(lastP),model=load(i);
   const hit=raycaster.intersectObjects(model.opaque,false).find(visibleHit);if(!hit||hit.object.userData.hitId)return false;
   const pt=hit.point.clone().sub(anchors[i]),near=model.walkSurface.closest(pt.x,pt.z,pt.y);
   if(near.gap>.11||Math.abs(near.p.y-pt.y)>.22)return false;
   const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
   if(Math.abs(normal.y)<.65)return false;
   return selectPath(model,avatars[i],near.p,null);
 }
 function moveActor(dx,dz,dt){
   if(!interactive()||!Number.isFinite(dx+dz+dt)||!(dt>0)||(!dx&&!dz))return false;
   const i=Math.round(lastP),model=load(i),state=avatars[i],p=state.p;
   desiredDir.set(Math.cos(azimuth)*dx+Math.sin(azimuth)*dz,0,-Math.sin(azimuth)*dx+Math.cos(azimuth)*dz);
   const step=2.55*Math.min(dt,.1);desiredDir.normalize().multiplyScalar(step);
   const dest=model.walkSurface.closest(p.x+desiredDir.x,p.z+desiredDir.z,p.y).p;
   if(Math.abs(dest.y-p.y)>.27)return false;
   state.route=[];state.targetId=state.arrivedId=null;
   const vx=dest.x-p.x,vz=dest.z-p.z;
   if(Math.hypot(vx,vz)<.001){state.walking=false;return false}
   state.desired=Math.atan2(vx,vz);state.manual=.12;state.walking=true;p.copy(dest);return true;
 }
 function actorState(){
   const stage=Math.round(lastP),a=avatars[stage];return {stage,x:a.p.x,y:a.p.y,z:a.p.z,heading:a.heading,
     walking:a.walking,targetId:a.targetId,arrivedId:a.arrivedId,outfit:lastStation,travelling:aboard,seal:flyer.phase.suit,
     worldX:player.position.x,worldY:player.position.y,worldZ:player.position.z};
 }
 // A short walk connects the visitor's current position to the open launch court.
 const paths=[];
 function padRoute(i){
   const state=avatars[i],cached=paths[i];
   if(cached&&cached.start.distanceToSquared(state.p)<1e-8)return cached;
   const pts=[state.p.clone(),...surfaces[i].route(state.p,ports[i])];
   const d=[0];for(let n=1;n<pts.length;n++)d.push(d[n-1]+pts[n].distanceTo(pts[n-1]));
   return paths[i]={start:state.p.clone(),pts,d,length:d.at(-1)};
 }
 function poseOnPadRoute(stage,fraction,sign,clock,dt){
   const {pts,d,length}=padRoute(stage);const dist=fraction*length;
   let j=1;while(j<pts.length-1&&d[j]<dist)j++;
   const state=avatars[stage];
   player.position.copy(anchors[stage]);
   if(pts.length===1||length<.01){player.position.add(state.p);player.rotation.set(0,state.heading,0);actor.update(clock,0,0);return}
   const u=clamp((dist-d[j-1])/Math.max(.0001,d[j]-d[j-1]),0,1);
   travel.copy(pts[j-1]).lerp(pts[j],u);player.position.add(travel);
   travel.subVectors(pts[j],pts[j-1]);
   const yaw=Math.atan2(travel.x*sign,travel.z*sign);
   state.heading+=Math.atan2(Math.sin(yaw-state.heading),Math.cos(yaw-state.heading))*(1-Math.exp(-dt*13));
   state.desired=state.heading;player.rotation.set(0,state.heading,0);
   actor.update(clock,1,0);
 }
 function tickGround(station,dt,clock,action){
   const a=avatars[station];
   a.manual=Math.max(0,a.manual-dt);let budget=3.44*dt;
   if(interactive())while(a.route.length&&budget>0){
     const next=a.route[0];travel.subVectors(next,a.p);const gap=travel.length();
     if(gap<.002){a.route.shift();continue}
     a.desired=Math.atan2(travel.x,travel.z);
     const amount=Math.min(budget,gap);a.p.addScaledVector(travel,amount/gap);budget-=amount;
     if(gap<=amount+.001){a.p.copy(next);a.route.shift();}
   }
   if(!a.route.length&&a.targetId){
     a.arrivedId=a.targetId;a.targetId=null;
     const pin=islands[station].landmarks.find(o=>o.id===a.arrivedId);
     if(pin)a.desired=Math.atan2(pin.p.x-a.p.x,pin.p.z-a.p.z);
   }
   a.walking=a.manual>0||a.route.length>0;
   const turn=Math.atan2(Math.sin(a.desired-a.heading),Math.cos(a.desired-a.heading));
   a.heading+=turn*(1-Math.exp(-dt*12));
   player.position.copy(anchors[station]).add(a.p);player.rotation.set(0,a.heading,0);
   actor.update(clock,Number(a.walking),action?.id===a.arrivedId&&action?.active?1:0);
 }
 view.append(renderer.domElement);renderer.domElement.setAttribute('aria-label','人生群岛宇宙版，拖动环看，点击实物或地面，滚轮飞往下一座岛');renderer.domElement.setAttribute('role','img');
 function render(p,yaw,pitch,zoom,clock,selection,moving,overview=0){
  const frameDelta=Math.min(.09,Math.max(.001,clock-lastClock));lastClock=clock;
  const a=Math.min(2,Math.floor(p)),t=clamp(p-a,0,1),station=Math.round(p);
  if(Math.abs(p-lastP)>.65){lastFocus=null;focusAmount=0;}
  if(Math.abs(p-lastP)>.000002)navSign=Math.sign(p-lastP);
  lastP=p;
  load(station);
  if(overview>.005)for(let i=0;i<4;i++)load(i);
  if(t>.025)load(a+1);if(t<.975)load(a);
  const width=view.clientWidth||1,height=view.clientHeight||1;
  if(w!==width||h!==height){
    w=width;h=height;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,w<730?1.6:1.74));
    renderer.setSize(w,h,false);
  }
  const narrow=w<=740&&h>w,wide=w/h;
  const blend=eased(t);setLight(a,blend);
  const onLand=!moving&&(t<.00001||t>.99999);
  const startPath=onLand?null:padRoute(a),endPath=onLand?null:padRoute(a+1);
  const before=onLand?0:padFraction(startPath.length);
  const after=onLand?0:padFraction(endPath.length);
  const u=clamp((t-before)/(1-before-after),0,1);
  const walkingToPad=!onLand&&((before>0&&t<before)||(after>0&&t>1-after));
  const outfit=station;
  if(outfit!==lastStation){actor.setOutfit(outfit);lastStation=outfit}
  if(onLand){flyer.clear();tickGround(station,frameDelta,clock,selection);}
  else if(walkingToPad){
   flyer.clear();const atStart=t<before;poseOnPadRoute(atStart?a:a+1,atStart?t/before:(1-t)/after,atStart?navSign:-navSign,clock,frameDelta);
  }else{
   flightStart.copy(anchors[a]).add(ports[a]);flightEnd.copy(anchors[a+1]).add(ports[a+1]);
   flyer.update({u,reverse:navSign<0,clock,dt:frameDelta,departure:flightStart,arrival:flightEnd,baseHeading:avatars[station].heading});
  }
  aboard=!onLand&&!walkingToPad;
  const atPad=u<.17||u>.83,closestPad=u<.5?flightStart:flightEnd;
  const clearance=aboard?Math.max(0,player.position.y-closestPad.y):0;
  const contact=aboard?(atPad?1-eased(clamp(clearance/.93,0,1)):0):1;
  pinLight.visible=aboard&&contact>.1&&flyer.phase.suit>.001;
  if(pinLight.visible){
   pinLight.position.copy(closestPad);pinLight.position.y+=.024;
   pinMat.opacity=.93*contact*flyer.phase.suit;
   pinLight.rotation.z=.48*flyer.phase.suit;
   pinLight.scale.setScalar(.77+.26*flyer.phase.suit);
  }
  footShadow.visible=contact>.005;
  if(footShadow.visible){
    footShadow.position.copy(player.position);footShadow.position.y+=(.016-clearance);
    footShadow.material.uniforms.weight.value=.48*contact;footShadow.scale.setScalar(1+(1-contact)*.33);
  }
  const mid=aboard?Math.sin(Math.PI*u)**2:0;
  if(!aboard)forward.copy(anchors[station]);
  else{
    forward.copy(player.position);
    const settle=eased(clamp(Math.min(u,1-u)/.32,0,1));
    forward.addScaledVector(ports[u<.5?a:a+1],settle-1);
  }
  target.copy(forward);target.y+=.76+.21*mid;
  const closest=islands[station],pin=selection?closest.landmarks.find(v=>v.id===selection.id):null;
  if(pin){
   if(station===1&&['bytedance','kuaishou','alibaba'].includes(pin.id)){
    objectCenter.copy(anchors[1]).add(offset.set(0,2.08,1.31));
   }else objectCenter.copy(anchors[station]).add(pin.p);
   if(!lastFocus)focusCenter.copy(objectCenter);else focusCenter.lerp(objectCenter,1-Math.exp(-frameDelta*6));
   lastFocus=pin.id;
  }
  focusAmount+=(Number(!!pin)-focusAmount)*(1-Math.exp(-frameDelta*4.5));
  if(!pin&&focusAmount<.001){focusAmount=0;lastFocus=null}
  if(lastFocus)target.lerp(focusCenter,focusAmount*.40);
  const legDirection=travel.subVectors(anchors[a+1],anchors[a]).multiplyScalar(navSign);
  const shot=setVoyageCamera(camera,overviewCamera,{width:w,height:h,yaw,pitch,zoom,overview,mid,u,direction:flyer.direction,legDirection,focus:focusAmount,focusTarget:target});
  azimuth=shot.azimuth;const dist=shot.distance;
  course.update(reduceMotion?0:clock);
  cameraFrustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const travelShadow=lastShadowAt.distanceTo(forward),shadowAge=clock-shadowClock;
  if(!Number.isFinite(travelShadow)||(travelShadow>.22&&shadowAge>.15)||(closest.ambient.length&&shadowAge>(narrow?.7:.42))){

    key.target.position.copy(forward);key.position.copy(forward).addScaledVector(sunDirection,38);
    rim.target.position.copy(forward);rim.position.copy(forward).addScaledVector(rimDirection,24);
    fill.target.position.copy(forward);fill.position.set(forward.x+9,forward.y+4,forward.z+10);
    renderer.shadowMap.needsUpdate=true;lastShadowAt.copy(forward);shadowClock=clock;
  }

  const screenMarks=[];
  for(let i=0;i<islands.length;i++){
   const item=islands[i];if(!item)continue;
   const inView=cameraFrustum.intersectsSphere(item.bounds);
   // Keep the foreground stage (and the island being approached) live. Distant
   // islands retain true volume, parallax and depth occlusion with fewer draws.
   const hero=i===station;
   const nearFlight=aboard&&(i===a||i===a+1)&&player.position.distanceTo(anchors[i])<25;
   const full=hero||nearFlight||!item.distant;
   item.group.visible=inView&&full;if(item.distant)item.distant.visible=inView&&!full;
   if(!item.group.visible)continue;
   for(const run of item.ambient)run(clock,frameDelta);
   for(const lm of item.landmarks){
    const on=i===station&&pin===lm&&selection?.active;
    lm.activity+=(Number(!!on)-lm.activity)*(1-Math.exp(-frameDelta*5.7));
    if(lm.run&&(i===station||lm.activity>.002))lm.run(lm.activity,clock,on?selection:null);
    if(i===station&&Math.abs(p-i)<.31&&!moving){
      const pos=lm.p.clone().add(anchors[i]);projected.copy(pos).project(camera);
      if(projected.z<1&&projected.z>-1){
       const u=projected.x*.5+.5,v=.5-projected.y*.5;
       screenMarks.push({id:lm.id,x:u*w,y:v*h,u,v});
      }
    }
   }
  }

  cosmos.update(camera);renderer.render(scene,camera);
  return screenMarks;
 }
 function journey(from,to){return planJourney(from,to,i=>padRoute(i).length)}
 function settle(){
   avatars.forEach((v,i)=>{
     v.p.copy(ports[i]);v.heading=v.desired=.29;v.route=[];v.walking=false;v.manual=0;v.targetId=v.arrivedId=null;
   });paths.length=0;
 }
 function preload(){const here=Math.round(lastP),next=[here+1,here-1,here+2,here-2,here+3,here-3].find(i=>i>=0&&i<4&&!islands[i]);if(next==null)return false;load(next);return true}
 return {render,renderer,pick,pickIsland,preload,prime:load,journey,settle,walkToObject,walkGround,moveActor,actorState};
}
