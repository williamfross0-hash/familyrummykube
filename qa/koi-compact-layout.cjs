const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.resolve(__dirname,'..');
const css=fs.readFileSync(path.join(root,'play-design.css'),'utf8');
assert.match(css,/\.standard-card-center:has\(>\s*\.fg-koi-scene\)\s*\{\s*width:100%;\s*min-width:0;/,
 'The CSS rule must give the koi scene a definite containing width and release it on repaint.');
// A DOM fixture supplies measured dimensions/synthetic observer callbacks.
// This is a dispatch, visibility and route regression, not a real layout engine test.
let io,sharedResize,modal=null;
const ioTargets=new Set(),roTargets=new Set(),routeObservers=[];
const doc={hidden:false,createElement:tag=>new Node(tag),querySelectorAll:()=>modal?[modal]:[],addEventListener(){}};
const mm={matches:false,addEventListener(){},removeEventListener(){}};
class IO {constructor(cb){io=cb;} observe(el){ioTargets.add(el)} unobserve(el){ioTargets.delete(el)}}
class RO {constructor(cb){this.callback=cb;this.targets=new Set();if(!sharedResize)sharedResize=this;else routeObservers.push(this)}
 observe(el){this.targets.add(el);if(this===sharedResize)roTargets.add(el)}
 unobserve(el){this.targets.delete(el);if(this===sharedResize)roTargets.delete(el)}
 disconnect(){this.targets.clear()}}
class Node {
 constructor(tag){this.tag=tag;this.dataset={};this.style={};this.attributes={};this.children=[];this.isConnected=true;this.className='';this._size=[0,0];this.src='static.webp'}
 getContext(){return null}
 getAttribute(n){return n==='src'?this.src:this.attributes[n]||null}
 setAttribute(n,v){this.attributes[n]=v}
 removeAttribute(n){delete this.attributes[n];if(n==='style')this.style={}}
 addEventListener(){}
 append(...nodes){for(const n of nodes){this.children.push(n);n.parentNode=this}}
 replaceChild(a,b){this.children[this.children.indexOf(b)]=a;a.parentNode=this;b.parentNode=null;}
 closest(q){if(q==='#shop-cardfaces-grid'){for(let el=this;el;el=el.parentNode)if(el.id==='shop-cardfaces-grid')return el;} return null}
 getBoundingClientRect(){return {width:this._size[0],height:this._size[1]}}
 animate(frames,opt){this.frames=frames;this.animation={...opt,currentTime:0,playState:'running',play(){this.playState='running'},pause(){this.playState='paused'},cancel(){this.playState='idle'}};return this.animation;}
}
const w={};vm.runInNewContext(fs.readFileSync(path.join(root,'living-set-motion.js'),'utf8'),{window:w,document:doc,matchMedia:()=>mm,IntersectionObserver:IO,ResizeObserver:RO,console});
const intersect=el=>({target:el,isIntersecting:true,intersectionRatio:1});
for(const rank of [1,2,3,4,5,6,7,8,9,10,11,12,13])for(const compact of [true,false]){
 const name='koi-'+rank,grid=new Node('section');if(compact)grid.id='shop-cardfaces-grid';
 const card=new Node('div'),center=new Node('span'),fish=new Node('img');
 card.className='castle-card';center.className='standard-card-center';fish.className='rank-creature';fish.alt=name;
 grid.append(card);card.append(center);center.append(fish);
 w.FGLivingSets.mount(fish,'koi',rank-1,false);
 const scene=center.children[0],lotus=scene.children[0];
 assert.equal(scene.className,'rank-creature fg-koi-scene');
 assert.equal(lotus.className,'fg-koi-lotus');assert(lotus.src.includes(name+'-lotus.webp'));
 assert.equal(fish.className,'fg-koi-actor');assert(!fish.style.scale,'right-facing actor must not be mirrored');assert.equal(scene.style.width,'96%');
 assert.equal(fish.style.width,compact?'56%':'49%');
 assert.equal(fish.style.left,compact?'22%':'25.5%');
 assert.equal(lotus.style.width,'28%');assert.equal(lotus.style.left,'36%');
 assert.equal(scene.style.aspectRatio,'1 / 1');
 assert.equal(fish.dataset.livingTempo,compact?'thumb':'game');
 assert.equal(fish.src,'living-actions/stills/'+name+'.webp'+([6,7,8].includes(rank)?'?v=rig62-repairs':[9,12].includes(rank)?'?v=rig61-repairs':[4,5].includes(rank)?'?v=rig60-koi':''));
 // Reproduce the old symptom: IO says intersecting but layout has zero area.
 io([intersect(fish),intersect(scene)]);
 assert.equal(fish.dataset.motionVisible,'false');assert.equal(scene.dataset.motionVisible,'false');
 assert.equal(fish.src,'living-actions/stills/'+name+'.webp'+([6,7,8].includes(rank)?'?v=rig62-repairs':[9,12].includes(rank)?'?v=rig61-repairs':[4,5].includes(rank)?'?v=rig60-koi':''));
 assert.equal(fish.animation,undefined);
 // Simulate positive measured size after the DOM reflows, without another IO event.
 const width=(compact?45:302)*.96,actor=compact?.56:.49;scene._size=[width,width];fish._size=[width*actor,width*actor];
 routeObservers.at(-1).callback();
 sharedResize.callback();
 assert.equal(scene.dataset.motionVisible,'true');assert.equal(fish.dataset.motionVisible,'true');
 assert(fish.src.includes(name+(compact?'-thumb':'-game')+'.webp'));
 assert.equal(fish.animation.playState,'running');assert.equal(fish.frames.length,97);
 assert.equal(Number(fish.dataset.routeDuration),3420*(compact?1.65:1));
 // Collapse again, preserving still poster, pause state and no active route.
 scene._size=[0,0];fish._size=[0,0];sharedResize.callback();routeObservers.at(-1).callback();
 assert.equal(fish.dataset.motionVisible,'false');assert.equal(scene.dataset.motionVisible,'false');
 assert.equal(fish.src,'living-actions/stills/'+name+'.webp'+([6,7,8].includes(rank)?'?v=rig62-repairs':[9,12].includes(rank)?'?v=rig61-repairs':[4,5].includes(rank)?'?v=rig60-koi':''));
 assert.equal(fish.animation.playState,'idle');
 scene.isConnected=false;fish.isConnected=false;w.FGFrameMotion.refreshVisibility();
 assert(!ioTargets.has(fish)&&!roTargets.has(fish)&&!ioTargets.has(scene)&&!roTargets.has(scene));
}
console.log('PASS Koi 1–13 compact/game fixture: scoped sizing rule, independent actor and lotus, zero-area gating, resize-only resume, native tempo and route, collapse cleanup');
