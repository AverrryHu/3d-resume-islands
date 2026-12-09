// Plants share the actual surveyed island edge and grow out of its local height field.
const tau=Math.PI*2;
function generator(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
const add=(v,x,y,z)=>[v[0]+x,v[1]+y,v[2]+z];
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const polar=(p,a,rise,reach)=>add(p,Math.cos(a)*reach,rise,Math.sin(a)*reach);
const choose=(r,colors)=>colors[Math.floor(r()*colors.length)];

class HerbariumMesh {
  constructor(T){this.T=T;this.xyz=[];this.rgb=[];this.cache=new Map();}
  face(a,b,c,tint,light=1){
    let color=this.cache.get(tint);
    if(!color){color=new this.T.Color(tint);this.cache.set(tint,color);}
    this.xyz.push(...a,...b,...c);
    for(let i=0;i<3;i++)this.rgb.push(color.r*light,color.g*light,color.b*light);
  }
  quad(a,b,c,d,tint,light=1){this.face(a,b,d,tint,light);this.face(b,c,d,tint,light);}
  finish(k,g,name,roughness){
    if(!this.xyz.length)return;
    const T=this.T,geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));geometry.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness,side:T.DoubleSide});
    const mesh=k.mesh(g,geometry,mat);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;
  }
}

function branch(batch,nodes,radii,bark,sides=5){
  let previous=null;
  nodes.forEach((p,i)=>{
    const a=nodes[Math.max(0,i-1)],b=nodes[Math.min(i+1,nodes.length-1)];
    const v=new batch.T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    const cross=new batch.T.Vector3().crossVectors(v,Math.abs(v.y)>.82?new batch.T.Vector3(1,0,0):new batch.T.Vector3(0,1,0)).normalize();
    const up=new batch.T.Vector3().crossVectors(v,cross);
    const ring=Array.from({length:sides},(_,j)=>{
      const x=Math.cos(j*tau/sides)*radii[i],y=Math.sin(j*tau/sides)*radii[i];
      return add(p,cross.x*x+up.x*y,cross.y*x+up.y*y,cross.z*x+up.z*y);
    });
    if(previous)for(let j=0;j<sides;j++){const n=(j+1)%sides;batch.quad(previous[j],previous[n],ring[n],ring[j],bark,.87+.125*(1+Math.cos(j*1.6)));}
    previous=ring;
  });
}

function leaf(batch,p,az,reach,rise,width,tint,rib=.35){
  const tip=polar(p,az,rise,reach),middle=polar(p,az,rise*.64+.13*reach,reach*.53);
  const l=polar(middle,az+Math.PI/2,0,width),r=polar(middle,az-Math.PI/2,0,width);
  const vein=add(middle,0,width*rib,0);
  batch.face(p,l,vein,tint,1.08);batch.face(l,tip,vein,tint);
  batch.face(p,vein,r,tint,.82);batch.face(vein,tip,r,tint,.91);
}

// Ragged overlapping sprays break up the silhouette without alpha billboards.
function crown(leafMesh,rng,center,az,length,width,depth,colors,needles){
  const layers=[[],[]],tip=add(center,0,depth*.83,0),under=add(center,0,-depth*.50,0);
  const n=needles?9:11;
  for(let j=0;j<n;j++){
    const a=tau*j/n,dx=length*Math.cos(a)*(.82+.25*rng()),dz=width*Math.sin(a)*(.82+.28*rng());
    const x=dx*Math.cos(az)-dz*Math.sin(az),z=dx*Math.sin(az)+dz*Math.cos(az);
    layers[0].push(add(center,x,-depth*(.25+.70*rng()),z));
    layers[1].push(add(center,x*.54,depth*(.54+.23*rng()),z*.56));
  }
  for(let j=0;j<n;j++){
    const k=(j+1)%n,tint=choose(rng,colors);
    leafMesh.face(under,layers[0][k],layers[0][j],tint,.70);
    leafMesh.quad(layers[0][j],layers[0][k],layers[1][k],layers[1][j],tint,.85);
    leafMesh.face(layers[1][j],layers[1][k],tip,tint,.98);
    const v=layers[0][j],a=Math.atan2(v[2]-center[2],v[0]-center[0]);
    for(let t=0;t<3;t++){
      const base=lerp(v,layers[1][j],rng()*.9);
      leaf(leafMesh,base,a+(rng()-.5)*1.8,length*(needles?.30:.23),depth*(.04-rng()*.50),
        width*(needles?.054:.082),choose(rng,colors));
    }
  }
}

