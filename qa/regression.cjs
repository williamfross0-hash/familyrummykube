const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
// Exercise Catan's real roll timestamp in the independent rules simulation.
const diceContext = vm.createContext({window:{},scheduleBotIfNeeded(){assert.fail('unexpected bot')},applyFamilyAction(){assert.fail('unexpected action')}});
vm.runInContext(read('table-pieces.js'),diceContext);
const modes = new Map();
const state = {};
let scores;
const ctx = vm.createContext({
  installFamilyEdition: (id, rules) => modes.set(id, rules),
  gameState: state,
  FGDice: diceContext.window.FGDice,
  fgZeros: () => state.players.map(() => 0),
  tableNext: seat => { state.turnIndex = (seat + 1) % state.players.length; },
  atelier: {
    mix(cards) {
      for (let end = cards.length - 1; end > 0; end--) {
        const index = Math.floor(Math.random() * (end + 1));
        [cards[end], cards[index]] = [cards[index], cards[end]];
      }
      return cards;
    },
    add: (moves, label, run, weight) => moves.push({label, run, weight}),
    finish: (game, totals) => { scores = totals; }
  }
});
for (const file of fs.readdirSync(path.join(root, 'edition-rules'))) {
  vm.runInContext(read('edition-rules/' + file), ctx);
}
for (const [id, rules] of modes) {
  for (let n = rules.min; n <= rules.max; n++) {
    state.players = Array.from({length:n}, (_, i) => ({name:'Seat ' + i}));
    state.turnIndex = 0;
    const game = {};
    rules.start(game);
    if (id === 'clue') {
      const dealt = new Set();
      for (let seat = 0; seat < n; seat++) {
        const view = rules.privateView(game, seat);
        assert.deepEqual(Object.keys(view).sort(), ['evidence','notes']);
        for (const card of view.evidence) {
          assert(!dealt.has(card) && !game.solution.includes(card));
          dealt.add(card);
        }
      }
      assert.equal(dealt.size, 18);
    }
    scores = undefined;
    for (let turn = 0; !scores && turn < 15000; turn++) {
      const moves = [];
      rules.moves(game, state.turnIndex, [], moves);
      assert(moves.length, id + ' stalled in ' + game.phase);
      moves.sort((a,b) => b.weight - a.weight)[0].run();
    }
    assert(scores && scores.length === n && scores.every(Number.isFinite), id + ' final scores');
    console.log(id, n, 'seats passed');
  }
}
const ledger = vm.createContext({saveWallet(){}, GAME_MODES:{}, gameState:null});
vm.runInContext(read('coin-statement.js'), ledger);
const wallet = {coins:400, statement:[]};
ledger.recordCoinChange(wallet, {coins:500}, 'Purchase');
ledger.recordCoinChange(wallet, {coins:400}, 'Equip');
assert.equal(wallet.statement.length, 1);
assert.equal(wallet.statement[0].delta, -100);
assert.equal(wallet.statement[0].balance, 400);
console.log('Wallet debit and equip passed');

