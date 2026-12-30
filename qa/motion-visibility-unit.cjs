const fs=require('fs'),vm=require('vm'),assert=require('assert');
let io,modal=null,hidden=false,media=false;
const w={},event={},targets=new Set(),doc={createElement:()=>({getContext:()=>null}),querySelectorAll:(selector)=>selector==='img[data-native-url]'?[...targets]:modal?[modal]:[],get hidden(){return hidden},addEventListener:(n,f)=>event[n]=f};
const mm={get matches(){return media},addEventListener:(n,f)=>event.media=f};
class IO{constructor(cb){io=cb;}observe(el){targets.add(el)}unobserve(el){targets.delete(el)}}
function img(id,thumb){let src='static.webp';return {id,dataset:{},style:{},isConnected:true,closest:q=>q===(thumb==='back'?'#shop-cardbacks-grid':'#shop-cardfaces-grid')&&thumb?{}:null,getAttribute:()=>src,set src(v){src=v},get src(){return src},addEventListener(){}}}
let randomTick=0;const controlledMath=Object.create(Math);controlledMath.random=()=>randomTick++%2?.75:.25;
vm.runInNewContext(fs.readFileSync('living-set-motion.js','utf8'),{Math:controlledMath,window:w,document:doc,matchMedia:()=>mm,IntersectionObserver:IO,console});
const f=w.FGFrameMotion,a=img('a',true),b=img('b',false);
f.mount(a,'frog-6','action');f.mount(b,'frog-7','action');assert.equal(a.src,'static.webp');assert.equal(b.src,'static.webp');
const intersect=(el,visible)=>({target:el,isIntersecting:visible,intersectionRatio:visible?1:0});
io([intersect(a,true),intersect(b,false)]);assert(a.src.endsWith('thumb.webp'));assert.equal(b.src,'static.webp');
io([intersect(a,false),intersect(b,true)]);assert.equal(a.src,'static.webp');assert(b.src.endsWith('game.webp'));
io([intersect(a,true)]);modal={contains:el=>el===b};f.refreshVisibility();assert.equal(a.src,'static.webp');assert(b.src.endsWith('game.webp'));
hidden=true;event.visibilitychange();assert.equal(b.src,'static.webp');hidden=false;event.visibilitychange();assert(b.src.endsWith('game.webp'));
media=true;event.media();assert.equal(b.src,'static.webp');media=false;event.media();assert(b.src.endsWith('game.webp'));
modal=null;f.refreshVisibility();assert(a.src.endsWith('thumb.webp'));b.isConnected=false;f.refreshVisibility();assert.equal(b.src,'static.webp');assert(!targets.has(b));
console.log('PASS initial static state, viewport, dialog, hidden-tab event, reduced motion, resume, cleanup');

const butterfly=img('butterfly',true);f.mount(butterfly,'butterfly-A','complete-forward-flight-cycle',{still:'living-actions/stills/butterfly-A.webp'});assert.equal(butterfly.src,'living-actions/stills/butterfly-A.webp');io([intersect(butterfly,true)]);assert(butterfly.src.endsWith('butterfly-A-thumb.webp?v=rig49'));io([intersect(butterfly,false)]);assert.equal(butterfly.src,'living-actions/stills/butterfly-A.webp');

const choices=new Set();
for(let i=0;i<64;i++){
 const koi=img('butterfly'+i,false);assert(f.mount(koi,'butterfly-A','complete-forward-flight-cycle',{still:'living-actions/stills/butterfly-A.webp'}));
 const direction=koi.dataset.motionDirection;choices.add(direction);
 const scale=koi.style.scale;assert(['-1 1','1 1'].includes(scale));
 io([intersect(koi,true)]);assert(koi.src.endsWith('butterfly-A-game.webp?v=rig49'));
 io([intersect(koi,false)]);assert(koi.src.endsWith('butterfly-A.webp'));
 assert.equal(koi.dataset.motionDirection,direction);assert.equal(koi.style.scale,scale);
}
assert.equal(choices.size,2,'both direction choices should occur');
console.log('PASS native random spatial direction and visibility persistence');

