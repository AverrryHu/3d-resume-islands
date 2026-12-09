import {works,pad,channels} from './studio-catalog.js';

const tau=Math.PI*2, sans='"Avenir Next","Helvetica Neue","PingFang SC","Microsoft YaHei",sans-serif';
const mono='ui-monospace,"SFMono-Regular",Menlo,monospace';
function paper(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function tools(g){
 function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function dot(x,y,r,color){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill()}
 function arc(x,y,r,a,b,width,color){g.beginPath();g.arc(x,y,r,a,b);g.lineWidth=width;g.strokeStyle=color;g.stroke()}
 function rule(x,y,X,Y,w,ink){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=ink;g.stroke()}
 function poly(ps,color){g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill()}
 function label(t,x,y,font,col,align='left',max=1200){g.fillStyle=col;g.font=font;g.textAlign=align;g.textBaseline='alphabetic';g.save();g.translate(x,y);const scale=Math.min(1,max/Math.max(.1,g.measureText(t).width));g.scale(scale,1);g.fillText(t,0,0);g.restore()}
 function grad(x,y,X,Y,...colors){const r=g.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>r.addColorStop(i/(colors.length-1),c));return r}
 return {dot,box,poly,rule,arc,label,grad};
}

// The studio and its channel selector use the same high-contrast tube graphics.
export function drawChannel(surface,index){
 const g=surface.getContext('2d');if(!g)return;
 const {dot,box,label,rule,arc,grad}=tools(g),v=channels[index];
 g.save();g.scale(surface.width/360,surface.height/272);
 box(0,0,360,272,v.color);
 if(index===0){
  label('小红书',180,177,'900 101px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif','#fff','center',316);
 }else if(index===1){
  g.lineJoin='round';
  for(const [dx,dy,col] of [[-10,-5,'#23edea'],[10,7,'#ff2354'],[0,0,'#fff']]){
    g.save();g.translate(dx,dy);arc(152,173,41,-.01,1.54*Math.PI,35,col);
    box(175,44,35,131,col);
    g.beginPath();g.moveTo(192,45);g.bezierCurveTo(193,78,219,101,256,102);g.lineWidth=35;g.strokeStyle=col;g.stroke();
    g.restore();
  }
 }else if(index===2){
  g.save();g.translate(180,136);g.rotate(-.82);
  for(const side of [0,1]){
    g.beginPath();g.moveTo(-19,-13);g.bezierCurveTo(7,-48,39,-61,69,-43);g.bezierCurveTo(114,-16,99,50,52,51);g.bezierCurveTo(28,52,13,39,1,22);
    g.lineCap='round';g.lineWidth=29;g.strokeStyle='#fff';g.stroke();g.rotate(Math.PI);
  }
  g.restore();
 }else{
  g.lineJoin='round';g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=16;
  rule(124,49,149,76,16,'#fff');rule(236,49,211,76,16,'#fff');
  g.beginPath();g.roundRect(69,77,222,141,28);g.stroke();
  rule(134,134,134,163,18,'#fff');rule(226,134,226,163,18,'#fff');
  dot(115,220,10,'#fff');dot(245,220,10,'#fff');
 }
 const halo=g.createRadialGradient(180,116,49,180,130,211);halo.addColorStop(0,'rgba(255,255,255,.06)');halo.addColorStop(.84,'rgba(0,0,0,.04)');halo.addColorStop(1,'rgba(0,0,0,.34)');
 box(0,0,360,272,halo);
 for(let y=2;y<272;y+=4)box(0,y,360,.9,'rgba(14,17,26,.09)');
 box(0,0,360,48,grad(0,0,0,48,'#ffffff17','#ffffff00'));
 g.restore();
}
export function channelCanvas(i){
 const canvas=paper(360,272);drawChannel(canvas,i);return canvas;
}

