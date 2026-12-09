import {addCityLights} from './city-lights.js';
// A coastal switching station behind the plaza. The hoods, stair-step crown
// and fibre-trunk bridges share the same scale as the existing glass offices.
export function buildCyberSkyline(k, officeDistrict) {
  const {THREE:T}=k;
  const root=new T.Group();
  root.name='Harbour switching station';
  k.group.add(root);
  const coated=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const steel=coated(0x40545f,.47,.49), aluminium=coated(0x8c9895,.4,.55);
  const blue=coated(0x213b4b,.24,.47), smoked=coated(0x28323f,.25,.52);
  const graphite=coated(0x263443,.57,.42), slate=coated(0x5c6c72,.72,.18);
  const glass=coated(0x35566c,.22,.48), copper=coated(0x997165,.46,.58);
  function lamp(color) {return new T.MeshBasicMaterial({color,toneMapped:false});}
  const teal=lamp(0x6ce8eb), pink=lamp(0xf39dba), amber=lamp(0xffbd73);
  const pale=lamp(0xbcd4cf), bluePane=lamp(0x809eaf);
  const unitCube=new T.BoxGeometry();
  const box=(p,x,y,z,w,h,d,m)=>{
    const a=k.mesh(p,unitCube,m,x,y,z);a.scale.set(w,h,d);return a;
  };
  const axis=new T.Vector3(0,1,0);
  function rod(parent,a,b,width,mat) {
    const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const item=k.cylinder(parent,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,
      width,width,d.length(),mat,8);
    item.quaternion.setFromUnitVectors(axis,d.normalize());
    return item;
  }
  function section(p,x,y,z,w,d,height,corner,mat) {
    const r=Math.min(w*.48,d*.48,corner),w2=w/2,d2=d/2;
    const loop=[[-w2+r,-d2],[w2-r,-d2],[w2,-d2+r],[w2,d2-r],
      [w2-r,d2],[-w2+r,d2],[-w2,d2-r],[-w2,-d2+r]];
    const shape=new T.Shape(loop.map(([a,b])=>new T.Vector2(a,-b)));
    const geom=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:1});
    geom.rotateX(-Math.PI/2);
    return k.mesh(p,geom,mat,x,y,z);
  }
  function insertGroup(parent,x,y,z,name) {
    const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
  }

  // The optical exchange has two offset blades. A recessed central shaft
  // actually passes from the occupied levels through the cooling crown.
  const tower=insertGroup(root,2.34,-.06,-5.13,'Twin-blade optical exchange');
  section(tower,0,0,0,2.75,1.68,1.03,.24,slate);
  section(tower,-.04,.91,0,2.49,1.53,.24,.21,aluminium);
  section(tower,-.13,1.10,0,2.26,1.40,5.58,.18,blue);
  section(tower,-.26,6.66,-.03,1.94,1.27,.83,.19,smoked);
  const crown=7.48;
  for(const [x,h] of [[-.81,1.15],[.33,.66]]) {
    section(tower,x,crown,-.02,.59,1.14,h,.11,graphite);
    box(tower,x-.19,crown+h-.11,.56,.095,.13,.07,aluminium);
    box(tower,x-.19,crown+h-.08,.607,.099,.041,.028,pink);
    for(let i=0;i<4;i++)box(tower,x,crown+h-.19-i*.10,.57,.41,.028,.045,steel);
  }
  const mastX=-.79;
  rod(tower,[mastX,8.57,-.17],[mastX,9.14,-.17],.026,aluminium);
  k.ball(tower,mastX,9.15,-.17,.045,.047,.045,amber);

  // Spandrels and deep reveals make the window pattern survive distant views.
  for(let i=0;i<13;i++) {
    const y=1.21+i*.414;
    box(tower,-.13,y,.695,1.90,.048,.064,i%3===0?aluminium:steel);
    box(tower,1.002,y,0,.052,.044,1.12,steel);
    for(let j=0;j<7;j++) {
      const x=-.95+j*.271;
      const n=(31*i+47*j+i*j*3)%23;
      const mat=n<2?amber:n<5?bluePane:n<9?pale:n<16?glass:smoked;
      box(tower,x,y+.195,.709,.198,.155,.024,mat);
    }
    for(let j=0;j<4;j++) {
      const n=(i*17+7*j+i*j)%17;
      box(tower,1.009,y+.19,-.413+j*.263,.026,.151,.19,n===1?amber:n<4?bluePane:glass);
    }
  }
  for(const [x,h] of [[-.99,6.58],[.72,5.5]]) {
    box(tower,x,1.16+h/2,.765,.106,h,.16,graphite);
    box(tower,x,1.18+h/2,.85,.031,h-.16,.026,x<0?pink:teal);
  }
  // External service lift, hoist groove and small maintenance cage.
  box(tower,1.055,3.91,.25,.094,5.38,.27,graphite);
  box(tower,1.11,3.91,.25,.026,5.33,.034,copper);
  const lift=insertGroup(tower,1.13,1.5,.25,'Maintenance lift');
  k.dynamic(lift);
  box(lift,0,0,0,.14,.34,.27,steel);
  box(lift,.08,.015,0,.024,.16,.19,pale);

  // To the west a lower concrete relay building carries a concave microwave
  // dish. The dish has a central feed and an exposed elevation yoke.
  const relay=insertGroup(root,-5.15,-.04,-4.44,'Microwave relay');
  section(relay,0,0,0,2.34,1.73,.67,.19,slate);
  section(relay,-.02,.63,0,2.07,1.44,3.40,.14,graphite);
  for(let i=0;i<6;i++) {
    box(relay,0,.98+i*.44,.737,1.77,.19,.034,glass);
    box(relay,.35,.99+i*.44,.758,.46,.051,.024,i===3||i===5?amber:bluePane);
    box(relay,-.42,1.03+i*.44,.766,.051,.22,.05,steel);
    box(relay,.99,1+i*.44,.07,.082,.095,1.15,aluminium);
  }
  section(relay,-.02,3.88,0,2.2,1.56,.15,.16,aluminium);
  box(relay,-.03,4.11,-.16,.88,.24,.62,slate);
  for(const x of [-.25,.25])rod(relay,[x,4.16,-.16],[x,4.53,-.15],.053,steel);
  const dish=insertGroup(relay,-.01,4.52,-.16,'Parabolic microwave antenna');
  dish.rotation.z=-.59;dish.rotation.x=.17;
  const dishR=.81;
  const profile=Array.from({length:9},(_,i)=>{const r=i/8*dishR;return new T.Vector2(Math.max(.004,r),.34*r*r);});
  const dishMat=coated(0xb3c0c2,.40,.42);dishMat.side=T.DoubleSide;
  k.mesh(dish,new T.LatheGeometry(profile,32),dishMat);
  const ring=k.mesh(dish,new T.TorusGeometry(dishR,.023,6,40),steel,0,.34*dishR*dishR,0);
  ring.rotation.x=Math.PI/2;
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3, x=Math.cos(a)*dishR*.98,z=Math.sin(a)*dishR*.98;
    rod(dish,[x,.22,z],[0,.50,0],.011,graphite);
  }
  k.ball(dish,0,.505,0,.064,.061,.061,copper);

  // An enclosed optical trunk runs between the office and the exchange.
  // The pulse is a moving service status indicator on the conduit itself.
  const left=[-2.04,4.69,-3.59],right=[1.41,5.22,-5.02];
  const bridge=insertGroup(root,(left[0]+right[0])/2,(left[1]+right[1])/2,(left[2]+right[2])/2,'Fibre trunk bridge');
  const dx=right[0]-left[0], dz=right[2]-left[2], dy=right[1]-left[1];
  const length=Math.hypot(dx,dy,dz);
  bridge.rotation.order='YXZ';
  bridge.rotation.y=-Math.atan2(dz,dx);bridge.rotation.z=Math.atan2(dy,Math.hypot(dx,dz));
  box(bridge,0,0,0,length,.27,.39,graphite);
  box(bridge,0,.17,0,length+.08,.076,.52,steel);
  box(bridge,0,-.17,0,length+.08,.072,.46,copper);
  box(bridge,0,.005,.207,length-.14,.072,.034,glass);
  box(bridge,0,-.085,.215,length-.14,.021,.025,teal);
  for(let j=0;j<9;j++) {
    const x=(j/8-.50)*(length-.14);
    box(bridge,x,0,.215,.042,.27,.045,aluminium);
    box(bridge,x,.01,-.209,.038,.25,.041,steel);
  }
  const tracer=insertGroup(bridge,0,.008,.231,'Traffic along the fibre trunk');
  k.dynamic(tracer);
  box(tracer,0,0,0,.255,.046,.018,teal);

  // Existing office outlines receive sparse facade-integrated LED rails.
  // These dimensions are in the original district's architectural coordinates.
  if(officeDistrict) {
    const p=officeDistrict;
    for(const x of [-4.15,-1.70]){
      box(p,x,4.30,-.674,.103,5.54,.108,graphite);
      box(p,x,4.30,-.613,.042,5.48,.030,x<0?teal:bluePane);
    }
    box(p,-2.91,7.29,-.70,2.37,.075,.060,teal);
    box(p,-1.64,7.29,-1.82,.073,.074,1.99,bluePane);
    for(const y of [1.96,2.90,3.85,4.34]){
      box(p,2.81,y,.177,3.75,.037,.039,y>4.2?pink:bluePane);
      box(p,4.79,y,-1.1,.034,.034,2.30,y>4.2?pink:bluePane);
    }
    for(let j=0;j<6;j++) {
      box(p,-4.79+j*.29,2.20,1.40,.15,.067,.042,j%3===0?amber:pale);
    }
  }

  addCityLights(k,root,tower,relay,officeDistrict);
  k.ambient(time=>{
    lift.position.y=1.46+4.52*(.5-.5*Math.cos(time*.34+.7));
    tracer.position.x=(time*.53/length%1-.5)*(length-.35);
  });
}
