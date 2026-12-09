import * as T from './three.module.min.js';
import {islandPositions} from './island-camera.js';
import {harbourPoint,harbourBearing} from './terrain.js';
const coastColors=[0xf3cf80,0x85ceff,0x78dfca,0xf3a77f];
const homes=islandPositions.map(p=>new T.Vector3(...p));
const harbour=(stage,side)=>new T.Vector3(...harbourPoint(stage,side)).add(homes[stage]);
const offset=(p,x,y,z)=>p.clone().add(new T.Vector3(x,y,z));

// Original world-space ribbons. Their endpoints come from the actual island perimeter.
export const channels=homes.slice(0,-1).map((home,i)=>{
 const a=harbour(i,-1),b=harbour(i+1,1),len=a.distanceTo(b);
 const [ax,az]=harbourBearing(i,-1),[bx,bz]=harbourBearing(i+1,1);
 let curve;
 if(Math.abs(b.x-a.x)<.45*Math.abs(b.z-a.z)){
   const m=a.clone().lerp(b,.52);m.x-=8;m.y+=4;
   curve=new T.CatmullRomCurve3([a,offset(a,ax*5,.62,az*5),offset(a,-12,1.55,.2),offset(a,-13,2.5,-9),m,offset(b,13,3,16),offset(b,bx*6,.84,bz*6),b],false,'centripetal');
 }else curve=new T.CubicBezierCurve3(a,offset(a,ax*len*.42,4.6,az*len*.42),offset(b,bx*len*.35,3.8,bz*len*.35),b);
 curve.arcLengthDivisions=256;curve.updateArcLengths();return curve;
});
    const ribbonVertex = `
 varying vec2 flow;
 void main(){flow=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
`, ribbonFragment = `
 uniform float clock;
 uniform float halo;
 uniform vec3 coast;
 uniform vec3 destination;
 uniform float distanceM;
 varying vec2 flow;
 void main(){
   float lane=abs(flow.y);
   vec3 tint=mix(coast,destination,smoothstep(.14,.91,flow.x/distanceM));
   float edge=1.-smoothstep(.65,.98,lane);
   // Three longitudinal filaments, a fixed series of engraved cross ties,
   // and long asymmetric pulses, all in world metres.
   float rail=exp(-pow(abs(lane-.68)/.115,2.));
   float center=exp(-pow(lane/.12,2.));
   float phase=fract((flow.x-clock*3.6)/6.4);
   float current=smoothstep(.04,.78,phase)*(1.-smoothstep(.78,.95,phase));
   float ties=(1.-smoothstep(.015,.12,abs(fract(flow.x/1.6)-.5)))*edge;
   vec3 hot=mix(tint,vec3(1.,.95,.80),.57);
   float trail=exp(-pow(abs(lane-.36)/.145,2.))*current;
   vec3 col=tint*(.25+.32*edge)+hot*(rail*(.72+.33*current)+center*.75+ties*.19+trail*.94);
   float alpha=clamp(.54*edge+.18+rail*.22+center*.18,0.,1.);
   if(halo>.5){
     col=tint*(.67+.42*current);
     alpha=.29*pow(max(0.,1.-lane),1.65);
   }
   gl_FragColor=vec4(col,alpha);
   #include <colorspace_fragment>
 }
`;

function ribbon(curve,width,lift){
 const pos=[],uv=[],index=[],pt=new T.Vector3(),tangent=new T.Vector3(),len=curve.getLength();
 for(let j=0;j<=144;j++){
   const u=j/144;curve.getPointAt(u,pt);curve.getTangentAt(u,tangent);
   const norm=width/Math.hypot(tangent.x,tangent.z);
   for(const side of [-1,1]){
    pos.push(pt.x-side*tangent.z*norm,pt.y+lift,pt.z+side*tangent.x*norm);uv.push(u*len,side);
   }
   const v=j*2;if(j<144)index.push(v,v+2,v+1,v+1,v+2,v+3);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);g.computeBoundingSphere();return g;
}

