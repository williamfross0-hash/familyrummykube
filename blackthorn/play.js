const game = Blackthorn;
const byId = id => document.getElementById(id);
const key = 'lantern.blackthorn.prototype.2';
const recordKey = 'lantern.blackthorn.personal-best.2';
const legacyRecordKey = 'lantern.blackthorn.best-time';
let state = loadRun();
let panel = {id: 'intro'};
let journalIndex = 0;
let journalOpen = false;
let previousFocus = null;
let deathReplayTimeout = 0;

function loadRun() {
  try { return game.restore(JSON.parse(localStorage.getItem(key))); }
  catch { return game.newRun(); }
}

function saveRun() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { /* Continue the current run if storage is unavailable. */ }
}

function act(type, target) {
  const next = game.transition(state, {type, target});
  if (next === state) return;
  const justFinished = next.finished !== null && state.finished === null;
  state = next;
  if (justFinished && state.mode === 'race') {
    const elapsed = Math.max(0, state.finished - state.started);
    try { if (elapsed < bestRecord().total) localStorage.setItem(recordKey, JSON.stringify({total: elapsed, splits: state.splits})); }
    catch { /* A private browsing session can still display the finish time. */ }
  }
  saveRun();
}

function bestRecord() {
  try {
    const stored = JSON.parse(localStorage.getItem(recordKey) ?? 'null');
    if (Number.isFinite(stored?.total)) return {total: stored.total, splits: stored.splits ?? {}};
    const legacy = Number(localStorage.getItem(legacyRecordKey) ?? Infinity);
    return Number.isFinite(legacy) ? {total: legacy, splits: {}} : {total: Infinity, splits: {}};
  } catch { return {total: Infinity, splits: {}}; }
}

function clockText(milliseconds) {
  const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

function renderClock() {
  const clock = byId('race-clock');
  const splits = byId('race-splits');
  clock.hidden = state.mode !== 'race';
  splits.hidden = clock.hidden;
  byId('trap-clock').hidden = clock.hidden;
  if (clock.hidden) return;
  const elapsed = (state.finished ?? Date.now()) - state.started;
  const best = bestRecord().total;
  clock.textContent = (state.finished ? 'Finished ' : 'Time ') + clockText(elapsed) +
    (Number.isFinite(best) ? ' · Best ' + clockText(best) : '');
  byId('trap-clock').textContent = 'Time ' + clockText(elapsed);
  renderSplits();
}

function renderSplits() {
  const target = byId('race-splits');
  const record = bestRecord();
  const lines = [['bridge', 'Bridge'], ['choir', 'Choir'], ['bell', 'Bell']].map(([id, label]) => {
    const time = state.splits?.[id];
    const prior = record.splits?.[id];
    const delta = Number.isFinite(time) && Number.isFinite(prior)
      ? ' ' + (time - prior <= 0 ? '−' : '+') + clockText(Math.abs(time - prior)) : '';
    return label + ' ' + (Number.isFinite(time) ? clockText(time) : '—') + delta;
  });
  target.textContent = lines.join(' · ');
}

function button(label, handler, primary = false) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = label;
  if (primary) control.classList.add('gold');
  control.addEventListener('click', handler);
  return control;
}

function choice(label, callback, primary = false) {
  byId('choices').append(button(label, callback, primary));
}

function show(id, message, moveFocus = true) {
  if (moveFocus && !document.body.classList.contains('detail-open')) previousFocus = document.activeElement;
  journalOpen = false;
  panel = {id, message};
  document.body.classList.toggle('detail-open', moveFocus);
  render();
  if (moveFocus) byId('detail-title').focus();
}

function visit(room) {
  if (state.room === room) return;
  act('travel', room);
  if (state.encounter) { render(); return; }
  show('intro', '', false);
  byId('location').focus();
}

function inspect(id) {
  act('inspect', id);
  if (state.encounter) { render(); return; }
  show(id);
}

function update(type, target, id = panel.id, message = '') {
  act(type, target);
  show(id, message);
}

function photo(src, alt, caption) {
  const figure = document.createElement('figure');
  figure.className = 'visual photograph';
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  const text = document.createElement('figcaption');
  text.textContent = caption;
  figure.append(img, text);
  byId('detail-visual').append(figure);
}

