export const memoriesCreator = [
  {
    id:'interviewMic', name:'采访话筒', category:'上海 · 小红书校招现场',
    copy:'在上海的小红书校招活动，我把镜头转向了现场的同学。采访有来有回，话筒的位置也要跟着换。点话筒，把它递到另一个人的位置。',
    p:[-3.62,1.27,4.15], fxLabel:'话筒在两个收音位置之间转向，现场电平表随收音起伏。'
  },
  {
    id:'styleViewer', name:'风格选片台', category:'独立作品 · AI 视频风格库',
    copy:'我把 150 个视频案例和导演提示词整理成了公开风格库。这里用同一艘小船试片。转动选片轮，看木版画的刀痕和手绘线条分别怎么表现起伏的水。',
    p:[3.76,1.49,4.29], fxLabel:'点击选片台，在木版画与手绘两条循环样片之间切换。'
  }
];

export function extendCreatorWalk(def){
  Object.assign(def.visits,{interviewMic:14,styleViewer:15});
}

const paperColors=[
  [[229,208,163],[209,143,80],[134,58,47],[39,45,42],[82,101,93]],
  [[228,232,208],[207,170,124],[182,113,88],[57,74,82],[104,150,151]]
];

// A little original two-colour print and a pencil animation, drawn as a filmstrip.
// At island scale the broad hull, sun and contrasting water marks remain readable.
function sampleFilm(T,style) {
  const w=96,h=64,frames=8,pix=new Uint8Array(w*h*frames*4),pal=paperColors[style];
  for(let f=0;f<frames;f++) {
    const phase=f/frames*Math.PI*2;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++) {
      const grit=((x*269+y*697+(x^y)*83)%29)-14;
      const waterline=32+Math.round(1.8*Math.sin(x*.086+phase));
      const boatX=x-47-4*Math.sin(phase),boatY=y-31-1.9*Math.cos(phase);
      const wave=y+.10*x+2.3*Math.sin(x*.105+phase+y*.072);
      const sunset=(x-72)**2+(y-48)**2;
      let c=0;
      if(y>=waterline) {
        if(sunset<85)c=style?(sunset>63?2:1):1;
        const ridge=37+2*Math.cos(x*.20)+2.2*Math.sin(x*.08);
        if(y<=ridge&&y>waterline)c=style?(y>ridge-1.3?3:4):4;
      }else{
        c=style?0:3;
        if(style) {
          if(wave%6<1.1&&(x+2*y)%19<14)c=4;
          if(wave%11<1&&(x+3*y)%21<9)c=3;
        }else if(wave%6<1.6&&(x+3*y)%20<16)c=4;
        else if(wave%10<1.3&&(x-2*y+130)%27<13)c=0;
      }
      const hullBottom=-5.4+.12*Math.abs(boatX);
      if(boatY>=hullBottom&&boatY<0&&Math.abs(boatX)<13+boatY*.69)c=(style&&boatY>hullBottom+1.1&&boatY<-1.1)?2:3;
      const mast=boatX+.12*boatY;
      if(boatY>0&&boatY<17&&Math.abs(mast)<.80)c=3;
      if(boatY>2.5&&boatY<16&&mast>1&&mast<(17-boatY)*.72)c=style?(mast>2.4&&mast<(16-boatY)*.72?0:3):2;
      const a=(y*w*frames+f*w+x)*4, rgb=pal[c];
      for(let j=0;j<3;j++)pix[a+j]=Math.max(0,Math.min(255,rgb[j]+grit*(style?.31:.46)));
      pix[a+3]=255;
    }
  }
  const tex=new T.DataTexture(pix,w*frames,h,T.RGBAFormat);
  tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;
  tex.repeat.x=1/frames;tex.needsUpdate=true;return tex;
}

