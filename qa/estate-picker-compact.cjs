const assert=require('node:assert/strict'), fs=require('node:fs');
const text=fs.readFileSync(process.argv[2]||require('node:path').resolve(__dirname,'../monopoly.css'),'utf8');
const mark=text.indexOf('/* Rig171: a compact chooser');
assert(mark>=0,'scoped compact picker absent');
const css=text.slice(mark);
assert.match(css,/@media \(max-width:650px\), \(max-height:500px\) and \(orientation:landscape\)/);
assert.equal([...css.matchAll(/#screen-game#screen-game:is\(\[data-piece-type="monopoly"\],\[data-piece-type="life"\]\)/g)].length,7);
assert.match(css,/\.estate-picker-grid\s*\{\s*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(css,/grid-template-columns:clamp\(15px,9cqw,22px\) minmax\(0,1fr\);grid-template-rows:auto auto/);
assert.match(css,/\.estate-pick>strong\s*\{[^}]*overflow-wrap:normal;word-break:normal/);
assert.match(css,/\.estate-pick>small\s*\{[^}]*overflow-wrap:normal;word-break:normal/);
assert.doesNotMatch(css,/display\s*:\s*none|overflow\s*:\s*hidden/);
const clamp=(lo,x,hi)=>Math.min(hi,Math.max(lo,x));
// Observed logical picker content width: Monopoly390=173, Life320=157,
// Life390=196, Life568 landscape=200, Life844 landscape=252.
// Model two-column space minus 2px grid gap, 2px borders+2px padding each side,
// horizontal token and 3px gap. Real font/wrapping and ancestor zoom still require UI.
for (const w of [157,173,196,200,252]) {
 const button=(w-2)/2,label=button-6-clamp(15,w*.09,22)-3;
 const name=clamp(9,w*.05,12), status=clamp(8,w*.043,10);
 assert(label>Math.max(w/4-8,4.4*name,4.3*status),'more natural label width than old four columns');
 assert(button>70,'two columns reserve usable targets');
 console.log('modeled content',w,'button',button,'label',label.toFixed(2),'type',name,status);
}
console.log('compact picker static scope and width budget PASS; not actual browser acceptance');
