const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const resolve=(...c)=>path.join(__dirname,...c);
const living=process.argv[2]||resolve('../living-set-motion.js');
const curious=process.argv[3]||resolve('../curious-portraits.js');
let io,now=0,next=1,media=false,hidden=false,modal=null;const raf=new Map(),events={};
class IO{constructor(cb){this.cb=cb;this.targets=new Set();io=this;}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
const doc={get hidden(){return hidden},querySelectorAll:()=>modal?[modal]:[],addEventListener(n,f){(events[n]??=[]).push(f)},createElement:()=>({getContext:()=>null})};
const mm={get matches(){return media},addEventListener(n,f){(events.media??=[]).push(f)}};
const M=Object.create(Math);M.random=()=>.90;
const w={};const context=vm.createContext({window:w,document:doc,matchMedia:()=>mm,IntersectionObserver:IO,console,Math:M,performance:{now:()=>now},requestAnimationFrame:f=>{const n=next++;raf.set(n,f);return n},cancelAnimationFrame:n=>raf.delete(n)});
vm.runInContext(fs.readFileSync(curious,'utf8'),context);vm.runInContext(fs.readFileSync(living,'utf8'),context);
function node(mode,connected){return {isConnected:connected,mode,dataset:{},closest(q){return (this.isConnected&&q===this.mode)?{}:null;},getBoundingClientRect(){return {width:40,height:40}}}}
function intersect(el,value){io.cb([{target:el,isIntersecting:value,intersectionRatio:value?1:0}])}
function frame(t){now=t;const work=[...raf.values()];raf.clear();work.forEach(f=>f(t))}
const report=[],failures=[];
for(const mode of ['game','#shop-cardfaces-grid','#shop-cardbacks-grid'])for(const dragon of [false,true])for(const connected of [false,true]){
  now=0;const el=node(mode,connected),observed=[];
  // Native visibility should be the actual game observer, not an artificially
  // delivered callback. A warm image-cache replaces its placeholder detached.
  w.FGCurious.track(el,7,dragon,(result,ts)=>observed.push([ts,result.frame,result.phase]));
  assert.equal(observed.length,1);assert.equal(observed[0][1],3);
  el.isConnected=true;intersect(el,true);
  for(let t=10;t<=7000;t+=10)frame(t);
  const first=observed.find(x=>x[2]==='turn');
  const firstChange=observed.find(x=>x[1]!==3);
  const row={mode,dragon,connected,firstTurn:first?.[0]??null,firstChange:firstChange?.[0]??null,draws:observed.length};report.push(row);
  // The animation clocks begin with the same deterministic rest period.
  // Shop grid faces and backs both must begin gaze 1.65x later than game.
  const expected=mode==='game'?3190:5270;
  if(!first)failures.push('image remains static after painting '+JSON.stringify(row));
  else if(Math.abs(first[0]-expected)>=60)failures.push('incorrect tempo '+JSON.stringify(row));
  const count=observed.length;intersect(el,false);for(let t=7010;t<=7200;t+=10)frame(t);assert.equal(observed.length,count);
  intersect(el,true);for(let t=7210;t<=7400;t+=10)frame(t);assert(el.dataset.motionVisible==='true');
  el.isConnected=false;w.FGFrameMotion.refreshVisibility();assert(!io.targets.has(el));assert.equal(el.dataset.motionVisible,'false');
  for(let t=7410;t<=7500;t+=10)frame(t);
}
console.log(JSON.stringify(report,null,2));
assert.equal(failures.length,0,failures.join('\n'));
console.log('PASS all 12 attached/detached horse/dragon game/face-thumb/back-thumb visibility, deterministic tempo, pause and removal cases');