for(const [width,height] of [[302,302],[62,85],[140,98],[24,24]])for(const clockwise of [false,true])for(const phase of [0,.7,2.7,5.2]){
 const frames=f.koiRoute(width,height,clockwise,phase),r=.275*Math.min(width,height);
 assert.equal(frames.length,97);
 assert(Math.hypot(frames[0].x-frames[96].x,frames[0].y-frames[96].y)<1e-8);
 assert(Math.abs(frames[96].angle-frames[0].angle-(clockwise?360:-360))<1e-8);
 for(let i=0;i<96;i++){
  const a=frames[i],b=frames[i+1],theta=a.angle*Math.PI/180,dx=b.x-a.x,dy=b.y-a.y;
  assert((Math.cos(theta)*dx+Math.sin(theta)*dy)/Math.hypot(dx,dy)>.99,'fish leads the travel heading');
  assert(Math.abs(Math.hypot(a.x,a.y)-r)<1e-8);
  // The enlarged transparent actor square may extend past the scene; the
  // actual opaque silhouette is covered by the all-pose raster geometry test.
  assert(Math.abs(a.x)<=width/2&&Math.abs(a.y)<=height/2);
 }
}
console.log('PASS koi forward heading, exact continuous loop, safe route extent in 32 scenarios');
for(const [name,game,thumb] of [['opal-2',1600,2640],['opal-3',1760,2912],['opal-6',1536,2528],['opal-7',1260,2072],['opal-8',1520,2512],['opal-10',1760,2912],['opal-11',1760,2912],['opal-12',1760,2912],['opal-13',1840,3040],['toast-10',1600,2640],['toast-11',1360,2240],['toast-12',1600,2640],['frog-5',1600,2640],['koi-13',1140,1875],['frog-8',1420,2400],['frog-9',1600,2720]]){
 for(const compact of [true,false]){
  const actor=img(name+compact,compact);
  assert(f.mount(actor,name,'authored action',{still:'living-actions/stills/'+name+'.webp'}));
  assert.equal(actor.src,'living-actions/stills/'+name+'.webp'+(name==='frog-back-9'?'?v=rig64-repairs':''));
  io([intersect(actor,true)]);
  assert(actor.src.endsWith(name+(compact?'-thumb':'-game')+'.webp?v='+(['opal-2','opal-10'].includes(name)?'rig59-repairs':'rig49')));
  assert.equal(Number(actor.dataset.cycleMs),compact?thumb:game);
  io([intersect(actor,false)]);
  assert.equal(actor.src,'living-actions/stills/'+name+'.webp'+(name==='frog-back-9'?'?v=rig64-repairs':''));
 }
}
console.log('PASS Rig44 native candidate mappings, tempo and visibility');

// Rig44 candidates use actual face rank dispatch (not just mount-by-name).
for (const name of ["garden-1", "garden-12", "garden-13", "garden-2", "garden-3", "garden-4", "garden-6", "garden-7", "garden-9", "post-13", "post-3", "post-6", "post-9"]) {
 const [kind,rank]=name.split('-');
 for (const compact of [true,false]) {
  const actor=img(name+compact,compact);actor.parentNode={};actor.alt=name;
  w.FGLivingSets.mount(actor,kind,Number(rank)-1,false);
  const mode=compact?'thumb':'game', timing=f.nativeInfo[name][mode];
  assert.equal(actor.dataset.frameAsset,name);assert.equal(actor.dataset.livingRank,rank);
  assert.equal(actor.src,'living-actions/stills/'+name+'.webp'+(name==='frog-back-9'?'?v=rig64-repairs':''));
  io([intersect(actor,true)]);
  assert(actor.src.endsWith(name+'-'+mode+'.webp?v='+(name==='frog-back-9'?'rig64-repairs':'rig49')));
  assert.equal(Number(actor.dataset.cycleMs),timing[1]);
  assert.equal(Number(actor.dataset.frameCount),timing[0]);
  io([intersect(actor,false)]);assert.equal(actor.src,'living-actions/stills/'+name+'.webp'+(name==='frog-back-9'?'?v=rig64-repairs':''));
 }
}
console.log('PASS Rig44 actual rank dispatch, native tempo, poster and visibility');

