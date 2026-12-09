// Three linked basins turn around the tip of the promenade. The ferry uses the
// front channel and the city's coloured reflections continue behind the lab.
export function buildRiverside(k,water,ferry,reflection) {
  const {THREE:T,group:island,mesh,box}=k;
  const tau=Math.PI*2;
  const live=object=>{object.userData.dynamic=true;return object;};
  const basins=[];
  function basin(name,x0,x1,cuts,nx,nz) {
    const g=new T.BufferGeometry(),n=(nx+1)*(nz+1);
    const positions=new Float32Array(n*3), normals=new Float32Array(n*3), uv=new Float32Array(n*2),index=[];
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const x=x0+(x1-x0)*i/nx,[back,front]=cuts(x),k=j*(nx+1)+i,z=back+(front-back)*j/nz;
      positions[k*3]=x;positions[k*3+1]=.222;positions[k*3+2]=z;normals[k*3+1]=1;
      uv[k*2]=(x+7.05)/14.1;uv[k*2+1]=j/nz;
      if(j<nz&&i<nx){const a=k,b=k+1,c=k+nx+1,d=c+1;index.push(a,c,b,c,d,b);}
    }
    const pos=new T.BufferAttribute(positions,3),nor=new T.BufferAttribute(normals,3);
    pos.setUsage(T.DynamicDrawUsage);nor.setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(index);
    g.computeBoundingSphere();g.boundingSphere.radius+=.10;
    const o=live(mesh(island,g,water));o.name=name;o.receiveShadow=true;
    basins.push({positions,normals,pos,nor});
    return o;
  }
  basin('huangpu-near-bank',-6.68,6.63,x=>{
    const p=Math.abs(x)/6.68;
    return [3.53,5.34-.36*p**5+.079*Math.sin(x*1.13)];
  },68,12);
  basin('huangpu-rear-bank',-6.58,6.52,()=>[-2.41,-.56],56,8);
  basin('huangpu-west-inlet',-6.61,-3.69,()=>[-.56,1.31],20,9);
  basin('huangpu-connecting-channel',-7.08,-6.64,()=>[-2.34,4.63],5,27);

  const concrete=new T.MeshStandardMaterial({color:0x737d80,roughness:.82,metalness:.12});
  const capping=new T.MeshStandardMaterial({color:0xbab5a7,roughness:.71,metalness:.16});
  const tideMark=new T.MeshStandardMaterial({color:0x57676a,roughness:.74});
  const amber=new T.MeshStandardMaterial({color:0xe3c792,emissive:0xffc783,emissiveIntensity:.9,roughness:.36});
  for(const x of [-5.91,-4.78,-3.65,-2.52,-1.39,-.26,.87,2,3.13,4.26,5.39,6.29]){
    const s=x===6.29?.66:1.11;
    box(island,x,.19,3.569,s,.32,.105,concrete);box(island,x,.382,3.559,s+.018,.075,.135,capping);
    box(island,x,.278,3.628,s,.029,.008,tideMark);
    if(s>1)box(island,x,.323,3.636,.17,.026,.027,amber);
  }
  const dockMat=new T.MeshStandardMaterial({color:0x825e49,roughness:.74,metalness:.14});
  for(const end of [-1,1]){
    const x=end*5.94;
    for(let n=0;n<8;n++)box(island,x-.55+n*.158,.353,3.91,.148,.062,.45,dockMat);
    for(const side of [-1,1]){
      box(island,x+side*.50,.241,3.91,.115,.21,.45,concrete);
      for(const z of [3.74,4.08])k.cylinder(island,x+side*.49,.438,z,.042,.05,.11,tideMark,9);
    }
  }
  // Twin offset strips follow the ferry's stern. Their widening V fades back into the river.
  const wakeMat=new T.MeshBasicMaterial({color:0x99c4c1,transparent:true,opacity:.37,side:T.DoubleSide,depthWrite:false});
  const wakeGeo=new T.BufferGeometry(),steps=24,wakeXYZ=new Float32Array((steps+1)*4*3),wakeIndex=[];
  for(let j=0;j<steps;j++)for(const n of [0,2]){
    const a=j*4+n,b=a+1,c=a+4,d=c+1;wakeIndex.push(a,b,c,b,d,c);
  }
  const wakePos=new T.BufferAttribute(wakeXYZ,3);wakePos.setUsage(T.DynamicDrawUsage);
  wakeGeo.setAttribute('position',wakePos);wakeGeo.setIndex(wakeIndex);
  const wake=live(mesh(island,wakeGeo,wakeMat));wake.name='huangpu-wake';wake.frustumCulled=false;
  const wave=(x,z,t)=>.222+.022*Math.sin(2.3*x+3.8*z-t*1.15)+.014*Math.sin(-3.7*x+6.1*z-t*1.75)+.007*Math.sin(7.8*x+8.4*z+t*2.38);
  function updateSurface(t){
    for(const {positions,normals,pos,nor} of basins){
      for(let n=0;n<positions.length;n+=3){
        const x=positions[n],z=positions[n+2],a=2.3*x+3.8*z-t*1.15,b=-3.7*x+6.1*z-t*1.75,c=7.8*x+8.4*z+t*2.38;
        positions[n+1]=.222+.022*Math.sin(a)+.014*Math.sin(b)+.007*Math.sin(c);
        const dx=.0506*Math.cos(a)-.0518*Math.cos(b)+.0546*Math.cos(c),dz=.0836*Math.cos(a)+.0854*Math.cos(b)+.0588*Math.cos(c);
        const inv=1/Math.hypot(dx,1,dz);normals[n]=-dx*inv;normals[n+1]=inv;normals[n+2]=-dz*inv;
      }
      pos.needsUpdate=nor.needsUpdate=true;
    }
    reflection.offset.y=.034*Math.sin(t*.26);reflection.offset.x=.006*Math.sin(t*.22);
  }
  // A double-ended commuter ferry changes direction at the two landing stages.
  function passage(t){
    const q=((t+5.3)%38+38)%38, leg=q<19?q:q-19, dir=q<19?1:-1;
    const u=Math.min(1,Math.max(0,(leg-2)/15)),smoothed=(1-Math.cos(Math.PI*u))*.5;
    const x=dir*(-5.83+11.66*smoothed),z=4.536+.105*Math.sin((x+.74)*.64);
    return {x,z,dir,speed:Math.sin(u*Math.PI),slope:.105*.64*Math.cos((x+.74)*.64)};
  }
  ferry.scale.setScalar(.85);ferry.name='huangpu-ferry';
  const weather=new T.Group();weather.name='pudong-weather';live(weather);island.add(weather);
  // A few wind-driven showers cross the far side of the river intermittently.
  const drops=58,rainData=new Float32Array(drops*6),rainGeo=new T.BufferGeometry();
  const rainPos=new T.BufferAttribute(rainData,3);rainPos.setUsage(T.DynamicDrawUsage);
  rainGeo.setAttribute('position',rainPos);
  const rainMat=new T.LineBasicMaterial({color:0x91add0,transparent:true,opacity:.25,depthWrite:false});
  const rainfall=new T.LineSegments(rainGeo,rainMat);rainfall.frustumCulled=false;weather.add(rainfall);
  const fract=n=>n-Math.floor(n),seeds=Array.from({length:drops},(_,j)=>[fract(Math.sin(j*1.73+.58)*854.42),fract(Math.sin(j*5.24+.63)*586.11),fract(Math.sin(j*1.07+.86)*462.17)]);
  let sampled=-1;
  const run=time=>{
    if(Math.abs(time-sampled)<1/25)return;sampled=time;
    updateSurface(time);
    const {x,z,dir,speed,slope}=passage(time);
    ferry.position.set(x,wave(x,z,time)-.023,z);ferry.rotation.set(.011*Math.sin(time*1.85),-Math.atan(slope),.010*Math.cos(time*1.18));
    const trail=Math.min(1,speed*3),heading=Math.atan(slope),cs=Math.cos(heading),sn=Math.sin(heading);
    for(let j=0;j<=steps;j++){
      const u=j/steps,s=dir*(.65+u*1.54*trail),spread=.14+.28*u,thick=(.059+.013*Math.sin(u*38-time*1.5))*(1-u)*trail;
      for(let i=0;i<4;i++){
        const side=i<2?-1:1,offset=side*(spread+(i%2?.5:-.5)*thick);
        const xx=x-cs*s-sn*offset,zz=z-sn*s+cs*offset,p=(j*4+i)*3;
        wakeXYZ[p]=xx;wakeXYZ[p+1]=wave(xx,zz,time)+.012;wakeXYZ[p+2]=zz;
      }
    }
    wakePos.needsUpdate=true;wake.visible=trail>.05;wakeMat.opacity=.34*trail;
    const shower=Math.max(0,Math.sin(time*.11+.74));
    rainfall.visible=shower>.16;rainMat.opacity=.27*shower;
    if(rainfall.visible){
      seeds.forEach(([p,q,r],j)=>{
        const yy=7.8*(1-fract(r+time*(.12+.06*q)))+.37,xx=-6.8+p*13+(yy-4.3)*.16,zz=-4.0+q*1.18;
        rainData.set([xx,yy,zz,xx-.037,yy-.19,zz+.012],j*6);
      });
      rainPos.needsUpdate=true;
    }
  };
  run(0);k.ambient?.(run);return run;
}