function signalVisual(label = 'Three short strokes') {
  const figure = document.createElement('figure');
  figure.className = 'visual signal-visual';
  const line = document.createElement('div');
  line.className = 'signal-strokes';
  for (let i = 0; i < 3; i++) {
    const stroke = document.createElement('span');
    stroke.style.animationDelay = (i * .32) + 's';
    stroke.textContent = '●';
    line.append(stroke);
  }
  const caption = document.createElement('figcaption');
  caption.textContent = label + ' · short, short, short';
  figure.append(line, caption);
  byId('detail-visual').append(figure);
}

function playSignal() {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    const audio = new Audio();
    const now = audio.currentTime;
    [0, .32, .64].forEach(offset => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.value = 690;
      gain.gain.setValueAtTime(.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(.055, now + offset + .015);
      gain.gain.exponentialRampToValueAtTime(.0001, now + offset + .18);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(now + offset); oscillator.stop(now + offset + .2);
    });
  } catch { /* Visual strokes and the announcement provide the same rule without audio. */ }
  byId('announcement').textContent = 'Three short bell strokes: short, short, short.';
}

function ledger() {
  const figure = document.createElement('figure');
  figure.className = 'visual parish-page';
  const list = document.createElement('ol');
  list.className = 'ledger';
  ['Alder', 'Sallow', 'Venn', 'Moss', 'Whitethorn', 'Hale', 'Reed'].forEach((name, index) => {
    const row = document.createElement('li');
    const label = document.createElement(index === 6 ? 's' : 'span');
    label.textContent = name;
    const mark = document.createElement('span');
    mark.textContent = game.houseMarks[index].join('  ');
    if (index === 6) row.classList.add('struck');
    row.append(label, mark);
    list.append(row);
  });
  figure.append(list);
  byId('detail-visual').append(figure);
}

function narrate() {
  const f = state.flags;
  if (state.room === 'nave' && state.lastDeath) {
    const {id, option} = state.lastDeath;
    return game.traps[id].choices.find(([choice]) => choice === option)[2] + ' You come to in the nave.';
  }
  if (state.room === 'choir' && f.freed) return 'The gauntlet opens. The boy slips free of the hollow armor, leaving two wet footprints on the stair to the belfry well.';
  if (state.room === 'vestry' && state.era === 'flood') return 'Flood night. The water is higher against the desk, and a little brass bell waits beside the register.';
  if (state.room === 'vestry' && f.freed && !f.floodcache) return 'Mara has gone ahead to the vestry. She waits by the waterline mark, watching the old desk.';
  if (state.room === 'belfry' && f.silenced) return 'The last stroke sounds like a knuckle against a door. The boy gets both hands around a lantern and carries it toward the gate.';
  if (state.room === 'gate' && f.remembered) return 'A seventh flame answers from the valley. The boy counts the windows this time. When he reaches seven, he says his own name without anyone’s voice coming out of his mouth.';
  return game.rooms[state.room].prose;
}

function sceneArt() {
  if (state.room === 'vestry' && state.era === 'flood') return 'art/vestry-flood.jpg';
  if (state.room === 'choir' && state.flags.freed) return 'art/freed.jpg';
  if (state.room === 'choir' && state.catch === 'weight') return 'art/slack.jpg';
  return game.rooms[state.room].art;
}

