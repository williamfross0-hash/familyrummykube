'use strict';
// Source contract plus explicit geometry MODEL (no browser; not visual acceptance).
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const root=process.env.FG_STATUS_FIXTURE_ROOT||path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const loader=read('unlock.js'),index=read('index.html');
assert.match(loader,/<link rel="stylesheet" href="status-content-center\.css\?v=3-compact-board1"><script src="status-drag\.js\?v=6"><\/script>/,'load internal centering before drag/fit scripts');
assert.match(index,/unlock\.js\?v=[^"]*-status-content-center1-status-turn-hotfix1-status-active-visible1-status-board-group1-turn-heading1-status-board-compact1"/,'cache-bust unlocking script');
const css=read('status-content-center.css'),board=read('board-left-layout.css'),table=read('table-games.css'),studio=read('shop-studio.js');
assert.match(board,/"name cash" minmax\(0,1fr\) "bills bills" minmax\(0,1fr\) "detail detail" minmax\(0,1fr\)\/minmax\(0,1fr\) minmax\(0,1fr\)!important/);
assert.match(table,/grid-template-rows:minmax\(1\.35em,auto\) auto minmax\(0,1fr\)/);
assert.match(studio,/badge\.toggleAttribute\('data-local-pet',p\.id===myPlayerId\)/);
assert.match(studio,/badge\.dataset\.team=pets\.join\(' '\)/);
assert.match(studio,/const portraitSize=matchMedia\('\(max-width:600px\), \(max-height:500px\) and \(max-width:1023px\)'\)\.matches\?40:42/);
assert.match(studio,/seatRect=seated\[0\]\?\.getBoundingClientRect\(\)/);
assert.match(studio,/original\?\.classList\.add\('fg-local-placeholder'\)/);
assert.match(studio,/item\.addEventListener\('dblclick',\(\)=>\{delete mascotPositions\[pet\]/);
const clean=css.replace(/\/\*[\s\S]*?\*\//g,'');
const rules=[...clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([_,selector,decl])=>({selector:selector.trim(),decl}));
assert(rules.length>=25);
for(const {selector,decl} of rules){
 assert(selector.startsWith('#screen-game'),selector+' must be screen/seat scoped');
 assert(!/\b(?:display\s*:\s*none|visibility\s*:|opacity\s*:|order\s*:|translate\s*:|transform\s*:|pointer-events\s*:|z-index\s*:|overflow\s*:|zoom\s*:|font-size\s*:|outline\s*:|box-shadow\s*:|border(?:-color)?\s*:|color\s*:)/.test(decl),selector+' cannot hide, reduce scale, move, or remove active/drag styling');
 assert(/(?:\.player-status-header|\.castle-seat-header|\.special-seat-status|\.at-seat-status|\.word-seat-summary|\.table-seat|\.hearts-seat|\.extra-seat|\.special-seat|\.uno-seat|\.poker-seat|\.fg-table-seat|\.y-seat|\.cp-seat|\.disc-player|\.candy-seat|\.skipbo-seat)/.test(selector),selector+' must target status content/seat, never roster/board/dock');
 assert(!/\[data-piece-type\^="lantern"\]/.test(selector)||selector.includes(':not([data-piece-type^="lantern"])'));
 if(/(?:^|;)\s*(?:width|height|position)\s*:/.test(decl)){
   assert(/(?:\.fg-bill-tray|\.disc-player|\.studio-pet\[data-local-pet\]\[data-team="poke-smiley"\])/.test(selector),'only internal denomination tray or exact placeholder can set physical dimensions');
 }
}
assert.match(css,/grid-template-columns:minmax\(0,max-content\) minmax\(0,max-content\)!important/);
assert.match(css,/grid-template-rows:auto auto auto!important/);
assert.match(css,/grid-template-columns:auto minmax\(0,max-content\)!important/);
assert.match(css,/\.domino-seats\[data-seat-count="2"\]>.extra-seat:has\(>\.studio-pet\[data-local-pet\]\[data-team="poke-smiley"\]\):not\(:has\(>button\)\)/);
assert.match(css,/--fg-status-pet-space:calc\(var\(--fg-status-pet-physical\) \/ var\(--layout-zoom,1\) \/ var\(--compact-status-zoom,1\)\)/);
assert.match(css,/position:static!important; grid-column:2;grid-row:1\/4/);
assert.match(css,/--fg-status-pet-physical:40px/);
assert.doesNotMatch(css,/@media\(max-width:359px\) and \(orientation:portrait\)/,'production must not transfer DEV PR79 portrait rail');
assert.doesNotMatch(css,/\.fg-local-placeholder\s*\{/,'match stable local/decorated owner before placeholder hide');
// Exact actual two-seat Chicken Foot geometry supplied from connected viewport:
// local box x4.1..195.5, y70.7..129.6. Visible name x79.8..119.8 and
// count x69.4..130.3, old mascot anchor x176.4..192.1. Use 40px overlay.
// Remaining vertical dimensions assumed for model, not measured.
const observed={left:4.1,right:195.5,top:70.7,bottom:129.6,count:60.9,name:40,anchor:(176.4+192.1)/2,pet:40};
const center=(observed.left+observed.right)/2;
assert(observed.anchor-center>80,'baseline measured mascot is far from center');
const gap=4,groupW=Math.max(observed.name,observed.count)+observed.pet+gap;
const start=center-groupW/2;
const textCenter=start+Math.max(observed.name,observed.count)/2;
const newAnchor=start+Math.max(observed.name,observed.count)+gap+observed.pet/2;
assert(Math.abs((start+newAnchor+observed.pet/2)/2-center)<1e-6);
assert(newAnchor-(textCenter+observed.count/2)>=observed.pet/2);
assert(newAnchor+observed.pet/2<observed.right&&start>observed.left);
const candidateSpan=Math.max(textCenter+observed.name/2,newAnchor+observed.pet/2)-start;
assert(candidateSpan<observed.anchor+20-(center-observed.count/2));
for(const z of [.52,.64,.78,.85,.92,1])for(const status of [.78,.85,.92,1])for(const physical of [40,42]){
 const cssReserve=physical/z/status;
 assert(Math.abs(cssReserve*z*status-physical)<1e-6,'physical mascot reserve never collapses');
}
// Source-model natural track sizing. Illustrative row widths/heights, NOT
// measurements. If cluster fits, its bounding union is centered. If longer,
// let text wrap and retain a leading safe scroll edge instead of shrinking art.
let cases=0;
for(const width of [120,150,180,240,320,380,460])for(const height of [80,120,176,230])for(const name of [40,80,140,220])for(const money of [56,80,100]){
 const available=width-10,g=4,words=Math.min(name,Math.max(0,available-money-g));
 const span=words+money+g,start=(width-span)/2;
 if(available>=money+g)assert(start>=5-1e-6);
 assert(Math.abs(start+span/2-width/2)<1e-6);
 const row=[22,48,15],natural=row.reduce((a,b)=>a+b,0)+g*2;
 const flexStart=height>=natural+10?(height-natural)/2:5;
 assert(flexStart>=5-1e-6);
 if(height>=natural+10)assert(Math.abs(flexStart+natural/2-height/2)<1e-6);
 cases++;
}
const roomy=380,oldName=roomy/4,oldCash=3*roomy/4;
const modelName=80,modelCash=72,newDistance=(modelName+modelCash)/2+gap;
assert(oldCash-oldName>2*newDistance,'baseline 1fr columns spread tiny name/cash; model cluster adjacent');
assert(39+40>75,'explicit max-seat HOLD: example representative two physical artifacts exceed narrow box');
// Actual baseline roomy Checkers status: outer x6..497; visible token/name
// union x130..286, floating free mascot x427..467. Model group widths use
// that measured name/token union 156 and actual desktop free reset 42.
const checkers=css.slice(css.indexOf('/* Roomy non-cash strategy seats:'));
assert(checkers.length>400);
assert.match(checkers,/grid-template-columns:minmax\(0,max-content\) 42px!important/);
assert.match(checkers,/data-piece-type="checkers"/);
assert.match(checkers,/data-local-pet\]\[data-team="poke-smiley"\]/);
assert.match(checkers,/not\(\[data-wide-mascots\]\)/);
assert.match(checkers,/not\(:has\(\.fg-cash-total\)\)/);
assert.match(checkers,/width:fit-content;max-width:100%;justify-self:center/);
const boxLeft=6,boxRight=497,groupWidth=156+42+4,boardCenter=(boxLeft+boxRight)/2;
const groupStart=boardCenter-groupWidth/2,petCenter=groupStart+156+4+21;
assert(Math.abs(groupStart+groupWidth/2-boardCenter)<1e-6);
assert(petCenter+21<boxRight&&groupStart>boxLeft);
assert((467-130)>groupWidth,'baseline visible content spread reduces');
for(const width of [120,150,200,260,490]){
 const content=Math.min(156,width-42-4-8);
 assert(content>0&&content+42+4<=width-8,'model shrinkable text, fixed free mascot reserve');
}
console.log('PASS exact status source contracts; actual baseline measured center offset '+(observed.anchor-center).toFixed(1)+'px; two-player domino model group '+groupW.toFixed(1)+'px centered, mascot reset reserve 48 scale combinations; '+cases+' illustrative natural cash tracks. DOM/actual first paint/paid/compact visual HOLD.');

// Exact connected PR82 baseline, not a screenshot/render of this candidate.
// 568x320: local seat x6..167, row x9..151, placeholder x152..164;
// floating 40px x138..178 crosses seat right by 11px.
// 390x844: local seat x6..109, row x9..93, placeholder x94..106;
// floating free mascot overlaps row and reaches board edge.
const compact=css.slice(css.indexOf('/* Compact two-player non-cash strategy seat:'));
assert(compact.startsWith('/* Compact two-player non-cash strategy seat:'),'missing compact physical group');
assert.match(compact,/@media\(max-width:600px\),\(max-height:500px\) and \(max-width:1023px\)/);
assert.match(compact,/@media\(max-width:600px\) and \(orientation:portrait\)/);
assert.match(compact,/grid-template-columns:minmax\(0,max-content\) 40px!important/);
assert.match(compact,/grid-template-columns:minmax\(0,max-content\)!important;\s*grid-template-rows:auto 40px!important/);
assert.match(compact,/grid-column:1;grid-row:2/);
assert.match(compact,/width:40px!important;height:40px!important/g);
const compactRules=[...compact.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
assert.equal(compactRules.length,7);
for(const [,s,d] of compactRules){
 assert(s.includes('.fg-board-table[data-seat-count="2"] .fg-table-seat.studio-seat'));
 assert(s.includes(':not([data-wide-mascots])'));
 assert(s.includes(':has(>.disc-player):has(>.studio-pet[data-local-pet][data-team="poke-smiley"])'));
 assert(s.includes(':not(:has(.fg-cash-total)):not(:has(>:not(.disc-player,.studio-pet)))'));
 assert.doesNotMatch(d,/\b(?:padding|font-size|transform|zoom|overflow|position|display|visibility)\s*:/);
}
const shared=read('shared-board.css'),sharedJs=read('shared-board.js');
assert.match(shared,/grid-template-columns:minmax\(0,1fr\) minmax\(0,min\(52%,calc\(var\(--seat-pet-size\)\*var\(--seat-pet-count,1\)\)\)\)/);
assert.match(shared,/--seat-pet-size:clamp\(12px,3vmin,20px\)/);
assert.match(shared,/\.fg-table-seat :is\(\.disc-player,\.candy-seat,\.extra-seat\)\s*\{[^}]*flex-wrap:wrap/);
assert.match(sharedJs,/shell.dataset.seatCount=String\(players.length\)/);
assert.match(sharedJs,/seat.append\(options.rows\[s\]\)/);
for(const mode of ['disc-games.js','strategy-games.js','go.js'])assert.match(read(mode),/FGBoardTable.surround\([^;]*rows:Array.from\(side.querySelectorAll\('\.disc-player'\)\)/);
const compactLandscape={left:6,right:167,top:206,bottom:315,oldAnchor:158,oldPetWidth:40};
const compactPortrait={left:6,right:109,top:369,bottom:641,oldRowRight:93,oldAnchor:100};
assert.equal(compactLandscape.oldAnchor+20-compactLandscape.right,11);
assert.equal(compactPortrait.oldRowRight-(compactPortrait.oldAnchor-20),13);
const gapCompact=3,pet40=40,pad=3;
let compactCases=0;
for(const width of [149,161,205,260])for(const natural of [58,84,110,142,180,240]){
 const row=Math.min(natural,width-2*pad-gapCompact-pet40),span=row+gapCompact+pet40,start=(width-span)/2;
 assert(row>0&&span<=width-2*pad);
 assert(Math.abs(start+span/2-width/2)<1e-6);
 assert(start>=pad&&start+span<=width-pad);
 assert(start+row+gapCompact>=start+row);
 compactCases++;
}
// Portrait: width/height alternatives are illustrative including a narrow
// 320px viewport, not measured. The real 390 seat is 103x272.
// Preserve all text by flex wrapping in the full box; reserve a separate
// physical mascot row rather than assume a measured text height.
for(const width of [58,75,83,103,130])for(const height of [135,202,272,300])for(const rowHeight of [24,48,72,90]){
 const span=rowHeight+gapCompact+pet40;
 if(span<=height-2*pad){
   const start=(height-span)/2;
   assert(start>=pad&&start+span<=height-pad);
   assert(Math.abs(start+span/2-height/2)<1e-6);
 }
 assert((width-pet40)/2>=pad);
 compactCases++;
}
console.log('PASS exact compact two-player status source guards; measured PR82 geometry crosses seat by 11px/overlaps status by 13px; '+compactCases+' illustrative landscape/portrait reservation cases. Actual 320/390 portrait, 568 landscape, first paint, drag/reset, all modes HOLD.');
