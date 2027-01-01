'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {rearrange,heldPieces,finitePoint,canLink,retainSetPositions}=require('../tile-layout.js');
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

// Detach a leading tile without pulling the remaining set toward its old anchor.
const restPoint={x:.41,y:.22};
const detached=transaction(setup(),{source:'board',sourceSetUids:[1],tileIds:['a'],
  kind:'table',point,memberships:{1:{id:'b',point:restPoint}}});
assert.deepEqual(detached.board[0].tilePosition,restPoint);
const relinked=transaction(detached,{source:'board',sourceSetUids:[3],tileIds:['a'],
  kind:'set',targetUid:1,beforeId:'b',point:{x:.31,y:.22}});
assert.equal(names(relinked.board[0].tiles),'abcd');
assert.deepEqual(relinked.board[0].tilePosition,{x:.31,y:.22});

const numbered=(number,color)=>({number,color});
const valid=tiles=>({valid:tiles.length===3&&(tiles.every(t=>t.color===tiles[0].color&&t.number===tiles[0].number+tiles.indexOf(t))
  ||tiles.every(t=>t.number===tiles[0].number)&&new Set(tiles.map(t=>t.color)).size===3)});
assert(canLink([numbered(4,'red'),numbered(6,'red')],valid),'one missing position in a run');
assert(canLink([numbered(4,'red'),numbered(4,'blue')],valid),'possible equal-number group');
assert(!canLink([numbered(4,'red'),numbered(7,'red')],valid),'unrelated in a three-tile run');
assert(!canLink([numbered(4,'red'),numbered(5,'blue')],valid),'incompatible colors and numbers');

// A position-only move survives the ordinary draw restoration.
const arrangement=setup();
const next=arrangement.board.map(set=>({...set,tilePosition:point}));
next[1].tiles=rows('efx');
retainSetPositions(arrangement.board,next);
assert.deepEqual(arrangement.board[0].tilePosition,point);
assert.deepEqual(arrangement.board[1].tilePosition,{x:.64,y:.48});

