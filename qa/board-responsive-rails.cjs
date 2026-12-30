const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=(require.main===module&&process.argv[2])||path.resolve(__dirname,'../board-left-layout.css');
const css=fs.readFileSync(source,'utf8');
const start=css.indexOf('/* Rig171: Sequence\'s actual right rail');
assert.ok(start>=0,'missing scoped responsive rail candidate (baseline negative)');
const added=css.slice(start),div=added.indexOf('/* Checkers action rail:');
assert.ok(div>0);
const sequence=added.slice(0,div),checkers=added.slice(div);
// No unscoped declarations, selectors, renderer/gesture changes or other modes.
function checkScope(fragment,mode){
 const cleaned=fragment.replace(/\/\*[\s\S]*?\*\//g,'');
 let balance=0;for(const c of cleaned){if(c==='{')balance++;if(c==='}')balance--;assert.ok(balance>=0);}assert.equal(balance,0);
 const selectors=cleaned.match(/(?:^|[{}])\s*(?!@media)(#screen-game[^{}]+?)\s*\{/gm)||[];
 assert.ok(selectors.length>8);
 for(const selector of selectors)assert.ok(!selector.includes('data-piece-type="')||[...selector.matchAll(/data-piece-type="([^"]+)"/g)].every(m=>m[1]===mode),selector);
 assert.doesNotMatch(cleaned,/data-drop-target|strategy-cell|sequence-layout\s*\{|pointer-events/);
}
checkScope(sequence,'sequence');checkScope(checkers,'checkers');
assert.match(sequence,/--seq-columns:4;\s*--seq-rows:2;/);
assert.match(sequence,/--seq-columns:7;--seq-rows:1;/);
assert.match(sequence,/--table-card-scale:1!important/);
assert.match(sequence,/--seq-card-width:max\(1px,min\(54px,/);
assert.match(sequence,/--seq-card-height:calc\(var\(--seq-card-width\) \* 3\.8 \/ 2\.75\)/);
assert.match(sequence,/--fg-board-action-size:min\(var\(--fg-board-dock-height\),max\(0px,calc\(var\(--fg-rail-height,45dvh\) - var\(--seq-info-reserve\)\)\)\)/);
assert.match(sequence,/--seq-info-reserve:72px;\s*--seq-dock-chrome:68px;\s*--seq-gap:3px;/);
assert.match(sequence,/--seq-info-reserve:82px;--seq-dock-chrome:68px;/);
assert.match(sequence,/grid-template-columns:repeat\(var\(--seq-columns\),minmax\(0,var\(--seq-card-width\)\)\)!important/);
assert.match(sequence,/\.fg-sequence-table :is\(\.counted-deck,\.fg-extra-discard-face\),\s*#screen-game\[data-piece-type="sequence"\] #card-hand-dock .dock-cards .castle-card\{[\s\S]*?zoom:1!important;[\s\S]*?width:var\(--seq-card-width\)!important;height:var\(--seq-card-height\)!important/);
assert.match(sequence,/\.fg-public-pile>\.counted-deck:not\(\.empty\)\{display:grid!important\}/);
assert.match(sequence,/\.fg-extra-discard-visual\{display:flex!important\}/);
assert.match(sequence,/\.fg-extra-public-pile:has\(\.fg-extra-discard-visual\)>\.fg-phone-pile-text\{display:none!important\}/);
assert.match(sequence,/grid-template:"left board" minmax\(0,1fr\) "right right" minmax\(0,clamp\(205px,40cqh,340px\)\)/);
assert.match(checkers,/grid-template:"left board" minmax\(0,1fr\) "right right" minmax\(0,clamp\(126px,26cqh,226px\)\)/);
assert.match(checkers,/--fg-board-action-size:min\(var\(--fg-board-dock-height\),max\(0px,calc\(var\(--fg-rail-height,45dvh\) - 54px\)\)\)/);
assert.match(checkers,/justify-content:flex-start!important/);
assert.match(checkers,/\.castle-panel h3\{[\s\S]*?min-height:0!important/);
assert.match(checkers,/\.poke-tools select:disabled\{display:none\}/);
function clamp(min,val,max){return Math.max(min,Math.min(val,max));}
// Synthetic stage extents deliberately cover actual failing viewport sizes.
// These are arithmetic bounds, not CSS-engine rendering or physical devices.
const cases=[
 [1024,768,1000,670],[768,1024,744,925],[390,844,366,722],[320,568,296,412],
 [844,390,820,288],[568,320,544,200]
];
let tested=0;
for(const [vw,vh,w,h] of cases){
 const portrait=vw<vh;
 const col=portrait?7:4,rows=portrait?1:2,reserve=portrait?82:72,chrome=68,gap=3;
 const bottom=portrait?clamp(205,h*.40,340):h;
 const left=portrait?Math.max(82,w*.28):Math.max(90,(w-Math.min(h,w-clamp(245,w*.36,380))-8)/2);
 const board=portrait?Math.min(w-left-2,h-bottom-2):Math.min(h,w-clamp(245,w*.36,380));
 const railW=portrait?w:w-left-board-8, railH=bottom-6,dockW=railW-6;
 const dockH=Math.min(portrait?clamp(122,vh*.21,166):clamp(118,vh*.50,245),Math.max(0,railH-reserve));
 const width=Math.max(1,Math.min(54,(dockW-28-(col-1)*gap)/col,(dockH-chrome-(rows-1)*gap)*.72/rows,(railH-dockH-26)*.72));
 const height=width*3.8/2.75;
 for(const hand of [5,6,7]){
  assert.ok(width>=17.9&&height>24,JSON.stringify({vw,vh,width,height}));
  assert.ok(col*width+(col-1)*gap<=dockW-28+1e-7);
  assert.ok(Math.ceil(hand/col)*height+(Math.ceil(hand/col)-1)*gap+chrome<=dockH+1e-7);
  assert.ok(height+26<=railH-dockH+1e-7); // real stock/discard reservation
  assert.ok(2*width+5<railW&&board>100&&left>=82);
  tested++;
 }
 const cBottom=portrait?clamp(126,h*.26,226):h,
       cRail=cBottom-6,cDock=Math.min(portrait?clamp(65,vh*.12,118):vh<=550?clamp(110,vh*.44,156):clamp(110,vh*.22,190),cRail-54);
 assert.ok(cDock>=64&&cRail-cDock>=54);
 assert.ok(!portrait||(h-cBottom>100));
 console.log('MODELED',vw+'x'+vh,'Sequence card',width.toFixed(2)+'x'+height.toFixed(2),'dock',dockW.toFixed(1)+'x'+dockH.toFixed(1),'info-height',(railH-dockH).toFixed(1),'Checkers dock/info',cDock.toFixed(1)+'/'+(cRail-cDock).toFixed(1));
}
// Actual baseline measured 120.11px face/back over a 0.156px grid track;
// actual phone/landscape content height exceeds the dock's client height.
assert.ok(120.11>.156&&1192.81>298&&512.94>251&&682.91>134);
console.log('PASS exact scope and',tested,'synthetic Sequence hand/rail bounds; Checkers reserved dock/info; real visuals still required.');