// Validate the startup manifest without needing the family access code in CI.
const {createHash} = require('node:crypto');
const loader = read('unlock.js');
const pack = loader.match(/fetch\('(game-core-([a-f0-9]+)\.bin)'[^\n]+integrity:'sha256-([^']+)'/);
assert(pack, 'Compact game pack missing from loader');
const body = fs.readFileSync(path.join(root, pack[1]));
const digest = createHash('sha256').update(body).digest();
assert.equal(digest.toString('base64'),pack[3], 'Game pack integrity mismatch');
assert.equal(digest.toString('hex').slice(0,pack[2].length),pack[2], 'Stale game pack filename');
const resources = new Set();
for (const [, file] of (read('index.html') + loader).matchAll(/(?:src|href)="([\w.-]+\.(?:js|css))\?/g)) {
  assert(!resources.has(file), 'Duplicate startup dependency ' + file);
  assert(fs.statSync(path.join(root,file)).isFile(), 'Missing startup dependency ' + file);
  resources.add(file);
}
assert(resources.has('tile-placement.js') && resources.has('deck-collections.js'));
console.log('Startup integrity passed,',body.length,'bytes and',resources.size,'local scripts and styles');

require('./bot-pacing.cjs');

require('./large-board-pieces.cjs');

require('./shared-board-table.cjs');

require('./stable-controls.cjs');

require('./tile-undo-order.cjs');
require('./tile-layout.cjs');
require('./tile-end-cleanup.cjs');

require('./board-roll-pause.cjs');

require('./active-turn.cjs');

// Interactive hand-card conversion retains the face's CSS corner metadata.
{
  const drag=read('card-drag.js');
  const helper=drag.match(/function cardAsButton\(old\) \{[\s\S]*?\n  \}/)?.[0];
  assert(helper,'Missing card button conversion');
  const attrs=new Map();
  const child={art:true};let replacement;
  const fake={attributes:[{name:'class',value:'castle-card red'},{name:'data-rank',value:'J'},{name:'data-suit',value:'♥'},{name:'aria-label',value:'jack of hearts'},{name:'data-fg-drag',value:''},{name:'disabled',value:''}],childNodes:[child],replaceWith(b){replacement=b;}};
  const b=vm.runInNewContext('('+helper+')(old)',{old:fake,document:{createElement(){return {setAttribute(k,v){attrs.set(k,v);},append(...children){this.children=children;}};}}});
  assert.equal(b,replacement);
  assert.equal(attrs.get('data-rank'),'J');
  assert.equal(attrs.get('data-suit'),'♥');
  assert.equal(attrs.get('aria-label'),'jack of hearts');
  assert.equal(b.children[0],child);
  assert.equal(attrs.has('disabled'),false);
  assert.equal(attrs.has('data-fg-drag'),false);
  assert.equal((drag.match(/cardAsButton\(old\)/g)||[]).length,3);
  console.log('PASS selectable card face rank, suit and artwork preserved');
}

require('./smiley-cheer.cjs');

require('./local-seat-order.cjs');

require('./living-set-motion.cjs');

// Rig48 focused shared ownership, native motion, compact actor and social checks.
require('./native-frame-motion.cjs');
require('./holiday-repair-ranks.cjs');
require('./motion-visibility-unit.cjs');
require('./koi-compact-layout.cjs');
require('./mascot-visit-size-unit.cjs');
require('./family-christmas-ownership.cjs');

require('./flying-back-unit.cjs');

require('./desktop-card-arrangement.cjs');

require('./mascot-local-size.cjs');
require('./atelier-status.cjs');
require('./yahtzee-status-drag.cjs');
require('./specialty-active.cjs');
require('./shared-board-status-drag.cjs');
require('./legacy-status-parts.cjs');
require('./legacy-card-piles.cjs');
require('./core-seat-status-drag.cjs');

// Scoped portal and public tabletop inventory regressions; browser geometry still required.
require('./status-portal-geometry.cjs');
require('./sequence-public-piles.cjs');
require('./board-responsive-rails.cjs');
require('./public-trick-and-sevens.cjs');
require('./strategy-edge-coordinates.cjs');
require('./cribbage-roster.cjs');
require('./domino-public-yard.cjs');
require('./skipbo-fit.cjs');
require('./skipbo-landscape-fit.cjs');
require('./skipbo-status-hit.cjs');
require('./uno-roster-fit.cjs');
require('./uno-compact-landscape.cjs');
require('./chicken-foot-fit.cjs');
require('./chicken-foot-safe-floor.cjs');
require('./chicken-foot-portrait.cjs');
require('./estate-picker-compact.cjs');

require('./status-content-center.cjs');
require('./status-turn-hotfix.cjs');

require('./mahjong.cjs');

require('./visual-illusions.cjs');

require('./jigsaw.cjs');

require('./mascot-mirror.cjs');

require('./wander-faces.cjs');