// Use the actual timeout rollback dependency code with a controlled validator.
const source=fs.readFileSync(path.join(__dirname,'..','tile-turns.js'),'utf8');
const a=source.indexOf('  function recoverIndependentSets');
const b=source.indexOf('  window.resolveExpiredTileTurn',a);
const original=setup();
let incomplete=transaction(original,{source:'board',sourceSetUids:[1],tileIds:['b'],kind:'rack',beforeId:null});
incomplete=transaction(incomplete,{source:'rack',tileIds:['i','j','k'],kind:'table',point});
const context=vm.createContext({window:{},turnSnapshot:original.before,gameState:{mode:'classic',board:incomplete.board,turnPlacedTileIds:[]},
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

const {nearestEdge,splitDraftRows}=require('../tile-layout.js');
const edgeTile={rect:{left:100,right:140,top:100,bottom:150,width:40,height:50}};
for(const [x,y,side] of [[101,125,'left'],[138,125,'right'],[120,102,'top'],[120,148,'bottom'],[146,125,'right']]){
  assert.equal(nearestEdge([edgeTile],x,y)?.side,side);
}
assert.equal(nearestEdge([edgeTile],170,125),null);
const sideBySide=transaction(setup(),{
  source:'rack',tileIds:['i'],kind:'set',targetUid:1,joinUid:2,beforeId:'e',
  pitch:.04,point
});
assert.deepEqual(sideBySide.board.map(set=>names(set.tiles)),['abcdiefg']);
const stacked=transaction(setup(),{
  source:'rack',tileIds:['i'],kind:'table',point,shift:{uid:2,point:{x:.64,y:.54}}
});
assert.deepEqual(stacked.board[0].tilePosition,{x:.31,y:.22});
assert.deepEqual(stacked.board[1].tilePosition,{x:.64,y:.54});
assert.equal(names(stacked.board.at(-1).tiles),'i');
const row=[
  {id:'a',number:3,color:'red'},{id:'b',number:4,color:'red'},{id:'c',number:5,color:'red'},
  {id:'x',number:2,color:'blue'},
  {id:'d',number:9,color:'black'},{id:'e',number:9,color:'orange'},{id:'f',number:9,color:'red'}
];
const recognized=splitDraftRows([{uid:1,tiles:row,tilePosition:{x:.125,y:.25},tilePitch:.0625}],2,valid);
assert.deepEqual(recognized.board.map(set=>names(set.tiles)),['abc','x','def']);
assert.deepEqual(recognized.board.map(set=>set.tilePosition.x),[.125,.3125,.375]);
assert.equal(recognized.nextSetUid,4);
console.log('PASS nearest edges, horizontal and vertical insertion, and rule recognition in the player’s unchanged row order.');


// Holding a tile finds a legal contiguous span within a longer draft,
// while a short selection can still act on any individual face.
const {validSpanAt}=require('../tile-layout.js');
assert.deepEqual(validSpanAt(row,1,valid),{start:0,end:3});
assert.deepEqual(validSpanAt(row,5,valid),{start:4,end:7});
assert.equal(validSpanAt(row,3,valid),null);
assert.equal(validSpanAt(row,8,valid),null);
const freeRow=transaction(setup(),{source:'rack',kind:'table',tileIds:['j','i','k'],
  point,pitch:.0625});
assert.equal(freeRow.board.at(-1).tilePitch,.0625);
assert.equal(names(freeRow.board.at(-1).tiles),'jik');
console.log('PASS hold finds only a valid consecutive span, and free drafts retain their visual order.');

// The same draft row stays intact during edits. Settlement retains its
// independent legal spans in place and returns its one unfinished tile.
const mixedRow={uid:12,tiles:row,tilePosition:{x:.125,y:.25},tilePitch:.0625};
const settlement=vm.createContext({window:{FGTileLayout:{heldPieces,splitDraftRows}},turnSnapshot:{board:[],rack:row},
  gameState:{mode:'classic',board:[mixedRow],turnPlacedTileIds:row.map(t=>t.id),nextSetUid:13},
  validateSet:valid,GAME_MODES:{classic:{initialMeld:30}}});
vm.runInContext(source.slice(a,b),settlement);
const mixedActor={rack:[],hasMelded:true};
assert.equal(names(settlement.gameState.board[0].tiles),'abcxdef');
assert.equal(settlement.window.settleTileDraftsForEndTurn(mixedActor),false);
assert.deepEqual(Array.from(settlement.gameState.board,set=>names(set.tiles)),['abc','def']);
assert.deepEqual(Array.from(settlement.gameState.board,set=>set.tilePosition.x),[.125,.375]);
assert.equal(names(mixedActor.rack),'x');
console.log('PASS only End Turn settles a mixed draft row while keeping valid spans in place.');

// Removing an interior tile leaves both remaining portions anchored.
const sourceRow=setup();
const separated=transaction(sourceRow,{source:'board',sourceSetUids:[1],tileIds:['b'],
  kind:'table',point,memberships:{1:{id:'a',point:sourceRow.board[0].tilePosition,
    segments:[{id:'a',point:sourceRow.board[0].tilePosition},{id:'c',point:{x:.43,y:.22}}]}}});
assert.deepEqual(separated.board.map(set=>names(set.tiles)),['a','cd','efg','b']);
assert.deepEqual(separated.board.slice(0,2).map(set=>set.tilePosition.x),[.31,.43]);
assert.equal(new Set(separated.board.map(set=>set.uid)).size,separated.board.length);
console.log('PASS removing the middle leaves a gap and preserves both surviving anchors.');

const {alignedEdge}=require('../tile-layout.js');
assert.equal(alignedEdge([edgeTile],{left:143,right:183,top:100})?.side,'right');
assert.equal(alignedEdge([edgeTile],{left:58,right:98,top:100})?.side,'left');
assert.equal(alignedEdge([edgeTile],{left:143,right:183,top:125}),null);
console.log('PASS an adjacent face snaps by its edge without needing to cover another tile.');
