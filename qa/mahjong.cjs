const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const M = vm.runInNewContext(readFileSync(join(__dirname,'../mahjong-rules.js'),'utf8')+'\nFGMahjong');

function option(state,type) { return M.choices(state,state.actor).findIndex((a)=>a.type===type); }
function act(state,type) { assert(M.play(state,state.actor,option(state,type)),type); }
function inventory(state) {
  return [...state.wall,...state.hands.flat(),...state.bonus.flat(),...state.river.flat(),
    ...state.melds.flat().flatMap((meld)=>meld.tiles)].sort((a,b)=>a-b).join(',');
}

assert.equal(M.deck().length,144);
assert(M.winning([0,1,2,3,4,5,9,10,11,27,27,27,31,31]));
assert(M.winning([0,0,1,1,2,2,9,9,10,10,27,27,31,31]));
assert(!M.winning([0,0,0,0,2,2,9,9,10,10,27,27,31,31]));
assert(!M.winning([7,8,9,0,1,2,9,10,11,27,27,27,31,31]));
for(let seed=1;seed<=100;seed++){
  let n=seed;
  const random=()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296};
  const wall=[...M.deck()];
  for(let i=wall.length-1;i;i--){const j=Math.floor(random()*(i+1));[wall[i],wall[j]]=[wall[j],wall[i]]}
  const state=M.start(wall,seed%4);
  assert.equal(state.hands[state.actor].length,14);
  assert(!M.play(state,(state.actor+1)%4,0));
  assert(!M.play(state,state.actor,-1));
  for(let turn=0;!state.result && turn<900;turn++){
    const options=M.choices(state,state.actor);
    assert(options.length);
    const win=option(state,'win');
    assert(M.play(state,state.actor,win>=0?win:Math.floor(random()*options.length)));
    assert.equal(inventory(state),M.deck().join(','));
    const view=M.publicState(state);
    assert(!('hands' in view || 'wall' in view || 'claims' in view));
    for(const meld of view.melds.flat())if(meld.closed)assert(meld.tiles.every((tile)=>tile===null));
    assert.deepEqual(JSON.parse(JSON.stringify(state)),JSON.parse(JSON.stringify(structuredClone(state))));
  }
  assert(state.result);
}

const priority=M.start(M.deck());
priority.actor=0;
priority.hands=[[5],[3,4],[5,5,5],[0,1,2,3,4,9,10,11,12,13,14,27,27]];
act(priority,'discard');
assert.equal(priority.actor,3);
assert.equal(option(priority,'win'),0);
act(priority,'pass');
assert.equal(priority.actor,2);
assert(option(priority,'pung')>=0);
assert(option(priority,'kong')>=0);
act(priority,'pass');
assert.equal(priority.actor,1);
act(priority,'chow');
assert.equal(priority.phase,'discard');
assert.equal(priority.river[0].length,0);
assert.equal(priority.melds[1][0].type,'chow');

const scoring=M.start(M.deck(),1);
scoring.hands[1]=[0,1,2,3,4,5,9,10,11,27,27,27,31,31];
scoring.bonus[1]=[34,36];
act(scoring,'win');
assert.equal(scoring.result.points,4);
assert.equal(scoring.result.method,'self-draw');
console.log('PASS 100 complete seeded hands, 144-tile conservation, private view, claim priority and hand scoring.');
