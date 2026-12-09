import {drawMarquee} from './studio-art.js';
import {screenKey,studioObjects,channels} from './studio-catalog.js';
import {installMonitors} from './studio-rack.js';
import {asset} from './stories.js';

const setOffsetZ = -1.45;

// Heights follow the lower quay, the timber soundstage, then the projecting-room stairs.
export const creatorWalk={
  points:[[-.35,.49,5.65],[-.35,.96,4.70],[-.35,1.64,3.34],[-.54,1.64,2.99],
    [-.70,1.64,1.35],[-1.75,1.64,1.90],[.15,1.64,1.92],[-.38,1.64,.40],
    [1.00,1.64,.40],[2.76,1.64,.40],[2.91,1.70,.62],[3.54,2.18,.93],
    [4.20,2.72,1.24],[4.58,2.72,1.20],[-1.52,.49,5.65],[1.89,.49,5.65]].map(([x,y,z])=>[x,y,z+setOffsetZ]),
  links:[[0,1,.28],[1,2,.28],[2,3,.28],[3,4,.32],[4,5,.26],[4,6,.26],[4,7,.28],
    [7,8,.27],[8,9,.27],[9,10,.25],[10,11,.25],[11,12,.25],[12,13,.24],[0,14,.22],[0,15,.22]],
  spawn:0,visits:{camera:5,slate:6,projector:13,[screenKey]:7,...Object.fromEntries(channels.map(c=>[c.id,5]))}
};

