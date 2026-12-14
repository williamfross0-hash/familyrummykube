const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const modes = new Map();
const state = {};
let scores;
const ctx = vm.createContext({
  installFamilyEdition: (id, rules) => modes.set(id, rules),
  gameState: state,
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
