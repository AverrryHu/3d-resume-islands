// Architectural neon is built in the same coordinates as the office shells.
// All signs, reflections and LED panels stay fixed to their host surfaces.
export function addCityLights(k,root,tower,relay,office){
 const T=k.THREE;
 const emission=hex=>new T.MeshBasicMaterial({color:hex,toneMapped:false});
 const cyan=emission(0x4ef3fb),magenta=emission(0xff428e),violet=emission(0x9362ff),ice=emission(0xccfcff),amber=emission(0xffb94b);
 const metal=new T.MeshStandardMaterial({color:0x152139,roughness:.41,metalness:.63});
 const size=96,rgba=new Uint8Array(size*size*4);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const r=Math.hypot((i+.5)/size-.5,(j+.5)/size-.5)*2,b=(j*size+i)*4;
  rgba[b]=rgba[b+1]=rgba[b+2]=255;rgba[b+3]=Math.round(255*Math.max(0,1-r)**2.5);
 }
 const grad=new T.DataTexture(rgba,size,size);grad.magFilter=grad.minFilter=T.LinearFilter;grad.needsUpdate=true;
 const quad=new T.PlaneGeometry(1,1);
 function wash(parent,x,y,z,w,h,mat,opacity,rot=0){
   const m=k.mesh(parent,quad,new T.MeshBasicMaterial({color:mat.color,map:grad,transparent:true,opacity,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide,depthWrite:false}),x,y,z);
   m.scale.set(w,h,1);m.rotation.y=rot;m.renderOrder=2;return m;
 }
 function blade(parent,x,y,z,w,h,mat,side=false){
  k.box(parent,x,y,z,side?.061:w,h,side?w:.061,mat);
  const tall=h>w,gw=tall?Math.max(.60,w*9):w*1.8,gh=tall?h*1.55:Math.max(.56,h*11);
  wash(parent,x+(side?.036:0),y,z+(side?0:.036),gw,gh,mat,.54,side?Math.PI/2:0);
 }
 // Reflected colour is strongest under the canopy and along the wet parapet.
 for(const [x,ink] of [[-3.65,cyan],[.3,magenta],[3.8,amber]]){
   const patch=wash(root,x,.956,1.38,3.55,2.22,ink,.36);patch.rotation.x=-Math.PI/2;
 }
 for(const side of [-1,1]){
  for(let i=0;i<12;i++)k.box(root,side*(.74+i*.39),.469,2.557,.245,.116,.043,(i%4===0?ice:side===-1?cyan:magenta));
  blade(root,side*3.023,.837,2.607,4.37,.044,side<0?cyan:magenta);
 }
 // Double-height signs with recessed frames, vent slots and legible lettering.
 function enamel(parent,x,y,z,w,h,color,ink,lines,angle=0){
   const sign=new T.Group();parent.add(sign);sign.position.set(x,y,z);sign.rotation.y=angle;
   k.box(sign,0,0,0,w+.095,h+.112,.145,metal);
   const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);
   const g=c.getContext('2d'),H=c.height;g.fillStyle='#0a1021';g.fillRect(0,0,256,H);
   const l=g.createLinearGradient(0,0,255,H);l.addColorStop(0,ink+'50');l.addColorStop(1,ink+'08');g.fillStyle=l;g.fillRect(0,0,256,H);
   g.strokeStyle=ink;g.lineWidth=7;g.strokeRect(8,8,240,H-16);
   g.fillStyle=ink;for(let i=0;i<12;i++)g.fillRect(22+i*18,22,9,14);
   g.textAlign='center';g.textBaseline='middle';g.shadowColor=ink;g.shadowBlur=19;
   g.font='900 '+Math.min(186,Math.floor((H-68)/lines.length*.89))+'px "Arial Black","PingFang SC","Heiti SC",sans-serif';
   lines.forEach((line,j)=>{g.fillStyle='#fff2ff';g.fillText(line,128,44+(j+.5)*(H-76)/lines.length,208)});
   g.shadowBlur=0;g.fillStyle=ink;g.fillRect(22,H-29,212,7);
   g.fillStyle='#100b252f';for(let i=0;i<H;i+=7)g.fillRect(12,i,232,2);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const m=k.mesh(sign,quad,new T.MeshBasicMaterial({map,toneMapped:false}),0,0,.078);
   m.scale.set(w,h,1);wash(sign,0,0,.086,w*2.9,h*1.57,color,.41);
 }
 enamel(office,-3.83,5.59,-.398,.87,2.87,cyan,'#0ce8f2',['P','M'],.24);
 enamel(tower,.52,6.83,.944,.80,2.12,magenta,'#ff217f',['上','线'],.29);
 blade(tower,-1.064,4.77,.851,.078,5.42,magenta);
 blade(tower,1.075,4.26,-.555,.066,4.75,violet,true);
 blade(tower,-.28,7.48,.68,1.73,.079,magenta);
 blade(tower,-.754,8.17,.598,.089,.97,ice);
 blade(tower,.328,7.99,.598,.062,.66,magenta);
 for(let i=0;i<6;i++)blade(tower,-.297,4.11+i*.412,.752,1.24,(i&1)?.028:.054,i===4?ice:violet);
 blade(office,-2.92,7.25,-.609,2.58,.088,cyan);
 blade(office,-1.633,5.038,-.555,.073,4.49,cyan);
 blade(office,-1.578,7.229,-1.85,2.228,.083,cyan,true);
 for(let i=0;i<3;i++)blade(office,2.837,3.28+i*.486,.229,3.79,.076,i===2?magenta:violet);
 for(let j=0;j<4;j++)blade(relay,.01,2.50+j*.44,.78,1.72,.078,j===3?ice:violet);
 // A suspended light sculpture crowns the west tower, driven by the city clock.
 const beacon=k.dynamic(new T.Group());root.add(beacon);beacon.position.set(-2.5,7.34,-3.27);
 for(const [radius,wire,ink,angle] of [[.91,.027,cyan,-.23],[.80,.017,ice,.17],[.63,.028,cyan,.47]]){
  const loop=k.mesh(beacon,new T.TorusGeometry(radius,wire,6,54),ink);
  loop.rotation.x=1.25;loop.rotation.y=angle;
 }
 k.ball(beacon,0,0,0,.105,.105,.105,ice);wash(beacon,0,0,0,2.89,1.68,cyan,.57);
 const scan=k.dynamic(new T.Group());tower.add(scan);
 k.box(scan,-.22,0,.86,1.41,.046,.012,ice);wash(scan,-.22,.023,.882,2.3,.75,magenta,.72);
 const stageLights=[];
 for(const [x,color] of [[-3.45,0x05e3ff],[3.53,0xff238c]]){
   const lamp=new T.PointLight(color,4.7,6.55,1.9);lamp.position.set(x,2.59,-.7);root.add(lamp);stageLights.push(lamp);
 }
 k.ambient(t=>{
  beacon.rotation.y=t*.50;beacon.position.y=7.36+.09*Math.sin(t*1.29);
  scan.position.y=4.22+2.17*(.5-.5*Math.cos(t*1.44));
  stageLights.forEach((m,i)=>m.intensity=5.3+.95*Math.sin(t*.9+i*3));
 });
}
