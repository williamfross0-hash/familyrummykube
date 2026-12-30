// Numeric model of the actual measured compact landscape zoom chain.
// Tests declared source clauses and physical composition, not CSS rendering.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const css=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../specialty-cards.css'),'utf8');
const broad=css.indexOf('@media(orientation:landscape) and (min-width:480px) and (max-width:950px) and (max-height:400px)');
assert(broad>=0,'compact landscape scope must exist');
const block=css.slice(broad);
assert.match(block,/--fg-uno-compact-roster-factor:1;/);
assert.match(block,/--fg-uno-compact-roster-scale:var\(--table-card-scale,1\);/);
assert.match(block,/--fg-uno-compact-roster-w:calc\(var\(--piece-width\) \* var\(--fg-uno-compact-roster-factor\)\);/);
assert.match(block,/--fg-uno-compact-roster-h:calc\(var\(--piece-height\) \* var\(--fg-uno-compact-roster-factor\)\);/);
assert.match(block,/#table-seats \.status-deck\{\s*width:max-content!important;max-width:none!important;flex:0 0 auto!important;/);
assert.match(block,/#table-seats \.status-deck \.counted-deck\{\s*box-sizing:border-box;width:var\(--fg-uno-compact-roster-w\)!important;height:var\(--fg-uno-compact-roster-h\)!important/);
assert.match(block,/zoom:var\(--fg-uno-compact-roster-scale\)!important;/);
assert.match(block,/@media\(orientation:landscape\) and \(min-width:480px\) and \(max-width:599px\) and \(max-height:400px\)\{\s*#screen-game\[data-piece-type="uno"\]\{\s*--fg-uno-compact-roster-factor:calc\(\.55 \/ var\(--layout-zoom,1\)\);\s*--fg-uno-compact-roster-scale:min\(\.85,var\(--table-card-scale,1\)\);/);
const piece=[52,77.6],scale=.845;
for(const sample of [
 {vw:844,seat:.625,deck:[25,33],publicZoom:.625,publicActual:[27.45,40.97],oldActual:[15.63,20.63]},
 {vw:568,seat:.9015625,deck:[24.9913,32.9983],publicZoom:.55,publicActual:[24.16,36.06],oldActual:[22.53,29.75]}
]){
 const old=sample.deck.map(n=>n*sample.seat);
 const center=piece.map(n=>n*sample.publicZoom*scale);
 const inner=sample.vw<600?Math.min(.85,scale):scale;
 const factor=sample.vw<600?.55/sample.seat:1;
 const corrected=piece.map(n=>n*factor*sample.seat*inner);
 const close=(a,b)=>a.every((n,i)=>Math.abs(n-b[i])<.08);
 assert(close(old,sample.oldActual));assert(close(center,sample.publicActual));
 assert(!close(old,center),'observed baseline mismatch');
 assert(close(corrected,center),'corrected concealed face must match actual center/hand dimensions');
 console.log(sample.vw, 'modeled old',old.map(n=>n.toFixed(2)),'candidate',corrected.map(n=>n.toFixed(2)));
}
// Exact earlier desktop and portrait CSS rules remain in source. New clauses
// explicitly require landscape; the portrait phone count is intentionally 18×18.
assert.match(css,/@media\(max-width:475px\) and \(orientation:portrait\)[\s\S]*?\.status-deck \.counted-deck\{height:18px!important\}/);
assert.match(css,/@media\(min-width:1024px\) and \(min-height:650px\)[\s\S]*?\.status-deck \.counted-deck\{\s*zoom:var\(--table-card-scale,1\)!important/);
console.log('PASS modeled UNO 568/844 landscape concealed cardinal pair equal to center and hand; portrait count and desktop override retained. Actual browser required.');
