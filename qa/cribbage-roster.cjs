const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const source=(require.main===module&&process.argv[2])||path.join(__dirname,'../play-design.css');
const css=fs.readFileSync(source,'utf8');
// Static selector/media scope and observed compensation ratio. Not a rendering test.
assert.match(css,/#screen-game\[data-piece-type="cribbage"\] #table-seats \.table-seat\[data-fg-seat-local\] \.status-deck\s*\{\s*display:none!important;\s*\}/);
assert.match(css,/@media\(min-width:1024px\) and \(min-height:650px\)\{\s*#screen-game\[data-piece-type="cribbage"\] #tabletop-area #table-seats\.table-seats \.table-seat \.status-deck \.counted-pile>\.counted-deck\s*\{\s*zoom:var\(--table-card-scale,1\)!important;\s*\}\s*\}/);
assert.ok(Math.abs(96.15625*.92-88.46875)<.02);
assert.ok(Math.abs(132.875*.92-122.25)<.02);
console.log('PASS Cribbage local-only status deck/media scope and scale arithmetic. Real CSS/rendering not exercised.');
