const fs=require('fs'),vm=require('vm'),assert=require('assert');
const path=require('path');
const file=process.argv[2]||path.join(__dirname,'../living-set-motion.js');
const targets=new Set(),sizeTargets=new Set(),w={};let deliver;
const doc={querySelectorAll:()=>[],createElement:()=>({getContext:()=>null}),hidden:false,addEventListener(){}};
class IO{constructor(fn){deliver=fn} observe(el){targets.add(el)} unobserve(el){targets.delete(el)}}
class RO{observe(el){sizeTargets.add(el)}unobserve(el){sizeTargets.delete(el)}}
const mm={matches:false,addEventListener(){}};
vm.runInNewContext(fs.readFileSync(file,'utf8'),{window:w,document:doc,IntersectionObserver:IO,ResizeObserver:RO,matchMedia:()=>mm,console});
const f=w.FGFrameMotion;
function image(name,connected,compact=false){
 let src='static.webp';return {name,isConnected:connected,dataset:{},style:{},alt:name,closest:q=>q==='#shop-cardfaces-grid'&&compact?{}:null,getAttribute:()=>src,set src(v){src=v},get src(){return src},addEventListener(){},getBoundingClientRect:()=>({width:64,height:64})};
}
const io=(im,on=true)=>({target:im,isIntersecting:on,intersectionRatio:on?1:0});
(async()=>{
 const detached=image('detached compact',false,true),connected=image('connected game',true);
 const abandoned=image('unused native',false);
 const callbacks=[];
 const abandonedTarget=image('unused route',false);
 f.mount(detached,'frog-4','action');f.mount(abandoned,'frog-5','action');f.observeVisibility(abandonedTarget,(v,removed)=>callbacks.push([v,!!removed]));
 f.mount(connected,'frog-6','action'); // observeVisibility immediately refreshes all registrations.
 assert(targets.has(detached)&&sizeTargets.has(detached),'mixed connected mount evicted pending native track');
 assert(targets.has(abandoned)&&sizeTargets.has(abandoned),'abandoned candidate pruned before construction settled');
 detached.isConnected=true;f.setTempo(detached,'thumb');
 deliver([io(detached),io(connected)]);
 assert(detached.src.includes('frog-4-thumb.webp'),'late-attached native must animate');
 assert(connected.src.includes('frog-6-game.webp'),'connected native must animate');
 await Promise.resolve();await Promise.resolve();
 assert(!targets.has(abandoned)&&!sizeTargets.has(abandoned),'unused pending tracks must be cleaned after turn');
 assert(!targets.has(abandonedTarget)&&!sizeTargets.has(abandonedTarget));
 assert.deepStrictEqual(callbacks,[[false,false],[false,true]],'unused route gets distinct removal signal');
 deliver([io(detached,false)]);assert(detached.src==='living-actions/stills/frog-4.webp');
 deliver([io(detached,true)]);assert(detached.src.includes('frog-4-thumb.webp'));
 detached.isConnected=false;f.refreshVisibility();
 assert(!targets.has(detached)&&!sizeTargets.has(detached),'previously connected tracks remove immediately');
 console.log('PASS mixed synchronous detached/connected native mounts, late animation, abandoned cleanup, offscreen poster/resume and removal');
})().catch(err=>{console.error(err);process.exitCode=1;});
