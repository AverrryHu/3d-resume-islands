export const memoriesHku = [
  {id:'gradprint',name:'毕业照相机',category:'2024 年 7 月 · 港大硕士毕业',
    copy:'我的毕业项目叫《Conversion of web app into Dapp》。我用 React.js 和 Solidity 设计并开发了一款区块链游戏。再按一次快门，画面就会切到两年后。',
    p:[1.63,3.37,1.25],fxLabel:'按下快门，在毕业和两年后的取景框之间切换'},
  {id:'circuit',name:'双路电路板',category:'2018–2022 · 北航通信工程本科',
    copy:'在北航电子信息工程学院读通信工程时，我学过《微机原理》和《嵌入式系统》。这块电路板是岛上的小实验，拨一下开关，看看哪条支路的灯会亮。',
    p:[2.02,1.78,2.7],fxLabel:'拨动铜柄，切换青绿和琥珀两条通路'}
];

export function extendHkuWalk(def){
  Object.assign(def.visits,{gradprint:14,circuit:8});
}

export function buildHkuMemories(k){
  const {THREE:T,group:root,mesh,box,cylinder,ball,hit,dynamic}=k;
  const brass=0xc39658, dark=0x293137, stone=0xc0ae92;
  function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
  function beam(parent,a,b,r,paint,n=8){
    const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start);
    const rod=cylinder(parent,0,0,0,r,r,dir.length(),paint,n);
    rod.position.copy(start).lerp(end,.5);rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return rod;
  }
  function lit(color,intensity=.8){return new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:intensity,roughness:.48,metalness:.12});}
  // A graduation camera on the upper terrace, next to the entrance steps.
  const camera=hit('gradprint',group(root,1.55,2.57,1.06));camera.rotation.y=.35;camera.scale.setScalar(.58);
  for(const a of [-.70,1.50,3.50]){
    const xy=[Math.cos(a),Math.sin(a)];beam(camera,[xy[0]*.50,.03,xy[1]*.50],[xy[0]*.08,1.04,xy[1]*.08],.054,0x79523b);
    beam(camera,[xy[0]*.37,.30,xy[1]*.37],[xy[0]*.10,.88,xy[1]*.10],.026,brass);
  }
  cylinder(camera,0,1.04,0,.17,.13,.18,dark);
  box(camera,0,1.37,0,.80,.62,.47,0x65432e);box(camera,0,1.38,.235,.69,.52,.045,0x33383a);
  for(let i=0;i<5;i++)box(camera,0,1.39,.27+i*.056,.63-i*.055,.49-i*.038,.053,i%2?0x303337:0x504540);
  for(const [z,ra,len,mat] of [[.53,.21,.13,brass],[.61,.164,.10,dark],[.67,.13,.055,0x558595]]){
    const el=cylinder(camera,0,1.39,z,ra,ra,len,mat,20);el.rotation.x=Math.PI/2;
  }
  beam(camera,[-.40,1.45,-.10],[-.65,1.96,-.13],.025,brass);
  const dish=cylinder(camera,-.65,1.98,-.13,.22,.13,.12,0xd3b78c,16);dish.rotation.x=Math.PI*.40;
  const flash=lit(0xffe4b3,.12);ball(camera,-.65,1.99,-.066,.115,.115,.064,flash);
  const film=dynamic(group(camera,.26,1.58,-.17));film.rotation.z=-.07;
  box(film,0,.35,0,.81,.82,.047,0xefdfc5);
  // Print both illustrations once, including the date. Swapping one small mapped
  // plane on the moving back avoids one draw call per engraved mark and window.
  function printTexture(later){
    const w=156,h=148,pixels=new Uint8Array(w*h*4);
    function dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||x>=w||y<0||y>=h)return;
      const o=((h-1-y)*w+x)*4;pixels[o]=c>>16;pixels[o+1]=(c>>8)&255;pixels[o+2]=c&255;pixels[o+3]=255;}
    function rect(x,y,r,b,c){for(let j=y;j<=b;j++)for(let i=x;i<=r;i++)dot(i,j,c);}
    function disc(x,y,r,c){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r)dot(x+i,y+j,c);}
    function mix(a,b,t){return [16,8,0].reduce((c,offset)=>c|(Math.round(((a>>offset)&255)*(1-t)+((b>>offset)&255)*t)<<offset),0);}
    const paper=0xf1dfc0;
    rect(0,0,w-1,h-1,paper);
    for(let y=4;y<=111;y++)rect(4,y,w-5,y,mix(later?0x233341:0x719ba9,later?0xdba877:0xf6d8b0,y/111));
    disc(later?112:35,later?48:23,9,later?0xe0aa75:0xf6dfae);
    for(let x=4;x<w-4;x++){
      const s=Math.round(63+8*Math.sin(x*.055)+5*Math.cos(x*.13)+3*Math.sin(x*.32));
      rect(x,s,x,111,later?0x526660:0x729485);
    }
    rect(4,98,w-5,111,later?0x545849:0x8c9d6f);
    const brick=later?0xab7960:0xb56f57,trim=0xdec397,roof=0x54423c;
    rect(21,78,134,97,brick);rect(18,74,137,78,roof);rect(21,89,134,90,trim);
    for(let i=0;i<12;i++){rect(26+i*9,81,29+i*9,86,0x53423b);rect(26+i*9,93,29+i*9,97,0x53423b);}
    rect(68,53,86,98,brick);rect(67,52,87,54,trim);rect(70,46,84,51,brick);
    for(let i=0;i<9;i++)rect(76-i,37+i,78+i,37+i,roof);
    rect(76,32,77,38,roof);disc(77,61,5,trim);rect(77,57,77,61,roof);rect(77,61,80,62,roof);
    for(const q of [70,82])rect(q,70,q+2,83,trim);
    if(later){for(const x of [12,143])for(const y of [12,102]){
      rect(x<50?x:x-11,y,x<50?x+11:x,y+1,0xffe1a6);rect(x,y<50?y:y-9,x+1,y<50?y+9:y,0xffe1a6);
    }}
    const glyphs={'0':['111','101','101','101','111'],'2':['111','001','111','100','111'],
      '4':['101','101','111','001','001'],'6':['111','100','111','101','111']};
    [...(later?'2026':'2024')].forEach((c,i)=>glyphs[c].forEach((row,j)=>[...row].forEach((bit,col)=>{
      if(bit==='1')rect(53+i*13+col*3,121+j*3,55+i*13+col*3,123+j*3,0x55453f);
    })));
    const map=new T.DataTexture(pixels,w,h);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;
    map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;
  }
  const prints=[printTexture(false),printTexture(true)],stock=new T.MeshStandardMaterial({map:prints[0],roughness:.86});
  mesh(film,new T.PlaneGeometry(.755,.754),stock,0,.352,.029);
  let prevCamera=null,photoIndex=0,shotAt=-20;
  k.landmark('gradprint',memoriesHku[0].p,(level,t,sel)=>{
    if(sel&&prevCamera!==sel){photoIndex^=1;shotAt=t;}prevCamera=sel;
    const elapsed=Math.max(0,t-shotAt),slide=elapsed<.22?1-elapsed/.22:Math.min(1,(elapsed-.22)/.47);
    film.position.y=1.49+.23*slide;film.rotation.z=-.07+.08*Math.sin(Math.PI*Math.min(1,elapsed/.63));
    if(elapsed>=.21)stock.map=prints[photoIndex];
    flash.emissiveIntensity=.10+3.8*Math.exp(-elapsed*12);
  });

  // One small masonry ledge at the oscilloscope bench follows the contour of the hill.
  box(root,2.02,.835,2.66,1.18,.49,.57,0x776f5c);
  box(root,2.02,1.085,2.66,1.25,.065,.63,stone);
  const bench=hit('circuit',group(root,2.02,1.118,2.66));bench.rotation.y=.07;bench.scale.setScalar(.62);
  for(const x of [-.72,.72])for(const z of [-.31,.31]){
    box(bench,x,.38,z,.10,.76,.10,0x395057);box(bench,x,.05,z,.19,.09,.19,brass);
  }
  box(bench,0,.48,.06,1.48,.095,.075,0x69767a);box(bench,0,.77,0,1.83,.13,.92,0x745943);
  const panel=group(bench,0,1.04,-.06);panel.rotation.x=-.91;
  box(panel,0,0,0,1.66,.95,.12,0x2b3e42);box(panel,0,0,.069,1.55,.84,.035,0x275b51);
  for(const s of [-1,1])for(const q of [-1,1])ball(panel,s*.731,q*.368,.092,.04,.04,.021,brass);
  box(panel,-.13,0,.11,.28,.18,.056,dark);
  for(const s of [-1,1])for(let i=0;i<4;i++)box(panel,-.24+i*.073,s*.124,.107,.026,.065,.018,0xbdad91);
  function planarLine(a,b,w,color,z=.103){const dx=b[0]-a[0],dy=b[1]-a[1],strip=box(panel,(a[0]+b[0])/2,(a[1]+b[1])/2,z,Math.hypot(dx,dy),w,.023,color);strip.rotation.z=Math.atan2(dy,dx);}
  const traces=[[[ -.50,.01],[-.36,.01],[-.22,.235],[.20,.235],[.34,.12],[.54,.12]],
                [[-.50,-.015],[-.36,-.015],[-.24,-.237],[.19,-.237],[.31,-.13],[.54,-.13]]];
  const paint=[lit(0x60eebf,.20),lit(0xffa04e,.12)];
  traces.forEach((route,i)=>{for(let j=1;j<route.length;j++){planarLine(route[j-1],route[j],.052,0xce9e65);planarLine(route[j-1],route[j],.025,paint[i],.12);}ball(panel,.58,i?-.13:.12,.147,.085,.078,.06,paint[i]);});
  const pivot=dynamic(group(panel,-.51,0,.12));beam(pivot,[0,0,0],[.03,.13,.15],.039,brass);ball(pivot,.03,.13,.15,.075,.075,.066,0xd8b683);
  const pulse=dynamic(ball(panel,0,0,.148,.044,.044,.035,lit(0xffffd2,1.1)));
  let active=0,prevSwitch=null,flipTime=-10,fromAngle=-.62;
  k.landmark('circuit',memoriesHku[1].p,(level,t,sel)=>{
    if(sel&&sel!==prevSwitch){fromAngle=pivot.rotation.z;active^=1;flipTime=t;}prevSwitch=sel;
    const phase=Math.min(1,Math.max(0,(t-flipTime)/.23)),angle=active?.68:-.62;
    pivot.rotation.z=fromAngle+(angle-fromAngle)*phase*(2-phase);
    paint.forEach((p,i)=>p.emissiveIntensity=i===active?1.10:.025);
    const route=traces[active],travel=(t*.79%1)*(route.length-1),i=Math.floor(travel),u=travel-i;
    pulse.position.x=route[i][0]*(1-u)+route[i+1][0]*u;pulse.position.y=route[i][1]*(1-u)+route[i+1][1]*u;
  });
}
