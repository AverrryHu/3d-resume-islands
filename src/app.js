import {createGallery} from './studio-gallery.js';
import {studioIds,works,channels} from './studio-catalog.js';
import {asset,stages} from './stories.js';
import {createRouteChart} from './route-chart.js';
import {createMapStill} from './space-still.js';

const $=id=>document.getElementById(id);
const site=$('atlas'),view=$('viewport'),note=$('note'),tip=$('tip'),sheet=$('sheet');
const buttons=[...document.querySelectorAll('[data-stop]')];
const letters=['Hong Kong','Internet City','Shanghai','Creator Studio'];
const color=['#ffbb9b','#9bdde4','#a5d5fd','#ffd59f'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t);
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer: coarse)');
function linkedStage(){const hash=location.hash.slice(1);return hash==='alibaba'?1:Math.max(0,stages.findIndex(s=>s.id===hash))}
let progress=linkedStage(),stage=progress,selection=null,flight=null,touring=false,tourDue=0;
let yaw=0,pitch=0,zoom=1,goalYaw=0,goalPitch=0,goalZoom=1,world=null,worldState='new',marks=[];
let overview=0,goalOverview=overview,lastHint='';
let filmStep=0;
let lastMapDraw=-Infinity,lastFrame=0,clock=0,tipId='',drag=null,wheelSum=0,wheelTime=0,wheelLock=0;
let focusEntries=[],focusStage=-1,lastPointPos='',lastKeyboard=null;
const pressed=new Set(),seen=new Set();
try{const saved=JSON.parse(localStorage.getItem('avery-classic-exhibits-v1')||'[]');if(Array.isArray(saved))for(const id of saved)seen.add(id)}catch{}
site.style.setProperty('--spaceplate','url("'+asset('deep-space')+'")');
const gallery=createGallery(recordDiscovery);
function recordDiscovery(id){
 if(seen.has(id))return;
 seen.add(id);try{localStorage.setItem('avery-classic-exhibits-v1',JSON.stringify([...seen]))}catch{}
 updateCount();
}
const still=createMapStill($('mapStill'));
const currentMap=()=>world||still;
const objects=()=>stages[stage].objects;
function notePoint(id){return marks.find(m=>m.id===id)}
function updateCount(){const list=objects();$('count').textContent='已探索 '+list.filter(o=>seen.has(o.id)).length+' / '+list.length}
function writeHash(n){try{history.replaceState(null,'','#'+stages[n].id)}catch{}}
function setChapter(n){
 stage=n;const data=stages[n];$('period').textContent=data.period;$('place').textContent=data.place;$('chapter-title').textContent=data.title;$('display-title').textContent=letters[n];
 site.style.setProperty('--peach',color[n]);buttons.forEach((b,i)=>i===n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));updateCount();
 if(focusStage===stage)return;focusStage=stage;
 $('studio-cue').hidden=stage!==3;
 if(stage===3)$('studio-cue').textContent='点银幕看 '+works.length+' 个项目 · 点左侧监视器找我';
 $('focus-objects').replaceChildren();focusEntries=objects().map(o=>{const b=document.createElement('button');b.className='focus-object';b.textContent=o.name;b.setAttribute('aria-label','探索'+o.name);b.onclick=()=>{lastKeyboard=b;select(o.id)};$('focus-objects').append(b);return {o,b}});
 updateHint();
}
function updateHint(){
 const hint=flight?'穿越时间流 · '+stages[flight.to].title:(coarse.matches?'拖动环看 · 轻触岛上物件':'拖动环看 · 点物件探索 · 滚轮换岛');
 if(lastHint!==hint){$('hint').textContent=hint;lastHint=hint}
}
function approachIsland(){
 goalOverview=0;updateHint();
}
function resetOverview(){
 if(flight)return;
 closeNote();showTour(false);goalYaw=goalPitch=0;goalZoom=1;goalOverview=0;updateHint();
}
function showTour(on){touring=on;$('tour').setAttribute('aria-pressed',String(on));$('tour').querySelector('span').textContent=on?'暂停':'漫游'}
function closeNote(restore=false){
 const old=selection;selection=null;note.hidden=true;$('anchor-dot').hidden=$('leader').hidden=true;
 if(old)document.body.classList.remove('has-note')
 if(restore&&lastKeyboard?.isConnected)lastKeyboard.focus({preventScroll:true});lastPointPos='';
}
function select(id){
 if(flight||gallery.open||(sheet.open||$('chart').open))return;
 const o=objects().find(item=>item.id===id);if(!o)return;
 approachIsland();showTour(false);hideTip();const repeat=selection?.id===id?(selection.repeat||0)+1:0;
 if(stage===3&&studioIds.has(id)){
  closeNote();pressed.clear();currentMap().walkToObject(id);
  gallery.show(id,notePoint(id),lastKeyboard);return;
 }
 let response=o.fxLabels?.[repeat%o.fxLabels.length]||o.fxLabel;
 let memoryReel=false;
 if(stage===3){
   if(id==='slate'){filmStep=1;response='第一镜打板了。点摄影机，拍下这一镜。'}
   if(id==='camera'&&filmStep>=1){filmStep=2;response='已收镜。点右侧放映机，上银幕看成片。'}
   if(id==='projector'){
     memoryReel=filmStep===2;
     response=memoryReel?'正在放映《来时的路》 · 三站回忆':'放映机已启动。点场记板，可以拍自己的回忆短片。';
   }
 }
 selection={id,active:true,repeat,memoryReel};currentMap().walkToObject(id);
 recordDiscovery(id);$('category').textContent=o.category;$('object-title').textContent=o.name;$('copy').textContent=o.copy;$('fx-label').textContent=response;
 document.body.classList.add('has-note');note.hidden=false;lastPointPos='';const pt=notePoint(id);if(pt)placeNote(pt);if(lastKeyboard)$('close-note').focus({preventScroll:true});
}
function placeNote(point){
 const w=innerWidth,h=innerHeight,ax=clamp(point.x,7,w-7),ay=clamp(point.y,8,h-8);
 const nw=note.offsetWidth||270,nh=note.offsetHeight||143,pad=12,header=h<500?45:61,footer=h<500?45:72;
 const posKey=[Math.round(ax),Math.round(ay),w,h,nw,nh].join(',');if(lastPointPos===posKey)return;lastPointPos=posKey;
 const roomRight=w-ax,side=roomRight>nw+36||(roomRight>ax),offset=w<650?15:29;
 let nx=clamp(side?ax+offset:ax-nw-offset,pad,Math.max(pad,w-nw-pad));
 let ny=clamp(ay-nh*.58,header,Math.max(header,h-nh-footer));
 if(ax>nx-9&&ax<nx+nw+9&&ay>ny-8&&ay<ny+nh+8)ny=clamp(ay>h/2?ay-nh-22:ay+22,header,Math.max(header,h-nh-footer));
 if(stage===1&&['bytedance','kuaishou','alibaba'].includes(selection?.id)){
    // The label tracks the fighter, but the panel stays off the stage.
    if(w<1010||w/h<1.27){
      nx=clamp(w*.50-nw/2,pad,w-nw-pad);ny=clamp(h*.137,header,h*.43-nh-12);
      ny=Math.max(header,ny);
    }else{nx=clamp(w*.044,pad,w-nw-pad);ny=clamp(h*.168,header,h-nh-footer)}
 }
 note.style.left=nx+'px';note.style.top=ny+'px';
 const bx=clamp(ax,nx,nx+nw),by=clamp(ay,ny+5,ny+nh-5),dx=bx-ax,dy=by-ay;
 const lead=$('leader'),dot=$('anchor-dot');lead.hidden=dot.hidden=false;
 dot.style.left=lead.style.left=ax+'px';dot.style.top=lead.style.top=ay+'px';lead.style.width=Math.hypot(dx,dy)+'px';lead.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
}
function hideTip(){tip.hidden=true;tipId='';view.style.cursor=drag?'grabbing':''}
const fighters=new Set(['bytedance','kuaishou','alibaba']);
function objectAt(x,y){
 if(flight||gallery.open||sheet.open||$('chart').open)return null;
 const precise=currentMap().pick(x,y,stage);
 if(precise)return precise;
 if(stage===3){
   // A finger may land on the bezel between tubes. Pick the closest visible channel.
   let best=null,radius=coarse.matches?14:7;
   for(const m of marks){
     if(!channels.some(c=>c.id===m.id))continue;
     const d=Math.hypot(m.x-x,m.y-y);
     if(d<radius){best=m.id;radius=d}
   }
   return best;
 }
 if(stage!==1)return null;
 // Permit hits inside the negative space of a logo and near fast-moving gloves.
 let distance=Math.max(14,Math.min(46,(innerWidth<=740&&innerHeight>innerWidth?innerWidth/22.6:Math.min(innerWidth/30.85,innerHeight/20.9))*1.28*zoom)),id=null;
 for(const p of marks){
   if(!fighters.has(p.id))continue;
   const gap=Math.hypot(x-p.x,(y-p.y)*.94);
   if(gap<distance){distance=gap;id=p.id}
 }
 return id;
}
let lastHover=0;
function hover(x,y){
 const now=performance.now();if(now-lastHover<48)return;lastHover=now;
 const id=objectAt(x,y),obj=id&&objects().find(o=>o.id===id);
 let label=obj&&selection?.id!==id?obj.name:'';
 if(!label&&!flight&&overview>.45){
   const island=currentMap().pickIsland?.(x,y);
   if(island!=null)label=island===stage?'进入'+stages[island].title:'飞往'+stages[island].title;
 }
 if(!label){hideTip();return}
 if(tipId!==label){tip.textContent=label;tipId=label}tip.hidden=false;
 tip.style.left=clamp(x+12,8,innerWidth-(tip.offsetWidth||66)-8)+'px';
 tip.style.top=clamp(y+15,42,innerHeight-50)+'px';view.style.cursor='pointer';
}
function ensureWorld(){
 if(worldState!=='new')return;worldState='loading';
 const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 import('./world.js').then(async({createWorld})=>{
  // Present the complete lightweight constellation while the detailed meshes
  // are built in separate animation frames on lower-powered GPUs.
  await nextFrame();await nextFrame();
  const next=createWorld($('mapWorld')),entry=stage;
  next.prime(entry);await nextFrame();
  while(flight||drag)await nextFrame();
  const first=next.render(progress,yaw,pitch,zoom,clock,selection,flight,overview);
  world=next;marks=first||[];worldState='ready';if(selection)world.walkToObject(selection.id);
  next.renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();next.renderer.domElement.remove();world=null;worldState='failed';syncLayers();setChapter(stage)},{once:true});
  lastMapDraw=-Infinity;syncLayers();
  const warm=()=>{if(world!==next)return;if(!flight&&!drag&&next.preload()===false)return;setTimeout(warm,210)};setTimeout(warm,210);
 }).catch(error=>{console.warn('3D unavailable',error);worldState='failed';syncLayers();setChapter(stage)});
}
function syncLayers(){
 $('mapWorld').style.visibility=world?'visible':'hidden';$('mapStill').style.visibility=world?'hidden':'visible';
}
function go(n,byTour=false){
 if(gallery.open)gallery.close();
 n=clamp(n,0,3);if(!byTour)showTour(false);if(sheet.open)sheet.close();if($('chart').open)$('chart').close();closeNote();hideTip();pressed.clear();
 if(Math.abs(n-progress)<.0001){if(flight)currentMap().settle();progress=n;flight=null;approachIsland();writeHash(n);return}
 const from=progress,trip=currentMap().journey(from,n);
 flight={from,to:n,trip,overviewFrom:overview,start:performance.now(),duration:reduced.matches?0:(trip?.duration??Math.max(1300,Math.abs(n-from)*3680))};writeHash(n);goalOverview=0;updateHint();lastKeyboard=null;goalYaw=0;goalPitch=0;goalZoom=1;ensureWorld();
}
function onWheel(e){
 if(gallery.open||(sheet.open||$('chart').open)||note.contains(e.target))return;e.preventDefault();
 if(e.ctrlKey){goalZoom=clamp(goalZoom*Math.exp(-e.deltaY*.01),.72,1.8);return}
 const now=performance.now(),raw=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
 if(now-wheelTime>180||Math.sign(raw)!==Math.sign(wheelSum))wheelSum=0;wheelTime=now;
 if(now<wheelLock||flight)return;wheelSum+=raw*(e.deltaMode===1?14:e.deltaMode===2?innerHeight:1);
 if(Math.abs(wheelSum)>=48){const next=clamp(stage+Math.sign(wheelSum),0,3);wheelSum=0;if(next!==stage){go(next);wheelLock=now+740}}
}
function routeTap(x,y,touch=false,pressedId=null){
 if(flight)return;
 let id=pressedId||objectAt(x,y);
 if(!id&&touch)for(const r of [5,9]){
  for(let n=0;n<8&&!id;n++){const angle=n*Math.PI/4;id=objectAt(x+r*Math.cos(angle),y+r*Math.sin(angle))}
  if(id)break;
 }
 if(id){select(id);return}
 const map=currentMap(),island=map.pickIsland?.(x,y);
 if(island!=null&&island!==stage){go(island);return}
 if(island===stage&&overview>.35){approachIsland();closeNote();showTour(false);return}
 closeNote();showTour(false);map.walkGround(x,y);
}
view.addEventListener('pointerdown',e=>{
 if(e.button!==0||(sheet.open||$('chart').open))return;lastKeyboard=null;hideTip();drag={pressedId:objectAt(e.clientX,e.clientY),id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false};
 view.setPointerCapture?.(e.pointerId);view.style.cursor='grabbing';
});
view.addEventListener('pointermove',e=>{
 if(!drag){if(e.pointerType!=='touch')hover(e.clientX,e.clientY);return}
 if(e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6)drag.moved=true;
 if(drag.moved&&!flight){goalYaw-=dx*.006;goalPitch=clamp(goalPitch+dy*.003,-.27,.6)}
 drag.x=e.clientX;drag.y=e.clientY;
});
view.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;const was=drag;drag=null;view.style.cursor='';if(!was.moved)routeTap(e.clientX,e.clientY,e.pointerType==='touch',was.pressedId);
});
view.addEventListener('click',e=>{if(e.detail===0&&e.clientX+e.clientY>0)routeTap(e.clientX,e.clientY)});
function endDrag(){drag=null;view.style.cursor=''}view.addEventListener('pointercancel',endDrag);view.addEventListener('lostpointercapture',endDrag);view.addEventListener('pointerleave',()=>{if(!drag)hideTip()});
window.addEventListener('wheel',onWheel,{passive:false});
window.addEventListener('hashchange',()=>go(linkedStage()));
window.addEventListener('keydown',e=>{
 if(gallery.open||(sheet.open||$('chart').open)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(k==='escape'){closeNote(true);hideTip();return}if(['w','a','s','d'].includes(k)){e.preventDefault();pressed.add(k);if(!e.repeat){approachIsland();closeNote();showTour(false)}return}
 const n=flight?.to??stage;const dest={arrowleft:n-1,pageup:n-1,arrowright:n+1,pagedown:n+1,home:0,end:3};
 if(k in dest){e.preventDefault();go(dest[k]);return}if(['-','=','+'].includes(k)){e.preventDefault();goalZoom=clamp(goalZoom*(k==='-'?.85:1.15),.72,1.8)}
});
window.addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{pressed.clear();endDrag()});
$('close-note').onclick=()=>closeNote(true);
$('zoom-in').onclick=()=>{goalZoom=clamp(goalZoom*1.16,.72,1.8)};$('zoom-out').onclick=()=>{goalZoom=clamp(goalZoom/1.16,.72,1.8)};$('home-view').onclick=resetOverview;
$('tour').onclick=()=>{if(touring){showTour(false);return}closeNote();showTour(true);if(stage===3){go(0,true)}tourDue=performance.now()+3200};
buttons.forEach((b,i)=>b.onclick=()=>go(i));document.querySelector('.brand').onclick=e=>{e.preventDefault();go(0)};
$('entries').innerHTML=stages.map((s,i)=>'<li><button data-visit="'+i+'"><i>0'+(i+1)+'</i><span><b>'+s.title+' · '+s.period+'</b><small>'+s.intro+'</small></span></button></li>').join('');
$('summary').onclick=()=>{pressed.clear();showTour(false);hideTip();sheet.showModal();$('close-sheet').focus({preventScroll:true})};$('close-sheet').onclick=()=>sheet.close();
sheet.addEventListener('click',e=>{const b=e.target.closest('[data-visit]');if(b){go(Number(b.dataset.visit));return}if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
function focusLabels(){
 for(const {o,b}of focusEntries){const pt=notePoint(o.id),inside=pt&&pt.x>8&&pt.x<innerWidth-8&&pt.y>43&&pt.y<innerHeight-35&&!flight;
  // Keep physical objects accessible during keyboard navigation.
  b.tabIndex=flight?-1:0;b.style.left=(inside?pt.x:innerWidth/2)+'px';b.style.top=(inside?pt.y:innerHeight*.53)+'px';}
}
function frame(now){
 requestAnimationFrame(frame);if(document.hidden){lastFrame=0;return}const dt=Math.min(.065,Math.max(.0001,(now-(lastFrame||now))/1000));lastFrame=now;if(gallery.open||sheet.open||$('chart').open)return;clock+=dt;
 if(flight){const t=flight.duration?clamp((now-flight.start)/flight.duration,0,1):1;const ramp=.09;const phase=t<ramp?t*t/(2*ramp):t>1-ramp?1-ramp-(1-t)*(1-t)/(2*ramp):t-ramp/2;
  progress=flight.trip?flight.trip.sample(t):flight.from+(flight.to-flight.from)*phase/(1-ramp);
  if(t===1){progress=flight.to;currentMap().settle();flight=null;if(touring)tourDue=now+3200}}
 if(touring&&!flight&&now>=tourDue){if(stage>=3)showTour(false);else go(stage+1,true)}
 const nearest=Math.round(progress);if(stage!==nearest)setChapter(nearest);
 if(flight){
   const travelled=Math.abs(progress-flight.from);
   overview=flight.overviewFrom*(1-ease(clamp(travelled/.40,0,1)));
 }else{
   overview+=(goalOverview-overview)*(reduced.matches?1:1-Math.exp(-dt*4.4));
   if(Math.abs(overview-goalOverview)<.001)overview=goalOverview;
 }
 updateHint();
 const smooth=reduced.matches?1:1-Math.exp(-dt*10);yaw+=(goalYaw-yaw)*smooth;pitch+=(goalPitch-pitch)*smooth;zoom+=(goalZoom-zoom)*smooth;
 const dx=Number(pressed.has('d'))-Number(pressed.has('a')),dz=Number(pressed.has('s'))-Number(pressed.has('w'));
 if(!flight&&(dx||dz)){currentMap().moveActor(dx,dz,dt)}
 if(now-lastMapDraw>=(flight?12:30)||!marks.length){
   lastMapDraw=now;
   try{marks=currentMap().render(progress,yaw,pitch,zoom,clock,selection,flight,overview)||[]}
   catch(error){if(!world)throw error;world.renderer.domElement.remove();world=null;worldState='failed';syncLayers();marks=still.render(progress,yaw,pitch,zoom,clock,selection,flight,overview)}
 }
 if(selection){const pt=notePoint(selection.id);if(pt)placeNote(pt)}
 focusLabels();
}
const chart=createRouteChart($('chart'),stages,asset,n=>go(n));
$('open-chart').onclick=()=>{showTour(false);hideTip();chart.open(stage)};
syncLayers();setChapter(stage);requestAnimationFrame(frame);ensureWorld();