// Lettering is printed on the actual movie screen. The original Shanghai film plays underneath.
export function drawMarquee(g,w,h,t=0){
 g.save();g.scale(w/860,h/388);const {box,dot,poly,label,grad}=tools(g);
 box(0,0,860,388,grad(0,0,860,0,'#101a29eb','#172235ab','#19233112'));
 box(0,0,860,388,grad(0,228,0,388,'#05132700','#07152388'));
 label('AVERY    /    STUDIO',58,80,'700 26px '+mono,'#ffcd95');
 label('作品放映厅',52,211,'900 97px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif','#fff4d4','left',563);
 const pulse=.875+.125*Math.sin(t*2.2);g.globalAlpha=pulse;
 dot(87,288,31,'#f7d199');poly([[80,271],[80,305],[105,288]],'#15222e');g.globalAlpha=1;
 label(pad(works.length)+' 个项目',140,302,'700 39px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif','#ffdfb0');
 g.restore();
}
const artCache=new Map();
export function poster(index){
 if(artCache.has(index))return artCache.get(index);
 const item=works[index],canvas=paper(1296,936),g=canvas.getContext('2d');g.scale(1.8,1.8);
 const {box,dot,poly,arc,rule,label,grad}=tools(g);
 const ink='#132333',cream='#fff2cf',butter='#ffcf68',red='#fa6140';
 const print=(t,x,y,size,c,weight='800',max=670)=>label(t,x,y,weight+' '+size+'px '+sans,c,'left',max);
 const wide=(t,x,y,size,c,max=650)=>label(t,x,y,'italic '+size+'px Georgia,"Times New Roman",serif',c,'left',max);
 let seed=75173+index*719;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const stars=(x,y,w,h)=>{for(let i=0;i<135;i++)dot(x+w*rng(),y+h*rng(),.3+rng()*1.35,'#ffffff8f')};
 function orbit(x,y,rx,ry,a,w,color){g.beginPath();g.ellipse(x,y,rx,ry,a,0,tau);g.strokeStyle=color;g.lineWidth=w;g.stroke()}
 function turn(x,y,r,fn){g.save();g.translate(x,y);g.rotate(r);fn();g.restore()}
 function frame(x,y,w,h,ang,base,land,sun){
   turn(x,y,ang,()=>{
    box(-w/2,-h/2,w,h,base);dot(w*.18,-h*.15,h*.16,sun);
    poly([[-w/2,h*.10],[-w*.2,-h*.16],[0,.05*h],[.13*w,-.05*h],[w/2,.16*h],[w/2,h/2],[-w/2,h/2]],land);
    for(let j=0;j<6;j++)box(-w*.45+j*w*.16,-h*.43,w*.09,h*.043,'#15202a88');
   });
 }
 let foreground=cream;
 switch(item.key){
  case 'atlas':{
   box(0,0,720,520,grad(0,0,650,520,'#0e2633','#194854','#336772'));
   stars(0,0,720,500);
   dot(536,171,121,grad(510,61,520,278,'#ffe9a5','#f69651','#fb5d3c'));
   for(let i=0;i<7;i++)box(410,201+i*12,260,1+i*.45,'#203e4aaa');
   for(let i=0;i<3;i++){
    const p=[[0,520],[0,359]];
    for(let x=0;x<=740;x+=20)p.push([x,335+i*40+27*Math.sin(x/60+1.45*i)-.09*x-16*rng()]);
    p.push([722,520]);poly(p,['#17636b','#194451','#112433'][i]);
   }
   wide('Motion',34,170,114,cream,390);print('ATLAS',29,284,126,cream,'900',412);
   turn(393,375,-.163,()=>{
     box(-460,-70,950,156,'#101b23');
     for(let j=-23;j<25;j++)for(const y of [-62,68])box(j*22,y,12,9,cream);
     for(let j=-3;j<=2;j++){
      const i=j+3;frame(-345+i*150,6,142,105,0,['#f79d63','#aedac9','#fa6753','#f2cb79','#62a3ad','#df6750'][i],['#6f4047','#36636b','#632e39','#985a33','#233649','#7a3840'][i],cream);
     }
   });break;
  }
  case 'kitchen':{
   foreground=ink;box(0,0,720,520,'#f8dfb8');
   for(let i=0;i<44;i++){
    const t=i/44,a=-1.42+t*4.3,x=486+117*Math.cos(a),y=289+117*Math.sin(a);
    turn(x,y,a*1.45,()=>{box(-101,-32,202,64,i===43?ink:'#ac3021');box(-100,-30,200,61,grad(-95,0,97,0,'#f45327','#ff9962',i===43?ink:'#ffd095'))});
   }
   print('MOTION',31,144,93,ink,'900',449);wide('Kitchen',29,232,111,ink,435);
   for(let i=0;i<4;i++)dot(57+i*36,389,12,[ink,'#ee522c','#f0974d','#fff3d9'][i]);
   break;
  }
  case 'cockpit':{
   box(0,0,720,520,grad(10,0,650,450,'#081e3d','#184a77','#0a2340'));
   for(let j=0;j<24;j++)rule(j*34,0,j*34,520,.6,'#86cafa40');for(let j=0;j<16;j++)rule(0,j*34,720,j*34,.6,'#86cafa40');
   print('Creator',34,153,91,'#cfe7ea','800',360);wide('Cockpit',32,245,119,cream,365);
   for(let i=0;i<4;i++){arc(536,282,108+i*25,-2.77,2.94,i===0?7:1,['#7fc0d3','#c7e3e9','#69bbda','#b1dced'][i]);}
   for(let j=0;j<65;j++){const a=j/65*tau;rule(536+143*Math.cos(a),282+143*Math.sin(a),536+(j%5?149:161)*Math.cos(a),282+(j%5?149:161)*Math.sin(a),j%5?1.4:3,cream);}
   poly([[385,342],[664,158],[544,296]],'#ff8857');poly([[385,342],[553,305],[664,158]],'#a9e4ef');dot(536,282,13,ink);dot(536,282,7,cream);
   for(let i=0;i<6;i++)box(44+i*35,425-i*13,27,19+i*13,i===5?'#ff865e':'#8bd6eb');
   break;
  }
  case 'topic':{
   foreground=ink;box(0,0,720,520,'#f7c254');
   for(let i=0;i<6;i++)turn(521+i*2,257,(i-4)*.13,()=>{
     box(-120,-168,247,336,ink);box(-116,-165,240,329,i===5?cream:['#cc4e2a','#e28549','#3a7772'][i%3]);
     for(let x=0;x<4;x++)dot(-80+x*50,-145,4,ink);
     for(let j=0;j<8;j++)box(-91,-95+j*23,183-(j%3)*22,5,'#17304b99');
    });
   rule(564,308,663,427,29,ink);dot(513,246,98,ink);dot(513,246,84,'#f35c36');
   wide('?',472,298,151,cream);print('TOPIC',34,163,104,ink,'900',337);wide('Research',37,239,78,ink,295);
   for(let i=0;i<3;i++)rule(44,360+i*23,264-i*33,360+i*23,7,ink);break;
  }
  case 'focus':{
   foreground='#123b32';box(0,0,720,520,'#d7efd7');
   for(let i=0;i<11;i++){const z=i/11;dot(559,304,281-i*23,'hsl('+(156+z*17)+', '+(39+z*24)+'%, '+(77-z*56)+'%)');}
   dot(559,304,23,'#f6e66b');rule(559,28,559,580,1,'#e7ffe876');rule(281,304,720,304,1,'#e7ffe876');
   wide('Focus',26,196,140,'#123b32',362);
   for(let i=0;i<3;i++){dot(53,279+i*32,7,i===1?'#e67c42':'#367a65');rule(73,279+i*32,234-i*17,279+i*32,5,'#205e50');}break;
  }
  case 'subs':{
   box(0,0,720,520,'#31398b');stars(0,0,720,520);
   for(let j=0;j<3;j++){
    turn(481+14*j,273+28*j,-.17+j*.045,()=>{
      box(-166,-98,332,192,['#b9dafa','#89c0ea','#efd996'][j]);poly([[-166,-98],[166,-98],[0,36]],['#86a4ee','#5394cc','#faa467'][j]);
      poly([[-166,94],[0,-17],[166,94]],['#c7e9ff','#a8cfff','#ffebbf'][j]);
    });
   }
   dot(622,159,50,'#f46950');poly([[610,136],[610,182],[645,159]],cream);
   wide('Only',35,154,114,cream,284);print('Subs',27,265,125,cream,'900',272);
   break;
  }
  case 'night':{
   box(0,0,720,520,grad(0,0,570,520,'#201735','#812952','#fa6554'));stars(0,0,720,320);dot(538,156,104,'#ffc471');
   for(let i=0;i<22;i++){const x=i*36,y=320-rng()*96;box(x,y,34,520-y,'#2c1b38');for(let j=0;j<4;j++)for(let k=0;k<14;k++)if(rng()<.28)box(x+j*8+1,y+9+k*13,4,5,'#d45d68');}
   turn(500,286,.17,()=>{poly([[-141,-105],[141,-105],[0,44]],'#fff1db');poly([[-117,-94],[117,-94],[0,27]],'#692744');poly([[-102,-75],[102,-75],[0,24]],'#f26a63');rule(0,25,0,161,9,cream);rule(-75,162,75,162,9,cream);rule(28,-69,117,-171,5,ink);dot(62,-111,18,'#778348')});
   wide('After',31,150,111,cream,325);print('HOURS',31,235,84,'#ffb0a1','900',332);break;
  }
  case 'world':{
   box(0,0,720,520,grad(0,0,650,520,'#102722','#145052','#35706a'));stars(0,0,720,520);
   dot(496,284,176,'#bbdfba');for(let i=-5;i<=5;i++){orbit(496,284,Math.max(2,Math.cos(i*Math.PI/10)*176),176,-.29,1.8,'#10433f');}
   turn(496,284,-.29,()=>{for(let j=-4;j<=4;j++){const y=34*j,w=Math.sqrt(176*176-y*y);rule(-w,y,w,y,1.8,'#10433f')}});
   orbit(496,284,243,70,-.49,4,'#ef9a64');dot(661,156,10,'#fbd698');
   wide('Avery',28,171,120,cream,334);print('Hu.world',34,245,67,cream,'800',325);break;
  }
  case 'dapp':{
   box(0,0,720,520,grad(0,0,660,610,'#271d49','#48326e','#766096'));
   for(let j=0;j<13;j++)rule(72*j,0,72*j-270,520,1,'#c1aaff36');
   for(const [x,y,w] of [[482,179,98],[374,337,79],[581,339,90]]){
    poly([[x-w,y],[x,y-w*.55],[x+w,y],[x,y+w*.54]],'#efe5ff');
    poly([[x-w,y],[x,y+w*.54],[x,y+w*1.56],[x-w,y+w]],'#8f79de');
    poly([[x+w,y],[x,y+w*.54],[x,y+w*1.56],[x+w,y+w]],'#b79cf3');
    rule(x-26,y,x-6,y+10,8,ink);rule(x-6,y+10,x+32,y-12,8,ink);
   }
   print('White',27,158,113,cream,'900',339);wide('list',36,268,140,cream,263);break;
  }
 }
 // Fine paper grain, registration rules and plate numbers are baked once per edition.
 g.save();g.resetTransform();const pixels=g.getImageData(0,0,canvas.width,canvas.height);for(let i=0;i<pixels.data.length;i+=4){const n=(rng()-.5)*17;for(let k=0;k<3;k++)pixels.data[i+k]+=n}g.putImageData(pixels,0,0);g.restore();
 label('AVERY   HU     /     INDEPENDENT   WORKS',38,44,'600 15px '+mono,foreground);
 label('Nº  '+pad(index+1),683,44,'600 16px '+mono,foreground,'right');
 rule(39,62,683,62,1.1,foreground+'85');box(38,474,13,13,foreground);box(58,474,13,13,foreground);
 label(item.key.toUpperCase()+'    /    '+pad(index+1)+'    OF    '+pad(works.length),86,486,'600 14px '+mono,foreground);
 artCache.set(index,canvas);return canvas;
}