function banyan(kits,p,a){
  const {r,wood,green,site}=kits,bark='#6c7867',dark='#58705b';
  const foliage=['#315347','#3d6450','#50745a','#698360','#769067'];
  const trunk=[p,polar(p,a+.42,.63,.095),polar(p,a+.80,1.30,.15),polar(p,a+.48,1.79,.27)];
  branch(wood,trunk,[.235,.155,.119,.061],bark,8);
  for(let j=0;j<7;j++){
    const d=j*tau/7+.19*r(),reach=.43+.37*r();
    const end=polar(p,d,0,reach),edge=site.at(Math.atan2(end[2],end[0]),.032);
    if(Math.hypot(end[0],end[2])>Math.hypot(edge[0],edge[2])){end[0]=edge[0];end[2]=edge[2];}
    end[1]=site.height(end[0],end[2])-.02;
    const mid=lerp(p,end,.46);mid[1]=site.height(mid[0],mid[2])+.19;
    const left=polar(p,d+Math.PI/2,.018,.115),right=polar(p,d-Math.PI/2,.022,.115);
    const top=polar(p,d,.53+r()*.25,.085);
    wood.face(left,mid,top,dark,.93);wood.face(right,top,mid,bark,1.06);
    wood.face(left,end,mid,dark,.95);wood.face(right,mid,end,bark);
  }
  for(let j=0;j<8;j++){
    const d=a+j*tau/8+.20*r(),towardCourt=Math.cos(d-a)<-.43;
    const spread=((j%3===0?.95:.70)+.21*r())*(towardCourt?.67:1);
    const origin=lerp(trunk[1],trunk[3],.23+.62*r());
    const mid=polar(origin,d+.09,.29,spread*.41),end=polar(origin,d,.53+.32*r(),spread);
    branch(wood,[origin,mid,end],[.102,.068,.023],bark,6);
    for(let n=0;n<3;n++){
      const heading=d+(n-1)*.72,base=lerp(mid,end,.41+.17*n);
      const twig=polar(base,heading,.29+.19*r(),.35+r()*.22);
      branch(wood,[base,twig],[.042,.012],dark,5);
      crown(green,r,twig,heading,.32+.16*r(),.27+.12*r(),.22+.08*r(),foliage,false);
    }
    if(j%2===0){
      const start=lerp(mid,end,.74),land=site.height(start[0],start[2]);
      const low=add(start,.037,0,-.06);low[1]=j===0||j===4?land+.05:Math.max(land+.18,start[1]-.75);
      branch(wood,[start,lerp(add(start,-.048,-.02,.033),low,.53),low],[.026,.017,.009],dark,4);
    }
  }
}

