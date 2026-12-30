// Exercise the real capture click handler against deterministic hit stacks.
// The sole test seam exposes the existing drag-suppression state; no handler
// code is rewritten. Browser native hit testing/touch remain unverified.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const p=process.argv[2]||path.resolve(__dirname,'../status-drag.js');
const original=fs.readFileSync(p,'utf8');
const source=original.replace('  schedule();\n})();','  window.testBlock=()=>{blocked={x:100,y:120,until:1400}};\n  schedule();\n})();');
assert.notEqual(original,source,'existing blocked capture seam');
let clicks=0,eligible=true,covered=true,disabled=false,inside=true,ariaDisabled=false,mode='skipbo',fine=true,stack=[];
const card={get disabled(){return disabled},getAttribute:k=>k==='aria-disabled'&&ariaDisabled?'true':null,click(){clicks++},closest:s=>s==='button.skipbo-card'?card:null};
const cardChild={closest:s=>s==='button.skipbo-card'?card:null},overlay={closest:()=>null};
const label={contains:e=>e===label||e===labelChild},labelChild={closest:s=>eligible&&s==='.skipbo-seat > strong[data-fg-status-free][data-fg-status-handle]'?label:null};
const screen={classList:{contains:s=>false},hidden:false,getBoundingClientRect:()=>({width:1363}),contains:e=>inside&&e===card};
const listeners={};const document={getElementById:()=>screen,createElement:()=>({}),head:{append(){}},addEventListener:(k,f)=>listeners[k]=f,elementsFromPoint:()=>stack};
const gameState={status:'playing',get mode(){return mode}};
const context={window:null,document,gameState,innerWidth:1363,matchMedia:()=>({matches:fine}),requestAnimationFrame:()=>1,MutationObserver:class{observe(){}},performance:{now:()=>1000},addEventListener(){}};
context.window=context;vm.runInNewContext(source,context);
function fire({trusted=true,detail=1,target=labelChild}={}){const e={isTrusted:trusted,detail,target,clientX:100,clientY:120,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true}};listeners.click(e);return e}
stack=[labelChild,label,cardChild,card];let e=fire();assert.equal(clicks,1,'underlying enabled face receives actual action');assert(e.prevented&&e.stopped,'original click consumed once');
for(const check of [
 ()=>{disabled=true},()=>{disabled=false;ariaDisabled=true},()=>{ariaDisabled=false;inside=false},()=>{inside=true;stack=[label,overlay,card]},()=>{stack=[label,card];mode='uno'},()=>{mode='skipbo';fine=false},()=>{fine=true;eligible=false}
]){check();fire();assert.equal(clicks,1,'no route to disabled, outside, obscured, non-Skip-Bo, coarse, or unmoved face')}
eligible=true;fire({trusted:false});fire({detail:0});assert.equal(clicks,1,'synthetic/keyboard clicks not forwarded');
context.testBlock();e=fire();assert(e.prevented&&e.stopped);assert.equal(clicks,1,'post-drag click remains suppressed');
fire();assert.equal(clicks,2,'later short click forwards');
console.log('PASS Skip-Bo actual capture handler: only trusted short click on moved name to topmost enabled face; drag suppression and negative guards.');
