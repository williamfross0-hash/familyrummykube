// Modeled geometry from actual v5/v6 desktop samples, not browser acceptance.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.resolve(__dirname,'../skipbo-fit.js'),'utf8');
let width=99.17,track=54.36,enabled=true,frames=[],mutate,ratio=1,rules='';
const pile={getBoundingClientRect:()=>({width:track})};
const card={getBoundingClientRect:()=>({width:width*ratio}),closest:()=>pile};
const screen={classList:{contains:()=>enabled},style:{setProperty(k,v){assert.equal(k,'--fg-skipbo-fit');ratio=Number(v)},removeProperty(){ratio=1}},querySelector:()=>null,querySelectorAll:()=>[card],getBoundingClientRect:()=>({width:1363})};
const ctx={document:{getElementById:()=>screen,createElement:()=>({}),head:{append(style){rules=style.textContent} }},window:{addEventListener(){}},requestAnimationFrame:f=>{frames.push(f);return frames.length},MutationObserver:class{constructor(f){mutate=f}observe(){}},ResizeObserver:class{observe(){}disconnect(){}}};
vm.runInNewContext(source,ctx);
function flush(){while(frames.length)frames.shift()()}
flush();assert(width*ratio<=track-.5);assert(ratio<1);
track=130;mutate();flush();assert.equal(ratio,1,'restored two-seat width keeps original card scale');
width=68.17;track=47.75;mutate();flush();assert(width*ratio<=track-.5);assert(ratio>=.68);
const stable=ratio;mutate();flush();assert.equal(ratio,stable,'fit converges without shrinking repeatedly');
// Real v7 Skip-Bo6 faces 47.23x62.98, concealed/draw before this fix
// 68.17x90.89. Both are the same unscaled card, so require the identical
// scoped zoom; check modeled math, not a claim of browser rendering.
assert.match(rules,/#screen-game#screen-game\.skipbo-game :is\(\.skipbo-card,\.counted-deck\)\s*\{\s*zoom:calc\(var\(--table-card-scale,1\) \* var\(--fg-skipbo-fit,1\)\)!important/);
assert(Math.abs(width*ratio-47.23)<.1);
assert(Math.abs(90.89*ratio-62.98)<.1);
// Real v7 Skip-Bo2: last slot 66.23, face 99.17, draw right 117.28;
// centered card protrudes left 16.47 into the 9.81px gap, by 6.66px.
const lastSlot=66.23,cardWidth=99.17,gap=9.81;
assert(gap-(cardWidth-lastSlot)/2<0);
assert.match(rules,/\.skipbo-table-head > \.skipbo-last\s*\{\s*flex:0 0 auto!important;\s*min-width:calc\(var\(--piece-width,48px\) \* var\(--table-card-scale,1\) \* var\(--fg-skipbo-fit,1\)\)!important/);
assert(gap-(cardWidth-Math.max(lastSlot,cardWidth))/2>0);
// Rig170 desktop: stable calculated roster 1730.61 logical px, 2
// columns, 17.848 gap; stale captured opponent offsetWidth 687 before
// first selection, 857 after selection alone (no game action).
assert.match(rules,/--fg-seat-fit:calc\(\(100% - 8px - \(var\(--fg-seat-columns,1\) - 1\) \* var\(--fg-seat-gap,0px\)\) \/ var\(--fg-seat-columns,1\)\);/);
const stableSeat=(1730.61-8-17.848)/2;
assert(Math.min(687,stableSeat)<Math.min(857,stableSeat));
assert(Math.abs(stableSeat-852.381)<.001);
for(const columns of [2,3,4,5,6]){
  const shared=(1730.61-8-(columns-1)*17.848)/columns;
  assert(shared*columns+(columns-1)*17.848+8<=1730.61001);
}
// Last played caption changing length cannot increase its desktop slot's
// width. The existing flex 0 0 auto takes the now definite width; labels
// wrap within it and remain separate from card faces.
assert.match(rules,/--fg-skipbo-last-width:calc\(var\(--piece-width,48px\) \* var\(--table-card-scale,1\) \* var\(--fg-skipbo-fit,1\)\);\s*width:var\(--fg-skipbo-last-width\)!important;max-width:var\(--fg-skipbo-last-width\)!important/);
assert.match(rules,/\.skipbo-last > :is\(strong,span\)\s*\{\s*max-width:100%;white-space:normal;overflow-wrap:anywhere;text-align:center/);
// Rig170 live 568x320: compact CSS grid fixes draw at 47.97 logical px,
 // last at 55.98; actual face width 23.406px under a .4 root zoom (58.515).
 // Enlarging both grid tracks as well as the last element's min-width
 // removes the first track's overhang. Retain original minimums so smaller
 // portrait faces do not unnecessarily alter available Build tracks.
assert.match(rules,/@media\(min-width:360px\) and \(max-width:600px\)\s*\{\s*#screen-game#screen-game\.skipbo-game \.skipbo-table-head:has\(> \.skipbo-last\)\s*\{\s*--fg-skipbo-head-card:calc\(var\(--piece-width,48px\) \* var\(--table-card-scale,1\) \* var\(--fg-skipbo-fit,1\) \+ 2px\);\s*grid-template-columns:max\(3rem,var\(--fg-skipbo-head-card\)\) max\(3.5rem,var\(--fg-skipbo-head-card\)\) minmax\(0,1fr\)!important/);
const rootZoom=.4, compactCard=23.406/rootZoom, drawTrack=47.9688, lastTrack=55.9766;
const nextDraw=Math.max(drawTrack,compactCard+2), nextLast=Math.max(lastTrack,compactCard+2);
// Centered faces on their tracks: track growth contributes half of each
// increase to actual gap; reserve is independent from screen zoom.
const priorFaceGap=27.203-(4+23.406);
assert(priorFaceGap<0);
assert(nextDraw>=compactCard+2 && nextLast>=compactCard+2);
assert(priorFaceGap+rootZoom*((nextDraw-drawTrack)+(nextLast-lastTrack))/2>3);
assert.equal(Math.max(drawTrack,34*1.18+2),drawTrack,'smaller portrait face preserves original minimum');
// Live six-seat label 53.23px in a 47.75px track. Scope wrapping to each
// discard label rather than shrinking/pushing its separate playable card.
assert.match(rules,/\.skipbo-discards > \.skipbo-pile > span\s*\{\s*max-width:100%;white-space:normal!important;overflow-wrap:anywhere;text-align:center/);
track=23;mutate();flush();assert(width*ratio<=track-.5);
enabled=false;mutate();flush();assert.equal(ratio,1,'non-Skip-Bo scope resets');
console.log('PASS modeled Skip-Bo 2/6-seat fit, shared face/deck scaling, draw/last spacing, discard label wrap, crowded track, stable recomputation and scope reset; actual browser required.');
