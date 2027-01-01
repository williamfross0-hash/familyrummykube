// The manual form of the existing host turn recovery must conserve tiles and
// must leave the ordinary End Turn or draw path responsible for the handoff.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const file=process.argv[2]||path.join(__dirname,'..','tile-turns.js');
const full=fs.readFileSync(file,'utf8');
const seam='  // General rule corrections shared by manual moves, bots and timer resolution.';
assert(full.includes(seam));
const source=full.split(seam)[0]+'})();';
const tile=(id,number,color)=>({id,number,color});
const group=(uid,tiles,tilePosition={x:.2,y:.4})=>({uid,tiles,tilePosition});
const n=(prefix,number)=>['r','b','k'].map(color=>tile(prefix+color,number,color));
function valid(tiles){
  const match=tiles.length>=3&&tiles.length<=4&&new Set(tiles.map(t=>t.color)).size===tiles.length&&tiles.every(t=>t.number===tiles[0].number);
  return {valid:match,points:match?tiles.length*tiles[0].number:0};
}
function configure(before,board,rack,{hasMelded=false,placed=[],minimum=30}={}){
  const actor={rack:[...rack],hasMelded};
  const state={mode:'classic',players:[actor],board:[...board],nextSetUid:100,turnPlacedTileIds:placed};
  const original=new Set(before.board.flatMap(s=>s.tiles.map(t=>t.id)));
  const mocks={
    window:{FGTileLayout:{heldPieces:(_,tiles)=>tiles.filter(t=>original.has(t.id))}},
    gameState:state,turnSnapshot:before,validateSet:valid,GAME_MODES:{classic:{initialMeld:minimum}},
    computeCurrentMeldPoints:()=>state.board.filter(s=>!s.tiles.some(t=>original.has(t.id))).reduce((sum,s)=>sum+valid(s.tiles).points,0)
  };
  vm.runInNewContext(source,mocks);
  return {actor,state,settle:()=>mocks.window.settleTileDraftsForEndTurn(actor)};
}
function ids(tiles){return Array.from(tiles,t=>t.id).sort();}
function conserved(before,state,actor){
  assert.deepEqual(ids([...state.board.flatMap(s=>s.tiles),...actor.rack]),ids([...before.board.flatMap(s=>s.tiles),...before.rack]));
}
// Mixed, first eligible opening. Legal placement coordinates stay intact.
{
  const old=group(1,n('o',9)), kept=group(5,n('k',10),{x:.7,y:.6}), loose=tile('loose',3,'r');
  const before={board:[old],rack:[...kept.tiles,loose]};
  const {actor,state,settle}=configure(before,[old,kept,group(6,[loose])],[],{placed:ids(before.rack)});
  assert.equal(settle(),false);
  assert.deepEqual(Array.from(state.board),[old,kept]);
  assert.deepEqual(ids(actor.rack),['loose']);
  assert.deepEqual(Array.from(state.turnPlacedTileIds).sort(),ids(kept.tiles));
  conserved(before,state,actor);
}
// An invalid reshuffle or held public tile restores the connected original
// component. A separate legal group and a legal rack-only remainder survive.
{
  const a=n('a',9), b=n('b',8), good=n('g',12), trio=n('s',9), loose=tile('loose',1,'r');
  const a0=group(1,a), b0=group(2,b);
  const independent=group(6,good,{x:.22,y:.63});
  const before={board:[a0,b0],rack:[...good,...trio,loose]};
  // The mixed group is valid because the public joker-position is represented
  // here by its original black tile plus three rack colors including yellow.
  const remainder=[tile('sr',9,'r'),tile('sb',9,'b'),tile('sy',9,'y')];
  before.rack=[...good,...remainder,loose];
  const current=[group(1,[...remainder,a[2]],{x:.55,y:.35}),group(7,[a[0],b[0],loose]),independent,group(2,b.slice(1))];
  const {actor,state,settle}=configure(before,current,[a[1]],{hasMelded:true,placed:ids(before.rack)});
  assert.equal(settle(),false);
  assert(state.board.includes(a0)&&state.board.includes(b0)&&state.board.includes(independent));
  const saved=state.board.find(s=>s.uid===100);
  assert.deepEqual(ids(saved.tiles),ids(remainder));
  assert.equal(saved.tilePosition,current[0].tilePosition);
  assert.deepEqual(ids(actor.rack),['loose']);
  conserved(before,state,actor);
}
// An invalid addition can be detached without resetting a valid public set's
// current location, even if another legal player group sits elsewhere.
{
  const old=group(2,n('o',9)), legal=group(7,n('v',12)), bad=tile('bad',8,'b');
  const moved=group(old.uid,[...old.tiles,bad],{x:.8,y:.8});
  const before={board:[old],rack:[...legal.tiles,bad]};
  const {state,actor,settle}=configure(before,[moved,legal],[],{hasMelded:true});
  assert.equal(settle(),false);
  assert.equal(state.board[0].tilePosition,moved.tilePosition);
  assert.deepEqual(ids(state.board[0].tiles),ids(old.tiles));
  assert.deepEqual(ids(actor.rack),['bad']);
  conserved(before,state,actor);
}
// All invalid uses the normal zero-placement draw branch, with all tiles
// back in the rack. Below-minimum clean or mixed openings choose normal draw.
{
  const weak=n('w',2), lone=tile('x',5,'r');
  const before={board:[],rack:[...weak,lone]};
  const all=configure(before,[group(4,[lone])],weak,{placed:['x']});
  assert.equal(all.settle(),false);
  assert.equal(all.state.board.length,0);
  assert.equal(all.state.turnPlacedTileIds.length,0);
  conserved(before,all.state,all.actor);
  const justWeak=configure(before,[group(4,weak)],[lone],{placed:ids(weak)});
  assert.equal(justWeak.settle(),true);
  const mixed=configure(before,[group(4,weak),group(5,[lone])],[],{placed:ids(before.rack)});
  assert.equal(mixed.settle(),true);
  assert.equal(mixed.state.board.length,2,'ordinary draw owns the one snapshot restore');
}
console.log('PASS manual End Turn recovery, legal coordinates, opening minimum, connected restoration and tile conservation');
