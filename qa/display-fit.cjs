const assert=require('node:assert/strict');
const {decide}=require('../display-fit.js');
const desktop={fine:true,touch:false,pinch:false,sw:1920,sh:1080,width:1920,height:990,dpr:1};
assert.equal(decide(desktop),1);
for(const [dpr,sw,sh,expected] of [[1.25,1536,864,.8],[1.5,1280,720,.667],[1.75,1097,617,.571],[2,960,540,.5]]){
  const m={...desktop,dpr,sw,sh,width:sw,height:sh-60};
  assert.equal(decide(m),expected);
  assert.equal(decide(m,false),1);
  assert.equal(decide({...m,pinch:true}),1);
  assert.equal(decide({...m,touch:true}),1);
  assert.equal(decide({...m,fine:false}),1);
}
assert.equal(decide({...desktop,sw:1366,sh:768,width:1366,height:690}),1);
assert.equal(decide({...desktop,dpr:1.25}),1); // page zoom alone, unchanged logical HD screen
assert.equal(decide({...desktop,dpr:2,sw:1440,sh:900,width:900,height:600}),1); // narrow window
assert.equal(decide({...desktop,dpr:2,sw:390,sh:844,width:390,height:760,fine:false,touch:true}),1);
assert.equal(decide({...desktop,dpr:1.5,sw:2560,sh:1440,width:2560,height:1350}),1); // ample 4K
assert.equal(decide({...desktop,dpr:1.5,sw:1707,sh:960,width:1707,height:885}),.889);
assert.equal(decide({...desktop,dpr:NaN}),1);
console.log('Desktop fit detection, override, HD 125/150/175/200%, 1440p, 4K, narrow window and touch: PASS');
// Runtime test: Solitaire is absent when the module executes and appended
// later by the original app's window-level startup handler.
const fs=require('node:fs'),vm=require('node:vm');
const observers=[];
const node=(id='')=>({id,style:{setProperty(){},removeProperty(){}},attrs:new Set(),children:[],
  setAttribute(k){this.attrs.add(k)},removeAttribute(k){this.attrs.delete(k)},hasAttribute(k){return this.attrs.has(k)},
  addEventListener(){},append(b){this.children.push(b)}});
const game=node('screen-game'),header=node(),sol=node('screen-solitaire'),actions=node(),body=node(),html=node();
let inserted=false;
const doc={body,documentElement:html,querySelector(s){return ({
 '#screen-game':game,'#screen-game > header > div:last-child':header,
 '#screen-solitaire':inserted?sol:null,'#screen-solitaire .sol-actions':inserted?actions:null
 })[s]},createElement(){return node()},addEventListener(){}};
const root={document:doc,CSS:{supports:()=>true},screen:{width:1280,height:720},
  innerWidth:1280,innerHeight:660,devicePixelRatio:1.5,matchMedia:s=>({media:s,matches:s.includes('pointer:fine'),addEventListener(){},removeEventListener(){}}),
  getComputedStyle:()=>({getPropertyValue:()=>1}),addEventListener(){},localStorage:{getItem(){return null}},requestAnimationFrame(){return 1}};
class Observer{constructor(cb){this.cb=cb;observers.push(this)}observe(target){this.target=target}disconnect(){this.disconnected=true}}
vm.runInNewContext(fs.readFileSync(require.resolve('../display-fit.js'),'utf8'),{window:root,MutationObserver:Observer});
assert.equal(header.children.length,1);assert.equal(actions.children.length,0);assert(game.hasAttribute('data-fg-display-fit'));
inserted=true;const late=observers.find(o=>o.target===body);assert(late);
late.cb([{addedNodes:[sol]}]);assert.equal(actions.children.length,1);assert(sol.hasAttribute('data-fg-display-fit'));assert(late.disconnected);
late.cb([{addedNodes:[sol]}]);assert.equal(actions.children.length,1);
console.log('Late Solitaire body insertion mounted once: PASS');