/* An upper projecting room overlooks the terraced working stage and the film-supply wharf. */
export function buildCreator(k) {
  const T=k.THREE, base=new T.Group(), stageLift=1.32, root=new T.Group();
  base.position.z=setOffsetZ; k.group.add(base);
  function landmark(id,[x,y,z],run){k.landmark?.(id,[x,y,z+setOffsetZ],run);}
  root.position.y=stageLift;root.name='Raised soundstage';base.add(root);
  const ambientLamps=[];
  const b=k.box, c=k.cylinder, mesh=k.mesh;
  const finishes=new Map();
  function finish(color,surface,emission=0){
    const key=color+surface+emission;
    if(!finishes.has(key)){
      const metal=surface==='metal';
      const mat=new T.MeshStandardMaterial({color,roughness:metal?.49:surface==='glass'?.22:.84,metalness:metal?.51:.03});
      if(emission){mat.emissive.set(color);mat.emissiveIntensity=emission;}
      mat.userData.surface=surface; finishes.set(key,mat);
    }
    return finishes.get(key);
  }
  const iron=finish('#283337','metal'), ironEdge=finish('#536568','metal'), black=finish('#191f21','metal');
  const galv=finish('#899495','metal'), brass=finish('#ae8251','metal'), copper=finish('#ac6847','metal');
  const ivory=finish('#d0bfa0','stone'), slab=finish('#6c6d67','stone'), pale=finish('#c0b198','stone');
  const amber=finish('#f4bd75','glass',.95), lens=finish('#719ca2','glass',.14);
  const rubber=finish('#242724','stone'), red=finish('#984b40','metal'), maroon=finish('#643e38','metal');
  const wood=['#9b7453','#846249','#916b4f','#a07759','#846652'].map(t=>finish(t,'wood'));
  function group(parent,x=0,y=0,z=0,turn=0){
    const g=new T.Group();g.position.set(x,y,z);g.rotation.y=turn;parent.add(g);return g;
  }
  function dynamic(object){
    object.traverse(n=>{n.userData.dynamic=true;n.userData.keep=true;});
    return object;
  }
  function rod(parent,a,bv,radius,mat,segments=7){
    const start=new T.Vector3(...a), d=new T.Vector3(...bv).sub(start);
    const mid=start.addScaledVector(d,.5), beam=c(parent,mid.x,mid.y,mid.z,radius,radius,d.length(),mat,segments);
    beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return beam;
  }
  function coil(parent,x,y,z,r,mat,radius=.025){
    const ring=mesh(parent,new T.TorusGeometry(r,radius,5,26),mat,x,y,z);
    ring.rotation.x=Math.PI/2;return ring;
  }
  function path(parent,points,thickness,mat){
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    return mesh(parent,new T.TubeGeometry(curve,Math.max(14,points.length*4),thickness,5,false),mat);
  }
  function frontCylinder(parent,x,y,z,front,back,depth,mat,segments=18){
    const part=c(parent,x,y,z,front,back,depth,mat,segments);
    part.rotation.x=-Math.PI/2;return part;
  }
  function axial(parent,x,y,z,r,d,mat,segments=18){
    const part=c(parent,x,y,z,r,r,d,mat,segments);part.rotation.z=Math.PI/2;return part;
  }
  function panelShape(parent,points,z,mat){
    const shape=new T.Shape();
    points.forEach(([x,y],i)=> i?shape.lineTo(x,y):shape.moveTo(x,y));
    shape.closePath();return mesh(parent,new T.ShapeGeometry(shape),mat,0,0,z);
  }

  // Foundation and lapped planks; the dark reveal below reads as a raised working deck.
  b(root,-.14,.09,-.14,12.51,.18,6.67,slab);
  b(root,-.14,.225,-.14,12.53,.11,6.61,iron);
  for(let i=0;i<31;i++){
    const x=-6.18+i*.40;
    b(root,x,.296,-.13,.385,.045,6.61,wood[(i*7+i%3)%wood.length]);
    const joint=-1.76+(i*11%23)*.17;
    b(root,x,.321,joint,.379,.011,.016,iron);
  }
  b(root,-.13,.24,3.18,12.56,.20,.14,wood[1]);
  for(const x of [-5.77,-3.80,-1.84,.14,2.10,4.07,5.76]){
    b(root,x,.18,3.26,.15,.16,.028,ironEdge);
  }

  const groundY=.32;

  // The middle level is a quay warehouse. Brick arches expose a real recess down
  // to water level, instead of a dark stripe under an otherwise floating deck.
  const brick=finish('#885b49','brick'), faceBrick=finish('#b37a59','brick'), archStone=finish('#b89a76','stone');
  const wallBase=.045, pierZ=3.17, archCenters=[-5.25,-3.18,-1.11,.96,3.03,5.10];
  b(base,-.10,.91,-.17,12.18,.79,6.42,brick);
  b(base,-.10,.24,-.89,12.14,.56,4.82,slab);
  b(base,-.10,1.25,pierZ,12.39,.16,.35,archStone);
  for(const x of archCenters){
    const shape=new T.Shape(),rw=1.03,r=.71,spring=.46;
    shape.moveTo(-rw,0);shape.lineTo(-rw,1.14);shape.lineTo(rw,1.14);shape.lineTo(rw,0);shape.lineTo(r,0);shape.lineTo(r,spring);
    for(let j=1;j<=16;j++){const a=Math.PI*j/16;shape.lineTo(r*Math.cos(a),spring+r*.78*Math.sin(a));}
    shape.lineTo(-r,0);shape.closePath();
    mesh(base,new T.ExtrudeGeometry(shape,{depth:.30,bevelEnabled:false}),brick,x,wallBase,pierZ-.19);
    for(let j=0;j<10;j++){
      const a=Math.PI*j/10+.012,d=Math.PI*(j+1)/10-.012;
      const wedge=panelShape(base,[[x+r*Math.cos(a),spring+wallBase+r*.78*Math.sin(a)],
        [x+(r+.15)*Math.cos(a),spring+wallBase+(r+.15)*.78*Math.sin(a)],
        [x+(r+.15)*Math.cos(d),spring+wallBase+(r+.15)*.78*Math.sin(d)],
        [x+r*Math.cos(d),spring+wallBase+r*.78*Math.sin(d)]],pierZ+.122,j%3?faceBrick:archStone);
      wedge.name='Quay arch brick';
    }
    for(const side of [-1,1])for(let row=0;row<3;row++) b(base,x+side*.77,.10+row*.15,pierZ+.13,.15,.12,.025,faceBrick);
  }
  // Low section: the curved water basin is bounded by a real dressed-stone quay.
  const waterPoly=[[-5.90,3.30],[4.76,3.30],[5.22,3.63],[4.88,4.33],[3.75,5.12],[2.20,5.39],[-2.01,5.39],[-4.17,5.28],[-5.62,4.89],[-6.00,4.12]];
  const basin=new T.Shape();waterPoly.forEach(([x,z],i)=>i?basin.lineTo(x,-z):basin.moveTo(x,-z));basin.closePath();
  const waterMaterial=new T.MeshStandardMaterial({color:'#236267',metalness:.22,roughness:.21,side:T.DoubleSide,emissive:'#174247',emissiveIntensity:.17});
  waterMaterial.userData.surface='water';
  const river=mesh(base,new T.ShapeGeometry(basin),waterMaterial,0,.375,0);
  river.rotation.x=-Math.PI/2;
  for(let i=2;i<waterPoly.length;i++){
    const [x1,z1]=waterPoly[i-1],[x2,z2]=waterPoly[i],len=Math.hypot(x2-x1,z2-z1);
    const edging=b(base,(x1+x2)/2,.31,(z1+z2)/2,len,.26,.16,archStone);
    edging.rotation.y=-Math.atan2(z2-z1,x2-x1);
  }
  // The landing carries the film cases along the lower level to a timber gangway.
  b(base,-.05,.42,5.64,5.72,.144,.60,wood[0]);b(base,-.05,.32,5.91,5.75,.17,.135,iron);
  for(let i=0;i<20;i++)b(base,-2.75+i*.285,.495,5.64,.014,.009,.57,wood[1]);
  for(const x of [-2.83,-1.85,-.94,.67,1.60,2.70]){
    c(base,x,.23,5.89,.082,.105,.72,wood[1],10);
    c(base,x,.60,5.89,.088,.090,.032,galv,10);
  }
  function stairs(parent,start,end,width,count){
    const [ax,ay,az]=start,[bx,by,bz]=end,dx=bx-ax,dz=bz-az,dist=Math.hypot(dx,dz);
    const dirX=dx/dist,dirZ=dz/dist,nx=dirZ,nz=-dirX,ang=Math.atan2(dx,dz);
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,topY=ay+(by-ay)*(i+1)/count,x=ax+dx*t,z=az+dz*t;
      const tread=b(parent,x,topY-.056,z,width,.112,dist/count+.020,i%3?wood[1]:wood[3]);tread.rotation.y=ang;
      const nosing=b(parent,x-dirX*dist/(2*count),topY+.002,z-dirZ*dist/(2*count),width,.015,.022,brass);nosing.rotation.y=ang;
    }
    for(const sign of [-1,1]){
      const ox=sign*(width*.5-.05)*nx,oz=sign*(width*.5-.05)*nz;
      rod(parent,[ax+ox,ay-.10,az+oz],[bx+ox,by-.10,bz+oz],.071,ironEdge,6);
      rod(parent,[ax+ox,ay+.69,az+oz],[bx+ox,by+.69,bz+oz],.041,iron,8);
      for(const t of [0,.5,1])rod(parent,[ax+dx*t+ox,ay+(by-ay)*t-.04,az+dz*t+oz],[ax+dx*t+ox,ay+(by-ay)*t+.69,az+dz*t+oz],.033,ironEdge,7);
    }
  }
  stairs(base,[-.35,.49,5.51],[-.35,1.64,3.28],1.37,10);
  b(base,-.35,1.535,3.27,1.43,.21,.35,wood[0]);
  // A loaded inland launch nudges its fenders against the quay. Its prow and stern
  // are lofted from two cross sections so the undercut hull catches the reflection.
  const launch=group(base,-3.64,.388,4.33,-.13);
  const upper=[[-1.64,-.29],[-1.18,-.54],[.82,-.50],[1.56,-.25],[1.86,.00],[1.53,.25],[.82,.48],[-1.18,.49],[-1.64,.33]];
  const vertices=[],tri=(a,b,c)=>vertices.push(...a,...b,...c);
  const floor=(q)=>[q[0]*.84,-.13,q[1]*.58], rail=(q)=>[q[0],.26,q[1]];
  for(let i=0;i<upper.length;i++){
    const a=upper[i],q=upper[(i+1)%upper.length];tri(floor(a),rail(q),rail(a));tri(floor(a),floor(q),rail(q));tri([0,.26,0],rail(a),rail(q));
  }
  const hull=new T.BufferGeometry();hull.setAttribute('position',new T.Float32BufferAttribute(vertices,3));hull.computeVertexNormals();
  const enamel=finish('#355956','metal');enamel.side=T.DoubleSide;mesh(launch,hull,enamel);
  for(let i=0;i<upper.length;i++){
    const a=upper[i],d=upper[(i+1)%upper.length];rod(launch,[a[0],.271,a[1]],[d[0],.271,d[1]],.032,ivory,6);
  }
  b(launch,-.83,.45,-.028,.82,.38,.61,finish('#c7a27a','wood'));
  b(launch,-.85,.73,-.028,.98,.09,.74,iron);
  for(const z of [-.349,.289]){b(launch,-.85,.55,z,.65,.18,.021,lens);b(launch,-.83,.55,z,.034,.195,.031,ivory);}
  c(launch,-1.29,.58,-.13,.048,.057,.38,iron,10);c(launch,-1.29,.791,-.13,.073,.072,.048,rubber,10);
  for(const [x,z] of [[.13,-.22],[.55,-.12],[.28,.18],[.60,.21]]){
    const g=group(launch,x,.28,z,.04*x);b(g,0,.135,0,.40,.27,.29,iron);b(g,0,.284,0,.412,.037,.303,galv);
    for(const kx of [-.13,.13])b(g,kx,.12,.151,.032,.22,.019,brass);
  }
  for(const x of [-1.05,.27,1.17]){
    const f=mesh(launch,new T.TorusGeometry(.103,.037,6,12),rubber,x,.125,.50);f.rotation.z=.15;
  }
  dynamic(launch);
  // Cantilever hoist and a film can in its sling identify the dock's purpose.
  const hoist=group(base,-5.07,.42,5.00);
  b(hoist,0,.065,0,.39,.13,.44,slab);c(hoist,0,.78,0,.063,.11,1.41,ironEdge,10);
  rod(hoist,[0,1.49,0],[.92,1.49,-.15],.048,ironEdge,6);
  rod(hoist,[0,.96,0],[.86,1.49,-.14],.027,brass,6);
  const sling=group(hoist,.89,.99,-.15),lineLift=c(sling,0,.22,0,.012,.012,.52,black,5);
  c(sling,0,-.13,0,.165,.17,.21,galv,18);c(sling,0,-.016,0,.179,.18,.04,black,18);
  dynamic(sling);
  // Haze and specular streaks drift independently of the exhibit controls.
  let waterSeed=19247;
  const wr=()=>((waterSeed=Math.imul(1664525,waterSeed)+1013904223>>>0)/4294967296);
  const ripples=Array.from({length:64},()=>({x:-5.37+wr()*9.92,z:3.61+wr()*1.49,a:wr()*Math.PI*2,len:.04+wr()*.27,rate:.47+wr()*.44}));
  const wavePositions=new Float32Array(ripples.length*6),waveGeo=new T.BufferGeometry();
  const waveAttr=new T.BufferAttribute(wavePositions,3);waveAttr.setUsage(T.DynamicDrawUsage);waveGeo.setAttribute('position',waveAttr);
  const wave=new T.LineSegments(waveGeo,new T.LineBasicMaterial({color:'#b0ccba',transparent:true,opacity:.44,depthWrite:false}));
  wave.frustumCulled=false;wave.userData.dynamic=true;base.add(wave);
  function updateWharf(time){
    launch.position.y=.405+Math.sin(time*.91)*.062;
    launch.position.x=-3.64+Math.sin(time*.31)*.23;launch.rotation.z=Math.sin(time*.87)*.025;launch.rotation.x=Math.sin(time*.74)*.041;
    sling.position.y=1.02+Math.sin(time*.88)*.16;lineLift.scale.y=1.04-Math.sin(time*.88)*.24;
    ripples.forEach((v,i)=>{
      const phase=v.a+time*v.rate,x=v.x+.11*Math.sin(phase),z=v.z+.045*Math.cos(phase*.8);
      const stretch=v.len*(.63+.34*Math.cos(phase*1.23));
      waveAttr.setXYZ(i*2,x-stretch,.399,z);waveAttr.setXYZ(i*2+1,x+stretch,.399,z+.022*Math.sin(phase));
    });
    waveAttr.needsUpdate=true;
  }
  updateWharf(0);

  // Backdrop frame and scarfed steel pipe truss. The braces have real depth.
  function tripodColumn(x,z,height){
    b(root,x,groundY+.055,z,.61,.11,.60,ironEdge);
    const legs=[[-.13,-.11],[.13,-.11],[0,.14]];
    for(const [dx,dz] of legs) rod(root,[x+dx,groundY+.1,z+dz],[x+dx,height,z+dz],.045,ironEdge);
    for(let i=0;i<6;i++){
      const lo=groundY+.12+i*(height-groundY-.14)/6,hi=lo+(height-groundY-.14)/6;
      for(let j=0;j<3;j++){
        const a=legs[j],e=legs[(j+1)%3];
        rod(root,[x+a[0],lo,z+a[1]],[x+e[0],hi,z+e[1]],.022,galv);
      }
    }
  }
  function truss(aX,bX,y,z){
    const bars=[[0,-.15],[0,.15],[.26,0]];
    for(const [dy,dz] of bars) rod(root,[aX,y+dy,z+dz],[bX,y+dy,z+dz],.052,ironEdge);
    for(let i=0;i<14;i++){
      const left=aX+i*(bX-aX)/14,right=left+(bX-aX)/14;
      for(const side of [-1,1]){
        const a=[left,y,z+side*.15],d=[right,y+.26,z];
        rod(root,i%2?a:[left,y+.26,z],i%2?d:[right,y,z+side*.15],.023,galv);
      }
    }
  }
  const leftPost=-5.87,rightPost=3.53,backZ=-2.92,lightHeight=5.46;
  for(const x of [leftPost,rightPost]){
    tripodColumn(x,backZ,lightHeight+.20);
    b(root,x,.48,backZ+.32,.79,.30,.93,slab);
    rod(root,[x,.61,backZ+.67],[x,2.4,backZ+.1],.045,ironEdge);
  }
  truss(leftPost,rightPost,lightHeight,backZ);
  path(root,[[leftPost,1,backZ],[leftPost,4.8,backZ],[leftPost+.23,5.59,backZ],[-2.87,5.4,backZ],[-.2,5.47,backZ],[rightPost,5.56,backZ],[rightPost,.54,backZ]],.028,rubber);
  // Stretched canvas, tensioning eyelets, perimeter lacing, and a narrow black matte.
  const screen=group(root,-1.18,1.18,-2.73);
  const sw=7.48,sh=3.45;
  k.hit(screenKey,screen);
  k.landmark(screenKey,studioObjects[0].p,()=>{});
  // The marquee is attached to the fixed truss. The wash falls on the wooden set.
  const warmBulb=new T.MeshBasicMaterial({color:0xffdd9e,toneMapped:false});
  for(let j=0;j<17;j++){
   const x=-3.75+j*.469,h=3.93-.132*Math.sin(j/16*Math.PI);
   b(screen,x,h+.05,.087,.041,.100,.045,black);
   k.ball(screen,x,h-.023,.090,.043,.061,.043,warmBulb);
  }
  const cablePoints=Array.from({length:17},(_,j)=>[-3.75+j*.469,4.03-.132*Math.sin(j/16*Math.PI),.087]);
  for(let j=1;j<17;j++)rod(screen,cablePoints[j-1],cablePoints[j],.011,ironEdge);
  const keyWash=new T.PointLight(0xffbc72,4.7,5.3,1.91);keyWash.position.set(-3.54,3.55,1.07);root.add(keyWash);

  b(screen,0,sh*.5,-.045,sw+.26,sh+.29,.17,black);
  b(screen,0,sh*.5,.037,sw+.12,sh+.14,.085,ivory);
  b(screen,0,sh*.5,.09,sw,sh,.05,black);
  for(const side of [-1,1]){
    const x=side*(sw/2+.12);
    for(let i=0;i<=8;i++){
      const y=i*sh/8;
      rod(screen,[x,y,-.034],[x+side*.25,y+.09,-.15],.014,pale,5);
    }
  }
  function makeFilm(){
    if(typeof document==='undefined')return null;
    let film,back,ctx,bg;
    try{
      film=document.createElement('canvas');back=document.createElement('canvas');
      film.width=back.width=860;film.height=back.height=388;
      ctx=film.getContext('2d');bg=back.getContext('2d');
    }catch{return null;}
    if(!ctx||!bg)return null;
    const W=film.width,H=film.height,horizon=231;
    const sky=bg.createLinearGradient(0,0,0,horizon);
    sky.addColorStop(0,'#39464f');sky.addColorStop(.48,'#b08179');sky.addColorStop(.85,'#e5a373');sky.addColorStop(1,'#edb68b');bg.fillStyle=sky;bg.fillRect(0,0,W,horizon+4);
    const sunGlow=bg.createRadialGradient(178,137,3,178,137,96);
    sunGlow.addColorStop(0,'rgba(255,214,140,.72)');sunGlow.addColorStop(1,'rgba(255,214,140,0)');
    bg.fillStyle=sunGlow;bg.fillRect(74,34,210,205);
    bg.fillStyle='#ffcf91';bg.beginPath();bg.arc(178,140,33,0,Math.PI*2);bg.fill();
    let seed=8649;const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    // Layers of hazed roofs lead the eye to the recognisable angular river skyline.
    for(let layer=0;layer<3;layer++){
      bg.fillStyle=['#aa8b82','#927c75','#735f60'][layer];
      let x=-15;
      while(x<W){const w=9+22*random(),h=4+random()*(17+layer*7),y=horizon-h-9+layer*2;
        bg.fillRect(x,y,w,horizon-y+2); if(random()>.70)bg.fillRect(x+w*.43,y-6,w*.16,8);x+=w+random()*6;}
    }
    const silhouette='#38505a';
    function polygon(points,fill,context=bg){context.fillStyle=fill;context.beginPath();points.forEach(([x,y],i)=>i?context.lineTo(x,y):context.moveTo(x,y));context.closePath();context.fill();}
    for(let x=-6;x<W;){
      const w=8+random()*21,h=10+random()*32,y=horizon-h;
      bg.fillStyle= random()>.6?'#48585d':silhouette;bg.fillRect(x,y,w,h+3);
      if(random()>.4){bg.fillRect(x+w*.19,y-4,w*.65,6);}
      if(random()>.30){bg.fillStyle='#b19b80';for(let j=y+5;j<horizon-3;j+=7)for(let h=x+4;h<x+w-1;h+=5)if(random()>.62) bg.fillRect(h,j,1.4,2);}
      x+=w+2;
    }
    // Oriental Pearl, the tiered Jin Mao and the two newer towers at the bend.
    bg.strokeStyle=silhouette;bg.lineWidth=2;bg.beginPath();bg.moveTo(384,62);bg.lineTo(384,219);bg.stroke();
    polygon([[370,231],[380,156],[387,156],[397,231]],silhouette);
    for(const [y,r] of [[163,12],[112,7],[85,3.8]]){bg.fillStyle=silhouette;bg.beginPath();bg.arc(384,y,r,0,Math.PI*2);bg.fill();}
    polygon([[482,231],[482,160],[485,160],[485,145],[489,145],[489,127],[492,127],[492,113],[494,113],[495,97],[497,113],[500,113],[500,126],[503,126],[503,145],[507,145],[507,160],[512,160],[512,231]],silhouette);
    polygon([[537,231],[539,86],[545,78],[560,80],[558,231]],silhouette);
    polygon([[542,93],[554,91],[550,103],[543,104]],'#b48775');
    polygon([[574,231],[579,102],[584,73],[590,54],[595,47],[606,52],[608,54],[605,70],[603,131],[605,231]],silhouette);
    bg.strokeStyle='#6d7876';bg.lineWidth=1.6;bg.beginPath();bg.moveTo(581,207);bg.bezierCurveTo(606,137,586,89,603,57);bg.stroke();
    const river=bg.createLinearGradient(0,horizon,0,H);river.addColorStop(0,'#b98776');river.addColorStop(.40,'#697b83');river.addColorStop(1,'#334f61');
    bg.fillStyle=river;bg.fillRect(0,horizon,W,H-horizon);
    for(let i=0;i<520;i++){
      const y=horizon+random()*(H-horizon),d=(y-horizon)/(H-horizon);
      bg.fillStyle='rgba(201,187,166,'+(.05+random()*.18)+')';
      bg.fillRect(random()*W,y,2+random()*(8+15*d),.7+random()*.6);
    }
    for(let i=0;i<99;i++){const y=horizon+random()*106,dist=(y-horizon)/130;
      bg.fillStyle='rgba(247,177,127,'+(.12+random()*.28)+')';bg.fillRect(178+(random()-.5)*(15+dist*160),y,2+random()*30,1.2);}
    const tex=new T.CanvasTexture(film);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;
    const mat=new T.MeshBasicMaterial({map:tex,color:0xffffff,toneMapped:false});
    const frame=dynamic(mesh(screen,new T.PlaneGeometry(sw-.15,sh-.16,32,15),mat,0,sh*.50,.124));
    frame.castShadow=false;
    const grain=bg.createImageData(96,60);
    for(let i=0;i<grain.data.length;i+=4){grain.data[i]=grain.data[i+1]=grain.data[i+2]=random()>.5?30:241;grain.data[i+3]=Math.floor(random()*16);}
    const grainCan=document.createElement('canvas');grainCan.width=96;grainCan.height=60;grainCan.getContext('2d').putImageData(grain,0,0);
    const pattern=ctx.createPattern(grainCan,'repeat');
    const draw=(time,programme=true)=>{
      ctx.save();
      ctx.drawImage(back,0,0);
      // Small ferry and trailing wake move through the lit band of river.
      const x=((time*9.5+229)%(W+120))-60, y=282+Math.sin(time*.64)*.8;
      ctx.fillStyle='rgba(225,194,154,.73)';ctx.fillRect(x-32,y+4,58,1.3);ctx.fillRect(x-20,y+7,37,1);
      polygon([[x,y],[x+48,y],[x+41,y+5],[x+6,y+5]],'#2f4550',ctx);
      ctx.fillStyle='#b0aba1';ctx.fillRect(x+8,y-5,30,5);ctx.fillStyle='#454e52';ctx.fillRect(x+11,y-9,17,3);
      for(let i=0;i<4;i++){ctx.fillStyle='#495d60';ctx.fillRect(x+12+i*6,y-4,4,2);}
      // Distant birds and moving speculars make projection readable even when viewed obliquely.
      ctx.strokeStyle='rgba(41,50,52,.73)';ctx.lineWidth=1.6;
      for(let n=0;n<5;n++){const bx=(246+n*13+time*(2+n*.21))%W,by=90+(n%3)*6+Math.sin(time*.5+n)*2;ctx.beginPath();ctx.moveTo(bx-3.2,by-1);ctx.quadraticCurveTo(bx-1,by-2.4,bx,by);ctx.quadraticCurveTo(bx+1.8,by-2.3,bx+3.3,by-1);ctx.stroke();}
      for(let n=0;n<24;n++){const sy=240+(n*37%111);ctx.fillStyle='rgba(249,198,142,'+(.08+.10*(1+Math.sin(time*1.3+n)))+')';ctx.fillRect(158+(n*23%64)+Math.sin(time+n)*4,sy,6+(n*7%18),1);}
      if(pattern){ctx.translate((Math.trunc(time*12)*7)%96,0);ctx.fillStyle=pattern;ctx.fillRect(-96,0,W+96,H);}
      if(programme)drawMarquee(ctx,W,H,time);
      ctx.restore();tex.needsUpdate=true;
    };
    const slides=[], palette=[['#263f48','#bd8261'],['#243d5a','#8b7eab'],['#233d46','#a97763']];
    const titles=['HONG KONG','TECH CAMPUS','SHANGHAI'];
    let loading=false,settled=0;
    function loadSlides(){
      if(loading)return;loading=true;
      for(let i=0;i<3;i++){
        const img=document.createElement('img');
        img.onload=()=>{slides[i]=img;settled++;};
        img.onerror=()=>{slides[i]=null;settled++;};
        img.src=asset('island-'+i);
      }
    }
    function drawReel(sec,reduced){
      loadSlides();
      const n=Math.min(2,Math.floor(sec/2.08)),local=sec-n*2.08;
      const ready=settled===3;
      function shot(i,t,alpha){
        ctx.save();ctx.globalAlpha=alpha;
        const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,palette[i][0]);grad.addColorStop(.72,palette[i][1]);grad.addColorStop(1,palette[i][0]);
        ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
        for(let j=0;j<29;j++){
          const sx=(j*127.3+39)%W,sy=(j*61.4+13)%H;
          ctx.fillStyle=j%3?'rgba(250,237,205,.23)':'rgba(250,237,205,.53)';ctx.fillRect(sx,sy,1.35,1.35);
        }
        if(slides[i]){
          const pic=slides[i],pw=pic.naturalWidth||pic.width,ph=pic.naturalHeight||pic.height;
          const width=W*(.88+.06*t),height=width*ph/pw;
          ctx.drawImage(pic,W*.625-width*.5+(t-.5)*14,H*.48-height*.5,width,height);
        }else{
          // A chapter-specific landscape also works while an image is decoding or unavailable.
          ctx.fillStyle='#a6a58f';ctx.beginPath();ctx.ellipse(W*.66,H*.70,W*.26,H*.062,0,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='#425356';
          if(i===0){
            ctx.fillRect(W*.44,H*.44,W*.40,H*.24);ctx.fillRect(W*.608,H*.26,W*.074,H*.29);
            ctx.fillStyle='#b2795c';ctx.beginPath();ctx.moveTo(W*.41,H*.44);ctx.lineTo(W*.49,H*.36);ctx.lineTo(W*.77,H*.36);ctx.lineTo(W*.85,H*.44);ctx.fill();
            ctx.fillStyle='#e0c79a';ctx.beginPath();ctx.arc(W*.645,H*.318,8,0,Math.PI*2);ctx.fill();
          }else if(i===1){
            for(let j=0;j<6;j++){const h=(.18+(j*7%5)*.055)*H;ctx.fillRect(W*(.43+j*.067),H*.7-h,W*.055,h);}
            ctx.fillStyle='#b4c7b9';for(let j=0;j<6;j++)ctx.fillRect(W*(.439+j*.067),H*.567,W*.032,3);
          }else{
            ctx.fillRect(W*.44,H*.54,W*.41,H*.03);ctx.strokeStyle='#d9c29b';ctx.lineWidth=3;
            ctx.beginPath();for(let j=0;j<8;j++){const x=W*(.44+j*.058),y=H*(j%2?.40:.54);if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();
            ctx.fillRect(W*.47,H*.55,W*.022,H*.133);ctx.fillRect(W*.78,H*.55,W*.022,H*.133);
          }
        }
        ctx.fillStyle='#eee8cf';ctx.textBaseline='alphabetic';ctx.font='600 22px Menlo, monospace';
        ctx.fillText('0'+(i+1)+' / 03',28,62);
        ctx.font='600 30px Arial, sans-serif';ctx.fillText(titles[i],28,H-43);
        ctx.fillStyle='rgba(250,228,168,.75)';ctx.fillRect(28,H-30,54,2);
        ctx.restore();
      }
      if(reduced && n>0 && local<.50){shot(n-1,.5,1);shot(n,.5,Math.min(1,local/.50));}
      else shot(n,reduced?.5:Math.min(1,local/2.08),1);
      const shad=Math.min(Math.abs(sec-2.08),Math.abs(sec-4.16));
      if(!reduced&&shad<.14){ctx.fillStyle='rgba(17,23,25,'+(.70*(1-shad/.14))+')';ctx.fillRect(0,0,W,H);}
      if(pattern){ctx.save();ctx.translate(reduced?0:Math.floor(sec*12)*7%96,0);ctx.fillStyle=pattern;ctx.fillRect(-96,0,W+96,H);ctx.restore();}
      tex.needsUpdate=true;
      return ready;
    }
    const surface=frame.geometry.attributes.position, rest=surface.array.slice();
    function wind(time){
      for(let j=0;j<surface.count;j++){
        const x=rest[j*3],y=rest[j*3+1];
        const edge=Math.max(0,1-(x/(sw*.5))**2)*Math.max(0,1-(y/(sh*.5))**2);
        // Wind displaces the cloth toward the audience only. Its black backing sits
        // 9 mm behind the resting fabric; a signed displacement would cut through it.
        surface.setZ(j,.022*edge*(1.42+Math.sin(1.52*x-.68*time)+.42*Math.sin(2.15*y+time*.84)));
      }
      surface.needsUpdate=true;
    }
    draw(0);return {draw,drawReel,wind,loadSlides};
  }
  const updateFilm=makeFilm();
  if(!updateFilm){
    // In a headless geometry-only preview the canvas remains a legible original skyline.
    const x0=-3.66,z=.124,pal=['#d79e7d','#c48972','#ad7b70','#857a78','#637e82'];
    for(let i=0;i<pal.length;i++){b(screen,0,3.095-i*.655,z,sw-.15,.66,.012,finish(pal[i],'stone'));}
    const disc=frontCylinder(screen,-2.01,2.18,z+.028,.36,.36,.014,amber,32);
    disc.rotation.x=Math.PI/2;
    for(let i=0;i<31;i++){
      const h=.17+((i*17)%22)*.02;
      b(screen,x0+.13+i*.236,.96+h/2,z+.041,.20,h,.018,ironEdge);
    }
    b(screen,.38,1.51,z+.055,.05,1.14,.028,iron);
    for(const [y,r] of [[1.50,.13],[1.88,.082]]){
      const globe=frontCylinder(screen,.38,y,z+.065,r,r,.024,iron);globe.rotation.x=Math.PI/2;
    }
    panelShape(screen,[[1.25,.91],[1.30,2.19],[1.45,2.27],[1.47,.91]],z+.07,iron);
    panelShape(screen,[[1.69,.90],[1.76,2.33],[1.87,2.62],[2,2.49],[1.98,.90]],z+.07,iron);
  }

  // Three studio fresnels. Their barn doors splay out from a ridged cylindrical housing.
  function fresnel(parent,x,y,z,yaw,pitch,size){
    const stand=group(parent,x,y,z,yaw), head=group(stand);
    head.rotation.x=pitch;head.scale.setScalar(size);
    b(head,-.25,.13,0,.062,.43,.07,ironEdge);b(head,.25,.13,0,.062,.43,.07,ironEdge);b(head,0,.35,0,.53,.06,.07,ironEdge);
    frontCylinder(head,0,0,-.02,.22,.22,.41,iron,16);
    for(let i=0;i<4;i++)frontCylinder(head,0,0,-.12+i*.08,.224,.224,.025,i===3?ironEdge:black);
    frontCylinder(head,0,0,-.25,.194,.193,.049,brass);
    frontCylinder(head,0,0,-.284,.16,.16,.018,amber,24);
    for(const side of [-1,1]){
      b(head,0,.229*side,-.34,.42,.035,.25,black).rotation.x=-side*.55;
      b(head,.215*side,0,-.34,.035,.31,.25,iron).rotation.y=side*.55;
    }
    return stand;
  }
  for(const [x,turn] of [[-4.78,-.12],[-.34,-.54],[2.62,.22]]){
    rod(root,[x,5.47,backZ+.15],[x,5.13,backZ+.22],.031,ironEdge);
    const practical=fresnel(root,x,4.97,backZ+.25,Math.PI+turn,-.38,.82);
    dynamic(practical);ambientLamps.push([practical,Math.PI+turn]);
  }

  // An elevated steel platform lifts the screening room above the stage. Its
  // east landing is reached by the visible angled flight from the working floor.
  const upperFloor=1.40;
  b(root,4.86,upperFloor-.12,-1.14,3.97,.24,3.75,iron);
  b(root,4.86,upperFloor+.002,-1.14,3.95,.027,3.70,wood[1]);
  b(root,4.41,upperFloor-.083,1.15,1.48,.165,.96,ironEdge);
  b(root,4.41,upperFloor+.008,1.15,1.48,.035,.96,wood[3]);
  for(const x of [3.08,4.84,6.61])for(const z of [-2.84,.54]){
    b(root,x,.87,z,.14,1.10,.14,ironEdge);b(root,x,.376,z,.31,.105,.32,galv);
  }
  for(const z of [-2.84,.54]){
    for(const x of [3.08,4.85]){rod(root,[x,.43,z],[x+1.58,1.26,z],.052,ironEdge,6);rod(root,[x,1.26,z],[x+1.58,.43,z],.042,iron,6);}
  }
  stairs(root,[2.80,.32,.56],[4.18,upperFloor,1.24],.78,9);
  function railing(parent,a,end,height=.56){
    const [x,y,z]=a,[dx,dy,dz]=end,n=Math.max(1,Math.ceil(Math.hypot(x-dx,z-dz)/.94));
    for(let j=0;j<=n;j++){
      const s=j/n,px=x+(dx-x)*s,pz=z+(dz-z)*s,py=y+(dy-y)*s;
      rod(parent,[px,py,pz],[px,py+height,pz],.023,ironEdge,6);
    }
    rod(parent,[x,y+height,z],[dx,dy+height,dz],.030,galv,7);
    rod(parent,[x,y+height*.52,z],[dx,dy+height*.52,dz],.016,ironEdge,6);
  }
  railing(root,[6.77,upperFloor,-2.95],[6.77,upperFloor,.65]);
  railing(root,[6.77,upperFloor,-2.95],[3.03,upperFloor,-2.95]);
  railing(root,[4.87,upperFloor,1.55],[5.11,upperFloor,1.55],.52);
  const cat=group(root,.72,3.74,-3.63);
  b(cat,0,-.096,0,8.07,.15,.56,ironEdge);b(cat,0,.01,0,8.05,.055,.52,galv);
  for(let i=0;i<26;i++)b(cat,-3.94+i*.314,.045,0,.052,.027,.53,iron);
  railing(cat,[-3.95,.02,-.29],[3.95,.02,-.29],.48);
  for(const x of [-3.28,-.52,2.22,4.65]){
    rod(root,[x,1.06,-3.57],[x,3.67,-3.57],.065,ironEdge,7);
    rod(root,[x,2.74,-3.57],[x+.44,3.65,-3.57],.043,ironEdge,7);
  }
  for(const y of [1.91,2.25,2.58,2.91,3.24,3.58])rod(root,[4.51,y,-3.42],[4.90,y,-3.42],.023,galv,7);
  for(const x of [4.51,4.90])rod(root,[x,1.54,-3.42],[x,3.95,-3.42],.033,ironEdge,8);
  // Each weathered canvas wind flag is pinned to its pole and can therefore curl
  // at its trailing edge without disturbing the physical backboard or hit meshes.
  const flags=[];
  for(const [x,y,z,w,h,col] of [[-5.69,3.89,-2.74,.97,.62,'#bd6d52'],[3.67,4.23,-2.87,.77,.53,'#b78957'],[5.88,3.28,-1.91,.84,.47,'#b3654d']]){
    const poleBase=y-.82;
    rod(root,[x,poleBase,z],[x,y+.05,z],.028,galv,7);
    const flagMat=finish(col,'canvas');flagMat.side=T.DoubleSide;
    const g=new T.PlaneGeometry(w,h,12,5);g.translate(w*.5,-h*.5,0);
    const flag=dynamic(mesh(root,g,flagMat,x,y,z));
    flag.rotation.y=-.38;const positions=g.attributes.position;positions.setUsage(T.DynamicDrawUsage);
    flags.push({p:positions,rest:positions.array.slice(),w,h,phase:x*.8});
  }

  // Projector cabin. Corrugated zinc skin, butterfly vents, cable tray, damp-proof sill.
  const booth=group(root,4.83,1.05,-1.33,.66);
  b(booth,0,.46,0,2.59,.26,2.70,slab);
  b(booth,0,1.22,0,2.34,1.31,2.51,finish('#61726e','metal'));
  for(let i=0;i<15;i++){const x=-1.09+i*.157;b(booth,x,1.22,1.269,.045,1.27,.042,ironEdge);}
  for(let i=0;i<15;i++){const z=-1.14+i*.157;b(booth,1.192,1.23,z,.055,1.29,.047,ironEdge);}
  for(const x of [-1.18,1.18])for(const z of [-1.26,1.26])b(booth,x,1.27,z,.10,1.5,.10,galv);
  b(booth,0,1.94,0,2.57,.16,2.68,black);
  b(booth,0,2.04,0,2.60,.085,2.70,galv);
  b(booth,-.56,1.22,1.316,.75,1.24,.06,brass);b(booth,-.56,1.24,1.352,.64,1.11,.039,iron);
  b(booth,-.56,1.40,1.38,.45,.38,.03,lens);b(booth,-.33,1.08,1.39,.06,.12,.036,brass);
  b(booth,.58,1.43,1.321,.73,.48,.06,pale);b(booth,.58,1.43,1.361,.60,.36,.035,black);
  for(let i=0;i<4;i++) b(booth,.58,1.29+i*.081,1.388,.62,.035,.033,ironEdge).rotation.x=-.46;
  for(const z of [-.61,.38]){b(booth,1.24,1.36,z,.05,.46,.70,ivory);b(booth,1.28,1.36,z,.03,.35,.58,lens);}
  for(const z of [-.90,-.51])rod(booth,[-1.32,.57,z],[-1.32,2.38,z],.03,galv);
  for(let i=0;i<8;i++)rod(booth,[-1.32,.67+i*.218,-.90],[-1.32,.67+i*.218,-.51],.022,ironEdge);

  const projector=group(booth,0,2.09,0,.676);
  projector.rotation.x=-.14;
  projector.scale.setScalar(1.16);
  b(projector,0,.10,0,.84,.17,1.25,black);
  b(projector,0,.35,.03,.57,.49,.99,iron);
  b(projector,.30,.38,.03,.048,.34,.75,ironEdge);
  for(let i=0;i<8;i++)b(projector,.329,.40,-.25+i*.085,.018,.20,.023,black);
  frontCylinder(projector,0,.44,-.57,.20,.25,.32,brass);
  frontCylinder(projector,0,.44,-.77,.21,.20,.12,black);
  const glowingLens=dynamic(frontCylinder(projector,0,.44,-.846,.18,.18,.032,finish('#ffd896','glass',.36),24));
  const reels=[];
  for(const z of [-.41,.46]){
    rod(projector,[0,.54,0],[0,.94,z],.075,ironEdge);
    const hub=group(projector,0,.98,z);
    axial(hub,0,0,0,.281,.33,finish('#53473c','metal'),32);
    for(const x of [-.194,.194]){
      const ring=mesh(hub,new T.TorusGeometry(.343,.031,5,30),galv,x,0,0);
      ring.rotation.y=Math.PI/2;
      const inner=mesh(hub,new T.TorusGeometry(.224,.020,5,26),ironEdge,x,0,0);
      inner.rotation.y=Math.PI/2;
      axial(hub,x,0,0,.089,.07,brass,10);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5;
        rod(hub,[x,.06*Math.sin(a),.06*Math.cos(a)],[x,.327*Math.sin(a+.13),.327*Math.cos(a+.13)],.029,galv);
      }
    }
    reels.push(dynamic(hub));
  }
  rod(projector,[.16,1.27,-.43],[.16,1.27,.48],.013,black);

  // Real projection geometry, from the lens to the four corners of the canvas.
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert();
  const localPoint=(obj,p)=>new T.Vector3(...p).applyMatrix4(obj.matrixWorld).applyMatrix4(inverse);
  const nose=localPoint(projector,[0,.44,-.86]);
  const corners=[[-sw*.48,.16,.14],[sw*.48,.16,.14],[sw*.48,sh-.16,.14],[-sw*.48,sh-.16,.14]].map(p=>localPoint(screen,p));
  const pts=[];
  for(let i=0;i<4;i++){pts.push(...nose.toArray(),...corners[i].toArray(),...corners[(i+1)%4].toArray());}
  const beamGeo=new T.BufferGeometry();beamGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3));beamGeo.computeVertexNormals();
  const beamMat=new T.MeshBasicMaterial({color:'#ffd69a',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
  const beam=dynamic(mesh(root,beamGeo,beamMat));beam.castShadow=false;beam.receiveShadow=false;beam.renderOrder=4;beam.visible=false;
  // Three wheeled feet with locks, telescopic column and pan handle on the hero camera.
  const camX=-2.84,camZ=1.97;
  const support=group(root,camX,groundY,camZ);
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3+.25, xx=.68*Math.sin(a),zz=.68*Math.cos(a);
    rod(support,[xx,.18,zz],[xx*.18,1.20,zz*.18],.052,ironEdge);
    rod(support,[xx*.86,.31,zz*.86],[xx*.39,.94,zz*.39],.041,galv);
    rod(support,[xx,.18,zz],[0,.34,0],.042,iron);
    axial(support,xx,.09,zz,.090,.137,rubber,12);
    b(support,xx,.16,zz,.15,.07,.13,ironEdge);
  }
  c(support,0,1.17,0,.126,.158,.19,iron,16);c(support,0,1.34,0,.066,.068,.29,galv,16);
  c(support,0,1.52,0,.18,.14,.17,black,18);
  const cinema=group(support,0,1.60,0,-.17);
  cinema.scale.setScalar(1.23);
  b(cinema,0,.017,0,.28,.075,.77,ironEdge);
  for(const x of [-.113,.113])rod(cinema,[x,.095,-.69],[x,.095,.46],.028,galv);
  b(cinema,0,.26,.05,.43,.32,.48,iron);
  for(let i=0;i<5;i++)b(cinema,.225,.28,-.13+i*.072,.016,.20,.029,black);
  b(cinema,0,.26,.43,.32,.31,.23,black);
  b(cinema,-.24,.30,.09,.063,.16,.22,maroon);
  frontCylinder(cinema,0,.264,-.28,.164,.170,.26,black,22);
  for(const [z,r,m] of [[-.242,.177,brass],[-.322,.182,ironEdge],[-.401,.177,black],[-.464,.174,ironEdge],[-.505,.158,lens]]){
    frontCylinder(cinema,0,.264,z,r,r,.040,m,24);
  }
  b(cinema,0,.264,-.54,.47,.35,.047,black);
  frontCylinder(cinema,0,.264,-.573,.143,.143,.036,lens,22);
  b(cinema,.02,.446,-.59,.49,.025,.18,black).rotation.x=-.18;
  for(const z of [-.13,.16])b(cinema,-.04,.509,z,.071,.19,.07,ironEdge);
  b(cinema,-.04,.604,.01,.075,.056,.42,black);
  const monitor=group(cinema,.32,.52,.07,.33);monitor.rotation.x=-.24;
  b(monitor,0,0,0,.32,.24,.052,black);b(monitor,0,0,.034,.259,.179,.020,lens);
  rod(cinema,[.14,.03,.25],[.27,-.04,.76],.034,galv);
  rod(cinema,[.26,-.041,.68],[.31,-.07,.90],.061,rubber);
  dynamic(cinema);
  for(const side of [-1,1]){rod(root,[camX+side*.37,.37,.91],[camX+side*.37,.37,3.16],.042,ironEdge);}
  for(const zz of [1.02,1.54,2.06,2.58,3.06])b(root,camX,.337,zz,.97,.04,.092,wood[1]);

  // Real softbox, silver yoke and counterweighted steel C-stand at stage left.
  const soft=group(root,-5.18,groundY,-.11,.84);
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    rod(soft,[0,.16,0],[.49*Math.sin(a),.039,.49*Math.cos(a)],.034,galv);
  }
  c(soft,0,1.08,0,.053,.075,2.07,ironEdge);
  c(soft,0,2.38,0,.024,.033,.59,galv);
  b(soft,0,1.95,0,.16,.093,.15,black);b(soft,.107,1.95,0,.093,.035,.046,brass);
  const modifier=group(soft,0,2.72,0);
  modifier.rotation.x=-.16;
  const diffuser=new T.CylinderGeometry(.61,.25,.46,8,1,false);const softBody=mesh(modifier,diffuser,iron);softBody.rotation.x=Math.PI/2;
  frontCylinder(modifier,0,0,.242,.61,.61,.035,finish('#f4dcac','glass',.30),8);
  for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;rod(modifier,[.25*Math.cos(a),.25*Math.sin(a),-.22],[.61*Math.cos(a),.61*Math.sin(a),.21],.012,galv);}

  // Practical lamp and power distro at the edge of the set. Loops have a visible start and end.
  const post=group(root,1.69,groundY,-.35);
  b(post,0,.08,0,.43,.16,.44,black);c(post,0,.89,0,.052,.065,1.52,ironEdge);
  fresnel(post,0,1.59,0,-.20,.32,.92);
  const cases=[[2.43,1.80,0],[3.10,2.78,0]];
  for(const [x,z,lift] of cases){
    const g=group(root,x,groundY+lift,z,x<0?-.19:.1);
    b(g,0,.24,0,1.06,.46,.63,black);
    b(g,0,.45,0,1.09,.052,.65,ironEdge);
    for(const xx of [-.44,.44]){
      b(g,xx,.22,.326,.045,.39,.025,galv);b(g,xx,.33,.35,.105,.083,.039,brass);
    }
    b(g,0,.25,.337,.27,.07,.04,ironEdge);
  }
  for(let i=0;i<3;i++)coil(root,1.39+.028*i,groundY+.035+i*.036,2.42,.33+i*.029,rubber,.026);
  path(root,[[1.49,.36,2.43],[2.03,.35,2.14],[2.27,.35,1.39],[1.81,.35,.63],[1.59,.35,.21],[1.70,.38,-.32]],.031,rubber);
  path(root,[[-5.23,.37,-.10],[-5.83,.35,.39],[-5.70,.35,.88],[-4.69,.35,1.24],[-3.65,.35,1.17],[-3.27,.35,1.56]],.029,rubber);
  // Ballasted flags carve the light and frame the otherwise roofless stage.
  for(const [x,z,h,turn] of [[-4.69,-1.22,2.18,.35],[2.54,-1.58,2.01,-.55]]){
    const g=group(root,x,groundY,z,turn);
    b(g,0,.068,0,.57,.135,.49,iron);b(g,.096,.17,.04,.35,.20,.38,maroon);
    c(g,0,h*.50,0,.034,.050,h,galv,9);
    b(g,.18,h-.21,0,.73,.86,.036,black);rod(g,[-.20,h+.22,0],[.55,h+.22,0],.025,ironEdge);
  }

  // A stencil is actual printed geometry, so signage survives the geometry-only preview.
  const font = {
    '0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],'2':[14,17,1,2,4,8,31],
    A:[14,17,17,31,17,17,17],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],
    E:[31,16,16,30,16,16,31],G:[14,17,16,23,17,17,14],H:[17,17,17,31,17,17,17],
    I:[14,4,4,4,4,4,14],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
    M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
    P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],
    T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],
    Y:[17,17,10,4,4,4,4],'/':[1,1,2,4,8,16,16],'-':[0,0,0,31,0,0,0],
    ' ':[0,0,0,0,0,0,0]
  };
  function stencil(parent,label,x,y,z,width,height,material){
    const positions=[], normals=[];
    const dx=width/(label.length*6-1),dy=height/7;
    for(let i=0;i<label.length;i++){
      const glyph=font[label[i]]||font[' '];
      for(let row=0;row<7;row++){
        let column=0;
        while(column<5){
          if(!(glyph[row] & 1<<(4-column))){column++;continue;}
          const first=column++;
          while(column<5 && (glyph[row] & 1<<(4-column)))column++;
          const x0=(i*6+first)*dx,x1=(i*6+column)*dx,y1=(7-row)*dy,y0=y1-dy;
          positions.push(x0,y0,0,x1,y0,0,x1,y1,0,x0,y0,0,x1,y1,0,x0,y1,0);
          for(let j=0;j<6;j++)normals.push(0,0,1);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    return mesh(parent,g,material,x,y,z);
  }
  const titleInk=finish('#fbdbac','glass',.10), slateBlack=finish('#263033','metal');
  const tally=finish('#f6513d','glass',.16);
  const slate=group(root,1.46,groundY,1.34,.28);
  // A wheeled archive case holds the handwritten sound slate at a comfortable working height.
  for(const x of [-.65,.65])for(const z of [-.26,.26])axial(slate,x,.085,z,.082,.12,rubber,10);
  b(slate,0,.32,0,1.75,.41,.71,iron);b(slate,0,.55,0,1.81,.076,.76,galv);
  for(const x of [-.78,.78]){b(slate,x,.31,.365,.059,.38,.026,galv);b(slate,x,.38,.39,.12,.06,.036,brass);}
  b(slate,0,.78,-.07,.14,.40,.19,ironEdge);
  const board=group(slate,0,.76,.01);
  const boardW=2.22,boardH=1.20;
  b(board,0,boardH*.5,0,boardW,boardH,.13,slateBlack);
  b(board,0,.031,.074,boardW-.05,.038,.018,galv);
  b(board,0,.64,.075,boardW-.13,.019,.014,ivory);
  b(board,.03,.35,.075,.014,.50,.014,ivory);
  stencil(board,'SHANGHAI',-1.01,.85,.080,1.55,.228,titleInk);
  stencil(board,'NIGHT UNIT',-1.01,.685,.081,1.04,.094,ivory);
  stencil(board,'SCENE',-1.00,.48,.081,.47,.085,ivory);
  stencil(board,'TAKE',.12,.48,.081,.41,.085,ivory);
  stencil(board,'01',-.91,.117,.084,.57,.26,titleInk);
  stencil(board,'02',.19,.117,.084,.58,.26,titleInk);
  for(const x of [-1.024,1.024])for(const y of [.12,1.08]){
    const bolt=frontCylinder(board,x,y,.087,.025,.025,.012,galv,8);bolt.rotation.x=Math.PI/2;
  }
  const stripeBar=(parent,width,height,attach,offset=0)=>{
    b(parent,width*.5,height*.5,0,width,height,.153,black);
    // Trapezoids are clipped explicitly to the rectangular wooden clapper board.
    const stride=.43;
    for(let i=0;i<5;i++){
      const a=.1+i*stride+offset;
      const lo=Math.max(0,a),hi=Math.min(width,a+.207),loTop=Math.max(0,a+.092),hiTop=Math.min(width,a+.30);
      if(lo<hi&&loTop<hiTop)panelShape(parent,[[lo,.013],[hi,.013],[hiTop,height-.010],[loTop,height-.010]],.0785,attach);
    }
  };
  const jaw=group(board,-boardW*.5,boardH,0);
  stripeBar(jaw,boardW,.135,ivory,.058);
  const hinge=group(board,-boardW*.5,boardH+.141,0);
  const clapper=group(hinge);
  stripeBar(clapper,boardW,.184,titleInk);
  hinge.rotation.z=.43;
  dynamic(hinge);
  panelShape(board,[[-1.09,1.17],[-.83,1.20],[-1.03,1.46],[-1.09,1.46]],.12,ironEdge);
  const pivot=frontCylinder(board,-1.040,1.354,.138,.046,.046,.026,brass,14);pivot.rotation.x=Math.PI/2;
  dynamic(b(board,.91,.91,.098,.092,.091,.027,tally));
  for(const target of [board,projector,support])target.userData.dynamic=true;
  k.hit?.('slate',board);
  k.hit?.('projector',projector);
  k.hit?.('camera',support);

  // Location sound kit. The striped windbasket hangs clear of the open walking lane.
  const boom=group(root,-4.42,groundY,-.60);
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.20;rod(boom,[0,.15,0],[.37*Math.cos(a),.02,.37*Math.sin(a)],.030,ironEdge);}
  c(boom,0,.99,0,.044,.060,1.94,galv,9);
  b(boom,0,1.89,0,.18,.12,.15,black);
  const boomTip=[1.47,2.94,-.23];
  rod(boom,[-.48,1.54,.06],boomTip,.032,iron,9);
  rod(boom,[1.18,2.71,-.187],boomTip,.026,galv,9);
  rod(boom,boomTip,[1.47,2.77,-.23],.022,iron,7);
  rod(boom,[1.23,2.72,-.235],[1.76,2.72,-.235],.110,finish('#89908b','metal'),12);
  for(let i=0;i<7;i++)axial(boom,1.26+i*.074,2.72,-.235,.112,.017,black,14);
  path(boom,[[1.69,2.72,-.235],[1.50,2.58,-.19],[1.26,2.66,-.18],[.62,2.37,-.09],[.02,1.86,0],[-.09,.20,0]],.015,rubber);

  installMonitors(k,root,finish,group,axial,frontCylinder);
  // A night-location placard and a practical lamp make the dock read as a live unit base.
  const sign=group(root,5.94,upperFloor,.89,.37);
  for(const x of [-.92,.92]){b(sign,x,.09,0,.37,.16,.32,slab);c(sign,x,.83,0,.046,.063,1.43,ironEdge,8);}
  b(sign,0,1.63,0,2.26,.69,.17,iron);
  b(sign,0,1.64,.099,2.13,.55,.041,finish('#24413d','metal'));
  stencil(sign,'NIGHT UNIT',-.94,1.67,.128,1.86,.226,titleInk);
  stencil(sign,'SHANGHAI',-.62,1.46,.128,1.24,.132,ivory);
  b(sign,0,2.035,.06,2.21,.049,.17,brass);
  b(sign,0,1.999,.116,2.04,.028,.035,amber);

  const filmCan=group(root,3.35,groundY,2.70);
  for(let i=0;i<3;i++){c(filmCan,0,.12+i*.079,0,.24,.24,.077,i%2?galv:ironEdge,24);c(filmCan,0,.162+i*.079,0,.178,.18,.008,black,20);}
  for(const [x,z] of [[-4.03,2.97],[2.09,-1.02]]){
    b(root,x,.342,z,.22,.048,.24,black);
    c(root,x,.48,z,.035,.10,.27,copper,10);
    c(root,x,.50,z,.053,.069,.055,ivory,10);
  }
  const hazes=[],seedMotes=[];
  for(let i=0;i<20;i++){
    const t=(i+.5)/20, phase=i*2.401;
    seedMotes.push({along:.04+t*.80,dx:.42*Math.cos(phase),dy:.34*Math.sin(phase),phase});
  }
  const moteGeometry=new T.BufferGeometry(),moteData=new T.Float32BufferAttribute(new Float32Array(seedMotes.length*3),3);
  moteGeometry.setAttribute('position',moteData);moteData.setUsage(T.DynamicDrawUsage);
  const motes=new T.Points(moteGeometry,new T.PointsMaterial({color:'#ebcca3',size:.032,opacity:.66,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  motes.frustumCulled=false;motes.userData.dynamic=true;root.add(motes);
  // Narrow light pools and dispersed dust give the quiet stage a changing night atmosphere.
  for(const [x,z,s] of [[-3.43,-1.40,.89],[-.86,-.57,1.18],[2.30,-1.00,.79]]){
    const geom=new T.CircleGeometry(1,24),mat=new T.MeshBasicMaterial({color:'#e4bd8d',opacity:.035,transparent:true,depthWrite:false,side:T.DoubleSide});
    const haze=dynamic(mesh(root,geom,mat,x,groundY+.013,z));haze.rotation.x=-Math.PI*.5;haze.scale.set(s,.36*s,1);
    haze.castShadow=false;haze.receiveShadow=false;hazes.push(haze);
  }
  const beamMid=corners.reduce((a,p)=>a.add(p),new T.Vector3()).multiplyScalar(.25);
  let lastWeatherDraw=-Infinity;
  function animateSet(time,dt){
    if(time-lastWeatherDraw<1/30 && time>=lastWeatherDraw)return;
    lastWeatherDraw=time;updateWharf(time);
    updateFilm?.wind(time);
    for(const flag of flags){
      for(let j=0;j<flag.p.count;j++){
        const x=flag.rest[j*3],y=flag.rest[j*3+1],u=x/flag.w;
        flag.p.setXYZ(j,x*(1-.11*u*(.5+.5*Math.sin(time*1.7+flag.phase))),y-.07*u*u,
          .19*u*(Math.sin(6.2*u-time*2.25+flag.phase)+.28*Math.sin(12*u+time*.89+1.35*y)));
      }
      flag.p.needsUpdate=true;
    }
    for(let i=0;i<ambientLamps.length;i++){
      const [unit,yaw]=ambientLamps[i];unit.rotation.y=yaw+.16*Math.sin(time*.51+i*.93);
      unit.rotation.z=.077*Math.cos(time*.69+i*.85);
    }
    for(let i=0;i<hazes.length;i++){
      hazes[i].material.opacity=.043+.023*Math.sin(time*.73+i*1.8);
      hazes[i].rotation.z=.13*Math.sin(time*.54+i);
    }
    seedMotes.forEach((m,i)=>{
      const t=m.along+.024*Math.sin(time*.39+m.phase);
      moteData.setXYZ(i,nose.x+(beamMid.x-nose.x)*t+m.dx*t+.022*Math.sin(time*.62+m.phase),
        nose.y+(beamMid.y-nose.y)*t+m.dy*t+.045*Math.cos(time*.56+m.phase),
        nose.z+(beamMid.z-nose.z)*t+.18*t*Math.sin(m.phase+time*.30));
    });
    moteData.needsUpdate=true;
  }
  animateSet(0,0);
  k.ambient?.(animateSet);
  let previousSlate=0;
  let clapAudio=null;
  function tapClap(){
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!Audio||!globalThis.navigator?.userActivation?.hasBeenActive)return;
    try{
      clapAudio||=new Audio();
      if(clapAudio.state!=='running')return;
      const now=clapAudio.currentTime;
      for(const [delay,freq,amp] of [[0,880,.071],[.010,495,.035]]){
        const osc=clapAudio.createOscillator(),gain=clapAudio.createGain();
        osc.type='triangle';osc.frequency.setValueAtTime(freq,now+delay);
        osc.frequency.exponentialRampToValueAtTime(freq*.45,now+delay+.021);
        gain.gain.setValueAtTime(amp,now+delay);gain.gain.exponentialRampToValueAtTime(.0001,now+delay+.039);
        osc.connect(gain);gain.connect(clapAudio.destination);osc.start(now+delay);osc.stop(now+delay+.041);
        osc.onended=()=>{osc.disconnect();gain.disconnect();};
      }
    }catch{/* A silent mechanical clap remains available when audio is disabled. */}
  }
  landmark('slate',[1.46,3.10,1.34],(engagement)=>{
    const a=Math.min(1,Math.max(0,engagement)), approach=Math.max(0,Math.min(1,(a-.29)/.40)), rebound=Math.max(0,Math.min(1,(a-.69)/.23));
    hinge.rotation.z=.43*(1-approach*approach)+.069*Math.sin(rebound*Math.PI)*(1-rebound);
    tally.emissiveIntensity=.13+a*1.38;
    if(previousSlate<.69&&a>=.69)tapClap();
    previousSlate=a;
  });
  let lastProgramme=true,lastFrame=-1,filmTime=0,lastTime=null,memoryKey=null,memoryElapsed=0,lastMemoryFrame=-1,filmReady=false;
  landmark('projector', [5.2235,5.1538,-1.2965], (engagement,time,selection)=>{
    const active=Math.min(1,Math.max(0,engagement));
    const dt=lastTime===null?0:Math.max(0,Math.min(.12,time-lastTime));lastTime=time;
    filmTime+=dt*active;
    reels.forEach((reel,i)=>{reel.rotation.x=filmTime*(i?3.10:2.91);});
    beam.visible=true;
    beamMat.opacity=(.015+.053*active)*(.96+.04*Math.sin(time*7.3));
    glowingLens.material.emissiveIntensity=.36+active;
    const programme=!selection&&active<.1;
    const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const sceneTime=programme?(quiet?0:time):filmTime;
    const nextFrame=Math.floor(sceneTime*(programme?6:14));
    const key=selection?.id==='projector'&&selection.active!==false&&selection.memoryReel?String(selection.repeat??0):null;
    if(key!==null && updateFilm){
      if(key!==memoryKey){memoryKey=key;memoryElapsed=0;lastMemoryFrame=-1;filmReady=false;updateFilm.loadSlides();}
      if(filmReady)memoryElapsed=Math.min(6.24,memoryElapsed+dt);
      const mf=Math.floor(memoryElapsed*14);
      if(mf!==lastMemoryFrame||!filmReady){
        filmReady=updateFilm.drawReel(memoryElapsed,globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false);
        lastMemoryFrame=mf;
      }
    }else{
      const was=memoryKey!==null;memoryKey=null;
      if(updateFilm&&(was||nextFrame!==lastFrame||programme!==lastProgramme)){
        updateFilm.draw(sceneTime,programme);lastFrame=nextFrame;lastProgramme=programme;
      }
    }
  });
  landmark('camera', [camX,stageLift+groundY+1.98,camZ], (engagement,time)=>{
    const t=Math.min(1,Math.max(0,engagement));
    cinema.rotation.y=-.17+t*(.61+.17*Math.sin(time*.57));
    cinema.rotation.x=t*(.045+.028*Math.cos(time*.57));
    support.position.z=camZ-t*(.37+.15*Math.sin(time*.57));

  });
}
