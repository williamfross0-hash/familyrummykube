'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {rearrange,heldPieces,finitePoint}=require('../tile-layout.js');
const tile=id=>({id});
const rows=ids=>[...ids].map(tile);
const names=tiles=>tiles.map(t=>t.id).join('');
function setup(hasMelded=true){
  const board=[{uid:1,tiles:rows('abcd'),tilePosition:{x:.31,y:.22}},
    {uid:2,tiles:rows('efg'),tilePosition:{x:.64,y:.48}}];
  return {board,rack:rows('ijklmno'),before:{board,rack:rows('ijklmno')},nextSetUid:3,hasMelded};
}
function transaction(state,edits){
  const result=rearrange(state,edits);
  assert(!result.error,result.error);
  const all=s=>[...s.rack,...s.board.flatMap(x=>x.tiles)].map(t=>t.id).sort();
  assert.deepEqual(all(result),all(state));
  return {...state,...result};
}
const point={x:.48,y:.77};
for(const [kind,targetUid,beforeId,expected] of [
 ['rack',null,'i','mijklno'],['rack',null,'k','ijmklno'],['rack',null,null,'ijkl nom'.replace(' ','')],
 ['set',1,'a','mabcd'],['set',1,'c','abmcd'],['set',1,null,'abcdm'],
]){
 const state=transaction(setup(),{source:'rack',tileIds:['m'],kind,targetUid,beforeId});
 assert.equal(names(kind==='rack'?state.rack:state.board[0].tiles),expected);
}
let state=setup();
state=transaction(state,{source:'board',sourceSetUids:[1],tileIds:['b'],kind:'table',point});
assert.equal(names(state.board.find(x=>x.uid===3).tiles),'b');
assert.deepEqual(state.board.find(x=>x.uid===3).tilePosition,point);
state=transaction(state,{source:'board',sourceSetUids:[3],tileIds:['b'],kind:'set',targetUid:1,beforeId:'c'});
assert.equal(names(state.board[0].tiles),'abcd');
assert.deepEqual(state.board[0].tilePosition,{x:.31,y:.22});
state=transaction(state,{source:'board',sourceSetUids:[1,2],tileIds:['b','g'],kind:'rack',beforeId:'j'});
assert.equal(names(heldPieces(state.before,state.rack)),'bg');
assert.equal(names(state.rack),'ibgjklmno');
state=transaction(state,{source:'rack',tileIds:['b','g'],kind:'set',targetUid:1,beforeId:'d'});
assert.equal(names(state.board[0].tiles),'acbgd');
assert(!heldPieces(state.before,state.rack).length);
assert.deepEqual(state.placed,[],'original tabletop tiles are never counted as from the rack');
state=transaction(state,{source:'rack',tileIds:['k','i','j'],kind:'table',point:{x:.15,y:.63}});
assert.deepEqual(state.placed,['k','i','j']);
assert.equal(names(state.board.at(-1).tiles),'kij');
const opened=setup(false);
assert(rearrange(opened,{source:'board',sourceSetUids:[1],tileIds:['a'],kind:'rack'}).error);
assert(rearrange(opened,{source:'rack',tileIds:['i'],kind:'set',targetUid:1}).error);
const relocated=transaction(opened,{source:'board',sourceSetUids:[1,1,1,1],tileIds:[...'abcd'],kind:'table',point});
assert.equal(relocated.board[0].uid,1,'whole group relocation preserves opening membership');
assert.deepEqual(relocated.board[0].tilePosition,point);
assert.deepEqual(relocated.placed,[]);
for(const invalid of [
 {source:'board',sourceSetUids:[2],tileIds:['a'],kind:'rack'},
 {source:'rack',tileIds:['i','i'],kind:'table',point},
 {source:'rack',tileIds:['z'],kind:'table',point},
 {source:'rack',tileIds:['i'],kind:'set',targetUid:1,beforeId:'z'},
 {source:'rack',tileIds:['i'],kind:'rack',rackOrder:['i','j']},
 {source:'rack',tileIds:['i'],kind:'table',point:{x:1.1,y:0}},
]){
 assert(rearrange(setup(),invalid).error);
}
assert(!finitePoint({x:NaN,y:0}));
assert(!finitePoint({x:'0',y:0}));

// Use the actual timeout rollback dependency code with a controlled validator.
const source=fs.readFileSync(path.join(__dirname,'..','tile-turns.js'),'utf8');
const a=source.indexOf('  function recoverIndependentSets');
const b=source.indexOf('  window.resolveExpiredTileTurn',a);
const original=setup();
let incomplete=transaction(original,{source:'board',sourceSetUids:[1],tileIds:['b'],kind:'rack',beforeId:null});
incomplete=transaction(incomplete,{source:'rack',tileIds:['i','j','k'],kind:'table',point});
const context=vm.createContext({turnSnapshot:original.before,gameState:{mode:'classic',board:incomplete.board,turnPlacedTileIds:[]},
  validateSet:tiles=>({valid:tiles.length>=3,points:30})});
vm.runInContext(source.slice(a,b)+'\nthis.recover=recoverIndependentSets;',context);
const player={rack:incomplete.rack,hasMelded:true};
assert(context.recover(player));
assert.equal(names(context.gameState.board.find(s=>s.uid===1).tiles),'abcd');
const retained=context.gameState.board.find(s=>s.tiles[0].id==='i');
assert.deepEqual(retained.tilePosition,point);
assert.equal(names(retained.tiles),'ijk');
assert.equal(names(player.rack),'lmno');
assert.deepEqual(Array.from(context.gameState.turnPlacedTileIds),['i','j','k']);
console.log('PASS exact insertion order, shared anchors, original-tile holding, opening restrictions, conservation and timeout recovery of independent valid sets.');
