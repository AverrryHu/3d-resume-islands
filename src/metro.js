// A local commuter line connects the two ends of the raised shopping street.
export function buildMetro(k) {
  const {THREE:T,group:island,box,mesh}=k;
  const createMaterial=(color,roughness=.6,metalness=.22,emissive=0,intensity=0)=>
    new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:intensity});
  const lintel=createMaterial(0x667b86), concrete=createMaterial(0x9a9a94,.86,.01);
  const rail=createMaterial(0xaab8b9,.34,.6), track=createMaterial(0x43515a,.86,.16);
  const bronze=createMaterial(0xa77856,.48,.47), cream=createMaterial(0xe0ddd0,.4,.43);
  const jade=createMaterial(0x347878,.34,.45),rubber=createMaterial(0x24323a,.77,.11);
  const glass=createMaterial(0x365a6b,.2,.48,0x44737e,.23);
  const litGlass=createMaterial(0x9cb1aa,.28,.31,0xffc985,.69);
  const lamp=createMaterial(0xf6d9a7,.30,.19,0xffce9b,1.25);
  const red=createMaterial(0xeb8153,.30,.21,0xe35c3c,.64);
  const group=(parent,name)=>{const g=new T.Group();g.name=name;parent.add(g);return g};
  const corridor=group(island,'metro-viaduct');
  const railZ=-.18,railY=2.43,unit=new T.BoxGeometry(1,1,1);
  const block=(x,y,z,w,h,d,m)=>box(corridor,x,y,z,w,h,d,m);
  block(0,railY-.20,railZ,13.8,.30,.91,concrete);
  for(const side of [-1,1]){
    block(0,railY-.24,railZ+side*.433,13.88,.26,.08,lintel);
    block(0,railY-.14,railZ+side*.478,13.91,.055,.043,bronze);
    block(0,railY-.021,railZ+side*.386,13.87,.19,.062,concrete);
    block(0,railY+.044,railZ+side*.20,13.58,.06,.04,rail);
  }
  block(0,railY-.04,railZ,13.72,.09,.70,track);
  for(let j=0;j<42;j++)block(-6.51+j*.32,railY+.012,railZ,.089,.065,.60,lintel);
  for(const x of [-6.36,-3.05,.87,4.34,6.37]){
    block(x,1.07,railZ,.28,1.93,.34,concrete);block(x,.155,railZ,.51,.20,.58,concrete);
    const cap=mesh(corridor,new T.CylinderGeometry(.41,.18,.36,4),concrete,x,2.10,railZ);
    cap.rotation.y=Math.PI/4;cap.scale.z=1.24;
    for(const s of [-1,1])block(x,2.22,railZ+s*.29,.30,.10,.08,rubber);
  }
  // Raised passenger platforms at the two termini. The side facing the tracks is open.
  for(const dir of [-1,1]){
    const x=dir*5.31,z=railZ-.85;
    block(x,railY+.08,z,2.62,.15,.83,concrete);block(x,railY+.166,z+.31,2.56,.016,.092,bronze);
    for(const off of [-1.02,1.02]){block(x+off,railY+.58,z-.25,.071,.87,.071,rail);block(x+off,1.20,z-.17,.17,2.12,.19,concrete);}
    block(x,railY+1.06,z,2.84,.095,.92,lintel);block(x,railY+1.003,z+.27,2.67,.018,.063,lamp);
    block(x,railY+.79,z-.19,.81,.22,.045,jade);
    for(const off of [-.49,.48])block(x+off,railY+.40,z-.19,.49,.065,.24,bronze);
  }
  // The eastern entrance descends into the unoccupied space behind the viaduct.
  for(let i=0;i<14;i++)block(6.74,railY+.105-i*.160,railZ-.64-i*.167,.46,.154,.19,concrete);
  const handrail=(a,b)=>{
    const v=new T.Vector3(...b).sub(new T.Vector3(...a));
    const obj=mesh(corridor,new T.CylinderGeometry(.026,.026,v.length(),7),rail);
    obj.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
    obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  };
  for(const x of [6.50,6.98])handrail([x,railY+.52,railZ-.65],[x,.88,railZ-2.82]);

  const train=group(island,'metro-shuttle');train.userData.dynamic=true;
  for(const [index,center] of [-.88,.88].entries()){
    const car=group(train,'metro-car-'+index);car.position.x=center;
    const batches=new Map();
    const piece=(x,y,z,w,h,d,material)=>{
      if(!batches.has(material))batches.set(material,[]);
      batches.get(material).push([x,y,z,w,h,d]);
    };
    piece(0,.29,0,1.63,.39,.53,cream);piece(0,.549,0,1.55,.23,.52,glass);
    piece(0,.685,0,1.58,.055,.56,cream);piece(0,.728,0,.57,.074,.32,lintel);
    for(const side of [-1,1]){
      const zz=side*.269;
      piece(0,.295,zz,1.60,.059,.021,jade);
      for(const off of [-.61,-.16,.17,.61])piece(off,.545,zz,.205,.145,.019,litGlass);
      for(const off of [-.39,.39]){
        piece(off,.422,zz,.183,.38,.022,rail);
        for(const d of [-.043,.043])piece(off+d,.53,zz+side*.014,.066,.117,.014,glass);
        piece(off,.394,zz+side*.014,.009,.28,.012,rubber);
      }
      for(const off of [-.56,.56])piece(off,.087,side*.198,.29,.134,.065,rubber);
    }
    const end=index===0?-1:1;
    piece(end*.826,.351,0,.045,.35,.49,cream);piece(end*.796,.546,0,.045,.214,.45,glass);
    for(const s of [-1,1])piece(end*.853,.32,s*.155,.017,.045,.080,index===0?red:lamp);
    for(const [material,items] of batches){
      const p=[],norm=[],uv=[],indices=[],{position,normal,uv:tex}=unit.attributes;
      for(const [x,y,z,w,h,d] of items){
        const offset=p.length/3;
        for(let i=0;i<position.count;i++){
          p.push(x+w*position.getX(i),y+h*position.getY(i),z+d*position.getZ(i));
          norm.push(normal.getX(i),normal.getY(i),normal.getZ(i));uv.push(tex.getX(i),tex.getY(i));
        }
        for(const n of unit.index.array)indices.push(offset+n);
      }
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geometry.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);
      mesh(car,geometry,material);
    }
    // Large curved cab glazing and low nose catch the key light from three-quarter view.
    const nose=mesh(car,new T.CylinderGeometry(.22,.245,.245,12),cream,end*.765,.342,0);
    nose.scale.set(.49,1,1);
  }
  box(train,0,.315,0,.23,.33,.37,rubber);
  const lightBanks=Array.from({length:6},(_,i)=>({
    phase:i*1.18,material:createMaterial(0xa6aaa2,.35,.21,i%2?0xffc795:0xb6d4cc,.45),panels:[]
  }));
  // The towers are staggered in plan, leaving an open street and a strip of sky between them.
  function tower(x,z,w,d,height,cap,rows,cols){
    const podium=createMaterial(0x465861,.60,.28),main=createMaterial(cap,.26,.52);
    block(x,height/2+.12,z,w,height,d,main);
    block(x,height+.12,z,w+.09,.10,d+.08,rail);block(x,height+.32,z,w*.63,.31,d*.69,lintel);
    for(let row=0;row<rows;row++){
      const yy=.52+(height-.72)*(row/(rows-1));
      block(x,yy,z+d/2+.003,w+.015,.046,.027,podium);
      for(let c=0;c<cols;c++){
        const xx=x+(c+.5-cols/2)*(w/cols);
        if((row*7+c*13+Math.round(x*11)+1000)%8<3){
          const bank=lightBanks[(row*5+c*3+cols)%lightBanks.length];
          bank.panels.push([xx,yy+.138,z+d/2+.025,w/cols*.70,.185,.024]);
        }
      }
    }
    for(const side of [-1,1])for(let c=0;c<3;c++)block(x+side*(w/2+.015),height/2+.10,z+(c-1)*d*.34,.030,height-.09,.041,rail);
  }
  tower(.30,-3.64,1.19,.94,5.05,0x617687,11,4);
  tower(4.57,-3.36,1.66,1.14,5.96,0x626475,14,4);
  for(const {material,panels} of lightBanks){
    if(!panels.length)continue;
    const pos=[],nor=[],index=[];
    for(const [x,y,z,w,h] of panels){
      const base=pos.length/3;
      pos.push(x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z);
      nor.push(0,0,1,0,0,1,0,0,1,0,0,1);index.push(base,base+1,base+2,base,base+2,base+3);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geometry.setIndex(index);
    const rooms=mesh(corridor,geometry,material);rooms.name='commuter-office-lights';rooms.userData.dynamic=true;
  }
  const update=(time)=>{
    // Cosine easing with a dwell at each end gives the shuttle time to unload.
    const phase=((time+5.1)%24+24)%24;
    const departure=phase<12?phase:phase-12;
    const t=Math.max(0,Math.min(1,(departure-1.55)/8.90));
    const travel=.5-.5*Math.cos(Math.PI*t);
    train.position.set((phase<12?1:-1)*(-4.53+9.06*travel),railY+.093,railZ);
    for(const {material,phase:p} of lightBanks){
      const wave=.5+.5*Math.sin(time*.29+p);
      material.emissiveIntensity=.14+1.18*wave*wave*wave;
    }
  };
  update(0);k.ambient?.(update);
}