function capeTree(kits,p,a){
  const {r,wood,green}=kits,bark='#816c51',d=a+.76;
  const colors=['#4c624f','#62765b','#768363','#8b976c','#a5a177'];
  const knee=polar(p,d,.57,.12),elbow=polar(p,d,1.04,.45),top=polar(p,d,1.52,.67);
  branch(wood,[p,knee,elbow,top],[.134,.122,.087,.032],bark,7);
  branch(wood,[knee,polar(knee,d-2.44,.26,.31),polar(knee,d-2.23,.39,.35)],[.070,.038,.010],'#958568');
  for(let n=0;n<9;n++){
    const t=n/8,heading=d+(n%2?-1:1)*(.31+.98*(1-t));
    const origin=lerp(knee,top,.17+.81*t),length=.84+.47*Math.sin(t*Math.PI)+.19*r();
    const inside=polar(origin,heading+.14,.22,length*.42),tip=polar(origin,heading,.30+.11*r(),length);
    branch(wood,[origin,inside,tip],[.061-.023*t,.036,.010],bark);
    for(let j=0;j<2;j++){
      const base=lerp(inside,tip,.47+j*.42),twig=polar(base,heading+(j-.5)*1.2,.18,.23+.14*r());
      branch(wood,[base,twig],[.026,.007],'#80765a',4);
      crown(green,r,twig,d,.40+.13*r(),.22+.075*r(),.118+.044*r(),colors,true);
    }
  }
}

function fern({r,green},p,size){
  const n=6+Math.floor(3*r()),offset=r()*tau;
  for(let f=0;f<n;f++){
    const az=offset+tau*f/n+.18*r(),span=size*(.63+.40*r()),height=size*(.35+.40*r());
    function stem(t){return polar(p,az,height*Math.sin(t*2.14),span*t);}
    let prev=p;
    for(let j=1;j<=7;j++){
      const t=j/7,at=stem(t),tint=j>4?'#73916b':'#466c54';
      const end=polar(prev,az+Math.PI/2,.002,.012*size);
      green.face(prev,end,at,'#8d9e6d');prev=at;
      const l=size*(.074+.25*Math.sin(Math.PI*t))*(1-.37*t);
      for(const sign of [-1,1]){
        const heading=az+sign*(1.24-.58*t),tip=polar(at,heading,l*(.21-r()*.30),l);
        const hinge=lerp(at,tip,.47),outer=polar(hinge,heading+Math.PI/2,l*.030,l*.20),inner=polar(hinge,heading-Math.PI/2,0,l*.16);
        green.face(at,outer,tip,tint,1.08);green.face(at,tip,inner,tint,.85);
      }
    }
  }
}

function blade({green},p,az,height,lean,breadth,color){
  const q=polar(p,az,height*.47,lean*.17),v=polar(p,az,height*.84,lean*.60),tip=polar(p,az,height,lean);
  const a=polar(p,az+Math.PI/2,0,breadth*.48),b=polar(p,az-Math.PI/2,0,breadth*.48);
  const l=polar(q,az+Math.PI/2,0,breadth),r=polar(q,az-Math.PI/2,0,breadth);
  const l2=polar(v,az+Math.PI/2,0,breadth*.48),r2=polar(v,az-Math.PI/2,0,breadth*.48);
  green.quad(a,b,r,l,color,.75);green.quad(l,r,r2,l2,color,.95);green.face(l2,r2,tip,color,1.09);
}

// Short wind-combed tufts, soft branching reed panicles and flowering salt grasses
// use different profiles, so a waterfront stand still reads at poster resolution.
function grasses(kits,p,size,kind,direction){
  const {r,green}=kits;
  const colors=kind===1?['#667879','#82938c','#9ba89b']:kind===2?
    ['#73865e','#8f9e6b','#a6a77d']:['#808364','#a59369','#b3a477'];
  const n=kind===2?14:11;
  for(let j=0;j<n;j++){
    const s=size*(.57+.51*r()),base=polar(p,tau*r(),0,.095*r()),az=direction+(r()-.5)*(kind===1?1.48:4.8);
    blade(kits,base,az,s*(kind===2?.77:.49),s*(kind===1?.83:.61),s*.034,choose(r,colors));
  }
  if(kind===1||kind===2){
    const count=kind===2?4:2;
    for(let j=0;j<count;j++){
      const start=polar(p,j*2.4,.01,.075*r()),s=size*(.70+.40*r());
      const az=direction+(r()-.5)*1.2,mid=polar(start,az,s*.57,s*.084);
      const end=polar(start,az,s,s*(kind===1?.65:.23));
      branch(green,[start,mid,end],[.012,.010,.006],kind===1?'#9da696':'#a19269',3);
      for(let t=0;t<7;t++){
        const u=t/7,junction=lerp(mid,end,.47+.51*u),reach=s*(.025+.15*(1-u));
        const d=az+(t%2?1:-1)*(kind===1?.60:1.14);
        leaf(green,junction,d,reach*(kind===1?1.11:.92),s*(.066+.051*(1-u)),
          s*(kind===1?.012:.023),kind===1?'#c4c5ae':(t%3?'#ab9678':'#b9a587'));
      }
    }
  }
}

