const wide=[[.135,.59],[.382,.29],[.626,.60],[.868,.29]];
const narrow=[[.26,.127],[.722,.339],[.283,.554],[.718,.765]];
const tau=Math.PI*2;

function curve(a,b,portrait){
 const dx=b[0]-a[0],dy=b[1]-a[1];
 const c=portrait?[a[0]+dx*.18,a[1]+dy*.75]:[a[0]+dx*.48,a[1]+dy*.07];
 const d=portrait?[a[0]+dx*.86,a[1]+dy*.19]:[a[0]+dx*.48,a[1]+dy*.90];
 return t=>{
   const s=1-t;
   return [
     s*s*s*a[0]+3*s*s*t*c[0]+3*s*t*t*d[0]+t*t*t*b[0],
     s*s*s*a[1]+3*s*s*t*c[1]+3*s*t*t*d[1]+t*t*t*b[1]
   ];
 };
}

function twinkle(ctx,x,y,r,alpha){
 ctx.fillStyle='rgba(213,225,249,'+alpha+')';
 ctx.beginPath();ctx.arc(x,y,r*.53,0,tau);ctx.fill();
 ctx.beginPath();ctx.moveTo(x-r*2.1,y);ctx.quadraticCurveTo(x,y-.19*r,x,y-r*2.8);
 ctx.quadraticCurveTo(x+.16*r,y,x+r*2.1,y);ctx.quadraticCurveTo(x,y+.14*r,x,y+r*2.8);
 ctx.quadraticCurveTo(x-.14*r,y,x-r*2.1,y);ctx.fill();
}

export function createRouteChart(dialog,stages,asset,travel){
 const field=dialog.querySelector('#chart-field'),canvas=dialog.querySelector('canvas'),ctx=canvas.getContext('2d');
 const close=dialog.querySelector('#close-chart'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const stops=stages.map((s,i)=>{
   const b=document.createElement('button');b.type='button';b.className='chart-stop';b.setAttribute('aria-label','前往'+s.title+'，'+s.period);
   const img=new Image();img.src=asset('space-island-'+i);img.alt='';img.decoding='async';img.draggable=false;
   const date=document.createElement('span');date.textContent=s.period;
   const name=document.createElement('b');name.textContent=s.title;b.append(img,date,name);field.append(b);
   b.onclick=()=>{dialog.close();travel(i);};return b;
 });
 let active=0,frame=0,lastDraw=-Infinity,lastLayout='';
 const fract=n=>n-Math.floor(n),noise=n=>fract(Math.sin(n*127.1+311.7)*43758.5453);
 const stars=Array.from({length:105},(_,i)=>[noise(i*3),noise(i*3+1),noise(i*3+2)]);
 function background(w,h,seconds){
   for(const [u,v,q] of stars){
     const x=u*w,y=v*h,alpha=(.12+.50*q)*(.88+.12*Math.sin(seconds*.36+u*21));
     if(q>.954){twinkle(ctx,x,y,1.02+q*.33,alpha);continue;}
     ctx.fillStyle=(q>.68?'rgba(245,216,181,':'rgba(180,194,225,')+alpha+')';
     ctx.beginPath();ctx.arc(x,y,q*.63+.34,0,tau);ctx.fill();
   }
 }
 function course(a,b,index,portrait,seconds){
   const sample=curve(a,b,portrait),ps=Array.from({length:39},(_,i)=>sample(i/38));
   const g=ctx.createLinearGradient(...a,...b);
   g.addColorStop(0,'#aca4af00');g.addColorStop(.17,'#a9a0bc68');g.addColorStop(.52,'#cbb99bb3');g.addColorStop(.81,'#c5bfa574');g.addColorStop(1,'#cba67d00');
   const flank=[[],[]];
   ps.forEach(([x,y],j)=>{
     const next=ps[Math.min(38,j+1)],last=ps[Math.max(0,j-1)],dx=next[0]-last[0],dy=next[1]-last[1];
     const norm=Math.hypot(dx,dy)||1,half=.10+1.04*Math.sin(j*Math.PI/38)**1.7;
     for(let i=0;i<2;i++){const side=i?1:-1;flank[i].push([x-side*dy/norm*half,y+side*dx/norm*half]);}
   });
   ctx.beginPath();const edges=[...flank[0],...flank[1].reverse()];edges.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
   ctx.fillStyle=g;ctx.shadowColor='#c8b0b77d';ctx.shadowBlur=5;ctx.fill();ctx.shadowBlur=0;
   // A short luminous wake has a tapered tail and a pinpoint at its head.
   const t=reduce.matches?.45:fract(seconds*.069+index*.307+.26);
   for(let j=0;j<14;j++){
     const age=(13-j)/14,u=t-age*.105;if(u<.07||u>.93)continue;
     const [x,y]=sample(u);ctx.fillStyle='rgba(255,227,184,'+(.026+(1-age)*.42)+')';
     ctx.beginPath();ctx.arc(x,y,.38+(1-age)*.74,0,tau);ctx.fill();
   }
   if(t>.13&&t<.87){const [x,y]=sample(t);twinkle(ctx,x,y,1.45,.92);}
 }
 function draw(now){
   if(!dialog.open)return;
   if(!reduce.matches)frame=requestAnimationFrame(draw);
   if(now-lastDraw<65)return;lastDraw=now;
   const w=field.clientWidth,h=field.clientHeight;if(!w||!h)return;
   const portrait=w<h*1.04,layout=portrait?narrow:wide,layoutName=portrait?'portrait':'wide';
   if(layoutName!==lastLayout){
     lastLayout=layoutName;field.dataset.layout=layoutName;
     stops.forEach((b,i)=>{b.style.left=layout[i][0]*100+'%';b.style.top=layout[i][1]*100+'%';});
   }
   if(!ctx)return;
   const dpr=Math.min(globalThis.devicePixelRatio||1,2),pw=Math.round(w*dpr),ph=Math.round(h*dpr);
   if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const seconds=reduce.matches?0:now*.001; background(w,h,seconds);
   const pts=layout.map(([x,y])=>[x*w,y*h]);
   for(let i=0;i<pts.length-1;i++)course(pts[i],pts[i+1],i,portrait,seconds);
   const [x,y]=pts[active],radius=Math.min(portrait?w*.131:w*.074,h*.175);
   ctx.strokeStyle='#eed8aa65';ctx.lineWidth=.9;
   ctx.beginPath();ctx.ellipse(x,y+radius*.37,radius,radius*.23,0,.16,2.51);ctx.stroke();
   ctx.beginPath();ctx.ellipse(x,y+radius*.37,radius,radius*.23,0,3.20,5.93);ctx.stroke();
 }
 function repaint(){
   if(!dialog.open)return;cancelAnimationFrame(frame);lastDraw=-Infinity;draw(performance.now());
 }
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(repaint).observe(field);
 reduce.addEventListener?.('change',repaint);
 close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>cancelAnimationFrame(frame));
 return {open(i){
   active=i;stops.forEach((b,n)=>{b.toggleAttribute('data-current',i===n);if(i===n)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');});
   if(!dialog.open)dialog.showModal();close.focus({preventScroll:true});repaint();
 }};
}
