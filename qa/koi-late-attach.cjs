const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=process.argv[2]||require('node:path').join(__dirname,'../living-set-motion.js');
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
 constructor(tag){this.tag=tag;this.dataset={};this.style={};this.attributes={};this.children=[];this.isConnected=false;this.className='';this._size=[45,45];this.src='static.webp'}
 getContext(){return null}
 getAttribute(n){return n==='src'?this.src:this.attributes[n]||null}
 setAttribute(n,v){this.attributes[n]=v}
 removeAttribute(n){delete this.attributes[n];if(n==='style')this.style={}}
 addEventListener(){}
 propagate(v){this.isConnected=v;this.children.forEach(n=>n.propagate(v))}
 append(...nodes){for(const n of nodes){this.children.push(n);n.parentNode=this;n.propagate(this.isConnected)}}
 replaceChild(a,b){this.children[this.children.indexOf(b)]=a;a.parentNode=this;b.parentNode=null;a.propagate(this.isConnected);b.propagate(false)}
 closest(q){if(q==='#shop-cardfaces-grid'){for(let el=this;el;el=el.parentNode)if(el.id==='shop-cardfaces-grid')return el;} return null}
 getBoundingClientRect(){return {width:this._size[0],height:this._size[1]}}
 animate(frames,opt){this.frames=frames;this.animation={...opt,currentTime:0,playState:'running',play(){this.playState='running'},pause(){this.playState='paused'},cancel(){this.playState='idle'}};return this.animation;}
}
const w={};vm.runInNewContext(fs.readFileSync(src,'utf8'),{window:w,document:doc,matchMedia:()=>mm,IntersectionObserver:IO,ResizeObserver:RO,console});
const intersect=el=>({target:el,isIntersecting:true,intersectionRatio:1});
const failures=[];
for(const rank of [1,2,3,4,5,6,7,8,9,10,11,12,13])for(const compact of [false,true]){
 const grid=new Node('section');if(compact)grid.id='shop-cardfaces-grid';grid.propagate(true);
 const card=new Node('div'),center=new Node('span'),fish=new Node('img');
 card.className='castle-card';center.className='standard-card-center';fish.className='rank-creature';fish.alt='koi-'+rank;
 card.append(center);center.append(fish);w.FGLivingSets.mount(fish,'koi',rank-1,false);
 const scene=center.children[0];
 assert.equal(fish.dataset.livingTempo,'game');
 // Real shop-preview explicitly calls setTempo after its previous renderer returns.
 grid.append(card);if(compact)w.FGFrameMotion.setTempo(fish,'thumb');
 // Deliver only IO events, no artificially invoked disconnected observer callback.
 io([intersect(fish),intersect(scene)]);
 const row={rank,mode:fish.dataset.livingTempo,width:fish.style.width,orbitMs:fish.dataset.routeDuration,poseMs:fish.dataset.cycleMs,src:fish.src,state:fish.animation?.playState};
 console.log(JSON.stringify(row));if(row.width!==(compact?'56%':'49%')||row.orbitMs!==(compact?'5643':'3420')||row.poseMs!==(compact?'1875':'1140')||row.state!=='running'||!row.src.includes(compact?'-thumb.webp':'-game.webp'))failures.push(rank+'-'+(compact?'thumb':'game'));
 card.propagate(false);w.FGFrameMotion.refreshVisibility();assert(!ioTargets.has(fish)&&!ioTargets.has(scene));
}
assert.equal(failures.length,0,'late-mounted Koi route/tempo/width mismatch: ranks '+failures.join(','));
