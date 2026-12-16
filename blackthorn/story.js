const Blackthorn = (() => {
  const rooms = {
    nave: {
      title: 'Flooded nave', art: 'art/nave.webp',
      alt: 'Flooded stone chapel with candles burning on its pews',
      prose: 'The first thing through the chapel door is a pew. Six candles burn in its brass rail. From somewhere beneath the water a bell tolls, and the sexton outside takes off his hat.',
      spots: {candles: ['Candle rail', 14, 73]},
    },
    vestry: {
      title: 'Vestry', art: 'art/vestry.jpg',
      alt: 'An open parish register on an oak desk in the stone vestry',
      prose: 'Someone carried the parish register above the flood line. The outer edge has swollen. A dry thumbprint marks the last page the sexton turned.',
      spots: {register: ['Parish register', 59, 61], eras: ['Flood marks', 82, 39], satchel: ['Waterproof satchel', 27, 69]},
    },
    choir: {
      title: 'Drowned choir', art: 'art/choir.webp',
      alt: 'A kneeling knight with a rope running from his gauntlet to an iron wall fitting',
      prose: 'Each time the bell pulls, the knight’s wrist jerks toward the wall. From inside the visor comes a boy’s voice. “Could you hold my hand still?”',
      spots: {catch: ['Wall catch', 93, 27], wrist: ['Knight’s gauntlet', 49, 68]},
    },
    stair: {
      title: 'Blind choir stair', art: 'art/stair.jpg',
      alt: 'A stone stair ending at a bricked arch, with a note resting on a shelf',
      prose: 'The choir stair ends at a bricked arch. On the ledge, a stone holds down a scrap of paper. Someone has folded and unfolded it until the crease feels like cloth.',
      spots: {warning: ['Folded note', 64, 61]},
    },
    belfry: {
      title: 'Belfry well', art: 'art/belfry.webp',
      alt: 'A boy shelters under an overturned bronze bell beside a lit lantern',
      prose: 'The boy holds the rim of the overturned bell. With each stroke he opens his mouth and a villager’s voice comes out. A strip of thick choir felt lies folded on the stone beside him.',
      spots: {underbell: ['Under the bell', 77, 58]},
    },
    ossuary: {
      title: 'Ossuary alcove', art: 'art/ossuary.jpg',
      alt: 'A blind stone alcove with an old rolled order resting on a low chest',
      prose: 'The short passage ends at a stone chest. Someone pushed a rolled order under the shelter of its lid before the water rose.',
      spots: {decree: ['Sealed parish order', 65, 61]},
    },
    gate: {
      title: 'Village gate', art: 'art/gate.jpg',
      alt: 'The sexton waits at an iron gate above the village at twilight',
      prose: 'Six windows glow across the valley. The sexton waits at the gate with a box of matches in one hand. The boy holds your lantern with both of his.',
      spots: {sexton: ['Sexton', 34, 53]},
    },
  };
  const houseMarks = [
    ['○', 'Ring'], ['×', 'Cross'], ['≈', 'Wave'], ['△', 'Peak'],
    ['∥', 'Twin lines'], ['□', 'Square'], ['⋔', 'Forked reed'],
  ];
  const householdNames = ['Alder', 'Reed', 'Whitethorn'];
  const witnesses = {
    nave: [
      {name: 'Mara, the candle keeper', place: 'At the chapel door', account: 'Mara counts the flames every night because her mother lives in one of the houses they stand for. She says the last socket was scraped clean by hand. The flood could not have done that.'},
      {name: 'Iven, the ferryman', place: 'At the chapel door', account: 'Iven ferried the families out and wants someone to remember who was left. He set out seven tallow bundles that night. The sexton returned the last one unopened.'},
      {name: 'Ansel, the mason', place: 'At the chapel door', account: 'Ansel reset the rail after the flood and fears the village will blame him for the missing flame. He points out scratches inside the last socket, left by someone prying out its nameplate.'},
    ],
    vestry: [
      {name: 'Nell, the parish scribe', place: 'Beside the register', account: 'Nell wants the record corrected. A former steward made her cross out the household, then ordered her to scrape away its mark. She left the mark legible and has been waiting for someone to ask why.'},
      {name: 'Oren, the retired steward', place: 'Beside the register', account: 'Oren wants to know whether the boy survived. He signed the order striking out the household when it stopped paying for the bell. He says now that a debt should never have erased a name.'},
      {name: 'Sabine, the laundress', place: 'Beside the register', account: 'Sabine wants to deliver a dry shirt she made for the boy. She remembers him sewing the same little house mark into his sleeve after someone crossed his family out of the parish book.'},
    ],
    choir: [
      {name: 'Bess, the bell founder', place: 'On the choir stair', account: 'Bess cast the replacement counterweight and stayed to see whether it would hold. She says the wall catch can transfer the bell’s pull to the iron weight, giving the boy room to move.'},
      {name: 'Tomas, the watchman', place: 'On the choir stair', account: 'Tomas owes the boy his life for showing him the stairs during the flood. He saw the wrist rope ease when a falling beam briefly took its weight. The iron counterweight can do the same job.'},
      {name: 'Ada, the rope maker', place: 'On the choir stair', account: 'Ada will not leave until her rope is off the boy’s wrist. Soaked hemp draws tight under load. She says to move the load to the counterweight before trying to cut the wrist loop.'},
    ],
    stair: [
      {name: 'Els, the miller’s daughter', place: 'At the bricked arch', account: 'Els wants people to stop blaming the boy for the first toll. She heard him ring the flood warning so her family could climb to the roof. By dawn he was the one who needed help.'},
      {name: 'Jerro, the carter', place: 'At the bricked arch', account: 'Jerro came back to repay a debt. He slept through the rising water and woke to the boy ringing the flood warning. He left that night without going back for the boy.'},
      {name: 'Linnet, the midwife', place: 'At the bricked arch', account: 'Linnet wants the sexton to hear what she heard: three quick tolls, the signal for floodwater. The boy was trying to wake the village before the river took the road.'},
    ],
    ossuary: [
      {name: 'Agnes, the steward’s clerk', place: 'By the stone chest', account: 'Agnes hid the order. The steward removed a light from any house that could not pay the levy. She wants the order read aloud because the village was told the river took the name.'},
      {name: 'Perrin, the lamplighter', place: 'By the stone chest', account: 'Perrin took down the seventh plate himself at the steward’s order. He stayed to tell someone that it was an unpaid levy, because the boy deserves better than another rumor.'},
      {name: 'Tess, the cooper', place: 'By the stone chest', account: 'Tess saved the order as proof. Her own house nearly lost a candle that winter. When the reeds failed, the steward demanded the full levy before he would keep the seventh name lit.'},
    ],
  };
  const notes = {
    candles: 'Seven sockets, six flames. The empty socket has a rectangular scar where a nameplate was pried out.',
    register: 'The seventh entry, Reed, was struck out. A forked reed is drawn beside the name.',
    rubbing: 'The stamp on the boy’s wrist strap is a forked reed, matching the struck-out household.',
    slack: 'The counterweight takes the load. The wrist loop hangs loose.',
    freed: 'The boy is free. Wet footprints lead down into the belfry well.',
    felt: 'Dense wool choir felt can soften a blow against bronze.',
    silenced: 'Wool cushions the clapper. The bell has fallen silent.',
    linked: 'The candle rail, parish register and wrist strap all point to the missing Reed household.',
    remembered: 'The sexton restored the Reed name and lit its window.',
    warning: 'The boy rang the flood warning to wake the village. He stayed at the rope after the road went under.',
    decree: 'The steward ordered the Reed name and candle removed over an unpaid parish levy.',
    signal: 'Three short strokes on the flood bell mean water is taking the lower road.',
    floodcache: 'Mara heard the three-stroke warning and found a sealed tube tied beneath the register while the flood was still rising.',
    satchel: 'A waterproof satchel bears the stitched initials M.R. on its flap.',
    satchelReturned: 'Nell returned Mara Reed’s satchel to her: the candle keeper is the boy’s aunt, and she had kept his father’s letters dry for him.',
  };
  const roomOrder = Object.keys(rooms);
  const routes = {
    nave: ['vestry', 'choir'], vestry: ['nave'], choir: ['nave', 'stair', 'belfry'],
    stair: ['choir'], belfry: ['choir', 'ossuary', 'gate'], ossuary: ['belfry'], gate: ['belfry'],
  };
  const traps = {
    bridge: {
      title: 'The rotten crossing', art: 'art/trap-bridge.jpg', destination: 'choir',
      warning: 'The bell stirs the floodwater below the choir bridge. The center boards are split. A stone ledge hugs the wall, and the keeper left a stout staff by the outer beam.',
      advice: 'The sexton’s warning is waiting at the door: “The water took the middle first. The stone keeps its footing; the outer beam can be tested before you trust it.”',
      choices: [
        ['ledge', 'Follow the stone ledge', 'You pass sideways along the stone. The flood has washed away the mortar below it, but the ledge itself holds.'],
        ['beam', 'Test the outer beam with the staff', 'The staff finds sound timber at the edge. You cross along the beam and leave the staff for the next traveler.'],
        ['jump', 'Jump onto the split center boards', 'The split boards break beneath you. The current takes you under the crossing.'],
      ],
      fatal: 'jump',
    },
    gate: {
      title: 'The dropping gate', art: 'art/trap-gate.jpg', destination: 'belfry',
      warning: 'Each toll jerks the gate up its grooves. It falls when the line goes slack. The keeper’s stair goes around it, and the iron wall catch is within reach from here.',
      advice: 'The sexton says, “Never race a hanging gate. The side stair was built for the keeper, and the wall catch can hold it still.”',
      choices: [
        ['dash', 'Dash under the falling gate', 'The gate comes down before you clear the threshold.'],
        ['stair', 'Take the keeper’s side stair', 'You duck through the side arch and descend intact. The gate strikes stone behind you.'],
        ['catch', 'Set the wall catch before crossing', 'The catch seats and takes the weight. You wait until the gate stands still, then cross.'],
      ],
      fatal: 'dash',
    },
    swing: {
      title: 'The bell’s sweep', art: 'art/trap-swing.jpg', destination: null,
      warning: 'The clapper sweeps across the foot of the bell. A hollow in the wall sits beyond its reach, and a narrow path follows the outside of the bronze rim.',
      advice: 'The sexton points to the arc in the wet dust: “The bronze reaches only where it can swing. Use the recess, or stay outside the rim.”',
      choices: [
        ['rim', 'Go around the outside of the rim', 'You follow the rim beyond the clapper’s reach. The boy sees you and points to the folded cloth.'],
        ['reach', 'Step straight into the clapper’s swing', 'The clapper catches you in its sweep. The lantern goes out.'],
        ['wait', 'Wait in the recess for the swing to slow', 'You shelter in the stone recess. As the swing narrows, you reach the boy from the side.'],
      ],
      fatal: 'reach',
    },
  };
  const journalOrder = ['candles', 'register', 'rubbing', 'slack', 'freed', 'warning', 'signal', 'floodcache', 'satchel', 'satchelReturned', 'decree', 'felt', 'silenced', 'linked', 'remembered'];
  const truth = [
    ['The missing light', state => state.flags.candles && state.flags.register],
    ['The boy’s household', state => state.flags.register && state.flags.rubbing],
    ['The rope’s purpose', state => state.flags.sawSlack || state.flags.slack || state.flags.freed || state.heard.includes('choir')],
    ['The first toll', state => state.flags.warning || state.heard.includes('stair')],
    ['The steward’s order', state => state.flags.decree || state.heard.includes('ossuary')],
  ];

  function newRun(roll = Math.random, previous = null, mode = 'explore', now = Date.now()) {
    const cast = {};
    for (const [room, people] of Object.entries(witnesses)) {
      const choices = people.map((_, index) => index).filter(index => index !== previous?.[room]);
      cast[room] = choices[Math.floor(roll() * choices.length)];
    }
    return {version: 5, room: 'nave', cast, heard: [], flags: {}, catch: 'bell', era: 'present', splits: {},
      mode, started: mode === 'race' ? now : null, finished: null, clearedTraps: {}, encounter: null, lastDeath: null, deaths: 0};
  }

  function restore(value) {
    if (![2, 3, 4, 5].includes(value?.version) || !rooms[value.room] || !['explore', 'race'].includes(value.mode) ||
      (value.mode === 'race' && !Number.isFinite(value.started)) ||
      !value.flags || !Array.isArray(value.heard) || !['bell', 'grate', 'weight'].includes(value.catch) ||
      !Object.keys(witnesses).every(room => witnesses[room][value.cast?.[room]])) return newRun();
    if ([3, 4, 5].includes(value.version) && value.clearedTraps && Number.isInteger(value.deaths)) {
      const normalized = {...value, version: 5, era: value.era === 'flood' ? 'flood' : 'present',
        splits: value.splits && typeof value.splits === 'object' ? value.splits : {}};
      const encounter = normalized.encounter;
      if (!encounter) return {...normalized, encounter: null};
      const trap = traps[encounter.id];
      const choice = trap?.choices.some(([id]) => id === encounter.option);
      if (trap && (encounter.status === 'decision' ||
        (choice && encounter.option !== trap.fatal && encounter.status === 'passed'))) return normalized;
      return {...normalized, encounter: null};
    }
    const pastChoir = ['choir', 'stair', 'belfry', 'ossuary', 'gate'].includes(value.room) || value.flags.rubbing || value.flags.freed;
    const pastGate = ['belfry', 'ossuary', 'gate'].includes(value.room) || value.flags.felt;
    return {...value, version: 5, era: 'present', splits: {}, encounter: null, lastDeath: null, deaths: 0, clearedTraps: {
      bridge: pastChoir ? 'ledge' : null,
      gate: pastGate ? 'stair' : null,
      swing: value.flags.felt || value.flags.silenced ? 'rim' : null,
    }};
  }

  function witness(state, room = state.room) {
    return witnesses[room]?.[state.cast[room]];
  }

  function hasEvidence(state) {
    return ['candles', 'register', 'rubbing'].every(key => state.flags[key]);
  }

  function available(state, room) {
    if (!routes[state.room].includes(room)) return false;
    if (state.room === 'choir' && room === 'belfry') return !!state.flags.freed;
    if (room === 'gate') return !!state.flags.silenced;
    return true;
  }

  function points(state) {
    return Object.values(state.clearedTraps).filter(Boolean).length * 10;
  }

  function movingWitness(state) {
    return state.flags.freed && !state.flags.floodcache
      ? {name: 'Mara, the candle keeper', room: 'vestry', account: 'Mara followed the boy’s wet footprints only as far as the choir door, then turned for the vestry. “The flood left something where the book would stay dry,” she says.'}
      : null;
  }

  function transition(state, action) {
    const {type, target, now = Date.now()} = action;
    const room = state.room;
    const flag = key => ({...state, flags: {...state.flags, [key]: true}});
    const split = (next, name) => next.mode === 'race' && !next.splits?.[name]
      ? {...next, splits: {...next.splits, [name]: Math.max(0, now - next.started)}} : next;
    const startTrap = id => ({...state, lastDeath: null, encounter: {id, status: 'decision'}});
    if (state.encounter) {
      const {id, status} = state.encounter;
      const trap = traps[id];
      if (type === 'trap-choice' && status === 'decision' && trap.choices.some(([choice]) => choice === target)) {
        if (target === trap.fatal) {
          return {...state, room: 'nave', encounter: null, lastDeath: {id, option: target}, deaths: state.deaths + 1};
        }
        return {...state, encounter: {id, option: target, status: 'passed'}};
      }
      if (type === 'trap-continue' && status === 'passed') {
        const next = {...state, room: trap.destination ?? room, encounter: null, clearedTraps: {...state.clearedTraps, [id]: state.encounter.option}};
        return id === 'bridge' ? split(next, 'bridge') : next;
      }
      return state;
    }
    if (type === 'travel' && available(state, target)) {
      if (room === 'nave' && target === 'choir' && !state.clearedTraps.bridge) return startTrap('bridge');
      if (room === 'choir' && target === 'belfry' && !state.clearedTraps.gate) return startTrap('gate');
      return {...state, room: target, lastDeath: null};
    }
    if (type === 'listen' && witness(state) && !state.heard.includes(room)) {
      return {...state, heard: [...state.heard, room]};
    }
    if (type === 'inspect' && (Object.hasOwn(rooms[room].spots, target) || (room === 'belfry' && target === 'felt'))) {
      if (room === 'belfry' && target === 'underbell' && !state.clearedTraps.swing) return startTrap('swing');
      if (target === 'felt' && !state.clearedTraps.swing) return state;
      if (['candles', 'register', 'felt', 'warning', 'decree', 'satchel'].includes(target)) return flag(target);
      if (target === 'wrist') return flag('rubbing');
    }
    if (room === 'vestry' && type === 'set-era' && ['present', 'flood'].includes(target)) return {...state, era: target};
    if (room === 'vestry' && state.era === 'flood' && type === 'learn-signal') return flag('signal');
    if (room === 'vestry' && state.era === 'present' && type === 'reuse-signal' && state.flags.freed && state.flags.signal) return flag('floodcache');
    if (room === 'vestry' && type === 'identify-satchel' && target === 'Reed' && state.flags.satchel && state.flags.register) return flag('satchelIdentified');
    if (room === 'vestry' && type === 'return-satchel' && state.flags.satchelIdentified) return flag('satchelReturned');
    if (room === 'choir' && type === 'set-catch' && !state.flags.freed && ['bell', 'grate', 'weight'].includes(target)) {
      const next = {...state, flags: {...state.flags, slack: target === 'weight',
        sawSlack: target === 'weight' || state.flags.sawSlack}};
      return {...next, catch: target};
    }
    if (room === 'choir' && type === 'cut' && state.catch === 'weight' && !state.flags.freed) return split(flag('freed'), 'choir');
    if (room === 'belfry' && type === 'muffle' && state.clearedTraps.swing && state.flags.felt && !state.flags.silenced) {
      const next = split(flag('silenced'), 'bell');
      return {...next, finished: now};
    }
    if (room === 'gate' && type === 'name' && target === 'Reed' && hasEvidence(state)) return flag('linked');
    if (room === 'gate' && type === 'remember' && state.flags.linked) return flag('remembered');
    return state;
  }

  function hint(state) {
    const f = state.flags;
    if (state.room === 'nave' && state.lastDeath) return traps[state.lastDeath.id].advice;
    if (state.room === 'nave' && !f.candles) return 'Inspect the rail where the candles are sitting. Count the brass fittings as well as the flames.';
    if (state.room === 'vestry' && !f.register) return 'Look closely at the line someone tried to scratch out of the parish register.';
    if (state.room === 'vestry' && f.freed && !f.floodcache) return f.signal
      ? 'Mara is waiting here. Use the three short strokes you learned on the flood bell to call her to the waterline mark.'
      : 'Compare this room on flood night. The little bell on the desk taught the village how to call warning.';
    if (state.room === 'stair' && !f.warning) return 'Someone left a folded note on the stair. Read it before going back to the choir.';
    if (state.room === 'ossuary' && !f.decree) return 'Open the parish order resting on the stone chest.';
    if (!f.freed && state.room === 'choir') return state.catch === 'weight'
      ? 'The rope is slack. Use the loose wrist loop to free the knight.'
      : 'Inspect the wall catch. One setting lets the iron weight carry the bell’s pull.';
    if (state.room === 'belfry' && !f.silenced) return f.felt
      ? 'The cloth can soften the impact. Apply it inside the bell.'
      : 'Look beside the boy for cloth thick enough to cushion the clapper.';
    if (state.room === 'gate' || f.silenced) {
      if (f.remembered) return 'The seventh window is lit.';
      if (f.linked) return 'Ask the sexton to restore the name to the register.';
      if (hasEvidence(state)) return 'Compare the wrist stamp with the crossed-out entry, then tell the sexton which household is missing.';
      return 'The seventh socket, the parish register and the knight’s wrist strap may tell the sexton what the village forgot.';
    }
    return f.freed ? 'Follow the boy down to the belfry well.' : 'Continue to the drowned choir. The knight is caught on the bell rope.';
  }

  return {rooms, roomOrder, traps, houseMarks, householdNames, notes, journalOrder, truth, newRun, restore, witness, movingWitness, hasEvidence, available, points, transition, hint};
})();

if (typeof module !== 'undefined') module.exports = Blackthorn;
