import {departurePoints,planJourney,padFraction} from './trip.js';
import {PerspectiveCamera,Vector3} from './three.module.min.js';
import {asset,starPositions,stages} from './stories.js';
import {walks,walkingSurface} from './walkways.js';
import {sampleFlight,flightPhase,routeLightSamples,routeSampleOpacity} from './flight.js';
import {spaceProjections} from './space-projections.js';
import {action} from './space-action.js';
import {setVoyageCamera} from './voyage-camera.js';
import {props} from './space-props.js';

const limit=(x,low,high)=>Math.max(low,Math.min(high,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const anchors=starPositions.map(p=>new Vector3(...p));
const surfaces=walks.map(walkingSurface);
const ports=departurePoints(walks);
const endpoints=ports.map((p,i)=>p.clone().add(anchors[i]));
const guides=endpoints.slice(1).map((end,i)=>routeLightSamples(endpoints[i],end,132));
function plateUV(i,p){
  const {az,el,w,h,center}=spaceProjections[i].camera;
  const x=p.x-center[0],y=p.y-center[1],z=p.z-center[2];
  return {u:.5+(Math.cos(az)*x-Math.sin(az)*z)/w,v:.5-(Math.cos(el)*y-Math.sin(el)*(Math.sin(az)*x+Math.cos(az)*z))/h};
}
function loadPicture(name,asMask=false,silhouette=false){
  const image=new Image(),data={image,pixels:null};
  if(asMask||silhouette)image.onload=()=>{
    const canvas=document.createElement('canvas');canvas.width=silhouette?256:image.naturalWidth;canvas.height=silhouette?Math.round(256*image.naturalHeight/image.naturalWidth):image.naturalHeight;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return;
    ctx.drawImage(image,0,0,canvas.width,canvas.height);data.width=canvas.width;data.height=canvas.height;data.pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  };
  image.src=globalThis.ATLAS_FILES?.[name]||(asMask?'./'+name+'.png':asset(name));return data;
}
const ready=img=>img.complete&&img.naturalWidth>0;
function idAt(mask,x,y){
  const w=mask.image.naturalWidth,h=mask.image.naturalHeight;
  if(!mask.pixels||x<0||x>=w||y<0||y>=h)return 0;
  return mask.pixels[4*(Math.floor(y)*w+Math.floor(x))];
}
function walkPoint(points,fraction){
  let total=0;const ds=[0];
  for(let n=1;n<points.length;n++){total+=points[n].distanceTo(points[n-1]);ds.push(total);}
  const s=limit(fraction,0,1)*total;let j=1;while(j<ds.length-1&&ds[j]<s)j++;
  if(!total)return points[0].clone();return points[j-1].clone().lerp(points[j],(s-ds[j-1])/Math.max(.00001,ds[j]-ds[j-1]));
}
// Each segment uses the same world-space centerline as the GPU route. The
// distance value also clocks moving signals uniformly through curved sections.
function drawRoute(ctx,segments,clock,reduced,overview){
  if(!segments.length)return;
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  const widths=[4.2,2.05,.78],colors=['51,180,225','111,214,241','222,246,246'];
  for(let pass=0;pass<widths.length;pass++){
    const groups=new Map();
    for(const {a,b,scale,opacity} of segments){
      const width=Math.round(limit(widths[pass]*Math.sqrt(scale/10),[1.7,1,.42][pass],[13,6,2.0][pass])*4)/4;
      const opacityStep=Math.round(opacity*18),key=width+','+opacityStep;
      if(!opacityStep)continue;
      if(!groups.has(key))groups.set(key,{width,alpha:opacityStep/18,runs:[]});groups.get(key).runs.push([a,b]);
    }
    const alpha=[.10,.27,.70][pass]*(.83+.17*overview);
    ctx.strokeStyle='rgba('+colors[pass]+','+alpha+')';
    for(const {width,alpha:level,runs} of groups.values()){
      ctx.globalAlpha=level;ctx.lineWidth=width;ctx.beginPath();let end=null;
      for(const [a,b] of runs){if(a!==end)ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);end=b;}ctx.stroke();
    }
  }
  // Signals are a short luminous section of the path, so they follow every bend.
  ctx.strokeStyle='rgba(208,249,255,.9)';
  for(const {a,b,from,to,scale,leg} of segments){
    const spacing=26.7,offset=reduced?spacing*.36:(clock*2.45+leg*4.8)%spacing;
    const signal=Math.ceil((from-offset)/spacing)*spacing+offset;
    if(signal>to||to-from<.0001)continue;
    const t=(signal-from)/(to-from),x=mix(a.x,b.x,t),y=mix(a.y,b.y,t);
    ctx.globalAlpha=mix(a.opacity,b.opacity,t);
    const r=limit(Math.sqrt(scale)*.32,.7,2.4);
    ctx.fillStyle='rgba(140,232,248,.17)';ctx.beginPath();ctx.arc(x,y,2.25*r,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#e8fffc';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}


export function createMapStill(host){
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');Object.assign(canvas.style,{display:'block',width:'100%',height:'100%',pointerEvents:'none'});host.append(canvas);
  const ctx=canvas.getContext('2d');
  const silhouettes=spaceProjections.map((_,i)=>loadPicture('space-island-'+i,false,true));
  const plates=silhouettes.map(data=>data.image);
  const masks=spaceProjections.map((_,i)=>loadPicture('space-mask-'+i,true));
  const depths=spaceProjections.map((_,i)=>loadPicture('space-depth-'+i,true));
  const duel=loadPicture('space-action').image,duelMask=loadPicture('space-action-mask',true);
  const detail=loadPicture('space-props').image,detailMask=loadPicture('space-props-mask',true),memories=new Map();
  const visibleProps=new Map();
  const sky=loadPicture('deep-space').image,suit=loadPicture('space-suit').image,strip=loadPicture('avatar-strip').image;
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const poses=ports.map(p=>({p:p.clone(),path:[],target:null,arrived:null,facing:1,stride:0,manualAt:-100}));
  const navPaths=[];
  let rect,planes=[],marks=[],stage=0,travel=false,airborne=false,time=0,flowTime=0,travelSign=1,lastP=0,frame=-1,where={x:0,y:0},worldPos=new Vector3();
  let duelOffset=0,lastChoice=null,choiceTime=0,focusAmount=0,overviewMix=0;
  const camera=new PerspectiveCamera(41,1,.15,1150),overviewCam=new PerspectiveCamera(41,1,.15,1150);
  const tangent=new Vector3(),legDirection=new Vector3(),vCamera=new Vector3();
  const exhibitFocus=new Vector3();
  const centerPt=new Vector3(),target=new Vector3();
  function routeToPad(i){
    const p=poses[i].p,saved=navPaths[i];if(saved&&saved.start.distanceToSquared(p)<.000001)return saved.path;
    const path=[p.clone(),...surfaces[i].route(p,ports[i])];navPaths[i]={start:p.clone(),path};return path;
  }
  function advanceActor(i,dt){
    const state=poses[i];let budget=dt*3.1;
    while(state.path.length&&budget>0){
      const p=state.path[0],dist=p.distanceTo(state.p),step=Math.min(budget,dist);
      if(Math.abs(p.x-state.p.x)>.02)state.facing=Math.sign(p.x-state.p.x);
      state.p.lerp(p,dist?step/dist:1);state.stride+=step;budget-=step;if(step>=dist)state.path.shift();
    }
    if(!state.path.length&&state.target){state.arrived=state.target;state.target=null;}
  }
  function render(progress=0,yaw=0,pitch=0,zoom=1,clock=0,selection=null,flight=null,overview=0){
    const p=limit(progress,0,3),dt=limit(clock-time,0,.12);time=clock;
    if(Math.abs(p-lastP)>.00001)travelSign=Math.sign(p-lastP);lastP=p;
    if(!reduced)flowTime+=dt*travelSign;
    rect=host.getBoundingClientRect();const w=rect.width||host.clientWidth||1,h=rect.height||host.clientHeight||1;
    const ratio=Math.min(1.5,globalThis.devicePixelRatio||1);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
    ctx.setTransform(ratio,0,0,ratio,0,0);
    stage=Math.round(p);travel=!!flight||Math.abs(p-stage)>.0001;
    if(!travel)advanceActor(stage,dt);
    const i=Math.min(2,Math.floor(p)),f=p-i,pa=routeToPad(i),pb=routeToPad(i+1);
    const length=path=>path.reduce((acc,p,j)=>acc+(j?p.distanceTo(path[j-1]):0),0);
    const before=padFraction(length(pa)),after=padFraction(length(pb));
    overviewMix=limit(Number(overview)||0,0,1);
    const u=limit((f-before)/(1-before-after),0,1),onWalk=travel&&(f<before||f>1-after);
    airborne=travel&&!onWalk;
    const run=flightPhase(u,travelSign<0),mid=airborne?Math.sin(Math.PI*u)**2:0;
    const onStage=f<.5?i:i+1;
    let groundPoint=null;
    if(!travel)groundPoint=poses[stage].p;
    else if(onWalk)groundPoint=walkPoint(onStage===i?pa:pb,onStage===i?f/before:(1-f)/after);
    if(groundPoint)worldPos.copy(anchors[travel?onStage:stage]).add(groundPoint);
    else sampleFlight(endpoints[i],endpoints[i+1],u,worldPos);
    const narrow=w<=740&&h>w,at=limit(u,.063,.937);
    sampleFlight(endpoints[i],endpoints[i+1],at+.001,tangent);
    tangent.sub(sampleFlight(endpoints[i],endpoints[i+1],at-.001,vCamera)).multiplyScalar(travelSign).normalize();
    legDirection.subVectors(anchors[i+1],anchors[i]).multiplyScalar(travelSign);
    if(!airborne)target.copy(anchors[stage]);
    else{
     target.copy(worldPos);
     const settle=smooth(limit(Math.min(u,1-u)/.32,0,1));
     target.addScaledVector(ports[u<.5?i:i+1],settle-1);
    }
    target.y+=.76+.21*mid;
    const obj=!travel&&selection&&stages[stage].objects.find(o=>o.id===selection.id);
    focusAmount+=(Number(!!obj)-focusAmount)*(reduced?1:1-Math.exp(-dt*4.5));
    if(obj){
      const aim=centerPt.fromArray(stage===1&&['bytedance','kuaishou','alibaba'].includes(obj.id)?[0,2.08,1.31]:obj.p).add(anchors[stage]);
      if(focusAmount<.15||selection!==lastChoice)exhibitFocus.copy(aim);else exhibitFocus.lerp(aim,1-Math.exp(-dt*6));
    }
    if(focusAmount>.001)target.lerp(exhibitFocus,focusAmount*.40);
    const {distance}=setVoyageCamera(camera,overviewCam,{width:w,height:h,yaw,pitch,zoom,overview:overviewMix,mid,u,direction:tangent,legDirection,focus:focusAmount,focusTarget:target});
    const focal=.5*h/Math.tan(camera.fov*Math.PI/360);
    function project(obj){
      vCamera.copy(obj).applyMatrix4(camera.matrixWorldInverse);const depth=-vCamera.z;
      vCamera.applyMatrix4(camera.projectionMatrix);
      return {x:(vCamera.x*.5+.5)*w,y:(.5-vCamera.y*.5)*h,depth,scale:focal/Math.max(.01,depth)};
    }
    ctx.fillStyle='#0a0e1d';ctx.fillRect(0,0,w,h);
    if(ready(sky)){
      const scale=Math.max(w/sky.naturalWidth,h/sky.naturalHeight)*1.13,iw=sky.naturalWidth*scale,ih=sky.naturalHeight*scale;
      const left=(w-iw)*(narrow?.76:.52)+Math.sin(p*.52+yaw)*.035*w,top=(h-ih)*.5+Math.sin(p*.64+pitch)*.025*h;
      ctx.drawImage(sky,left,top,iw,ih);
    }
    // The orthographic depth images store the first visible surface on each
    // original modelling ray (7 samples per metre, 128 at the focal plane).
    // Transform that point into the moving camera before compositing the rail.
    const viewMatrix=camera.matrixWorldInverse.elements;
    const eyeDepth=(x,y,z)=>-(viewMatrix[2]*x+viewMatrix[6]*y+viewMatrix[10]*z);
    planes=spaceProjections.map((meta,j)=>{
      centerPt.fromArray(meta.camera.center).add(anchors[j]);const q=project(centerPt),iw=q.scale*meta.camera.w,ih=q.scale*meta.camera.h;
      const left=q.x-iw/2,top=q.y-ih/2,{az,el}=meta.camera,co=Math.cos(az),si=Math.sin(az),ce=Math.cos(el),se=Math.sin(el);
      return {...q,iw,ih,left,top,j,valid:q.depth>2&&iw<w*5&&left<w&&left+iw>0&&top<h&&top+ih>0,
        horizontal:eyeDepth(co,0,-si)*meta.camera.w,vertical:eyeDepth(-si*se,ce,-co*se)*meta.camera.h,normal:eyeDepth(si*ce,se,co*ce),
        altitude:anchors[j].y+meta.camera.center[1],verticalHeight:ce*meta.camera.h,normalHeight:se};
    });
    const registration=planes.map((pl,j)=>{
      const uv=plateUV(j,ports[j]),end=project(endpoints[j]);
      return {x:pl.left+pl.iw*uv.u-end.x,y:pl.top+pl.ih*uv.v-end.y};
    });
    const choice=selection?.id,beat={bytedance:1.42,kuaishou:3.22,alibaba:6.15}[choice];
    if(selection!==lastChoice&&beat)duelOffset=beat-1.31-clock;
    frame=(planes[1].valid&&planes[1].iw>60&&!reduced&&ready(duel)&&duelMask.pixels)?Math.floor(((clock+duelOffset)%action.duration+action.duration)%action.duration/action.duration*action.count):-1;
    function drawIsland(pl){
      const pic=plates[pl.j];if(!pl.valid||!ready(pic))return;
      const proximity=1-smooth(limit(Math.abs(pl.j-p),0,1));
      const haze=1-.81*limit((pl.depth-distance)/160,0,1);
      ctx.save();ctx.globalAlpha=mix(haze*(.60+.4*proximity),pl.j===stage?1:.94-.19*limit((pl.depth-distance)/92,0,1),overviewMix);
      if(frame>=0&&pl.j===1){
        const x=pl.left+pl.iw*action.x/action.imageWidth,y=pl.top+pl.ih*action.y/action.imageHeight;
        const dx=pl.iw*action.w/action.imageWidth,dy=pl.ih*action.h/action.imageHeight;
        ctx.save();ctx.beginPath();ctx.rect(pl.left-1,pl.top-1,pl.iw+2,pl.ih+2);ctx.rect(x,y,dx,dy);ctx.clip('evenodd');ctx.drawImage(pic,pl.left,pl.top,pl.iw,pl.ih);ctx.restore();
        ctx.drawImage(duel,frame%action.columns*action.w,Math.floor(frame/action.columns)*action.h,action.w,action.h,x,y,dx,dy);
      }else ctx.drawImage(pic,pl.left,pl.top,pl.iw,pl.ih);
      ctx.restore();
    }
    if(selection!==lastChoice){
      lastChoice=selection;choiceTime=clock;
      if(selection&&props[selection.id]){
        const old=memories.get(selection.id);memories.set(selection.id,{count:(old?.count||0)+1,start:clock});
      }
    }
    const ordered=planes.filter(pl=>pl.valid).sort((a,b)=>b.depth-a.depth);
    function overlapsExhibit(pl,u,v,scale){
      const mask=masks[pl.j],guard=limit(.88+.045*scale,1.1,3.0);
      const du=guard/pl.iw,dv=guard/pl.ih;
      const at=(u,v)=>{
        if(pl.j===1&&frame>=0){
          const a=u*action.imageWidth-action.x,b=v*action.imageHeight-action.y;
          if(a>=0&&a<action.w&&b>=0&&b<action.h)return idAt(duelMask,frame%action.columns*action.w+a,Math.floor(frame/action.columns)*action.h+b);
        }
        return idAt(mask,u*mask.image.naturalWidth,v*mask.image.naturalHeight);
      };
      return at(u,v)||at(u-du,v)||at(u+du,v)||at(u,v-dv)||at(u,v+dv)||at(u-.7*du,v-.7*dv)||at(u+.7*du,v-.7*dv)||at(u-.7*du,v+.7*dv)||at(u+.7*du,v+.7*dv);
    }
    function hiddenByLand(point,leg){
      for(const pl of ordered){
        const u=(point.x-pl.left)/pl.iw,v=(point.y-pl.top)/pl.ih;
        if(u<0||v<0||u>=1||v>=1)continue;
        if(overviewMix>.35&&overlapsExhibit(pl,u,v,point.scale))return true;
        const map=depths[pl.j],value=idAt(map,u*map.image.naturalWidth,v*map.image.naturalHeight);
        if(!value){
          if(!map.pixels){const shell=silhouettes[pl.j];if(shell.pixels&&shell.pixels[4*(Math.floor(v*shell.height)*shell.width+Math.floor(u*shell.width))+3]>90)return true;}
          continue;
        }
        const z=(value-128)/7;
        const surfaceDepth=pl.depth+(u-.5)*pl.horizontal+(.5-v)*pl.vertical+z*pl.normal;
        if(point.depth>surfaceDepth+.10)return true;
        if(overviewMix>.35){
          const ownCourt=pl.j===leg&&point.u<.32||pl.j===leg+1&&point.u>.68;
          const y=pl.altitude+(.5-v)*pl.verticalHeight+z*pl.normalHeight;
          // At map scale only the clear departure / arrival apron can carry
          // the guide. Roofs, tree canopies and exhibits keep their silhouettes.
          if(!ownCourt||y>point.yWorld+.17||y<point.yWorld-1.24)return true;
        }
      }
      return false;
    }
    const visibleRoute=[];
    function portion(a,b,t){
      if(t===0)return a;if(t===1)return b;
      const u=t*a.depth/(b.depth*(1-t)+a.depth*t);
      return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),depth:mix(a.depth,b.depth,u),scale:mix(a.scale,b.scale,t),
        opacity:mix(a.opacity,b.opacity,u),along:mix(a.along,b.along,u),yWorld:mix(a.yWorld,b.yWorld,u),u:mix(a.u,b.u,u)};
    }
    function keepSpan(a,b,leg){const opacity=(a.opacity+b.opacity)*.5;if(opacity>.008)visibleRoute.push({a,b,from:a.along,to:b.along,scale:(a.scale+b.scale)*.5,opacity,leg});}
    for(let leg=0;leg<guides.length;leg++){
      let a=null;
      for(const sample of guides[leg]){
        const b=project(sample.point);b.along=sample.distance;b.yWorld=sample.point.y;b.u=sample.u;b.opacity=routeSampleOpacity(sample,leg,p);
        const pad=registration[sample.u<.5?leg:leg+1],lock=1-smooth(limit(Math.min(sample.u,1-sample.u)/.13,0,1));
        b.x+=pad.x*lock;b.y+=pad.y*lock;
        if(a&&a.depth>.35&&b.depth>.35){
          const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y);
          if(x1>=0&&x0<w&&y1>=0&&y0<h){
            const overIsland=ordered.some(pl=>x1>=pl.left&&x0<pl.left+pl.iw&&y1>=pl.top&&y0<pl.top+pl.ih);
            if(!overIsland)keepSpan(a,b,leg);
            else{
              const steps=Math.min(240,Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/1.6)));
              let start=null;
              for(let n=0;n<steps;n++){
                const hidden=hiddenByLand(portion(a,b,(n+.5)/steps),leg);
                if(!hidden&&!start)start=portion(a,b,n/steps);
                if(hidden&&start){keepSpan(start,portion(a,b,n/steps),leg);start=null;}
              }
              if(start)keepSpan(start,b,leg);
            }
          }
        }
        a=b;
      }
    }
    visibleProps.clear();
    for(const pl of ordered){
      drawIsland(pl);
      const pad=plateUV(pl.j,ports[pl.j]),pr=.66*pl.scale;
      if(ready(plates[pl.j])&&pr>1){
        const px=pl.left+pad.u*pl.iw,py=pl.top+pad.v*pl.ih,ry=pr*Math.sin(spaceProjections[pl.j].camera.el);
        const shine=.29+.36*Math.exp(-Math.abs(p-pl.j)*5.5);
        ctx.strokeStyle='rgba(180,240,239,'+shine+')';ctx.lineWidth=limit(pr*.068,.55,1.55);
        ctx.beginPath();ctx.ellipse(px,py,pr,ry,0,0,Math.PI*2);ctx.stroke();
        if(pr>3)for(let n=0;n<3;n++){ctx.beginPath();ctx.ellipse(px,py,pr*.80,ry*.80,0,n*2.09+.1,n*2.09+1.1);ctx.stroke();}
      }
      if(!ready(detail))continue;
      for(const [id,state] of memories){
        const prop=props[id];if(prop.stage!==pl.j||stage!==pl.j||travel)continue;
        const t=reduced?4:clock-state.start;
        const phase=t<.3?0:t<1.25?1:t<3.15?2:3;
        const j=((state.count-1)%(prop.places.length/4))*4+phase;
        const [sx,sy]=prop.places[j],[x,y,dw,dh]=prop.rect;
        visibleProps.set(id,{prop,j,sx,sy});
        ctx.drawImage(detail,sx,sy,dw,dh,pl.left+x*pl.iw/896,pl.top+y*pl.ih/720,dw*pl.iw/896,dh*pl.ih/720);
      }
    }
    drawRoute(ctx,visibleRoute,flowTime,reduced,overviewMix);
    if(stage===3&&!travel&&selection?.id==='projector'&&selection.memoryReel){
      const age=clock-choiceTime,slide=plates[Math.min(2,Math.floor(age/2.08))],pl=planes[3];
      if(ready(slide)){
        const screen=[[-4.845,5.87,-4.056],[2.485,5.87,-4.056],[-4.845,2.58,-4.056]].map(p=>plateUV(3,new Vector3(...p)));
        const [a,b,c]=screen;ctx.save();ctx.transform((b.u-a.u)*pl.iw,(b.v-a.v)*pl.ih,(c.u-a.u)*pl.iw,(c.v-a.v)*pl.ih,pl.left+a.u*pl.iw,pl.top+a.v*pl.ih);
        ctx.fillStyle='#13192c';ctx.fillRect(0,0,1,1);ctx.drawImage(slide,.08,-.01,.84,1.13);ctx.restore();
      }
    }
    const pl=planes[stage];marks=!travel&&pl.valid?spaceProjections[stage].objects.map(obj=>{
      const shown=visibleProps.get(obj.id),xy=shown?.prop.uvs?.[shown.j]||(frame>=0&&action.anchors[frame][obj.id]);
      const u=xy?xy[0]:obj.u,v=xy?xy[1]:obj.v;
      return {id:obj.id,x:rect.left+pl.left+u*pl.iw,y:rect.top+pl.top+v*pl.ih,u,v};
    }):[];
    if(selection&&ctx){const note=marks.find(m=>m.id===selection.id);if(note){
      const age=clock-choiceTime;if(age<.8&&!reduced){ctx.strokeStyle='rgba(251,223,181,'+(.75*(1-age/.8))+')';ctx.lineWidth=1.15;
        ctx.beginPath();ctx.arc(note.x-rect.left,note.y-rect.top,4+age*16,0,Math.PI*2);ctx.stroke();}
    }}
    const q=project(worldPos),groundStage=travel?onStage:stage,gpl=planes[groundStage];
    function physicalPoint(local,j){const uv=plateUV(j,local),pl=planes[j];return {x:pl.left+uv.u*pl.iw,y:pl.top+uv.v*pl.ih};}
    const pin=physicalPoint(groundPoint||ports[groundStage],groundStage);
    const lock=groundPoint?1:1-smooth(limit(Math.min(u,1-u)/.13,0,1));
    const px=registration[groundStage];
    const ax=groundPoint?pin.x:q.x+px.x*lock,ay=groundPoint?pin.y:q.y+px.y*lock;where={x:rect.left+ax,y:rect.top+ay};
    const height=limit(mix(q.scale,gpl.scale,lock)*1.82,mix(narrow?15:18,narrow?7:10,overviewMix),narrow?142:185);
    const walking=onWalk||poses[stage].path.length||clock-poses[stage].manualAt<.12;
    const outfit=poses[stage];const suitMix=airborne?smooth(run.suit):0;
    ctx.save();ctx.translate(ax,ay);
    if(suitMix<1&&ready(strip)){
      const fw=strip.naturalWidth/4,fh=strip.naturalHeight/4,frame=walking&&!reduced?1+Math.floor(onWalk?clock*5:outfit.stride*2)%3:0;
      const iw=height*.60;ctx.globalAlpha=1-suitMix;ctx.save();ctx.scale(outfit.facing,1);
      ctx.fillStyle='rgba(19,21,34,.33)';ctx.beginPath();ctx.ellipse(0,0,iw*.31,height*.033,0,0,Math.PI*2);ctx.fill();
      ctx.drawImage(strip,frame*fw,stage*fh,fw,fh,-iw/2,-height,iw,height);ctx.restore();
    }
    if(suitMix>0&&ready(suit)){
      const facing=project(sampleFlight(endpoints[i],endpoints[i+1],limit(u+.004,0,1))).x>=q.x?1:-1;
      const dh=height*(1+.09*run.coast),dw=dh*suit.naturalWidth/suit.naturalHeight;
      ctx.globalAlpha=suitMix;ctx.translate(0,-height*.46);ctx.scale(facing*travelSign,1);ctx.rotate(.08*Math.sin(clock*.62)*run.coast+.13*run.brake-.08*run.thrust);
      if(!reduced&&run.thrust>.06){
        const x=-dw*.165,y=-dh*.035,extent=dh*run.thrust*(.37+.045*Math.sin(clock*49));
        ctx.save();ctx.translate(x,y);ctx.rotate(.52);const flame=ctx.createLinearGradient(0,0,0,extent);
        flame.addColorStop(0,'rgba(223,251,255,.86)');flame.addColorStop(.32,'rgba(139,224,248,.55)');flame.addColorStop(1,'rgba(89,145,242,0)');
        ctx.fillStyle=flame;ctx.beginPath();ctx.moveTo(-dw*.019,0);ctx.lineTo(dw*.018,0);ctx.lineTo(0,extent);ctx.fill();ctx.restore();
      }
      ctx.drawImage(suit,-dw*.5,-dh*.5,dw,dh);
    }
    ctx.restore();return marks;
  }
  function pickIsland(x,y){
    if(travel||!rect)return null;
    const front=planes.filter(pl=>pl.valid).sort((a,b)=>a.depth-b.depth);
    for(const pl of front){
      const mask=silhouettes[pl.j],u=(x-rect.left-pl.left)/pl.iw,v=(y-rect.top-pl.top)/pl.ih;
      if(!mask.pixels||u<0||v<0||u>=1||v>=1)continue;
      const k=4*(Math.floor(v*mask.height)*mask.width+Math.floor(u*mask.width));
      if(mask.pixels[k+3]>45)return pl.j;
    }
    return null;
  }
  function pick(x,y,i=stage){
    const pl=planes[stage];if(travel||i!==stage||!pl?.valid)return null;
    if(overviewMix>.4){const hit=pickIsland(x,y);if(hit!==null&&hit!==stage)return null;}
    const u=(x-rect.left-pl.left)/pl.iw,v=(y-rect.top-pl.top)/pl.ih;if(u<0||v<0||u>=1||v>=1)return null;
    const mask=masks[i];let id=idAt(mask,u*mask.image.naturalWidth,v*mask.image.naturalHeight);
    if(i===1&&frame>=0){const a=u*action.imageWidth-action.x,b=v*action.imageHeight-action.y;
      if(a>=0&&a<action.w&&b>=0&&b<action.h)id=idAt(duelMask,(frame%action.columns)*action.w+a,Math.floor(frame/action.columns)*action.h+b);}
    if(detailMask.pixels){
      for(const {prop,sx,sy} of visibleProps.values()){
        const [left,top,width,height]=prop.rect,x=u*896-left,y=v*720-top;
        if(x>=0&&x<width&&y>=0&&y<height)id=idAt(detailMask,sx+x,sy+y);
      }
    }
    if(id)return spaceProjections[i].objects.find(obj=>obj.index===id)?.id||null;
    if(!mask.pixels)return marks.find(pt=>Math.hypot(pt.x-x,pt.y-y)<7)?.id||null;
    return null;
  }
  function destination(p,id){
    const state=poses[stage],path=surfaces[stage].route(state.p,p);if(!path.length)return false;
    state.path=path;state.target=id;state.arrived=null;return true;
  }
  function walkToObject(id){const surface=surfaces[stage],k=surface.visits[id];return !travel&&k!==undefined&&destination(surface.nodes[k],id);}
  function walkGround(x,y){
    const pl=planes[stage];if(travel||!pl?.valid)return false;
    let nearest=null,gap=Infinity;const s=surfaces[stage];
    for(const [a,b,r] of walks[stage].links){
      const lhs=s.nodes[a],rhs=s.nodes[b],pa=plateUV(stage,lhs),pb=plateUV(stage,rhs);
      const dx=(pb.u-pa.u)*pl.iw,dy=(pb.v-pa.v)*pl.ih,rx=x-rect.left-pl.left-pa.u*pl.iw,ry=y-rect.top-pl.top-pa.v*pl.ih;
      const t=limit((rx*dx+ry*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(rx-dx*t,ry-dy*t);
      if(d<gap&&d<Math.max(7,pl.scale*r+4)){gap=d;nearest=lhs.clone().lerp(rhs,t);}
    }
    return !!nearest&&destination(nearest,null);
  }
  function moveActor(dx,dz,dt=1/60){
    if(travel||(!dx&&!dz))return false;const state=poses[stage],az=spaceProjections[stage].camera.az;
    const step=limit(dt,0,.12)*3.1/Math.hypot(dx,dz),p=state.p,point=surfaces[stage].closest(p.x+step*(dx*Math.cos(az)+dz*Math.sin(az)),p.z+step*(dz*Math.cos(az)-dx*Math.sin(az)),p.y).p;
    const distance=p.distanceTo(point);if(distance<.0001)return false;
    p.copy(point);state.stride+=distance;state.manualAt=time;state.path=[];state.target=state.arrived=null;if(dx)state.facing=Math.sign(dx);return true;
  }
  function actorState(){const s=poses[stage],walking=!!s.path.length||time-s.manualAt<.12;return {stage,stageIndex:stage,x:s.p.x,y:s.p.y,z:s.p.z,screenX:where.x,screenY:where.y,worldX:worldPos.x,worldY:worldPos.y,worldZ:worldPos.z,moving:travel||walking,walking,travelling:airborne,traveling:airborne,targetId:s.target,arrivedId:s.arrived};}
  function settle(){
   poses.forEach((v,i)=>{v.p.copy(ports[i]);v.path=[];v.target=v.arrived=null;v.facing=1;v.manualAt=-100;});
   navPaths.length=0;
  }
  function journey(from,to){return planJourney(from,to,i=>routeToPad(i).reduce((sum,p,j,path)=>sum+(j?p.distanceTo(path[j-1]):0),0));}
  return {render,pick,pickIsland,walkToObject,walkGround,moveActor,actorState,settle,journey};
}
