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
    const {tileIds:ids,source,sourceSetUids,kind,targetUid,beforeId,point,rackOrder}=action;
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
    const nextBoard=board.map(set=>source==='rack'?set:{...set,tiles:set.tiles.filter(t=>!moved.has(t.id))});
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
      nextBoard[i]={...target,tiles:insert(target.tiles,tiles,index)};
    }else{
      const value={uid:oldSet?.uid??nextUid++,tiles,tilePosition:{x:point.x,y:point.y}};
      if(oldSet)nextBoard[nextBoard.findIndex(set=>set.uid===oldSet.uid)]=value;
      else nextBoard.push(value);
    }
    const settled=nextBoard.filter(set=>set.tiles.length);
    return {board:settled,rack:nextRack,nextSetUid:nextUid,
      placed:[...new Set(settled.flatMap(set=>set.tiles).map(t=>t.id).filter(id=>initialRack.has(id)))]};
  }
  const api={rearrange,heldPieces,finitePoint};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.FGTileLayout=api;
})(globalThis);
