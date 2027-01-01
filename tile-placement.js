// Direct placement for the four Family Games tile modes.
// Group drops are a single host-authoritative transaction, never a series of
// independent guest messages. The ordinary end-turn/timeout rules still apply.
(() => {
  // Keep the saved/rules color key while presenting yellow on all tile faces.
  const makeTile=createTileElement;
  createTileElement=function(tile,...args){
    const element=makeTile.call(this,tile,...args);
    if(tile?.color==='orange'&&!tile.jokerType){
      element.dataset.tileInk='yellow';
      for(const attribute of ['aria-label','title']){
        const text=element.getAttribute(attribute);
        if(text)element.setAttribute(attribute,text.replace(/\borange\b/gi,'yellow'));
      }
    }
    return element;
  };
  const modes=new Set(['classic','twist','tournament','megawrap']);
  const tileGame=()=>gameState&&modes.has(gameState.mode);
  const ownRack=()=>tileGame()&&gameState.status==='playing'?
    gameState.players.find(player=>player.id===myPlayerId)?.rack:null;
  const canArrangeRack=()=>Array.isArray(ownRack());
  const active=()=>tileGame()&&gameState.status==='playing'&&!gameState.tableWait&&
    !isHostDisconnected&&gameState.players[gameState.turnIndex]?.id===myPlayerId;
  const tabletop=$('tabletop-area'),board=$('board-sets-container'),rack=$('player-rack'),
    rackArea=$('rack-area');
  if(!tabletop||!board||!rack)return;
  const rackGuide=document.createElement('p');
  rackGuide.id='tile-rack-gesture-guide';
  rackGuide.hidden=true;
  rackGuide.textContent='A short click selects a single tile. Multiple single tiles can be selected allowing them to be dragged as a group, whether a valid set or not, by long clicking a selected tile. Groups and runs can be dragged by long clicking on one of the sets tiles.';
  rack.before(rackGuide);
  const desktopRack=matchMedia('(min-width:1024px) and (min-height:768px)');
  function updateGuideRoom(){
    const style=getComputedStyle(rackGuide);
    const height=rackGuide.hidden?0:rackGuide.offsetHeight+
      parseFloat(style.marginTop)+parseFloat(style.marginBottom);
    const room=height+'px';
    if(rackArea.style.getPropertyValue('--rack-guide-room')===room)return;
    rackArea.style.setProperty('--rack-guide-room',room);
    if(desktopRack.matches&&tileGame()&&gameState.status==='playing')fitTabletopCards();
  }
  new ResizeObserver(updateGuideRoom).observe(rackGuide);
  // A token protects a delayed group message from applying in a later turn.
  const save=saveTurnSnapshot,restore=restoreTurnSnapshot,sanitize=sanitizeStateForPlayer;
  function renewToken(){if(isHost&&tileGame())gameState.tilePlacementToken=crypto.randomUUID();}
  saveTurnSnapshot=function(...args){const r=save.apply(this,args);renewToken();return r;};
  restoreTurnSnapshot=function(...args){const r=restore.apply(this,args);renewToken();return r;};
  sanitizeStateForPlayer=function(...args){
    const state=sanitize.apply(this,args);
    if(tileGame()){
      state.tilePlacementToken=gameState.tilePlacementToken;
      state.turnPlacedTileIds=[...(gameState.turnPlacedTileIds||[])];
      // Explicitly carry the public layout even when the core serializer
      // only copies known set fields.
      const positions=new Map(gameState.board.map(set=>[set.uid,set.tilePosition]));
      state.board=state.board.map(set=>{
        const position=positions.get(set.uid);
        return position?{...set,tilePosition:{...position}}:set;
      });
    }
    return state;
  };
  function splitDuplicateRun(target, tileId) {
    const added = target.tiles.find(tile => tile.id === tileId);
    if (!added || added.jokerType || target.tiles.length < 6) return;
    const original = target.tiles.filter(tile => tile.id !== tileId);
    const index = original.findIndex(tile => !tile.jokerType &&
      tile.color === added.color && tile.number === added.number);
    if (index < 2 || original.length - index < 3) return;
    const isRun = tiles => {
      const result = validateSet(tiles, gameState.mode);
      return result.valid && result.type === 'run';
    };
    const left = original.slice(0, index + 1);
    const right = [added, ...original.slice(index + 1)];
    if (!isRun(original) || !isRun(left) || !isRun(right)) return;
    target.tiles = left;
    gameState.board.splice(gameState.board.indexOf(target) + 1, 0,
      {uid:gameState.nextSetUid++, tiles:right});
  }

  // Ordinary single-tile moves retain the core game's checks and joker rules.
  // Resolve an accepted addition before its first state broadcast.
  let pendingRunDrop = null;
  const broadcast = broadcastState;
  broadcastState = function(...args) {
    const drop = pendingRunDrop;
    pendingRunDrop = null;
    if (drop && gameState.board.includes(drop.target) &&
        drop.target.tiles.length === drop.count + 1) {
      splitDuplicateRun(drop.target, drop.tileId);
    }
    return broadcast.apply(this, args);
  };
  const apply=applyMoveAction;
  applyMoveAction=function(playerId,action){
    if(isHost&&tileGame()&&gameState.status==='playing'&&
       gameState.players[gameState.turnIndex]?.id===playerId){
      const player=gameState.players[gameState.turnIndex];
      if(action?.type==='end_turn'&&FGTileLayout.heldPieces(turnSnapshot,player.rack).length)
        return sendToastToPlayer(playerId,'Return the original tabletop tiles before ending your turn.','warn');
      if(action?.type==='edit_tile_layout'){
        if(gameState.tableWait||!gameState.tilePlacementToken||action.turnToken!==gameState.tilePlacementToken)
          return sendToastToPlayer(playerId,'The turn changed. Select your tiles again.','warn');
        const edit=FGTileLayout.rearrange({board:gameState.board,rack:player.rack,before:turnSnapshot,
          hasMelded:player.hasMelded,nextSetUid:gameState.nextSetUid},action);
        if(edit.error)return sendToastToPlayer(playerId,edit.error,'warn');
        gameState.board=edit.board;
        gameState.nextSetUid=edit.nextSetUid;
        gameState.turnPlacedTileIds=edit.placed;
        player.rack=edit.rack;
        if(action.kind==='set'&&action.tileIds.length===1){
          const target=gameState.board.find(set=>set.uid===action.targetUid);
          const id=action.tileIds[0];
          if(target?.tiles[0]?.id===id||target?.tiles.at(-1)?.id===id)splitDuplicateRun(target,id);
        }
        broadcastState();
        return;
      }
    }
    if(action?.type==='edit_tile_layout')return;
    if (action?.type === 'move_to_set' && isHost && tileGame()) {
      const target = gameState.board.find(set => set.uid === action.targetSetUid);
      if (target?.tiles.length && !target.tiles.some(tile => tile.id === action.tileId)) {
        pendingRunDrop = {target, count:target.tiles.length, tileId:action.tileId};
        try { return apply.apply(this, arguments); }
        finally { pendingRunDrop = null; }
      }
    }
    const returning=action?.type==='return_board_group';
    if(!returning&&action?.type!=='place_rack_group')return apply.apply(this,arguments);
    if(!isHost||!tileGame()||gameState.status!=='playing'||gameState.tableWait)return;
    const player=gameState.players[gameState.turnIndex];
    if(!player||player.id!==playerId)return sendToastToPlayer(playerId,'It is not your turn right now.','warn');
    const reject=message=>sendToastToPlayer(playerId,message,'warn');
    const ids=action.tileIds;
    if(!gameState.tilePlacementToken||action.turnToken!==gameState.tilePlacementToken)
      return reject('This selection belongs to an earlier turn. Select your tiles again.');
    if(!Array.isArray(ids)||ids.length<2||(!returning&&ids.length>player.rack.length)||
       ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length)
      return reject('Invalid tile selection.');
    if(returning){
      const owners=action.sourceSetUids||ids.map(()=>action.fromSetUid);
      if(!Array.isArray(owners)||owners.length!==ids.length)return reject('Invalid table selection.');
      const placed=new Set(gameState.turnPlacedTileIds);
      const sets=new Map(gameState.board.map(set=>[set.uid,set]));
      const tiles=ids.map((id,i)=>placed.has(id)&&sets.get(owners[i])?.tiles.find(t=>t.id===id));
      if(tiles.some(t=>!t))return reject('The table selection changed. Select the tiles again.');
      const moved=new Set(ids);
      player.rack.push(...tiles);
      for(const uid of new Set(owners)){
        const set=sets.get(uid);
        set.tiles=set.tiles.filter(t=>!moved.has(t.id));
      }
      gameState.board=gameState.board.filter(s=>s.tiles.length);
      gameState.turnPlacedTileIds=gameState.turnPlacedTileIds.filter(id=>!moved.has(id));
      broadcastState();
      return;
    }
    const lookup=new Map(player.rack.map(t=>[t.id,t]));
    if(ids.some(id=>!lookup.has(id)))return reject('Some selected tiles are no longer on your rack.');
    let target=null;
    if(action.destination==='move_to_set'){
      target=gameState.board.find(s=>s.uid===action.targetSetUid);
      if(!target||!['start','end'].includes(action.position))return reject('That set is no longer available.');
      if(!player.hasMelded&&gameState.turnInitialBoardSetUids.includes(target.uid))
        return reject('Complete your initial meld in new sets before adding to existing table sets.');
    }else if(action.destination!=='new_set')return reject('Invalid placement destination.');
    const tiles=ids.map(id=>lookup.get(id)), moved=new Set(ids);
    // All validation precedes mutation; the group is ordered as selected.
    player.rack=player.rack.filter(t=>!moved.has(t.id));
    if(!target)gameState.board.push({uid:gameState.nextSetUid++,tiles});
    else if(action.position==='start')target.tiles.unshift(...tiles);
    else target.tiles.push(...tiles);
    gameState.turnPlacedTileIds=[...new Set([...gameState.turnPlacedTileIds,...ids])];
    broadcastState();
  };

  board.setAttribute('role','region');
  board.setAttribute('aria-description','Drag any unselected table tile to reposition its set. Select a tile first to move it individually. Select one or more rack tiles, then press Enter or Space here to start a set.');
  rack.setAttribute('aria-description','Select and arrange your rack at any time. Drawn tiles fill the first empty space from the left. On your turn, drop tiles on open tabletop space or insert them in a group.');
  let chosen=[], key=null, drag=null, gesture=null, blocked=null, blockUntil=0;
  const turnKey=()=>active() ? [gameState.code,gameState.tileRoundId,gameState.tilePlacementToken,gameState.turnIndex].join('|') : null;
  const rackKey=()=>canArrangeRack()?JSON.stringify([gameState.code,gameState.tileRoundId,gameState.mode,myPlayerId]):null;
  let selectionRackKey=null;
  function clearSelection(){chosen=[];selectedTile=null;}
  function reconcile(){
    const scope=rackKey(),now=turnKey();
    if(!scope||scope!==selectionRackKey){clearSelection();selectionRackKey=scope;}
    if(now!==key&&selectedTile?.source==='board')clearSelection();
    key=now;
    if(selectedTile?.source==='board'&&selectedTile.tileIds){
      if(!selectedTile.tileIds.every((id,i)=>gameState.board.find(set=>set.uid===selectedTile.sourceSetUids[i])?.tiles.some(t=>t.id===id)))clearSelection();
    }
    if(chosen.length){
      const ids=new Set((ownRack()||[]).map(t=>t.id));
      chosen=chosen.filter(id=>ids.has(id));
      selectedTile=now&&chosen.length?{source:'rack',tileId:chosen[0]}:null;
    }
  }
  function payloadFrom(tile){
    if(!tile?.dataset.piece)return null;
    const raw=tile.dataset.piece;
    if(rack.contains(tile))return canArrangeRack()&&ownRack().some(t=>t.id===raw)?{source:'rack',tileId:raw}:null;
    if(tile.draggable&&board.contains(tile)){
      const slash=raw.indexOf('/');
      if(slash>=0)return {source:'board',setUid:Number(raw.slice(0,slash)),tileId:raw.slice(slash+1)};
    }
    return null;
  }
  let sortKind=null;
  let sortRequested=false;
  const sortedSets=new Map();
  // Undo Turn restores the host's turn-start rack, not the client's visual
  // ordering. Save the complete rack as displayed before the first placement.
  // The placement token changes on a host restore, including on guest screens.
  let rackUndo=null;
  function rackView(){
    return [...rack.querySelectorAll('.rummy-tile[data-piece]')];
  }
  // Rack coordinates belong to this browser and player. They never enter
  // the public layout or the network action.
  let spatialScope=null, rackPositions=new Map(), pendingRackDrop=null;
  let pendingRackTurn=null, previousRack=null;
  const pendingDrawIds=new Set();
  const spatialKey='family-games-rack-layout';
  function syncRackScope(){
    const scope=rackKey();
    if(!scope||!gameState.tileRoundId)return false;
    if(scope!==spatialScope){
      spatialScope=scope;
      rackPositions=new Map();
      pendingRackDrop=null;
      previousRack=null;pendingDrawIds.clear();
      sortKind=null;sortRequested=false;sortedSets.clear();
      try{
        const saved=JSON.parse(sessionStorage.getItem(spatialKey));
        if(saved?.scope===scope)rackPositions=new Map(saved.positions);
      }catch{}
    }
    return true;
  }
  function persistRackPositions(){
    try{
      sessionStorage.setItem(spatialKey,JSON.stringify({scope:spatialScope,positions:[...rackPositions]}));
    }catch{}
  }
  function clearRackOffsets(){
    for(const node of rackView()){
      node.style.removeProperty('--rack-shift-x');
      node.style.removeProperty('--rack-shift-y');
    }
  }
  function rackGeometry(nodes){
    const bounds=rack.getBoundingClientRect();
    const zoom=rack.currentCSSZoom||bounds.width/rack.offsetWidth;
    if(!zoom||!bounds.width||!nodes.length)return null;
    const style=getComputedStyle(rack);
    const left=rack.clientLeft+parseFloat(style.paddingLeft);
    const right=rack.clientLeft+rack.clientWidth-parseFloat(style.paddingRight);
    const tiles=nodes.map(node=>{
      const rect=node.getBoundingClientRect();
      return {node,id:node.dataset.piece,x:(rect.left-bounds.left)/zoom,
        y:(rect.top-bounds.top)/zoom+rack.scrollTop,width:rect.width/zoom,height:rect.height/zoom,
        scale:node.currentCSSZoom||rect.width/node.offsetWidth||zoom};
    }).filter(tile=>tile.width&&tile.height);
    const rows=[];
    for(const y of tiles.map(tile=>tile.y).sort((a,b)=>a-b)){
      if(!rows.length||y-rows.at(-1)>4)rows.push(y);
    }
    return {bounds,zoom,left,right,tiles,rows};
  }
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function rackCoordinate(x,row,width,{left,right}){
    const travel=Math.max(0,right-left-width);
    return {x:travel?clamp((x-left)/travel,0,1):0,row};
  }
  function rememberRackPositions(){
    const g=rackGeometry(rackView());
    if(!g)return;
    for(const tile of g.tiles){
      const rect=tile.node.getBoundingClientRect();
      const x=(rect.left-g.bounds.left)/g.zoom;
      const y=(rect.top-g.bounds.top)/g.zoom+rack.scrollTop;
      const row=g.rows.reduce((best,value,i)=>Math.abs(value-y)<Math.abs(g.rows[best]-y)?i:best,0);
      if(!rackPositions.has(tile.id))rackPositions.set(tile.id,rackCoordinate(x,row,tile.width,g));
    }
  }
  function applyRackPositions(record=false){
    clearRackOffsets();
    if(!tileGame()||(!rackPositions.size&&!pendingRackDrop&&!pendingDrawIds.size))return;
    const g=rackGeometry(rackView());
    if(!g?.rows.length)return;
    const priority=new Set(pendingRackDrop?.keys()||[]);
    const tiles=[...g.tiles].sort((a,b)=>
      (priority.has(b.id)?2:rackPositions.has(b.id)?1:0)-(priority.has(a.id)?2:rackPositions.has(a.id)?1:0));
    const occupied=g.rows.map(()=>[]);
    const placements=new Map();
    let extraRow=false;
    for(const tile of tiles){
      const drawn=pendingDrawIds.has(tile.id);
      const preferred=pendingRackDrop?.get(tile.id)||(drawn?{x:0,row:0}:rackPositions.get(tile.id))||
        rackCoordinate(tile.x,g.rows.findIndex(y=>Math.abs(y-tile.y)<5),tile.width,g);
      const desired=g.left+preferred.x*Math.max(0,g.right-g.left-tile.width);
      const desiredRow=clamp(preferred.row,0,g.rows.length-1);
      let best=null;
      occupied.forEach((intervals,row)=>{
        let start=g.left;
        for(const next of [...intervals,{left:g.right,right:g.right}]){
          const end=next.left-tile.width;
          if(start<=end+0.05){
            const x=clamp(desired,start,end);
            const score=Math.abs(row-desiredRow)*(g.right-g.left+1)+Math.abs(x-desired);
            if(!best||score<best.score)best={x,row,score};
          }
          start=next.right;
        }
      });
      if(!best){
        if(tile.width>g.right-g.left+0.05)return;
        // Preserve pinned tiles when the remaining spaces are too narrow.
        // The same rack rail can expose a row beyond the natural flex wrap.
        const step=g.rows.length>1?g.rows[1]-g.rows[0]:tile.height+2;
        best={x:g.left,row:g.rows.length};
        g.rows.push(g.rows.at(-1)+step);
        occupied.push([]);
        extraRow=true;
      }
      const intervals=occupied[best.row];
      intervals.push({left:best.x,right:best.x+tile.width});
      intervals.sort((a,b)=>a.left-b.left);
      placements.set(tile,best);
    }
    let changed=false;
    for(const [tile,{x,row}] of placements){
      const scale=g.zoom/tile.scale;
      tile.node.style.setProperty('--rack-shift-x',(x-tile.x)*scale+'px');
      tile.node.style.setProperty('--rack-shift-y',(g.rows[row]-tile.y)*scale+'px');
      if(record&&(!rackPositions.has(tile.id)||pendingRackDrop||pendingDrawIds.has(tile.id))){
        rackPositions.set(tile.id,rackCoordinate(x,row,tile.width,g));
        pendingDrawIds.delete(tile.id);
        changed=true;
      }
    }
    if(extraRow&&rack.scrollHeight>rack.clientHeight+1){
      const area=rackArea.getBoundingClientRect(),scale=rackArea.currentCSSZoom||1;
      rackArea.style.setProperty('--tray-height',area.height/scale+'px');
      rackArea.style.setProperty('--row-window',g.bounds.height/g.zoom+'px');
      rackArea.dataset.rows='scroll';
      showRackRail(rack.scrollTop);
    }
    if(changed)persistRackPositions();
  }
  function arrangeRackDrop(ids,point){
    if(!syncRackScope()||!point)return;
    if(!rackPositions.size)rememberRackPositions();
    const sample=rackView()[0]||board.querySelector('.rummy-tile');
    const g=rackGeometry(rackView());
    const rect=rack.getBoundingClientRect();
    const zoom=g?.zoom||rack.currentCSSZoom||1;
    const y=(point.y-rect.top)/zoom+rack.scrollTop;
    const row=g?.rows.reduce((best,value,i)=>Math.abs(value-y)<Math.abs(g.rows[best]-y)?i:best,0)||0;
    const style=getComputedStyle(rack);
    const area=g||{left:rack.clientLeft+parseFloat(style.paddingLeft),
      right:rack.clientLeft+rack.clientWidth-parseFloat(style.paddingRight)};
    const width=(sample?.getBoundingClientRect().width||0)/zoom;
    const start=clamp((point.x-rect.left)/zoom,area.left,Math.max(area.left,area.right-ids.length*width));
    pendingRackTurn=turnKey();
    pendingRackDrop=new Map(ids.map((id,i)=>[id,rackCoordinate(start+i*width,row,width,area)]));
    // Returning tiles may be acknowledged asynchronously by the host.
  }
  function spatiallyOrderedRack(){
    if(!rackPositions.size)return rackView();
    return rackView().map(node=>({node,rect:node.getBoundingClientRect()}))
      .sort((a,b)=>Math.abs(a.rect.top-b.rect.top)>4?a.rect.top-b.rect.top:a.rect.left-b.rect.left)
      .map(({node})=>node);
  }
  function saveRackOrder(nodes){
    return {kind:sortKind, positions:[...rackPositions], order:nodes.map(node=>({
      id:node.dataset.piece, margin:node.style.marginInlineStart
    })), sets:[...sortedSets.entries()].map(([id,ids])=>[id,[...ids]])};
  }
  function restoreRackOrder(snapshot,nodes){
    if(!snapshot||snapshot.order.length!==nodes.length)return false;
    const byId=new Map(nodes.map(node=>[node.dataset.piece,node]));
    if(byId.size!==nodes.length||snapshot.order.some(({id})=>!byId.has(id)))return false;
    sortKind=snapshot.kind;
    rackPositions=new Map(snapshot.positions);
    persistRackPositions();
    sortedSets.clear();
    for(const [id,ids] of snapshot.sets)sortedSets.set(id,[...ids]);
    for(const {id,margin} of snapshot.order){
      const node=byId.get(id);
      node.style.marginInlineStart=margin;
      rack.appendChild(node);
    }
    return true;
  }
  function maintainUndoRackOrder(){
    if(!active()){rackUndo=null;return;}
    const scope=JSON.stringify([gameState.code,gameState.tileRoundId,gameState.mode,myPlayerId,gameState.turnIndex]);
    const token=gameState.tilePlacementToken;
    if(!rackUndo||rackUndo.scope!==scope){
      rackUndo={scope,token,before:null,pinned:null};
    }
    const nodes=rackView();
    const complete=!gameState.turnPlacedTileIds?.length;
    if(token!==rackUndo.token){
      // A restored rack must contain precisely the original tile IDs.
      // A new turn/draw or a different round cannot reuse this ordering.
      rackUndo.pinned=complete&&restoreRackOrder(rackUndo.before,nodes)?rackUndo.before:null;
      rackUndo.token=token;
      rackUndo.before=null;
    }else if(rackUndo.pinned&&!restoreRackOrder(rackUndo.pinned,nodes)){
      rackUndo.pinned=null;
    }
    if(complete)rackUndo.before=saveRackOrder(rackView());
  }
  for(const [id,kind] of [['btn-sort-runs','run'],['btn-sort-groups','group']]){
    $(id)?.addEventListener('click',()=>{
      sortKind=kind;sortRequested=true;
      rackPositions.clear();
      pendingRackDrop=null;
      persistRackPositions();
      if(rackUndo)rackUndo.pinned=null;
      clearSelection();
    },true);
  }
  function layoutSortedRack(){
    if(!tileGame()){sortKind=null;sortRequested=false;sortedSets.clear();return;}
    if(!sortRequested)return;
    sortedSets.clear();
    const player=gameState.players.find(p=>p.id===myPlayerId);
    if(!Array.isArray(player?.rack))return;
    const nodes=[...rack.querySelectorAll('.rummy-tile[data-piece]')];
    const byId=new Map(player.rack.map(t=>[t.id,t]));
    const buckets=new Map(), jokers=[];
    for(const node of nodes){
      const tile=byId.get(node.dataset.piece);
      if(!tile)continue;
      if(tile.jokerType){jokers.push(tile);continue;}
      const key=sortKind==='run'?tile.color:tile.number;
      if(!buckets.has(key))buckets.set(key,[]);
      buckets.get(key).push(tile);
    }
    const sets=[];
    function accept(tiles){
      if(tiles.length<3||!validateSet(tiles,gameState.mode).valid)return false;
      const ids=tiles.map(t=>t.id);
      sets.push(ids);
      for(const id of ids)sortedSets.set(id,ids);
      return true;
    }
    // Take natural sets first. Duplicate copies remain available for another set.
    for(const bucket of buckets.values()){
      const lanes=[];
      for(const tile of [...bucket].sort((a,b)=>a.number-b.number)){
        const value=sortKind==='run'?tile.number:tile.color;
        let lane=lanes.find(l=>!l.has(value));
        if(!lane){lane=new Map();lanes.push(lane);}
        lane.set(value,tile);
      }
      for(const lane of lanes){
        const tiles=[...lane.values()];
        for(let i=0;i<tiles.length;){
          let end=tiles.length;
          while(end>=i+3&&!accept(tiles.slice(i,end)))end--;
          i=end>=i+3?end:i+1;
        }
      }
    }
    // Try a remaining joker with unmatched pairs, in each legal position.
    for(const bucket of buckets.values()){
      const rest=bucket.filter(t=>!sortedSets.has(t.id)).sort((a,b)=>a.number-b.number);
      for(let i=0;i<rest.length&&jokers.length;i++){
        if(sortedSets.has(rest[i].id))continue;
        for(let j=i+1;j<rest.length;j++){
          if(sortedSets.has(rest[j].id))continue;
          const k=jokers.findIndex(joker=>[0,1,2].some(pos=>{
            const candidate=[rest[i],rest[j]];
            candidate.splice(pos,0,joker);
            const result=validateSet(candidate,gameState.mode);
            return result.valid&&result.type===sortKind&&accept(candidate);
          }));
          if(k>=0){jokers.splice(k,1);break;}
        }
      }
    }
    const lookup=new Map(nodes.map(n=>[n.dataset.piece,n]));
    const loose=nodes.filter(n=>!sortedSets.has(n.dataset.piece)).map(n=>n.dataset.piece);
    const sections=loose.length?[...sets,loose]:sets;
    sections.forEach((ids,index)=>ids.forEach((id,i)=>{
      const node=lookup.get(id);
      node.style.marginInlineStart=index&&i===0?'clamp(7px, 1vw, 16px)':'';
      rack.appendChild(node);
    }));
  }
  function returnableTiles(set){
    const placed=new Set(gameState.turnPlacedTileIds);
    return set?set.tiles.filter(t=>placed.has(t.id)).map(t=>t.id):[];
  }
  function adjacentRackSet(id){
    const nodes=spatiallyOrderedRack();
    const index=nodes.findIndex(node=>node.dataset.piece===id);
    if(index<0)return null;
    const bounds=nodes.map(node=>node.getBoundingClientRect());
    const belongs=(a,b)=>{
      const left=bounds[a],right=bounds[b];
      return Math.abs(left.top-right.top)<Math.min(left.height,right.height)/2&&
        right.left-left.right<=Math.max(6,left.width*.14);
    };
    let start=index,end=index;
    while(start>0&&belongs(start-1,start))start--;
    while(end+1<nodes.length&&belongs(end,end+1))end++;
    const byId=new Map((ownRack()||[]).map(tile=>[tile.id,tile]));
    const line=nodes.slice(start,end+1).map(node=>byId.get(node.dataset.piece));
    const chosenIndex=index-start;
    for(let size=line.length;size>=3;size--){
      for(let first=Math.max(0,chosenIndex-size+1);first<=Math.min(chosenIndex,line.length-size);first++){
        const candidate=line.slice(first,first+size);
        if(candidate.every(Boolean)&&validateSet(candidate,gameState.mode).valid)
          return candidate.map(tile=>tile.id);
      }
    }
    return null;
  }
  function holdSet(p){
    if(p.source==='rack'){
      const visible=new Set((ownRack()||[]).map(tile=>tile.id));
      const sorted=sortedSets.get(p.tileId);
      return sorted?.every(id=>visible.has(id))?sorted:adjacentRackSet(p.tileId);
    }
    const ids=gameState.board.find(s=>s.uid===p.setUid)?.tiles.map(t=>t.id)||[];
    return ids.length>1&&ids.includes(p.tileId)?ids:null;
  }
  function selectionPayload(p){
    if(p?.source==='board'&&selectedTile?.source==='board'&&selectedTile.tileIds?.includes(p.tileId))
      return {...p,tileIds:[...selectedTile.tileIds],sourceSetUids:[...selectedTile.sourceSetUids]};
    if(p?.source!=='rack')return p;
    const ids=chosen.includes(p.tileId)?chosen:null;
    return ids?{...p,tileIds:[...ids]}:p;
  }
  function select(p){
    if(!p||(p.source==='rack'?!canArrangeRack():!active()))return;
    reconcile();
    if(p.source==='rack'){
      chosen=chosen.includes(p.tileId)?chosen.filter(id=>id!==p.tileId):[...chosen,p.tileId];
      selectedTile=active()&&chosen.length?{source:'rack',tileId:chosen[0]}:null;
    }else{
      chosen=[];
      const previous=selectedTile?.source==='board'?selectedTile:null;
      if(!previous)selectedTile=p;
      else {
        const ids=[...(previous.tileIds||[previous.tileId])];
        const owners=[...(previous.sourceSetUids||[previous.setUid])];
        const i=ids.indexOf(p.tileId);
        if(i<0){ids.push(p.tileId);owners.push(p.setUid);}
        else {ids.splice(i,1);owners.splice(i,1);}
        selectedTile=ids.length?{source:'board',tileId:ids[0],setUid:owners[0]}:null;
        if(ids.length>1)Object.assign(selectedTile,{tileIds:ids,sourceSetUids:owners});
      }
    }
    paintSelection();
  }
  function beforeTile(container,p,x,y){
    const moving=new Set(p.tileIds||[p.tileId]);
    const nodes=(container===rack?spatiallyOrderedRack():[...container.querySelectorAll('.rummy-tile[data-piece]')]).map(node=>{
      const tile=payloadFrom(node);
      return {tile,rect:node.getBoundingClientRect()};
    }).filter(n=>n.tile&&!moving.has(n.tile.tileId)&&n.rect.width);
    if(!nodes.length)return null;
    const nearest=nodes.reduce((best,n)=>Math.abs(y-(n.rect.top+n.rect.height/2))<Math.abs(y-(best.rect.top+best.rect.height/2))?n:best);
    const index=nodes.findIndex(n=>{
      const gap=n.rect.top-nearest.rect.top;
      return gap>nearest.rect.height/2||Math.abs(gap)<nearest.rect.height/2&&x<n.rect.left+n.rect.width/2;
    });
    return nodes[index]?.tile.tileId??null;
  }
  function pointAt(x,y,anchor){
    const clamp=n=>Math.min(1,Math.max(0,n));
    return {x:clamp((x-(anchor?.x||0)+(anchor?.halfWidth||0))/innerWidth),
      y:clamp((y-(anchor?.y||0)+(anchor?.halfHeight||0))/innerHeight)};
  }
  function destination(el,x,y,p,anchor=null,allowedTurn=turnKey()){
    if(!el||!p)return null;
    if(rack.contains(el)||rackArea?.contains(el)){
      if(p.source!=='rack'&&(!allowedTurn||allowedTurn!==turnKey()))return null;
      if(el.closest('button')&&!el.closest('.rummy-tile'))return null;
      return {type:'return_to_rack',beforeId:p.source==='board'?beforeTile(rack,p,x,y):null,
        rackPoint:{x:x-(anchor?.x||0),y:y-(anchor?.y||0)}};
    }
    if(!allowedTurn||allowedTurn!==turnKey()||!tabletop.contains(el)||$('table-seats')?.contains(el)||$('castle-table')?.contains(el))return null;
    if(board.contains(el)){
      const box=el.closest('#board-sets-container > div');
      const tiles=[...box?.querySelectorAll('.rummy-tile[data-piece]')||[]];
      const target=payloadFrom(tiles[0]);
      const hit=tiles.some(tile=>{
        const r=tile.getBoundingClientRect();
        return x>=r.left-2&&x<=r.right+2&&y>=r.top-2&&y<=r.bottom+2;
      });
      const sameGroup=p.whole&&p.setUid===target?.setUid;
      if(target&&(hit||el.closest('button[data-insert]'))&&!sameGroup){
        const button=el.closest('button[data-insert]');
        const beforeId=button?.dataset.insert==='start'?target.tileId:
          button?.dataset.insert==='end'?null:beforeTile(box,p,x,y);
        return {type:'move_to_set',targetSetUid:target.setUid,beforeId};
      }
    }
    return {type:'new_set',point:pointAt(x,y,anchor)};
  }
  function place(p,target){
    if(!p||!target)return;
    const kind={new_set:'table',move_to_set:'set',return_to_rack:'rack'}[target.type];
    if(!kind)return;
    const ids=p.tileIds?.length?p.tileIds:[p.tileId];
    if(p.source==='rack'&&kind==='rack'){
      if(!canArrangeRack()||!ids.every(id=>ownRack().some(tile=>tile.id===id)))return;
      sortKind=null;sortedSets.clear();
      if(rackUndo)rackUndo.pinned=null;
      arrangeRackDrop(ids,target.rackPoint);
      if(pendingRackDrop)applyRackPositions(true);
      pendingRackDrop=null;
      clearSelection();
      maintainUndoRackOrder();
      paintSelection();
      return;
    }
    if(!active())return;
    // A tabletop edit continues through the host's turn and ownership checks.
    const rackOrder=kind==='rack'?spatiallyOrderedRack().map(n=>n.dataset.piece):undefined;
    // A manual drop switches the rack back to its explicit visual order.
    if(kind==='rack'){
      sortKind=null;sortedSets.clear();if(rackUndo)rackUndo.pinned=null;
      arrangeRackDrop(ids,target.rackPoint);
    }
    clearSelection();
    sendAction({type:'edit_tile_layout',source:p.source,tileIds:ids,
      sourceSetUids:p.sourceSetUids||ids.map(()=>p.setUid),kind,targetUid:target.targetSetUid,
      beforeId:target.beforeId,point:target.point,rackOrder,turnToken:gameState.tilePlacementToken});
    paintSelection();
  }
  function clearHighlight(){
    board.classList.remove('direct-placement-ready');
    rack.classList.remove('direct-rack-target');
    board.querySelectorAll('.direct-placement-target').forEach(e=>e.classList.remove('direct-placement-target'));
  }
  function highlight(el,d){
    clearHighlight();if(!d)return;
    if(d.type==='new_set')board.classList.add('direct-placement-ready');
    if(d.type==='move_to_set')el.closest('#board-sets-container > div')?.classList.add('direct-placement-target');
    if(d.type==='return_to_rack')rack.classList.add('direct-rack-target');
  }
  function ghostFor(tile,p){
    const group=document.createElement('div');group.className='tile-group-ghost';
    const ids=p.tileIds||[p.tileId],r=tile.getBoundingClientRect();
    const area=p.source==='rack'?rack:board;
    const nodes=new Map([...area.querySelectorAll('.rummy-tile[data-piece]')].map(tile=>[tile.dataset.piece,tile]));
    for(const [i,id] of ids.entries()){
      const uid=p.sourceSetUids?.[i]??p.setUid;
      const piece=p.source==='rack'?id:uid+'/'+id;
      const node=nodes.get(piece);
      if(!node)continue;
      const clone=node.cloneNode(true);clone.classList.remove('selected');clone.style.width=r.width+'px';
      clone.style.height=r.height+'px';group.appendChild(clone);
    }
    return group;
  }
  function cleanDrag(){drag?.ghost?.remove();drag=null;clearHighlight();}
  function canContinue(input){
    if(input.payload.source!=='rack')return !!input.turn&&input.turn===turnKey();
    const visible=ownRack();
    return !!visible&&input.scope===rackKey()&&
      (input.payload.tileIds||[input.payload.tileId]).every(id=>visible.some(t=>t.id===id));
  }
  document.addEventListener('dragstart',e=>{
    reconcile();
    const tile=e.target.closest('.rummy-tile[data-piece]'),p=payloadFrom(tile);
    if(!p||p.source==='board'&&!active())return;
    if (gesture) { e.preventDefault(); return; }
    const payload=gesture?.held ? gesture.payload : selectionPayload(p);
    cleanTouch();cleanDrag();
    drag={payload,scope:rackKey(),turn:turnKey(),ghost:null,anchor:anchorFor(tile,payload,e)};
    e.dataTransfer.setData('text/plain','tile-layout');e.dataTransfer.effectAllowed='move';
    if(drag.payload.tileIds?.length>1){
      const g=ghostFor(tile,drag.payload);g.style.left='-10000px';g.style.top='0';document.body.appendChild(g);
      drag.ghost=g;e.dataTransfer.setDragImage(g,15,15);
    }
  },true);
  document.addEventListener('dragover',e=>{
    if(!drag||!canContinue(drag))return;
    const d=destination(e.target,e.clientX,e.clientY,drag.payload,drag.anchor,drag.turn);
    highlight(e.target,d);
    if(!d)return;e.preventDefault();e.dataTransfer.dropEffect='move';
  },true);
  document.addEventListener('drop',e=>{
    if(!drag)return;
    const d=canContinue(drag)?destination(e.target,e.clientX,e.clientY,drag.payload,drag.anchor,drag.turn):null,p=drag.payload;
    e.preventDefault();e.stopImmediatePropagation();cleanDrag();if(d)place(p,d);
  },true);
  document.addEventListener('dragend',cleanDrag,true);
  document.addEventListener('click',e=>{
    const tile=e.target.closest('.rummy-tile[data-piece]'),p=payloadFrom(tile);
    if(p&&(p.source==='rack'||active())){
      e.preventDefault();e.stopImmediatePropagation();
      if(performance.now()<blockUntil&&blocked===tile.dataset.piece)return;
      select(p);return;
    }
    if(!active()||!selectedTile)return;
    const sel=selectionPayload(selectedTile);
    // Existing accessible plus buttons place the full selection as well.
    const plus=e.target.closest('button');
    if(plus&&board.contains(plus)&&plus.dataset.insert){
      const d=destination(plus,e.clientX,e.clientY,sel);
      if(d?.type==='move_to_set'){e.preventDefault();e.stopImmediatePropagation();place(sel,d);}
      return;
    }
    const d=destination(e.target,e.clientX,e.clientY,sel);
    if(d?.type==='new_set'||d?.type==='return_to_rack'&&!e.target.closest('button')){
      e.preventDefault();e.stopImmediatePropagation();place(sel,d);
    }
  },true);
  rack.addEventListener('keydown',e=>{
    if(!canArrangeRack()||e.repeat||!['Enter',' '].includes(e.key))return;
    const tile=e.target.closest('.rummy-tile[data-piece]'),p=payloadFrom(tile);
    if(!p)return;
    e.preventDefault();e.stopImmediatePropagation();select(p);
  },true);
  board.addEventListener('keydown',e=>{
    if(e.target!==board||e.repeat||!['Enter',' '].includes(e.key)||!active()||!selectedTile)return;
    e.preventDefault();const bounds=board.getBoundingClientRect();place(selectionPayload(selectedTile),{type:'new_set',point:pointAt(bounds.left+bounds.width/2,bounds.top+bounds.height/2)});
  });
  // Selection is local. Keep the tiles, scroll position and focused controls in place.
  function paintSelection(){
    const mine=active();
    board.classList.toggle('direct-placement-select',!!(mine&&selectedTile));
    const tableSelection=mine&&selectedTile?.source==='board'?selectedTile:null;
    const tableIds=new Set(tableSelection?.tileIds||(tableSelection?[tableSelection.tileId]:[]));
    const order=new Map(chosen.map((id,i)=>[id,String(i+1)]));
    for(const tile of rack.querySelectorAll('.rummy-tile[data-piece]')){
      const number=order.get(tile.dataset.piece);
      if(tile.dataset.selectionOrder===number && tile.classList.contains('selected')===!!number)continue;
      tile.classList.toggle('selected',!!number);
      tile.setAttribute('aria-pressed',String(!!number));
      if(number)tile.dataset.selectionOrder=number;
      else delete tile.dataset.selectionOrder;
    }
    if(!mine)return;
    for(const tile of board.querySelectorAll('.rummy-tile[data-piece]')){
      const picked=tableIds.size>0 && tableIds.has(payloadFrom(tile)?.tileId);
      if(tile.classList.contains('selected')===picked)continue;
      tile.classList.toggle('selected',picked);
      tile.setAttribute('aria-pressed',String(picked));
    }
    const show=!!selectedTile;
    for(const button of board.querySelectorAll('button[data-insert]')){
      if(button.disabled===!show)continue;
      button.disabled=!show;
      button.style.visibility=show?'':'hidden';
    }
    const status=$('turn-status-text');
    let hint=status.dataset.turnHint;
    if(tableIds.size>1)hint=tableIds.size+' tiles selected — drag to your rack, an open spot, or another group.';
    else if(chosen.length>1)hint=chosen.length+' tiles selected — hold and drag any selected tile onto the table, or use a set’s + button.';
    else if(show)hint='Tap open table space to start a set, or a set’s "+" to place your selection.';
    if(hint && status.lastChild?.nodeType===Node.TEXT_NODE && status.lastChild.data!==' '+hint)
      status.lastChild.data=' '+hint;
    const note=rackArea.querySelector(':scope > .action-prompt');
    if(note && note.textContent!==status.textContent)note.textContent=status.textContent;
  }
  function cleanTouch(){clearTimeout(gesture?.holdTimer);gesture?.ghost?.remove();gesture?.tile?.classList.remove('direct-tile-pressed');gesture=null;clearHighlight();}
  // Anchor to the viewport so turn labels and rack heights cannot shift the
  // tile. Fit only the visible tile bounds into each viewer's tabletop.
  function locateSets(){
    if(!tileGame()||!board.clientWidth)return;
    const bounds=tabletop.getBoundingClientRect();
    const sets=new Map(gameState.board.map(set=>[set.uid,set]));
    const boxes=[...board.children];
    for(const box of boxes)box.style.translate='';
    const positions=[];
    for(const box of boxes){
      const tile=box.querySelector('.rummy-tile[data-piece]');
      const uid=Number(tile?.dataset.piece?.split('/')[0]);
      const point=sets.get(uid)?.tilePosition;
      if(!tile||!FGTileLayout.finitePoint(point))continue;
      const tiles=[...box.querySelectorAll('.rummy-tile[data-piece]')].map(n=>n.getBoundingClientRect());
      const [anchor]=tiles;
      const left=Math.min(...tiles.map(r=>r.left)),right=Math.max(...tiles.map(r=>r.right));
      const top=Math.min(...tiles.map(r=>r.top)),bottom=Math.max(...tiles.map(r=>r.bottom));
      const x=Math.max(bounds.left-left,Math.min(bounds.right-right,point.x*innerWidth-anchor.left-anchor.width/2));
      const y=Math.max(bounds.top-top,Math.min(bounds.bottom-bottom,point.y*innerHeight-anchor.top-anchor.height/2));
      const zoom=box.currentCSSZoom||1;
      positions.push([box,(x/zoom)+'px '+(y/zoom)+'px']);
    }
    for(const [box,translate] of positions)box.style.translate=translate;
  }
  // Keep a persistent thumb even on platforms that auto-hide native scrollbars.
  const rail = document.createElement('div');
  rail.className = 'rack-scroll';
  rail.hidden = true;
  rail.innerHTML = '<button type="button" aria-label="Previous rack row">▲</button>' +
    '<input type="range" min="0" value="0" aria-label="Scroll tile rack" aria-orientation="vertical" aria-controls="player-rack">' +
    '<button type="button" aria-label="Next rack row">▼</button>';
  rackArea.append(rail);
  const thumb = rail.querySelector('input');
  thumb.oninput = () => { rack.scrollTop = Number(thumb.value); };
  rack.addEventListener('scroll', () => { thumb.value = rack.scrollTop; }, {passive:true});
  let rowStep = 0;
  rail.firstElementChild.onclick = () => rack.scrollBy(0,-rowStep);
  rail.lastElementChild.onclick = () => rack.scrollBy(0,rowStep);
  function showRackRail(oldTop){
    const height=rack.getBoundingClientRect().height;
    rackArea.style.setProperty('--rail-height',height/(rackArea.currentCSSZoom||1)+'px');
    rail.hidden=false;
    thumb.max=rack.scrollHeight-rack.clientHeight;
    rack.scrollTop=oldTop;
    thumb.value=rack.scrollTop;
  }

  function arrangeRack(oldTop) {
    const tile = rack.querySelector('.rummy-tile');
    if (!tile || !rack.clientWidth) return;
    const bounds = el => el.getBoundingClientRect();
    const base = bounds(rackArea).height;
    const windowHeight = bounds(rack).height;
    const zoom = rack.currentCSSZoom || bounds(rack).width / rack.offsetWidth;
    const scale = rackArea.currentCSSZoom || bounds(rackArea).width / rackArea.offsetWidth;
    const tileHeight = parseFloat(getComputedStyle(tile).height) *
      (tile.currentCSSZoom || bounds(tile).width / parseFloat(getComputedStyle(tile).width));
    rowStep = tileHeight / zoom + 2;
    const size = extra => {
      rackArea.style.setProperty('--tray-height', (base + extra) / scale + 'px');
      rackArea.style.setProperty('--row-window', (windowHeight + extra) / zoom + 'px');
    };
    size(0);
    rackArea.dataset.rows = 'fit';
    if (rack.scrollHeight <= rack.clientHeight + 1) {
      if (rack.lastElementChild.offsetTop === tile.offsetTop)
        delete rackArea.dataset.rows;
      return;
    }
    const extra = Math.ceil(rowStep * zoom);
    const floor = bounds(board).bottom - extra - 4;
    const space = bounds(board).height > extra + tileHeight + 8 &&
      [...board.children].every(box => !box.querySelector('.rummy-tile') || bounds(box).bottom <= floor);
    if (space) {
      size(extra);
      alignLocalSeat();
      if (tabletop.scrollHeight > tabletop.clientHeight + 1 || board.scrollHeight > board.clientHeight + 1 ||
          [...board.children].some(box => bounds(box).bottom > bounds(board).bottom + 1))
        size(0);
    }
    if (rack.scrollHeight > rack.clientHeight + 1) {
      rackArea.dataset.rows = 'scroll';
      showRackRail(oldTop);
    }
  }
  const fitBeforePositioning = fitTabletopCards;
  fitTabletopCards = function() {
    clearRackOffsets();
    const top = rack.scrollTop;
    rail.hidden = true;
    delete rackArea.dataset.rows;
    if(tileGame())rack.style.setProperty('--normal-rack-end',getComputedStyle(rack).paddingRight);
    if (tileGame() && rack.childElementCount > 14) rack.dataset.measuring = '';
    fitBeforePositioning();
    delete rack.dataset.measuring;
    if (tileGame() && rack.childElementCount > 14) { locateSets(); arrangeRack(top); alignLocalSeat(); }
    locateSets();
    applyRackPositions();
  };
  new ResizeObserver(locateSets).observe(board);
  function anchorFor(tile,p,e){
    const rect=tile.getBoundingClientRect();
    const ids=p.tileIds?.length?p.tileIds:[p.tileId];
    const index=Math.max(0,ids.indexOf(p.tileId));
    return {x:e.clientX-rect.left+index*(rect.width+2),y:e.clientY-rect.top,
      halfWidth:rect.width/2,halfHeight:rect.height/2};
  }
  document.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!canArrangeRack())return;
    let tile=e.target.closest('.rummy-tile[data-piece]');
    // The deal layer temporarily removes hit testing from incoming rack
    // tiles. Honor a press in the actual rack slot and settle that tile.
    if(!tile&&rack.contains(e.target)){
      tile=[...rack.querySelectorAll('.rummy-tile[data-incoming]')].find(node=>{
        const rect=node.getBoundingClientRect();
        return e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom;
      });
      if(tile&&!window.FGDealMotion?.finishRackArrival(tile))return;
    }
    const p=payloadFrom(tile);
    if(!p||p.source==='board'&&!active())return;
    reconcile();cleanTouch();blocked=null;blockUntil=0;
    const selected=selectionPayload(p);
    const manual=p.source==='rack'?chosen.includes(p.tileId):
      selectedTile?.source==='board'&&(selectedTile.tileIds?.includes(p.tileId)||selectedTile.tileId===p.tileId);
    const sourceSet=p.source==='board'?gameState.board.find(s=>s.uid===p.setUid):null;
    const group=sourceSet?.tiles.map(t=>t.id);
    const payload=group&&!manual?{...p,tileIds:group,sourceSetUids:group.map(()=>p.setUid),whole:true}:selected;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,tile,payload,single:p,scope:rackKey(),turn:turnKey(),ghost:null};
    gesture.anchor=anchorFor(tile,payload,e);
    tile.classList.add('direct-tile-pressed');
    const press=gesture;
    press.holdTimer=setTimeout(()=>{
      if(gesture!==press||!canContinue(press))return;
      // Explicit multi-selection takes priority, including a draft that
      // is not a legal meld. One selected tile still finds its natural set.
      const set=selected.tileIds?.length>1?selected.tileIds:holdSet(p);
      if(!set||set.length<2)return;
      chosen=p.source==='rack'?[...set]:[];
      selectedTile=p.source==='rack'?(active()?p:null):{...p,tileIds:[...set],sourceSetUids:selected.tileIds?.length>1?
        selected.sourceSetUids:set.map(()=>p.setUid)};
      press.payload=selectionPayload(p);
      press.payload.whole=!!group&&group.length===set.length&&group.every((id,i)=>id===set[i]);
      press.anchor=anchorFor(tile,press.payload,e);
      press.held=true;
      paintSelection();
    },500);
    e.preventDefault();
  },true);
  document.addEventListener('contextmenu',e=>{
    if(gesture&&gesture.tile.contains(e.target))e.preventDefault();
  },true);
  document.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    if(!canContinue(gesture)){cleanTouch();return;}
    if(!gesture.ghost&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<(e.pointerType==='mouse'?5:8))return;
    clearTimeout(gesture.holdTimer);
    if(!gesture.ghost){
      const surface=gesture.payload.source==='rack'?rack:board;
      try{surface.setPointerCapture(e.pointerId)}catch{}
      const source=gesture.tile.isConnected?gesture.tile:
        rackView().find(node=>node.dataset.piece===gesture.payload.tileId);
      if(!source){cleanTouch();return;}
      const g=ghostFor(source,gesture.payload);
      g.style.transform='translate(-'+gesture.anchor.x+'px,-'+gesture.anchor.y+'px)';
      document.body.appendChild(g);gesture.ghost=g;
    }
    e.preventDefault();
    gesture.ghost.style.left=e.clientX+'px';gesture.ghost.style.top=e.clientY+'px';
    const el=document.elementFromPoint(e.clientX,e.clientY);
    highlight(el,destination(el,e.clientX,e.clientY,gesture.payload,gesture.anchor,gesture.turn));
  },{capture:true,passive:false});
  document.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const {ghost,payload,tile,single,held,anchor,turn}=gesture;
    const el=document.elementFromPoint(e.clientX,e.clientY);
    const valid=canContinue(gesture),d=ghost&&valid?destination(el,e.clientX,e.clientY,payload,anchor,turn):null;
    cleanTouch();blocked=tile.dataset.piece;blockUntil=performance.now()+350;e.preventDefault();
    if(ghost){if(d)place(payload,d);}
    else if(valid&&!held)select(single);
  },true);
  document.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)cleanTouch();},true);
  window.addEventListener('blur',cleanTouch);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&canArrangeRack()&&(selectedTile||chosen.length)){clearSelection();paintSelection();}
  },true);
  const roster=$('table-seats');
  let dockedSeat=null;
  // Follow the occupied rows, including the short last row on a full table.
  // Seat offsets are in the roster's coordinate system at every table zoom.
  function outlineOpponents(){
    const rows=new Map();
    for(const seat of roster.querySelectorAll('.table-seat:not([data-local-seat])')){
      if(!seat.offsetWidth)continue;
      const y=seat.offsetTop;
      const row=rows.get(y)||{top:y,left:Infinity,right:0,bottom:0};
      row.left=Math.min(row.left,seat.offsetLeft);
      row.right=Math.max(row.right,seat.offsetLeft+seat.offsetWidth);
      row.bottom=Math.max(row.bottom,y+seat.offsetHeight);
      rows.set(y,row);
    }
    const bands=[...rows.values()].sort((a,b)=>a.top-b.top);
    if(!bands.length){roster.style.removeProperty('--opponent-outline');return;}
    const points=[];
    const gap=2;
    const edge=i=>i?(bands[i-1].bottom+bands[i].top)/2:bands[0].top-gap;
    const end=i=>i+1<bands.length?edge(i+1):bands[i].bottom+gap;
    for(let i=0;i<bands.length;i++){
      const x=bands[i].right+gap;
      points.push([x,edge(i)],[x,end(i)]);
    }
    for(let i=bands.length-1;i>=0;i--){
      const x=bands[i].left-gap;
      points.push([x,end(i)],[x,edge(i)]);
    }
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+roster.clientWidth+'" height="'+roster.clientHeight+'"><polygon points="'+points.join(' ')+'" fill="none" stroke="#b1c7b6" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    roster.style.setProperty('--opponent-outline','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
  }
  function alignLocalSeat(){
    if(!dockedSeat?.isConnected||!rackArea)return;
    const seat=dockedSeat;
    seat.style.top='0px';
    // Measure natural content at the shared seat width before fixing heights.
    // Keep the local box the same size even when its name/mascot takes more room.
    roster.style.removeProperty('--fg-tile-seat-height');
    const height=Math.max(0,...[...roster.querySelectorAll('.table-seat')].map(e=>e.offsetHeight));
    if(height)roster.style.setProperty('--fg-tile-seat-height',height+'px');
    outlineOpponents();
    seat.style.gridColumnStart=matchMedia('(min-width: 1024px) and (min-height: 650px)').matches?'1':'auto';
    const bottom=seat.getBoundingClientRect().bottom;
    // Compact layouts keep every seat in the normal grid above the board.
    if (!matchMedia('(min-width: 1024px) and (min-height: 650px)').matches) return;
    const available=rackArea.getBoundingClientRect().top-bottom-4;
    // Table zoom scales CSS offsets while DOM rectangles use viewport pixels.
    seat.style.top='100px';
    const scale=(seat.getBoundingClientRect().bottom-bottom)/100;
    // Its natural grid row is below all opponents, even on a crowded table.
    seat.style.top=Math.max(0,available/(scale||1))+'px';
  }
  function dockLocalSeat(){
    if(!roster||!tileGame()){board.style.marginInlineStart='';dockedSeat=null;return;}
    const marker=[...roster.querySelectorAll('[data-back-owner]')].find(el=>el.dataset.backOwner===String(myPlayerId));
    dockedSeat=marker?.closest('.table-seat');
    if(!dockedSeat)return;
    dockedSeat.dataset.localSeat='';
    dockedSeat.style.order='1';
    dockedSeat.style.position='relative';
    roster.style.overflow='visible';
    alignLocalSeat();
  }
  if(roster&&rackArea){
    const observer=new ResizeObserver(alignLocalSeat);
    for(const el of [roster,tabletop,rackArea])observer.observe(el);
  }
  const turnLabel=document.createElement('span');
  turnLabel.className='tile-turn-label';
  turnLabel.setAttribute('role','status');
  turnLabel.hidden=true;
  $('btn-sort-groups')?.after(turnLabel);
  function updateTurnLabel(){
    if(!rackArea)return;
    rackArea.toggleAttribute('data-tile-turn-label',!!tileGame());
    const mine=!!active();
    turnLabel.hidden=!mine;
    turnLabel.textContent=mine?'It’s your turn!':'';
  }
  const render=renderGameTable;
  renderGameTable=function(...args){
    rackGuide.hidden=!tileGame()||gameState.status!=='playing';
    reconcile();
    const currentRack=syncRackScope();
    const currentIds=new Set((ownRack()||[]).map(tile=>tile.id));
    const newDraws=new Set();
    if(currentRack&&previousRack){
      for(const id of currentIds){
        if(!previousRack.ids.has(id)&&!previousRack.board.has(id)&&!pendingRackDrop?.has(id))
          newDraws.add(id);
      }
      if(newDraws.size&&!rackPositions.size)rememberRackPositions();
      for(const id of newDraws)pendingDrawIds.add(id);
      for(const id of pendingDrawIds)if(!currentIds.has(id))pendingDrawIds.delete(id);
    }
    const result=render.apply(this,args);
    layoutSortedRack();
    locateSets();
    if(currentRack){
      // Wait for every returned tile to be present in the rendered rack.
      const nodes=rackView(),ids=new Set(nodes.map(node=>node.dataset.piece));
      for(const node of nodes){
        if(!currentIds.has(node.dataset.piece))continue;
        node.draggable=true;
        node.tabIndex=0;
        node.setAttribute('role','button');
        if(!node.hasAttribute('aria-pressed'))node.setAttribute('aria-pressed','false');
      }
      const drop=pendingRackTurn===turnKey()?pendingRackDrop:null;
      pendingRackDrop=drop;
      if(drop&&![...drop.keys()].every(id=>ids.has(id)))pendingRackDrop=null;
      if(sortRequested){
        rememberRackPositions();
        persistRackPositions();
        sortRequested=false;
      }
      maintainUndoRackOrder();
      applyRackPositions(true);
      pendingRackDrop=drop&&!pendingRackDrop?drop:null;
      previousRack={ids:currentIds,board:new Set(gameState.board.flatMap(set=>set.tiles.map(tile=>tile.id)))};
    }else{
      previousRack=null;
      maintainUndoRackOrder();
    }
    updateTurnLabel();
    dockLocalSeat();
    board.tabIndex=active()?0:-1;
    paintSelection();
    return result;
  };
})();


