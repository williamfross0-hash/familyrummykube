// Actual v7 1363x936 baseline, declaration and numeric composition check only.
// Real responsive/browser test is still required after deployment.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const css=fs.readFileSync(path.resolve(__dirname,'../specialty-cards.css'),'utf8');
// Only desktop horizontal UNO, not other games or intentional phone counts.
const correction=/@media\(min-width:1024px\) and \(min-height:650px\)\{\s*#screen-game\[data-piece-type="uno"\] #table-seats\[data-fg-seat-anchor="horizontal"\] \.status-deck \.counted-deck\{\s*zoom:var\(--table-card-scale,1\)!important;\s*\}\s*\}/;
assert.match(css,correction);
const piece=[52,77.6],screen=.914956,roster=1.04003,scale=1.322,compact=.92;
const calc=(item,zoom)=>item*screen*roster*zoom;
const central=piece.map(n=>calc(n,scale)),before=piece.map(n=>calc(n,scale/compact)),after=piece.map(n=>calc(n,scale));
assert(Math.abs(central[0]-65.41)<.1&&Math.abs(central[1]-97.61)<.1);
assert(Math.abs(before[0]-71.09)<.1&&Math.abs(before[1]-106.09)<.1);
assert.deepEqual(after,central);
assert.match(css,/@media\(max-width:475px\) and \(orientation:portrait\)[\s\S]*?\.status-deck \.counted-deck\{height:18px!important\}/,'compact count override retained');
console.log('PASS modeled UNO desktop horizontal concealed card equals center/hand physical size; phone-count override retained; actual browser required.');
