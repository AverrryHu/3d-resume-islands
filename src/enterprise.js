import {buildRiverside} from './riverside.js';
export function buildEnterprise(k) {
  const { THREE: T, group: island, box, cylinder, ball, mesh } = k;
  const tau = Math.PI * 2;
  function finish(color, surface, roughness, metalness, glow, amount=0) {
    const m=new T.MeshStandardMaterial({color,roughness,metalness,emissive:glow??0,emissiveIntensity:amount});
    m.userData.surface=surface;
    return m;
  }
  const stone=finish('#afa99e','stone',.84,.04);
  const cement=finish('#6f7475','stone',.81,.08);
  const granite=finish('#414852','stone',.73,.12);
  const metal=finish('#647881','metal',.45,.55);
  const alu=finish('#a4abad','metal',.37,.62);
  const charcoal=finish('#293440','metal',.63,.32);
  const satin=finish('#152331','metal',.53,.39);
  const copper=finish('#ac7961','metal',.48,.55);
  const pine=finish('#a88a65','wood',.76,.1);
  const navyGlass=finish('#304858','glass',.24,.53,'#254c6a',.18);
  const violetGlass=finish('#584c61','glass',.25,.50,'#67426c',.19);
  const steelGlass=finish('#54707a','glass',.20,.44,'#315d72',.19);
  const navy=finish('#0e2030','glass',.29,.30);
  const warm=finish('#c6a48c','glass',.30,.2,'#ffbd8a',.72);
  const mint=finish('#93d2ca','glass',.26,.17,'#7adacb',.67);
  const lavender=finish('#bd96c5','glass',.32,.14,'#e9a8df',.77);
  const white=finish('#cad5cd','metal',.44,.37);
  const panelPlane=new T.PlaneGeometry(1,1);
  const lampBall=new T.SphereGeometry(1,9,6);

  function group(parent,x=0,y=0,z=0) {
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function beam(parent,a,b,r,mat,sides=8) {
    const start=new T.Vector3(...a),end=new T.Vector3(...b);
    const delta=end.clone().sub(start),mid=start.addScaledVector(delta,.5);
    const m=cylinder(parent,mid.x,mid.y,mid.z,r,r,delta.length(),mat,sides);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;
  }
  function cable(parent,points,radius,mat) {
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal');
    return mesh(parent,new T.TubeGeometry(curve,Math.max(12,points.length*4),radius,5,false),mat);
  }
  function housetop(parent,x,y,z,size,mat) {
    const ring=mesh(parent,new T.TorusGeometry(size,.025,6,48),mat,x,y,z);
    ring.rotation.x=Math.PI/2;return ring;
  }
  function bulb(parent,x,y,z,r,mat) {
    const o=mesh(parent,lampBall,mat,x,y,z);o.scale.set(r,r,r);return o;
  }
  function dynamic(o) {o.userData.dynamic=o.userData.keep=true;return o;}
  // Animated emitters share one draw call per surface while retaining their original
  // material instances after the world's static geometry is batched.
  function retainLights(root, materials) {
    root.updateWorldMatrix(true,true);
    const inverse=root.matrixWorld.clone().invert();
    for(const mat of materials){
      const batch=[];
      function scan(o){
        if(o.userData.dynamic||o.userData.keep)return;
        if(o.isMesh&&o.material===mat){batch.push(o);return;}
        for(const child of o.children)scan(child);
      }
      for(const child of root.children)scan(child);
      if(!batch.length)continue;
      const count=batch.reduce((sum,o)=>sum+(o.geometry.index?.count??o.geometry.attributes.position.count),0);
      const positions=new Float32Array(3*count),normals=new Float32Array(3*count);
      const v=new T.Vector3(),n=new T.Vector3(),local=new T.Matrix4(),nm=new T.Matrix3();
      let offset=0;
      for(const part of batch){
        const geom=part.geometry;
        local.multiplyMatrices(inverse,part.matrixWorld);nm.getNormalMatrix(local);
        const p=geom.attributes.position,normal=geom.attributes.normal,idx=geom.index;
        for(let i=0,end=idx?.count??p.count;i<end;i++){
          const j=idx?idx.getX(i):i;
          v.fromBufferAttribute(p,j).applyMatrix4(local).toArray(positions,offset);
          n.fromBufferAttribute(normal,j).applyMatrix3(nm).normalize().toArray(normals,offset);
          offset+=3;
        }
        part.removeFromParent();
      }
      const geom=new T.BufferGeometry();
      geom.setAttribute('position',new T.BufferAttribute(positions,3));
      geom.setAttribute('normal',new T.BufferAttribute(normals,3));
      geom.computeBoundingSphere();dynamic(mesh(root,geom,mat));
    }
  }
  function plaque(parent,label,x,y,z,w,h,face='#a6c4c5',bg='#1d3542') {
    let mat=navy;
    if(typeof document!=='undefined'){
      try{
        const c=document.createElement('canvas');c.width=500;c.height=Math.max(65,Math.round(500*h/w));
        const ctx=c.getContext('2d');
        if(ctx) {
          ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=face;
          ctx.textAlign='center';ctx.textBaseline='middle';
          ctx.font='550 '+Math.round(c.height*.66)+'px "PingFang SC", "Microsoft YaHei", sans-serif';
          ctx.fillText(label,c.width/2,c.height*.54,c.width*.96);
          const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
          mat=new T.MeshBasicMaterial({map:t,toneMapped:false});
        }
      } catch {}
    }
    const p=mesh(parent,panelPlane,mat,x,y,z);p.scale.set(w,h,1);return p;
  }
  function texture(size,calc) {
    const bytes=new Uint8Array(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
      const c=calc(x,y);const p=4*(y*size+x);
      bytes[p]=c[0];bytes[p+1]=c[1];bytes[p+2]=c[2];bytes[p+3]=255;
    }
    const t=new T.DataTexture(bytes,size,size,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
    return t;
  }

  // The river cuts across the site, separating the dense skyline from the small laboratory.
  const water=finish('#8db5bf','glass',.20,.39,'#a0c5cf',.62);
  const reflection=texture(256,(x,y)=>{
    const u=x/255,v=y/255;
    const folds=.5+.5*Math.sin(35*v+1.4*Math.sin(u*63+v*9))*.63+.185*Math.sin(v*129+u*38);
    const glint=Math.pow(Math.max(folds,0),4);
    const pink=Math.exp(-((u-.22+Math.sin(v*24)*.027)**2)/.010);
    const cyan=Math.exp(-((u-.55+Math.sin(v*18)*.021)**2)/.009);
    const amber=Math.exp(-((u-.78+Math.sin(v*28)*.024)**2)/.008);
    return [40+152*glint*pink+26*glint*cyan+140*glint*amber,81+43*glint*pink+116*glint*cyan+73*glint*amber,96+102*glint*(pink+cyan)+33*glint*amber];
  });
  reflection.wrapS=reflection.wrapT=T.RepeatWrapping;
  water.map=water.emissiveMap=reflection;
  function quay(cx,cz,length,depth){
    box(island,cx,.17,cz,length,.34,depth,granite);
    box(island,cx,.35,cz,length+.045,.085,depth+.035,stone);
  }
  quay(0,-2.49,13.22,.17);quay(1.56,-.53,10.15,.17);
  quay(-3.61,.40,.17,1.96);quay(-5.14,1.35,3.18,.17);
  for(let i=0;i<45;i++) box(island,-6.43+i*.293,.19,-2.399,.017,.25,.009,cement);
  box(island,-.03,.123,-3.25,13.25,.24,1.52,cement);
  for(const [cx,cz,w,d] of [[1.52,1.62,10.15,3.93],[-5.10,2.45,3.00,2.27]]){
    box(island,cx,.16,cz,w,.31,d,granite);
    box(island,cx,.35,cz,w+.035,.14,d-.012,stone);
  }
  for(let i=0;i<27;i++) {
    const x=-6.5+i*.50;
    box(island,x,.424,2.77,.011,.007,1.46,cement);
  }
  box(island,-.02,.426,2.76,13.32,.02,.034,metal);
  for(const x of [-6.50,-5.79,-5.08,-4.37,-3.66]) {
    box(island,x,.748,1.42,.046,.65,.049,metal);
  }
  beam(island,[-6.50,1.065,1.42],[-3.66,1.065,1.42],.032,alu);
  beam(island,[-6.50,.78,1.42],[-3.66,.78,1.42],.017,metal);
  for(const z of [-.37,.24,.86])box(island,-3.55,.75,z,.049,.66,.05,metal);
  beam(island,[-3.55,1.065,-.37],[-3.55,1.065,1.42],.032,alu);

  const city=group(island);
  const cityLight=finish('#9ab0c5','glass',.22,.21,'#bfcfff',.36);
  const skylineStripe=finish('#ad8599','glass',.33,.21,'#f6a1c3',.43);
  const pearl=group(city,-4.85,.268,-3.18);
  const plum=finish('#ad7792','metal',.43,.50,'#82435c',.26);
  const pearlRim=finish('#b1a6a9','metal',.41,.61);
  // Three splayed legs, two ruby observation spheres and a slim antenna give the Pearl its profile.
  const tri=[0,2.0944,4.1888];
  for(const a of tri){
    const dx=Math.sin(a),dz=Math.cos(a);
    beam(pearl,[1.01*dx,.01,.73*dz],[.35*dx,1.64,.29*dz],.092,alu,12);
    beam(pearl,[.35*dx,1.64,.29*dz],[.26*dx,4.60,.23*dz],.067,pearlRim,12);
    cylinder(pearl,1.01*dx,.08,.73*dz,.20,.24,.16,cement,12);
  }
  cylinder(pearl,0,2.97,0,.119,.16,4.94,pearlRim,16);
  for(const [y,r] of [[1.70,.74],[4.63,.54],[5.63,.17]]){
    ball(pearl,0,y,0,r,r*.91,r,plum);
    for(const a of [-.64,-.25,.22,.65]){
      const rr=r*Math.sqrt(1-a*a)+.012;
      cylinder(pearl,0,y+a*r*.91,0,rr,rr+.002,.053,Math.abs(a)>.5?pearlRim:navyGlass,32);
    }
    for(const a of [-.43,.36]){
      const rr=r*Math.sqrt(1-a*a)+.013;
      cylinder(pearl,0,y+a*r*.91,0,rr,rr,.024,skylineStripe,32);
    }
    for(let n=0;n<28;n++){
      const a=n*tau/28, rr=r*.993;
      const stripe=box(pearl,Math.sin(a)*rr,y,Math.cos(a)*rr,.025,r*.34,.017,pearlRim);
      stripe.rotation.y=a;
    }
  }
  for(const y of [2.75,3.6,3.84])cylinder(pearl,0,y,0,.26,.26,.105,metal,16);
  cylinder(pearl,0,5.3,0,.052,.118,1.22,white,12);
  cylinder(pearl,0,6.02,0,.012,.043,.92,alu,10);bulb(pearl,0,6.49,0,.036,lavender);

  // Curved, tapered tower skin gathers around an eccentric twisting crown.
  const tower=group(city,-2.56,.27,-3.27);
  const tiers=36,sides=22,positions=[],normals=[],indices=[];
  function shell(t,a,scale=1) {
    const angle=a+.98*t;
    const profile=.78*(1-.57*t)*(1+.115*Math.cos(3*a+.33))*scale;
    return [Math.sin(angle)*profile+.11*t,t*7.08,Math.cos(angle)*profile*.81];
  }
  for(let j=0;j<=tiers;j++)for(let n=0;n<sides;n++){
    const t=j/tiers,a=n*tau/sides;positions.push(...shell(t,a));normals.push(Math.sin(a+.98*t),.083,Math.cos(a+.98*t));
    if(j<tiers){const v=j*sides+n,next=j*sides+(n+1)%sides;indices.push(v,next,v+sides,next,next+sides,v+sides);}
  }
  const shellGeometry=new T.BufferGeometry();
  shellGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));shellGeometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));shellGeometry.setIndex(indices);
  const skin=navyGlass.clone();skin.side=T.DoubleSide;mesh(tower,shellGeometry,skin);
  for(let n=0;n<13;n++) cable(tower,Array.from({length:12},(_,j)=>shell(j/11,n*tau/13,1.014)),n%4===0?.028:.014,n%4===0?alu:metal);
  for(let j=1;j<=24;j++){
    const t=j/25;const list=Array.from({length:sides+1},(_,n)=>shell(t,n*tau/sides,1.02));
    for(let n=0;n<sides;n++) beam(tower,list[n],list[n+1],.012,(j%7===0&&n%5<3)?cityLight:metal,5);
  }
  cylinder(tower,.105,7.045,0,.37,.36,.080,cityLight,24);
  cylinder(tower,.10,7.15,0,.12,.31,.15,metal,18);

  // Tapered neighboring tower with the open aperture of the Financial Center.
  const swfc=group(city,-.99,.28,-3.35);
  const outline=new T.Shape();
  outline.moveTo(-.56,0);outline.lineTo(.56,0);outline.lineTo(.38,5.62);outline.lineTo(-.40,5.49);outline.closePath();
  const aperture=new T.Path();aperture.moveTo(-.275,5.34);aperture.lineTo(.24,5.41);aperture.lineTo(.17,4.93);aperture.lineTo(-.23,4.92);aperture.closePath();outline.holes.push(aperture);
  const prism=new T.ExtrudeGeometry(outline,{depth:.62,bevelEnabled:false,curveSegments:2});mesh(swfc,prism,steelGlass,0,0,-.31);
  for(const [a,b] of [[[ -.56,0,.322],[-.40,5.48,.322]],[[.56,0,.322],[.38,5.61,.322]],[[-.40,5.48,.322],[.38,5.61,.322]],[[-.23,4.90,.324],[.18,4.91,.324]]])beam(swfc,a,b,.028,alu,6);
  for(let n=1;n<21;n++){const y=n*.226,w=1.10-y*.059;box(swfc,0,y,.320,w,.024,.015,n%7===0?cityLight:metal);}
  const jin=group(city,.45,.26,-3.31);
  for(let j=0;j<10;j++){
    const w=1.27-j*.096,y=.43*j;
    box(jin,0,y+.212,0,w,.41,w*.77,j%2===0?navyGlass:steelGlass);
    box(jin,0,y+.415,0,w+.044,.056,w*.77+.06,j%3===1?cityLight:alu);
    for(const n of [-.28,.28])box(jin,n*w,y+.20,w*.39,.042,.36,.028,metal);
  }
  cylinder(jin,0,4.72,0,.024,.153,.96,metal,8);bulb(jin,0,5.20,0,.032,warm);
  // River warehouses have become low glass civic buildings and a stone embankment.
  for(const [x,w,h] of [[2.22,1.19,1.92],[3.51,.79,2.50],[4.60,.96,1.51],[5.58,.88,1.03],[-6.22,.65,1.41]]){
    box(city,x,h*.5+.28,-3.19,w,h,.76,violetGlass);
    for(let j=0;j<Math.floor(h/.30);j++) {
      const y=.55+j*.30;
      box(city,x,y,-2.793,w*.91,.072,.028,j%2?cityLight:metal);
      for(let n=0;n<3;n++) box(city,x+w*(n-1)*.27,y,-2.769,.033,.095,.025,navy);
    }
    box(city,x,h+.30,-3.19,w+.09,.065,.83,metal);
  }

  // Full-size ferry silhouette within the model: passenger deck, pilot house, fenders and wake.
  const ferry=group(island,-5.04,.205,-.24);ferry.rotation.y=-.38;
  const hull=new T.Shape();
  hull.moveTo(-1.01,0);hull.quadraticCurveTo(-.98,.18,-.67,.25);hull.lineTo(.63,.25);hull.quadraticCurveTo(.88,.20,1.01,0);hull.quadraticCurveTo(.91,-.20,.65,-.24);hull.lineTo(-.67,-.24);hull.quadraticCurveTo(-.98,-.18,-1.01,0);
  const hullMesh=mesh(ferry,new T.ExtrudeGeometry(hull,{depth:.15,bevelEnabled:false,curveSegments:5}),navy);hullMesh.rotation.x=-Math.PI/2;
  box(ferry,.02,.19,0,1.50,.11,.46,white);box(ferry,-.06,.327,0,1.20,.215,.37,warm);
  for(let j=0;j<7;j++)for(const side of [-1,1])box(ferry,-.61+j*.18,.34,side*.189,.029,.20,.018,navy);
  box(ferry,-.05,.46,0,1.37,.065,.48,white);box(ferry,.18,.562,0,.52,.15,.29,steelGlass);
  box(ferry,.18,.65,0,.61,.045,.35,white);cylinder(ferry,-.38,.57,0,.051,.065,.19,copper,9);
  const ferryCabin=finish('#e5b890','glass',.32,.12,'#ffba7b',.40);
  box(ferry,.445,.56,0,.018,.095,.23,ferryCabin);
  box(ferry,-.40,.535,0,.28,.111,.25,steelGlass);box(ferry,-.40,.605,0,.35,.033,.294,white);
  for(const xx of [-.76,.75])for(const zz of [-.19,.19])bulb(ferry,xx,.273,zz,.031,zz<0?mint:warm);
  dynamic(ferry);
  const moveRiver=buildRiverside(k,water,ferry,reflection);


  // A walk-in riverfront glass pavilion. Its high cantilever covers the equipment wall,
  // leaving the center and entry open to a person approaching along the promenade.
  const room=group(island,.58,0,0);
  box(room,.43,.49,.72,8.20,.12,2.12,granite);
  box(room,.43,.566,.74,8.11,.048,2.08,cement);
  for(let i=0;i<16;i++)box(room,-3.36+i*.51,.595,.72,.014,.011,2.06,granite);
  for(const zz of [0,.72,1.42])box(room,.43,.596,zz,8.05,.008,.012,granite);
  const glass=finish('#78a5b0','glass',.11,.27,'#456880',.13);
  glass.transparent=true;glass.opacity=.45;glass.depthWrite=false;
  for(const x of [-3.33,-1.75,.05,1.72,3.14,4.37]){
    box(room,x,1.73,-.249,.093,2.26,.10,alu);
    box(room,x,2.84,.04,.081,.12,.78,alu);
  }
  for(const [x,w] of [[-2.55,1.42],[-.89,1.55],[.88,1.46],[2.44,1.17],[3.73,.99]]){
    box(room,x,1.75,-.259,w,2.10,.028,glass);box(room,x,1.25,-.282,w,.045,.049,metal);
  }
  // An offset roof band turns back before the GPU rack; the exposed upper deck is visible from above.
  box(room,.51,2.92,-.04,8.25,.16,.81,satin);
  box(room,.50,3.014,-.05,8.38,.055,.88,alu);
  box(room,.53,2.833,.376,8.24,.047,.04,copper);
  for(const x of [-3.42,4.40]) {
    box(room,x,1.74,.80,.12,2.30,.11,alu);
    box(room,x,2.91,.39,.17,.11,1.18,satin);
  }
  box(room,-3.43,1.71,.26,.026,2.12,.88,glass);
  plaque(room,'企业 AI  /  滨江实验室',-.30,2.94,.395,2.94,.16,'#e3eceb','#24313b');
  const labSign=plaque(room,'AI',3.46,3.58,-.12,1.46,.91,'#cdfff8','#133c4c');
  box(room,3.46,3.075,-.16,1.82,.074,.22,satin);
  k.hit?.('inference',labSign);
  const cyanGlass=new T.MeshBasicMaterial({color:0x8df3ed,toneMapped:false});
  box(room,3.46,3.093,-.034,1.61,.032,.014,cyanGlass);
  const labLights=dynamic(new T.Group());room.add(labLights);
  const labWash=new T.PointLight(0x69f5ff,2.1,3.25,1.74);labWash.position.set(-.99,2.11,.70);labLights.add(labWash);
  // Status pulses trace the actual connection between the racks and the display.
  const stripGeo=new T.BoxGeometry(.10,.038,.033);
  const leds=[];
  const grey=new T.MeshBasicMaterial({color:0x4d717c,toneMapped:false});
  for(let i=0;i<30;i++)leds.push(mesh(labLights,stripGeo,grey,3.89-i*.201,2.741,.368));
  k.ambient(time=>{
    const cycle=(time*11)%36;
    for(let i=0;i<leds.length;i++)leds[i].material=((cycle-i+36)%36)<4?cyanGlass:grey;
    labWash.intensity=1.68+.58*Math.sin(time*1.86);
  });
  const violetStrip=finish('#bc91b0','glass',.29,.17,'#b779ab',.52);
  box(room,2.65,2.835,.401,2.17,.032,.025,violetStrip);
  box(room,-2.57,2.835,.401,1.55,.032,.025,mint);

  // A glazed mezzanine over the western wing opens onto a small roof terrace.
  // Both elevated volumes sit behind the front fascia, keeping the exhibits visible.
  const level=group(room,-1.55,3.045,-.055),softGlass=glass.clone();
  softGlass.opacity=.26;softGlass.color.setHex(0x9baabc);
  box(level,.06,.08,-.055,3.63,.16,1.10,cement);
  box(level,-.47,.84,-.39,2.31,1.39,.045,softGlass);
  box(level,-.47,.83,.33,2.31,1.36,.035,softGlass);
  box(level,-1.64,.83,-.025,.038,1.38,.75,softGlass);
  box(level,.73,.83,-.025,.038,1.38,.75,softGlass);
  for(const dx of [-1.63,-1.03,-.44,.16,.74]){
    box(level,dx,.84,.353,.032,1.40,.044,alu);
    box(level,dx,.84,-.41,.039,1.40,.043,alu);
  }
  box(level,-.44,1.56,-.02,2.66,.16,1.03,charcoal);
  box(level,-.44,1.61,-.015,2.71,.063,1.08,alu);
  box(level,-.44,1.467,.437,2.54,.035,.031,warm);
  for(const dx of [-1.18,-.26,.30]) {
    box(level,dx,.19,-.18,.35,.14,.26,granite);
    box(level,dx,.46,-.17,.32,.063,.25,pine);
    cylinder(level,dx,.30,-.17,.032,.055,.24,metal,9);
  }
  box(level,.04,.61,-.12,1.02,.065,.25,white);
  for(const dx of [-.37,.46])box(level,dx,.33,-.12,.037,.49,.14,metal);
  for(const dx of [.75,1.19,1.66])box(level,dx,.40,.36,.039,.47,.038,alu);
  beam(level,[.75,.64,.36],[1.66,.64,.36],.026,alu);
  box(level,1.65,.409,-.002,.021,.425,.69,softGlass);
  // The full wall diagram is physical geometry even when label fonts or Canvas are unavailable.
  const display=group(room,-1.12,.01,.018);
  box(display,0,1.83,0,3.80,1.54,.16,satin);
  box(display,0,1.83,.091,3.64,1.39,.034,navy);
  for(const x of [-1.86,1.86])box(display,x,1.83,.095,.032,1.46,.046,alu);
  for(const y of [1.10,2.55])box(display,0,y,.101,3.70,.026,.037,alu);
  for(const x of [-1.39,-.75,.76,1.40])box(display,x,.84,0,.054,.43,.072,metal);
  const inputLED=finish('#76acae','glass',.39,.13,'#75e8de',.37);
  const hiddenLED=finish('#8d7baf','glass',.37,.10,'#c5a0f7',.27);
  const outputLED=finish('#aeb9a5','glass',.34,.12,'#d8ffd5',.15);
  const graphMat=finish('#526c7d','metal',.45,.40,'#3c6a89',.18);
  const graphLayers=[[-.67,[1.60,1.82,2.04]],[0,[1.48,1.72,1.96,2.20]],[.67,[1.65,1.99]]];
  for(let j=0;j<graphLayers.length-1;j++){
    const [x,ys]=graphLayers[j],[nx,nys]=graphLayers[j+1];
    ys.forEach(y=>nys.forEach(ny=>beam(display,[x,y,.135],[nx,ny,.135],.012,graphMat,5)));
  }
  for(const [index,[x,ys]] of graphLayers.entries()){
    for(const y of ys) bulb(display,x,y,.150,.055,[inputLED,hiddenLED,outputLED][index]);
  }
  for(const [x,label] of [[-1.38,'输入'],[0,'计算'],[1.38,'输出']])plaque(display,label,x,2.36,.138,.54,.142);
  // A small front-profile ferry in the sample and inferred class, constructed from pixels.
  const icon=[
    '....11....',
    '...1111...',
    '.11111111.',
    '.1.1..1.1.',
    '1111111111',
    '.11111111.',
    '..111111..',
    '..........'
  ];
  for(const [center,lit] of [[-1.37,inputLED],[1.37,outputLED]]) {
    box(display,center,1.842,.138,.80,.65,.031,granite);
    box(display,center,1.842,.162,.755,.611,.027,satin);
    icon.forEach((row,iy)=>[...row].forEach((c,ix)=>{
      if(c==='1')box(display,center+(ix-4.5)*.056,2.012-iy*.056,.185,.047,.048,.014,lit);
    }));
  }
  const boxHighlight=group(display,1.37,1.84,.223);
  for(const sx of [-1,1])for(const sy of [-1,1]) {
    box(boxHighlight,sx*.296,sy*.239,0,.12,.022,.015,outputLED);
    box(boxHighlight,sx*.345,sy*.200,0,.022,.089,.015,outputLED);
  }
  dynamic(boxHighlight);boxHighlight.visible=false;
  const resultBadge=dynamic(plaque(display,'识别结果  ·  客轮',1.37,1.32,.143,.82,.128,'#ceefd5','#284c4d'));
  resultBadge.visible=false;
  const packet=dynamic(bulb(display,0,1.8,.18,.074,mint));packet.visible=false;

  const consoleGroup=group(room,-1.65,0,1.12);consoleGroup.rotation.y=-.14;
  const terminal=group(consoleGroup,0,0,0);
  box(terminal,0,.66,0,.84,.12,.49,granite);
  box(terminal,0,1.01,-.04,.48,.67,.285,charcoal);
  const slanted=group(terminal,0,1.38,.02);slanted.rotation.x=-.21;
  box(slanted,0,0,0,1.13,.60,.12,alu);
  box(slanted,0,.01,.068,1.02,.49,.026,navy);
  plaque(slanted,'图 像 推 理',-.07,.087,.092,.70,.16,'#b2ffff','#123242');
  plaque(slanted,'采集江面图像',-.14,-.099,.093,.56,.082,'#d2d7cb','#253c42');
  bulb(slanted,.39,-.105,.11,.032,mint);
  box(terminal,0,1.11,.178,.67,.062,.245,metal);
  for(let i=0;i<7;i++)for(let j=0;j<2;j++)box(terminal,-.251+i*.071,1.146,.139+j*.065,.046,.017,.039,satin);
  retainLights(display,[inputLED,hiddenLED,outputLED]);
  for(const o of [terminal,display])k.hit?.('inference',o);
  k.landmark?.('inference',[-.54,1.88,.22],(engagement,time)=>{
    const phase=(time%3.5)/3.5;
    packet.visible=engagement>.025;
    if(packet.visible){
      const route=[[-1.00,1.82],[-.67,1.82],[0,1.96],[.67,1.99],[1.02,1.89]];
      const t=Math.min(3.9999,phase*4.84),i=Math.floor(t),a=t-i;
      packet.position.set(route[i][0]*(1-a)+route[i+1][0]*a,route[i][1]*(1-a)+route[i+1][1]*a,.229);
    }
    inputLED.emissiveIntensity=.37+engagement*(.65+.9*Math.exp(-22*(phase-.12)**2));
    hiddenLED.emissiveIntensity=.27+engagement*(.55+1.8*Math.exp(-24*(phase-.48)**2));
    outputLED.emissiveIntensity=.15+engagement*(.52+1.85*Math.exp(-19*(phase-.83)**2));
    boxHighlight.visible=resultBadge.visible=engagement>.12&&phase>.56;
  });

  const racks=group(room,2.42,0,.59);racks.rotation.y=-.095;
  const fiberMats=[mint,lavender,copper,steelGlass];
  const windings=[];
  const bankMats=Array.from({length:6},(_,i)=>finish('#80acb0','glass',.32,.12,i%2?'#83dccd':'#a7c7ff',.19));
  const fanGeo=new T.CircleGeometry(.114,24);
  for(let bank=0;bank<2;bank++){
    const x=bank*.99;
    box(racks,x,.677,0,.92,.16,.77,granite);
    box(racks,x,1.67,0,.86,1.85,.69,charcoal);
    box(racks,x,1.71,.346,.77,1.66,.036,satin);
    for(const sign of [-1,1])box(racks,x+sign*.408,1.68,.373,.040,1.79,.065,alu);
    box(racks,x,2.64,0,.94,.11,.77,metal);
    for(let n=0;n<6;n++){
      const y=.94+n*.209;
      box(racks,x,y,.388,.74,.176,.073,n%2?granite:metal);
      for(let j=0;j<5;j++)box(racks,x-.235+j*.097,y,.431,.065,.091,.022,charcoal);
      for(let s=0;s<3;s++)box(racks,x+.179+s*.055,y+.02,.438,.033,.035,.014,bankMats[n]);
      for(const s of [-1,1]) box(racks,x+s*.34,y,.448,.035,.102,.037,alu);
      if(n%2===0)cable(racks,[[x+.24,y,.457],[x+.36,y-.02,.50],[x+.46,y-.08,.49],[x+.46,y-.15,.53],[x+.40,y-.17,.48]],.014,fiberMats[(n+bank)%4]);
    }
    // Hubs, pitched vanes, and guard rings are visible behind the upper ventilation grid.
    for(const side of [-1,1]){
      const cx=x+side*.19,cy=2.35,cz=.386;
      mesh(racks,fanGeo,navy,cx,cy,cz+.014);
      mesh(racks,new T.TorusGeometry(.139,.012,5,24),alu,cx,cy,cz+.023);
      const blades=group(racks,cx,cy,cz+.030);
      for(let i=0;i<5;i++){
        const a=i*tau/5;const blade=box(blades,-.058*Math.sin(a),.058*Math.cos(a),0,.045,.091,.016,metal);
        blade.rotation.z=a+.40;
      }
      bulb(racks,cx,cy,cz+.057,.033,copper);dynamic(blades);windings.push(blades);
    }
    for(let j=0;j<5;j++) box(racks,x-.27+j*.14,2.687,0,.057,.015,.54,satin);
    plaque(racks,'GPU  /  '+(bank?'B':'A'),x,2.548,.385,.54,.092,'#c1d7d6','#1f333c');
  }
  for(let i=0;i<4;i++){
    const a=i*.066;
    cable(racks,[[-.43,.815,-.21+a],[-.59,.71,-.21+a],[-.56,.60,.13+a],[-.89,.619,.05+a],[-1.1,.605,-.21+a]],.021,fiberMats[i]);
  }
  retainLights(racks,bankMats);
  k.hit?.('rack',racks);
  let rotor=0,lastTime;
  k.landmark?.('rack',[3.52,1.66,.99],(engagement,time)=>{
    const dt=lastTime===undefined?0:Math.max(0,Math.min(.15,time-lastTime));
    lastTime=time;rotor+=dt*engagement*7.3;
    windings.forEach((fan,i)=>{fan.rotation.z=rotor*(i%2?1.08:-1)});
    const phase=time%3.65;
    bankMats.forEach((m,i)=>{
      const row=Math.max(0,Math.min(1,(phase-i*.263)*3.5));
      m.emissiveIntensity=.19+engagement*(.27+row*1.75);
    });
  });

  retainLights(pearl,[plum,skylineStripe]);retainLights(tower,[cityLight]);retainLights(city,[cityLight]);
  k.hit?.('shanghai',pearl);k.hit?.('shanghai',tower);k.hit?.('shanghai',ferry);
  k.landmark?.('shanghai',[-4.85,4.90,-3.18],(engagement,time)=>{
    if(!k.ambient)moveRiver(time);
    skylineStripe.emissiveIntensity=.43+engagement*(1.60+.29*Math.sin(time*1.27));
    cityLight.emissiveIntensity=.36+engagement*1.66;
    plum.emissiveIntensity=.26+engagement*.57;
    ferryCabin.emissiveIntensity=.4+engagement*1.68;
  });

  // Public riverside furniture outside the exhibits leaves an uninterrupted walking line.
  for(const x of [-5.94,5.95]){
    cylinder(island,x,.48,-.06,.15,.18,.13,granite,12);
    cylinder(island,x,1.29,-.06,.04,.058,1.59,metal,12);
    beam(island,[x,2.08,-.06],[x+.17,2.10,.02],.041,metal);
    cylinder(island,x+.17,2.09,.02,.11,.15,.07,metal,14);
    cylinder(island,x+.17,2.052,.02,.105,.121,.021,warm,14);
  }
}