function renderScene() {
  const room = game.rooms[state.room];
  byId('scene').dataset.room = state.room;
  const illustration = byId('illustration');
  illustration.alt = state.room === 'choir' && state.flags.freed ? 'Empty armor and the cut rope lie beside the grate' :
    state.room === 'choir' && state.catch === 'weight' ? 'The rope hangs slack between the wrist loop and the wall' :
      state.room === 'vestry' && state.era === 'flood' ? 'The vestry during the flood at night, with a brass signal bell and sealed tube on the desk' : room.alt;
  if (illustration.getAttribute('src') !== sceneArt()) illustration.src = sceneArt();
  byId('location').textContent = room.title;
  byId('narration').textContent = narrate();
  byId('objective').textContent = state.flags.remembered ? 'Quest complete · The Reed name is restored.' :
    state.flags.silenced ? 'Quest complete · The bell is silent. Reward earned · Bellkeeper’s Lantern.' :
      state.lastDeath ? 'Back at the nave. Your discoveries and points are safe.' :
      'Still the drowned bell before it summons the village dead.';
  const score = game.points(state);
  byId('earned-points').hidden = score === 0;
  byId('earned-points').textContent = score + ' pts';
  const targets = byId('targets');
  const objects = byId('objects');
  targets.replaceChildren();
  objects.replaceChildren();
  for (const [id, [name, x, y]] of Object.entries(room.spots)) {
    const spot = button('', () => inspect(id));
    spot.className = 'hotspot';
    spot.style.left = x + '%';
    spot.style.top = y + '%';
    spot.title = name;
    spot.setAttribute('aria-label', 'Examine ' + name.toLowerCase());
    spot.setAttribute('aria-pressed', String(panel.id === id));
    targets.append(spot);
    const shortcut = button(name, () => inspect(id));
    shortcut.setAttribute('aria-pressed', String(panel.id === id));
    objects.append(shortcut);
  }
  const person = game.witness(state);
  if (person) objects.append(button('Speak to ' + person.name.split(',')[0], () => update('listen', null, 'witness')));
  const mover = game.movingWitness(state);
  if (mover && state.room === mover.room) objects.append(button('Follow ' + mover.name.split(',')[0], () => show('moving-witness')));
  if (state.lastDeath) objects.append(button('Ask the sexton at the door', () => show('sexton-warning')));
  const story = button('Read scene', () => show('prose'));
  story.className = 'compact-story';
  objects.append(story);
  const travel = byId('travel');
  travel.replaceChildren();
  for (const id of game.roomOrder) {
    if (!game.available(state, id) && state.room !== id) continue;
    const link = button(game.rooms[id].title, () => visit(id));
    if (id === state.room) {
      link.setAttribute('aria-current', 'location');
      link.disabled = true;
    }
    travel.append(link);
  }
}

function detail(label, title, body) {
  byId('detail-label').textContent = label;
  byId('detail-title').textContent = title;
  byId('detail-body').textContent = body;
}

