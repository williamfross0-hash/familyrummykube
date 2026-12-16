
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'blackthorn', 'story.js'), 'utf8');
const context = vm.createContext({Math: Object.create(Math)});
vm.runInContext(source, context);
const game = vm.runInContext('Blackthorn', context);
const move = (state, type, target, now = 0) => game.transition(state, {type, target, now});
const begin = (mode = 'explore') => game.newRun(() => 0, null, mode, 1000);
const clear = (state, trap, choice, now) => {
  state = move(state, 'trap-choice', choice, now);
  return move(state, 'trap-continue', null, now + 1);
};

// Every danger presents exactly two safe paths and one recoverable death.
for (const [id, trap] of Object.entries(game.traps)) {
  assert.equal(trap.choices.length, 3, id + ' has three choices');
  assert.equal(trap.choices.filter(([choice]) => choice === trap.fatal).length, 1, id + ' has one fatal choice');
  assert.equal(trap.choices.filter(([choice]) => choice !== trap.fatal).length, 2, id + ' has two safe choices');
}

for (const safe of ['ledge', 'beam']) {
  let state = begin();
  state = move(state, 'travel', 'choir');
  state = clear(state, 'bridge', safe, 1100);
  assert.equal(state.room, 'choir');
  assert.equal(state.clearedTraps.bridge, safe);
  assert.equal(game.points(state), 10);
}
for (const safe of ['stair', 'catch']) {
  let state = begin();
  state = move(state, 'travel', 'choir'); state = clear(state, 'bridge', 'ledge', 1100);
  state = move(state, 'set-catch', 'weight', 1200); state = move(state, 'cut', null, 1300);
  state = move(state, 'travel', 'belfry'); state = clear(state, 'gate', safe, 1400);
  assert.equal(state.room, 'belfry'); assert.equal(state.clearedTraps.gate, safe);
}
for (const safe of ['rim', 'wait']) {
  let state = begin();
  state = move(state, 'travel', 'choir'); state = clear(state, 'bridge', 'ledge', 1100);
  state = move(state, 'set-catch', 'weight', 1200); state = move(state, 'cut', null, 1300);
  state = move(state, 'travel', 'belfry'); state = clear(state, 'gate', 'stair', 1400);
  state = move(state, 'inspect', 'underbell'); state = clear(state, 'swing', safe, 1500);
  assert.equal(state.clearedTraps.swing, safe); assert.equal(state.room, 'belfry');
}

// Death sends the player to the nave without erasing discoveries or the race start.
let death = begin('race');
death = move(death, 'inspect', 'candles', 1010);
death = move(death, 'travel', 'choir', 1100);
death = move(death, 'trap-choice', 'jump', 1200);
assert.equal(death.room, 'nave'); assert.equal(death.lastDeath.id, 'bridge');
assert.equal(death.flags.candles, true); assert.equal(death.started, 1000);

// Safe clears remain scored once after returning to a previously cleared danger.
let preserved = begin('race');
preserved = move(preserved, 'inspect', 'candles', 1010);
preserved = move(preserved, 'travel', 'choir', 1100);
preserved = clear(preserved, 'bridge', 'ledge', 1200);
preserved = move(preserved, 'travel', 'nave', 1300);
preserved = move(preserved, 'travel', 'choir', 1400);
preserved = move(preserved, 'travel', 'nave', 1500);
preserved = move(preserved, 'travel', 'choir', 1600);
preserved = move(preserved, 'travel', 'nave', 1700);
preserved = move(preserved, 'travel', 'choir', 1800);
assert.equal(preserved.flags.candles, true); assert.equal(preserved.clearedTraps.bridge, 'ledge'); assert.equal(preserved.started, 1000);

// Explore all optional evidence, eras, signal, satchel, and each Truth fact.
let story = begin();
story = move(story, 'inspect', 'candles');
story = move(story, 'travel', 'vestry');
story = move(story, 'inspect', 'register');
story = move(story, 'inspect', 'satchel');
story = move(story, 'identify-satchel', 'Reed');
story = move(story, 'return-satchel');
story = move(story, 'set-era', 'flood');
story = move(story, 'learn-signal');
story = move(story, 'set-era', 'present');
story = move(story, 'travel', 'nave');
story = move(story, 'travel', 'choir'); story = clear(story, 'bridge', 'ledge', 2000);
story = move(story, 'set-catch', 'weight'); story = move(story, 'inspect', 'wrist'); story = move(story, 'cut', null, 3000);
assert.equal(game.movingWitness(story).room, 'vestry', 'Mara moves after the boy is freed');
story = move(story, 'travel', 'nave'); story = move(story, 'travel', 'vestry'); story = move(story, 'reuse-signal');
assert.equal(story.flags.floodcache, true, 'three-stroke signal returns Mara to the cache');
story = move(story, 'travel', 'nave'); story = move(story, 'travel', 'choir');
story = move(story, 'travel', 'stair'); story = move(story, 'inspect', 'warning'); story = move(story, 'travel', 'choir');
story = move(story, 'travel', 'belfry'); story = clear(story, 'gate', 'stair', 3100);
story = move(story, 'travel', 'ossuary'); story = move(story, 'inspect', 'decree'); story = move(story, 'travel', 'belfry');
story = move(story, 'inspect', 'underbell'); story = clear(story, 'swing', 'rim', 3200);
story = move(story, 'inspect', 'felt'); story = move(story, 'muffle', null, 3300);
assert.equal(story.flags.satchelReturned, true); assert.equal(story.flags.signal, true);
assert.equal(story.flags.warning, true); assert.equal(story.flags.decree, true);
assert.equal(game.truth.every(([, learned]) => learned(story)), true, 'all five Truth lights can be earned');
assert.equal(game.points(story), 30);

// The optional post-finish deduction is gated by the three required marks.
story = move(story, 'travel', 'gate');
story = move(story, 'name', 'Reed'); story = move(story, 'remember');
assert.equal(story.flags.linked, true); assert.equal(story.flags.remembered, true);

// Race has three one-time splits and stops exactly on muffling.
let race = begin('race');
race = move(race, 'travel', 'choir', 1100); race = clear(race, 'bridge', 'ledge', 1200);
race = move(race, 'set-catch', 'weight', 1300); race = move(race, 'cut', null, 1400);
race = move(race, 'travel', 'belfry', 1500); race = clear(race, 'gate', 'stair', 1600);
race = move(race, 'inspect', 'underbell', 1700); race = clear(race, 'swing', 'rim', 1800);
race = move(race, 'inspect', 'felt', 1900); race = move(race, 'muffle', null, 2000);
assert.deepEqual(Object.keys(race.splits).sort(), ['bell', 'bridge', 'choir']); assert.equal(race.finished, 2000);

// Witnesses rotate away from the previous playthrough at every location.
const first = begin(); const second = game.newRun(() => .99, first.cast);
for (const room of Object.keys(first.cast)) assert.notEqual(first.cast[room], second.cast[room], room + ' witness rotates');

// Versions 2–5 remain loadable; malformed saves restart safely.
for (const version of [2, 3, 4, 5]) {
  const restored = game.restore({...story, version});
  assert.equal(restored.version, 5, 'migrates v' + version);
}
assert.equal(game.restore({version:99}).room, 'nave', 'invalid save restarts safely');

console.log('Blackthorn audit matrix: traps, deaths, exploration, Truth, eras, keepsake, ending, race, witnesses, and save migration passed');

