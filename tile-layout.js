/* Host-side tile layout transaction. Keep editing rules separate from scoring. */
(function(root){
  'use strict';
  const finitePoint=point=>point&&['x','y'].every(k=>Number.isFinite(point[k])&&point[k]>=0&&point[k]<=1);
  const insert=(items,tiles,index)=>[...items.slice(0,index),...tiles,...items.slice(index)];
  const invalid=error=>({error});
  const heldPieces=(before,rack)=>{
    if(!before)return [];
    const old=new Set(before.board.flatMap(set=>set.tiles.map(t=>t.id)));
    return rack.filter(t=>old.has(t.id));
  };
  function rearrange(state,action){
    const {board,rack,before,nextSetUid,hasMelded}=state;
    const {tileIds:ids,source,sourceSetUids,kind,targetUid,beforeId,point,rackOrder,memberships}=action;
    if(!before||!Array.isArray(ids)||!ids.length||ids.length>128||
        ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length||
        !['rack','board'].includes(source)||!['rack','table','set'].includes(kind))
      return invalid('That tile selection is no longer available.');
    if(kind==='table'&&!finitePoint(point))return invalid('Drop the tiles within the tabletop.');
    const racks=new Map(rack.map(tile=>[tile.id,tile]));
    const sets=new Map(board.map(set=>[set.uid,set]));
    const moved=new Set(ids);
    if(source==='board'&&(!Array.isArray(sourceSetUids)||sourceSetUids.length!==ids.length))
      return invalid('That table selection changed. Select the tiles again.');
    const tiles=ids.map((id,i)=>source==='rack'?racks.get(id):sets.get(sourceSetUids[i])?.tiles.find(t=>t.id===id));
    if(tiles.some(t=>!t))return invalid('That selection changed. Select the tiles again.');
    if(kind==='set'&&!sets.has(targetUid))return invalid('That group is no longer on the tabletop.');

    const initialBoard=new Set(before.board.flatMap(set=>set.tiles.map(tile=>tile.id)));
    const initialRack=new Set(before.rack.map(tile=>tile.id));
    const completeSource=source==='board'&&kind==='table'&&
      sourceSetUids.every(uid=>uid===sourceSetUids[0])&&sets.get(sourceSetUids[0]).tiles.length===ids.length;
    const oldSet=completeSource?sets.get(sourceSetUids[0]):null;
    const onlyPosition=oldSet?.tiles.every((tile,i)=>tile.id===ids[i]);
    if(!hasMelded&&!onlyPosition&&(ids.some(id=>initialBoard.has(id))||
        (kind==='set'&&sets.get(targetUid).tiles.some(tile=>initialBoard.has(tile.id)))))
      return invalid('Complete your initial meld before changing an existing tabletop group.');

    let rackSource=rack;
    if(kind==='rack'&&rackOrder!==undefined){
      if(!Array.isArray(rackOrder)||rackOrder.length!==rack.length||new Set(rackOrder).size!==rack.length||
        rackOrder.some(id=>!racks.has(id)))return invalid('Your rack changed. Select the tiles again.');
      rackSource=rackOrder.map(id=>racks.get(id));
    }
    const nextBoard=board.map(set=>{
      if(source==='rack'||!set.tiles.some(tile=>moved.has(tile.id)))return set;
      const tiles=set.tiles.filter(tile=>!moved.has(tile.id));
      const anchor=memberships?.[set.uid];
      const keep=tiles.length&&tiles[0].id!==set.tiles[0].id&&
        anchor?.id===tiles[0].id&&finitePoint(anchor.point);
      return {...set,tiles,...(keep?{tilePosition:anchor.point}:{})};
    });
    let nextRack=source==='rack'?rackSource.filter(t=>!moved.has(t.id)):rackSource.slice();
    let nextUid=nextSetUid;
    if(kind==='rack'){
      const index=beforeId==null?nextRack.length:nextRack.findIndex(t=>t.id===beforeId);
      if(index<0)return invalid('That spot on the rack changed. Try again.');
      nextRack=insert(nextRack,tiles,index);
    }else if(kind==='set'){
      const i=nextBoard.findIndex(set=>set.uid===targetUid), target=nextBoard[i];
      const index=beforeId==null?target.tiles.length:target.tiles.findIndex(t=>t.id===beforeId);
      if(index<0)return invalid('That group changed. Select the tiles again.');
      nextBoard[i]={...target,tiles:insert(target.tiles,tiles,index),
        ...(index===0&&finitePoint(point)?{tilePosition:point}:{})};
    }else{
      const value={uid:oldSet?.uid??nextUid++,tiles,tilePosition:{x:point.x,y:point.y}};
      if(oldSet)nextBoard[nextBoard.findIndex(set=>set.uid===oldSet.uid)]=value;
      else nextBoard.push(value);
    }
    const settled=nextBoard.filter(set=>set.tiles.length);
    return {board:settled,rack:nextRack,nextSetUid:nextUid,
      placed:[...new Set(settled.flatMap(set=>set.tiles).map(t=>t.id).filter(id=>initialRack.has(id)))]};
  }
  // Linking is a drafting convenience. Only the game's validator can score a meld.
  function canLink(tiles, validate){
    if(tiles.length<2||tiles.some(tile=>!tile))return false;
    if(validate(tiles).valid)return true;
    const colors=['red','blue','black','orange'];
    const ordinary=tiles.filter(tile=>!tile.jokerType);
    if(!ordinary.length)return false;
    const first=ordinary[0];
    // For a run, fill a missing position or extend a boundary. For a group,
    // only the same number in another color can complete the draft.
    for(let index=0;index<=tiles.length;index++){
      const original=tiles.indexOf(first);
      const offset=index-original-(index<=original?1:0);
      const numbers=new Set([first.number,first.number+offset]);
      for(const number of numbers){
        if(number<1||number>13)continue;
        for(const color of colors){
          const tile={id:'link-probe',number,color};
          if(validate(insert(tiles,[tile],index)).valid)return true;
        }
      }
    }
    return false;
  }
  // The normal draw restores the turn snapshot. Keep purely spatial edits
  // while leaving its original tile memberships in charge of the rollback.
  function retainSetPositions(original, current){
    if(!original)return;
    const byUid=new Map(current.map(set=>[set.uid,set]));
    for(const set of original){
      const visible=byUid.get(set.uid);
      if(visible?.tiles.length===set.tiles.length&&
          visible.tiles.every((tile,i)=>tile.id===set.tiles[i].id)&&finitePoint(visible.tilePosition))
        set.tilePosition={...visible.tilePosition};
    }
  }
  const api={rearrange,heldPieces,finitePoint,canLink,retainSetPositions};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.FGTileLayout=api;
})(globalThis);
