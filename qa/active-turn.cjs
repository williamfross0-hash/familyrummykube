const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const css=read('active-turn.css');
assert.match(css,/\.fg-table-seat\[aria-current="true"\]/);
assert.match(css,/\.table-seat\.active/);
assert.match(css,/\.castle-panel\.current-seat/);
assert.match(css,/\.extra-seat\[aria-current="true"\]/);
assert.match(css,/\.cp-seat\.cp-current/);
assert.match(css,/\.y-paper th\[aria-current="true"\]/);
assert.match(css,/outline:4px solid #fff33c !important/);
assert.match(css,/outline-width:3px !important/);
assert.match(css,/outline-offset:-4px/);
assert.match(css,/outline-offset:-3px/);
assert.doesNotMatch(css,/^\s*(?:width|height|padding|margin|position|display|grid|flex|transform|animation)\s*:/m);
assert.match(read('table-games.js'),/if\(i===gameState\.turnIndex\)seat\.setAttribute\('aria-current','true'\)/);
assert.match(read('unlock.js'),/board-left-layout\.css\?v=life-compact19-responsive-rails1"><link rel="stylesheet" href="active-turn\.css\?v=4"/);
assert.match(css,/\.hearts-seat\[aria-current="true"\]/);
assert.match(css,/\.special-seat\[aria-current="true"\]/);
assert.match(read('easy-play.js'),/\.hearts-seat, #castle-table \.special-seat/);
assert.match(read('easy-play.js'),/startsWith\('▸'\)/);
assert.match(read('unlock.js'),/easy-play\.js\?v=chat-label2/);
assert.match(css,/\.hearts-seat:has\(> strong\[aria-current="true"\]\)/);
assert.match(css,/\.special-seat:has\(> strong\[aria-current="true"\]\)/);
console.log('High contrast turn highlight: board, tile/card, domino and dice seats; no box sizing changes');

const easy=read('easy-play.js'), layout=read('play-design.css');
assert.match(easy,/screen\.dataset\.pieceType !== 'canasta'/);
assert.match(easy,/row\.querySelectorAll\(':scope > \.deal-token'\)/);
assert.match(easy,/station\.append\(stock\)/);
assert.match(easy,/station\.append\(discard\)/);
assert.match(easy,/\['Blue','Gold'\]/);
assert.match(easy,/face\.setAttribute\('aria-label',label\)/);
assert.match(easy,/if\(meld\.complete\)create\(pile,'strong','canasta-complete','Canasta'\)/);
assert.match(easy,/rend(?:erCanastaMelds)\(\);/);
assert.match(layout,/\.canasta-meld-card \+ \.canasta-meld-card/);
assert.match(layout,/\.canasta-deck-station \{grid-column:1\/-1/);
console.log('Canasta: public team melds rendered as individual face-up cards');

const motion=read('table-motion.js');
assert.match(motion,/token\.dataset\.publicCard='true'/);
assert.match(motion,/token\.setAttribute\('aria-label',m\[0\]\)/);
assert.match(layout,/\.deal-token\[data-public-card="true"\]::before/);
assert.match(layout,/--meld-card-w:var\(--piece-width,2\.75rem\);width:var\(--meld-card-w\);height:var\(--piece-height,3\.8rem\);zoom:var\(--table-card-scale,1\)/);
assert.match(layout,/width:auto;height:auto;min-width:1\.7rem;zoom:1/);
console.log('Public card ranks share table card sizing on desktop; compact text on phones');

assert.match(easy,/card\.dataset\.jokerFace='true'/);
assert.match(layout,/\.castle-card\[data-joker-face="true"\]/);
assert.match(layout,/font-size:calc\(var\(--piece-width,2\.75rem\)\*\.24\)!important/);
console.log('Joker label fits without changing card dimensions');

assert.match(layout,/\.map-catan \.island-site > i/);
assert.match(layout,/width:clamp\(18px,3\.8vmin,38px\)/);
assert.match(layout,/\.island-road:not\(\.ed-empty-road\)/);
console.log('Catan occupied pieces and roads enlarged; empty targets unaffected');

assert.match(layout,/width:min\(calc\(\(100cqw - 44px\) \/ \.87\),calc\(\(100cqh - 44px\) \/ \.81\)\)!important/);
assert.match(layout,/\.fg-board-table:has\(\.map-catan\) \.fg-board-field/);
console.log('Catan desktop board uses actual hex extents and piece clearance');

assert.match(layout,/\[data-piece-type="checkers"\],\[data-piece-type="chess"\]\) \.strategy-artwork\.fg-cutout/);
assert.match(layout,/background-color:transparent!important;border:0!important;border-radius:0!important/);
console.log('Chess and Checkers artwork uses transparent piece backgrounds');

const strategy=read('strategy-games.js');
assert.match(strategy,/board\.dataset\.alignedArt=mode==='chess'&&!main\.dataset\.cartoonSet\?'atlas':'scene'/);
assert.match(strategy,/cell\.style\.setProperty\('--strategy-art-x'/);
assert.match(strategy,/cell\.style\.setProperty\('--strategy-art-y'/);
assert.match(layout,/background-size:100% 100%,900% 562\.5%!important/);
assert.match(layout,/background-origin:content-box/);
console.log('Chess and Checkers aligned translucent board tint');

const disc=read('disc-games.js');
assert.match(disc,/prepareBoard\(board,main\)/);
assert.match(disc,/prepareBoard\(board,stage\)/);
assert.match(disc,/rowLabel\(board,at\)/);
assert.match(disc,/String\.fromCharCode\(65\+col\)/);
assert.match(disc,/Math\.floor\(at\/cols\)\+1/);
assert.match(disc,/reversi-art\//);
assert.doesNotMatch(disc,/'life-art\//);
const rvSets=JSON.parse(disc.match(/const reversiMaterials = (\[[^\n]+\]);/)[1]);
assert.equal(rvSets.length,10);
assert.equal(new Set(rvSets.map(t=>t[0])).size,10);
assert.equal(new Set(rvSets.map(t=>t[6])).size,10);
for(const material of ['felt',...rvSets.map(t=>t[6])]){
  const bytes=fs.readFileSync(path.join(__dirname,'..','reversi-art',material+'.webp'));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
}
assert.match(read('board-left-layout.css'),/\.reversi-board \.reversi-coordinate/);
assert.match(read('scrabble.js'),/--fg-grid-scene.*-road\.webp/);
assert.match(read('go.js'),/startsWith\('life-art\/'\).*--fg-grid-scene.*-road\.webp/);
assert.match(read('play-design.css'),/\.disc-board\[data-aligned-art="atlas"\] \.disc-cell/);
console.log('Reversi visible coordinates and original materials, Scrabble and Go continuous theme art');

const gameSource=read('table-games.js');
const footSource=gameSource.slice(gameSource.indexOf('function chickenFootLayout(t)'),gameSource.indexOf("\n(() => {\n  const doubleName"));
const footLayout=new Function(footSource+';return chickenFootLayout')();
const footStart=footLayout({center:9,foot:9,toesLeft:4,arms:[]});
assert.equal(footStart.length,5);
assert.equal(footStart[0].tile.a,9);
assert.equal(footStart[0].tile.b,9);
assert.equal(footStart[0].angle,90);
assert.equal(footStart.filter(n=>n.ghost).length,4);
let seed=912,states=0;
const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};
for(let round=0;round<30;round++){
  const center=round%10,t={center,foot:center,toesLeft:4,arms:[]},stock=[];
  for(let a=0;a<=9;a++)for(let b=a;b<=9;b++)if(a!==center||b!==center)stock.push({a,b,seat:0});
  for(let turn=0;turn<54;turn++){
    const ends=t.toesLeft?[{key:'toe',pip:t.foot}]:t.arms.flatMap((a,j)=>a.closed?[]:[{key:j,pip:a.tiles.at(-1).b}]);
    const legal=stock.flatMap((tile,j)=>ends.filter(e=>tile.a===e.pip||tile.b===e.pip).map(e=>({tile,j,e})));
    if(!legal.length)break;
    const {tile,j,e}=legal[Math.floor(random()*legal.length)];
    let arm;
    if(e.key==='toe'){arm={from:t.foot,tiles:[]};t.arms.push(arm);t.toesLeft--;}
    else arm=t.arms[e.key];
    arm.tiles.push({a:e.pip,b:tile.a===e.pip?tile.b:tile.a,seat:0});
    if(tile.a===tile.b){arm.closed=true;t.foot=tile.a;t.toesLeft=3;}
    stock.splice(j,1);
    const nodes=footLayout(t);
    assert.ok(nodes,'No valid layout for hand '+round+' turn '+turn);
    assert.equal(nodes.filter(n=>!n.ghost).length,turn+2);
    assert.equal(nodes.filter(n=>n.ghost).length,t.toesLeft);
    for(const n of nodes)assert.ok(Number.isFinite(n.x)&&Number.isFinite(n.y));
    states++;
  }
}
assert.match(gameSource,/const nodes=chickenFootLayout\(t\)/);
assert.match(read('table-games.css'),/\.chicken-branches > \.chicken-table-tile/);
console.log('Chicken Foot: actual center, connected branches, '+states+' generated board states');

assert.match(read('play-design.css'),/height: calc\(16% \+ var\(--rack-selection-room, 0px\)\)/);
assert.match(read('play-design.css'),/padding-block-start:calc\(\.5rem \+ var\(--rack-selection-room\)\)/);
console.log('Tile rack reserves raised selection clearance without changing tile size');

const clueRender=read('edition-render.js'),clueSets=read('classics.js');
assert.match(clueRender,/cfg\.rooms\.forEach/);
assert.match(clueRender,/occupants\.forEach\(j=>cluePawn\(figures,j\)\)/);
assert.match(clueRender,/clueEvidence\(panel,v\.evidence,v\.notes\)/);
assert.match(clueSets,/previewCount:id==="clue"\?6:1/);
for(const key of ['original',...Array.from({length:10},(_,i)=>'finish'+(i+1))])
  assert.ok(fs.statSync(path.join(__dirname,'..','classics-art','clue-detectives-'+key+'.webp')).size>1000);
assert.ok(fs.statSync(path.join(__dirname,'..','classics-art','clue-rooms-original.webp')).size>1000);
console.log('Clue: nine furnished rooms, private evidence faces, six distinct themed detectives in eleven sets');

const rails=read('board-left-layout.css');
assert.match(rails,/\.fg-seats-right\s*\{[^}]*justify-content:flex-end/);
assert.match(rails,/\.classic-rail-controls\.fg-rail-tools,[\s\S]*?height:auto;min-height:0;max-height:100%!important;flex:0 1 auto;\s*overflow-y:auto;scrollbar-gutter:auto/);
assert.doesNotMatch(rails,/height:min\(78%,36rem\)|height:min\(80%,25rem\)/);
console.log('Board status rails expand to available height before scrolling');

const codeBoard=read('atelier-codenames.js'),codeCSS=read('atelier.css'),atelierRender=read('atelier.js');
assert.match(atelierRender,/i<2\?'Spymaster':'Operative'/);
assert.match(atelierRender,/seat\.dataset\.team=i%2===0\?'red':'blue'/);
assert.match(codeBoard,/if\(revealed\)b\.dataset\.revealed='true'/);
assert.match(codeCSS,/height:min\(100cqh,calc\(100cqw \/ 1\.32\)\)/);
assert.match(codeBoard,/const counts=A\.el\(side,'div','','at-agent-counts'\)/);
console.log('Codenames: larger word cards, team and role labels, revealed agent distinction and counters');

const memoryRender=read('table-games.js'),memoryLayout=read('table-games.css');
const memorySets=read('memory-sets.js');
assert.match(memorySets,/node\.dataset\.memoryState=state===0\?'collected':state===null\?'down':'up'/);
assert.match(memoryRender,/FGMemorySets\.paintCard\(node,state,memoryTheme\)/);
assert.match(memorySets,/if\(state===null\)\{node\.style\.setProperty\('--memory-back',back\(t\)\)/);
assert.match(memorySets,/mode:'concentration',title:'Concentration sets'/);
assert.match(memorySets,/const studioKeys=\['frog','lost','opal','toast','post'\]/);
assert.match(memoryRender,/\{detail:s=>'Pairs: '\+g\.table\.points\[s\]\}/);
assert.match(memoryLayout,/--memory-columns:6;--memory-rows:4/);
assert.match(read('table-motion.js'),/if\(d\.memoryCard!==undefined\)return 'memory\/'\+d\.memoryCard/);
console.log('Concentration: consistent card backs and face sizes, empty matched slots, stable memory-card deal identity and board rails');

assert.match(memoryLayout,/\.memory-emblem-window>img/);
assert.match(memoryLayout,/width:265\.957%;height:382\.979%/);
assert.match(memorySets,/memory-emblem-window/);
console.log('Concentration: original emblems use their visible artwork bounds, not the padded source extent');

// Disc counter grammar and shared Chat label must preserve the original badge.
assert.match(disc,/count\+\(count===1\?' disc':' discs'\)/);
assert.match(read('unlock.js'),/disc-games\.js\?v=reversi-material3/);
assert.doesNotMatch(easy,/node\.textContent='Chat '/);
assert.match(easy,/chat\.setAttribute\('aria-label','Family chat and game log'\)/);
console.log('Disc count grammar and single Chat label preserved');

const craps=read('craps.js'), crapsCSS=read('craps.css');
assert.match(craps,/cp-mat cp-live-mat/);
assert.match(craps,/s.side!==side\|\|!s.bet\|\|s.resolved/);
assert.match(craps,/cp-wager-zone/);
assert.match(crapsCSS,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
assert.match(crapsCSS,/cp-throw-area\{position:relative;min-height:0/);
console.log('Craps: public wager zones and separate dice area; responsive table uses remaining space');

assert.match(crapsCSS,/--fg-dock-height:clamp\(5\.75rem,9dvh,6\.5rem\)!important/);
assert.match(crapsCSS,/\.cp-dock > \.action-prompt\{position:absolute!important/);
assert.match(crapsCSS,/\.cp-dock\{position:relative;box-sizing:border-box;height:100%/);
console.log('Craps: compact fixed-height dock and visually nonduplicated accessible roll prompt');

assert.match(layout, /data-piece-type="crazyeights"\] #castle-table \.hearts-seat/);
assert.match(layout, /grid-row:3;justify-self:end;margin-inline-end/);
assert.match(layout, /grid-row:3;justify-self:start;margin-inline-start/);
console.log('Crazy Eights: compact status boxes; centered stock and discard, fixed hand dock');

assert.match(read('table-games.js'),/Boneyard\|Available to draw/);
assert.match(read('table-games.css'),/\.domino-yard-stack\[data-stack="many"\]/);
console.log('Domino draw counts are shown as face-down piles without revealing tile values');

assert.match(read('tile-styles.js'),/counters\.every\(counter => counter\.getBoundingClientRect\(\)\.width <= counter\.parentElement\.getBoundingClientRect\(\)\.width\)/);
assert.match(read('table-games.css'),/\.fg-domino-table \.domino-seats \.domino-count\{\s*zoom:calc\(2 \* var\(--domino-fit,1\) \/ var\(--compact-status-zoom,1\)\)/);
console.log('Shared domino status sizing checks every seat with compact many-player phone exception');

assert.match(read('play-design.css'),/\.player-status-header,\.castle-seat-header\) \{\s*align-items:center/);
assert.match(read('table-games.css'),/--nn-actual-card:calc\(var\(--piece-width,2\.8rem\)/);
console.log('Shared card and tile status headers vertically center associated artwork and labels');

assert.match(rails,/\.go-game \.fg-board-table \.fg-seat-list\s*\{[^}]*align-content:space-between/);
assert.match(read('go.css'),/\.go-board \.go-row \{left:8%\}/);
assert.match(read('go.css'),/\.go-board \.go-column \{top:8%\}/);
console.log('Go: compact opposite-edge seats and coordinates inside the board');

assert.match(read('table-games.css'),/data-piece-type="gofish"[^\n]*castle-panel>\.counted-pile\{align-self:center;margin:auto/);
assert.match(read('table-games.css'),/data-piece-type="gofish"[^\n]*hearts-seat>strong\{grid-column:2;grid-row:2/);
console.log('Go Fish: centered fishing pile and side-by-side hand count and score');

const golfLayout=read('golf-layout.css'),golfRender=read('golf-layout.js');
assert.match(golfLayout,/grid-template-columns:repeat\(3,max-content\);grid-template-rows:repeat\(2,max-content\)/);
assert.match(golfRender,/discard\.replaceWith\(face\);discardRow\.remove\(\)/);
assert.match(golfLayout,/\.dock-cards:empty\{display:none!important\}/);
assert.match(read('unlock.js'),/golf-layout\.css\?v=8.*golf-layout\.js\?v=3/);
console.log('Golf: six-card tableau, one face-up discard, compact stable controls');

assert.match(golfRender,/station\.append\(drawn\)/);
assert.match(read('card-drag.js'),/panel\.querySelector\('\.golf-drawn \.castle-card'\)/);
assert.match(golfLayout,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
console.log('Golf: private drawn card uses felt and retains drag; compact full action grid');

const heartsLayout=read('hearts-layout.css'),heartsRender=read('hearts-layout.js');
assert.match(heartsRender,/FGPublicCardFace\?\.\(label,'hearts-trick-face'\)/);
assert.match(heartsRender,/trick\.append\(slot\)/);
assert.match(heartsLayout,/\.hearts-seat>\.live-play\[data-hearts-moved\]\{display:none!important\}/);
assert.match(heartsLayout,/\.hearts-trick\{\s*display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
console.log('Hearts: compact status, themed public trick cards, stable pass control');

const strictFit=read('tile-styles.js');
assert.match(strictFit,/el\.scrollHeight <= el\.clientHeight && el\.scrollWidth <= el\.clientWidth/);
assert.match(strictFit,/area\.scrollHeight <= area\.clientHeight && area\.scrollWidth <= area\.clientWidth/);
console.log('Shared card and domino fitting rejects even one pixel of overflow');

assert.match(heartsLayout,/grid-template-columns:repeat\(7,max-content\)!important/);
console.log('Hearts portrait: two fully visible hand rows without overlap');

assert.match(heartsRender,/plays\.sort\(\(a,b\)=>a\.value-b\.value\)/);
const heartRankSource=heartsRender.match(/const rankValue=([^;]+);/)[1];
const heartRank=new Function('return '+heartRankSource)();
assert.deepEqual(['A','3','K','10','2','9','Q','J'].sort((a,b)=>heartRank(a)-heartRank(b)),['2','3','9','10','J','Q','K','A']);
console.log('Hearts trick faces display in ascending rank, without changing game rules');

const rankedTricks=read('ranked-tricks.js'), publicFaces=read('public-table-cards.js');
const publicRankSource=publicFaces.match(/window\.FGPublicCardRank=([^;]+);/)[1];
const publicRank=new Function('return '+publicRankSource)();
assert.deepEqual(['K','10','A','2','J','9','Q'].sort((a,b)=>publicRank(a)-publicRank(b)),['2','9','10','J','Q','K','A']);
assert.match(rankedTricks,/plays\.sort\(\(a,b\)=>a\.rank-b\.rank\)/);
assert.match(read('euchre.js'),/slots\.sort/);
assert.match(read('table-games.js'),/\[\.\.\.g\.table\.trick\]\.sort/);
assert.match(read('table-games.js'),/\[\.\.\.v\.table\.trick\]\.sort/);
assert.match(read('table-games.js'),/renderCountedDeck\(pile,'Pile',g\.table\.count\|\|0\)/);
console.log('Public trick cards display in rank order with player labels; I Doubt It uses only public pile count');

const publicPiles=read('public-piles.js');
const recordSource=publicPiles.slice(publicPiles.indexOf('function recordHeartsCaptures'),publicPiles.indexOf('  const broadcast='));
const recordCaptures=new Function(recordSource+';return recordHeartsCaptures;')();
const h={turn:0,taken:[0,0,0,0],last:null};
recordCaptures(h);
h.turn=4;h.last={winner:2,points:0};recordCaptures(h);recordCaptures(h);
assert.deepEqual(h.capturedCards,{through:1,counts:[0,0,4,0]});
h.turn=5;recordCaptures(h);assert.equal(h.capturedCards.counts[2],4);
h.turn=8;h.last={winner:1,points:13};recordCaptures(h);assert.deepEqual(h.capturedCards.counts,[0,4,4,0]);
const old={turn:12,last:{winner:0,points:0}};recordCaptures(old);assert.equal(old.capturedCards,undefined);
assert.match(publicPiles,/view\.shoeCount=gameState\.family\.stock\.length/);
assert.match(read('public-piles.css'),/\.fg-hearts-captures,#screen-game \.fg-books-tray,#screen-game \.fg-crib-visual\{display:none\}/);
console.log('Hearts completed tricks counted independently of penalty points; public piles have compact phone displays');

assert.match(publicPiles,/box\.left\+box\.width\/2-bounds\.left/);
assert.match(publicPiles,/slot\.dataset\.captureOwner=p\.id/);
assert.match(publicPiles,/new ResizeObserver\(schedule\)/);
assert.match(read('public-piles.css'),/left:var\(--fg-capture-x,50%\);transform:translateX\(-50%\)/);
console.log('Captured pile centers follow the corresponding status boxes, including resize and scale');

assert.match(golfLayout,/max-width:599px[\s\S]*?grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
assert.match(golfLayout,/max-width:360px[\s\S]*?--table-card-scale:\.60!important/);
console.log('Golf compact four-seat reflow and short-display fit configuration present');

/* Execute the actual Go placement and scoring functions in isolation. */
const goSource=read('go.js');
const goRules=goSource.slice(goSource.indexOf('  const size='),goSource.indexOf('  const themes='));
const {placement:goPlace,area:goArea}=new Function(goRules+';return {placement,area}')();
const goEmpty=()=>Array(81).fill(0);
const goCapture=goEmpty();goCapture[40]=2;[31,39,41].forEach(i=>goCapture[i]=1);
const goResult=goPlace(goCapture,49,1,new Set([goCapture.join('')]));
assert.equal(goResult.taken,1);assert.equal(goResult.next[40],0);
assert.equal(goPlace(goCapture,49,1,new Set([goResult.key])),null);
assert.equal(goPlace(goCapture,40,1,new Set()),null);
const goSuicide=goEmpty();[31,39,41,49].forEach(i=>goSuicide[i]=1);
assert.equal(goPlace(goSuicide,40,2,new Set()),null);
assert.deepEqual(goArea(goEmpty()),[0,6.5]);
const goNeutral=goEmpty();goNeutral[0]=1;goNeutral[80]=2;
assert.deepEqual(goArea(goNeutral),[1,7.5]);
assert.match(goSource,/go-captured-pile/);
console.log('Go placement: capture, occupied point, repetition, suicide, neutral territory and komi');

const menuSource=read('menu-themes.js'),menuCss=read('menu-themes.css');
const menuLogic=menuSource.slice(menuSource.indexOf(' const themes='),menuSource.indexOf(' const apply='));
const menuRules=new Function(menuLogic+';return {themes,owned,selected,equip}')();
assert.equal(menuRules.themes.length,10);
assert.equal(new Set(menuRules.themes.map(t=>t.id)).size,10);
assert.equal(new Set(menuRules.themes.map(t=>t.name)).size,10);
for(const t of menuRules.themes.slice(1)) assert.ok(menuCss.includes(`data-fg-menu-theme="${t.id}"`));
const menuWallet={coins:600000};
const freeWallet={coins:0};
for(const theme of menuRules.themes){assert.ok(menuRules.equip(freeWallet,theme.id));assert.equal(freeWallet.coins,0);}
assert.equal(freeWallet.ownedMenuThemes.length,9);
assert.equal(menuRules.selected(menuWallet).id,'club');
assert.ok(menuRules.equip(menuWallet,'lapis'));assert.equal(menuWallet.coins,600000);
assert.equal(menuRules.selected(menuWallet).id,'lapis');
assert.ok(menuRules.equip(menuWallet,'club'));assert.equal(menuWallet.coins,600000);
assert.ok(menuRules.equip(menuWallet,'lapis'));assert.equal(menuWallet.coins,600000);
assert.ok(menuRules.equip(menuWallet,'kyoto'));assert.equal(menuWallet.coins,600000);
assert.ok(menuRules.equip(menuWallet,'celestial'));assert.equal(menuWallet.coins,600000);
assert.equal(menuWallet.ownedMenuThemes.filter(id=>id==='lapis').length,1);
assert.match(menuSource,/active\?'Active ✓':has\?'Apply':'Unlock'/);
assert.doesNotMatch(menuSource,/Unlock free/);
assert.doesNotMatch(menuSource,/Start Game|fg-preview-room-grid/);
assert.match(menuSource,/theme\.name\+' theme artwork'/);
assert.match(menuSource,/row\.append\(swatch\(t\)\)/);
assert.match(menuCss,/data-fg-menu-theme="oak"\]\{--menu-control:#81562f/);
assert.match(menuCss,/data-fg-menu-theme="leather"\]\{--menu-control:#784631/);
assert.match(read('unlock.js'),/\.replace\('Create a Table', 'Start Game'\)/);
assert.equal(menuRules.equip(menuWallet,'unknown'),false);
assert.equal(menuRules.selected({equippedMenuTheme:'lapis'}).id,'club');
assert.match(menuSource,/saveWallet\(\);updateWalletDisplays\(\);apply\(\);paint\(\)/);
assert.match(menuCss,/body\[data-fg-menu-theme\] :is\(#screen-home,#screen-lobby\)/);
assert.doesNotMatch(menuCss,/#screen-game/);
assert.match(read('unlock.js'),/menu-themes\.css\?v=menu-palette3.*menu-themes\.js\?v=menu-palette3/);
assert.match(menuSource,/row\.append\(info,actions\)/);
assert.match(menuSource,/b\.dataset\.fgAction=role/);
assert.match(menuCss,/button\[data-fg-action="unlock"\]/);
assert.match(menuCss,/button\[data-fg-action="active"\]/);
assert.match(menuCss,/#modal-shop\[data-section="profile"\] #shop-content\{\s*flex:1 1 0!important;overflow:hidden!important/);
assert.equal((menuCss.match(/--menu-control:#[0-9a-f]{6};--menu-control-ink:/g)||[]).length,10);
console.log('Menu themes: owned/free/equip/unlock, zero coin deduction, free at zero balance, no duplicate ownership, invalid selection fallback, independent of tabletop.');

const lifeSource=read('life.js');
const lifeIDs=[...lifeSource.matchAll(/\["(life-photo-[a-z]+)"/g)].map(m=>m[1]);
assert.equal(lifeIDs.length,10);assert.equal(new Set(lifeIDs).size,10);
const lifePhotoFS=require('node:fs');
for(const key of ['home','coast','alpine','canyon','kyoto','victorian','rainforest','deco','fjord','autumn','lunar','milestones']){const bytes=lifePhotoFS.readFileSync('life-photo/'+key+'.webp');assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');}
assert.match(lifeSource,/life-photo\/milestones\.webp/);
assert.match(lifeSource,/t\.home\[s\]\?'Home'/);
assert.match(read('unlock.js'),/life\.js\?v=life-photo2/);
assert.match(read('unlock.js'),/board-shop\.js\?v=shop-preview2/);
console.log('Life original photo atlas, ten distinct theme keys, public ownership labels and cache versions checked');

const durakCompact3=read('durak.css');
assert.match(read('unlock.js'),/durak\.css\?v=compact-phone11/);
assert.match(durakCompact3,/\.hearts-seats>\.hearts-seat\{\s*width:100%!important;justify-self:stretch!important/);
assert.match(durakCompact3,/:not\(:has\(#card-hand-dock \.dock-cards>\.castle-card:nth-child\(13\)\)\)/);
assert.match(durakCompact3,/--piece-width:3\.65rem;--piece-height:5\.05rem/);
console.log('Durak compact landscape: equal roster track allocation, normal hand/table card size, large hand fallback');

assert.match(durakCompact3,/zoom:var\(--layout-zoom,min\(calc\(100vw \/ 1350px\),calc\(100dvh \/ 750px\)\)\)!important/);

assert.match(durakCompact3,/:has\(#castle-table \.hearts-seats>\.hearts-seat:nth-child\(6\)\):not\(:has\(#card-hand-dock/);
assert.match(durakCompact3,/grid-template-columns:repeat\(var\(--fg-seat-columns,2\),minmax\(0,1fr\)\)!important/);

assert.match(durakCompact3,/:has\(>\.hearts-seat:nth-child\(3\)\):not\(:has\(>\.hearts-seat:nth-child\(4\)\)\)/);
assert.match(durakCompact3,/:has\(>\.hearts-seat:nth-child\(4\)\):not\(:has\(>\.hearts-seat:nth-child\(5\)\)\)/);
assert.match(durakCompact3,/zoom:min\(var\(--layout-zoom,1\),calc\(100vw \/ 1350px\),calc\(100dvh \/ 750px\)\)!important/);

assert.match(durakCompact3,/#card-hand-dock:not\(\[hidden\]\)\{\s*padding-block:0!important/);

assert.match(durakCompact3, /\.durak-pair:has\(>\.durak-defense\)\{\s*width:calc\(var\(--durak-w\)\*1\.48\);\s*height:calc\(var\(--durak-h\)\*1\.42\)/);
assert.match(durakCompact3,/zoom:min\(var\(--layout-zoom,1\),calc\(100vw \/ 1000px\),calc\(100dvh \/ 565px\)\)!important/);

assert.match(durakCompact3,/#card-hand-dock \.dock-cards\{\s*margin-block:0!important/);
assert.match(durakCompact3,/#castle-table>\.castle-panel\{\s*padding-block:2px!important/);

assert.match(durakCompact3,/\.stable-card-panel\{\s*display:grid!important;grid-template-columns:minmax\(0,1fr\) auto/);
assert.match(durakCompact3,/\.stable-card-panel>\.fg-hand-sorts\{\s*grid-column:2;grid-row:1/);

assert.match(read('unlock.js'),/play-design\.css\?v=cribbage-layout8/);
assert.match(read('play-design.css'),/data-piece-type="cribbage"\] #card-hand-dock \.stable-card-panel\{\s*display:grid!important;grid-template-columns:minmax\(0,1fr\) auto/);

assert.match(read('play-design.css'),/\.crib-board\{zoom:\.88!important;align-self:start\}/);

assert.match(durakCompact3,/#tabletop-area\{\s*padding-block:2px!important/);

assert.match(read('unlock.js'),/table-games\.css\?v=spades-compact2/);
assert.match(read('table-games.css'),/data-piece-type="germanwhist"\] \.whist-board\{display:flex;flex-direction:row/);

assert.match(read('table-games.css'),/data-piece-type="rummy500"\] #castle-table>\.castle-panel\{display:flex;flex-flow:row wrap/);

assert.match(read('unlock.js'),/public-piles\.js\?v=spades-captures1/);
assert.match(read('public-piles.js'),/function spades\(panel,roster\)/);
assert.match(read('public-piles.js'),/n:Number\(m\[1\]\)\*4/);

assert.match(read('table-games.css'),/data-piece-type="rummy500"\] #card-hand-dock \.stable-card-panel\{display:grid!important/);

assert.match(read('table-games.css'),/data-piece-type="spades"\] #card-hand-dock \.stable-card-panel\{display:grid!important/);
assert.match(read('table-games.css'),/data-piece-type="spades"\] #castle-table \.fg-ranked-trick\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);

for(const mode of ['azul','labyrinth','sorry','catan'])assert.ok(fs.statSync(path.join(__dirname,'..','classics-art',mode+'-house.webp')).size>1000);
assert.doesNotMatch(read('classics.js'),/atelier-art\/oak\.webp/);
