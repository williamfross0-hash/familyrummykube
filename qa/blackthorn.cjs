const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'blackthorn', 'story.js'), 'utf8');
const context = vm.createContext({Math: Object.create(Math)});
vm.runInContext(source, context);
const game = vm.runInContext('Blackthorn', context);
const move = (state, type, target, now) => game.transition(state, {type, target, now});

let fatal = game.newRun(() => 0);
fatal = move(fatal, 'travel', 'choir', 1000);
fatal = move(fatal, 'trap-choice', 'jump', 1100);
assert.equal(fatal.room, 'nave');
assert.equal(fatal.lastDeath.id, 'bridge');
assert.match(game.hint(fatal), /sexton|stone|beam/i);
assert.match(game.traps.bridge.advice, /stone|beam/i);

let run = game.newRun(() => 0, null, 'race', 1000);
run = move(run, 'travel', 'choir', 1200);
run = move(run, 'trap-choice', 'ledge', 1500);
run = move(run, 'trap-continue', null, 3000);
assert.equal(run.splits.bridge, 2000);
run = move(run, 'set-catch', 'weight', 4000);
run = move(run, 'cut', null, 7000);
assert.equal(run.flags.freed, true);
assert.equal(run.splits.choir, 6000);

run = move(run, 'travel', 'nave', 7100);
run = move(run, 'travel', 'vestry', 7200);
run = move(run, 'inspect', 'register', 7300);
run = move(run, 'inspect', 'satchel', 7400);
run = move(run, 'identify-satchel', 'Reed', 7500);
run = move(run, 'return-satchel', null, 7600);
assert.equal(run.flags.satchelReturned, true);
run = move(run, 'set-era', 'flood', 7700);
run = move(run, 'learn-signal', null, 7800);
run = move(run, 'set-era', 'present', 7900);
run = move(run, 'reuse-signal', null, 8000);
assert.equal(run.flags.signal, true);
assert.equal(run.flags.floodcache, true);
assert.equal(game.movingWitness(run), null);

console.log('Blackthorn traps, moving witness, signal, two eras, satchel, and race splits passed');
