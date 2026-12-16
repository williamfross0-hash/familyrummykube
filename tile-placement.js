// Direct placement for the four Family Games tile modes.
// Group drops are a single host-authoritative transaction, never a series of
// independent guest messages. The ordinary end-turn/timeout rules still apply.
(() => {
  const modes=new Set(['classic','twist','tournament','megawrap']);
  const tileGame=()=>gameState&&modes.has(gameState.mode);
  const active=()=>tileGame()&&gameState.status==='playing'&&!gameState.tableWait&&
    !isHostDisconnected&&gameState.players[gameState.turnIndex]?.id===myPlayerId;
  const tabletop=$('tabletop-area'),board=$('board-sets-container'),rack=$('player-rack'),
    rackArea=$('rack-area'),newSet=$('new-set-dropzone');
  if(!tabletop||!board||!rack||!newSet)return;
  // A token protects a delayed group message from applying in a later turn.
  const save=saveTurnSnapshot,restore=restoreTurnSnapshot,sanitize=sanitizeStateForPlayer;
  function renewToken(){if(isHost&&tileGame())gameState.tilePlacementToken=crypto.randomUUID();}
  saveTurnSnapshot=function(...args){const r=save.apply(this,args);renewToken();return r;};
  restoreTurnSnapshot=function(...args){const r=restore.apply(this,args);renewToken();return r;};
  sanitizeStateForPlayer=function(...args){
    const state=sanitize.apply(this,args);
    if(tileGame())state.tilePlacementToken=gameState.tilePlacementToken;
    return state;
  };
  const apply=applyMoveAction;
  applyMoveAction=function(playerId,action){
    if(action?.type!=='place_rack_group')return apply.apply(this,arguments);
    if(!isHost||!tileGame()||gameState.status!=='playing'||gameState.tableWait)return;
    const player=gameState.players[gameState.turnIndex];
    if(!player||player.id!==playerId)return sendToastToPlayer(playerId,'It is not your turn right now.','warn');
    const reject=message=>sendToastToPlayer(playerId,message,'warn');
    const ids=action.tileIds;
    if(!gameState.tilePlacementToken||action.turnToken!==gameState.tilePlacementToken)
      return reject('This selection belongs to an earlier turn. Select your tiles again.');
    if(!Array.isArray(ids)||ids.length<2||ids.length>player.rack.length||
       ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length)
      return reject('Invalid tile selection.');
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

  newSet.hidden=true;newSet.tabIndex=-1;newSet.setAttribute('aria-hidden','true');
  board.setAttribute('role','region');
  board.setAttribute('aria-description','Select one or more rack tiles, then press Enter or Space here to start a set.');
  rack.setAttribute('aria-description','Select tiles in playing order, then drag any selected tile. Select again to deselect. Return tiles placed this turn by dragging them here.');
  let chosen=[], key=null, drag=null, gesture=null, blocked=null, blockUntil=0;
  const turnKey=()=>active() ? [gameState.code,gameState.tileRoundId,gameState.tilePlacementToken,gameState.turnIndex].join('|') : null;
  function clearSelection(){chosen=[];selectedTile=null;dragPayload=null;}
  function reconcile(){
    const now=turnKey();
    if(!now||now!==key){clearSelection();key=now;}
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
  function selectionPayload(p){
    return p?.source==='rack'&&chosen.includes(p.tileId)?{...p,tileIds:[...chosen]}:p;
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
      selectedTile=selectedTile?.source==='board'&&selectedTile.tileId===p.tileId?null:p;
    }
    renderGameTable();
  }
  function destination(el,x,p){
    if(!el||!p)return null;
    if(rack.contains(el)||rackArea?.contains(el))return p.source==='board'?{type:'return_to_rack'}:null;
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
    const token=gameState.tilePlacementToken;
    clearSelection();
    if(p.tileIds?.length>1){
      sendAction({type:'place_rack_group',tileIds:p.tileIds,turnToken:token,
        destination:target.type,targetSetUid:target.targetSetUid,position:target.position});
    }else sendAction({...target,source:p.source,tileId:p.tileId,fromSetUid:p.setUid});
    // Clear UI selection immediately for guests awaiting host confirmation.
    renderGameTable();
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
    for(const id of ids){
      const node=p.source==='rack'?[...rack.querySelectorAll('.rummy-tile')].find(t=>t.dataset.piece===id):tile;
      if(!node)continue;
      const clone=node.cloneNode(true);clone.classList.remove('selected');clone.style.width=r.width+'px';
      clone.style.height=r.height+'px';group.appendChild(clone);
    }
    return group;
  }
  function cleanDrag(){drag?.ghost?.remove();drag=null;dragPayload=null;clearHighlight();}
  document.addEventListener('dragstart',e=>{
    if(!active())return;
    reconcile();
    const tile=e.target.closest('.rummy-tile[data-piece]'),p=payloadFrom(tile);
    if(!p)return;
    cleanDrag();
    drag={payload:selectionPayload(p),key:turnKey(),ghost:null};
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
    if(plus&&board.contains(plus)&&plus.title.startsWith('Place selected tile')){
      const box=plus.closest('#board-sets-container > div'),d=destination(box,e.clientX,sel);
      if(d?.type==='move_to_set'){
        e.preventDefault();e.stopImmediatePropagation();place(sel,{...d,position:plus.title.includes('start')?'start':'end'});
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
  function cleanTouch(){gesture?.ghost?.remove();gesture=null;clearHighlight();}
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||!e.isPrimary||!active())return;
    const tile=e.target.closest('.rummy-tile[data-piece]'),p=payloadFrom(tile);if(!p)return;
    reconcile();cleanTouch();
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,tile,payload:selectionPayload(p),single:p,key:turnKey(),ghost:null};
  },true);
  document.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    if(!active()||gesture.key!==turnKey()){cleanTouch();return;}
    if(!gesture.ghost&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<9)return;
    if(!gesture.ghost){
      try{gesture.tile.setPointerCapture(e.pointerId)}catch{}
      const g=ghostFor(gesture.tile,gesture.payload);document.body.appendChild(g);gesture.ghost=g;
    }
    e.preventDefault();
    gesture.ghost.style.left=e.clientX+'px';gesture.ghost.style.top=e.clientY+'px';
    const el=document.elementFromPoint(e.clientX,e.clientY);
    highlight(el,destination(el,e.clientX,gesture.payload));
  },{capture:true,passive:false});
  document.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const {ghost,payload,tile,single,key:gkey}=gesture,el=document.elementFromPoint(e.clientX,e.clientY);
    const valid=active()&&gkey===turnKey(),d=ghost&&valid?destination(el,e.clientX,payload):null;
    cleanTouch();blocked=tile.dataset.piece;blockUntil=performance.now()+350;e.preventDefault();
    if(ghost){if(d)place(payload,d);}
    else if(valid)select(single);
  },true);
  document.addEventListener('pointercancel',cleanTouch,true);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&active()&&selectedTile){clearSelection();renderGameTable();}
  },true);
  const render=renderGameTable;
  renderGameTable=function(...args){
    reconcile();
    const result=render.apply(this,args);
    board.tabIndex=active()?0:-1;
    board.classList.toggle('direct-placement-select',!!(active()&&selectedTile));
    if(active()){
      for(const tile of rack.querySelectorAll('.rummy-tile')){
        const i=chosen.indexOf(tile.dataset.piece);
        tile.classList.toggle('selected',i>=0);
        tile.setAttribute('aria-pressed',String(i>=0));
        if(i>=0)tile.dataset.selectionOrder=String(i+1);
        else delete tile.dataset.selectionOrder;
      }
      if(chosen.length>1)$('turn-status-text').textContent=chosen.length+' tiles selected — drag any selected tile onto the table, or use a set’s + button.';
    }
    return result;
  };
})();
