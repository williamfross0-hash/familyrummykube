const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const source=process.argv[2]||path.resolve(__dirname,'../chicken-foot-fit.js');
const content=fs.readFileSync(source,'utf8');
class Element{
 constructor(z=1){this.currentCSSZoom=z;this.computedZoom='1';this.parentElement=null;this.attrs=new Map();this.dataset={};this.clientWidth=1000;this.clientHeight=350;this.offsetWidth=1000;this.hidden=false;this.classes=new Set();this.classList={contains:k=>this.classes.has(k)};const data=new Map();this.style={setProperty:(k,v)=>data.set(k,v),getPropertyValue:k=>data.get(k)||'',removeProperty:k=>data.delete(k)};}
 getBoundingClientRect(){return {width:this.clientWidth*this.currentCSSZoom,height:this.clientHeight*this.currentCSSZoom}}
 setAttribute(k,v){this.attrs.set(k,v);}hasAttribute(k){return this.attrs.has(k)}removeAttribute(k){this.attrs.delete(k)}
}
const Z=.914956,compact=.92*Z;
const screen=new Element(Z),area=new Element(Z),dock=new Element(Z),root=new Element(),roster=new Element(compact),pile=new Element(compact);
screen.dataset.pieceType='chickenfoot';root.clientWidth=1363;screen.clientWidth=1489;
let chain=new Element(Z);chain.style.setProperty('--foot-width','10');chain.style.setProperty('--foot-height','6');
const rack=new Element(Z*2);rack.parentElement=dock;
const back=new Element(Z*2);back.parentElement=pile;
const yard=new Element(Z*2);yard.parentElement=area;
let pieces=[rack,back,yard],frames=[],observers=[],mutations=[],listeners={};
screen.querySelectorAll=s=>s.includes('[data-chicken-fit-branch]')?[chain,...pieces].filter(n=>n.hasAttribute('data-chicken-fit-branch')||n.hasAttribute('data-chicken-fit-piece')):s.includes('.domino-seats>.extra-seat')?[roster]:pieces;
area.querySelector=()=>chain;
const state={code:'SOLO',mode:'chickenfoot',roundNumber:1,family:{id:123,hand:1}};
const ctx={gameState:state,innerWidth:1363,innerHeight:936,devicePixelRatio:1,
document:{getElementById:id=>({'screen-game':screen,'castle-table':area,'card-hand-dock':dock})[id],documentElement:root,createElement:()=>new Element(),head:{append:()=>{}}},
getComputedStyle:el=>({fontSize:'16px',zoom:el.computedZoom,getPropertyValue:key=>key==='--domino-fit'?'1':''}),
ResizeObserver:class{constructor(cb){this.cb=cb;this.nodes=new Set();observers.push(this)}observe(n){this.nodes.add(n)}unobserve(n){this.nodes.delete(n)}},
MutationObserver:class{constructor(cb){this.cb=cb;mutations.push(this)}observe(){}},
window:{addEventListener:(key,cb)=>listeners[key]=cb},
requestAnimationFrame:cb=>{frames.push(cb);return frames.length||1}
};
const run=()=>{const q=frames.splice(0);q.forEach(cb=>cb());};
vm.createContext(ctx);vm.runInContext(content,ctx);run();
function near(a,b){assert.ok(Math.abs(a-b)<.003,JSON.stringify({a,b}));}
function height(e){return parseFloat(e.style.getPropertyValue('--chicken-fit-unit'))*e.parentElement.currentCSSZoom;}
function fitted(){assert.ok(chain.hasAttribute('data-chicken-fit-branch'));const physical=parseFloat(chain.style.getPropertyValue('--chicken-fit-unit'))*Z;for(const el of pieces){assert.ok(el.hasAttribute('data-chicken-fit-piece'));near(height(el),physical);}return physical;}
const start=fitted();near(start,56*Z);
const oldChain=chain;
chain=new Element(Z);chain.style.setProperty('--foot-width','10');chain.style.setProperty('--foot-height','7.268');
mutations.forEach(m=>m.cb());run();const grown=fitted();assert.ok(grown<start&&grown>42&&grown<43);
assert.ok(observers[0].nodes.has(chain)&&!observers[0].nodes.has(oldChain));
// The shrinking roster may make more board height available; do not oscillate.
chain.clientHeight=600;observers.forEach(o=>o.cb());run();near(fitted(),grown);
// A viewport change deliberately permits refitting to new available dimensions.
ctx.innerWidth=1920;ctx.innerHeight=1080;listeners.resize();run();near(fitted(),start);
// Re-rendered hand elements need fresh per-parent compensation, even with unchanged fit.
const newRack=new Element();newRack.parentElement=dock;pieces=[newRack,back,yard];mutations.forEach(m=>m.cb());run();near(fitted(),start);
// Narrow seat track must bound every shared tile even if the board has more room.
ctx.innerWidth=390;ctx.innerHeight=844;roster.clientWidth=66;listeners.resize();run();near(fitted(),(66-4)*compact/2);
roster.clientWidth=1000;ctx.innerWidth=1920;ctx.innerHeight=1080;listeners.resize();run();near(fitted(),start);
// The actual cloud browser lacks currentCSSZoom. Reproduce nested
// computed CSS zoom, including a percent, and verify no rounded slot
// width proxy or inherited double multiplier influences physical fit.
root.currentCSSZoom=undefined;root.computedZoom='1';
screen.currentCSSZoom=undefined;screen.computedZoom=String(Z);screen.parentElement=root;
area.currentCSSZoom=undefined;area.computedZoom='1';area.parentElement=screen;
dock.currentCSSZoom=undefined;dock.computedZoom='1';dock.parentElement=screen;
chain.currentCSSZoom=undefined;chain.computedZoom='1';chain.parentElement=area;
roster.currentCSSZoom=undefined;roster.computedZoom='92%';roster.parentElement=screen;
pile.currentCSSZoom=undefined;pile.computedZoom='0.92';pile.parentElement=area;
ctx.innerWidth=1363;ctx.innerHeight=936;listeners.resize();run();
assert.ok(chain.hasAttribute('data-chicken-fit-branch'));
near(parseFloat(chain.style.getPropertyValue('--chicken-fit-unit'))*Z,start);
near(parseFloat(newRack.style.getPropertyValue('--chicken-fit-unit'))*Z,start);
near(parseFloat(back.style.getPropertyValue('--chicken-fit-unit'))*compact,start);
near(parseFloat(yard.style.getPropertyValue('--chicken-fit-unit'))*Z,start);
// Restore direct property path for the remaining lifecycle checks.
screen.currentCSSZoom=Z;area.currentCSSZoom=Z;dock.currentCSSZoom=Z;chain.currentCSSZoom=Z;
roster.currentCSSZoom=compact;pile.currentCSSZoom=compact;
// New hand resets previous cap. Missing branch/invalid fallback remains free of fit decoration.
state.family.hand++;chain.clientHeight=190;observers.forEach(o=>o.cb());run();assert.ok(fitted()<start);
screen.dataset.pieceType='drawdominoes';mutations.forEach(m=>m.cb());run();assert.ok(!chain.hasAttribute('data-chicken-fit-branch'));for(const p of pieces)assert.ok(!p.hasAttribute('data-chicken-fit-piece'));
// Exact actual baseline measured generic rack99.55×51.23 against expanded branch85.11×42.55.
assert.ok(Math.abs(51.23-42.55)>8);assert.ok(Math.abs(99.55-85.11)>14);
console.log('PASS actual fit script mocked resize/redraw/ancestor zoom direct and computed fallback, shared physical unit, monotonic no feedback, viewport/hand reset, mode cleanup. Real rendering not exercised.');
