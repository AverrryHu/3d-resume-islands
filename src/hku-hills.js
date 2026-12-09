// The surveyed walking elevations are the same values used to lay the granite paths.
export const hkuWalk = {
  points: [
    [-6.25,.13,4.10],[-3.20,.13,4.10],[.15,.13,4.10],[3.55,.13,4.10],[6.19,.13,4.10],
    [-5.41,.21,3.75],[-3.28,.64,3.41],[-.22,1.11,3.01],[2.36,1.13,3.24],
    [3.69,1.13,3.48],[-1.20,1.38,2.54],[-4.04,2.00,2.12],[-4.37,2.16,1.88],
    [-2.47,2.45,1.59],[-.72,2.665,1.385]
  ],
  links: [
    [0,1,.19],[1,2,.19],[2,3,.19],[3,4,.19],[0,5,.22],[5,6,.25],[6,7,.25],
    [7,8,.24],[8,9,.23],[7,10,.23],[10,11,.25],[11,12,.24],[12,13,.24],[13,14,.27]
  ],
  spawn: 2,
  visits: {clock:14,scope:9,tram:1,sign:4}
};
// Building geometry follows only the surveyed switchbacks on the mountain.
const hillsideWalk={points:hkuWalk.points.slice(),links:hkuWalk.links.slice()};
const watercourse = [
  [5.87,2.07,-2.23],[6.07,1.99,-1.43],[6.16,1.90,-.76],[6.05,1.79,-.15],
  [6.12,1.58,.51],[5.92,1.51,1.08],[5.68,1.32,1.57],[5.74,1.18,2.11],
  [5.66,.87,2.55],[5.87,.62,3.05],[5.67,.33,3.47],[5.89,.16,3.72]
];
const upper = {x:-.72,y:2.62,z:-1.97,sx:.87,sy:.92,sz:.86};
export const hkuCampus = upper;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
function frac(a,b){const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x);}
function edge(x,z,a,b) {
  const dx=b[0]-a[0],dz=b[2]-a[2],t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz));
  return [Math.hypot(x-a[0]-t*dx,z-a[2]-t*dz),mix(a[1],b[1],t)];
}
function bench(x,z,shape,px,pz) {
  return clamp(Math.min(1-smooth(shape[0],shape[0]+px,Math.abs(x-shape[2])),1-smooth(shape[1],shape[1]+pz,Math.abs(z-shape[3]))));
}
function height(x,z) {
  const ridge=x<-.7?1-smooth(5.70,7.90,-x-.72):1-smooth(5.49,7.03,x+.72);
  const back=smooth(-5.54,-4.04,z);
  const front=1-smooth(1.12+.12*Math.sin(x*.42),4.06,z);
  let y=2.60*ridge*back*front;
  const fringe=1-bench(x,z,[5.48,2.46,-.72,-1.43],.49,.40);
  y+=fringe*(.19*Math.sin(x*1.23+z*.91)+.11*Math.cos(x*2.17-z*1.72))*Math.min(1,y*.62);
  // A crooked ridge behind the college makes the far side a slope as well.
  y+=.90*Math.exp(-((x-2.84)**2/3.5+(z+4.42)**2/.63))+
    .68*Math.exp(-((x+4.98)**2/2.8+(z+4.35)**2/.57));
  const upperFoot=bench(x,z,[5.57,2.38,-.72,-1.72],.35,.43);
  y=mix(y,2.594,upperFoot);
  // The two wings and the forecourt share a level, supported building terrace.
  if(z<1.68&&z>-.80) {
    const yard=bench(x,z,[5.08,.70,-.71,.79],.46,.26);
    y=mix(y,2.594,yard);
  }
  // The eastern teaching block and the freestanding test bench occupy two lower benches.
  const annex=bench(x,z,[.70,.68,5.16,.32],.42,.45);
  y=mix(y,1.59,annex);
  const loggia=bench(x,z,[.62,.37,-5.32,2.15],.30,.26);
  y=mix(y,1.926,loggia);
  const lab=bench(x,z,[1.32,.66,4.01,2.74],.43,.38);
  y=mix(y,1.096,lab);
  // Cut the hillside rather than letting grass intersect the switchbacks.
  let nearest=9,walkY=0,walkR=0;
  for(let i=4;i<hillsideWalk.links.length;i++){
    const [a,b,r]=hillsideWalk.links[i],p=edge(x,z,hillsideWalk.points[a],hillsideWalk.points[b]);
    if(p[0]<nearest){nearest=p[0];walkY=p[1];walkR=r;}
  }
  y=mix(y,walkY-.075,1-smooth(walkR+.055,walkR+.45,nearest));
  // Give the western staircase a cut into the bank.
  if(z<3.80&&z>-1.13) {
    const q=clamp((3.80-z)/4.79);
    y=mix(y,.07+q*2.57,1-smooth(.39,.81,Math.abs(x+6.70)));
  }
  for(let i=1;i<watercourse.length;i++) {
    const q=edge(x,z,watercourse[i-1],watercourse[i]);
    if(q[0]<.40)y=mix(y,q[1]-.062,1-smooth(.145,.38,q[0]));
  }
  const road=1-smooth(3.77,4.09,z);
  // Keep the road to the coffeehouse free of terrain and leave a gap behind the shop.
  const cafe=bench(x,z,[.76,1.09,7.09,2.47],.40,.34);
  return Math.max(-.035,(y-.010)*road*(1-cafe)-.018);
}

