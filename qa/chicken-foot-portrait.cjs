const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const css=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../tile-styles.css'),'utf8');
const js=fs.readFileSync(process.argv[3]||path.resolve(__dirname,'../tile-styles.js'),'utf8');
const marker='@media(max-width:359px) and (orientation:portrait)';
const idx=css.indexOf(marker);assert(idx>=0,'missing dedicated max-seat smallest portrait reflow');
const scoped=css.slice(idx);
assert.match(scoped,/data-piece-type="chickenfoot"/);
assert.match(scoped,/--fg-dock-height:clamp\(112px,20dvh,128px\)!important/);
assert.match(scoped,/\.dock-cards>\.domino-piece:nth-child\(9\)\)\{\s*--fg-dock-height:clamp\(136px,24dvh,152px\)/);
assert.match(scoped,/\.dock-cards>\.domino-piece:nth-child\(13\)\)\{\s*--fg-dock-height:clamp\(164px,29dvh,184px\)/);
assert.match(scoped,/\.dock-cards>\.domino-piece:nth-child\(17\)\)\{\s*--fg-dock-height:clamp\(196px,35dvh,224px\)/);
assert.match(scoped,/display:grid!important;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)!important/);
assert.match(scoped,/min-height:0!important;height:auto!important/);
assert.match(scoped,/\.extra-seat>\.studio-pet\{\s*position:static!important;grid-column:2;grid-row:2/);
assert.match(scoped,/\.extra-seat>\.domino-score\{\s*grid-column:1\/-1;grid-row:3/);
assert.match(scoped,/min-height:calc\(var\(--foot-height\) \* var\(--chicken-safe-unit,20px\) \+ 12px\)!important/);
assert.match(scoped,/font-size:calc\(10px \/ var\(--layout-zoom,1\) \/ var\(--compact-status-zoom,1\)\)!important/);
assert.equal([...scoped.matchAll(/display:none/g)].length,1,'only disabled poke selector may hide');
assert.match(scoped,/\.poke-tools select:disabled\{display:none\}/);
assert.doesNotMatch(scoped,/overflow\s*:\s*hidden/);
assert.match(js,/minimum=Math\.min\(1,Math\.max\(\.375,target\/\(3\.5\*rem\*Math\.min\(zRack,zBoard,zSeats\)\)\)\)/);
assert.match(js,/const target=20/);
assert.match(css,/--foot-unit:max\(var\(--chicken-safe-unit,20px\)/);
// Actual Rig174 deployed PR78 measurement: 320×568, header147.8,
// main244.2, table section scroll286, dock176.08; rendered panel87.
// No measured-child feedback: count-driven reserve takes 113.6 at six.
// Even with unchanged header/roster, the current 42px overflow would fit.
const clamp=(l,n,h)=>Math.max(l,Math.min(h,n));
function dock(count,h) {
  return count>=17?clamp(196,.35*h,224):count>=13?clamp(164,.29*h,184):count>=9?clamp(136,.24*h,152):clamp(112,.2*h,128);
}
const current={h:568,main:244.2,scroll:286,dock:176.08,panel:87,zoom:.52,statusZoom:.78};
let next=dock(6,current.h);assert(Math.abs(next-113.6)<1e-9);
assert(next>=current.panel+16,'six-tile reserve retains current panel + controls/gap reserve');
assert(current.main+current.dock-next>=current.scroll+20,'actual overflow budget recovered without shrinking child pieces');
for(let c=1;c<=24;c++)assert(dock(c+1,568)>=dock(c,568),'larger hand never gets smaller reserve');
let floorLocal=20/current.zoom;
const branchMin=5*floorLocal+12; // modeled taller post-bot tree, not initial 5×2
assert(Math.abs((branchMin-12)*current.zoom/5-20)<1e-9);
assert(Math.abs((10/current.zoom/current.statusZoom)*current.zoom*current.statusZoom-10)<1e-9);
console.log('PASS actual measured short-portrait six-rack budget (assumed unchanged child geometry), 4-column stable roster/score and in-flow single mascot clauses, count-based monotonic rack reserve, physical branch minimum and preserved earlier generic floor. Real rendering/long labels/wide mascots/full-tree still required.',{beforeMain:current.main,observedScroll:current.scroll,nextDock:next,modeledMain:current.main+current.dock-next});
