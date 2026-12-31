/* Four-seat Family Mahjong. Host-owned state; publish only publicState(). */
const FGMahjong = (() => {
  const suits = ['Characters', 'Bamboo', 'Dots'];
  const honors = ['East', 'South', 'West', 'North', 'Red dragon', 'Green dragon', 'White dragon'];
  const bonus = ['Plum', 'Orchid', 'Chrysanthemum', 'Bamboo flower', 'Spring', 'Summer', 'Autumn', 'Winter'];
  const next = (seat) => (seat + 1) % 4;
  const tileName = (tile) => tile < 27
    ? (tile % 9 + 1) + ' ' + suits[Math.floor(tile / 9)]
    : (honors[tile - 27] || bonus[tile - 34]);
  const deck = () => Array.from({length: 144}, (_, i) => i < 136 ? Math.floor(i / 4) : i - 102);
  const count = (tiles, tile) => tiles.filter((value) => value === tile).length;

  function winning(tiles, exposed = 0) {
    const sets = 4 - exposed;
    if (sets < 0 || tiles.length !== sets * 3 + 2) return false;
    const numbers = Array(34).fill(0);
    for (const tile of tiles) {
      if (!Number.isInteger(tile) || tile < 0 || tile >= 34 || ++numbers[tile] > 4) return false;
    }
    if (!exposed && numbers.filter((n) => n === 2).length === 7) return true;
    function melds() {
      const i = numbers.findIndex(Boolean);
      if (i < 0) return true;
      if (numbers[i] >= 3) {
        numbers[i] -= 3;
        const valid = melds();
        numbers[i] += 3;
        if (valid) return true;
      }
      if (i < 27 && i % 9 <= 6 && numbers[i + 1] && numbers[i + 2]) {
        numbers[i]--; numbers[i + 1]--; numbers[i + 2]--;
        const valid = melds();
        numbers[i]++; numbers[i + 1]++; numbers[i + 2]++;
        if (valid) return true;
      }
      return false;
    }
    for (let i = 0; i < numbers.length; i++) {
      if (numbers[i] < 2) continue;
      numbers[i] -= 2;
      const valid = melds();
      numbers[i] += 2;
      if (valid) return true;
    }
    return false;
  }

  function end(state, seat = null, draw = false) {
    state.phase = 'finished';
    state.offer = null;
    state.claims = [];
    state.result = {seat, method: seat === null ? 'exhausted' : draw ? 'self-draw' : 'discard',
      points: seat === null ? 0 : (draw ? 2 : 1) + state.bonus[seat].length};
  }

  function drawTile(state, seat, replacement = false) {
    while (state.wall.length) {
      const tile = replacement ? state.wall.pop() : state.wall.shift();
      if (tile < 34) {
        state.hands[seat].push(tile);
        return;
      }
      state.bonus[seat].push(tile);
      replacement = true;
    }
    end(state);
  }

  function start(wall, dealer = 0) {
    const required = deck();
    if (wall.length !== required.length || [...wall].sort((a,b) => a-b).some((tile,i) => tile !== required[i]))
      throw new Error('Invalid Mahjong wall');
    const state = {
      wall: [...wall], dealer, actor: dealer, phase: 'discard',
      hands: [[], [], [], []], bonus: [[], [], [], []], river: [[], [], [], []],
      melds: [[], [], [], []], offer: null, claims: [], result: null, event: 0, selfDraw: true,
    };
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 4; j++) drawTile(state, (dealer + j) % 4);
    drawTile(state, dealer);
    return state;
  }

  function availableChows(hand, tile) {
    if (tile >= 27) return [];
    const suitStart = Math.floor(tile / 9) * 9;
    return [-2,-1,0].map((offset) => tile + offset)
      .filter((first) => first >= suitStart && first + 2 < suitStart + 9)
      .map((first) => [first,first+1,first+2].filter((n) => n !== tile))
      .filter((pair) => pair.every((n) => hand.includes(n)));
  }

  function claimOptions(state, seat, rank) {
    const {tile, from} = state.offer;
    const hand = state.hands[seat];
    if (rank === 'win')
      return winning([...hand,tile], state.melds[seat].length) ? [{type:'win'}] : [];
    if (rank === 'chow')
      return seat === next(from) ? availableChows(hand,tile).map((tiles) => ({type:'chow',tiles})) : [];
    const copies = count(hand,tile);
    return [...(copies >= 2 ? [{type:'pung',tiles:[tile,tile]}] : []),
      ...(copies >= 3 && state.wall.length ? [{type:'kong',tiles:[tile,tile,tile]}] : [])];
  }

  function advanceClaim(state) {
    if (state.claims.length) {
      state.actor = state.claims[0].seat;
      state.phase = 'claim';
      return;
    }
    state.actor = next(state.offer.from);
    state.offer = null;
    state.phase = 'draw';
    state.selfDraw = false;
  }

  function choices(state, seat) {
    if (seat !== state.actor || state.result) return [];
    if (state.phase === 'claim')
      return [...claimOptions(state,seat,state.claims[0].rank),{type:'pass'}];
    if (state.phase === 'draw') return [{type:'draw'}];
    const hand = state.hands[seat];
    const options = [...new Set(hand)].sort((a,b)=>a-b).map((tile)=>({type:'discard',tile}));
    if (state.selfDraw && winning(hand,state.melds[seat].length)) options.unshift({type:'win'});
    if (state.wall.length) for (const tile of new Set(hand))
      if (count(hand,tile) === 4) options.unshift({type:'closed-kong',tile});
    return options;
  }

  function take(hand, tiles) {
    for (const tile of tiles) hand.splice(hand.indexOf(tile),1);
  }

  // Only move indices from the current host-generated options are accepted.
  function play(state, seat, index) {
    if (!Number.isInteger(index)) return false;
    const action = choices(state,seat)[index];
    if (!action) return false;
    state.event++;
    const hand = state.hands[seat];
    if (action.type === 'win') return end(state,seat,state.phase !== 'claim'), true;
    if (action.type === 'draw') {
      state.phase = 'discard';
      state.selfDraw = true;
      drawTile(state,seat);
    } else if (action.type === 'discard') {
      take(hand,[action.tile]);
      state.river[seat].push(action.tile);
      state.offer = {tile:action.tile,from:seat};
      const opponents = [1,2,3].map((i)=>(seat+i)%4);
      state.claims = ['win','set','chow'].flatMap((rank)=>opponents
        .filter((other)=>claimOptions(state,other,rank).length)
        .map((other)=>({seat:other,rank})));
      advanceClaim(state);
    } else if (action.type === 'pass') {
      const passed = state.claims.shift();
      if (passed.rank === 'win') state.claims = state.claims.filter((c)=>c.seat !== seat || c.rank !== 'win');
      advanceClaim(state);
    } else if (action.type === 'closed-kong') {
      const tiles = Array(4).fill(action.tile);
      take(hand,tiles);
      state.melds[seat].push({type:'kong',tiles,closed:true});
      state.selfDraw = true;
      drawTile(state,seat,true);
    } else {
      const {tile,from} = state.offer;
      take(hand,action.tiles);
      state.river[from].pop();
      state.melds[seat].push({type:action.type,tiles:[...action.tiles,tile].sort((a,b)=>a-b),from});
      state.claims = [];
      state.offer = null;
      state.phase = 'discard';
      state.selfDraw = action.type === 'kong';
      if (state.selfDraw) drawTile(state,seat,true);
    }
    return true;
  }

  function publicState(state) {
    return {dealer:state.dealer, event:state.event, actor:state.actor, phase:state.phase,
      remaining:state.wall.length, counts:state.hands.map((hand)=>hand.length), bonus:state.bonus,
      river:state.river, offer:state.offer, result:state.result,
      melds:state.melds.map((melds)=>melds.map((meld)=>meld.closed
        ? {type:meld.type,closed:true,tiles:[null,null,null,null]} : meld))};
  }
  return Object.freeze({deck,tileName,start,winning,choices,play,publicState});
})();