function renderPanel() {
  const f = state.flags;
  byId('detail-visual').replaceChildren();
  byId('choices').replaceChildren();
  switch (panel.id) {
    case 'candles':
      detail('EVIDENCE', 'One socket empty', 'Six flames, seven fittings. The last socket is empty. In front of it a narrow scar shows where someone pried a plate out of the oak.');
      photo('art/candles.jpg', 'Six candles and one empty socket on a wooden rail', 'The village keeps one candle for each household.');
      if (!f.register) choice('Read the parish register', () => visit('vestry'), true);
      break;
    case 'register':
      detail('EVIDENCE', 'The seventh entry', 'Someone struck out the last name with two deliberate strokes. The little house mark is still legible.');
      ledger();
      break;
    case 'eras': {
      const flood = state.era === 'flood';
      detail('TWO ERAS', flood ? 'Flood night' : 'The present vestry', flood
        ? 'Rain hammers the leaded glass. The waterline has climbed the desk. A brass signal bell and a sealed tube appear exactly where the dry room holds only stains.'
        : 'The desk is dry enough to compare against flood night. The tide mark lines up with a gap beneath the register’s lower rail.');
      if (flood) {
        photo('art/vestry-flood.jpg', 'The vestry on flood night with a bell and a sealed tube on the desk', 'The same desk, same angle: water, bell, and tube tell a different story.');
        signalVisual(state.flags.signal ? 'The rule is recorded' : 'Listen for the flood signal');
        if (!state.flags.signal) choice('Ring three short warning strokes', () => { act('learn-signal'); playSignal(); show('eras'); }, true);
        choice('Inspect the present vestry', () => update('set-era', 'present', 'eras'));
      } else {
        if (state.flags.freed && !state.flags.floodcache) choice(state.flags.signal ? 'Sound the three-stroke warning for Mara' : 'Learn the flood signal on flood night', () => {
          if (state.flags.signal) { act('reuse-signal'); playSignal(); show('moving-witness'); }
          else update('set-era', 'flood', 'eras');
        }, true);
        choice('Inspect flood night', () => update('set-era', 'flood', 'eras'));
      }
      break;
    }
    case 'moving-witness': {
      const mover = game.movingWitness(state);
      detail('MOVING WITNESS', mover?.name ?? 'Mara’s flood cache', state.flags.floodcache
        ? 'Mara unties the sealed tube from the desk rail. Inside is the seventh candle plate, wrapped in oilskin. “I kept it dry because his mother did,” she says.'
        : mover?.account ?? 'The witness has returned to the chapel door.');
      if (!state.flags.floodcache) {
        if (state.flags.signal) choice('Use the three-stroke warning', () => { act('reuse-signal'); playSignal(); show('moving-witness'); }, true);
        else choice('Compare flood night and learn the signal', () => update('set-era', 'flood', 'eras'));
      } else signalVisual('Mara answers the warning');
      break;
    }
    case 'satchel':
      detail('OPTIONAL KEEPSAKE', state.flags.satchelReturned ? 'Returned to its owner' : 'Stitched initials', state.flags.satchelReturned
        ? game.notes.satchelReturned
        : 'The waterproof flap is stitched M.R. The parish register may tell you which household keeps those initials.');
      if (!state.flags.register) choice('Read the parish register', () => inspect('register'), true);
      else if (!state.flags.satchelIdentified) {
        for (const name of game.householdNames) choice('Match it to ' + name, () => update('identify-satchel', name, 'satchel', name === 'Reed' ? '' : 'The initials do not match that household’s entry.'));
      } else choice('Return the satchel to Nell', () => update('return-satchel', null, 'satchel'), true);
      break;
    case 'sexton-warning': {
      const trap = state.lastDeath && game.traps[state.lastDeath.id];
      detail('A WORD FROM THE SEXTON', trap ? trap.title : 'The chapel door', trap?.advice ?? 'He points back toward the chapel and tells you to trust what the stone and iron are already showing you.');
      break;
    }
    case 'warning':
      detail('EVIDENCE', 'The flood warning', 'The note is signed “the keeper’s boy.” It says he rang three quick strokes when the water took the lower road. He stayed until the upstairs windows were lit, so he could count who was awake.');
      break;
    case 'decree':
      detail('EVIDENCE', 'The unpaid levy', 'The steward’s order calls for the Reed nameplate to be lifted and its line struck out for one winter’s unpaid levy. The next line tells the candle keeper to say the seventh candle was lost in the flood.');
      break;
    case 'witness': {
      const person = game.witness(state);
      detail(person.place.toUpperCase(), person.name, person.account);
      break;
    }
    case 'catch': {
      const descriptions = {
        bell: 'The rope bears hard against the wall ring. The three settings are etched beside the catch. The counterweight hangs from a separate chain and has enough travel to take the load.',
        grate: 'The grate rises a finger’s width. The wrist loop tightens. You ease the handle back against its stop and the knight steadies himself.',
        weight: 'The iron weight descends in its channel. The catch seats against its stop, taking the bell’s pull. The wrist loop drops loose.',
      };
      detail('ROPE MECHANISM', f.freed ? 'The catch holds' : 'Iron wall catch', f.freed ? 'The weight holds the bell line while the short cut end hangs from the ring.' : descriptions[state.catch]);
      if (!f.freed) {
        for (const [id, label] of [['bell', 'Bell line'], ['grate', 'Grate'], ['weight', 'Counterweight']]) {
          if (id !== state.catch) choice('Set to ' + label.toLowerCase(), () => update('set-catch', id));
        }
        if (state.catch === 'weight') choice('Examine the loose wrist loop', () => inspect('wrist'), true);
      }
      break;
    }
    case 'wrist':
      detail('EVIDENCE', f.freed ? 'The discarded gauntlet' : 'The knight’s wrist', 'A forked reed is stamped on the boy’s leather wrist strap. You copy the mark into your journal. ' +
        (f.freed ? 'The wet footprints start right beside it.' : state.catch === 'weight' ? 'Your pocketknife can now slide beneath the slack knot with the blade turned away from his hand.' : 'The rope is too tight to get your pocketknife beneath it safely.'));
      if (!f.freed && state.catch === 'weight') choice('Cut the loose wrist loop', () => update('cut', null, 'freed'), true);
      if (!f.freed && state.catch !== 'weight') choice('Inspect the wall catch', () => inspect('catch'));
      break;
    case 'freed':
      detail('CHOIR', 'The boy is free', 'The armor settles against the flagstones. The boy says, “It’s the clapper. I tried using my hands.” Then he goes down into the well.');
      choice('Follow to the belfry well', () => visit('belfry'), true);
      break;
    case 'felt':
      detail('COLLECTED', 'Folded choir felt', 'The wool is thick, with a worn red seam. The boy had it ready beside the bell. You fold it around one palm to see how well it cushions a blow.');
      if (!f.silenced) choice('Look inside the bell', () => inspect('clapper'), true);
      break;
    case 'underbell':
      detail('BELFRY', 'Under the bell', 'The boy points out a folded square of wool on the stone lip. Behind him the clapper swings from its iron link.');
      photo('art/bellfelt.jpg', 'A folded strip of wool on a stone ledge beside the bell’s iron clapper', 'The clapper hits bare bronze. The wool is thick enough to cushion it.');
      if (!f.felt) choice('Collect the choir felt', () => inspect('felt'), true);
      else choice('Look inside the bell', () => inspect('clapper'), true);
      break;
    case 'clapper':
      detail('BELFRY', f.silenced ? 'The last note' : 'The clapper', f.silenced ? 'You fold the felt around the bronze and tuck it against the worn strap. The last stroke makes a soft, ordinary sound.' :
        'The suspended clapper swings a small arc. The boy holds it at the end of its swing, leaving enough room to wrap its bronze head.');
      if (f.silenced) choice('Meet the sexton at the gate', () => visit('gate'), true);
      else if (f.felt) choice('Muffle the clapper with felt', () => update('muffle', null), true);
      else choice('Collect the choir felt', () => inspect('felt'));
      break;
    case 'sexton':
      detail('VILLAGE GATE', f.remembered ? 'The seventh window' : 'The sexton’s account',
        f.remembered ? '“Reed,” says the sexton. He writes it back into the book, then takes a candle to the dark house. The boy lets go of your sleeve as its window lights.' +
          (game.truth.every(([, learned]) => learned(state)) ? ' At his door the sexton tells the waiting neighbors who rang the flood warning. This time he counts the boy first.' : '') :
        f.linked ? 'The sexton looks from the forked mark to the boy. “We let a debt outlive a family,” he says. He opens the register to the crossed-out line.' :
        panel.message || '“Six lights,” the sexton says. “That was the count I was given.” He glances at the one dark house. The boy watches your face.');
      if (f.remembered) break;
      if (f.linked) choice('Ask him to restore the name', () => update('remember', null), true);
      else if (game.hasEvidence(state)) {
        for (const name of game.householdNames) {
          choice('Name the ' + name + ' household', () => {
            update('name', name, 'sexton', name === 'Reed' ? '' :
              'The sexton shakes his head. “That family still has a candle. What does the mark on his wrist match in the register?”');
          });
        }
      } else byId('detail-body').append(' You can return to the chapel to check the candle rail, the register, or the wrist strap.');
      break;
    case 'hint':
      detail('HINT', 'Where to look', game.hint(state));
      break;
    case 'prose':
      detail('STORY', game.rooms[state.room].title, narrate());
      break;
    default:
      detail('EXAMINE', state.room === 'gate' ? 'The bell is silent' : game.rooms[state.room].title,
        state.room === 'nave' ? 'Inspect the candle rail or ask who has been counting the flames.' :
        state.room === 'gate' ? 'Speak to the sexton about what happened in the chapel.' :
        'Use the marked object in the scene or its named control below the illustration.');
  }
  byId('detail-title').tabIndex = -1;
  byId('announcement').textContent = byId('detail-title').textContent + '. ' + byId('detail-body').textContent;
}