// Rig45 candidates use actual face rank dispatch (not just mount-by-name).
for (const name of ["lantern-1", "lantern-10", "lantern-11", "lantern-12", "lantern-13", "lantern-2", "lantern-3", "lantern-4", "lantern-5", "lantern-6", "lantern-7", "lantern-8", "lantern-9"]) {
 const [kind,rank]=name.split('-');
 for (const compact of [true,false]) {
  const actor=img(name+compact,compact);actor.parentNode={};actor.alt=name;
  w.FGLivingSets.mount(actor,kind,Number(rank)-1,false);
  const mode=compact?'thumb':'game', timing=f.nativeInfo[name][mode];
  assert.equal(actor.dataset.frameAsset,name);assert.equal(actor.dataset.livingRank,rank);
  assert.equal(actor.src,'living-actions/stills/'+name+'.webp'+(name==='frog-back-9'?'?v=rig64-repairs':''));
  io([intersect(actor,true)]);
  assert(actor.src.endsWith(name+'-'+mode+'.webp?v='+(name==='frog-back-9'?'rig64-repairs':'rig49')));
  assert.equal(Number(actor.dataset.cycleMs),timing[1]);
  assert.equal(Number(actor.dataset.frameCount),timing[0]);
  io([intersect(actor,false)]);assert.equal(actor.src,'living-actions/stills/'+name+'.webp'+(name==='frog-back-9'?'?v=rig64-repairs':''));
 }
}
console.log('PASS Rig45 actual rank dispatch, native tempo, poster and visibility');

// Rig46 Violet Orchid is static, including its native demo path.
for(let index=0;index<13;index++){
 const actor=img('orchid-static-'+index,true);actor.parentNode={};
 w.FGLivingSets.mount(actor,'orchid',index,false);
 assert.equal(actor.src,'static.webp');assert.equal(actor.style.animation,'none');assert(!actor.dataset.frameAsset);
}
assert(!Object.keys(f.nativeInfo).some(k=>k.startsWith('orchid-')));
for(const name of Object.keys(f.nativeInfo).filter(k=>k.includes('-back-'))){
 const [,kind,num]=name.match(/^(.*-back)-(\d+)$/);
 for(const compact of [false,'back']){
  const actor=img(name+compact,compact);actor.parentNode={};actor.alt=name;
  w.FGLivingSets.mount(actor,kind,Number(num)-1,true);
  const mode=compact?'thumb':'game', timing=f.nativeInfo[name][mode];
  assert.equal(actor.dataset.frameAsset,name);assert.equal(actor.dataset.backScene,num);
  assert.equal(actor.dataset.livingRank,undefined);assert.equal(actor.style.objectFit,'cover');
  if(name==='toast-back-5'||name==='toast-back-13')assert.equal(actor.dataset.livingAction,'paired-source-pupil-gaze');
  assert.equal(actor.src,name==='toast-back-13'?'deck-art/studio/toast/b13.webp':name==='toast-back-5'?'deck-art/studio/toast/b5.webp':'living-actions/stills/'+name+'.webp'+(name==='frog-back-9'?'?v=rig64-repairs':''));
  io([intersect(actor,true)]);assert(actor.src.endsWith(name+'-'+mode+'.webp?v='+(name==='toast-back-13'?'rig125-toast13-gaze':name==='toast-back-5'?'rig123-toast-gaze':name==='frog-back-9'?'rig64-repairs':'rig49')));
  assert.equal(Number(actor.dataset.cycleMs),timing[1]);assert.equal(Number(actor.dataset.frameCount),timing[0]);
  io([intersect(actor,false)]);assert.equal(actor.src,name==='toast-back-13'?'deck-art/studio/toast/b13.webp':name==='toast-back-5'?'deck-art/studio/toast/b5.webp':'living-actions/stills/'+name+'.webp'+(name==='frog-back-9'?'?v=rig64-repairs':''));
 }
}
console.log('PASS all 13 Orchid static paths, native portrait back mapping and visibility');

