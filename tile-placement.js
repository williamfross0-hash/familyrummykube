// Direct placement for the four Family Games tile modes.
// Group drops are a single host-authoritative transaction, never a series of
// independent guest messages. The ordinary end-turn/timeout rules still apply.
(() => {
  const modes=new Set(['classic','twist','tournament','megawrap']);
  const tileGame=()=>gameState&&modes.has(gameState.mode);
  const active=()=>tileGame()&&gameState.status==='playing'&&!gameState.tableWait&&
    !isHostDisconnected&&gameState.players[gameState.turnIndex]?.id===myPlayerId;
  const tabletop=$('tabletop-area'),board=$('board-sets-container'),rack=$('player-rack'),
    rackArea=$('rack-area');
  if(!tabletop||!board||!rack)return;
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
  rack.setAttribute('aria-description','Click or tap each tile you want to move. Hold an unselected number beside matching numbers to select the adjacent group, or hold a highlighted tile for half a second and drag the selection. Release the hold without dragging to clear all highlights. Only tiles played this turn may return to the rack.');
  let chosen=[], key=null, drag=null, gesture=null, blocked=null, blockUntil=0;
  const turnKey=()=>active() ? [gameState.code,gameState.tileRoundId,gameState.tilePlacementToken,gameState.turnIndex].join('|') : null;
  function clearSelection(){chosen=[];selectedTile=null;}
  function reconcile(){
    const now=turnKey();
    if(!now||now!==key){clearSelection();key=now;}
    if(selectedTile?.source==='board'&&selectedTile.tileIds){
      if(!selectedTile.tileIds.every((id,i)=>gameState.turnPlacedTileIds?.includes(id)&&
         gameState.board.find(set=>set.uid===selectedTile.sourceSetUids[i])?.tiles.some(t=>t.id===id)))clearSelection();
    }
    if(!selectedTile||selectedTile.source!=='rack')chosen=[];
    if(chosen.length){
      const ids=new Set(gameState.players[gameState.turnIndex].rack.map(t=>t.id));
      chosen=chosen.filter(id=>ids.has(id));
      selectedTile=chosen.length?{source:'rack',tileId:chosen[0]}:null;
    }
  }
  function payloadFrom(tile){
    if(!tile?.dataset.piece||!tile.draggable)return null;
    const raw=tile.dataset.piece;
    if(rack.contains(tile))return {source:'rack',tileId:raw};
    if(board.contains(tile)){
      const slash=raw.indexOf('/');
      if(slash>=0)return {source:'board',setUid:Number(raw.slice(0,slash)),tileId:raw.slice(slash+1)};
    }
    return null;
  }
  let sortKind=null;
  const sortedSets=new Map();
  // Undo Turn restores the host's turn-start rack, not the client's visual
  // ordering. Save the complete rack as displayed before the first placement.
  // The placement token changes on a host restore, including on guest screens.
  let rackUndo=null;
  function rackView(){
    return [...rack.querySelectorAll('.rummy-tile[data-piece]')];
  }
  function saveRackOrder(nodes){
    return {kind:sortKind, order:nodes.map(node=>({
      id:node.dataset.piece, margin:node.style.marginInlineStart
    })), sets:[...sortedSets.entries()].map(([id,ids])=>[id,[...ids]])};
  }
  function restoreRackOrder(snapshot,nodes){
    if(!snapshot||snapshot.order.length!==nodes.length)return false;
    const byId=new Map(nodes.map(node=>[node.dataset.piece,node]));
    if(byId.size!==nodes.length||snapshot.order.some(({id})=>!byId.has(id)))return false;
    sortKind=snapshot.kind;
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
      sortKind=kind;
      if(rackUndo)rackUndo.pinned=null;
      clearSelection();
    },true);
  }
  function layoutSortedRack(){
    sortedSets.clear();
    if(!tileGame()){sortKind=null;return;}
    if(!sortKind)return;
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
  function adjacentRackGroup(p){
    if(p.source!=='rack')return null;
    const nodes=rackView(),index=nodes.findIndex(n=>n.dataset.piece===p.tileId);
    if(index<0)return null;
    const player=gameState.players[gameState.turnIndex];
    const byId=new Map(player.rack.map(t=>[t.id,t]));
    const tile=byId.get(p.tileId),r=nodes[index].getBoundingClientRect();
    if(!tile||tile.jokerType||!Number.isFinite(tile.number)||!r.width||!r.height)return null;
    const same=(i)=>{
      const n=nodes[i],t=byId.get(n?.dataset.piece);
      if(!n||!t||t.jokerType||t.number!==tile.number)return false;
      const b=n.getBoundingClientRect();
      return b.width>0&&b.height>0&&Math.abs((r.top+r.height/2)-(b.top+b.height/2))<Math.min(r.height,b.height)/2;
    };
    let first=index,last=index;
    while(first>0&&same(first-1))first--;
    while(last+1<nodes.length&&same(last+1))last++;
    return last>first?nodes.slice(first,last+1).map(n=>n.dataset.piece):null;
  }
  function holdSet(p){
    if(p.source==='rack')return adjacentRackGroup(p)||sortedSets.get(p.tileId);
    const ids=returnableTiles(gameState.board.find(s=>s.uid===p.setUid));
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
    if(!active()||!p)return;
    reconcile();
    if(p.source==='rack'){
      if(selectedTile?.source!=='rack')chosen=[];
      chosen=chosen.includes(p.tileId)?chosen.filter(id=>id!==p.tileId):[...chosen,p.tileId];
      selectedTile=chosen.length?{source:'rack',tileId:chosen[0]}:null;
    }else{
      chosen=[];
      const eligible=id=>gameState.turnPlacedTileIds?.includes(id);
      const previous=selectedTile?.source==='board'&&eligible(selectedTile.tileId)?selectedTile:null;
      if(!eligible(p.tileId)||!previous)selectedTile=p;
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
  function destination(el,x,p){
    if(!el||!p)return null;
    if(rack.contains(el)||rackArea?.contains(el))return p.source==='board'?{type:'return_to_rack'}:null;
    if(p.source==='board'&&p.tileIds?.length>1)return null;
    if(!tabletop.contains(el)||$('table-seats')?.contains(el)||$('castle-table')?.contains(el))return null;
    if(board.contains(el)){
      const box=el.closest('#board-sets-container > div'),tile=box?.querySelector('.rummy-tile[data-piece]');
      const match=tile?.dataset.piece?.match(/^(\d+)\//);
      if(match){
        const r=box.getBoundingClientRect();
        return {type:'move_to_set',targetSetUid:Number(match[1]),position:x<r.left+r.width/2?'start':'end'};
      }
      return {type:'new_set'};
    }
    if(el===tabletop)return {type:'new_set'};
    return null;
  }
  function place(p,target){
    if(!active()||!p||!target)return;
    const returning=p.source==='board'&&p.tileIds?.length>1;
    if(returning&&target.type!=='return_to_rack')return;
    const token=gameState.tilePlacementToken;
    clearSelection();
    if(returning){
      sendAction({type:'return_board_group',fromSetUid:p.setUid,sourceSetUids:p.sourceSetUids,tileIds:p.tileIds,turnToken:token});
    }else if(p.tileIds?.length>1){
      sendAction({type:'place_rack_group',tileIds:p.tileIds,turnToken:token,
        destination:target.type,targetSetUid:target.targetSetUid,position:target.position});
    }else sendAction({...target,source:p.source,tileId:p.tileId,fromSetUid:p.setUid});
    // Host broadcasts redraw the table. Guests and rejected moves only need to clear highlights.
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
  document.addEventListener('dragstart',e=>{
    if(!active())return;
    reconcile();
    const tile=e.target.closest('.rummy-tile[data-piece]'),p=payloadFrom(tile);
    if(!p)return;
    if (gesture?.box) { e.preventDefault(); return; }
    const payload=gesture?.held ? gesture.payload : selectionPayload(p);
    cleanTouch();cleanDrag();
    drag={payload,key:turnKey(),ghost:null};
    e.dataTransfer.setData('text/plain',p.tileId);e.dataTransfer.effectAllowed='move';
    if(drag.payload.tileIds?.length>1){
      const g=ghostFor(tile,drag.payload);g.style.left='-10000px';g.style.top='0';document.body.appendChild(g);
      drag.ghost=g;e.dataTransfer.setDragImage(g,15,15);
    }
  },true);
  document.addEventListener('dragover',e=>{
    if(!active()||!drag||drag.key!==turnKey())return;
    const d=destination(e.target,e.clientX,drag.payload);
    highlight(e.target,d);
    if(!d)return;e.preventDefault();e.dataTransfer.dropEffect='move';
  },true);
  document.addEventListener('drop',e=>{
    if(!drag)return;
    const d=active()&&drag.key===turnKey()?destination(e.target,e.clientX,drag.payload):null,p=drag.payload;
    e.preventDefault();e.stopImmediatePropagation();cleanDrag();if(d)place(p,d);
  },true);
  document.addEventListener('dragend',cleanDrag,true);
  document.addEventListener('click',e=>{
    if(!active())return;
    const tile=e.target.closest('.rummy-tile[data-piece]'),p=payloadFrom(tile);
    if(p){
      e.preventDefault();e.stopImmediatePropagation();
      if(performance.now()<blockUntil&&blocked===tile.dataset.piece)return;
      select(p);return;
    }
    if(!selectedTile)return;
    const sel=selectionPayload(selectedTile);
    // Existing accessible plus buttons place the full selection as well.
    const plus=e.target.closest('button');
    if(plus&&board.contains(plus)&&plus.dataset.insert){
      if(sel.source==='board'&&sel.tileIds?.length>1){e.preventDefault();e.stopImmediatePropagation();return;}
      const box=plus.closest('#board-sets-container > div'),d=destination(box,e.clientX,sel);
      if(d?.type==='move_to_set'){
        e.preventDefault();e.stopImmediatePropagation();place(sel,{...d,position:plus.dataset.insert});
      }
      return;
    }
    const d=destination(e.target,e.clientX,sel);
    if(d?.type==='new_set'||d?.type==='return_to_rack'&&!e.target.closest('button')){
      e.preventDefault();e.stopImmediatePropagation();place(sel,d);
    }
  },true);
  board.addEventListener('keydown',e=>{
    if(e.target!==board||e.repeat||!['Enter',' '].includes(e.key)||!active()||!selectedTile)return;
    e.preventDefault();place(selectionPayload(selectedTile),{type:'new_set'});
  });
  // Selection is local. Keep the tiles, scroll position and focused controls in place.
  function paintSelection(){
    const mine=active();
    board.classList.toggle('direct-placement-select',!!(mine&&selectedTile));
    if(!mine)return;
    const tableSelection=selectedTile?.source==='board'?selectedTile:null;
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
    if(tableIds.size>1)hint=tableIds.size+' tiles selected — hold and drag them back to your rack.';
    else if(chosen.length>1)hint=chosen.length+' tiles selected — hold and drag any selected tile onto the table, or use a set’s + button.';
    else if(show)hint='Tap open table space to start a set, or a set’s "+" to place your selection.';
    if(hint && status.lastChild?.nodeType===Node.TEXT_NODE && status.lastChild.data!==' '+hint)
      status.lastChild.data=' '+hint;
    const note=rackArea.querySelector(':scope > .action-prompt');
    if(note && note.textContent!==status.textContent)note.textContent=status.textContent;
  }
  function cleanTouch(){clearTimeout(gesture?.holdTimer);gesture?.ghost?.remove();gesture=null;clearHighlight();}
  // Personal layout only. Set membership and scoring stay with the host.
  const positions = new Map();
  let positionRound;
  function locateSets() {
    if (!tileGame() || !positions.size || !board.clientWidth) return;
    const bounds = board.getBoundingClientRect();
    const boxes = [...board.children];
    for (const box of boxes) box.style.translate = '';
    const occupied = boxes.map(box => box.getBoundingClientRect());
    boxes.forEach((box, index) => {
      const point = positions.get(gameState.board[index]?.uid);
      if (!point) return;
      const rect = occupied[index];
      const maxX = bounds.right - rect.width;
      const maxY = bounds.bottom - rect.height;
      const left = bounds.left + point.x * (maxX - bounds.left);
      const top = bounds.top + point.y * (maxY - bounds.top);
      const others = occupied.filter((_, i) => i !== index);
      // Keep all tiles reachable when the window shrinks or a meld grows.
      const xs = [left, bounds.left, maxX];
      const ys = [top, bounds.top, maxY];
      for (const other of others) {
        xs.push(other.right + 2, other.left - rect.width - 2);
        ys.push(other.bottom + 2, other.top - rect.height - 2);
      }
      let best = rect;
      let distance = Math.hypot(rect.left - left, rect.top - top);
      for (const x of xs) {
        if (x < bounds.left || x > maxX) continue;
        for (const y of ys) {
          if (y < bounds.top || y > maxY) continue;
          const delta = Math.hypot(x - left, y - top);
          if (delta >= distance) continue;
          if (others.some(r => x < r.right && x + rect.width > r.left &&
              y < r.bottom && y + rect.height > r.top)) continue;
          best = new DOMRect(x, y, rect.width, rect.height);
          distance = delta;
        }
      }
      occupied[index] = best;
      const zoom = box.currentCSSZoom || rect.width / box.offsetWidth;
      box.style.translate = (best.left - rect.left) / zoom + 'px ' +
        (best.top - rect.top) / zoom + 'px';
    });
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
      rackArea.style.setProperty('--rail-height', bounds(rack).height / scale + 'px');
      rail.hidden = false;
      thumb.max = rack.scrollHeight - rack.clientHeight;
      rack.scrollTop = oldTop;
      thumb.value = rack.scrollTop;
    }
  }
  const fitBeforePositioning = fitTabletopCards;
  fitTabletopCards = function() {
    const top = rack.scrollTop;
    rail.hidden = true;
    delete rackArea.dataset.rows;
    if (tileGame() && rack.childElementCount > 14) rack.dataset.measuring = '';
    fitBeforePositioning();
    delete rack.dataset.measuring;
    if (tileGame() && rack.childElementCount > 14) { locateSets(); arrangeRack(top); alignLocalSeat(); }
    locateSets();
  };
  new ResizeObserver(locateSets).observe(board);
  function moveSet(press, event) {
    const bounds = board.getBoundingClientRect();
    const rect = press.box.getBoundingClientRect();
    const fraction = (offset, space) => Math.min(1, Math.max(0, offset / Math.max(1, space)));
    positions.set(press.single.setUid, {
      x: fraction(event.clientX - press.offsetX - bounds.left, bounds.width - rect.width),
      y: fraction(event.clientY - press.offsetY - bounds.top, bounds.height - rect.height)
    });
    locateSets();
    requestTabletopFit();
  }
  document.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!active())return;
    const tile=e.target.closest('.rummy-tile[data-piece]'),p=payloadFrom(tile);if(!p)return;
    reconcile();cleanTouch();
    blocked=null;blockUntil=0;
    const selected=selectionPayload(p);
    const manual=selectedTile?.source===p.source&&(chosen.includes(p.tileId)||selectedTile.tileIds?.includes(p.tileId)||selectedTile.tileId===p.tileId);
    const adjacent=!manual&&p.source==='rack'?adjacentRackGroup(p):null;
    const set=manual?(selected.tileIds||[p.tileId]):adjacent||holdSet(p);
    if (p.source === 'board' && !manual) {
      const box = tile.closest('#board-sets-container > div');
      const rect = box.getBoundingClientRect();
      gesture = {box, id:e.pointerId, x:e.clientX, y:e.clientY, tile, single:p,
        payload:p, key:turnKey(), offsetX:e.clientX-rect.left, offsetY:e.clientY-rect.top};
      e.preventDefault();
      return;
    }
    if(e.pointerType==='mouse'&&!set)return;
    gesture={native:e.pointerType==='mouse',held:false,id:e.pointerId,x:e.clientX,y:e.clientY,tile,payload:selected,single:p,key:turnKey(),ghost:null};
    if(set){
      const press=gesture;
      press.holdTimer=setTimeout(()=>{
        const current=manual?(selectionPayload(p)?.tileIds||[p.tileId]):holdSet(p);
        if(gesture!==press||press.key!==turnKey()||!current||
           current.length!==set.length||!current.every((id,i)=>id===set[i]))return;
        chosen=p.source==='rack'?[...current]:[];
        selectedTile=p.source==='rack'||current.length===1?p:{...p,tileIds:[...current],sourceSetUids:selected.sourceSetUids||current.map(()=>p.setUid)};
        press.payload=selectionPayload(p);
        press.held=true;
        press.keepSelection=!!adjacent;
        // Keep the pressed DOM node attached for the browser's native drag.
        paintSelection();
      },500);
    }
  },true);
  document.addEventListener('contextmenu',e=>{
    if(gesture&&!gesture.native&&gesture.tile.contains(e.target))e.preventDefault();
  },true);
  document.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    if(!active()||gesture.key!==turnKey()){cleanTouch();return;}
    if(!gesture.ghost&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<9)return;
    clearTimeout(gesture.holdTimer);
    if(gesture.native)return;
    if(!gesture.ghost){
      try{gesture.tile.setPointerCapture(e.pointerId)}catch{}
      const set = gesture.box && gameState.board.find(s => s.uid === gesture.single.setUid);
      const preview = set ? {...gesture.payload, tileIds:set.tiles.map(t => t.id)} : gesture.payload;
      const g=ghostFor(gesture.tile,preview);
      if (set) g.style.transform = 'translate(-' + gesture.offsetX + 'px,-' + gesture.offsetY + 'px)';
      document.body.appendChild(g);gesture.ghost=g;
    }
    e.preventDefault();
    gesture.ghost.style.left=e.clientX+'px';gesture.ghost.style.top=e.clientY+'px';
    const el=document.elementFromPoint(e.clientX,e.clientY);
    if (gesture.box && board.contains(el)) highlight(el,{type:'new_set'});
    else highlight(el,destination(el,e.clientX,gesture.payload));
  },{capture:true,passive:false});
  document.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    if(gesture.native){
      if(gesture.held){blocked=gesture.tile.dataset.piece;blockUntil=performance.now()+350;if(!gesture.keepSelection)clearSelection();paintSelection();}
      cleanTouch();return;
    }
    const {ghost,payload,tile,single,held,keepSelection,key:gkey}=gesture,el=document.elementFromPoint(e.clientX,e.clientY);
    const valid=active()&&gkey===turnKey(),d=ghost&&valid?destination(el,e.clientX,payload):null;
    const reposition = ghost && valid && gesture.box && tabletop.contains(el) && !$('table-seats').contains(el);
    if (reposition && gesture.box.isConnected) moveSet(gesture,e);
    cleanTouch();blocked=tile.dataset.piece;blockUntil=performance.now()+350;e.preventDefault();
    if (reposition) return;
    if(ghost){if(d)place(payload,d);}
    else if(valid&&held){if(!keepSelection)clearSelection();paintSelection();}
    else if(valid)select(single);
  },true);
  document.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)cleanTouch();},true);
  window.addEventListener('blur',cleanTouch);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&active()&&selectedTile){clearSelection();paintSelection();}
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
    reconcile();
    const result=render.apply(this,args);
    if (positionRound !== gameState?.tileRoundId) {
      positions.clear();
      positionRound = gameState?.tileRoundId;
    }
    layoutSortedRack();
    maintainUndoRackOrder();
    updateTurnLabel();
    dockLocalSeat();
    board.tabIndex=active()?0:-1;
    paintSelection();
    return result;
  };
})();


