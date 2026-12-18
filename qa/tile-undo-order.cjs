const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','tile-placement.js'),'utf8');
const start=source.indexOf('  let sortKind=null;');
const end=source.indexOf('  function layoutSortedRack(){',start);
assert(start>=0&&end>start,'Rack ordering helpers missing');
const ids=['red-3-a','red-4-a','red-5-a','red-3-b','blue-10','joker-a'];
const snapshotOrder=[ids[2],ids[0],ids[1],ids[5],ids[4],ids[3]];
for(const mode of ['classic','twist','tournament','megawrap']){
  for(const host of [true,false]){
    const state={code:'room',tileRoundId:'round-1',mode,turnIndex:0,tilePlacementToken:'start',turnPlacedTileIds:[]};
    let nodes=[],current=true;
    const clicks={};
    const rack={
      querySelectorAll:()=>nodes,
      appendChild(node){nodes=nodes.filter(n=>n!==node);nodes.push(node);}
    };
    const render=(order,margin='')=>{nodes=order.map(id=>({dataset:{piece:id},style:{marginInlineStart:margin}}));};
    const context=vm.createContext({rack,gameState:state,myPlayerId:'me',isHost:host,active:()=>current,
      $:id=>({addEventListener:(_,fn)=>{clicks[id]=fn;}}),clearSelection(){}});
    vm.runInContext(source.slice(start,end)+
      '\nthis.update=maintainUndoRackOrder;this.setKind=k=>sortKind=k;this.getKind=()=>sortKind;this.group=(ids)=>ids.forEach(id=>sortedSets.set(id,ids));this.getGroup=id=>sortedSets.get(id);this.clear=()=>sortedSets.clear();',context);
    const check=expected=>assert.deepEqual(nodes.map(n=>n.dataset.piece),expected);
    context.setKind('run');
    render(snapshotOrder);
    const group=snapshotOrder.slice(0,3);
    nodes[3].style.marginInlineStart='clamp(7px, 1vw, 16px)';
    context.group(group);
    context.update();
    // A single or multi-tile placement changes membership but not the turn token.
    state.turnPlacedTileIds=group;
    context.clear();
    render(snapshotOrder.slice(3));context.update();
    // Undo state contains all original tiles but in the host snapshot's order.
    state.tilePlacementToken='undo-1';state.turnPlacedTileIds=[];
    context.setKind('group');
    render(ids);context.update();check(snapshotOrder);
    assert.equal(context.getKind(),'run');
    assert.deepEqual(Array.from(context.getGroup(group[0])),group);
    assert.equal(nodes[3].style.marginInlineStart,'clamp(7px, 1vw, 16px)');
    // Re-rendering from the host's state must not scramble the restored rack.
    context.clear();render(ids);context.update();check(snapshotOrder);
    // An explicit sort replaces the old snapshot.
    clicks['btn-sort-groups']();context.clear();
    const newOrder=ids.slice().reverse();
    render(newOrder);context.update();check(newOrder);
    state.turnPlacedTileIds=[ids[0]];
    render(newOrder.filter(id=>id!==ids[0]));context.update();
    state.tilePlacementToken='undo-2';state.turnPlacedTileIds=[];
    render(ids);context.update();check(newOrder);
    assert.equal(context.getKind(),'group');
    // A different rack cannot be reordered by a stale snapshot.
    state.tilePlacementToken='new-turn';
    const changed=[...ids,'drawn'];render(changed);context.update();check(changed);
    // Different round and inactive turn both invalidate prior snapshots.
    state.tileRoundId='round-2';state.tilePlacementToken='new-round';
    render(ids);context.update();check(ids);
    current=false;context.update();
    current=true;state.tilePlacementToken='later';render(newOrder);context.update();check(newOrder);
    console.log(mode,host?'host':'guest','sorted rack undo passed');
  }
}
