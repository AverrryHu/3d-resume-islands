import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {stages,starPositions} from '../src/stories.js';
import {walks,walkingSurface} from '../src/walkways.js';
import {spaceProjections} from '../src/space-projections.js';
import {works,channels,studioIds,github} from '../src/studio-catalog.js';
import {departurePoints,planJourney} from '../src/trip.js';
import {sampleFlight} from '../src/flight.js';
import {Vector3} from '../src/three.module.min.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const load=f=>readFileSync(resolve(root,f),'utf8');
const html=load('dist/index.html');
const filled=s=>typeof s==='string'&&s.trim().length>0;
const sorted=items=>[...items].sort();
const publicLink=s=>assert.ok(['https:','http:'].includes(new URL(s).protocol),'Only use web URLs for work and social links');
const unique=(items,label)=>assert.equal(new Set(items).size,items.length,label+' must be unique');

assert.equal(stages.length,4,'Changing the chapter count also requires changes to the routes, camera, navigation and checks.');
assert.equal(walks.length,stages.length);
assert.equal(starPositions.length,stages.length);
assert.equal(spaceProjections.length,stages.length);
unique(stages.map(s=>s.id),'Chapter IDs');
const used=new Set();
for(const [i,s] of stages.entries()){
  assert.ok([s.id,s.title,s.intro,s.place,s.period].every(filled),'Missing chapter text in '+s.id);
  assert.ok(html.includes('data-stop="'+i+'"'),'Missing navigation stop '+i);
  const walk=walks[i],surface=walkingSurface(walk);
  const ids=s.objects.map(o=>o.id);
  assert.deepEqual(sorted(ids),sorted(Object.keys(walk.visits)),s.id+' story and walking IDs differ');
  assert.deepEqual(sorted(ids),sorted(spaceProjections[i].objects.map(o=>o.id)),s.id+' story and fallback IDs differ');
  unique(spaceProjections[i].objects.map(o=>o.index),s.id+' mask IDs');
  for (const [a,b,r] of walk.links) {
    assert.ok(walk.points[a]&&walk.points[b]&&a!==b&&r>0,s.id+' has a broken path');
  }
  for(const o of s.objects){
    assert.ok(!used.has(o.id)&&[o.name,o.id].every(filled),'Missing or repeated exhibit '+o.id);
    used.add(o.id);
    assert.ok(o.p?.length===3&&o.p.every(Number.isFinite),'Bad anchor '+o.id);
    if(!studioIds.has(o.id)) assert.ok(filled(o.copy)&&(filled(o.fxLabel)||o.fxLabels?.length),'Missing story or feedback '+o.id);
    const start=surface.nodes[surface.spawn],target=surface.nodes[surface.visits[o.id]];
    assert.ok(start&&target&&surface.route(start,target).length>0,'Unreachable exhibit '+o.id);
    const m=spaceProjections[i].objects.find(p=>p.id===o.id);
    assert.ok(m.index>0&&m.u>=0&&m.u<=1&&m.v>=0&&m.v<=1,'Check fallback pick point '+o.id);
  }
  console.log(s.title+' · '+ids.length+' 个物件 · 步行路线和轻量版索引一致');
}

const pads=departurePoints(walks).map((p,i)=>p.add(new Vector3(...starPositions[i])));
for(let i=0;i<pads.length-1;i++){
  const a=pads[i],b=pads[i+1];
  assert.ok(sampleFlight(a,b,0).equals(a)&&sampleFlight(a,b,1).equals(b),'Broken flight endpoint '+i);
  for(let n=0;n<=100;n++)assert.ok(sampleFlight(a,b,n/100).toArray().every(Number.isFinite),'Invalid flight position');
}
for (let i=0;i<stages.length;i++)for(let j=0;j<stages.length;j++)if(i!==j){
  const trip=planJourney(i,j,()=>2);
  assert.ok(trip.duration>0&&trip.sample(0)===i&&trip.sample(1)===j);
  for(let n=0;n<50;n++) assert.ok((trip.sample((n+1)/50)-trip.sample(n/50))*(j-i)>=-1e-7,'Non-monotonic flight');
}
unique(works.map(w=>w.key),'Poster keys');
unique(channels.map(c=>c.id),'Channel IDs');
for(const w of works){
  assert.ok([w.key,w.name,w.text,w.short].every(filled),'Incomplete project');
  if(w.url)publicLink(w.url);
  if(w.repo)publicLink(github+'/'+w.repo);
}
for(const c of channels)if(c.url)publicLink(c.url);
assert.ok(html.includes('globalThis.ATLAS_FILES=')&&html.includes('three.js authors'));
assert.ok(!/<(?:link|script|img)\b[^>]*\s(?:src|href)=["'](?!data:)/i.test(html),'External page dependency found');
const assets=readdirSync(resolve(root,'src')).filter(f=>/\.(png|webp)$/.test(f));
for(const f of assets){
  const data=readFileSync(resolve(root,'src',f)).toString('base64');
  assert.ok(html.includes(data),'Missing or outdated embedded asset '+f);
}
console.log('通过 · '+used.size+' 个物件 · '+works.length+' 个项目 · '+channels.length+' 个频道 · '+assets.length+' 个内嵌图像。');
