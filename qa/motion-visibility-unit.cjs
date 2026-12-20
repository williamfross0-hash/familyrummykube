const fs=require('fs'),vm=require('vm'),assert=require('assert');
let io,modal=null,hidden=false,media=false;
const w={},event={},targets=new Set(),doc={createElement:()=>({getContext:()=>null}),querySelectorAll:(selector)=>selector==='img[data-native-url]'?[...targets]:modal?[modal]:[],get hidden(){return hidden},addEventListener:(n,f)=>event[n]=f};
const mm={get matches(){return media},addEventListener:(n,f)=>event.media=f};
class IO{constructor(cb){io=cb;}observe(el){targets.add(el)}unobserve(el){targets.delete(el)}}
function img(id,thumb){let src='static.webp';return {id,dataset:{},style:{},isConnected:true,closest:q=>q==='#shop-cardfaces-grid'&&thumb?{}:null,getAttribute:()=>src,set src(v){src=v},get src(){return src},addEventListener(){}}}
vm.runInNewContext(fs.readFileSync('living-set-motion.js','utf8'),{window:w,document:doc,matchMedia:()=>mm,IntersectionObserver:IO,console});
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