export function buildHKUHills(k) {
  const T=k.THREE,root=k.group;
  const mountain=new T.Group();mountain.name='Pok Fu Lam hillside';root.add(mountain);
  const group=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o;};
  const mat=(hex,family,rough=.9,metal=.01)=>{
    const m=new T.MeshStandardMaterial({color:hex,roughness:rough,metalness:metal,side:T.DoubleSide});
    m.userData.surface=family;return m;
  };
  const mStone=mat('#a69f8b','stone'),iron=mat('#52584c','metal',.48,.39),
    brass=mat('#a58c60','metal',.45,.42),mSlate=mat('#737e74','stone');
  const {box,mesh,cylinder}=k;
  function rod(p,a,b,r,paint,n=7){
    const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const m=cylinder(p,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,v.length(),paint,n);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;
  }
  class Surface {
    constructor(){this.v=[];this.c=[];}
    tri(a,b,c,shade) {this.v.push(...a,...b,...c);const s=new T.Color(shade);for(let i=0;i<3;i++)this.c.push(s.r,s.g,s.b);}
    quad(a,b,c,d,s){this.tri(a,b,c,s);this.tri(a,c,d,s);}
    finish(p,family,roughness=.9,metalness=.01) {
      if(!this.v.length)return;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));
      g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.computeVertexNormals();
      const m=mat(0xffffff,family,roughness,metalness);m.vertexColors=true;return mesh(p,g,m);
    }
  }

  // One indexed skin keeps adjoining normals continuous on the wet granite banks.
  const nx=109,nz=70,landPoints=[],landColors=[],landIndices=[];
  const moss=new T.Color('#506d48'),granite=new T.Color('#707c69');
  const groundTint=new T.Color();
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const boundary=i===0||j===0||i===nx||j===nz;
    const x=-8.45+16.88*(i+(boundary?0:(frac(i,j)-.5)*.27))/nx;
    const z=-5.65+9.79*(j+(boundary?0:(frac(i+20,j+43)-.5)*.27))/nz;
    const y=height(x,z);
    landPoints.push(x,y,z);
    const dx=(height(x+.10,z)-height(x-.10,z))/.20;
    const dz=(height(x,z+.10)-height(x,z-.10))/.20;
    const outcrop=smooth(.50,2.42,Math.hypot(dx,dz));
    const mottling=.94+.047*Math.sin(x*3.13+z*1.32)+.032*Math.cos(z*4.2-x*.9)+.028*(frac(i,j)-.5);
    groundTint.copy(moss).lerp(granite,outcrop).multiplyScalar(mottling);
    landColors.push(groundTint.r,groundTint.g,groundTint.b);
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const a=j*(nx+1)+i,b=a+1,d=a+nx+1,c=d+1;
    if(Math.max(landPoints[a*3+1],landPoints[b*3+1],landPoints[c*3+1],landPoints[d*3+1])<-.019)continue;
    landIndices.push(a,d,c,a,c,b);
  }
  const landGeometry=new T.BufferGeometry();
  landGeometry.setAttribute('position',new T.Float32BufferAttribute(landPoints,3));
  landGeometry.setAttribute('color',new T.Float32BufferAttribute(landColors,3));
  landGeometry.setIndex(landIndices);landGeometry.computeVertexNormals();
  const landMaterial=mat(0xffffff,'earth',.9);landMaterial.vertexColors=true;
  mesh(mountain,landGeometry,landMaterial);

  // Retaining stone at the college terrace: each course steps back, with joints
  // staggered and a dressed cap visible beyond the edge of the portico.
  function retaining(a,b,top,depth,seed) {
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),o=group(mountain,a[0],0,a[1]);
    o.rotation.y=-Math.atan2(dz,dx);
    const block=.37,rows=Math.ceil(depth/.175);
    for(let row=0;row<rows;row++){
      for(let i=-1;i<Math.ceil(len/block)+1;i++){
        const start=Math.max(0,block*(i+.5*(row%2))),end=Math.min(len,block*(i+1+.5*(row%2)));
        if(end-start<.025)continue;
        const shade=['#8f8b75','#98937e','#858673','#aaa38b'][Math.floor(frac(i+seed,row)*4)];
        box(o,(start+end)/2,top-(row+.5)*.172,.008+row*.016,end-start-.009,.165,.20,shade);
      }
    }
    box(o,len/2,top+.025,0,len+.02,.056,.245,mStone);
  }
  retaining([-6.14,1.28],[-5.38,1.60],2.59,.73,6);
  retaining([-5.38,1.60],[-4.64,1.68],2.59,.72,8);
  retaining([.02,1.56],[1.81,1.46],2.59,.77,21);
  retaining([1.81,1.46],[3.92,1.12],2.59,.80,16);
  retaining([3.92,1.12],[4.61,.78],2.59,.68,23);
  retaining([2.66,3.36],[5.31,3.36],1.098,.42,42);
  retaining([5.31,3.36],[5.33,2.04],1.098,.34,58);

  const pavers=new Surface(), walks=hillsideWalk;
  function terracePath(a,b,width,idx) {
    const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),left=[-dz/len,dx/len];
    const n=Math.ceil(len/.265),r=width+.055,down=left[1]>=0?1:-1;
    function vertex(t,side,off=0){return [mix(a[0],b[0],t)+side*left[0],mix(a[1],b[1],t)+off,mix(a[2],b[2],t)+side*left[1]];}
    for(let i=0;i<n;i++)for(let col=0;col<2;col++){
      const l=mix(-r,r,col/2)+.0035,h=mix(-r,r,(col+1)/2)-.0035,t=(i+.012)/n,u=(i+.991)/n;
      const shade=['#b5a991','#bcb098','#a9a38b','#aaa58f','#c0b59c'][Math.floor(frac(i+idx,col+idx)*5)];
      pavers.quad(vertex(t,l),vertex(t,h),vertex(u,h),vertex(u,l),shade);
      if(col===0||col===1){
        const z=col===0?l:h;
        pavers.quad(vertex(t,z),vertex(u,z),vertex(u,z,-.135),vertex(t,z,-.135),'#8e8a77');
      }
    }
    // These low open balusters follow the downhill edge, with breaks at landings.
    if(idx!==4 && idx!==8 && len>1.28) {
      const edgeOffset=down*(r+.045),start=.10,end=.91;
      const count=Math.max(2,Math.round(len/.78));
      for(let i=0;i<=count;i++){
        const t=mix(start,end,i/count),base=vertex(t,edgeOffset,.015);
        rod(mountain,base,[base[0],base[1]+.285,base[2]],.014,iron);
      }
      rod(mountain,vertex(start,edgeOffset,.303),vertex(end,edgeOffset,.303),.019,brass,8);
      rod(mountain,vertex(start,edgeOffset,.155),vertex(end,edgeOffset,.155),.009,iron,6);
    }
  }
  for(let i=4;i<walks.links.length;i++){
    const [a,b,r]=walks.links[i];terracePath(walks.points[a],walks.points[b],r,i);
  }
  for(const i of [5,6,7,8,9,10,11,12,13,14]){
    const p=walks.points[i];cylinder(mountain,p[0],p[1]-.025,p[2],.282,.298,.05,mStone,12);
  }
  pavers.finish(mountain,'stone',.74);

  // A small teaching wing clings to the eastern slope on an independent stone footing.
  const annex=group(mountain,5.15,1.595,.32);
  const red=mat('#9b6550','brick'),green=mat('#415f5b','metal',.58,.26);
  const top=mat('#97604c','roof',.70);
  const lit=mat('#ac9778','glass',.30,.14);lit.emissive.set('#d2a46a');lit.emissiveIntensity=.39;
  box(annex,0,.09,0,1.41,.18,1.42,mSlate);
  box(annex,0,.58,-.04,1.30,.98,1.27,red);
  box(annex,0,.72,.627,1.35,.061,.105,mStone);
  for(const sx of [-.44,0,.44]){
    box(annex,sx,.68,.611,.297,.58,.04,green);box(annex,sx,.68,.641,.241,.52,.014,lit);
    box(annex,sx,.71,.650,.249,.021,.011,green);box(annex,sx,.684,.654,.017,.514,.01,green);
  }
  for(const zz of [-.38,.18]){
    box(annex,.657,.63,zz,.034,.53,.263,green);box(annex,.676,.64,zz,.012,.458,.209,lit);
  }
  for(const s of [-1,1]){
    const tile=box(annex,0,1.156,-.014+s*.354,1.55,.071,.771,top);tile.rotation.x=s*.34;
    for(let i=0;i<9;i++)rod(annex,[-.65+i*.166,1.288,-.014],[-.65+i*.166,1.03,-.014+s*.727],.0095,red,5);
  }
  rod(annex,[-.79,1.314,-.014],[.79,1.314,-.014],.027,mStone,8);
  retaining([4.42,1.04],[5.88,1.04],1.59,.64,38);
  box(annex,-.47,.027,.768,.43,.054,.25,mStone);

  // A second, lower two-bay reading loggia meets the flight of steps on the west.
  const loggia=group(mountain,-5.32,1.928,2.15);
  box(loggia,0,.034,0,1.24,.068,.74,mStone);
  box(loggia,0,.386,-.287,1.19,.69,.148,red);
  for(const x of [-.55,0,.55]){
    box(loggia,x,.391,.293,.108,.681,.102,mStone);
    box(loggia,x,.099,.293,.143,.105,.136,mStone);
  }
  box(loggia,0,.721,0,1.23,.079,.75,mStone);
  for(const s of [-1,1]){
    const roofPlane=box(loggia,0,.796,s*.208,1.37,.058,.454,top);roofPlane.rotation.x=s*.28;
  }
  box(loggia,0,.295,-.194,.91,.060,.183,'#7f684c');
  for(const x of [-.37,.37])box(loggia,x,.175,-.19,.063,.24,.10,iron);
  rod(loggia,[-.65,.879,0],[.65,.879,0],.022,red,8);
  for(const x of [-.291,.291]) {
    box(loggia,x,.459,-.207,.341,.36,.023,green);
    box(loggia,x,.46,-.191,.285,.296,.014,lit);
    box(loggia,x,.458,-.180,.017,.31,.009,green);
  }
  retaining([-5.93,2.54],[-4.74,2.54],1.925,.45,68);
  // Fractured granite outcrops emerge from the hills instead of running along a flat base.
  const rocks=new Surface();
  for(let i=0;i<111;i++) {
    const west=i<42,x=west?-7.79+frac(i,77)*1.29:i<78?3.50+frac(i,31)*3.35:-5.7+frac(i,17)*10.34;
    const z=west?-4.15+frac(i,31)*5.69:i<78?-4.52+frac(i,61)*4.05:-5.13+frac(i,91)*1.00;
    const y=height(x,z);if(y<.09||Math.abs(x+6.70)<.50&&z>-.98)continue;
    const r=.19+frac(i,12)**2*.48,points=[];
    for(let n=0;n<7;n++){
      const a=n/7*Math.PI*2,rad=r*(.69+.30*frac(i,n+4));
      points.push([x+Math.cos(a)*rad,y+.008+.13*r*frac(i,n+43),z+Math.sin(a)*rad*.76]);
    }
    const peak=[x+.07*r,y+r*(.36+.32*frac(i,1)),z-r*.13];
    const base=points.map(([xx,yy,zz])=>[xx-.025,yy-.20*r,zz]);
    for(let n=0;n<7;n++){
      const a=points[n],b=points[(n+1)%7];
      const shard=['#939083','#a3a18e','#808778','#a8a38c','#7d8374'][Math.floor(frac(i,n+2)*5)];
      rocks.tri(b,a,peak,shard);rocks.quad(a,b,base[(n+1)%7],base[n],'#777e70');
    }
  }rocks.finish(mountain,'stone');

  const needles=new Surface();
  for(let i=0;i<1170;i++) {
    const x=-7.46+frac(i,21)*14.73,z=-5.0+frac(i,43)*8.93,y=height(x,z);
    if(y<.15||Math.abs(x+.72)<5.63&&z<1.63&&z>-4.19)continue;
    if(Math.abs(x+5.32)<.70&&Math.abs(z-2.15)<.44||Math.abs(x-4.01)<1.42&&Math.abs(z-2.74)<.75||
        Math.abs(x-5.15)<.80&&Math.abs(z-.32)<.77||Math.abs(x+6.70)<.51&&z>-.98)continue;
    if(walks.links.slice(4).some(([a,b,r])=>edge(x,z,walks.points[a],walks.points[b])[0]<r+.14))continue;
    if(watercourse.slice(1).some((p,j)=>edge(x,z,watercourse[j],p)[0]<.158))continue;
    for(let f=0;f<5;f++){
      const a=frac(i,f+18)*Math.PI*2,reach=.13+.16*frac(i,f+13),wid=.021+.017*frac(i,f);
      const side=[-Math.sin(a)*wid,Math.cos(a)*wid],dx=Math.cos(a)*reach,dz=Math.sin(a)*reach;
      const base=[x,y+.002,z],top=[x+dx*.30,y+reach*.75,z+dz*.30],tip=[x+dx,y+reach*.53,z+dz];
      const l=[top[0]+side[0],top[1]-.018,top[2]+side[1]],r=[top[0]-side[0],top[1]-.018,top[2]-side[1]];
      const shade=['#536b48','#737e4d','#6e8459','#839062','#74835a'][Math.floor(frac(i+f,17)*5)];
      needles.tri(base,l,top,shade);needles.tri(base,top,r,shade);needles.tri(l,tip,top,shade);needles.tri(top,tip,r,shade);
    }
  }needles.finish(mountain,'leaf');
  for(const [x,z,h] of [[-7.21,-2.18,1.80],[-6.58,-3.40,1.28],[-4.16,-4.72,1.61],[2.65,-4.91,1.78],
    [4.83,-3.99,1.37],[6.57,-1.36,1.39],[6.29,.11,.86]]){
    k.tree?.(mountain,x,height(x,z)-.02,z,h,'broad');
  }

  // Rain-fed shrub drifts knit adjacent ledges together. Each irregular woody
  // crown has a shaded interior and individual leaves around its silhouette.
  const undergrowth=new Surface(),blossom=new Surface(),ivy=new Surface();
  const interior=['#426247','#4b694a','#506d48','#54734d','#486548'];
  const foliage=['#476a4e','#53794f','#5a8155','#709054','#638759','#486f54','#759267'];
  function leafBlade(buf,x,y,z,a,l,w,rise,color) {
    const dx=Math.cos(a)*l,dz=Math.sin(a)*l,sx=-Math.sin(a)*w,sz=Math.cos(a)*w;
    const base=[x,y,z],tip=[x+dx,y+rise,z+dz];
    const m=[x+dx*.47,y+rise*.50+w*.32,z+dz*.47],spine=[m[0],m[1]+w*.44,m[2]];
    const left=[m[0]+sx,m[1],m[2]+sz],right=[m[0]-sx,m[1],m[2]-sz];
    buf.tri(base,left,spine,color);buf.tri(left,tip,spine,color);
    buf.tri(base,spine,right,color);buf.tri(spine,tip,right,color);
  }
  function freeSpace(x,z) {
    if(z>3.79||z<1.53||x<-6.23||x>6.14)return 0;
    let free=4;
    for(let i=4;i<walks.links.length;i++){
      const [a,b,r]=walks.links[i];
      free=Math.min(free,edge(x,z,walks.points[a],walks.points[b])[0]-r-.048);
    }
    // Distance to the lab, loggia and stream. The clay-paved terraces stay open.
    for(const [cx,cz,ex,ez] of [[4.01,2.74,1.32,.66],[-5.32,2.15,.63,.40],[.0,.85,5.5,.67]]){
      const dx=Math.abs(x-cx)-ex,dz=Math.abs(z-cz)-ez;
      free=Math.min(free,Math.max(dx,dz)<0?0:Math.hypot(Math.max(0,dx),Math.max(0,dz)));
    }
    for(let i=1;i<watercourse.length;i++)free=Math.min(free,edge(x,z,watercourse[i-1],watercourse[i])[0]-.12);
    return free;
  }
  function shrub(x,z,rx,rz,h,seed,bloom) {
    const points=[],middle=[];
    const y=height(x,z),center=[x+.08*rx,y+h,z-.035*rz];
    for(let n=0;n<13;n++){
      const a=n/13*Math.PI*2,g=.71+.26*frac(seed,n),dx=Math.cos(a)*rx*g,dz=Math.sin(a)*rz*g;
      points.push([x+dx,height(x+dx,z+dz)+.014,z+dz]);
      const xx=x+dx*.72,zz=z+dz*.74;
      middle.push([xx,height(xx,zz)+h*(.47+.24*frac(n,seed+17)),zz]);
    }
    for(let n=0;n<13;n++){
      const j=(n+1)%13,color=interior[Math.floor(frac(seed,n+3)*5)];
      undergrowth.quad(points[n],points[j],middle[j],middle[n],color);
      undergrowth.tri(middle[n],middle[j],center,color);
    }
    for(let f=0;f<45;f++){
      const a=frac(seed+f,37)*Math.PI*2,r=Math.sqrt(frac(seed,f+21));
      const xx=x+Math.cos(a)*rx*r*.93,zz=z+Math.sin(a)*rz*r*.90;
      const yy=height(xx,zz)+h*(.23+.77*Math.sqrt(1-.87*r*r))+.038*(frac(seed+f,17)-.5);
      const l=Math.min(.16,(rx+rz)*(.15+.14*frac(seed,f+5)));
      leafBlade(undergrowth,xx,yy,zz,a+.61*(frac(seed+f,96)-.5),l,l*.25,(.74-r)*l,
        foliage[Math.floor(frac(seed,f+17)*foliage.length)]);
    }
    if(bloom){
      for(let head=0;head<3;head++){
        const a=frac(seed,head+23)*Math.PI*2,r=.45*frac(head,seed);
        const bx=x+Math.cos(a)*rx*r,bz=z+Math.sin(a)*rz*r,by=height(bx,bz)+h+.018;
        const size=.035+.023*frac(seed,head);
        for(let fl=0;fl<11;fl++){
          const k=fl*2.399,r=Math.sqrt(fl/11),xx=bx+Math.cos(k)*size*r,zz=bz+Math.sin(k)*size*r;
          const yy=by+size*.43*(1-r*r);
          for(let p=0;p<4;p++)leafBlade(blossom,xx,yy,zz,k+p*1.5708,.025,.009,.010,
            ['#c1c9aa','#afb6af','#ccbaa6','#b7bdab'][Math.floor(frac(seed+fl,p+1)*4)]);
        }
      }
    }
  }
  // Plant in swathes. Breathing space at the two switchbacks keeps the route clear.
  const beds=[[-5.56,3.19,1.50,.78],[-3.52,2.86,1.85,.64],[-1.78,2.09,2.32,.68],[-.04,2.13,1.85,.69],
    [1.55,2.34,1.66,.84],[2.78,1.74,1.18,.41],[.86,3.55,1.95,.54],[4.62,3.59,1.45,.39],[-3.33,3.61,1.83,.36]];
  for(let b=0;b<beds.length;b++){
    const [cx,cz,span,depth]=beds[b];
    for(let m=0;m<26;m++){
      const q=71*b+m,theta=frac(q,81)*Math.PI*2,rad=Math.sqrt(frac(q,44));
      const x=cx+Math.cos(theta)*span*rad,z=cz+Math.sin(theta)*depth*rad;
      const free=freeSpace(x,z),limit=Math.min(.47,free-.020);
      if(limit<.12||height(x,z)<.09)continue;
      const rx=Math.min(limit,.18+.37*frac(q,28)),rz=rx*(.59+.22*frac(q,88));
      shrub(x,z,rx,rz,.14+.32*rx+.09*frac(q,42),q+460,b%3===0&&m%4===0);
    }
  }
  // Creepers drape down two of the steep outer faces, rooted above the stone
  // rather than growing through it. The pendulous foliage breaks up the cut.
  for(let i=0;i<80;i++){
    const x=-1.46+frac(i,12)*4.10,z=1.67+frac(i,87)*.39;
    if(freeSpace(x,z)<.17)continue;
    const length=.20+.45*frac(i,71);
    for(let j=0;j<7;j++){
      const q=j/7,xx=x+.072*Math.sin(i+q*5),zz=z+q*length*.65;
      if(freeSpace(xx,zz)<.10)break;
      const y=height(xx,zz)+.021;
      leafBlade(ivy,xx,y,zz,i+q*3,.079,.035,.024,foliage[(i+j)%foliage.length]);
    }
  }
  undergrowth.finish(mountain,'leaf');blossom.finish(mountain,'leaf');ivy.finish(mountain,'leaf');

  const stream=new Surface(),bed=new Surface(),waterSamples=[];
  const waterTones=['#608f8a','#659a91','#6fa298','#537d7a'];
  let j=0;
  for(let i=1;i<watercourse.length;i++){
    const a=watercourse[i-1],b=watercourse[i],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
    const ex=-dz/len,ez=dx/len;
    for(let si=0;si<6;si++,j++){
      const t=si/6,u=(si+1)/6;
      const p=[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
      const q=[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];
      function bank(p,s,dy=0){return[p[0]+ex*s,p[1]+dy,p[2]+ez*s];}
      const w=.095+.030*Math.sin(j*.28);
      bed.quad(bank(p,-w-.05,-.01),bank(p,w+.05,-.01),bank(q,w+.05,-.01),bank(q,-w-.05,-.01),'#5d716a');
      stream.quad(bank(p,-w),bank(p,w),bank(q,w),bank(q,-w),waterTones[(i+si)%4]);
      waterSamples.push([p,ex,ez]);
    }
  }
  bed.finish(mountain,'stone');stream.finish(mountain,'glass',.23,.26);
  const glint=mat('#c2d7c6','glass',.30,.20);glint.emissive.set('#7bafa4');glint.emissiveIntensity=.29;
  const ripples=new T.InstancedMesh(new T.SphereGeometry(1,7,4),glint,23);
  ripples.frustumCulled=false;
  k.dynamic?.(ripples);ripples.userData.dynamic=true;mountain.add(ripples);
  const matrixObj=new T.Object3D();
  function updateWater(time){
    for(let i=0;i<ripples.count;i++){
      const f=(time*8.8+frac(i,97)*waterSamples.length)%(waterSamples.length-1);
      const n=Math.floor(f),t=f-n,[a,ex,ez]=waterSamples[n],[b]=waterSamples[n+1],offset=(frac(i,79)-.5)*.115;
      matrixObj.position.set(mix(a[0],b[0],t)+ex*offset,mix(a[1],b[1],t)+.018,mix(a[2],b[2],t)+ez*offset);
      matrixObj.rotation.y=Math.atan2(ex,ez);matrixObj.scale.set(.015+.012*frac(i,28),.012,.053);
      matrixObj.updateMatrix();ripples.setMatrixAt(i,matrixObj.matrix);
    }
    ripples.instanceMatrix.needsUpdate=true;
  }
  updateWater(0);
  return updateWater;
}