function renderJournal() {
  const entries = game.journalOrder.filter(id => state.flags[id]).map(id => game.notes[id]);
  for (const [id, option] of Object.entries(state.clearedTraps)) {
    if (option) entries.push(game.traps[id].choices.find(([choice]) => choice === option)[2]);
  }
  for (const room of state.heard) {
    const person = game.witness(state, room);
    if (person) entries.push(person.account);
  }
  journalIndex = Math.max(0, Math.min(journalIndex, entries.length - 1));
  byId('journal-entry').textContent = entries[journalIndex] ?? 'Evidence and witness accounts appear here as you find them.';
  byId('entry-count').textContent = entries.length ? (journalIndex + 1) + ' / ' + entries.length : '0 entries';
  byId('previous-entry').disabled = journalIndex === 0;
  byId('next-entry').disabled = journalIndex >= entries.length - 1;
  byId('journal-panel').hidden = !journalOpen;
  byId('inspection').hidden = journalOpen;
}

function renderTruth() {
  const meter = byId('truth-meter');
  const lights = game.truth.map(([label, learned]) => {
    const light = document.createElement('span');
    const on = Boolean(learned(state));
    light.className = on ? 'truth-light lit' : 'truth-light';
    light.title = on ? label : 'Undiscovered truth';
    light.setAttribute('aria-label', light.title);
    return light;
  });
  const score = lights.filter(light => light.classList.contains('lit')).length;
  const text = document.createElement('strong');
  text.textContent = score === lights.length ? 'The whole truth' : 'Truth';
  const total = document.createElement('span');
  total.textContent = score + ' / ' + lights.length;
  meter.setAttribute('aria-label', 'Truth meter, ' + score + ' of ' + lights.length + ' discoveries');
  meter.replaceChildren(text, ...lights, total);
}

