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
  function validSpanAt(tiles,index,validate){
    if(index<0||index>=tiles.length)return null;
    for(let length=tiles.length;length>=3;length--){
      for(let start=Math.max(0,index-length+1);start<=Math.min(index,tiles.length-length);start++){
        const end=start+length;
        const candidate=tiles.slice(start,end);
        if(candidate.every(Boolean)&&validate(candidate).valid)return {start,end};
      }
    }
    return null;
  }
  // Pick the closest physical edge of the tile under the pointer, or of a
  // nearby tile. A generous cross-axis overlap is never used to jump rows.
  function nearestEdge(tiles,x,y){
    let best=null;
    for(const tile of tiles){
      const {left,right,top,bottom,width,height}=tile.rect;
      const covered=x>=left&&x<=right&&y>=top&&y<=bottom;
      if(!covered&&(x<left-width*.24||x>right+width*.24||
          y<top-height*.18||y>bottom+height*.18))continue;
      const horizontal=y>=top&&y<=bottom;
      const vertical=x>=left&&x<=right;
      const edges=[];
      if(horizontal)edges.push(['left',Math.abs(x-left)],['right',Math.abs(x-right)]);
      if(vertical)edges.push(['top',Math.abs(y-top)],['bottom',Math.abs(y-bottom)]);
      for(const [side,distance] of edges){
        if(!best||covered&&!best.covered||covered===best.covered&&distance<best.distance)
          best={tile,side,distance,covered};
      }
    }
    return best;
  }
  // A drop beside a tile is measured edge-to-edge as well as by the pointer.
  // This lets a tile fit back into a visible gap without covering a neighbor.
  function alignedEdge(tiles,placed){
    if(!placed)return null;
    let nearest=null;
    for(const tile of tiles){
      const {left,right,top,width,height}=tile.rect;
      if(Math.abs(placed.top-top)>height*.24)continue;
      for(const [side,gap] of [['left',left-placed.right],['right',placed.left-right]]){
        if(gap< -width*.2||gap>width*.2)continue;
        const distance=Math.abs(gap);
        if(!nearest||distance<nearest.distance)nearest={tile,side,distance};
      }
    }
    return nearest;
  }
  function rearrange(state,action){
    const {board,rack,before,nextSetUid,hasMelded}=state;
    const {tileIds:ids,source,sourceSetUids,kind,targetUid,joinUid,beforeId,point,pitch,shift,rackOrder,memberships}=action;
    if(!before||!Array.isArray(ids)||!ids.length||ids.length>128||
        ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length||
        !['rack','board'].includes(source)||!['rack','table','set'].includes(kind))
      return invalid('That tile selection is no longer available.');
    if(kind==='table'&&(!finitePoint(point)||shift&&!finitePoint(shift.point)))
      return invalid('Drop the tiles within the tabletop.');
    const racks=new Map(rack.map(tile=>[tile.id,tile]));
    const sets=new Map(board.map(set=>[set.uid,set]));
    const moved=new Set(ids);
    if(source==='board'&&(!Array.isArray(sourceSetUids)||sourceSetUids.length!==ids.length))
      return invalid('That table selection changed. Select the tiles again.');
    const tiles=ids.map((id,i)=>source==='rack'?racks.get(id):sets.get(sourceSetUids[i])?.tiles.find(t=>t.id===id));
    if(tiles.some(t=>!t))return invalid('That selection changed. Select the tiles again.');
    if(kind==='set'&&(!sets.has(targetUid)||
        joinUid!=null&&(joinUid===targetUid||!sets.has(joinUid))))
      return invalid('That group is no longer on the tabletop.');

    const initialBoard=new Set(before.board.flatMap(set=>set.tiles.map(tile=>tile.id)));
    const initialRack=new Set(before.rack.map(tile=>tile.id));
    const completeSource=source==='board'&&kind==='table'&&
      sourceSetUids.every(uid=>uid===sourceSetUids[0])&&sets.get(sourceSetUids[0]).tiles.length===ids.length;
    const oldSet=completeSource?sets.get(sourceSetUids[0]):null;
    const onlyPosition=oldSet?.tiles.every((tile,i)=>tile.id===ids[i]);
    if(!hasMelded&&!onlyPosition&&(ids.some(id=>initialBoard.has(id))||
        (kind==='set'&&(sets.get(targetUid).tiles.some(tile=>initialBoard.has(tile.id))||
          joinUid!=null&&sets.get(joinUid).tiles.some(tile=>initialBoard.has(tile.id))))))
      return invalid('Complete your initial meld before changing an existing tabletop group.');

    let rackSource=rack;
    if(kind==='rack'&&rackOrder!==undefined){
      if(!Array.isArray(rackOrder)||rackOrder.length!==rack.length||new Set(rackOrder).size!==rack.length||
        rackOrder.some(id=>!racks.has(id)))return invalid('Your rack changed. Select the tiles again.');
      rackSource=rackOrder.map(id=>racks.get(id));
    }
    if(kind==='table'&&shift&&(!sets.has(shift.uid)||
        sets.get(shift.uid).tiles.some(tile=>moved.has(tile.id))))
      return invalid('That tabletop row changed. Try the drop again.');
    let nextUid=nextSetUid;
    const nextBoard=board.flatMap(set=>{
      if(kind==='table'&&shift?.uid===set.uid)return {...set,tilePosition:shift.point};
      if(source==='rack'||!set.tiles.some(tile=>moved.has(tile.id)))return set;
      const tiles=set.tiles.filter(tile=>!moved.has(tile.id));
      const anchor=memberships?.[set.uid];
      // A tile dragged away leaves a physical gap. Each contiguous remainder
      // keeps its first tile's current anchor. Within-row insertion may shift
      // tiles to make room, so it keeps the original row together.
      if(tiles.length&&Array.isArray(anchor?.segments)&&
          (kind!=='set'||set.uid!==targetUid&&set.uid!==joinUid)){
        const spans=[];
        let span=null;
        for(const tile of set.tiles){
          if(moved.has(tile.id)){span=null;continue;}
          if(!span){span=[];spans.push(span);}
          span.push(tile);
        }
        const points=new Map(anchor.segments.map(segment=>[segment?.id,segment?.point]));
        if(spans.length>1&&spans.every(span=>finitePoint(points.get(span[0].id)))){
          return spans.map((span,index)=>({...set,uid:index?nextUid++:set.uid,tiles:span,
            tilePosition:points.get(span[0].id)}));
        }
      }
      const keep=tiles.length&&tiles[0].id!==set.tiles[0].id&&
        anchor?.id===tiles[0].id&&finitePoint(anchor.point);
      return {...set,tiles,...(keep?{tilePosition:anchor.point}:{})};
    });
    let nextRack=source==='rack'?rackSource.filter(t=>!moved.has(t.id)):rackSource.slice();
    if(kind==='rack'){
      const index=beforeId==null?nextRack.length:nextRack.findIndex(t=>t.id===beforeId);
      if(index<0)return invalid('That spot on the rack changed. Try again.');
      nextRack=insert(nextRack,tiles,index);
    }else if(kind==='set'){
      const i=nextBoard.findIndex(set=>set.uid===targetUid), target=nextBoard[i];
      const neighbor=joinUid==null?null:nextBoard.find(set=>set.uid===joinUid);
      const row=neighbor?[...target.tiles,...neighbor.tiles]:target.tiles;
      const index=beforeId==null?row.length:row.findIndex(t=>t.id===beforeId);
      if(index<0)return invalid('That group changed. Select the tiles again.');
      nextBoard[i]={...target,tiles:insert(row,tiles,index),
        ...((index===0||pitch)&&finitePoint(point)?{tilePosition:point}:{}),
        ...(Number.isFinite(pitch)&&pitch>0&&pitch<=.25?{tilePitch:pitch}:{})};
      if(neighbor)nextBoard.splice(nextBoard.indexOf(neighbor),1);
    }else{
      const value={uid:oldSet?.uid??nextUid++,tiles,tilePosition:{x:point.x,y:point.y}};
      const rowPitch=Number.isFinite(pitch)&&pitch>0&&pitch<=.25?pitch:oldSet?.tilePitch;
      if(rowPitch)value.tilePitch=rowPitch;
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
  // An inserted tile can leave two runs or groups in one visual row. Keep
  // valid consecutive spans in the player's order and preserve their anchors.
  function splitDraftRows(board,nextUid,validate){
    const result=[];
    for(const set of board){
      const {tiles,tilePitch,tilePosition}=set;
      if(!tilePitch||!finitePoint(tilePosition)||validate(tiles).valid){
        result.push(set);
        continue;
      }
      const spans=[{count:0,end:tiles.length}];
      spans[tiles.length]={count:0,end:tiles.length};
      for(let start=tiles.length-1;start>=0;start--){
        let best={count:spans[start+1].count,end:start+1};
        for(let end=start+3;end<=tiles.length;end++){
          const size=end-start;
          const count=size+spans[end].count;
          if(count>=best.count&&validate(tiles.slice(start,end)).valid)best={count,end};
        }
        spans[start]=best;
      }
      if(!spans[0].count){
        result.push(set);
        continue;
      }
      for(let start=0;start<tiles.length;){
        const {end}=spans[start];
        result.push({...set,uid:start?nextUid++:set.uid,tiles:tiles.slice(start,end),
          tilePosition:{x:Math.min(1,tilePosition.x+tilePitch*start),y:tilePosition.y}});
        start=end;
      }
    }
    return {board:result,nextSetUid:nextUid};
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
  const api={rearrange,heldPieces,finitePoint,canLink,retainSetPositions,nearestEdge,alignedEdge,splitDraftRows,validSpanAt};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.FGTileLayout=api;
})(globalThis);
