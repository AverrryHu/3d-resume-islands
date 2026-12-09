/* Articulated, original 1.78 m character. The feet are at y=0; forward is +Z. */
export function createAvatar(T) {
  const group = new T.Group();
  group.name = 'Avery';
  const rigid = [], wardrobe = [[], [], [], []];
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const colors = new Map(), settings = {
    cloth: [.83, .015], skin: [.61, .015], hair: [.65, .032],
    leather: [.55, .065], metal: [.32, .47], glass: [.23, .23]
  };
  const skin = '#e5aa85', hair = '#202630';
  function material(color, surface = 'cloth') {
    const key = color + surface;
    if (!colors.has(key)) {
      const [roughness, metalness] = settings[surface];
      const m = new T.MeshStandardMaterial({color, roughness, metalness, side: T.DoubleSide});
      m.userData.avatarSurface = surface; colors.set(key, m);
    }
    return colors.get(key);
  }
  function joint(parent, name, x = 0, y = 0, z = 0) {
    const p = new T.Group(); p.name = name; p.position.set(x,y,z);
    parent.add(p); rigid.push(p); return p;
  }
  function dress(bone, i) {
    const p = joint(bone, bone.name + '-look-' + i);
    p.userData.stageOutfit=true;wardrobe[i].push(p); return p;
  }
  function geom(p, geometry, color, surface = 'cloth') {
    const m = new T.Mesh(geometry, material(color, surface)); p.add(m); return m;
  }
  const ballGeo = new T.SphereGeometry(1, 18, 12);
  function round(p,x,y,z,rx,ry,rz,col,surface = 'cloth') {
    const m=geom(p,ballGeo,col,surface);m.position.set(x,y,z);m.scale.set(rx,ry,rz);return m;
  }
  function box(p,x,y,z,w,h,d,col,surface = 'cloth') {
    const m=geom(p,new T.BoxGeometry(w,h,d),col,surface);m.position.set(x,y,z);return m;
  }
  function loft(p, rows, color, surface = 'cloth', sides = 28, square = 1) {
    // Each horizontal section specifies [height, half-width, depth, centre-z, centre-x].
    const pos=[],idx=[], sections=rows.length;
    for(const [y,rx,rz,z = 0,x = 0] of rows) for(let j=0;j<sides;j++){
      const a=TAU*j/sides, sx=sin(a),cz=cos(a);
      pos.push(x+rx*Math.sign(sx)*Math.pow(Math.abs(sx),square), y, z+rz*Math.sign(cz)*Math.pow(Math.abs(cz),square));
    }
    for(let i=0;i<sections-1;i++)for(let j=0;j<sides;j++){
      const a=i*sides+j,b=i*sides+(j+1)%sides;
      idx.push(a,b,b+sides,a,b+sides,a+sides);
    }
    for(let j=1;j<sides-1;j++)idx.push(0,j+1,j,(sections-1)*sides,(sections-1)*sides+j,(sections-1)*sides+j+1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return geom(p,g,color,surface);
  }
  function poly(p,pts,col,surface='cloth') {
    const g=new T.BufferGeometry(),i=[];for(let j=1;j<pts.length-1;j++)i.push(0,j,j+1);
    g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(i);g.computeVertexNormals();return geom(p,g,col,surface);
  }
  function cord(p, list, thickness,col,surface='cloth',sides=5) {
    const pts=list.map(v=>new T.Vector3(...v)),curve=new T.CatmullRomCurve3(pts);
    return geom(p,new T.TubeGeometry(curve,Math.max(4,list.length*3),thickness,sides,false),col,surface);
  }
  function button(p,x,y,z,r,col,surface='metal') {
    return round(p,x,y,z,r,r,r*.36,col,surface);
  }
  function matOverlay(p, pts, col, rim, line=.0017) {
    poly(p,pts,col);cord(p,[...pts,pts[0]],line,rim);
  }

  const hips=joint(group,'pelvis',0,.686,0);
  const torso=joint(hips,'ribcage',0,.014,0);
  const head=joint(torso,'head',0,.5246,0);
  const eyes=[],brows=[];
  // A single expressive face is shared by the four outfits. The broad cheek line,
  // tiny curved chin and swept fringe are deliberately readable at thumbnail size.
  loft(head,[[-.064,.067,.055,-.014],[-.018,.082,.065,-.014],[.044,.070,.058,-.006],[.106,.055,.056,-.006]],'#d59975','skin',32);
  const profile=[
    [.051,.045,.060,.027],[.064,.083,.093,.023],[.094,.127,.120,.020],
    [.132,.157,.145,.018],[.181,.184,.161,.017],[.224,.197,.169,.013],
    [.266,.199,.171,.010],[.300,.197,.170,.005],[.348,.191,.170,-.004],
    [.394,.178,.156,-.008],[.438,.143,.141,-.010],[.474,.099,.105,-.010],
    [.493,.032,.043,-.010]
  ];
  const face=loft(head,profile,'#ffffff','skin',56);
  const v=face.geometry.attributes.position,vc=[];
  const complex=new T.Color(skin),rose=new T.Color('#df957d'),lighter=new T.Color('#edb78d');
  for(let j=0;j<v.count;j++){
    const x=v.getX(j),y=v.getY(j),z=v.getZ(j);
    const front=clamp((z-.025)/.11);
    const cheeks=Math.exp(-((Math.abs(x)-.142)**2/.0022+(y-.222)**2/.00128))*front*.83;
    const warm=Math.exp(-(x*x/.004+(y-.34)**2/.003))*front*.34;
    const tone=complex.clone().lerp(rose,cheeks).lerp(lighter,warm);vc.push(tone.r,tone.g,tone.b);
  }
  face.geometry.setAttribute('color',new T.Float32BufferAttribute(vc,3));
  function faceZ(x,y){
    let i=1;while(i<profile.length-1&&profile[i][0]<y)i++;
    const a=profile[i-1],b=profile[i],t=clamp((y-a[0])/(b[0]-a[0]));
    const rx=a[1]+(b[1]-a[1])*t,rz=a[2]+(b[2]-a[2])*t,cz=a[3]+(b[3]-a[3])*t;
    return cz+rz*Math.sqrt(Math.max(.015,1-(x/rx)**2));
  }
  function ribbonFace(parent,edges,center,color,surface){
    const pos=[...center,...edges.flat()],ix=[];
    for(let i=0;i<edges.length;i++)ix.push(0,i+1,(i+1)%edges.length+1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();geom(parent,g,color,surface);
  }
  for(const side of [-1,1]){
    const eyeY=.269,xc=.087*side;
    const eg=joint(head,'eye-'+side,0,eyeY,0);eyes.push(eg);
    const at=(x,dy,forward=0)=>[x,dy,faceZ(x,eyeY+dy)+.005+forward];
    const white=[];
    for(let j=0;j<36;j++){
      const a=TAU*j/36,dx=cos(a)*.042,zz=sin(a);
      white.push(at(xc+dx,zz*(zz>0?.028:.024)+.0016*side*dx/.042));
    }
    ribbonFace(eg,white,at(xc,0,.004),'#f7e9d4','skin');
    // Iris, pupil and two catchlights are separate surfaces so the eyes remain lively
    // in both warm street lighting and the cooler map lighting.
    const ex=xc+.002,ez=faceZ(ex,eyeY)+.016;
    const iris=round(eg,ex,.0002,ez,.0228,.0248,.0054,'#754a38','glass');iris.rotation.y=side*.32;
    const pupil=round(eg,ex,.0028,ez+.0039,.0148,.0175,.0040,'#2c2526','glass');pupil.rotation.y=side*.32;
    round(eg,ex-.006,.0105,ez+.0076,.0060,.0065,.0022,'#fff5d9','glass');
    round(eg,ex+.008,-.0067,ez+.0062,.00265,.0032,.0016,'#e5b38a','glass');
    const lid=[];for(let j=0;j<=12;j++){const a=Math.PI*(1-j/12);lid.push(at(xc+.042*cos(a),.028*sin(a)+.0016*side*cos(a),.0014));}
    cord(eg,lid,.0031,'#493331','hair',6);
    cord(eg,[at(xc-side*.026,-.017),at(xc,-.024),at(xc+side*.021,-.020)],.0015,'#bb846d','skin');
    const brow=joint(head,'brow-'+side,0,.338,0);brows.push(brow);
    const browShape=[[-.040,-.012],[-.031,.000],[-.010,.009],[.014,.012],[.033,.008],[.043,.001],[.036,-.002],[.012,.001],[-.013,-.002],[-.033,-.012]];
    const browPts=browShape.map(([u,dy])=>{const x=xc+side*u;return [x,dy,faceZ(x,.338+dy)+.0065];});
    ribbonFace(brow,browPts,[xc,.0009,faceZ(xc,.339)+.0105],'#393037','hair');
    const ear=round(head,side*.196,.222,-.005,.031,.049,.028,skin,'skin');ear.rotation.z=-side*.14;
    round(head,side*.214,.223,.008,.011,.027,.018,'#d98e77','skin');
    cord(head,[[side*.217,.198,.009],[side*.220,.212,-.001],[side*.221,.237,-.002],[side*.217,.246,.005]],.0035,'#e9ad88','skin',6);
    round(head,side*.207,.214,.018,.010,.011,.010,skin,'skin');
    for(const [xx,yy,r] of [[.126,.215,.0019],[.139,.217,.0026],[.147,.210,.0017]]){
      button(head,xx*side,yy,faceZ(xx,yy)+.0021,r,'#bd8671','skin');
    }
  }
  loft(head,[[.184,.010,.007,.175],[.191,.025,.016,.179],[.202,.027,.026,.184],[.215,.022,.025,.183],[.229,.017,.016,.178],[.248,.013,.009,.176],[.260,.010,.005,.175]],'#e7ac86','skin',28);
  for(const side of [-1,1])round(head,side*.019,.195,.190,.011,.007,.009,'#df9b7c','skin');
  // Softly open smile, button nose and rosy cheeks give the same person an
  // approachable silhouette even where the sprite is only a few dozen pixels high.
  const lipEdge=[[-.055,.147],[-.039,.145],[-.018,.144],[0,.1445],[.019,.145],[.038,.148],[.055,.152],
    [.043,.135],[.026,.127],[.006,.124],[-.015,.126],[-.034,.132],[-.047,.139]];
  const mouthPoints=lipEdge.map(([x,y])=>[x,y,faceZ(x,y)+.0056]);
  ribbonFace(head,mouthPoints,[0,.137,faceZ(0,.137)+.009],'#7c4646','skin');
  const toothEdge=[[-.044,.145],[-.017,.143],[.010,.144],[.044,.149],[.039,.143],[.014,.138],[-.012,.137],[-.032,.140]];
  ribbonFace(head,toothEdge.map(([x,y])=>[x,y,faceZ(x,y)+.009]),[0,.141,faceZ(0,.141)+.011],
    '#f6ddbd','skin');
  cord(head,[[-.020,.124,faceZ(-.020,.124)+.004],[.004,.122,faceZ(.004,.122)+.004],[.025,.127,faceZ(.025,.127)+.004]],.0023,'#d9977f','skin');

  // The near-black cap carries large hand-swept locks. Their cross sections taper
  // into a single fringe rather than a collection of separate balls.
  const hairTones=['#26303d','#252b34','#303844','#313742','#202731'];
  {
    const positions=[],indices=[],N=68,R=19;
    for(let i=0;i<=R;i++)for(let j=0;j<N;j++){
      const angle=j/N*TAU,t=i/R,f=Math.max(0,cos(angle));
      const line=.166+.107*(1+cos(angle))*.5+.068*f*f+.014*sin(angle*2.3+.27)*f;
      const theta=Math.asin(clamp((line-.326)/.192,-.97,.76))*(1-t)+1.569*t;
      const rad=cos(theta)*(1+.028*sin(3*angle+.7)*sin(t*Math.PI));
      positions.push(.209*sin(angle)*rad-.021*t**2,.326+.195*sin(theta)+.007*sin(Math.PI*t)*f,
        -.009+.185*cos(angle)*rad-.012*t*t);
    }
    for(let i=0;i<R;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N;indices.push(a,b,b+N,a,b+N,a+N);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();geom(head,g,hair,'hair');
  }
  function lock(points,width,height,color){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),pos=[],idx=[],L=14,S=9;
    for(let i=0;i<=L;i++){
      const t=i/L,c=curve.getPoint(t),d=curve.getTangent(t),out=new T.Vector3(c.x*.55,(c.y-.315)*.8,c.z+.026).normalize();
      const lateral=new T.Vector3().crossVectors(d,out).normalize();out.crossVectors(lateral,d).normalize();
      const swelling=(.10+.90*Math.sin(Math.PI*(.05+t*.90))**.61)*(1-.88*t**5);
      for(let j=0;j<S;j++){
        const a=j/S*TAU,pt=c.clone().addScaledVector(lateral,cos(a)*width*swelling).addScaledVector(out,sin(a)*height*swelling);
        pos.push(pt.x,pt.y,pt.z);
      }
    }
    for(let i=0;i<L;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;idx.push(a,b,b+S,a,b+S,a+S);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();geom(head,g,color,'hair');
  }
  const locks=[
    [[.105,.452,.070],[.060,.485,.087],[-.042,.475,.113],[-.133,.427,.116],[-.171,.344,.087]],
    [[.122,.441,.083],[.061,.456,.129],[-.015,.441,.151],[-.105,.409,.151],[-.149,.349,.119]],
    [[.117,.431,.099],[.075,.427,.150],[.004,.410,.169],[-.062,.386,.174],[-.102,.357,.159]],
    [[.137,.431,.074],[.144,.404,.110],[.152,.375,.119],[.163,.332,.100],[.175,.314,.073]],
    [[.124,.463,.054],[.102,.498,.062],[.051,.521,.067],[-.021,.527,.064],[-.084,.492,.083]],
    [[.068,.488,.028],[.005,.532,.010],[-.084,.524,-.008],[-.150,.478,.013],[-.174,.432,.047]],
    [[.034,.495,-.041],[-.027,.519,-.054],[-.105,.497,-.063],[-.159,.454,-.066],[-.192,.382,-.050]]
  ];
  locks.forEach((pts,i)=>lock(pts,.026+(i%3)*.007,.013+(i%2)*.005,hairTones[i%5]));
  for(const side of [-1,1])lock([[side*.151,.398,.098],[side*.181,.342,.079],[side*.198,.285,.045],[side*.198,.235,.027]],
    .019,.009,'#252b34');
  const outfits=[
    {jacket:'#a53e36',shadow:'#72312f',trim:'#f3d69f',sleeve:'#eed0a0',shirt:'#eae0cd',pants:'#373d47',stitch:'#676967',shoe:'#e4dac4',sole:'#bda782',bag:'#716449'},
    {jacket:'#75b6c2',shadow:'#46899b',trim:'#d1e3db',sleeve:'#83bec8',shirt:'#d9e3da',pants:'#a08b70',stitch:'#87765f',shoe:'#463d36',sole:'#322d29',bag:'#495a5b'},
    {jacket:'#384c69',shadow:'#28394e',trim:'#7688a2',sleeve:'#3d506b',shirt:'#b8d4d3',pants:'#515c68',stitch:'#727d84',shoe:'#3f322c',sole:'#292a29',bag:'#40474e'},
    {jacket:'#367e6f',shadow:'#275c55',trim:'#e29a54',sleeve:'#d68b4b',shirt:'#c98042',pants:'#4b4e49',stitch:'#838473',shoe:'#585348',sole:'#a59a7d',bag:'#794d34'}
  ];
  const arms=[],legs=[],carryItems=[];
  for(const s of [-1,1]){
    const shoulder=joint(torso,'shoulder-'+s,s*.207,.478,0);
    const elbow=joint(shoulder,'elbow-'+s,s*.015,-.214,.004);
    const wrist=joint(elbow,'wrist-'+s,s*.005,-.185,0);
    // Flattened palm is seen edge-on in a relaxed arm; fingertips curve towards the palm.
    wrist.scale.set(1.24,.96,1.2);
    loft(wrist,[[-.085,.016,.024,.001],[-.070,.022,.031,.003],[-.045,.024,.033,.003],[-.012,.021,.026],[.012,.018,.022]],skin,'skin',16);
    const fingers=[[-.020,.041],[-.006,.052],[.008,.057],[.022,.048]];
    for(const [zz,l] of fingers){
      const y=-.071+Math.max(0,-zz)*.22;
      cord(wrist,[[0,y,zz],[s*.003,y-l*.45,zz+.003],[s*-.003,y-l*.82,zz+.007],[s*-.010,y-l,zz+.009]],
        zz<-.015?.0052:.0062,skin,'skin',7);
      round(wrist,s*-.009,y-l,zz+.009,.005,.0057,.0051,skin,'skin');
    }
    cord(wrist,[[0,-.030,.022],[-s*.008,-.051,.037],[-s*.017,-.067,.041],[-s*.019,-.085,.034]],.0084,skin,'skin',8);
    arms.push({s,shoulder,elbow,wrist});
    const hip=joint(hips,'hip-'+s,s*.104,-.006,0);
    const knee=joint(hip,'knee-'+s,0,-.312,.003);
    const foot=joint(knee,'ankle-'+s,0,-.277,0);
    legs.push({s,hip,knee,foot});
  }
  function shirtCollar(p,o,s,conservative){
    const z=conservative?.075:.090;
    const pts=[[s*.013,.549,z],[s*.050,.595,.042],[s*.085,.554,.048],[s*.057,.512,.095]];
    matOverlay(p,pts,o.trim,o.shadow,.0009);
  }
  function slashPocket(p,s,o,y,z) {
    const pts=[[s*.112,y+.056,z-.014],[s*.118,y+.053,z-.014],[s*.079,y-.010,z+.005],[s*.074,y-.011,z+.006]];
    poly(p,pts,o.shadow);
    cord(p,[pts[0],pts[3]],.0016,o.trim);
  }
  function strap(p,pts,w,col,threads) {
    const offsets=pts.map(([x,y,z])=>[[x-w/2,y,z],[x+w/2,y,z]]);
    for(let i=0;i<offsets.length-1;i++)poly(p,[offsets[i][0],offsets[i][1],offsets[i+1][1],offsets[i+1][0]],col,'leather');
    for(const edge of [0,1])cord(p,offsets.map(s=>s[edge]),.00115,threads,'leather');
  }
  for(let i=0;i<4;i++){
    const o=outfits[i],body=dress(torso,i),seat=dress(hips,i);
    body.scale.set(1.22,.934,1.21);seat.scale.set(1.19,.93,1.18);
    // The same ribcage, tailored into a ribbed jacket, shirt, blazer and field vest.
    const slim=i===1?.92:1, length=[.096,.071,.048,.107][i];
    loft(body,[[length,.131*slim,.082,-.003],[length+.027,.141*slim,.089,-.004],
      [.177,.152*slim,.097,-.005],[.243,.153*slim,.098,-.006],[.335,.165*slim,.104,-.004],
      [.410,.180*slim,.108,-.002],[.479,.186*slim,.103,-.004],[.513,.176,.086,-.008],[.543,.132,.073,-.006],[.565,.059,.049,-.002]],o.jacket,'cloth',32,.91);
    // A raised collar band wraps all the way round the neck.
    loft(body,[[.542,.067,.061,-.002],[.570,.056,.052,-.001],[.585,.052,.048]],i===0?o.trim:o.shirt,'cloth',28);
    const shirtTop=.568;
    poly(body,[[-.047,shirtTop,.047],[.047,shirtTop,.047],[.057,.513,.079],[.016,.380,.104],[-.039,.45,.098]],o.shirt);
    if(i===0){
      loft(body,[[length-.004,.134,.083,-.002],[length+.027,.143,.088,-.003]],o.shadow,'cloth',30);
      for(const h of [length+.008,length+.020])loft(body,[[h,.143,.088],[h+.003,.143,.089]],o.trim,'cloth',28);
      for(const s of [-1,1])slashPocket(body,s,o,.183,.090);
      cord(body,[[.004,.116,.084],[.004,.23,.097],[.004,.335,.102],[.004,.433,.108],[.007,.539,.075]],.0028,o.trim);
      for(let j=0;j<6;j++)button(body,-.006,.155+j*.069,[.089,.097,.099,.103,.106,.092][j],.0033,'#c0a381');
      // Embroidered varsity crest, original angular pennant with no university mark.
      poly(body,[[-.080,.425,.103],[-.047,.430,.108],[-.045,.401,.107],[-.061,.392,.106],[-.078,.404,.102]],o.trim);
      poly(body,[[-.073,.421,.105],[-.053,.423,.110],[-.052,.404,.109],[-.062,.400,.108]],o.shadow);
      loft(body,[[.187,.112,.054,-.105],[.205,.137,.071,-.113],[.343,.148,.087,-.113],[.449,.137,.080,-.113],[.50,.092,.051,-.110]],o.bag,'cloth',28,.79);
      loft(body,[[.224,.083,.031,-.186],[.253,.094,.042,-.186],[.307,.082,.038,-.187]],'#847558','cloth',22,.74);
      for(const s of [-1,1])strap(body,[[s*.10,.477,-.153],[s*.11,.540,-.082],[s*.126,.542,.002],[s*.134,.485,.069],[s*.132,.416,.081],[s*.117,.316,.075],[s*.128,.233,.054]],.024,'#514b3c','#99896a');
      cord(body,[[-.041,.483,-.145],[-.045,.526,-.147],[.039,.527,-.146],[.046,.485,-.140]],.0074,'#665c46');
    }
    if(i===1){
      for(const s of [-1,1])shirtCollar(body,o,s,true);
      cord(body,[[0,.083,.086],[0,.18,.095],[0,.31,.103],[0,.43,.108],[0,.522,.085]],.0024,o.trim);
      for(let j=0;j<7;j++)button(body,0,.118+j*.060,[.089,.096,.099,.102,.106,.108,.100][j],.0027,'#dfd9c5');
      matOverlay(body,[[-.103,.424,.087],[-.043,.432,.105],[-.045,.375,.104],[-.072,.366,.099],[-.100,.377,.093]],o.jacket,o.shadow,.0014);
      cord(body,[[-.051,.563,.045],[-.047,.514,.083],[-.029,.411,.113],[-.003,.343,.117],[.038,.478,.102],[.048,.561,.049]],.0031,'#384756');
      box(body,-.003,.321,.117,.050,.047,.0048,'#e1dbcd','leather');
      box(body,-.003,.339,.120,.048,.008,.0016,'#3c5869');
      box(body,-.016,.322,.120,.011,.012,.0018,'#97826c');
      for(const [y,w] of [[.324,.021],[.317,.016]])box(body,.006,y,.120,w,.0015,.0016,'#617376');
    }
    if(i===2){
      for(const s of [-1,1]){
        const lapel=[[s*.035,.561,.054],[s*.092,.548,.075],[s*.116,.498,.085],[s*.084,.493,.094],[s*.098,.473,.092],[s*.012,.326,.106]];
        matOverlay(body,lapel,o.shadow,o.trim,.00125);
        slashPocket(body,s,{shadow:'#252e3a',trim:'#626875'},.196,.093);
      }
      cord(body,[[.012,.325,.109],[.007,.246,.101],[.014,.154,.095],[.030,.058,.080]],.0021,'#262e38');
      for(const y of [.298,.228])button(body,.015,y,.104,.0053,'#242b31');
      cord(body,[[-.116,.413,.091],[-.069,.424,.103]],.0032,o.trim);
      poly(body,[[-.103,.419,.096],[-.096,.434,.093],[-.077,.426,.101]],'#b3bcba');
    }
    if(i===3){
      for(const s of [-1,1]){
        cord(body,[[s*.149,.514,.054],[s*.163,.462,.060],[s*.154,.386,.078],[s*.145,.345,.083]],.0044,o.shadow);
        matOverlay(body,[[s*.043,.388,.104],[s*.114,.378,.095],[s*.111,.31,.094],[s*.048,.314,.105]],'#396b60','#648278',.0019);
        poly(body,[[s*.043,.388,.107],[s*.114,.379,.097],[s*.107,.361,.099],[s*.043,.369,.107]],'#477b69');
        for(let j=0;j<2;j++)button(body,s*(.058+.035*j),.369,.105-j*.003,.0027,'#b3a17c');
        matOverlay(body,[[s*.030,.232,.102],[s*.125,.222,.081],[s*.120,.154,.077],[s*.032,.150,.097]],o.shadow,'#678576',.0018);
      }
      cord(body,[[0,.111,.084],[0,.206,.099],[0,.35,.107],[0,.438,.110],[0,.54,.073]],.0029,o.trim);
      strap(body,[[-.115,.539,-.043],[-.124,.527,.050],[-.099,.451,.099],[-.032,.361,.113],[.048,.273,.108],[.109,.181,.079],[.133,.132,.051]],.024,'#463b31','#997654');
      const cam=joint(body,'field-camera',.062,.198,.130);cam.scale.setScalar(1.29);
      loft(cam,[[-.031,.045,.025],[-.026,.050,.027],[.020,.050,.026],[.028,.045,.024]],'#353836','leather',24,.39);
      box(cam,.015,.032,0,.030,.012,.030,'#464943','metal');
      box(cam,-.031,.029,0,.016,.007,.018,'#858278','metal');
      for(const [radius,depth,front,color,surface] of [[.024,.024,.033,'#242a29','metal'],[.0245,.005,.047,'#999a89','metal'],[.021,.005,.051,'#303737','metal'],[.0176,.002,.055,'#244c58','glass']]){
        const lens=geom(cam,new T.CylinderGeometry(radius,radius,depth,24),color,surface);lens.rotation.x=Math.PI/2;lens.position.set(.003,0,front);
      }
      button(cam,-.002,.004,.057,.0032,'#709b9b','glass');
    }
    // Pelvic yoke and fly are rigid at the waist and conceal the hip pivot.
    loft(seat,[[-.122,.112,.067,-.003],[-.074,.143,.089,-.007],[-.018,.150,.098,-.011],[.058,.141,.094,-.006],[.105,.133,.086],[.119,.130,.081]],o.pants,'cloth',30);
    const beltCol=i===1?'#594537':i===2?'#343334':'#4b4740';
    loft(seat,[[.092,.139,.091,.001],[.111,.135,.086,.001]],beltCol,'leather',28);
    box(seat,-.004,.101,.090,.029,.016,.004,'#95938a','metal');
    for(const s of [-1,1])cord(seat,[[s*.119,.085,.051],[s*.107,.042,.072],[s*.090,.015,.083]],.0017,o.stitch);
    for(const {s,shoulder,elbow,wrist} of arms){
      const upper=dress(shoulder,i), fore=dress(elbow,i),cuff=i===0?o.shadow:o.sleeve;
      upper.scale.set(1.24,.795,1.22);fore.scale.set(1.26,.777,1.25);
      loft(upper,[[-.280,.044,.047,.001],[-.246,.046,.049],[-.18,.050,.055,-.002],[-.12,.055,.058],[-.074,.060,.062],[-.037,.062,.060],[.008,.054,.049],[.027,.035,.032]],
        o.sleeve,'cloth',24);
      cord(upper,[[s*.039,.006,.021],[s*.054,-.055,.025],[s*.051,-.14,.017],[s*.044,-.246,.013]],.0013,i===0?'#ab9c82':o.shadow);
      if(i===1||i===3){
        loft(fore,[[-.251,.020,.024],[-.202,.026,.029],[-.135,.032,.037,.001],[-.089,.038,.043,.001],[-.030,.040,.044],[.008,.039,.042]],skin,'skin',22);
        loft(fore,[[-.089,.036,.040],[-.059,.042,.045],[-.045,.039,.043],[.015,.046,.047]],o.sleeve,'cloth',24);
        loft(fore,[[-.091,.038,.041],[-.078,.041,.045],[-.065,.040,.045]],i===1?'#acbec0':'#cf8c61','cloth',24);
      }else{
        loft(fore,[[-.242,.026,.030],[-.204,.030,.034],[-.141,.036,.039],[-.075,.041,.043],[-.018,.043,.045],[.016,.042,.045]],o.sleeve,'cloth',24);
        loft(fore,[[-.246,.026,.030],[-.219,.029,.033]],cuff,'cloth',24);
        if(i===0)loft(fore,[[-.235,.028,.031],[-.232,.028,.032]],o.trim,'cloth',24);
        if(i===2)for(let j=0;j<3;j++)button(fore,s*.028,-.223+j*.014,.008,.0024,'#55565a');
      }
      if(s===-1&&(i===1||i===3)){
        loft(fore,[[-.207,.027,.029],[-.195,.028,.030]],i===1?'#494640':'#31393b','leather',22);
        round(fore,s*.026,-.199,.001,.005,.013,.012,'#9ca7a4','metal');
      }
      if(i===2&&s===-1){
        // A portrait tablet held against the hip, screen facing the wearer.
        const tablet=joint(dress(wrist,i),'tablet',-.005,-.032,.057);
        carryItems.push(tablet);
        tablet.rotation.y=-.39;tablet.rotation.z=-.10;tablet.rotation.x=.19;tablet.scale.set(1.1,1.12,1.16);
        box(tablet,0,0,0,.015,.172,.111,'#525963','metal');
        box(tablet,.008,0,0,.0016,.157,.097,'#2c414d','glass');
        round(tablet,-.008,.069,-.041,.0018,.0051,.0051,'#202b34','glass');
      }
    }
    for(const {s,hip,knee,foot} of legs){
      const femur=dress(hip,i),shin=dress(knee,i),shoe=dress(foot,i);
      femur.scale.set(1.26,.763,1.23);shin.scale.set(1.25,.706,1.23);shoe.scale.set(1.27,1.13,1.18);
      loft(femur,[[-.419,.051,.057,.001],[-.378,.054,.062,.006],[-.308,.058,.065,.005],[-.247,.063,.072],[-.157,.071,.084,-.006],[-.065,.076,.091,-.009],[.026,.071,.080,-.002]],o.pants,'cloth',26);
      loft(shin,[[-.397,.037,.041,-.003],[-.353,.040,.045,-.003],[-.278,.043,.048,-.005],[-.200,.049,.060,-.014],[-.131,.054,.064,-.015],[-.068,.053,.061,-.008],[.009,.052,.059,.001],[.022,.045,.050,.001]],o.pants,'cloth',26);
      cord(femur,[[s*.065,-.031,.026],[s*.067,-.132,.019],[s*.062,-.246,.012],[s*.050,-.390,.013]],.0017,o.stitch);
      cord(shin,[[s*.050,-.007,.011],[s*.050,-.125,.003],[s*.044,-.224,.003],[s*.036,-.37,.011]],.0014,o.stitch);
      for(const yy of [-.389,-.372])cord(shin,[[s*.033,yy,-.028],[s*.037,yy+.001,.010],[s*.021,yy+.002,.034]],.0011,o.stitch);
      const boot=i===3,footward=boot?.070:.064;
      loft(shoe,[[-.082,.048,.112,.044],[-.076,.054,.124,.048],[-.065,.057,.127,.049],[-.058,.056,.122,.047]],
        o.sole,'leather',32,.78);
      loft(shoe,[[-.061,.055,.120,.046],[-.048,.055,.119,.046],[-.027,.050,.110,.039],[-.010,.043,.086,.023],
        [.012,.037,.057,.000],[footward,.032,.038,-.007]],o.shoe,'leather',32,.84);
      for(const z of [.053,.067,.081,.095]){
        const yy=.015-(z-.045)*.44;
        cord(shoe,[[-.025,yy-.004,z-.002],[0,yy+.002,z+.003],[.025,yy-.003,z-.004]],.0019,i===0?'#b1a995':i===3?'#af9579':'#685e52','cloth',4);
      }
      cord(shoe,[[-.044,-.039,.081],[-.040,-.042,.137],[0,-.043,.159],[.040,-.042,.137],[.044,-.039,.084]],.0015,i===0?'#b9ac96':o.sole,'leather');
    }
  }

  // EVA gear uses the same skeleton and face as every chapter outfit. The shell has a
  // real aperture. Its clear forward bubble never replaces the face or hides the eyes.
  const eva = [], jets = [], uniformSeal = {value: 0};
  const pearl='#ece9d8', bright='#fff6df', graphite='#243541', ink='#13242e';
  const seam='#8faaa9', amber='#ea7845', signal='#95ebdc';
  function equipment(bone,name) {
    const piece=joint(bone,name);
    piece.userData.eva=true; eva.push(piece); return piece;
  }
  function band(p,y,rx,rz,h,color,z=0) {
    return loft(p,[[y-h/2,rx*.96,rz*.96,z],[y-h*.34,rx,rz,z],
      [y+h*.34,rx,rz,z],[y+h/2,rx*.96,rz*.96,z]],color,'leather',24,.88);
  }
  const evaBody=equipment(torso,'pressure-suit'), evaSeat=equipment(hips,'utility-belt');
  loft(evaBody,[[.005,.152,.104],[.038,.166,.123],[.135,.165,.123],
    [.27,.178,.134],[.37,.199,.143],[.438,.211,.132],[.486,.199,.112],
    [.519,.136,.099],[.548,.085,.076]],pearl,'cloth',36,.80);
  band(evaBody,.062,.170,.129,.047,graphite);
  loft(evaSeat,[[-.104,.151,.095],[-.036,.165,.117],[.055,.158,.109]],'#a2b2ac','cloth',28);
  for(const s of [-1,1]){
    cord(evaBody,[[s*.160,.12,.063],[s*.168,.23,.074],[s*.171,.35,.095],
      [s*.165,.435,.097],[s*.122,.50,.08]],.008,graphite,'leather');
    cord(evaBody,[[s*.147,.443,.105],[s*.098,.424,.129],[s*.062,.417,.139]],
      .009,amber,'leather');
    const belt=box(evaBody,s*.122,.073,.111,.048,.043,.028,'#a6aba0','metal');belt.rotation.y=s*.33;
    box(evaBody,s*.124,.078,.129,.025,.010,.008,bright);
  }
  band(evaBody,.516,.118,.112,.045,graphite);
  band(evaBody,.538,.116,.110,.012,seam);
  round(evaBody,0,.337,.132,.086,.086,.026,ink,'leather');
  round(evaBody,0,.337,.150,.072,.072,.013,'#334a51','metal');
  poly(evaBody,[[-.038,.304,.168],[-.004,.372,.168],[.005,.372,.168],[-.024,.304,.168]],bright);
  poly(evaBody,[[.025,.304,.168],[-.001,.365,.168],[.005,.372,.168],[.039,.304,.168]],bright);
  poly(evaBody,[[-.021,.323,.168],[.020,.323,.168],[.015,.332,.168],[-.017,.332,.168]],bright);
  for(const s of [-1,1]){
    const boxp=box(evaBody,s*.139,.33,.124,.033,.067,.015,seam,'metal');boxp.rotation.y=s*.48;
    for(let j=0;j<3;j++)box(evaBody,s*.139,.31+j*.019,.137,.019,.006,.005,j===2?signal:graphite);
  }
  const pack=equipment(torso,'life-support-pack');
  loft(pack,[[.09,.112,.051,-.173],[.136,.147,.069,-.178],
    [.402,.146,.076,-.179],[.465,.127,.062,-.166],[.479,.083,.046,-.165]],pearl,'metal',28,.48);
  box(pack,0,.300,-.248,.201,.211,.017,graphite,'metal');
  for(let i=0;i<5;i++)box(pack,0,.245+i*.025,-.261,.157,.008,.010,'#809696','metal');
  box(pack,0,.430,-.229,.138,.019,.018,amber,'metal');
  for(const s of [-1,1]){
    const tank=round(pack,s*.147,.266,-.171,.047,.156,.051,bright,'metal');tank.rotation.z=-s*.048;
    for(const y of [.19,.327])box(pack,s*.149,y,-.167,.092,.016,.096,graphite,'leather');
  }
  const shell=equipment(head,'windowed-helmet');
  const helmetAngle=.958, shellCenter=.268, half=[.286,.305,.283];
  function bubbleGeometry(start,length){
    const g=new T.SphereGeometry(1,42,24,0,TAU,start,length);
    g.rotateX(Math.PI/2);g.scale(...half);g.translate(0,shellCenter,0);return g;
  }
  geom(shell,bubbleGeometry(helmetAngle,Math.PI-helmetAngle),pearl,'metal');
  const apertureZ=half[2]*cos(helmetAngle);
  function rim(start,end,rad,forward,thick,color){
    const points=Array.from({length:Math.ceil((end-start)*6)+1},(_,i)=>{
      // Construct an ellipse in the plane of the aperture.
      const t=start+(end-start)*i/Math.ceil((end-start)*6);
      return [half[0]*sin(helmetAngle)*rad*cos(t),shellCenter+half[1]*sin(helmetAngle)*rad*sin(t),apertureZ+forward];
    });
    cord(shell,points,thick,color,'metal',7);
  }
  rim(0,TAU,1,0,.016,graphite);
  rim(0,TAU,1.034,-.010,.007,bright);
  rim(.15,1.25,.974,.010,.0036,seam);
  rim(1.35,2.35,1.038,-.012,.006,amber);
  for(const s of [-1,1]){
    round(shell,s*.271,.273,-.003,.026,.085,.074,graphite,'leather');
    round(shell,s*.287,.276,-.004,.017,.060,.056,bright,'metal');
    round(shell,s*.302,.279,-.006,.007,.038,.036,'#b7c6bd','metal');
    box(shell,s*.303,.280,-.005,.011,.012,.045,amber,'metal');
  }
  // A curved reflection sits on the glass instead of painting over the eyes.
  function glint(angle1,angle2,lat,thickness){
    const pts=[];
    for(let i=0;i<=13;i++){const a=angle1+(angle2-angle1)*i/13;
      pts.push([half[0]*sin(lat)*cos(a),shellCenter+half[1]*sin(lat)*sin(a),half[2]*cos(lat)+.003]);}
    cord(shell,pts,thickness,'#e7ffff','glass');
  }
  glint(.76,1.26,.79,.003);glint(2.50,2.68,.82,.002);
  for(const {s,shoulder,elbow,wrist} of arms){
    const upper=equipment(shoulder,'shoulder-armor-'+s),lower=equipment(elbow,'forearm-'+s),glove=equipment(wrist,'glove-'+s);
    loft(upper,[[-.218,.063,.063],[-.18,.068,.068],[-.08,.078,.077],
      [-.018,.089,.081],[.036,.074,.068],[.067,.037,.043]],pearl,'cloth',24);
    band(upper,-.097,.078,.077,.025,amber);
    band(upper,-.188,.069,.068,.022,graphite);
    round(upper,s*.073,-.032,0,.016,.048,.043,'#637c80','metal');
    loft(lower,[[-.185,.055,.060],[-.159,.061,.065],[-.066,.074,.073],[-.025,.067,.064],
      [.016,.055,.054]],pearl,'cloth',24);
    for(let k=0;k<3;k++)band(lower,-.018+k*.017,.065,.066,.007,'#65797a');
    band(lower,-.164,.063,.065,.035,graphite);
    band(lower,-.169,.064,.066,.009,signal);
    round(glove,0,-.048,.003,.035,.074,.048,bright);
    for(let n=0;n<4;n++)round(glove,-s*.003,-.099+(n-1.6)**2*.003,-.024+n*.016,.027,.032,.011,graphite,'leather');
    round(glove,-s*.021,-.063,.038,.017,.038,.017,pearl);
  }
  for(const {s,hip,knee,foot} of legs){
    const thigh=equipment(hip,'pressure-leg-'+s),shin=equipment(knee,'gaiter-'+s),boot=equipment(foot,'boot-'+s);
    loft(thigh,[[-.31,.074,.077],[-.27,.083,.085],[-.15,.088,.096],[-.063,.092,.10],
      [.012,.088,.091]],pearl,'cloth',24);
    box(thigh,s*.068,-.161,.046,.041,.099,.077,'#95a8a4','leather');
    band(thigh,-.235,.086,.089,.010,'#839896');
    round(shin,0,0,.006,.079,.076,.085,graphite,'leather');
    loft(shin,[[-.28,.064,.067],[-.217,.067,.075],[-.146,.075,.086],
      [-.077,.08,.090],[-.017,.075,.078]],pearl,'cloth',24);
    round(shin,0,-.019,.074,.057,.060,.018,bright,'metal');
    band(shin,-.216,.070,.078,.025,amber);
    loft(boot,[[-.090,.079,.123,.045],[-.071,.081,.128,.045],[-.047,.078,.123,.046],
      [-.002,.071,.095,.018],[.054,.064,.070]],'#d9ded3','leather',28,.62);
    band(boot,-.075,.082,.129,.030,graphite,.045);
    for(let j=0;j<3;j++)box(boot,0,-.014+j*.015,.105-j*.018,.087,.011,.013,seam,'metal');
  }
  // Gimbals swivel independently. Exhaust exits downward for lift and forward for
  // braking; both are attached to the solid nozzles on the suit itself.
  for(const s of [-1,1]){
    const main=joint(pack,'main-engine-'+s,s*.148,.125,-.177);
    const control=joint(evaBody,'maneuver-jet-'+s,s*.164,.416,.109);
    for(const [node,r,len,front] of [[main,.036,.064,false],[control,.021,.033,true]]){
      loft(node,[[-len,r,.99*r],[-len*.74,r*.91,r*.91],[-len*.25,r*.63,r*.63],[0,r*.61,r*.61]],graphite,'metal',20);
      band(node,-len*.88,r*1.01,r*1.01,.006,seam);
      const anchor=new T.Group();anchor.position.y=-len;node.add(anchor);
      if(front)node.rotation.x=-Math.PI/2;
      jets.push({node,anchor,front,s});
    }
  }

  // Bake each set of rigid pieces in joint-local coordinates. Outfit groups and joints
  // remain live. This reduces hundreds of detail meshes to a handful per active bone.
  const renderMaterials = new Map();
  function finishBone(parent) {
    const parts=parent.children.filter(x=>x.isMesh), pools=new Map();
    for(const m of parts){const key=m.material.userData.avatarSurface;if(!pools.has(key))pools.set(key,[]);pools.get(key).push(m);}
    let owner=parent;
    while(owner&&!owner.userData.eva&&!owner.userData.stageOutfit)owner=owner.parent;
    const layer=owner?(owner.userData.eva?'eva':'ground'):'base';
    const posv=new T.Vector3(),nrv=new T.Vector3(),ref=new T.Vector3(),nm=new T.Matrix3();
    for(const [surface,set] of pools){
      const count=set.reduce((s,m)=>s+m.geometry.attributes.position.count,0);
      const indexCount=set.reduce((s,m)=>s+(m.geometry.index?.count??m.geometry.attributes.position.count),0);
      const positions=new Float32Array(count*3),normals=new Float32Array(count*3),col=new Uint8Array(count*3),idx=count>65535?new Uint32Array(indexCount):new Uint16Array(indexCount);
      const heights=layer==='base'?null:new Float32Array(count);
      let off=0, io=0;
      for(const m of set){
        m.updateMatrix();nm.getNormalMatrix(m.matrix);
        const g=m.geometry,a=g.attributes,p=a.position,n=a.normal,c=m.material.color;
        for(let j=0;j<p.count;j++){
          posv.fromBufferAttribute(p,j).applyMatrix4(m.matrix).toArray(positions,(off+j)*3);
          if(heights)heights[off+j]=ref.copy(posv).applyMatrix4(parent.matrixWorld).y;
          nrv.fromBufferAttribute(n,j).applyMatrix3(nm).normalize().toArray(normals,(off+j)*3);
          col[(off+j)*3]=Math.round(c.r*(a.color?a.color.getX(j):1)*255);col[(off+j)*3+1]=Math.round(c.g*(a.color?a.color.getY(j):1)*255);col[(off+j)*3+2]=Math.round(c.b*(a.color?a.color.getZ(j):1)*255);
        }
        const nidx=g.index?.count??p.count;for(let j=0;j<nidx;j++)idx[io++]=off+(g.index?.getX(j)??j);
        off+=p.count;parent.remove(m);if(g!==ballGeo)g.dispose();
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));g.setAttribute('normal',new T.BufferAttribute(normals,3));
      g.setAttribute('color',new T.BufferAttribute(col,3,true));g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();
      if(heights)g.setAttribute('sealHeight',new T.BufferAttribute(heights,1));
      const matKey=surface+'-'+layer;
      if(!renderMaterials.has(matKey)){
        const [roughness,metalness]=settings[surface];
        const mat=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,side:T.DoubleSide});
        if(heights){
          mat.onBeforeCompile=shader=>{
            shader.uniforms.evaSeal=uniformSeal;
            shader.vertexShader='attribute float sealHeight; varying float vSealH;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSealH=sealHeight;');
            const clip=layer==='eva'?'d < 0.':'d >= 0.';
            shader.fragmentShader='uniform float evaSeal; varying float vSealH;\n'+shader.fragmentShader.replace('#include <color_fragment>',
              '#include <color_fragment>\n float d=evaSeal*2.04-.12-vSealH; if('+clip+') discard; diffuseColor.rgb+=vec3(.18,.44,.42)*(1.-smoothstep(0.,.026,abs(d)));');
          };
          mat.customProgramCacheKey=()=>layer;
        }
        renderMaterials.set(matKey,mat);
      }
      const m=new T.Mesh(g,renderMaterials.get(matKey));m.name=parent.name+'-'+surface;m.castShadow=m.receiveShadow=true;parent.add(m);
    }
  }
  group.updateMatrixWorld(true);
  rigid.forEach(finishBone);ballGeo.dispose();for(const mat of colors.values())mat.dispose();
  const visorMat=new T.MeshPhysicalMaterial({
    color:'#a4d0cb',roughness:.18,metalness:.12,clearcoat:1,clearcoatRoughness:.09,
    transparent:true,opacity:.085,depthWrite:false
  });
  const visor=new T.Mesh(bubbleGeometry(0,helmetAngle),visorMat);
  visor.name='clear-pressure-window';visor.renderOrder=2;shell.add(visor);
  const plumeGeo=new T.ConeGeometry(1,1,16,1,true);
  plumeGeo.rotateZ(Math.PI);plumeGeo.translate(0,-.5,0);
  for(const j of jets){
    const size=j.front?.027:.046;
    const mat=new T.ShaderMaterial({
      uniforms:{pulse:{value:0},intensity:{value:0}},transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,
      vertexShader:`varying vec2 plumeUv;void main(){
        plumeUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`varying vec2 plumeUv;uniform float pulse;uniform float intensity;
        void main(){float axial=1.-plumeUv.y;
          float rings=.79+.21*cos(axial*27.+pulse*15.);
          vec3 cyan=mix(vec3(.12,.58,.94),vec3(.72,.99,1.),pow(axial,4.));
          gl_FragColor=vec4(cyan,intensity*pow(axial,1.45)*rings*.65);
          #include <colorspace_fragment>
        }`
    });
    j.plume=new T.Mesh(plumeGeo,mat);j.plume.scale.set(size,1,size);j.plume.renderOrder=1;
    j.anchor.add(j.plume);
  }
  let seal=-1;
  function setSeal(value){
    if(value===seal)return;
    seal=value;uniformSeal.value=seal;
    for(const piece of eva)piece.visible=seal>.0001;
    wardrobe.forEach((groups,n)=>groups.forEach(g=>{g.visible=n===active&&seal<.9999;}));
    visor.visible=seal>.68;visorMat.opacity=.085*clamp((seal-.68)/.32);
  }
  function animateEVA(t,flight){
    const a=flight?.air??0, thrust=flight?.thrust??0, brake=flight?.brake??0, coast=flight?.coast??0;
    setSeal(clamp(flight?.suit??0));
    if(!seal)return;
    function settle(node,x,y,z) {
      node.rotation.x+=(x-node.rotation.x)*a;
      node.rotation.y+=(y-node.rotation.y)*a;
      node.rotation.z+=(z-node.rotation.z)*a;
    }
    settle(hips,.05,0,.025*sin(t));
    settle(torso,.055*coast-.08*brake,-.072*coast,.018*cos(t*1.8));
    settle(head,-(flight?.tilt??0)*.80-.075*coast+.024*sin(t*.7),.095*sin(t*.65),.046*coast);
    for(const {s,hip,knee,foot} of legs){
      const leading=s===1;
      settle(hip,(leading?-.42:.08)*coast-.20*brake-.10*thrust,0,s*(.09+.08*brake));
      settle(knee,.20+(leading?.60:.36)*coast+.24*brake,0,0);
      settle(foot,-.14-.15*coast,.07*s,.035*s);
    }
    for(const {s,shoulder,elbow,wrist} of arms){
      const leading=s===1;
      settle(shoulder,(leading?-1.92:.24)*coast-.37*brake-.18*thrust,
        s*(.08+.22*coast),s*(.34+.24*brake+(leading?.07:.20)*coast));
      settle(elbow,-.36-(leading?.15:.18)*coast-.19*brake,s*.11,s*.04);
      settle(wrist,.10+.06*coast,s*.13,-s*.055);
    }
    for(const j of jets){
      const fire=j.front?brake:thrust;
      const flicker=.965+.035*sin(t*41+j.s);
      j.plume.visible=fire>.013;
      if(!j.front)j.node.rotation.x=.055+(flight?.aim??coast)*1.00;
      // The nozzle axis never flips mid-leg; forward ports, not the main pack,
      // deliver horizontal reverse thrust.
      j.plume.scale.y=(j.front?.23:.39)*fire*flicker;
      j.plume.material.uniforms.intensity.value=fire;
      j.plume.material.uniforms.pulse.value=t+j.s*.3;
    }
  }

  const soleMatrix=new T.Matrix4(),solePoint=new T.Vector3();
  const soleSamples=[[-.037,-.081,-.029],[.037,-.081,-.029],[0,-.079,-.066],
    [-.043,-.081,.078],[.043,-.081,.078],[0,-.079,.155]].map(([x,y,z])=>[x*1.27,y*1.13,z*1.18]);
  let active=0;
  function setOutfit(i) {
    active=clamp(Math.round(Number.isFinite(i)?i:0),0,3);
    wardrobe.forEach((groups,n)=>groups.forEach(g=>{g.visible=n===active&&seal<.9999;}));
  }
  function update(timeSeconds=0,speed=0,gesture=0,helmWeight=0,flight=null) {
    const helm=clamp(helmWeight);
    const t=Number.isFinite(timeSeconds)?timeSeconds:0,w=clamp(speed),a=clamp(gesture),phase=t*TAU/.88;
    const stride=sin(phase),step=cos(phase),breath=sin(t*1.84),idle=sin(t*.71);
    hips.position.set(.016*stride*w,.686+.011*(1-cos(phase*2))*w+.0035*breath*(1-w),0);
    hips.rotation.set(.012+.019*w,.048*stride*w,.019*step*w);
    torso.rotation.set(-.012+.032*w+.008*breath,-.101*stride*w-a*.071,-.028*step*w+.010*idle*(1-w));
    head.rotation.set(-.014+.019*cos(phase*2)*w-.057*a+.014*breath*(1-w),
      .056*idle*(1-w)+.029*stride*w-.172*a,.014*step*w-.031*a+.012*idle*(1-w));
    const blinkAt=t%4.71,bp=clamp(1-Math.abs(blinkAt-3.57)/.109);
    const blink=bp*bp*(3-2*bp);
    eyes.forEach(eye=>{eye.scale.y=1-.954*blink;});
    brows.forEach((b,i)=>{b.position.y=.338+.003*(i?1:-1)*idle+.0063*a;b.rotation.z=(i?1:-1)*.019*a;});
    for(const {s,hip,knee,foot} of legs){
      const wave=s*stride,follow=s*step;
      // With local +Z forward, a negative-X hip rotation swings the thigh forward.
      const flex=clamp(-follow*.83+.08)*(.72+.19*clamp(-wave));
      hip.rotation.set(-.017-.54*wave*w-.070*flex*w,.018*s,s*(.040+.013*follow*w));
      knee.rotation.set(.046+(flex*.74+.075*(1-wave))*w,0,0);
      foot.rotation.set(-.026+w*(.25*wave-.46*flex),s*.050,0);
    }
    for(const {s,shoulder,elbow,wrist} of arms){
      const wave=s*stride,tablet=active===2&&s===-1?1:0,raise=s===1?a:0;
      shoulder.rotation.set(-.058+.37*wave*w*(1-tablet*.55)-.71*raise-.19*tablet,
        .065*s+.11*raise,s*(.105+.022*cos(t*1.31)*(1-w)+.047*raise));
      elbow.rotation.set(-.239-.095*(1-wave)*w-.30*tablet-.58*raise,s*(.10+.09*tablet),s*.037);
      wrist.rotation.set(.014+.058*wave*w-.14*raise,s*(.045+.16*raise),s*.036);
    }
    for(const item of carryItems)item.visible=helm<.5;
    if(helm>0){
      // Brace on both feet. Hip and ankle counter-rotate against each flexed knee
      // to keep the soles level on the rolling deck. Both hands settle at 9 and 3.
      function toward(node,x,y,z){
        node.rotation.x+=(x-node.rotation.x)*helm;
        node.rotation.y+=(y-node.rotation.y)*helm;
        node.rotation.z+=(z-node.rotation.z)*helm;
      }
      hips.position.x*=1-helm;hips.position.z=-.017*helm;
      toward(hips,.0,0,0);toward(torso,.10,0,0);
      toward(head,-.080+.010*breath,.026*idle,.006*idle);
      for(const {s,hip,knee,foot} of legs){
        toward(hip,-.24,0,s*.104);
        toward(knee,.49,0,0);
        toward(foot,-.25,.025*s,-s*.104);
      }
      for(const {s,shoulder,elbow,wrist} of arms){
        toward(shoulder,-.39,0,-s*.12);
        toward(elbow,-1.16,-s*.105,0);
        toward(wrist,.19,s*.12,-s*.17);
      }
    }
    animateEVA(t,flight);
    // Contact the ground through the lower sole. This follows the planted foot even
    // during acceleration and gestures without altering the caller's world transform.
    hips.updateMatrix();
    let contact=Infinity;
    for(const {hip,knee,foot} of legs){
      hip.updateMatrix();knee.updateMatrix();foot.updateMatrix();
      soleMatrix.copy(hips.matrix).multiply(hip.matrix).multiply(knee.matrix).multiply(foot.matrix);
      for(const [x,y,z] of soleSamples)contact=Math.min(contact,solePoint.set(x,y,z).applyMatrix4(soleMatrix).y);
    }
    hips.position.y-=contact*(1-(flight?.air??0));
  }
  setOutfit(0);update(0,0,0);
  return {group,setOutfit,update,height:1.78,cycleSeconds:.88,
    joints:{hips,torso,head,arms,legs},get outfit(){return active;}};
}