function render() {
  renderScene();
  renderPanel();
  renderJournal();
  renderTruth();
  renderClock();
  renderTrap();
}

const trapDialog = byId('trap-dialog');
let visibleTrap = '';

function renderTrap() {
  const encounter = state.encounter;
  if (!encounter) {
    if (trapDialog.open) trapDialog.close();
    if (visibleTrap) BlackthornMotion.stop();
    visibleTrap = '';
    return;
  }
  const signature = [encounter.id, encounter.status, encounter.option].join(':');
  if (signature === visibleTrap) return;
  byId('death-replay').hidden = true;
  clearTimeout(deathReplayTimeout);
  visibleTrap = signature;
  const trap = game.traps[encounter.id];
  const deciding = encounter.status === 'decision';
  const illustration = byId('trap-art');
  if (illustration.getAttribute('src') !== trap.art) illustration.src = trap.art;
  illustration.alt = trap.title + '. ' + trap.warning;
  byId('trap-title').textContent = trap.title;
  byId('trap-label').textContent = deciding ? 'DANGER' : 'SAFE PASSAGE';
  byId('trap-warning').textContent = trap.warning;
  byId('trap-warning').hidden = !deciding;
  byId('trap-outcome').textContent = deciding ? '' : trap.choices.find(([id]) => id === encounter.option)[2];
  byId('trap-outcome').hidden = deciding;
  const choices = byId('trap-choices');
  choices.replaceChildren();
  if (deciding) {
    for (const [id, label] of trap.choices) {
      choices.append(button(label, () => {
        act('trap-choice', id);
        if (!state.lastDeath) { render(); return; }
        show('intro', '', false);
        byId('announcement').textContent = 'Fatal choice. Back at the nave. Your discoveries and points are safe.';
        byId('location').focus();
        playDeathReplay();
      }));
    }
    choices.append(button('Read the keeper’s warning', () => {
      byId('trap-outcome').textContent = trap.advice;
      byId('trap-outcome').hidden = false;
    }));
  } else {
    choices.append(button('Continue', () => {
      act('trap-continue');
      show(trap.destination ? 'intro' : 'underbell', '', !trap.destination);
      if (trap.destination) byId('location').focus();
    }, true));
  }
  if (!trapDialog.open) trapDialog.showModal();
  BlackthornMotion.show(byId('trap-motion'), illustration, encounter);
  byId('trap-title').focus();
}

function playDeathReplay() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const event = state.lastDeath;
  const replay = byId('death-replay');
  const photo = byId('death-art');
  photo.src = game.traps[event.id].art;
  replay.hidden = false;
  BlackthornMotion.show(byId('death-motion'), photo, {...event, status: 'failed'});
  clearTimeout(deathReplayTimeout);
  deathReplayTimeout = setTimeout(() => {
    replay.hidden = true;
    if (!state.encounter) BlackthornMotion.stop();
  }, 1350);
}

trapDialog.addEventListener('cancel', event => event.preventDefault());

byId('hint').addEventListener('click', () => show('hint'));
byId('show-journal').addEventListener('click', () => {
  previousFocus = byId('show-journal');
  journalOpen = true;
  document.body.classList.add('detail-open');
  renderJournal();
  byId('journal-heading').focus();
});
byId('previous-entry').addEventListener('click', () => { journalIndex--; renderJournal(); });
byId('next-entry').addEventListener('click', () => { journalIndex++; renderJournal(); });
byId('back-to-scene').addEventListener('click', () => {
  document.body.classList.remove('detail-open');
  journalOpen = false;
  renderJournal();
  (previousFocus?.isConnected ? previousFocus : byId('location')).focus();
});
const restartDialog = byId('restart-dialog');
byId('restart').addEventListener('click', () => restartDialog.showModal());
restartDialog.addEventListener('close', () => {
  const mode = restartDialog.returnValue;
  restartDialog.returnValue = '';
  if (mode !== 'race' && mode !== 'explore') return;
  state = game.newRun(Math.random, state.cast, mode);
  saveRun();
  journalIndex = 0;
  show('intro', '', false);
  byId('location').focus();
});
byId('illustration').addEventListener('error', event => {
  const img = event.currentTarget;
  if (img.getAttribute('src') !== game.rooms[state.room].art) img.src = game.rooms[state.room].art;
});
saveRun();
render();
setInterval(renderClock, 250);
