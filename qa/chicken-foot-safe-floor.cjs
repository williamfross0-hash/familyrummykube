const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../tile-styles.js'),'utf8');
const css=fs.readFileSync(process.argv[3]||path.resolve(__dirname,'../tile-styles.css'),'utf8');
const style=()=>{const map=new Map();return {setProperty:(k,v)=>map.set(k,String(v)),getPropertyValue:k=>map.get(k)||'',removeProperty:k=>map.delete(k)}};
function node(w,h,z=1){return {style:style(),clientWidth:w,clientHeight:h,currentCSSZoom:z,computedZoom:'1',parentElement:null,hidden:false,getBoundingClientRect(){return {width:w*z,height:h*z}}}}
const root=node(568,320),screen=node(568,320),rack=node(173,220),area=node(390,99),board=node(390,99),chain=node(386,64);
screen.dataset={pieceType:'chickenfoot'};
const seat=node(110,50,.78),counter=node(54,28,.78);
counter.parentElement=seat;
screen.querySelectorAll=()=>[counter];screen.querySelector=()=>chain;
rack.querySelectorAll=()=>Array.from({length:7},()=>({}));
let fixedOverflow=true;
const bound=()=>Number(screen.style.getPropertyValue('--domino-fit'))||1;
Object.defineProperties(rack,{scrollWidth:{get:()=>rack.clientWidth},scrollHeight:{get:()=>rack.clientHeight}});
Object.defineProperties(area,{scrollWidth:{get:()=>area.clientWidth},scrollHeight:{get:()=>fixedOverflow?area.clientHeight+72:area.clientHeight}});
counter.getBoundingClientRect=()=>({width:54*2*bound()*.78});
const g={mode:'chickenfoot',roundNumber:1,players:[{},{}]};
const ctx={gameState:g,window:{addEventListener:()=>{}},getComputedStyle:el=>({zoom:el.computedZoom,fontSize:'16px'}),innerWidth:568,innerHeight:320,
fitTabletopCards:()=>{},document:{documentElement:root},matchMedia:()=>({matches:true}),tableGames:new Map([['chickenfoot',{domino:true}],['drawdominoes',{domino:true}]]),
$:id=>({'screen-game':screen,'tabletop-area':area,'card-hand-dock':rack,'castle-table':board})[id]};
vm.createContext(ctx);
const mark=source.indexOf('// Measure the actual scrollable region');
assert(mark>=0);
vm.runInContext(source.slice(mark),ctx);
const fit=()=>vm.runInContext('fitTabletopCards()',ctx);
fit();
assert.equal(bound(),20/(56*.78),'actual fixed-region overflow must preserve minimum instead of 1/256');
assert.equal(screen.style.getPropertyValue('--chicken-safe-unit'),'20px');
for(let i=0;i<25;i++) {area.clientHeight=i%2?99:110;fit();assert(bound()>=20/(56*.78));}
assert.match(css,/\[data-piece-type="chickenfoot"\] #castle-table > \.fg-domino-table > \.chicken-branches\{\s*--foot-unit:max\(var\(--chicken-safe-unit,20px\)/);
assert.match(css,/\[data-piece-type="chickenfoot"\].*\{display:grid!important;grid-template-columns:minmax\(0,1fr\) minmax\(148px,31%\)/);
// Browser without direct currentCSSZoom, nested computed percentage path.
for(const el of [seat,rack,chain])el.currentCSSZoom=undefined;
seat.computedZoom='78%'; chain.computedZoom='.85'; rack.computedZoom='.85';
area.clientHeight=91;fit();
assert.equal(bound(),20/(56*.78));assert.equal(screen.style.getPropertyValue('--chicken-safe-unit'),(20/.85)+'px');
// Actual desktop recovered region may grow; no constant tiny latch.
fixedOverflow=false;area.clientHeight=700;seat.getBoundingClientRect=()=>({width:200});fit();
assert.equal(bound(),1);
// Other domino mode original fixed-overflow outcome intentionally unchanged.
g.mode='drawdominoes';screen.dataset.pieceType='drawdominoes';fixedOverflow=true;area.clientHeight=99;fit();
assert.equal(bound(),1/256);
console.log('PASS actual tile-styles generic fit VM: Chicken Foot fixed-overflow 20px floor, repeated resize and percent-chain, recovered desk grows, unrelated mode unchanged, CSS floor + side dock clauses. Real layout/interaction unverified.');