export function buildCreatorMemories(k) {
  const T=k.THREE,g=k.group,b=k.box,c=k.cylinder,m=k.mesh;
  const ink='#29393c',steel='#607b79',brass='#c19052',ivory='#e5d8ac',clay='#a86f50',oxblood='#a64e3f';
  function group(parent,x,y,z) {
    const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node;
  }
  function rod(parent,a,v,r,color) {
    const start=new T.Vector3(...a),direction=new T.Vector3(...v).sub(start);
    const mid=start.addScaledVector(direction,.5),body=c(parent,mid.x,mid.y,mid.z,r,r,direction.length(),color,9);
    body.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());return body;
  }
  function glowing(color,strength) {return new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:strength,roughness:.6});}
  // Atop the front-left quay: two listening positions linked by a working broadcast arm.
  const mic=k.hit('interviewMic',group(g,-3.62,.40,4.15));mic.scale.setScalar(.70);
  c(mic,0,.055,0,.46,.55,.11,ink,26);c(mic,0,.14,0,.27,.36,.10,steel,18);
  c(mic,0,.70,0,.07,.095,1.06,ink,16);c(mic,0,1.22,0,.14,.15,.16,brass,16);
  const boom=k.dynamic(group(mic,0,1.29,0));
  rod(boom,[-.29,.015,0],[.91,.52,0],.057,ink);
  rod(boom,[-.13,-.09,0],[.79,.33,0],.023,steel);
  const weight=c(boom,-.235,.06,0,.105,.105,.30,steel,12);weight.rotation.z=1.94;
  const head=group(boom,.78,.51,.03);head.rotation.z=-.27;
  c(head,0,.016,0,.096,.074,.35,'#3d4140',14);
  b(head,0,.12,0,.415,.29,.35,'#c54f43');b(head,0,.13,.178,.29,.062,.013,ivory);
  k.ball(head,0,.385,0,.178,.205,.179,'#2d3437');
  for(let i=0;i<3;i++)c(head,0,.27+.066*i,0,.171,.171,.011,ink,18);
  for(const [x,z,rise] of [[-1.19,-.20,0],[1.53,.07,.13]]){
    c(mic,x,.58,z,.36,.39,.10,oxblood,22);
    for(const dx of [-.19,.19])for(const dz of [-.16,.16])rod(mic,[x+dx,.55,z+dz],[x+dx*1.37,rise,z+dz*1.44],.025,ink);
  }
  const meter=group(mic,-.75,.88,.33);meter.rotation.y=.17;
  b(meter,0,0,0,.91,.48,.18,ink);b(meter,0,.01,.104,.74,.32,.022,'#203438');
  rod(mic,[-.75,.60,.34],[-.75,.05,.34],.034,steel);b(mic,-.75,.03,.34,.45,.06,.28,steel);
  const bars=Array.from({length:8},(_,i)=>{
    const lamp=glowing(i<5?'#9cc4a7':i<7?'#ebc675':'#ee7557',.05);
    const h=.067+i*.02;b(meter,-.29+i*.082,-.115+h*.5,.122,.055,h,.021,lamp);
    return lamp;
  });
  let previousMic=null,side=0,armYaw=.46,micTime=-10;
  k.landmark('interviewMic',memoriesCreator[0].p,(activity,t,selection)=>{
    if(selection&&selection!==previousMic){side=1-side;micTime=t;}
    previousMic=selection;
    const yaw=side?3.42:.46;
    armYaw+=(yaw-armYaw)*Math.min(1,Math.max(0,t-(boom.userData.t??t)) * 5.5);
    boom.userData.t=t;boom.rotation.y=armYaw;
    boom.rotation.z=.037*Math.sin((t-micTime)*8)*Math.exp(-3*Math.max(0,t-micTime));
    const level=activity>.03?3.5+2.3*Math.sin(t*8.5)+1.35*Math.sin(t*17.6):.5;
    bars.forEach((lamp,i)=>{lamp.emissiveIntensity=i<level?.95:.025;});
  });

  const desk=k.hit('styleViewer',group(g,3.76,.40,4.12)),table=clay;desk.scale.setScalar(.66);
  for(const x of [-.86,.86]){
    b(desk,x,.51,.02,.105,1.02,.65,ink);b(desk,x,.055,.04,.29,.10,.89,steel);
  }
  b(desk,0,.83,.08,1.81,.27,.65,ink);b(desk,0,1.022,.11,2.12,.105,1.01,table);
  const display=group(desk,0,1.54,-.032);display.rotation.x=-.16;
  b(display,0,.01,0,1.79,1.02,.24,ink);b(display,0,.015,.132,1.66,.89,.035,brass);
  const tex=[sampleFilm(T,0),sampleFilm(T,1)],filmMat=new T.MeshBasicMaterial({map:tex[0],toneMapped:false});
  const viewer=k.dynamic(m(display,new T.PlaneGeometry(1.53,.79),filmMat,0,.015,.157));
  b(display,0,.56,.17,1.92,.095,.53,steel);
  for(const x of [-.91,.91])b(display,x,.005,.112,.081,1.05,.29,steel);
  const wheel=k.dynamic(group(desk,.68,1.101,.36));
  c(wheel,0,.067,0,.195,.19,.11,ink,24);b(wheel,.102,.128,0,.088,.03,.041,ivory);
  for(let i=0;i<2;i++)b(desk,-.71+i*.225,1.106,.37,.17,.052,.20,i?steel:brass);
  let previousViewer=null,style=0,turn=0,observedT=null;
  k.landmark('styleViewer',memoriesCreator[1].p,(activity,t,selection)=>{
    if(selection&&selection!==previousViewer){style=1-style;turn+=Math.PI;viewer.material.map=tex[style];}
    previousViewer=selection;
    const dt=observedT===null?0:Math.max(0,Math.min(.12,t-observedT));observedT=t;
    wheel.rotation.y+=(turn-wheel.rotation.y)*(1-Math.exp(-dt*7));
    tex[style].offset.x=Math.floor((t*(activity>.12?6:3))%8)/8;
  });
}
