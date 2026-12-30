// Exercise the installed compact-layout calculation and lifecycle in a VM.
// Available area/dock dimensions are modeled, not browser measurements.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../skipbo-fit.js'),'utf8');
const props=new Map();let enabled=true,compact=true,seats=2,frames=[],mutate,resize,onResize,rules='',writes=0;
const area={clientWidth:426,clientHeight:208},dock={clientWidth:142,clientHeight:208};
const instructions={offsetHeight:15};let nameHeight=11;
const roster={querySelectorAll:()=>Array.from({length:seats},()=>({offsetHeight:nameHeight}))};
const pile={getBoundingClientRect:()=>({width:53})};
const card={getBoundingClientRect:()=>({width:68*(Number(props.get('--fg-skipbo-fit'))||1)}),closest:()=>pile};
const screen={hidden:false,classList:{contains:()=>enabled},style:{setProperty(k,v){props.set(k,v);writes++},removeProperty(k){props.delete(k)}},
querySelector:s=>s==='.skipbo-players'?roster:s==='#tabletop-area'?area:s==='#card-hand-dock'?dock:s==='.skipbo-instructions'?instructions:null,
querySelectorAll:()=>[card],getBoundingClientRect:()=>({width:568})};
vm.runInNewContext(source,{document:{getElementById:()=>screen,createElement:()=>({}),head:{append(s){rules=s.textContent}}},window:{addEventListener(_,cb){onResize=cb}},
matchMedia:()=>({matches:compact}),requestAnimationFrame:f=>{frames.push(f);return frames.length},MutationObserver:class{constructor(f){mutate=f}observe(){}},ResizeObserver:class{constructor(f){resize=f}observe(){}disconnect(){}}});
function flush(){let n=0;while(frames.length){assert(++n<10,'resize recomputation converges');frames.shift()()}}
const keys=['cols','dock-cols','width','height'].map(k=>'--fg-skipbo-landscape-'+k);
function measure(w,h,dw,dh,n){
  seats=n;Object.assign(area,{clientWidth:w,clientHeight:h});Object.assign(dock,{clientWidth:dw,clientHeight:dh});
  resize();flush();
  assert(keys.every(k=>props.has(k)),'compact variables must be installed');
  const [cols,dc,cw,ch]=keys.map(k=>parseInt(props.get(k),10));
  const rows=Math.ceil(n/cols),dr=Math.ceil(5/dc);
  assert(cw>=12 && cw<=48);assert(Math.abs(ch-cw*1.35)<=.5);
  assert(cols*6*cw+cols*14+(cols-1)*3<=w-10,'seat tracks fit modeled width');
  assert(rows*(ch+27+nameHeight)+(rows-1)*3+ch+34+4<=h-10-instructions.offsetHeight-4,'board rows fit modeled height');
  assert(dc*cw+(dc-1)*3<=dw-8 && dr*ch+(dr-1)*3<=dh-70,'dock holds 5 cards with reserves');
  assert(Math.max(42,cw)*2+4*cw+15<=w-10,'build tracks fit');
  const stable=writes;mutate();flush();assert.equal(writes,stable,'same dimensions/seat count use same values');
  return {n,cw,ch,cols,dc,area:[w,h],dock:[dw,dh]};
}
flush();const results=[];
for(const n of [2,3,4,5,6]){
  results.push(measure(426,208,142,208,n),measure(633,278,211,278,n));
}
assert(results.find(x=>x.n===6&&x.area[0]===426).cw>13.31,'improve Rig170 observed six-seat 568 landscape width');
assert(results.find(x=>x.n===6&&x.area[0]===633).cw>16.44,'improve Rig170 observed six-seat 844 landscape width');
assert.match(rules,/@media\(orientation:landscape\) and \(min-width:480px\) and \(max-width:950px\) and \(max-height:500px\)/);
assert.match(rules,/#screen-game#screen-game\.skipbo-game:not\(\[hidden\]\):not\(\.hidden\)/);
assert.match(rules,/#castle-table,\s*#screen-game#screen-game\.skipbo-game #card-hand-dock > \.castle-panel\s*\{\s*zoom:1!important/);
assert.match(rules,/:is\(\.skipbo-card,\.counted-deck\)\s*\{\s*box-sizing:border-box;zoom:1!important;width:var\(--pile-width\)!important;height:var\(--pile-height\)!important/);
assert.match(rules,/\.skipbo-seat > \.skipbo-discards\s*\{\s*grid-column:3\/-1/);
assert.match(rules,/\.skipbo-seat > strong\s*\{[^}]*font-size:11px!important/);
assert.doesNotMatch(rules,/overflow:hidden/,'not concealing overflow');
assert.doesNotMatch(rules,/\.skipbo-instructions\{[^}]*display:none/,'distinct table instruction retained');
nameHeight=22;instructions.offsetHeight=24;const wrapped=measure(633,315,211,315,6);assert(wrapped.cw>=17,'wrapped text still reserved');nameHeight=11;instructions.offsetHeight=15;const afterShorter=measure(633,315,211,315,6);assert.equal(afterShorter.cw,wrapped.cw,'shorter subsequent text must not grow cards or oscillate');
compact=false;onResize();flush();assert(keys.every(k=>!props.has(k)));assert(props.has('--fg-skipbo-fit'),'portrait fallback retained');
compact=true;onResize();flush();assert(keys.every(k=>props.has(k)));
screen.hidden=true;mutate();flush();assert(keys.every(k=>!props.has(k)));
screen.hidden=false;enabled=false;mutate();flush();assert(keys.every(k=>!props.has(k)));
console.log(JSON.stringify(results));console.log('PASS modeled landscape shared card width/height, 2–6 seats, 5-card dock budget, no hidden overflow, resize stability, portrait/hidden/other-game scope reset; browser acceptance still required.');