function moss(kits,p,radius,colors){
  const {r,green,site}=kits,n=8,center=add(p,0,.022,0);
  const ring=Array.from({length:n},(_,i)=>{
    const q=polar(center,tau*i/n,0,radius*(.66+.42*r()));q[1]=site.height(q[0],q[2])+.018;return q;
  });
  for(let i=0;i<n;i++)green.face(center,ring[i],ring[(i+1)%n],choose(r,colors),.90+.20*r());
}

function flowers(kits,p,scale){
  const {r,green}=kits;
  for(let i=0;i<5;i++){
    const heading=i*2.4+r()*.5,base=polar(p,heading,0,scale*r()*.17);
    const tip=polar(base,heading+.45,scale*(.26+.31*r()),scale*.17);
    branch(green,[base,tip],[.009,.006],'#7b835b',3);
    const tint=i%3?'#e3b670':'#cd8d7b';
    for(let n=0;n<5;n++)leaf(green,tip,tau*n/5,.041*scale,.018*scale,.020*scale,tint);
  }
}

const beds=[
  [[3.34,.19,6],[4.16,.23,8],[4.65,.19,7],[5.16,.19,5],[5.98,.12,3]],
  [[3.18,.16,4],[4.37,.13,5],[5.47,.21,6],[6.05,.09,3]],
  [[2.86,.18,7],[3.38,.18,11],[4.92,.17,6],[5.94,.21,10],[.16,.11,4]],
  [[2.72,.13,5],[3.55,.19,8],[4.12,.16,7],[5.25,.19,6],[6.04,.11,4]]
];

export function buildEdgeFlora(k,g,id,site){
  const {at,margin}=site,r=generator(74681+91757*id);
  const wood=new HerbariumMesh(k.THREE),green=new HerbariumMesh(k.THREE),kits={r,wood,green,site};
  if(id===0||id===3){
    const az=id===0?3.65:3.74,p=at(az,.34);
    if(margin(p[0],p[2])>.76)(id===0?banyan:capeTree)(kits,p,az);
  }
  for(const [angle,spread,count] of beds[id])for(let i=0;i<count;i++){
    const az=angle+((i+r()*.72)/count-.5)*2*spread;
    const p=at(az,.13+r()*(id===2?.53:.63));
    const size=(id===2?.76:.57)*(.71+.52*r());
    const span=(id===0?1.13:id===2?.68:.40)*size;
    if(margin(p[0],p[2])<Math.max(.31,span))continue;
    if(id===0){
      fern(kits,p,size);
      if(i%2===0)moss(kits,p,size*.47,['#51644b','#637855','#728162']);
    }else if(id===1){
      grasses(kits,p,size,1,.12);
      if(i%3===0)moss(kits,p,size*.43,['#4e6260','#657367','#6c7a73']);
    }else if(id===2){
      grasses(kits,p,size,2,-.61);
      if(i%2===1)moss(kits,p,size*.40,['#60795f','#71846b','#76896c']);
    }else{
      grasses(kits,p,size,3,3.95);
      if((i+Math.floor(angle*10))%3!==0)flowers(kits,p,size*1.33);
    }
  }
  wood.finish(k,g,'Weathered trunks and roots',.92);
  green.finish(k,g,['Banyan crowns and fern beds','Wind-combed service verge','Shanghai reed beds','Cape grasses and wind-sheared crown'][id],.82);
}
