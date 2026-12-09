export const memoriesAi=[
  {
    id:'voicebench',name:'滨江听写亭',category:'企业 AI · 语音交互',
    copy:'在上海做企业 AI 产品，输入和输出之间的那一步值得仔细看。这里放了一段模拟会议口令。点话筒，看声纹怎样变成一句话，再被整理成待办。',
    p:[-5.4,1.23,1.86],fxLabel:'话筒亮起后，留意右边的声纹、转写和待办。再点可重播。'
  },
  {
    id:'acceptance',name:'答案验收台',category:'企业 AI · 产品验收',
    copy:'如果需求写着「回答要有依据」，怎样算通过？我把它做成了一台可以翻样例的验收机。两张模拟答卷都说「报销期限是七天」，点一下换一张，看看哪一张附有制度条款。',
    p:[5.48,1.18,1.84],fxLabel:'送入样例，核对出处。再点一次，换另一份答案。'
  }
];

export function extendAiWalk(def){
  Object.assign(def.visits,{voicebench:0,acceptance:5});
}

// Two hands-on exhibits share the bank. Their controls and displays retain an
// inherited hitId, so the real microphone, cards and worktop are all clickable.
export function buildAiMemories(k){
  const {THREE:T,group:island,box,cylinder,mesh,ball}=k;
  const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
  function mat(color,metalness,roughness){return new T.MeshStandardMaterial({color,metalness,roughness});}
  const slate=mat('#273942',.55,.4), brass=mat('#c5996a',.62,.34), ivory=mat('#e1d5b8',.21,.62);
  const mint=mat('#638f8d',.33,.40), umber=mat('#a35e49',.33,.39), ink=mat('#15292f',.24,.49);
  const led=new T.MeshBasicMaterial({color:0x9de8cd,toneMapped:false}), paper=mat('#f2e0b5',.07,.76);
  function tube(parent,a,b,r,m){
    const va=new T.Vector3(...a),vb=new T.Vector3(...b),d=vb.clone().sub(va);
    const rod=cylinder(parent,0,0,0,r,r,d.length(),m,9);
    rod.position.copy(va).lerp(vb,.5);rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return rod;
  }
  function live(o){return k.dynamic(o);}
  function monitor(parent,x,y,z,w,h){
    box(parent,x,y,z,w+.09,h+.09,.075,slate);
    const material=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
    const screen=live(mesh(parent,new T.PlaneGeometry(w,h),material,x,y,z+.041));
    const c=globalThis.document?.createElement('canvas');
    if(!c||typeof c.getContext!=='function'){material.color.set('#74aaa0');return ()=>{};}
    c.width=416;c.height=176;
    const ctx=c.getContext('2d');
    if(!ctx){material.color.set('#74aaa0');return ()=>{};}
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;material.map=tex;
    let last='';
    return (key,draw)=>{
      if(last===key)return;last=key;
      ctx.fillStyle='#132a30';ctx.fillRect(0,0,c.width,c.height);
      ctx.fillStyle='#29444b';for(let x=0;x<c.width;x+=32)ctx.fillRect(x,0,1,176);
      const line=(s,x,y,size,col='#e4ead8')=>{ctx.font='600 '+size+'px system-ui, sans-serif';ctx.fillStyle=col;ctx.fillText(s,x,y,c.width-x-12);};
      draw(ctx,line);tex.needsUpdate=true;
    };
  }
  function timedLandmark(item,change){
    let seen=null,cycle=-1,start=-1e6;
    k.landmark(item.id,item.p,(_activity,time,selection)=>{
      if(selection&&seen!==selection){cycle++;start=time;}
      seen=selection;change(Math.max(0,time-start),cycle,time);
    });
  }

  // A tabletop broadcast microphone. The capsule hangs between two yoke
  // arms, with copper grille strips, elastomer joints and a coiled patch lead.
  const talk=k.hit('voicebench',group(island,-5.18,.42,1.82));talk.scale.setScalar(.72);
  talk.rotation.y=.14;
  const foot=box(talk,0,.11,0,2.15,.22,.70,mint);
  foot.name='listening-booth';
  box(talk,0,.40,-.075,1.79,.46,.33,slate);
  box(talk,0,.658,0,2.17,.12,.70,ivory);
  for(const x of [-.78,.78])box(talk,x,.415,.10,.059,.40,.053,brass);
  cylinder(talk,-.58,.744,.04,.28,.30,.075,slate,24);
  cylinder(talk,-.58,.888,.04,.073,.087,.22,brass,16);
  const capsule=group(talk,-.58,1.16,.04);
  for(const side of [-1,1]){
    tube(capsule,[side*.042,-.23,0],[side*.30,-.14,0],.030,brass);
    tube(capsule,[side*.30,-.14,0],[side*.30,.19,0],.033,brass);
    tube(capsule,[side*.195,.18,0],[side*.315,.18,0],.060,ink);
  }
  const head=group(capsule,0,.18,0);head.rotation.x=-.10;
  ball(head,0,.035,0,.22,.34,.187,ink);
  for(let i=0;i<8;i++){
    const yy=-.20+i*.064,portion=Math.sqrt(Math.max(0,1-((yy-.035)/.34)**2));
    const points=[];
    for(let j=0;j<=14;j++){const a=Math.PI*.06+Math.PI*.88*j/14;points.push(new T.Vector3(.224*portion*Math.cos(a),yy,.193*portion*Math.sin(a)));}
    mesh(head,new T.TubeGeometry(new T.CatmullRomCurve3(points),14,.011,5,false),brass);
  }
  box(head,0,.025,.193,.020,.47,.017,ivory);
  const key=live(cylinder(talk,-.05,.755,.16,.084,.091,.049,led,20));
  const cable=new T.CatmullRomCurve3([[-.59,.782,-.04],[-.78,.732,.075],[-.88,.731,.24],[-.51,.731,.265],[-.13,.732,.17]].map(p=>new T.Vector3(...p)));
  mesh(talk,new T.TubeGeometry(cable,20,.014,5,false),ink);
  const terminal=group(talk,.49,1.035,-.08);terminal.rotation.x=-.12;
  box(terminal,0,-.18,-.11,.16,.31,.18,brass);
  const waveform=monitor(terminal,0,0,0,.96,.437);
  const voicePaint=(phase,frame)=>{
    waveform(phase+'/'+frame,(ctx,line)=>{
      line(['VOICE / SAMPLE','VOICE / LISTEN','ASR / TEXT','ACTION / 01'][phase],13,29,21,'#97cabe');
      if(phase===2){line('请把纪要发给我',12,106,45);return;}
      if(phase===3){line('发送会议纪要',12,106,47,'#f4d197');return;}
      for(let i=0;i<51;i++){const a=phase?Math.abs(Math.sin(i*1.72+frame*.46)*Math.cos(i*.17-frame*.27)):0;
        const h=4+(phase?70:5)*a;ctx.fillStyle=i%5===0?'#ecd3a7':'#84d8c0';ctx.fillRect(13+i*7.6,98-h/2,4,h);}
    });
  };
  voicePaint(0,0);
  timedLandmark(memoriesAi[0],(elapsed,cycle)=>{
    const phase=cycle<0?0:elapsed<1.55?1:elapsed<3.2?2:3;
    key.position.y=.755-(phase===1?.024:0);
    voicePaint(phase,phase===1?Math.floor(elapsed*10):0);
  });

  // A desktop answer verifier: each tap draws the next sample card under
  // the reading head. A physical needle and the source field give the verdict.
  const review=k.hit('acceptance',group(island,5.45,.42,1.82));review.scale.setScalar(.72);
  review.rotation.y=.16;
  box(review,0,.11,0,2.02,.22,.75,slate);
  for(const x of [-.71,.72])box(review,x,.39,-.034,.21,.40,.48,mint);
  box(review,0,.634,0,2.13,.12,.78,ivory);
  box(review,.10,.78,-.04,1.77,.19,.53,umber);
  box(review,.20,.895,-.08,1.45,.050,.43,brass);
  const face=group(review,.18,1.14,-.105);
  box(face,0,.04,-.07,1.22,.59,.16,umber);
  const verdict=monitor(face,0,.04,.061,1.12,.48);
  for(const x of [-.28,.66])tube(review,[x,.88,-.10],[x,1.02,-.14],.036,slate);
  // A reel of fanfold cards and a dark slot under the screen's bezel.
  for(let i=0;i<4;i++)box(review,-.59+i*.009,.824+i*.024,.155-i*.012,.48,.024,.285,paper);
  box(review,-.57,.898,.095,.54,.046,.055,ink);
  const sample=live(group(review,-.58,.921,.090));
  box(sample,0,0,0,.46,.017,.22,paper);
  for(const dx of [-.17,.17])for(const dz of [-.063,.063])box(sample,dx,.011,dz,.016,.004,.017,slate);
  box(sample,0,.011,-.024,.24,.004,.015,slate);
  box(sample,-.048,.011,.030,.14,.004,.014,mint);
  const pivot=live(group(review,.853,.833,.239));
  tube(pivot,[0,0,0],[0,.15,0],.023,brass);ball(pivot,0,.15,0,.064,.050,.045,umber);
  const answerPaint=(phase,ok)=>{
    verdict(phase+'/'+ok,(_ctx,line)=>{
      const tag=ok?'A':'B';
      line(phase===0?'QA / SOURCE CHECK':'QA / SAMPLE '+tag,12,30,22,'#a6cfc2');
      if(phase===0){line('答案验收',12,114,61);return;}
      line('答复 / 报销期限是七天',12,72,32);
      if(phase===1){line('正在核对制度条款…',12,137,34);return;}
      line(ok?'出处 / 制度 § 2.1':'出处 / 空白',12,112,31,ok?'#9ce9c2':'#ffc28a');
      line(ok?'通过  /  PASS':'待复核  /  REVIEW',13,155,28,ok?'#9ce9c2':'#ffc28a');
    });
  };
  answerPaint(0,true);
  timedLandmark(memoriesAi[1],(elapsed,cycle)=>{
    const phase=cycle<0?0:elapsed<1.1?1:2, ok=cycle%2===0;
    const stroke=phase===1?Math.sin(Math.PI*elapsed/1.1):0;
    sample.position.z=.09+stroke*.18;
    pivot.rotation.z=(phase===2?(ok?-.49:.49):0)+stroke*.32;
    answerPaint(phase,cycle<0||ok);
  });
}
