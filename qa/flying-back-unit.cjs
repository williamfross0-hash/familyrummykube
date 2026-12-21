const fs=require('fs'),vm=require('vm'),assert=require('assert');
let io,ro,modal=null,hidden=false,media=false,now=100,uid=0,raf=new Map(),events={},nDraw=0,nClips=0,nShadows=0,loads=[];
const w={},targets=new Set(),resizeTargets=new Set(),mm={get matches(){return media},addEventListener(n,f){(events.media??=[]).push(f)}};
function node(tag,thumb=false){const e={tagName:tag,dataset:new Proxy({},{get(o,k){if(k==='rank'||k==='suit')throw Error('hidden rank/suit read');return o[k]},set(o,k,v){o[k]=v;return true}}),style:{},children:[],width:100,height:140,getBoundingClientRect(){return {width:this.width,height:this.height}},className:'',isConnected:true,parentNode:null,attrs:{},getAttribute(k){return this.attrs[k]||null},setAttribute(k,v){this.attrs[k]=v},closest(q){return q==='#shop-cardbacks-grid'&&thumb?{}:null},append(...kids){for(const k of kids){this.children.push(k);k.parentNode=this;k.isConnected=this.isConnected;}},replaceWith(k){k.parentNode=this.parentNode;k.isConnected=this.isConnected;this.isConnected=false;this.parentNode.children=[k];},getContext(type){return tag==='canvas'&&type==='2d'?{drawImage(){nDraw++},save(){},restore(){},beginPath(){},ellipse(){},fill(){nShadows++},moveTo(){},lineTo(){},closePath(){},clip(){nClips++}}:null},addEventListener(){}};return e;}
const doc={createElement:tag=>node(tag),querySelectorAll:s=>modal&&s.startsWith('dialog')?[modal]:[],get hidden(){return hidden},addEventListener(n,f){(events[n]??=[]).push(f)}};
class IO{constructor(cb){io=cb}observe(e){targets.add(e)}unobserve(e){targets.delete(e)}}
class RO{constructor(cb){ro=cb}observe(el){resizeTargets.add(el)}unobserve(el){resizeTargets.delete(el)}}
class ImageMock{set src(v){loads.push(v);const thumb=v.includes('-thumb.');const atlas=v.includes('-atlas-');this.naturalWidth=atlas?thumb?448:1024:thumb?100:250;this.naturalHeight=atlas?this.naturalWidth:thumb?140:350;queueMicrotask(()=>this.onload())}}
const context={Math,window:w,document:doc,matchMedia:()=>mm,IntersectionObserver:IO,ResizeObserver:RO,Image:ImageMock,requestAnimationFrame:f=>{raf.set(++uid,f);return uid},console,Promise};vm.runInNewContext(fs.readFileSync('living-set-motion.js','utf8'),context);
const f=w.FGFrameMotion,intersect=(el,v)=>({target:el,isIntersecting:v,intersectionRatio:v?1:0});
function tick(dt){now+=dt;const q=[...raf.values()];raf.clear();q.forEach(x=>x(now))}
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{for(const name of ['post-back-4','post-back-12','toast-back-3','toast-back-12'])for(const [width,height] of [[250,350],[100,140],[50,70],[350,490],[302,302]]){let first=f.flyingBackRoute(name,width,height,0),last=f.flyingBackRoute(name,width,height,1);assert(first.x+first.size<0&&last.x>width,'wrap fully exterior');let prior=first;for(let i=1;i<101;i++){let next=f.flyingBackRoute(name,width,height,i/100);assert(next.x>prior.x&&next.y>=0&&next.y+next.size<=height);prior=next;}}
 const make=(name,compact)=>{const parent=node('span',compact),im=node('img',compact);parent.append(im);const create=doc.createElement;doc.createElement=tag=>node(tag,compact);im.className='fg-living-back';im.attrs.src='original.webp';w.FGLivingSets.mount(im,name.split('-').slice(0,2).join('-'),Number(name.split('-').pop())-1,true);assert(parent.children[0].className.includes('fg-flying-back'));assert.equal(parent.children[0].dataset.backScene,name.split('-').pop());assert.equal(parent.children[0].dataset.livingRank,undefined);doc.createElement=create;return parent.children[0];};
 const a=make('post-back-4',false),b=make('post-back-12',true);a.width=0;assert.equal(loads.length,0);assert(a.children[0].style.visibility==='visible');io([intersect(a,true),intersect(b,true)]);await flush();assert.equal(loads.length,2);assert.equal(a.dataset.motionVisible,'false');a.width=250;ro();await flush();assert.equal(loads.length,4);assert(loads.some(x=>x.endsWith('post-back-12-actor-atlas-thumb.webp?v=rig49-flight')));assert(loads.some(x=>x.endsWith('post-back-4-background-game.webp?v=rig49-flight')));tick(16);assert.equal(a.dataset.livingFrame,'authored-flying-actor');assert(a.children[0].style.visibility==='hidden');assert.equal(a.dataset.cycleMs,'992');assert.equal(b.dataset.cycleMs,'1424');assert.equal(a.dataset.routeDuration,'5200');assert.equal(b.dataset.routeDuration,'9240');let x=a.dataset.routeProgress,pose=a.dataset.livingPose;tick(100);assert(Number(a.dataset.routeProgress)>Number(x));assert.notEqual(a.dataset.livingPose,pose);
 io([intersect(a,false)]);x=a.dataset.routeProgress;tick(150);assert.equal(a.dataset.routeProgress,x);assert.equal(a.dataset.livingFrame,'paused-offscreen');io([intersect(a,true)]);tick(20);assert.equal(a.dataset.routeProgress,x);tick(80);assert(Number(a.dataset.routeProgress)>Number(x));
 modal={contains:e=>e===a};f.refreshVisibility();assert.equal(b.dataset.livingFrame,'paused-offscreen');let prev=b.dataset.routeProgress;tick(200);assert.equal(b.dataset.routeProgress,prev);modal=null;f.refreshVisibility();
 hidden=true;(events.visibilitychange||[]).forEach(x=>x());const draws=nDraw;tick(300);assert.equal(nDraw,draws);hidden=false;(events.visibilitychange||[]).forEach(x=>x());tick(20);assert(nDraw>draws);
 media=true;(events.media||[]).forEach(x=>x());assert.equal(a.children[0].style.visibility,'visible');assert.equal(a.children[1].style.visibility,'hidden');assert.equal(a.dataset.livingFrame,'still');let stop=nDraw;tick(100);assert.equal(nDraw,stop);media=false;(events.media||[]).forEach(x=>x());tick(20);assert.equal(a.children[0].style.visibility,'hidden');
 const g=make('toast-back-3',false),h=make('toast-back-12',true);io([intersect(g,true),intersect(h,true)]);await flush();tick(16);assert.equal(g.dataset.livingFrame,'authored-ground-actor');assert.equal(h.dataset.livingFrame,'authored-ground-actor');assert.equal(g.dataset.routeDuration,'2450');assert.equal(h.dataset.routeDuration,'3712.5');assert.equal(g.dataset.cycleMs,'1040');assert.equal(h.dataset.cycleMs,'1984');assert(loads.some(x=>x.endsWith('ground/toast-back-3-actor-atlas-game.webp?v=rig50-ground')));assert(loads.some(x=>x.endsWith('ground/toast-back-12-actor-atlas-thumb.webp?v=rig50-ground')));let gp=g.dataset.routeProgress;tick(100);assert(Number(g.dataset.routeProgress)>Number(gp));media=true;(events.media||[]).forEach(x=>x());assert.equal(g.dataset.livingFrame,'still');assert.equal(g.children[1].style.visibility,'hidden');media=false;(events.media||[]).forEach(x=>x());tick(25);assert.equal(g.dataset.livingFrame,'authored-ground-actor');g.isConnected=false;h.isConnected=false;
 a.isConnected=false;b.isConnected=false;f.refreshVisibility();tick(100);assert.equal(raf.size,0);assert(!targets.has(a)&&!targets.has(b)&&!resizeTargets.has(a)&&!resizeTargets.has(b));
 // Bicycle: both encoded canvases keep forward/increasing depth and
 // shrinking perspective; the complete actor union starts outside the
 // left boundary and ends inside the measured stationary building polygon.
 const inside=(x,y,poly)=>{let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [xi,yi]=poly[i],[xj,yj]=poly[j];
   if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)yes=!yes;
 }return yes};
 for(const [W,H] of [[250,350],[100,140]]){let prior=null;
  for(let i=0;i<=1000;i++){
   const r=f.bicycleBackRoute(W,H,i/1000);
   if(prior){assert(r.rootX>prior.rootX);assert(r.rootY<prior.rootY);assert(r.size<prior.size);}
   if(prior){const slope=(r.rootY-prior.rootY)/(r.rootX-prior.rootX);assert(Math.abs(slope+.35)<.055, "projected route aligns with wheel axis to within .055 slope");}
   prior=r;
  }
  const start=f.bicycleBackRoute(W,H,0),end=f.bicycleBackRoute(W,H,1);
  assert(start.x+start.size<0); // complete canvas, including low-alpha fringe
  const poly=Array.from(f.bicycleOcclusion,([x,y])=>[x*W/250,y*H/350]);
  for(let dx of [0,1])for(let dy of [0,1])assert(inside(end.x+end.size*dx,end.y+end.size*dy,poly),'complete far sprite occluded');
 }
 const bike=make('post-back-3',false),smallBike=make('post-back-3',true);
 assert.equal(bike.dataset.motionDirection,'forward-away');io([intersect(bike,true),intersect(smallBike,true)]);await flush();
 assert(loads.some(x=>x==='living-actions/ground/post-back-3-actor-atlas-game.webp?v=rig50-bike'));
 assert(loads.some(x=>x==='living-actions/ground/post-back-3-background-thumb.webp?v=rig50-bike'));
 tick(16);assert.equal(bike.dataset.livingFrame,'authored-cycling-actor');assert.equal(bike.dataset.routeDuration,'6500');assert.equal(smallBike.dataset.routeDuration,'10725');assert.equal(bike.dataset.cycleMs,'1040');assert.equal(smallBike.dataset.cycleMs,'1712');assert.equal(nClips,2);assert(nShadows>0);assert.equal(bike.dataset.livingSet,'post-back');assert.equal(smallBike.dataset.livingSet,'post-back');
 const bikeX=Number(bike.dataset.routeX);tick(130);assert(Number(bike.dataset.routeX)>bikeX);
 io([intersect(bike,false)]);const hold=bike.dataset.routeProgress;tick(300);assert.equal(bike.dataset.routeProgress,hold);
 io([intersect(bike,true)]);tick(16);assert.equal(bike.dataset.routeProgress,hold);tick(100);assert.notEqual(bike.dataset.routeProgress,hold);
 bike.isConnected=false;smallBike.isConnected=false;f.refreshVisibility();tick(100);assert.equal(raf.size,0);
 // All ten game/thumb combinations active together; existing resolved
 // asset pairs must be reused from scene+mode cache rather than reloaded.
 const mixed=[];for(const name of ['post-back-3','post-back-4','post-back-12','toast-back-3','toast-back-12'])for(const compact of [false,true]){
  const el=make(name,compact),mode=compact?'thumb':'game';mixed.push({el,name,mode});
 }
 io(mixed.map(({el})=>intersect(el,true)));await flush();tick(16);
 assert.equal(loads.length,20);assert.equal(new Set(loads).size,20);
 for(const {el,name,mode} of mixed){
  const bike=name==='post-back-3',ground=name.startsWith('toast'),root=bike||ground?'ground':'flying',suffix=bike?'rig50-bike':ground?'rig50-ground':'rig49-flight';
  for(const asset of ['background','actor-atlas'])assert(loads.includes('living-actions/'+root+'/'+name+'-'+asset+'-'+mode+'.webp?v='+suffix));
  assert.equal(el.dataset.livingFrame,bike?'authored-cycling-actor':ground?'authored-ground-actor':'authored-flying-actor');assert.equal(el.dataset.livingRank,undefined);
  assert.equal(el.children[1].width,mode==='game'?250:100);assert.equal(el.children[1].height,mode==='game'?350:140);
 }
 const chosen=mixed[0].el,prior=mixed.map(({el})=>el.dataset.routeProgress);
 modal={contains:e=>e===chosen};f.refreshVisibility();tick(150);assert.notEqual(chosen.dataset.routeProgress,prior[0]);
 mixed.slice(1).forEach(({el},i)=>assert.equal(el.dataset.routeProgress,prior[i+1]));
 modal=null;f.refreshVisibility();hidden=true;(events.visibilitychange||[]).forEach(x=>x());const frozen=nDraw;tick(100);assert.equal(nDraw,frozen);
 hidden=false;(events.visibilitychange||[]).forEach(x=>x());tick(16);assert(nDraw>frozen);
 media=true;(events.media||[]).forEach(x=>x());mixed.forEach(({el})=>assert.equal(el.dataset.livingFrame,'still'));
 media=false;(events.media||[]).forEach(x=>x());tick(16);mixed.forEach(({el})=>el.isConnected=false);
 f.refreshVisibility();tick(100);assert.equal(raf.size,0);assert.equal(targets.size,0);assert.equal(resizeTargets.size,0);
 const other=node('img');assert(!f.mountFlyingBack(other,'post-back-8'));assert(!f.mountFlyingBack(other,'koi-10'));console.log('PASS 2000 flight/Toast positions and 2002 bicycle positions; all five public scenes, strict positive travel, empty wrap, safe vertical bounds, lazy fetch, exact game/thumb timing, advancing authored pose, viewport/modal/hidden/reduced motion clocks and zero-area/resize-only activation, cleanup, public scene dispatch; no other rank touched');})().catch(e=>{console.error(e);process.exit(1)});
