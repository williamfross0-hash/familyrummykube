const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
const css=read('stable-controls.css'),board=read('shared-board.css');
assert.match(css,/height:var\(--fg-dock-height\)!important;min-height:var\(--fg-dock-height\)!important;max-height:var\(--fg-dock-height\)!important/);
assert.match(css,/grid-template-rows:auto minmax\(0,1fr\) var\(--fg-dock-height\)!important/);
assert.match(css,/:not\(:has\(\.at-table,\.classic-panel\)\)/);
assert.match(css,/\.at-head \{/);
assert.match(css,/\.sol-status \{/);
assert.match(board,/@media\(min-width:951px\) and \(min-height:551px\) and \(hover:hover\) and \(pointer:fine\)/);
assert.match(board,/--seat-pet-size:clamp\(60px,9\.3vmin,114px\)/);
assert.match(board,/--seat-pet-size:clamp\(12px,3vmin,20px\)/);
assert.match(read('unlock.js'),/stable-controls\.css\?v=3/);
assert.match(css,/\.stable-card-panel > \.dock-cards \{\s*min-height:0/);
assert.doesNotMatch(css,/#rack-area|\.tile-turn-label|--fg-tile-controls-height|#screen-game\[data-piece-type="tile"\]/);
for (const [,selector] of css.matchAll(/(#screen-game[^\s{,]*)/g)) {
  assert(selector.includes(':not([data-piece-type="tile"])'), 'Every shared control rule must exclude tile games: '+selector);
}
console.log('PASS fixed non-tile action docks, original tile layout excluded, desktop-only mascot enlargement');