// Exercise actual equipped public back scene selector against hidden-rank access.
// A getter throws if this rendering path reads a hidden rank or suit.
const seen=[];
const hiddenCard=()=>({dataset:new Proxy({},{
 get(t,k){if(k==='rank'||k==='suit')throw Error('private card information read');return t[k]},
 set(t,k,v){t[k]=v;return true}
}),closest:()=>null,querySelector:()=>null,style:{setProperty(){}}});
const cards=[hiddenCard(),hiddenCard(),hiddenCard()];
const player={id:'host',isHost:true,cardBackId:'studio-frog'};
const item={id:'studio-frog',sceneCount:13,paintScene:(card,index)=>seen.push(index)};
const backEnv={SHOP_CARD_BACKS:[item],collectionBackAliases:new Map(),gameState:{players:[player],code:'fixture',roundNumber:1},myPlayerId:'host',wallet:{ownedCardBacks:['studio-frog'],equippedCardBack:'studio-frog'},document:{},screen:{dataset:{pieceType:'card'},querySelectorAll:()=>cards}};
vm.runInNewContext(fs.readFileSync('player-backs.js','utf8')+'\npaintTableBacks(screen)',backEnv);
assert.equal(seen.length,3);assert(seen.every(n=>Number.isInteger(n)&&n>=0&&n<13));
assert.equal(seen[1],(seen[0]+1)%13);assert.equal(seen[2],(seen[1]+1)%13);
console.log('PASS actual equipped back scene uses public seed and no hidden rank or suit');

// Rig65: actual rank dispatch, scoped corrected source, exact decoder timings and still restoration.
for(const [name,g,t] of [['ocean-8',1584,2608],['ocean-9',2160,3568]])for(const compact of [false,true]){
 const a=img(name+compact,compact);a.parentNode={};a.alt=name;
 w.FGLivingSets.mount(a,'ocean',Number(name.split('-')[1])-1,false);
 const mode=compact?'thumb':'game',still='living-actions/stills/'+name+'.webp?v=rig65-repairs',file='living-actions/native/'+name+'-'+mode+'.webp',url=file+'?v=rig65-repairs';
 assert.equal(a.dataset.frameAsset,name);assert.equal(a.src,still);
 io([intersect(a,true)]);assert.equal(a.src,url);
 assert.equal(+a.dataset.frameCount,16);assert.equal(+a.dataset.cycleMs,compact?t:g);
 const b=fs.readFileSync(file),ds=[];
 for(let i=12;i+8<=b.length;){const l=b.readUInt32LE(i+4);if(b.toString('ascii',i,i+4)==='ANMF')ds.push(b.readUIntLE(i+20,3));i+=8+l+(l&1)}
 assert.equal(ds.length,16);assert.equal(ds.reduce((a,b)=>a+b,0),compact?t:g);
 io([intersect(a,false)]);assert.equal(a.src,still);
}
console.log('PASS Rig65 Ocean8/9 actual rank dispatch, encoded frame timing, scoped poster/animation and visibility in both modes');

// Rig66: actual rank dispatch, scoped corrected source, exact decoder timings and still restoration.
for(const [name,g,t] of [['reef-8',1760,2912],['reef-9',1600,2640]])for(const compact of [false,true]){
 const a=img(name+compact,compact);a.parentNode={};a.alt=name;
 w.FGLivingSets.mount(a,'reef',Number(name.split('-')[1])-1,false);
 const mode=compact?'thumb':'game',still='living-actions/stills/'+name+'.webp?v=rig66-repairs',file='living-actions/native/'+name+'-'+mode+'.webp',url=file+'?v=rig66-repairs';
 assert.equal(a.dataset.frameAsset,name);assert.equal(a.src,still);
 io([intersect(a,true)]);assert.equal(a.src,url);
 assert.equal(+a.dataset.frameCount,16);assert.equal(+a.dataset.cycleMs,compact?t:g);
 const b=fs.readFileSync(file),ds=[];
 for(let i=12;i+8<=b.length;){const l=b.readUInt32LE(i+4);if(b.toString('ascii',i,i+4)==='ANMF')ds.push(b.readUIntLE(i+20,3));i+=8+l+(l&1)}
 assert.equal(ds.length,16);assert.equal(ds.reduce((a,b)=>a+b,0),compact?t:g);
 io([intersect(a,false)]);assert.equal(a.src,still);
}
console.log('PASS Rig66 Reef8/9 actual rank dispatch, encoded frame timing, scoped poster/animation and visibility in both modes');