function fragments(parent){
 let seed=47;
 const rng=()=>((seed=Math.imul(48271,seed)%2147483647)>>>0)/4294967296;
 const dummy=new T.Object3D(),rock=new T.IcosahedronGeometry(1,0);
 for(const color of [0x3f4249,0x5c554e,0x394651]){
  const inst=new T.InstancedMesh(rock,new T.MeshStandardMaterial({color,roughness:.87,flatShading:true}),46);
  for(let j=0;j<46;j++){
   const i=j%3;
   dummy.position.copy(homes[i]).lerp(homes[i+1],.22+rng()*.56);
   dummy.position.add(new T.Vector3((j%2?1:-1)*(8+rng()*16),-7+rng()*10,-7+rng()*15));
   const r=.05+rng()**2*.52;dummy.scale.set(r*(.65+rng()),r*(.5+rng()),r);dummy.rotation.set(rng()*6,rng()*6,rng()*6);dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix);
  }
  inst.computeBoundingSphere();parent.add(inst);
 }
}
export function createTimeFlow(scene){
 const group=new T.Group();group.name='时间流';scene.add(group);fragments(group);
 const clock={value:0},work=new T.Object3D(),tangent=new T.Vector3(),front=new T.Vector3(0,0,1),lateral=new T.Vector3();
 const packets=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({toneMapped:false}),36);
 packets.instanceMatrix.setUsage(T.DynamicDrawUsage);packets.frustumCulled=false;group.add(packets);
 const rib=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:5400952,metalness:.56,roughness:.42});
 const paving=new T.MeshStandardMaterial({color:12103584,metalness:.3,roughness:.62});
 const white=new T.MeshBasicMaterial({color:16181714,toneMapped:false});
 const fittings=[[],[],[],[]],part=new T.Object3D();
 for(const [leg,curve] of channels.entries()){
  const coast=new T.Color(coastColors[leg]),destination=new T.Color(coastColors[leg+1]);
  for(const halo of [1,0]){
    const material=new T.ShaderMaterial({vertexShader:ribbonVertex,fragmentShader:ribbonFragment,transparent:true,depthWrite:false,side:T.DoubleSide,blending:halo?T.AdditiveBlending:T.NormalBlending,
      uniforms:{clock,coast:{value:coast},destination:{value:destination},distanceM:{value:curve.getLength()},halo:{value:halo}}});
    const mesh=new T.Mesh(ribbon(curve,halo?2.25:.77,halo?-.07:0),material);mesh.renderOrder=halo?0:1;group.add(mesh);
  }
  // Fixed shoreline lights terminate the guide. No moving platform.
  for(const [i,side] of [[leg,-1],[leg+1,1]]){
    const station=new T.Group(),[x,z]=harbourBearing(i,side);
    station.position.copy(harbour(i,side));station.rotation.y=-Math.atan2(z,x);

    const tint=new T.Color(coastColors[i]);
    station.updateMatrix();
    function bar(material,d,y,z,w,h,depth,tilt=0){
     part.position.set(-d,y,z);part.scale.set(w,h,depth);part.rotation.set(0,0,-tilt);part.updateMatrix();
     fittings[material].push([new T.Matrix4().multiplyMatrices(station.matrix,part.matrix),tint]);
    }
    bar(0,1.09,-.24,0,2.66,.34,1.64);bar(1,1.05,-.038,0,2.73,.082,1.52);
    for(const sign of [-1,1]){
      bar(0,1.93,-.55,sign*.54,1.3,.14,.13,.53);
      bar(0,.28,.45,sign*.78,.18,1.15,.17);bar(2,.27,.69,sign*.78,.195,.48,.185);
      bar(0,.29,1.05,sign*.78,.25,.12,.23);bar(2,1.16,.013,sign*.61,2.53,.039,.055);
      bar(0,1.89,.29,sign*.72,.89,.063,.065);
      for(const x of [1.51,2.27])bar(0,x,.15,sign*.72,.055,.3,.07);
    }
    for(let j=0;j<6;j++)bar(j%2?2:3,.18+j*.29,.012,0,.048,.02,.24);
  }
  for(let j=0;j<12;j++)packets.setColorAt(leg*12+j,coast.clone().lerp(new T.Color(0xfff2dc),.62));
 }
 for(const [index,material] of [metal,paving,new T.MeshBasicMaterial({toneMapped:false}),white].entries()){
   const list=fittings[index],batch=new T.InstancedMesh(rib,material,list.length);
   list.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);if(index===2)batch.setColorAt(i,color);});
   batch.computeBoundingSphere();batch.receiveShadow=index<2;batch.castShadow=index<2;group.add(batch);
 }
 function update(time){
   clock.value=time;
   for(const [i,c] of channels.entries())for(let j=0;j<12;j++){
    const u=((j+.28*(j%3))/12+time*(2.6+.65*(j%3))/c.getLength())%1;
    c.getPointAt(u,work.position);c.getTangentAt(u,tangent);lateral.set(-tangent.z,0,tangent.x).normalize();
    work.position.addScaledVector(lateral,(j%3-1)*.41);work.position.y+=.09;work.quaternion.setFromUnitVectors(front,tangent);
    work.scale.set(.09,.09,.22+.11*(j%3));work.updateMatrix();packets.setMatrixAt(i*12+j,work.matrix);
   }
   packets.instanceMatrix.needsUpdate=true;
 }
 update(0);return {group,update};
}
