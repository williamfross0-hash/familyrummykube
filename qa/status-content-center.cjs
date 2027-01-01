'use strict';
// Source contract plus explicit geometry MODEL (no browser; not visual acceptance).
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const root=process.env.FG_STATUS_FIXTURE_ROOT||path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const loader=read('unlock.js'),index=read('index.html');
assert.match(loader,/<link rel="stylesheet" href="status-content-center\.css\?v=5-uno-portrait1"><script src="status-drag\.js\?v=9-native-zoom-reset1-menu-null1-seat-turn2-rummy-fixed1"><\/script>/,'load internal centering before drag/fit scripts');
assert.match(index,/unlock\.js\?v=[^"]*-status-content-center1-status-turn-hotfix1-status-active-visible1-status-board-group1-turn-heading1-status-board-compact1-status-cash-compact1-status-uno-portrait1-status-native-zoom1-cash-status-compact9-sheet5"/,'cache-bust unlocking script');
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
 if(selector.includes('.fg-seat-list')){assert(selector.includes('[data-piece-type="life"]')&&selector.includes('[data-seat-count="2"]'));assert.match(decl,/grid-template-rows:repeat\(2,min\(48%,clamp\(138px,26dvh,168px\)\)\)!important/);continue;}
 assert(/(?:\.player-status-header|\.castle-seat-header|\.special-seat-status|\.at-seat-status|\.word-seat-summary|\.table-seat|\.hearts-seat|\.extra-seat|\.special-seat|\.uno-seat|\.poker-seat|\.fg-table-seat|\.y-seat|\.cp-seat|\.disc-player|\.candy-seat|\.skipbo-seat)/.test(selector),selector+' must target status content/seat, never roster/board/dock');
 assert(!/\[data-piece-type\^="lantern"\]/.test(selector)||selector.includes(':not([data-piece-type^="lantern"])'));
 if(/(?:^|;)\s*(?:width|height|position)\s*:/.test(decl)){
   assert(/(?:\.fg-bill-tray|\.fg-seat-name|\.disc-player|\.studio-pet\[data-local-pet\]\[data-team="poke-smiley"\])/.test(selector),'only internal denomination tray or exact placeholder can set physical dimensions');
 }
}
assert.match(css,/grid-template-columns:minmax\(0,max-content\) minmax\(0,max-content\)!important/);
assert.match(css,/grid-template-rows:auto auto auto!important/);
assert.match(css,/grid-template-columns:auto minmax\(0,max-content\)!important/);
assert.match(css,/\.domino-seats\[data-seat-count="2"\]>.extra-seat:has\(>\.studio-pet\[data-local-pet\]\[data-team="poke-smiley"\]\):not\(:has\(>button\)\)/);
assert.match(css,/--fg-status-pet-space:calc\(var\(--fg-status-pet-physical\) \/ var\(--layout-zoom,1\) \/ var\(--compact-status-zoom,1\)\)/);
assert.match(css,/position:static!important; grid-column:2;grid-row:1\/4/);
assert.match(css,/--fg-status-pet-physical:40px/);
assert.match(css,/@media\(max-width:359px\) and \(orientation:portrait\)/);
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
const compact=css.slice(css.indexOf('/* Compact two-player non-cash strategy seat:'),css.indexOf('/* Compact two-seat cash grouping.'));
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

