import {buildMetro} from './metro.js';
import {buildCyberSkyline} from './cyber-harbour.js';
import {buildRooftopDuel} from './rooftop-duel.js';
// A model-scale internet district overlooking the harbour.
export function buildAli(k) {
  const { THREE: T, group: island }=k;
  const district=new T.Group();
  // Smaller mixed-use blocks occupy the back of the plaza and leave an
  // uninterrupted foreground street for the three full-scale installations.
  district.position.set(-.12,0,-2.32);district.scale.set(.87,.82,.63);
  island.add(district);
  const palette = {
    steel: 0x71818b, lightSteel: 0xa4afb1, darkSteel: 0x2c3a43, joint: 0x374850,
    glassDeep: 0x223c47, glass: 0x405d66, concrete: 0x777d7c, stone: 0x898c88,
    paving: 0x686d6e, bronze: 0x877363, wood: 0x906d50, gravel: 0x565d5d,
    warm: 0xffca8b, mint: 0x95b2ae
  };
  const unit = new T.BoxGeometry(1,1,1);
  function box(x,y,z,w,h,d,colour,surface='metal',parent=district) {
    const part=k.mesh(parent,unit,colour,x,y,z);
    part.scale.set(w,h,d); part.userData.surface=surface;
    return part;
  }
  function cyl(x,y,z,rt,rb,h,colour,surface='metal',steps=12) {
    const part=k.cylinder(district,x,y,z,rt,rb,h,colour,steps);
    part.userData.surface=surface;return part;
  }
  function rod(a,b,r,colour,surface='metal') {
    const A=new T.Vector3(...a), B=new T.Vector3(...b);
    const vector=B.sub(A),length=vector.length();
    const mid=A.addScaledVector(vector,.5);
    const part=k.cylinder(district,mid.x,mid.y,mid.z,r,r,length,colour,6);
    part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vector.normalize());
    part.userData.surface=surface;
    return part;
  }
  function plate(outline,y,depth,colour,surface='stone') {
    const shape=new T.Shape();
    outline.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));
    shape.closePath();
    const geom=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:1});
    geom.rotateX(-Math.PI/2);
    const part=k.mesh(district,geom,colour,0,y,0);
    part.userData.surface=surface;return part;
  }
  function retained(part) {
    part.userData.dynamic=true;part.userData.keep=true;
    return part;
  }
  const blueGlass=new T.MeshPhysicalMaterial({color:0x728b97,metalness:.31,roughness:.16,
    clearcoat:.9,clearcoatRoughness:.12,transparent:true,opacity:.28,depthWrite:false});
  const silverGlass=blueGlass.clone();silverGlass.color.setHex(0x8e9f9f);silverGlass.opacity=.26;
  // Coated opaque insulated units alternate with transparent vision panels.
  const glazing=[0x213443,0x293f52,0x334e60,0x416070,0x4a6572,0x273d49].map(color=>{
    const finish=new T.MeshPhysicalMaterial({color,metalness:.38,roughness:.17,
      clearcoat:.92,clearcoatRoughness:.11,envMapIntensity:1.10});
    finish.userData.surface='glass';return finish;
  });
  const spandrel=new T.MeshStandardMaterial({color:0x263b48,metalness:.44,roughness:.23});
  spandrel.userData.surface='glass';
  function skyReflection(col,row,seed){
    const band=Math.sin(col*.52-row*.24+seed*.67)*.55+Math.sin(col*.31+row*.14+seed)*.45;
    return glazing[Math.max(0,Math.min(4,Math.round(2+band*2)))];
  }
  function curtain(x,y,z,w,h,d,material) {
    return retained(box(x,y,z,w,h,d,material,'glass'));
  }
  const lightMaterial=(colour)=>new T.MeshBasicMaterial({color:colour,toneMapped:false});
  const windowLights=[0x87f4ef,0xfda4cb,0xc1b9ff,0xffbf83,0x9be2fa].map(lightMaterial);
  const lineLight=lightMaterial(0xdac091);
  function light(x,y,z,w,h,d,mat=lineLight) {
    return box(x,y,z,w,h,d,mat,'light');
  }
  function noise(a,b,c) {
    const value=Math.sin(a*73.73+b*65.17+c*43.39)*18931.117;
    return value-Math.floor(value);
  }

  // Raised stone courses, with irregular perimeter following the district.
  plate([[-6.35,-3.58],[-2.2,-3.88],[2.9,-3.74],[5.7,-2.88],[6.37,-1.2],[6.27,2.4],[4.72,3.26],[1.23,3.75],[-3.70,3.43],[-6.38,2.1]],.004,.075,palette.paving);
  plate([[-4.66,1.23],[4.89,1.23],[5.76,2.15],[4.51,2.98],[1.15,3.35],[-3.91,2.98],[-4.66,2.17]],.08,.047,palette.stone);
  for(let x=-3.4;x<4.5;x+=.64) box(x,.131,2.42,.012,.006,1.18,0x616b6c,'stone');
  for(const z of [2.06,2.60,2.91]) box(.36,.131,z,7.68,.006,.012,0x626c6d,'stone');

  // The curtain-wall offices are hollow at the perimeter. Recessed room backs,
  // partitions, desks and horizontal slabs give real depth behind the glazing.
  function office({x,z,w,d,ground,floors,pitch,nx,nz,seed,tower=false,glass=blueGlass}) {
    const base=.125, cap=ground+floors*pitch, face=z+d/2, side=x+w/2;
    const recess=tower?.22:.28;
    const coreX=x-.17,coreZ=z-.20,coreW=w-.75,coreD=d-.73;
    box(coreX,(cap+base)/2,coreZ,coreW,cap-base,coreD,palette.glassDeep,'glass');
    box(x-w/2+.04,(cap+base)/2,z,.08,cap-base,d,glazing[2],'glass');
    box(x,(cap+base)/2,z-d/2+.04,w,cap-base,.08,glazing[1],'glass');
    for(let i=0;i<=floors;i++) {
      const y=ground+i*pitch;
      box(x,y,z,w+.042,tower?.042:.052,d+.042,palette.joint,'metal');
      if (i===floors) break;
      // Fritted glass covers the slab edge. A continuous ribbon anchors the
      // curtain wall between storeys even when neighbouring offices are lit.
      box(x,y+.027,face+.002,w,.096,.031,spandrel,'glass');
      box(side+.002,y+.027,z,.031,.096,d,spandrel,'glass');
      box(x,y+.021,z-d/2-.005,w,.065,.031,spandrel,'glass');
      box(x-w/2-.005,y+.021,z,.031,.065,d,spandrel,'glass');
      for(let j=0;j<nx;j++) {
        const px=x+(j+.5-nx/2)*w/nx, rnd=noise(i+1,j+2,seed);
        const occupied=rnd<.27 || (i%6===2 && j>=1 && j<=3);
        if(occupied) {
          const mat=windowLights[Math.floor(noise(i,j,seed+8)*windowLights.length)];
          light(px,y+pitch*.53,face-recess-.012,w/nx*.89,pitch*(.47+.22*rnd),.026,mat);
          if(rnd<.20) {
            box(px-.035,y+pitch*.30,face-.11,w/nx*.54,.025,.10,0x55524c,'wood');
            box(px+.035,y+pitch*.41,face-.12,.098,.065,.035,palette.joint);
          }
        } else {
          box(px,y+pitch*.55,face-.032,w/nx-.021,pitch-.078,.024,
            skyReflection(j,i,seed),'glass');
        }
        if(j%2===0) box(px-w/nx*.5,y+pitch*.5,face-.19,.025,pitch*.9,.28,palette.joint);
      }
      for(let j=0;j<nz;j++) {
        const pz=z+(j+.5-nz/2)*d/nz;
        const occupied=noise(i,j,seed+2)<.28 || (i%5===1 && j===2);
        if(occupied){
          light(side-recess-.018,y+pitch*.52,pz,.03,pitch*.61,d/nz*.86,
            windowLights[Math.floor(noise(j,i,seed+3)*windowLights.length)]);
        } else {
          box(side-.032,y+pitch*.55,pz,.024,pitch-.078,d/nz-.021,
            skyReflection(nz-j,i,seed+3),'glass');
        }
        if(j%2===0) box(side-.15,y+pitch*.5,pz-d/nz*.5,.22,pitch*.85,.022,palette.joint);
      }
    }
    // Continuous extruded mullions catch a rim of light against the sky.
    for(let i=0;i<=nx;i++) {
      const u=x+(i/nx-.5)*w;
      box(u,(cap+ground)/2,face+.008,.024,cap-ground,.047,palette.steel);
    }
    for(let i=0;i<=nz;i++) {
      const v=z+(i/nz-.5)*d;
      box(side+.008,(cap+ground)/2,v,.045,cap-ground,.024,palette.steel);
    }
    curtain(x,(cap+ground)/2,face-.015,w,cap-ground,.012,glass);
    curtain(side-.015,(cap+ground)/2,z,.012,cap-ground,d,glass);
    // Double-height entry and a restrained setback of the upper wall.
    for(const xOffset of [-.42,.42]) for(const zOffset of [-.39,.39])
      box(x+w*xOffset,(ground+base)/2,z+d*zOffset,.135,ground-base,.14,palette.lightSteel);
    box(x,.18,z,w+.20,.12,d+.22,palette.concrete,'stone');
    return {x,z,w,d,face,side,cap};
  }
  function plantRoom(x,z,y,w,d,height) {
    box(x,y+height/2,z,w,height,d,palette.joint);
    box(x,y+height+.018,z,w+.046,.038,d+.05,palette.steel);
    for(let i=0;i<6;i++) {
      const yy=y+.045+i*(height-.09)/5;
      box(x,yy,z+d/2+.012,w-.04,.020,.03,palette.steel);
      box(x+w/2+.012,yy,z,.03,.020,d-.04,palette.steel);
    }
    for(const dx of [-.22,.22]) {
      cyl(x+dx*w,y+height+.040,z,d*.17,d*.17,.037,palette.darkSteel,'metal',16);
      cyl(x+dx*w,y+height+.065,z,d*.045,d*.045,.018,palette.steel);
    }
  }

  // Slender, charcoal and blue high-rise with a stepped mechanical crown.
  const tower=office({x:-2.92,z:-1.83,w:2.56,d:2.16,ground:.84,
    floors:13,pitch:.493,nx:6,nz:5,seed:3,tower:true});
  box(-3.22,tower.cap+.26,-1.88,1.80,.48,1.52,palette.joint);
  for(let j=0;j<6;j++) {
    box(-3.22,tower.cap+.07+j*.079,-1.10,1.82,.028,.035,palette.steel);
    box(-2.30,tower.cap+.07+j*.079,-1.88,.035,.028,1.54,palette.steel);
  }
  plantRoom(-3.34,-1.90,tower.cap+.51,1.10,.67,.255);
  cyl(-3.50,8.30,-1.93,.023,.035,.98,palette.lightSteel,'metal',10);
  cyl(-3.50,8.807,-1.93,.035,.035,.045,0xc28e6b);
  for(const off of [-.27,.27]) rod([-3.5,8.46,-1.93],[-3.50+off,7.96,-1.92],.010,palette.steel);
  // Deep vertical fins make the slim tower read from a distance.
  for(const dx of [-1.25,-.82,.82,1.25])
    box(tower.x+dx,4.06,tower.face+.064,.066,6.49,.11,palette.steel);

  // Street wing and interlocking upper/ground masses of the corner building.
  const west=office({x:-4.10,z:.36,w:2.86,d:1.98,ground:.64,
    floors:4,pitch:.46,nx:6,nz:4,seed:6,glass:silverGlass});
  plantRoom(-4.56,.11,west.cap+.07,.76,.55,.32);
  const east=office({x:2.82,z:-1.13,w:3.88,d:2.53,ground:.77,
    floors:7,pitch:.485,nx:7,nz:5,seed:11});
  const wing=office({x:3.61,z:.42,w:3.92,d:1.99,ground:.88,
    floors:3,pitch:.50,nx:7,nz:3,seed:18,glass:silverGlass});
  // The upper fascia, stepped terrace and roof equipment are visible from orbit.
  for(const [top,shade] of [[east,palette.lightSteel],[wing,palette.bronze]]) {
    for(const faceSign of [-1,1]) {
      box(top.x,top.cap+.124,top.z+faceSign*top.d/2,top.w+.06,.14,.062,shade);
      box(top.x+faceSign*top.w/2,top.cap+.124,top.z,.062,.14,top.d,shade);
    }
    box(top.x,top.cap+.06,top.z,top.w-.12,.04,top.d-.12,palette.gravel,'stone');
  }
  plantRoom(3.31,-1.54,east.cap+.09,1.32,.76,.51);
  plantRoom(1.95,-1.45,east.cap+.09,.90,.55,.31);
  for(let i=0;i<5;i++) {
    box(4.95-i*.21,wing.cap+.082,1.02,.105,.022,.48,palette.steel);
  }
  // Galvanised external maintenance stair with treads and sloping handrail.
  const stairX=5.92, stairZ=-.68,steps=13,run=1.98,rise=2.13;
  for(let i=0;i<steps;i++){
    const z=stairZ+i*run/steps, y=.20+(steps-1-i)*rise/steps;
    box(stairX,y,z,.51,.055,.20,palette.steel);
    if(i%3===0) {
      rod([stairX+.25,y,z],[stairX+.25,y+.26,z],.015,palette.lightSteel);
      rod([stairX-.25,y,z],[stairX-.25,y+.26,z],.014,palette.lightSteel);
    }
  }
  for(const dx of [-.25,.25]) {
    rod([stairX+dx,.05,stairZ+run],[stairX+dx,rise,stairZ-.04],.033,palette.joint);
    rod([stairX+dx,.30,stairZ+run],[stairX+dx,rise+.34,stairZ-.04],.020,palette.lightSteel);
  }
  box(stairX,2.22,stairZ-.32,.57,.07,.53,palette.steel);
  box(5.69,1.14,stairZ-.36,.07,2.14,.09,palette.joint);

  // Enclosed pedestrian bridge. A solid rear wall with glazing at the front
  // lets the eye read the internal structural rhythm and moving light.
  const bx0=-1.67,bx1=.91,bz=-.60,by=3.25,bw=bx1-bx0,deep=.71,bc=(bx0+bx1)/2;
  box(bc,by-.069,bz,bw,.14,deep+.085,palette.darkSteel);
  box(bc,by+.65,bz,bw,.11,deep+.10,palette.lightSteel);
  box(bc,by+.29,bz-deep*.49,bw,.59,.042,palette.glass,'glass');
  curtain(bc,by+.31,bz+deep/2,bw,.60,.014,silverGlass);
  for(let i=0;i<=8;i++) {
    const xx=bx0+i*bw/8;
    box(xx,by+.30,bz+deep/2+.019,.033,.67,.048,palette.lightSteel);
    if(i<8 && i%2===0) {
      rod([xx,by+.04,bz-deep*.43],[xx+bw/8,by+.57,bz-deep*.43],.024,palette.steel);
      rod([xx+bw/8,by+.57,bz-deep*.43],[xx+2*bw/8,by+.04,bz-deep*.43],.024,palette.steel);
    }
  }
  light(bc,by+.56,bz-.12,bw-.07,.021,.05);
  rod([bx0,by+.17,bz+deep*.48],[bx1,by+.17,bz+deep*.48],.016,palette.steel);

  // Lower clear-glass lobby extends past the bronze blade canopy.
  const entryX=3.15, entryZ=1.48;
  box(entryX,.18,entryZ+.15,2.18,.12,1.14,palette.stone,'stone');
  box(entryX,.80,entryZ+.30,2.32,.07,.89,palette.bronze);
  box(entryX,.759,entryZ+.35,2.20,.016,.73,0xdbbd8f,'wood');
  for(const dx of [-.91,.91]) cyl(entryX+dx,.49,entryZ+.39,.027,.029,.57,palette.bronze,'metal',10);
  box(entryX,.50,entryZ-.11,1.96,.57,.10,palette.glassDeep,'glass');
  light(entryX,.51,entryZ-.047,1.68,.43,.018,windowLights[1]);
  for(const sign of [-1,1]) box(entryX+sign*.80,.51,entryZ+.034,.045,.58,.045,palette.bronze);

  function planter(x,z,scale,species) {
    cyl(x,.175,z,.45*scale,.48*scale,.15,palette.concrete,'stone',20);
    cyl(x,.25,z,.404*scale,.412*scale,.045,0x444e42,'stone',20);
    k.tree(district,x,.267,z,1.36*scale,species);
  }
  for(const [x,z,size,species] of [[-5.10,2.17,.85,'olive'],[-2.79,2.22,.79,'broad'],
    [.67,2.80,.89,'olive'],[5.03,2.24,.79,'broad'],[5.49,-2.14,.72,'olive']])
    planter(x,z,size,species);
  for(const [x,z] of [[-3.88,2.26],[.02,2.56],[4.10,2.66]]) {
    for(const zz of [-.072,0,.072]) box(x,.27,z+zz,.73,.05,.054,palette.wood,'wood');
    for(const xx of [-.27,.27]) box(x+xx,.193,z,.050,.13,.19,palette.darkSteel);
  }
  for(const [x,z] of [[-5.68,1.17],[-1.85,2.33],[1.63,2.57],[5.36,1.59]]) {
    cyl(x,.78,z,.025,.032,1.38,palette.darkSteel,'metal',9);
    rod([x,1.44,z],[x+.14,1.48,z],.022,palette.steel);
    box(x+.17,1.46,z,.12,.039,.08,palette.darkSteel);
    light(x+.17,1.435,z,.105,.012,.071,lineLight);
  }
  // Two tiny seated/standing figures give the plaza a human scale.
  for(const [x,z,body] of [[-1.49,1.98,0x846c61],[1.31,2.16,0x456270],[3.15,2.50,0x7b7966]]) {
    for(const sign of [-1,1]) box(x+sign*.017,.197,z+sign*.012,.022,.139,.032,palette.darkSteel,'stone');
    box(x,.303,z,.082,.11,.052,body,'wood');
    cyl(x,.390,z,.031,.033,.052,0xc4987c,'wood',8);
    cyl(x,.415,z,.034,.031,.016,0x55473f,'wood',8);
  }

  buildMetro(k);
  buildCyberSkyline(k,district);
  buildRooftopDuel(k);
}
