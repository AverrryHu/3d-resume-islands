export const memoriesInternet = [
  {
    id: 'passes', name: '三张工牌', category: '两段实习 · 一份全职',
    copy: '两张实习工牌，一张来自快手搜索广告团队，一张来自字节跳动广告体验团队。第三张是我在 2024 年通过校招入职阿里国际的工牌，岗位是 AI 数据产品经理。',
    p:[-5.69,1.24,3.48], fxLabel: '转架翻过一面，下一张工牌落位'
  },
  {
    id: 'prototype', name: '掌上原型台', category: '阿里国际 · 交互示意',
    copy: '我还负责优化全球消费者资产平台的首页、标签地图和人群圈选。比如，同事离职时，谁来管理之前圈选的人群？为此，我给平台加了权限转交功能。',
    p:[5.73,1.20,3.29], fxLabel: '控制键压下，手机切换页面'
  }
];

export function extendInternetWalk(def){
  Object.assign(def.visits,{passes:1,prototype:5});
}

export function buildInternetMemories(k) {
  const {THREE:T,box,cylinder}=k;
  const group=(parent,name,x=0,y=0,z=0)=>{
    const g=new T.Group(); g.name=name; g.position.set(x,y,z); parent.add(g); return g;
  };
  const material=(color,roughness,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const lamp=color=>new T.MeshBasicMaterial({color,toneMapped:false});
  const basalt=material(0x3c4a53,.88);
  const graphite=material(0x293844,.51,.47);
  const silver=material(0x939f9e,.38,.66), bronze=material(0xbb9065,.49,.42);
  const ivory=material(0xdad4bf,.74), ink=material(0x344958,.55);
  const cyan=lamp(0x80e9e6), amber=lamp(0xffa366);
  const tile=material(0x777d79,.87);
  const up=new T.Vector3(0,1,0);
  const root=group(k.group,'Work passes and prototype');

  function rod(parent,a,b,r,mat) {
    const start=new T.Vector3(...a), end=new T.Vector3(...b), delta=end.clone().sub(start);
    const mid=start.addScaledVector(delta,.5);
    const m=cylinder(parent,mid.x,mid.y,mid.z,r,r,delta.length(),mat,8);
    m.quaternion.setFromUnitVectors(up,delta.normalize()); return m;
  }
  function face(parent,x,y,z,w,h,draw) {
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas'); canvas.width=320; canvas.height=Math.round(320*h/w);
    const ctx=canvas.getContext?.('2d'); if(!ctx?.fillText)return;
    draw(ctx,canvas.width,canvas.height);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    const m=new T.MeshBasicMaterial({map:tex,toneMapped:false});
    k.mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z);
  }
  function text(ctx,s,x,y,size,color,weight='600'){
    ctx.font=weight+' '+size+'px system-ui, "PingFang SC", sans-serif';
    ctx.fillStyle=color;ctx.fillText(s,x,y);
  }

  const stations=[
    {org:'字节跳动',role:'广告体验 · 实习',en:'BYTEDANCE',color:0x63dfda,hex:'#72e7e2'},
    {org:'快手',role:'搜索广告 · 实习',en:'KUAISHOU',color:0xf27352,hex:'#ff8769'},
    {org:'阿里国际',role:'AI 数据产品 · 校招',en:'AIDC',color:0xf6ae60,hex:'#ffc27f'}
  ];
  const badgeStand=group(root,'Triptych badge turnstile',-5.82,.15,3.25);badgeStand.scale.setScalar(.73);
  badgeStand.rotation.y=.41; k.hit('passes',badgeStand);
  cylinder(badgeStand,0,.105,0,.67,.72,.21,basalt,28);
  cylinder(badgeStand,0,.255,0,.46,.57,.10,silver,24);
  cylinder(badgeStand,0,.44,0,.16,.23,.31,graphite,16);
  cylinder(badgeStand,0,.615,0,.38,.29,.14,bronze,22);
  const rotor=k.dynamic(group(badgeStand,'Rotating work passes',0,.64,0));
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3, f=group(rotor,stations[i].en,Math.sin(a)*.36,.76,Math.cos(a)*.36);
    f.rotation.y=a;
    const c=stations[i], enamel=material(c.color,.43,.14);
    box(f,0,0,0,1.15,1.33,.105,graphite);
    box(f,0,-.025,.061,1.04,1.14,.045,ivory);
    box(f,0,.427,.094,.98,.19,.030,enamel);
    box(f,-.26,.07,.10,.29,.37,.035,ink);
    k.ball(f,-.26,.12,.13,.071,.073,.032,ivory);
    box(f,-.26,-.003,.133,.20,.075,.026,ivory);
    for(let j=0;j<3;j++)box(f,.181,.17-j*.09,.096,.34-j*.046,.023,.025,graphite);
    const stripes=[];
    for(let j=0;j<17;j++){
      const stripe=new T.Shape();
      const x=-.41+j*.047,width=j%3===1?.031:.014;
      stripe.moveTo(x,-.49);stripe.lineTo(x+width,-.49);
      stripe.lineTo(x+width,-.385);stripe.lineTo(x,-.385);stripe.closePath();stripes.push(stripe);
    }
    k.mesh(f,new T.ShapeGeometry(stripes),ink,0,0,.098);
    box(f,0,.635,.01,.24,.12,.08,silver);
    rod(f,[-.07,.68,0],[-.17,.90,-.10],.022,enamel);
    rod(f,[.07,.68,0],[.17,.90,-.10],.022,enamel);
    face(f,0,-.235,.105,.88,.208,(ctx,w,h)=>{
      ctx.fillStyle='#e0daca';ctx.fillRect(0,0,w,h);
      text(ctx,c.org,3,h*.45,h*.48,'#263847','720');
      text(ctx,c.role+'   /   '+c.en,3,h*.88,h*.30,'#344b57','650');
    });
  }
  cylinder(rotor,0,.78,0,.15,.15,1.43,graphite,12);
  cylinder(rotor,0,1.70,0,.34,.29,.07,bronze,18);
  let turn=0,lastPass=null;
  k.landmark('passes',memoriesInternet[0].p,(_active,clock,selection)=>{
    if(selection&&selection!==lastPass){turn-=2*Math.PI/3;lastPass=selection;}
    rotor.userData.lastTime??=clock;
    const dt=Math.min(.12,Math.max(0,clock-rotor.userData.lastTime));rotor.userData.lastTime=clock;
    rotor.rotation.y=T.MathUtils.damp(rotor.rotation.y,turn,6.5,dt);
  });

  const consoleStand=group(root,'Pocket prototype bench',5.63,.15,3.25);consoleStand.scale.setScalar(.7);
  consoleStand.rotation.y=.37;k.hit('prototype',consoleStand);
  box(consoleStand,0,.08,0,1.63,.16,.74,basalt);
  for(const x of [-.57,.57])box(consoleStand,x,.46,-.015,.18,.67,.31,graphite);
  const desk=group(consoleStand,'Testing desk',0,.80,0);
  box(desk,0,0,0,1.79,.17,.83,silver);box(desk,0,.098,0,1.72,.04,.77,graphite);
  box(desk,-.04,.138,.19,.22,.05,.17,bronze);
  const key=k.dynamic(box(desk,-.04,.186,.19,.18,.07,.14,amber));
  const chart=group(desk,'Source contact sheet',-.52,.47,-.13);
  chart.rotation.x=-.23;
  box(chart,0,0,0,.62,.66,.06,graphite);box(chart,0,0,.04,.54,.56,.025,ivory);
  for(const [i,c] of [[0,ink],[1,bronze],[2,tile]]){
    const y=.15-i*.15;
    box(chart,-.165,y,.063,.13,.10,.015,c);
    box(chart,.067,y+.023,.063,.22,.024,.015,ink);
    box(chart,.027,y-.027,.063,.14,.015,.015,tile);
  }
  const handset=group(desk,'Interactive handset',.43,.58,-.10);handset.rotation.x=-.09;
  box(handset,0,0,0,.73,.98,.09,bronze);
  box(handset,0,.002,.062,.682,.937,.055,graphite);
  box(handset,0,0,.10,.56,.74,.028,ink);
  box(handset,0,.414,.10,.14,.027,.024,silver);
  box(handset,0,-.405,.105,.18,.02,.022,silver);
  const list=k.dynamic(group(handset,'Directory view',0,0,.124));
  const detail=k.dynamic(group(handset,'Detail view',0,0,.124));
  box(list,0,.29,0,.48,.055,.015,cyan);
  for(const [i,c] of [[0,bronze],[1,amber],[2,tile]]){
    const y=.14-i*.18;
    box(list,-.14,y,.004,.17,.139,.022,c);box(list,.104,y+.023,.003,.18,.026,.019,ivory);
    box(list,.067,y-.022,.003,.106,.017,.019,silver);
  }
  box(detail,0,.09,0,.49,.38,.019,amber);
  for(const [x,y,slope] of [[-.08,.085,-.6],[.081,.109,.53]]){
    const a=box(detail,x,y,.022,.255,.030,.015,ink);a.rotation.z=slope;
  }
  k.ball(detail,.15,.183,.020,.045,.045,.012,ivory);
  box(detail,-.043,-.169,.009,.397,.037,.019,ivory);
  box(detail,-.098,-.238,.007,.286,.021,.015,silver);
  detail.visible=false;
  const cue=k.dynamic(box(desk,.08,.131,.09,.30,.018,.030,cyan));
  let isDetail=false,clickAt=-10,lastPrototype=null;
  k.landmark('prototype',memoriesInternet[1].p,(_active,clock,selection)=>{
    if(selection&&selection!==lastPrototype){
      isDetail=!isDetail;clickAt=clock;lastPrototype=selection;
      list.visible=!isDetail;detail.visible=isDetail;cue.material=isDetail?amber:cyan;
    }
    const u=Math.min(1,Math.max(0,(clock-clickAt)/.43));
    key.position.y=.186-.047*Math.sin(Math.PI*u);
  });
}