// Compact cash source guard and physical geometry model: the only outer
// change is the equal Life two-seat slot where spare rail height exists.
const cash=css.slice(css.indexOf('/* Compact two-seat cash grouping.'),css.indexOf('/* UNO phone portrait:'));
assert(cash.startsWith('/* Compact two-seat cash grouping.'));
assert.match(cash,/grid-template:"name pet" auto "cash pet" auto "detail pet" auto\/minmax\(0,max-content\) var\(--fg-cash-pet-space\)!important/);
assert.match(cash,/grid-template:"name" auto "cash" auto "detail" auto "pet" var\(--fg-cash-pet-space\)\/minmax\(0,max-content\)!important/);
assert.match(cash,/--fg-cash-pet-physical:42px/);
assert.match(cash,/--fg-cash-pet-physical:40px/);
assert.match(cash,/--fg-cash-pet-space:calc\(var\(--fg-cash-pet-physical\) \/ var\(--fg-display-scale,1\)\)/);
assert.match(cash,/\.studio-pet\[data-local-pet\]\[data-team="poke-smiley"\]>\.seat-portrait/);
assert.match(cash,/width:var\(--fg-cash-pet-space\)!important;height:var\(--fg-cash-pet-space\)!important/g);
const cashRules=[...cash.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
assert.equal(cashRules.length,13);
for(const [,selector,decl] of cashRules){
 assert(selector.includes('[data-seat-count="2"]')&&selector.includes(':not([data-wide-mascots])'));
 if(selector.includes('.fg-seat-list')){
  assert(selector.includes('[data-piece-type="life"]'));
  assert.match(decl,/grid-template-rows:repeat\(2,min\(48%,clamp\(138px,26dvh,168px\)\)\)!important/);
 }else{
  assert(selector.includes('[data-piece-type="monopoly"]')&&selector.includes('[data-piece-type="life"]'));
  assert(selector.includes(':has(>.fg-cash-total)'));
  assert(selector.includes('[data-local-pet][data-team="poke-smiley"]'));
 }
}
const oldLifeSeat={h:95,client:93,scroll:101,rail:471};
assert(oldLifeSeat.scroll>oldLifeSeat.client);
const modeledNewSeat=Math.min(.48*oldLifeSeat.rail,Math.max(138,Math.min(168,568*.26)));
const modeledLateDetails=132; // from prior Rig174 candidate model, not live measurement
assert(modeledNewSeat>modeledLateDetails&&2*modeledNewSeat<oldLifeSeat.rail);
let cashCompactCases=0;
for(const side of [84,103,125,161,205,260])for(const pet of [40,42])for(const zoom of [.667,.8,1]){
 // The model assumes CSS layout width side/zoom; actual geometry still gated.
 const cssPet=pet/zoom;
 assert(Math.abs(cssPet*zoom-pet)<1e-7);
 // On a narrow portrait stack, cash/name/detail use the whole width of the box.
 assert(side-pet>=2*3);
 // Landscape computes an intrinsic text track adjacent to the existing mascot.
 const content=Math.min(160,side-pet-4-6),span=content+4+pet;
 assert(content>0&&span<=side-6);
 assert(Math.abs((side-span)/2+span/2-side/2)<1e-7);
 cashCompactCases++;
}
console.log('PASS compact cash source/geometry model '+cashCompactCases+' size/zoom combinations; Life old 95px/equal modeled '+modeledNewSeat.toFixed(2)+'px. Actual late details, landscape long text, 3–8-seat/paid/wide/first paint remain HOLD.');

// Actual 320x568 UNO8 source geometry: local 310x41; stretched first track
// 277px +26px; header 92.47x26, score23.75x10, float 40x40 x279..319.
// The candidate preserves portrait roster zoom:1 and actual physical deck.
// Model only, not visual acceptance.
const uno=css.slice(css.indexOf('/* UNO phone portrait:'));
assert(uno.startsWith('/* UNO phone portrait:'));
assert.match(uno,/grid-template-columns:minmax\(0,max-content\) 40px!important/);
assert.match(uno,/grid-template-rows:auto auto!important/);
assert.match(uno,/grid-column:2;grid-row:1\/3/);
assert.match(uno,/margin:-\.55px 0!important/);
assert.match(uno,/width:40px!important;height:40px!important/g);
assert.match(read('specialty-cards.css'),/@media \(max-width:475px\) and \(orientation:portrait\)[\s\S]*?#table-seats\{\s*zoom:1!important/);
const unoRules=[...uno.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
assert.equal(unoRules.length,5);
for(const [,selector,decl] of unoRules){
 assert(selector.includes('[data-piece-type="uno"]')&&selector.includes(':not([data-wide-mascots])')&&selector.includes('#table-seats>.table-seat'));
 assert(selector.includes('[data-fg-seat-local]'));
 assert(selector.includes(':has(>.studio-pet[data-local-pet][data-team="poke-smiley"])'));
 assert.doesNotMatch(decl,/(?:overflow|display|visibility|font-size|transform|zoom)\s*:/);
}
const observedUno={x:5,y:190,w:310,h:41,header:[100.27,192,92.47,26],score:[134.63,219,23.75,10],float:[279,190.5,40,40]};
const startUno=(observedUno.w-(observedUno.header[2]+40+1))/2;
assert(startUno>3);
assert(observedUno.float[0]-(observedUno.header[0]+observedUno.header[2])>80);
const newPetX=observedUno.x+startUno+observedUno.header[2]+1;
assert(newPetX+40<observedUno.x+observedUno.w);
assert(Math.abs(observedUno.x+startUno+(observedUno.header[2]+40+1)/2-(observedUno.x+observedUno.w/2))<1e-7);
console.log('PASS UNO portrait exact source guard and measured 320x568 eight-seat baseline model: grouped physical horizontal span 133.47px vs old distant spread; actual candidate outer height/first-paint/drag/other resolutions remain HOLD.');

// Rig185 compact runtime loader and size-preservation source guards; native acceptance separate.
assert.match(loader, /<script src="status-drag\.js\?v=9-native-zoom-reset1-menu-null1-seat-turn2-rummy-fixed1"><\/script><link rel="stylesheet" href="cash-status-compact\.css\?v=9">/);
const cashCompactPort=read("cash-status-compact.css");
assert.match(cashCompactPort, /grid-template:"name pet" auto "cash pet" auto "detail pet" auto\/minmax\(0,max-content\) var\(--fg-cash-roomy-pet\)!important/);
// Retain the global physical status-size guard; V4 adds exactly three
// strictly non-status typography rules for the modal and crowded deed.
// Remove only explicitly verified declarations before re-running the original ban.
let nonStatusTypography=0;
const cashStatusGuard=cashCompactPort.replace(/([^{}]+)\{([^{}]*)\}/g,(rule,selector,decl)=>{
 if(!/\bfont-size\s*:/.test(decl))return rule;
 const clean=selector.replace(/\/\*[\s\S]*?\*\//g,'').trim();
 const modal=clean==='#screen-game > .fg-cash-action-sheet .fg-cash-action-sheet-list>button,\n#screen-game > .fg-cash-action-sheet .fg-cash-action-sheet-nav>button';
 const deedPrefix='#screen-game[data-piece-type="monopoly"]:not([data-wide-mascots]):has(.fg-board-table:is([data-seat-count="5"],[data-seat-count="6"],[data-seat-count="7"],[data-seat-count="8"])):not(:has(.fg-board-table .studio-pet:not([data-local-pet][data-team="poke-smiley"]))) ';
 const deed=clean===deedPrefix+'.estate-deed:has(.estate-occupants>span:nth-child(5))'||clean===deedPrefix+'.estate-deed:has(.estate-occupants>span:nth-child(5))>.estate-occupants>span';
 assert(modal||deed,'Unexpected status font-size change: '+clean);
 const allowed=modal?/\bfont-size:14px!important;/:/\bfont-size:10px!important;/;
 assert.match(decl,allowed);
 nonStatusTypography++;
 return selector+'{'+decl.replace(allowed,'')+'}';
});
assert.equal(nonStatusTypography,3);
const diceNoTransform=cashStatusGuard.replace(/(#screen-game\[data-piece-type="monopoly"\] \.estate-lane\.fg-cash-dice-relocated>\.estate-dice\{[^{}]*)\btransform:none;/,'$1');
assert.notEqual(diceNoTransform,cashStatusGuard,'exact non-status dice reposition guard');
assert(!/\b(?:font-size|transform|zoom|opacity|visibility|pointer-events)\s*:/.test(diceNoTransform));
assert(!/display\s*:\s*none/.test(cashCompactPort.split("/* Rig185 action-sheet V1")[0]));
assert.match(cashCompactPort,/estate-occupants[^{}]*\{[^}]*repeat\(2,minmax\(0,1fr\)\)/);
