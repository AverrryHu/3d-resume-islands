// An enamel-and-metal rooftop stunt sequence. The camera-facing fronts remain
// legible when bodies turn; the IK gloves, heel plants and contact sparks share the same poses.
export function buildRooftopDuel(k) {
  const T=k.THREE, island=k.group, deck=.94;
  const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  function finish(color,metalness=.16,roughness=.37,glow=0) {
    const m=new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:glow});
    m.userData.surface='enamel';return m;
  }
  const enamel=finish(0x111a29,.19,.35),graphite=finish(0x303747,.48,.43),metal=finish(0x8da8b2,.65,.33);
  const ink=finish(0x111525,.15,.31),ice=finish(0x28f2e6,.14,.28,.38),rose=finish(0xff2f60,.12,.29,.32);
  const orange=finish(0xff621a,.13,.31,.18),red=finish(0xb83b20,.34,.39),cream=finish(0xffebcb,.08,.35,.14);
  const paper=finish(0xfcffef,.1,.27,.32),black=finish(0x20202a,.19,.31),scarf=finish(0xff530c,.13,.37,.16);
  const yellow=finish(0xffb842,.19,.31,.26), darkDeck=finish(0x24323e,.37,.65), panel=finish(0x3f515e,.31,.56);
  const b=(p,x,y,z,w,h,d,m)=>k.box(p,x,y,z,w,h,d,m);
  const sphere=(p,x,y,z,w,h,d,m)=>k.ball(p,x,y,z,w,h,d,m);
  const ringGeo=new T.TorusGeometry(1,.17,7,30);
  function hoop(p,x,y,z,r,mat) {
    const h=k.mesh(p,ringGeo,mat,x,y,z);h.scale.setScalar(r);return h;
  }
  function profile(points) {
    const s=new T.Shape();
    points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;
  }
  function rounded(w,h,r) {
    const s=new T.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(-x-r,y);s.quadraticCurveTo(-x,y,-x,y+r);
    s.lineTo(-x,-y-r);s.quadraticCurveTo(-x,-y,-x-r,-y);s.lineTo(x+r,-y);s.quadraticCurveTo(x,-y,x,-y-r);
    s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);s.closePath();return s;
  }
  function extrusion(p,s,depth,m,x=0,y=0,z=0,bevel=.035) {
    const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:9});
    return k.mesh(p,geo,m,x,y,z-depth/2);
  }
  const pipeGeometry=new T.CylinderGeometry(1,1,1,8);
  const Y=v(0,1,0),d=v();
  function orientRod(mesh,a,c,r) {
    d.subVectors(c,a);
    mesh.position.copy(a).addScaledVector(d,.5);
    mesh.scale.set(r,d.length(),r);mesh.quaternion.setFromUnitVectors(Y,d.normalize());
  }
  function rod(p,a,c,r,mat) {
    const mesh=k.mesh(p,pipeGeometry,mat);orientRod(mesh,a,c,r);return mesh;
  }

  // A low cable-exchange roof. The brick apron in front is the avatar's walking surface.
  const roof=group(island);
  b(roof,0,.074,2.52,12.74,.146,2.32,panel);
  b(roof,0,.085,.84,12.7,.16,1.25,panel);
  const corners=[[-6.06,-.65],[4.95,-.65],[6.02,-.12],[6.22,1.83],[5.34,2.57],[-5.70,2.57],[-6.23,2.06]];
  function roofLayer(y,thickness,overhang,mat) {
    const sh=profile(corners.map(([x,z])=>[x*overhang,-z*overhang]));
    const m=extrusion(roof,sh,thickness,mat,0,0,0,.018);m.rotation.x=-Math.PI/2;m.position.set(0,y,0);
  }
  roofLayer(.10,.65,.972,darkDeck); roofLayer(.752,.14,1,graphite);roofLayer(.886,.046,1.009,panel);
  for(const sign of [-1,1]) {
    for(let j=0;j<12;j++) b(roof,sign*(.78+j*.39),.43,2.48,.21,.29,.045,graphite);
    b(roof,sign*3.03,.784,2.58,4.2,.034,.035,sign<0?ice:orange);
    for(let j=0;j<3;j++){
      const line=b(roof,sign*(5.30+j*.16),.951,1.5,.065,.013,.47,yellow);
      line.rotation.y=-.71;
    }
  }
  for(const x of [-3.72,.22,3.92])b(roof,x,.944,.96,.014,.012,2.58,darkDeck);
  for(const x of [-4.8,-1.63,1.6,4.8])b(roof,x,.946,2.37,1.10,.012,.045,metal);

  function newFighter(id,skin,accent) {
    const base=group(island);
    base.name='duel-'+id;k.hit(id,base);base.userData.dynamic=true;
    const torso=group(base,0,.87,0);
    const shoulders=group(torso);
    const limbs={arms:[],legs:[]};
    for(const side of [-1,1]) {
      const shoulder=v(side*.52,.47,.0);
      const bones=[k.mesh(shoulders,pipeGeometry,skin),k.mesh(shoulders,pipeGeometry,skin)];
      const joint=sphere(shoulders,0,0,0,.145,.14,.135,graphite);
      const glove=group(shoulders);
      sphere(glove,0,0,0,.285,.243,.25,accent);
      b(glove,0,-.057,.182,.31,.084,.10,skin);
      limbs.arms.push({side,shoulder,bones,joint,glove});
      const thigh=k.mesh(base,pipeGeometry,skin),shin=k.mesh(base,pipeGeometry,graphite);
      const knee=sphere(base,0,0,0,.13,.13,.135,accent),shoe=group(base);
      sphere(shoe,0,.12,.08,.237,.145,.32,skin);
      b(shoe,0,.066,.085,.366,.085,.53,accent);
      limbs.legs.push({side,thigh,shin,knee,shoe});
    }
    const shadow=group(island);
    shadow.userData.dynamic=true;
    const floorMark=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x081017,transparent:true,opacity:.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
    floorMark.rotation.x=-Math.PI/2;shadow.add(floorMark);
    return {id,base,torso,limbs,shadow,floorMark,clickTime:-20};
  }
  const note=newFighter('bytedance',enamel,ice),fast=newFighter('kuaishou',red,orange),cat=newFighter('alibaba',black,scarf);
  // The Douyin glyph is the body, cast as four offset layers with a cyan left
  // edge and red right edge. Its bowl, open aperture, staff and flag form a single silhouette.
  const glyph=new T.Shape();
  glyph.moveTo(.09,1.10);glyph.lineTo(.52,1.10);
  glyph.bezierCurveTo(.58,.76,.80,.56,1.03,.54);glyph.lineTo(1.03,.14);
  glyph.bezierCurveTo(.84,.16,.65,.23,.52,.35);glyph.lineTo(.52,-.41);
  glyph.bezierCurveTo(.53,-.91,.20,-1.21,-.32,-1.20);
  glyph.bezierCurveTo(-.83,-1.2,-1.09,-.85,-1.02,-.43);
  glyph.bezierCurveTo(-.96,-.02,-.59,.25,-.19,.18);glyph.lineTo(-.19,-.22);
  glyph.bezierCurveTo(-.41,-.18,-.62,-.30,-.62,-.51);
  glyph.bezierCurveTo(-.64,-.75,-.43,-.87,-.23,-.82);
  glyph.bezierCurveTo(-.04,-.78,.09,-.61,.09,-.39);glyph.closePath();
  const noteBody=group(note.torso,0,.83,.02);
  extrusion(noteBody,glyph,.42,enamel,0,0,0,.042);
  extrusion(noteBody,glyph,.105,ice,-.12,.07,.224,.022);
  extrusion(noteBody,glyph,.091,rose,.13,-.065,.253,.020);
  extrusion(noteBody,glyph,.065,paper,0,0,.304,.019);
  sphere(note.torso,0,-.12,0,.26,.17,.20,graphite);

  // Kuaishou's silhouette combines the two exposed reels and the camera viewfinder.
  const housing=group(fast.torso,0,.65,.02);
  extrusion(housing,rounded(1.49,1.28,.28),.59,orange,0,0,0,.10);
  for(const [x,r] of [[-.39,.30],[.31,.34]]) {
    hoop(housing,x,.86,.01,r,orange);hoop(housing,x,.86,.125,r*.74,cream);
  }
  extrusion(housing,rounded(1.40,1.03,.22),.13,red,0,.01,.377,.052);
  extrusion(housing,rounded(1.27,.90,.19),.10,cream,0,.02,.479);
  extrusion(housing,rounded(1.06,.68,.14),.06,graphite,0,.03,.548,.025);
  for(const side of [-1,1]) {
    const eye=b(housing,side*.23,.08,.60,.205,.071,.037,paper);eye.rotation.z=side*.27;
  }
  b(housing,-.33,-.16,.60,.18,.027,.035,orange);
  const frameLight=hoop(housing,.48,.37,.56,.058,rose);
  const lensHaloMat=new T.MeshBasicMaterial({color:0xff9f41,transparent:true,opacity:0,toneMapped:false,depthWrite:false});
  const haloPath=rounded(1.33,.96,.19).getPoints(10).map(p=>v(p.x,p.y,0));
  const halo=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(haloPath,true),48,.028,5,true),lensHaloMat);
  halo.position.set(0,.025,.604);housing.add(halo);
  const quickLens=group(housing,.80,.15,-.04);
  const lens=k.cylinder(quickLens,.03,0,0,.22,.25,.24,red,20);lens.rotation.z=Math.PI/2;
  const aperture=k.cylinder(quickLens,.17,0,0,.16,.17,.10,ink,16);aperture.rotation.z=Math.PI/2;

  // Ears, the broad white eye mask and a courier-orange scarf identify Tmall.
  const body=sphere(cat.torso,0,.14,0,.45,.55,.34,black);
  const catHead=group(cat.torso,0,1.15,.035);
  const ears=new T.Shape();
  ears.moveTo(-1.04,-.30);ears.quadraticCurveTo(-1.16,-.21,-1.12,.0);
  ears.lineTo(-1.13,.79);ears.quadraticCurveTo(-1.14,.90,-1.03,.86);ears.lineTo(-.64,.62);
  ears.quadraticCurveTo(0,.55,.61,.62);ears.lineTo(1.03,.86);ears.quadraticCurveTo(1.15,.91,1.13,.78);
  ears.lineTo(1.11,-.24);ears.quadraticCurveTo(1.06,-.48,.77,-.48);ears.quadraticCurveTo(0,-.58,-.82,-.47);
  ears.quadraticCurveTo(-.96,-.46,-1.04,-.30);ears.closePath();
  extrusion(catHead,ears,.51,black,0,0,0,.09);
  for(const sign of [-1,1]) {
    const eye=extrusion(catHead,rounded(.72,.435,.17),.042,paper,sign*.54,.11,.351);
    eye.rotation.z=sign*.20;
    sphere(catHead,sign*.54-.067,.103,.407,.082,.115,.036,ink);
    const ear=extrusion(catHead,profile([[-.12,-.065],[.125,-.065],[.102,.103]]),.018,graphite,sign*.941,.641,.332,.007);
    ear.scale.x=sign;
  }
  extrusion(catHead,profile([[-.096,.043],[.088,.043],[.003,-.045]]),.025,cream,0,-.168,.374,.01);
  sphere(cat.torso,0,.57,.016,.46,.136,.357,scarf);
  const scarfTail=group(cat.torso,-.19,.55,-.13);
  const cloth=extrusion(scarfTail,profile([[0,.09],[-.45,.18],[-.88,.48],[-1.25,.39],[-1.46,.56],[-1.30,.20],[-.98,.09],[-.63,.14],[-.30,-.06],[0,-.07]]),.06,scarf,0,0,0,.016);
  const tailPath=new T.CatmullRomCurve3([v(.27,-.17,-.22),v(.65,-.06,-.30),v(.91,.20,-.18),v(1.02,.48,-.14),v(.92,.58,-.06)]);
  const catTail=k.mesh(cat.torso,new T.TubeGeometry(tailPath,13,.082,7,false),black);

  function short(v0,v1,t){return v0+(v1-v0)*t;}
  const sat=x=>Math.max(0,Math.min(1,x));
  function crest(t,a,b,c) {
    if(t<=a||t>=c)return 0;
    const u=t<b?(t-a)/(b-a):(c-t)/(c-b);
    return u*u*(3-2*u);
  }
  const ease=u=>u*u*(3-2*u);
  const tracks=[
    [[0,-3.53,0,1.05,-.17,.20],[.72,-4.07,0,1.08,.24,.11],[1.42,-2.55,.61,1.43,-.53,.16],[1.80,-2.30,0,.91,-.15,.21],[2.55,-3.80,.22,.72,.18,.21],[3.30,-4.16,0,.76,.20,.12],[4.56,-3.82,0,1.25,-.21,.38],[5.40,-2.85,.49,1.22,-.44,.38],[6.05,-3.54,0,1.29,.16,.24],[7.04,-3.94,0,1.27,.21,.15],[7.86,-2.34,.18,1.01,-.48,.38],[8.11,-2.48,.11,1.15,-.27,.18],[8.54,-3.54,.36,1.36,.36,.02],[9.18,-3.90,0,1.18,.25,.12],[10,-3.53,0,1.05,-.17,.20]],
    [[0,.03,0,1.19,.15,.15],[.96,.12,0,.98,.28,.05],[1.42,.02,0,1.01,.38,.12],[1.89,.80,.27,1.10,-.34,.48],[2.45,.68,0,.99,.31,.33],[3.22,1.10,.43,1.33,-.41,.22],[3.67,1.22,0,.90,-.14,.33],[4.58,.09,0,.93,.34,.13],[5.49,.05,0,.95,-.16,.12],[6.13,-.03,0,.85,-.34,.08],[6.52,-.40,0,.90,-.26,.15],[7.15,.19,.10,1.03,-.16,.29],[8.09,-.04,.26,1.11,.44,.09],[8.60,.22,0,1.08,-.34,.34],[9.27,.30,0,1.10,.19,.22],[10,.03,0,1.19,.15,.15]],
    [[0,3.82,0,.54,.19,.13],[1.58,3.62,0,.53,.32,.08],[2.43,3.92,0,.59,.16,.13],[3.22,3.58,.69,.70,.50,.01],[3.66,3.96,.38,.58,-.38,-.02],[4.08,3.96,0,.53,-.22,.01],[4.84,3.77,0,.81,-.33,.18],[5.63,2.39,1.49,1.0,.59,.01],[6.15,2.53,.73,1.08,.61,.02],[6.51,2.37,0,.94,.29,.01],[7.16,3.73,.53,1.02,-.19,.18],[7.54,3.88,0,.90,.19,.11],[8.58,3.55,0,.60,.30,.02],[9.15,3.92,.20,.40,.015,.21],[10,3.82,0,.54,.19,.13]]
  ];
  function track(keys,t) {
    let i=1;while(i<keys.length-1 && keys[i][0]<t)i++;
    const a=keys[i-1],b=keys[i],w=ease((t-a[0])/(b[0]-a[0]));
    return a.slice(1).map((q,j)=>short(q,b[j+1],w));
  }
  const elbow=v(),wrist=v(),knee=v(),ankle=v(),hip=v();
  // Bend each arm down and out from its shoulder to the exact authored glove.
  function armPose(arm,ext,guard,aim=null) {
    const {side,shoulder,bones,joint,glove}=arm;
    const reach=short(.38,.94,ext);
    wrist.set(shoulder.x+side*reach,shoulder.y+.05+guard*.35+ext*.16,.22+guard*.18);
    if(aim)wrist.copy(aim);
    elbow.lerpVectors(shoulder,wrist,.48);
    elbow.y-=.29*(1-ext)+.075;elbow.x+=side*.08*(1-ext);elbow.z-=.10;
    orientRod(bones[0],shoulder,elbow,.143);orientRod(bones[1],elbow,wrist,.112);
    joint.position.copy(elbow);glove.position.copy(wrist);glove.rotation.z=side*(.19+.28*(1-ext));
  }
  function legPose(leg,spread,lift,lean,index) {
    const {side,thigh,shin,shoe}=leg;
    const step=lift*(side===(index===2?-1:1)?.40:.10);
    hip.set(side*.27,.79,0);
    ankle.set(side*(.39+spread*.19),.15+step,.07+(side>0?.15:-.08));
    knee.lerpVectors(hip,ankle,.49);
    knee.x+=side*(.14+.10*lift)-lean*.12;knee.z+=.10+.25*lift;knee.y+=step*.13;
    orientRod(thigh,hip,knee,.143);orientRod(shin,knee,ankle,.112);
    leg.knee.position.copy(knee);
    shoe.position.set(ankle.x,step,ankle.z);shoe.rotation.set(step*.9,side*.24,-lean*.08);
  }

  // Each station contributes a local action anchor. The story panel follows the moving body.
  [note,fast,cat].forEach((f,i)=>{
    f.pin=k.landmark(f.id,[[-3.95,3.32,1.22],[.12,3.08,1.02],[3.91,3.45,1.31]][i],(level,clock,selection)=>{
      if(selection && selection!==f.lastSelection){
        f.clickTime=clock;f.lastSelection=selection;
        const cue=[1.42,3.22,6.15][i];
        directed={start:clock,cue,poses:recent.map(p=>p.slice())};
      }
      if(!selection)f.lastSelection=null;
    });
    f.front=group(i===0?noteBody:i===1?housing:catHead,0,i===0?.09:.03,i===0?.35:i===1?.57:.40);
  });
  // Hit accents have finite lifetimes. Each lives at the *same* contact that the actors play.
  const bursts=[
    {beat:1.42, attacker:0,hand:1,defender:1,block:0},
    {beat:3.22, attacker:1,hand:1,defender:2,block:0},
    {beat:6.15, attacker:2,hand:0,defender:1,block:1},
    {beat:8.09, attacker:1,hand:0,defender:0,block:1}
  ];
  const sparks=group(island);
  sparks.userData.dynamic=true;
  const sparkMats=[yellow,paper,ice].map(m=>new T.MeshBasicMaterial({color:m.color,toneMapped:false}));
  const flareGeometry=new T.OctahedronGeometry(1,0);
  const sparkParts=[];
  for(let j=0;j<16;j++) {
    const theta=j*2.39996+.27,speed=.88+(j%6)*.22;
    const direction=v(Math.cos(theta),Math.sin(theta),.15*Math.sin(j*14)).normalize();
    const m=k.mesh(sparks,flareGeometry,sparkMats[j%3]);m.quaternion.setFromUnitVectors(Y,direction);
    sparkParts.push({m,direction,speed});
  }
  const sparkTrail=group(island);
  sparkTrail.userData.dynamic=true;
  const accentTrails=[ice,rose,cream,orange,scarf];
  const swoops=accentTrails.map((ink,j)=>{
    const geo=new T.BufferGeometry();
    const count=11,positions=new Float32Array(count*2*3),indices=[];
    for(let i=0;i<count-1;i++)indices.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);
    geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
    geo.setIndex(indices);
    const mat=new T.MeshBasicMaterial({color:ink.color,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false,toneMapped:false});
    const m=new T.Mesh(geo,mat);m.frustumCulled=false;m.renderOrder=3;sparkTrail.add(m);return m;
  });
  const frontPoint=v(),arenaMatrix=new T.Matrix4(),firstPose=[-1,-1,-1];
  const fighters=[note,fast,cat];
  const targetWorld=v(),aim=v(),impactLocal=v();
  let lastImpact=null,directed=null,offset=0;
  const recent=tracks.map(keys=>track(keys,.78));
  // A tap smoothly blends the current blocking into that fighter's next
  // contact. The loop then continues from the same pose, including recoil.

  function play(clock) {
    let dissolve=1;
    if(directed){
      const age=clock-directed.start;
      dissolve=ease(sat(age/.28));
      const actionTime=directed.cue-.57+age-.16*ease(sat((age-.53)/.33));
      offset=actionTime-clock-.78;
      if(age>1.18)directed=null;
    }
    const t=((clock+.78+offset)%10+10)%10;
    const strikes=[
      Math.max(crest(t,.75,1.42,1.85),crest(t,4.7,5.36,5.86),crest(t,7.44,7.86,8.25)),
      Math.max(crest(t,2.42,3.22,3.79),crest(t,7.37,8.09,8.59)),
      crest(t,4.92,6.15,6.73)
    ];
    island.updateWorldMatrix(true,false);arenaMatrix.copy(island.matrixWorld).invert();
    for(let i=0;i<3;i++) {
      const f=fighters[i],pose=track(tracks[i],t);
      if(directed&&dissolve<1)for(let j=0;j<pose.length;j++)pose[j]=short(directed.poses[i][j],pose[j],dissolve);
      recent[i]=pose.slice();
      const [x,h,z,lean,turn]=pose;
      const manualAge=clock-f.clickTime;
      const action=manualAge>=0&&manualAge<1.15?Math.sin(Math.PI*manualAge/1.15)**.7:0;
      const jab=Math.max(strikes[i],i===2?0:action);
      const activeSide=(i===0 || (i===1&&t<4.5))?1:-1;
      const settle=.034*Math.sin(t*6.1+i*.9)*(1-jab);
      const clickHop=i===2?action*.31:0;
      f.base.position.set(x+(i===0?.31*action:0),deck+h+clickHop,z);
      f.base.rotation.y=turn;
      const heightFactor=h+clickHop;
      f.torso.position.y=.89+settle-.10*jab+.035*heightFactor;
      f.torso.rotation.set(.08+heightFactor*.12,0,lean+(i===0?-.12:i===2?.15:0)*action);
      for(const arm of f.limbs.arms){
        let extension=arm.side===activeSide?jab:.10+heightFactor*.19;
        let guard=arm.side===activeSide?.33:.71;
        if(i===1&&((t>.85&&t<1.83)||(t>5.40&&t<6.76)||action>0)){guard=1;extension=Math.max(extension,action*.58);}
        armPose(arm,Math.min(1,extension),guard);
      }
      for(const leg of f.limbs.legs)legPose(leg,.5+jab*.5,heightFactor,lean,i);
      f.shadow.position.set(x,deck+.014,z);
      f.shadow.scale.set(1.16+h*.09,.51+h*.10,.59+h*.08);
      f.floorMark.material.opacity=.28/(1+h*.85);
      f.base.updateWorldMatrix(true,true);
      f.front.getWorldPosition(frontPoint).applyMatrix4(arenaMatrix);
      // The fallback exporter uses a tiny kit which may not return the pin.
      if (f.pin?.p)f.pin.p.copy(frontPoint);
      firstPose[i]=action;
    }
    // Drive the striking glove to the rival's guard. The streaks and particles
    // are then measured at that contact, so rotation and camera orbit stay coherent.
    const beat=bursts.find(e=>t>e.beat-.38&&t<e.beat+.29);
    if(beat) {
      const attack=fighters[beat.attacker].limbs.arms[beat.hand];
      const guard=fighters[beat.defender].limbs.arms[beat.block];
      guard.glove.getWorldPosition(targetWorld);
      attack.glove.getWorldPosition(frontPoint);
      aim.subVectors(frontPoint,targetWorld).normalize();
      targetWorld.addScaledVector(aim,.38);
      targetWorld.lerp(frontPoint,1-crest(t,beat.beat-.38,beat.beat,beat.beat+.29));
      attack.glove.parent.worldToLocal(aim.copy(targetWorld));
      armPose(attack,1,.36,aim);
      attack.glove.updateWorldMatrix(true,true);
      if(t>=beat.beat && beat!==lastImpact) {
        guard.glove.getWorldPosition(frontPoint);
        impactLocal.lerpVectors(frontPoint,targetWorld,.5).applyMatrix4(arenaMatrix);
        lastImpact=beat;
      }
    } else lastImpact=null;
    cloth.rotation.z=.05*Math.sin(t*9)+.08*strikes[2]+firstPose[2]*.24;
    catTail.rotation.z=.06*Math.sin(t*4.5)+.19*strikes[2];catHead.rotation.z=-.05*Math.sin(t*3.1);
    frameLight.scale.setScalar(.058*(1+firstPose[1]));
    halo.visible=firstPose[1]>.02;lensHaloMat.opacity=firstPose[1];
    for(let j=0;j<swoops.length;j++){
      const index=j<=1?0:j<=3?1:2,f=fighters[index],sw=swoops[j];
      const power=Math.max(strikes[index],firstPose[index]);
      sw.visible=power>.16;
      if(!sw.visible)continue;
      const side=(index===0||(index===1&&t<4.5))?1:-1;
      const glove=f.limbs.arms[side===1?1:0].glove;
      glove.getWorldPosition(frontPoint).applyMatrix4(arenaMatrix);
      const arr=sw.geometry.attributes.position;
      for(let n=0;n<11;n++){
        const q=n/10,sep=j%2,tail=.55+.86*power;
        const x=frontPoint.x-side*(q*tail+.12);
        const y=frontPoint.y+sep*.10-.38*q*q+.16*q+.03*Math.sin(q*3.2);
        const z=frontPoint.z+.095-.30*q;
        const width=Math.sin(Math.PI*(.09+q*.90))*.038*(1-q*.51)*power;
        arr.setXYZ(n*2,x,y-width,z);arr.setXYZ(n*2+1,x,y+width,z);
      }
      arr.needsUpdate=true;sw.material.opacity=(.30+.35*power)*power;
    }
    const event=bursts.find(e=>t>=e.beat&&t<e.beat+.28);
    sparks.visible=!!event;
    if(event) {
      const q=(t-event.beat)/.28;
      sparks.position.copy(impactLocal);
      sparkParts.forEach(({m,direction,speed},j)=>{
        m.position.copy(direction).multiplyScalar((.05+q*.8)*speed);m.position.y-=.13*q*q;
        const f=(1-q)*(.8+j%3*.10);m.scale.set(.037*f,(.27+q*.15)*f,.032*f);
      });
    }
  }
  k.ambient(play);play(0);
}
