import {author,channels,works,github,pad,screenKey} from './studio-catalog.js';
import {drawChannel,poster} from './studio-art.js';

const glyphs={
  launch:'<rect x="8" y="3.5" width="13" height="12" rx="1.8"/><path d="M8 8h13M5 9H3v11h13v-2"/>',
  prev:'<path d="m14 5-7 7 7 7"/>',
  next:'<path d="m9 5 7 7-7 7"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>',
  git:'<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M6 8v8m12-8c0 8-12 1-12 8"/>'
};
const svg=k=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[k]+'</svg>';
function link(href,words,primary=false,icon='launch'){
 const a=document.createElement('a');a.target='_blank';a.rel='noopener noreferrer';a.href=href;
 a.className='studio-link'+(primary?' leading-link':'');
 a.innerHTML=icon==='git'?svg('git')+'<span></span>':'<span></span>'+svg('launch');a.querySelector('span').textContent=words;return a;
}
const bullet=(el,yes)=>el.setAttribute('aria-pressed',String(yes));

export function createGallery(markRead){
 const d=document.createElement('dialog');
 d.id='studio-viewer';d.setAttribute('aria-label','Avery 的作品和社交平台');
 d.innerHTML=`
  <div class="studio-shell">
   <div class="studio-bar">
    <div class="studio-byline" aria-hidden="true"><i></i>AVERY<span>STUDIO</span></div>
    <div class="studio-modes" role="group" aria-label="片场内容">
      <button id="works-mode">作品放映厅<small>${pad(works.length)}</small></button>
      <button id="channels-mode">社媒矩阵<small>${pad(channels.length)}</small></button>
    </div>
    <button class="round-key" id="studio-exit" aria-label="回到片场">${svg('close')}</button>
   </div>
   <section id="project-room" aria-label="独立开发作品">
    <div class="work-split">
     <div id="feature-art" aria-hidden="true"></div>
     <div class="work-info">
      <div class="work-index">
       <span id="work-number"></span><i></i><span id="work-category"></span>
       <div class="stepper"><button class="round-key" data-dir="-1" aria-label="上一个作品">${svg('prev')}</button><button class="round-key" data-dir="1" aria-label="下一个作品">${svg('next')}</button></div>
      </div>
      <div class="work-copy" aria-live="polite" aria-atomic="true">
       <h2 id="work-title"></h2>
       <p id="work-body"></p>
       <div id="work-tags"></div>
      </div>
      <div id="work-links"></div>
     </div>
    </div>
    <div class="strip-rail"><div id="work-strip" role="group" aria-label="全部作品"></div></div>
   </section>
   <section id="channel-room" aria-label="四个社交平台" hidden>
    <div class="signal-title"><div><p>全网同名</p><h2>${author}</h2></div><div class="signal-id"><i></i> ON AIR</div></div>
    <div id="channel-grid" role="group" aria-label="选择频道"></div>
    <div class="network-now" aria-live="polite"><div class="network-details"><b id="network-name"></b><span id="network-help"></span></div>
     <div id="network-actions"><button id="copy-channel" class="studio-link">${svg('copy')}<span>复制账号名</span></button></div>
    </div>
    <label id="select-account" hidden>长按或选中复制<input readonly value="${author}"></label>
   </section>
  </div>`;
 document.body.append(d);
 const $=sel=>d.querySelector(sel),art=$('#feature-art'),strip=$('#work-strip');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let mode='works',position=0,station=0,returnTarget=null,down=null,lastCopy=0;
 const cuts=works.map((p,i)=>{
  const b=document.createElement('button');b.type='button';b.className='film-cut';b.title=p.name;b.setAttribute('aria-label','查看作品 '+p.name);
  b.innerHTML='<span class="cut-img"><canvas width="264" height="190" aria-hidden="true"></canvas><i>'+pad(i+1)+'</i></span><b></b>';
  b.querySelector('b').textContent=p.short;
  b.addEventListener('click',()=>showProject(i));strip.append(b);return b;
 });
 const networks=channels.map((ch,i)=>{
  const b=document.createElement('button');b.type='button';b.className='network-selector';b.style.setProperty('--channel',ch.light);b.setAttribute('aria-label','选择'+ch.name);
  b.innerHTML='<div class="tube"><canvas width="360" height="272" aria-hidden="true"></canvas></div><span><i></i><b>'+ch.name+'</b><small>CH '+pad(i+1)+'</small></span>';
  drawChannel(b.querySelector('canvas'),i);
  b.addEventListener('click',()=>showNetwork(i));$('#channel-grid').append(b);return b;
 });
 function showMode(what){
  mode=what;const work=mode==='works';d.dataset.mode=what;
  bullet($('#works-mode'),work);bullet($('#channels-mode'),!work);
  $('#channel-room').hidden=work;$('#project-room').hidden=!work;
 }
 function previewThumb(i){
  const c=cuts[i].querySelector('canvas');if(c.dataset.ready)return;
  c.getContext('2d').drawImage(poster(i),0,0,c.width,c.height);c.dataset.ready='1';
 }
 let painting=false;
 function fillStrip(){
  if(painting)return;painting=true;
  const next=()=>{
   const n=cuts.findIndex(b=>!b.querySelector('canvas').dataset.ready);
   if(n<0||!d.open||mode!=='works'){painting=false;return}
   previewThumb(n);requestAnimationFrame(next);
  };requestAnimationFrame(next);
 }
 function reveal(i,instant){
  const focus=cuts[i],left=focus.offsetLeft-(strip.clientWidth-focus.clientWidth)/2;
  const end=strip.scrollWidth-strip.clientWidth;
  strip.scrollTo({left:Math.max(0,Math.min(end,left)),behavior:instant||reduced.matches?'instant':'smooth'});
 }
 function showProject(n,instant=false){
  showMode('works');position=(n+works.length)%works.length;
  const item=works[position];d.style.setProperty('--signal',item.color);
  art.replaceChildren(poster(position));previewThumb(position);
  if(!reduced.matches&&!instant&&art.animate)art.animate([{opacity:.62,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:225,easing:'ease-out'});
  $('#work-number').textContent=pad(position+1)+' / '+pad(works.length);
  $('#work-category').textContent=item.category;
  $('#work-title').textContent=item.name;$('#work-body').textContent=item.text;
  $('#work-tags').textContent=item.labels.join('   ·   ');
  const links=$('#work-links');links.replaceChildren();
  if(item.url)links.append(link(item.url,item.cta,true));
  if(item.repo)links.append(link(github+'/'+item.repo,item.url?'GitHub':'查看 GitHub 项目',!item.url,'git'));
  cuts.forEach((b,i)=>bullet(b,i===position));
  markRead(screenKey);
  requestAnimationFrame(()=>{reveal(position,instant);fillStrip()});
 }
 function showNetwork(n){
  showMode('channels');station=(n+channels.length)%channels.length;const ch=channels[station];
  d.style.setProperty('--signal',ch.light);networks.forEach((b,i)=>bullet(b,i===station));
  $('#network-name').textContent=ch.name;
  $('#network-help').textContent=ch.guide;
  const actions=$('#network-actions'),copy=$('#copy-channel');
  clearTimeout(lastCopy);$('#select-account').hidden=true;copy.querySelector('span').textContent='复制账号名';
  copy.classList.toggle('leading-link',!ch.url);
  actions.replaceChildren(copy);if(ch.url)actions.prepend(link(ch.url,ch.action,true));
  markRead(ch.id);
 }
 $('#copy-channel').onclick=async()=>{
  const caption=$('#copy-channel span');let done=false;
  try{await navigator.clipboard.writeText(author);done=true}catch{}
  if(!done){
   const label=$('#select-account'),input=label.querySelector('input');label.hidden=false;input.focus();input.select();
   try{done=document.execCommand('copy')}catch{}
   if(done){label.hidden=true;$('#copy-channel').focus()}
  }
  if(done){caption.textContent='已复制账号名';clearTimeout(lastCopy);lastCopy=setTimeout(()=>caption.textContent='复制账号名',2100)}
 };
 $('#works-mode').onclick=()=>showProject(position,true);
 $('#channels-mode').onclick=()=>showNetwork(station);
 $('#studio-exit').onclick=()=>d.close();
 d.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>showProject(position+Number(b.dataset.dir)));
 d.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const n=mode==='works'?position:station,count=mode==='works'?works.length:channels.length;
  const index={ArrowLeft:n-1,ArrowRight:n+1,Home:0,End:count-1}[e.key];
  if(index==null)return;
  e.preventDefault();e.stopPropagation();
  if(mode==='works'){showProject(index);if(e.target.closest('.film-cut'))cuts[position].focus({preventScroll:true})}
  else {showNetwork(index);networks[station].focus({preventScroll:true})}
 });
 art.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];art.setPointerCapture?.(e.pointerId)});
 art.addEventListener('pointercancel',()=>down=null);
 art.addEventListener('pointerup',e=>{if(!down)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)*1.35)showProject(position-Math.sign(dx))});
 d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
 });
 d.addEventListener('close',()=>{clearTimeout(lastCopy);down=null;if(returnTarget?.isConnected)returnTarget.focus({preventScroll:true});returnTarget=null;});
 return {get open(){return d.open},close:()=>{if(d.open)d.close()},show(id,origin,target){
   returnTarget=target||null;
   d.style.setProperty('--pin-x',((origin?.x??innerWidth*.5)/innerWidth*100)+'%');
   d.style.setProperty('--pin-y',((origin?.y??innerHeight*.5)/innerHeight*100)+'%');
   if(id===screenKey)showProject(position,true);else showNetwork(channels.findIndex(c=>c.id===id));
   if(!d.open)d.showModal();d.scrollTop=0;$('#studio-exit').focus({preventScroll:true});
 }};
}
