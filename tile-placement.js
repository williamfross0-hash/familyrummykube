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
    rackArea=$('rack-area'),screen=$('screen-game');
  if(!tabletop||!board||!rack)return;
  const rackLayers=document.createElement('style');
  rackLayers.textContent=`
    #board-sets-container [data-fg-preview-source] {visibility:hidden!important}
    #screen-game[data-fg-rummy-layout] #rack-area[data-rack-expanded] {
      z-index:80;
    }
    @media (max-width:1023px) and (max-height:500px) and (orientation:landscape) {
      #screen-game#screen-game[data-piece-type="tile"][data-fg-rummy-two-seats]
      #tabletop-area #table-seats:not([hidden]) {
        --fg-rummy-columns:2;
        grid-template-rows:max-content!important;
      }
    }
  `;
  document.head.append(rackLayers);
  const rackGuide=document.createElement('p');
  rackGuide.id='tile-rack-gesture-guide';
  rackGuide.hidden=true;
  rackGuide.textContent='Short-click any tile to select or deselect it. Hold and drag a selected tile to move the selection. Hold an unselected tile to pick up its consecutive run or group, or just that tile. End Turn counts your valid sets.';
  rack.before(rackGuide);
  function updateGuideRoom(){
    const style=getComputedStyle(rackGuide);
    const height=rackGuide.hidden?0:rackGuide.offsetHeight+
      parseFloat(style.marginTop)+parseFloat(style.marginBottom);
    const room=height+'px';
    if(rackArea.style.getPropertyValue('--rack-guide-room')===room)return;
    rackArea.style.setProperty('--rack-guide-room',room);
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
      // Guests use the public round identity to keep their private rack layout scoped.
      state.tileRoundId=gameState.tileRoundId;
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
      if(action?.type==='end_turn'&&!gameState.tableWait){
        const draftsRequireDraw=window.settleTileDraftsForEndTurn(player);
        if(draftsRequireDraw||!gameState.turnPlacedTileIds?.length){
          FGTileLayout.retainSetPositions(turnSnapshot?.board,gameState.board);
          if(draftsRequireDraw)return apply.call(this,playerId,{type:'draw_tile'});
        }
      }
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
  board.setAttribute('aria-description','Short-click a tile to select or deselect it. Hold an unselected tile to select its consecutive run or group. Drag to arrange tiles. Press Enter or Space here to place your rack selection.');
  rack.setAttribute('aria-description','Select and arrange your rack at any time. Drawn tiles fill the first empty space from the left. On your turn, drop tiles on open tabletop space or insert them in a group.');
  let chosen=[], key=null, drag=null, gesture=null, blocked=null, blockUntil=0;
  const turnKey=()=>active() ? [gameState.code,gameState.tileRoundId,gameState.tilePlacementToken,gameState.turnIndex].join('|') : null;
  const preview=window.FGDragPreview;
  const previewKind='rummy-table';
  function previewScope(){
    return tileGame()&&gameState.status==='playing'&&gameState.tilePlacementToken?
      [gameState.mode,gameState.tileRoundId,gameState.tilePlacementToken,gameState.turnIndex].join('/') : null;
  }
  preview?.register(previewKind,{
    scope:previewScope,
    valid(actor,ids){
      if(gameState.players[gameState.turnIndex]?.id!==actor||!ids.length||ids.length>48||
         new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'||!id||id.length>64))return false;
      return ids.every(id=>gameState.board.some(set=>set.tiles.some(tile=>tile.id===id)));
    }
  });

  let remoteTiles=null,remoteFrame=0;
  function clearRemoteTiles(){
    remoteTiles?.element.remove();
    remoteTiles?.nodes.forEach(node=>node.removeAttribute('data-fg-preview-source'));
    remoteTiles=null;
  }
  function drawRemoteTiles(){
    remoteFrame=0;
    const frame=preview.frames(previewKind)[0];
    if(!frame){clearRemoteTiles();return;}
    const key=JSON.stringify(frame.ref);
    if(remoteTiles?.key!==key||remoteTiles.nodes.some(node=>!node.isConnected)){
      clearRemoteTiles();
      const byId=new Map([...board.querySelectorAll('.rummy-tile[data-piece]')].map(node=>
        [node.dataset.piece.slice(node.dataset.piece.indexOf('/')+1),node]));
      const nodes=frame.ref.map(id=>byId.get(id));
      if(nodes.some(node=>!node))return;
      const box=nodes[0].getBoundingClientRect();
      if(!box.width||!box.height)return;
      const element=document.createElement('div');
      element.className='tile-group-ghost';
      element.setAttribute('aria-hidden','true');
      element.dataset.fgRemote='rummy-table';
      element.style.cssText='position:fixed;left:0;top:0;pointer-events:none;will-change:transform';
      for(const node of nodes){
        const rect=node.getBoundingClientRect();
        const clone=node.cloneNode(true);
        clone.removeAttribute('id');
        clone.removeAttribute('data-incoming');
        clone.removeAttribute('data-piece');
        clone.classList.remove('selected');
        Object.assign(clone.style,{position:'absolute',margin:0,
          width:rect.width+'px',height:rect.height+'px',
          left:(rect.left-box.left)+'px',top:(rect.top-box.top)+'px'});
        element.appendChild(clone);
        node.setAttribute('data-fg-preview-source','');
      }
      document.body.appendChild(element);
      remoteTiles={key,element,nodes,halfWidth:box.width/2,halfHeight:box.height/2};
    }
    remoteTiles.element.style.transform='translate3d('+(innerWidth*frame.x-remoteTiles.halfWidth)+'px,'+
      (innerHeight*frame.y-remoteTiles.halfHeight)+'px,0)';
    if(frame.animating)scheduleRemoteTiles();
  }
  function scheduleRemoteTiles(){if(!remoteFrame)remoteFrame=requestAnimationFrame(drawRemoteTiles);}
  if(preview){
    preview.subscribe(()=>{if(remoteTiles||tileGame())scheduleRemoteTiles();});
    new MutationObserver(()=>{if(remoteTiles)scheduleRemoteTiles();}).observe(board,{childList:true,subtree:true});
  }
  function sendPublicDrag(input,x,y,hit){
    if(!preview||input.payload.source!=='board')return;
    if(!tabletop.contains(hit)||rackArea?.contains(hit)){
      if(input.preview)preview.end(input.preview);
      input.preview=null;
      return;
    }
    const p=pointAt(x,y,input.anchor);
    if(input.preview)preview.move(input.preview,p.x,p.y);
    else input.preview=preview.begin(previewKind,input.payload.tileIds||[input.payload.tileId],p.x,p.y);
  }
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
  const rackRowOrigins=new Map();
  function syncRackScope(){
    const scope=rackKey();
    if(!scope||!gameState.tileRoundId)return false;
    if(scope!==spatialScope){
      spatialScope=scope;
      rackRowOrigins.clear();
      rackPositions=new Map();
      pendingRackDrop=null;
      previousRack=null;pendingDrawIds.clear();
      sortKind=null;sortRequested=false;sortedSets.clear();
      try{
        const saved=JSON.parse(sessionStorage.getItem(spatialKey));
        if(saved?.scope===scope&&Array.isArray(saved.positions)){
          // Older saves had a coordinate per tile with no ownership flag.
          // Keep their positions until an explicit sort or move changes them.
          rackPositions=new Map(saved.positions.map(([id,point])=>[id,
            {...point,manual:saved.version===2?point.manual===true:true}]));
        }
      }catch{}
    }
    return true;
  }
  function persistRackPositions(){
    try{
      sessionStorage.setItem(spatialKey,JSON.stringify({version:2,scope:spatialScope,positions:[...rackPositions]}));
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
    const scroll=rack.scrollTop;
    // Selected/lifted faces still occupy their original rack slot.
    rack.setAttribute('data-rack-measure','');
    let tiles;
    try{
      tiles=nodes.map(node=>{
        const rect=node.getBoundingClientRect();
        return {node,id:node.dataset.piece,x:(rect.left-bounds.left)/zoom,
          y:(rect.top-bounds.top)/zoom+scroll,width:rect.width/zoom,height:rect.height/zoom,
          scale:node.currentCSSZoom||rect.width/node.offsetWidth||zoom};
      }).filter(tile=>tile.width&&tile.height);
    }finally{rack.removeAttribute('data-rack-measure');}
    if(!tiles.length)return null;
    const ys=[];
    for(const y of tiles.map(tile=>tile.y).sort((a,b)=>a-b)){
      if(!ys.length||y-ys.at(-1)>tiles[0].height/2)ys.push(y);
    }
    const measuredStep=ys.length>1?ys[1]-ys[0]:tiles[0].height+(parseFloat(style.rowGap)||2);
    const view=typeof viewLayout==='string'?viewLayout:innerWidth+'x'+innerHeight;
    let origin=rackRowOrigins.get(view);
    if(!origin){
      if(rackRowOrigins.size>=5)rackRowOrigins.delete(rackRowOrigins.keys().next().value);
      origin={first:ys[0],step:measuredStep};
      rackRowOrigins.set(view,origin);
    }
    const rows=ys.map((_,i)=>origin.first+i*origin.step);
    return {bounds,zoom,left,right,tiles,rows,step:origin.step};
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
      const row=g.rows.reduce((best,value,i)=>Math.abs(value-tile.y)<Math.abs(g.rows[best]-tile.y)?i:best,0);
      if(!rackPositions.has(tile.id))rackPositions.set(tile.id,{...rackCoordinate(tile.x,row,tile.width,g),manual:false});
    }
  }
  function applyRackPositions(record=false,oldScroll=rack.scrollTop){
    clearRackOffsets();
    if(!tileGame())return;
    const g=rackGeometry(rackView());
    if(!g?.rows.length||!rackPositions.size&&!pendingRackDrop&&!pendingDrawIds.size){
      fitRackWindow(g,oldScroll);
      return;
    }
    const pending=pendingRackDrop;
    // Keep every surviving tile in its slot, whether it was dealt or moved.
    // Only a new draw or the tiles in the current drag need a new slot.
    const stationary=g.tiles.filter(tile=>!pending?.has(tile.id)&&!pendingDrawIds.has(tile.id));
    const moving=g.tiles.filter(tile=>pending?.has(tile.id));
    const drawn=g.tiles.filter(tile=>pendingDrawIds.has(tile.id)&&!pending?.has(tile.id));
    const tiles=[...stationary,...moving,...drawn];
    const occupied=g.rows.map(()=>[]);
    const placements=new Map();
    const step=g.step;
    function extendRows(row){
      while(g.rows.length<=row){
        g.rows.push(g.rows.at(-1)+step);
        occupied.push([]);
      }
    }
    for(const tile of tiles){
      const intent=pending?.get(tile.id);
      const manual=!!intent||rackPositions.get(tile.id)?.manual===true;
      const drawn=pendingDrawIds.has(tile.id);
      const preferred=intent||(drawn?{x:0,row:0}:rackPositions.get(tile.id))||
        rackCoordinate(tile.x,g.rows.reduce((best,y,i)=>Math.abs(y-tile.y)<Math.abs(g.rows[best]-tile.y)?i:best,0),tile.width,g);
      const firstFree=drawn&&!intent;
      const desired=g.left+(firstFree?0:preferred.x)*Math.max(0,g.right-g.left-tile.width);
      const desiredRow=firstFree?0:clamp(preferred.row,0,g.tiles.length);
      extendRows(desiredRow);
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
        best={x:g.left,row:g.rows.length};
        extendRows(best.row);
      }
      const intervals=occupied[best.row];
      intervals.push({left:best.x,right:best.x+tile.width});
      intervals.sort((a,b)=>a.left-b.left);
      placements.set(tile,{...best,manual});
    }
    let changed=false;
    for(const [tile,{x,row,manual}] of placements){
      const scale=g.zoom/tile.scale;
      tile.node.style.setProperty('--rack-shift-x',(x-tile.x)*scale+'px');
      tile.node.style.setProperty('--rack-shift-y',(g.rows[row]-tile.y)*scale+'px');
      if(record){
        const point={...rackCoordinate(x,row,tile.width,g),manual};
        const saved=rackPositions.get(tile.id);
        if(!saved||saved.x!==point.x||saved.row!==point.row||saved.manual!==point.manual){
          rackPositions.set(tile.id,point);
          changed=true;
        }
        pendingDrawIds.delete(tile.id);
      }
    }
    fitRackWindow(g,oldScroll,placements);
    if(changed)persistRackPositions();
  }
  function rackSnap(ids,g,start,row,width){
    if(!g||!(width>0))return null;
    const moving=new Set(ids);
    const neighbors=g.tiles.filter(tile=>!moving.has(tile.id)&&Math.abs(tile.y-g.rows[row])<tile.height/3);
    const span=ids.length*width;
    let nearest=null;
    for(const tile of neighbors){
      for(const x of [tile.x-span,tile.x+tile.width]){
        const distance=Math.abs(start-x);
        if(distance>width*.24||nearest&&distance>=nearest.distance||
            x<g.left-.05||x+span>g.right+.05)continue;
        if(neighbors.some(other=>x<other.x+other.width-.05&&x+span>other.x+.05))continue;
        nearest={x,distance};
      }
    }
    return nearest;
  }
  function arrangeRackDrop(ids,point,link=false){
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
    const proposed=clamp((point.x-rect.left)/zoom,area.left,Math.max(area.left,area.right-ids.length*width));
    const snap=link?rackSnap(ids,g,proposed,row,width):null;
    const start=snap?.x??proposed;
    pendingRackTurn=turnKey();
    pendingRackDrop=new Map(ids.map((id,i)=>[id,rackCoordinate(start+i*width,row,width,area)]));
    // Returning tiles may be acknowledged asynchronously by the host.
  }
  function spatiallyOrderedRack(){
    if(!rackPositions.size)return rackView();
    return rackView().map(node=>({node,rect:node.getBoundingClientRect()}))
      .sort((a,b)=>Math.abs(a.rect.top-b.rect.top)>Math.min(a.rect.height,b.rect.height)/2?a.rect.top-b.rect.top:a.rect.left-b.rect.left)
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
    pendingDrawIds.clear();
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
  function positionedTiles(nodes){
    return nodes.map(node=>({piece:payloadFrom(node),rect:node.getBoundingClientRect()}))
      .filter(({piece,rect})=>piece&&rect.width);
  }
  const byPosition=(a,b)=>Math.abs(a.rect.top-b.rect.top)>Math.min(a.rect.height,b.rect.height)/2?
    a.rect.top-b.rect.top:a.rect.left-b.rect.left;
  function selectedPayload(p){
    const selection=p.source==='rack'?chosen:selectedTile?.source==='board'?
      selectedTile.tileIds||[selectedTile.tileId]:[];
    if(!selection.includes(p.tileId))return p;
    if(selection.length<2)return p;
    const nodes=p.source==='rack'?rackView():[...board.querySelectorAll('.rummy-tile[data-piece]')];
    const members=positionedTiles(nodes).filter(({piece})=>selection.includes(piece.tileId)).sort(byPosition);
    return groupPayload(p,members.map(({piece})=>piece));
  }
  function groupPayload(p,pieces){
    if(pieces.length<2)return p;
    const result={...p,tileIds:pieces.map(piece=>piece.tileId)};
    if(p.source==='board'){
      result.sourceSetUids=pieces.map(piece=>piece.setUid);
      const source=gameState.board.find(set=>set.uid===p.setUid)?.tiles;
      result.whole=source?.length===pieces.length&&source.every((tile,i)=>tile.id===pieces[i].tileId);
    }
    return result;
  }
  function consecutivePayload(p){
    const nodes=p.source==='rack'?rackView():[...board.querySelectorAll('.rummy-tile[data-piece]')];
    const tiles=positionedTiles(nodes);
    const origin=tiles.find(({piece})=>piece.tileId===p.tileId)?.rect;
    if(!origin)return p;
    const line=tiles.filter(({rect})=>Math.abs(rect.top-origin.top)<=Math.min(rect.height,origin.height)*.35)
      .sort((a,b)=>a.rect.left-b.rect.left);
    const index=line.findIndex(({piece})=>piece.tileId===p.tileId);
    const near=(left,right)=>{
      const gap=right.rect.left-left.rect.right;
      return gap>=-1&&gap<=Math.max(6,left.rect.width*.14);
    };
    let start=index,end=index+1;
    while(start>0&&near(line[start-1],line[start]))start--;
    while(end<line.length&&near(line[end-1],line[end]))end++;
    const source=p.source==='rack'?ownRack():gameState.board.flatMap(set=>set.tiles);
    const byId=new Map(source.map(tile=>[tile.id,tile]));
    const span=FGTileLayout.validSpanAt(line.slice(start,end).map(({piece})=>byId.get(piece.tileId)),
      index-start,items=>validateSet(items,gameState.mode));
    return span?groupPayload(p,line.slice(start+span.start,start+span.end).map(({piece})=>piece)):p;
  }
  function holdPayload(p){
    const payload=selectedPayload(p);
    if(payload.tileIds?.length>1)return payload;
    return consecutivePayload(p);
  }
  function showHeldSelection(payload){
    const ids=payload.tileIds||[payload.tileId];
    chosen=payload.source==='rack'?[...ids]:[];
    selectedTile=payload.source==='rack'?(active()?payload:null):payload;
    paintSelection();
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
  function tabletopDrop(x,y,p,anchor){
    const ids=p.tileIds||[p.tileId];
    const moving=new Set(ids);
    const sets=new Map(gameState.board.map(set=>[set.uid,set]));
    const tiles=[...board.querySelectorAll('.rummy-tile[data-piece]')].flatMap(node=>{
      const piece=payloadFrom(node);
      if(!piece||moving.has(piece.tileId))return [];
      const rect=node.getBoundingClientRect();
      return rect.width?[{piece,rect}]:[];
    });
    const width=2*(anchor?.halfWidth||0);
    const leftX=x-(anchor?.x||0);
    const placed=width?{left:leftX,right:leftX+ids.length*width+2*(ids.length-1),top:y-anchor.y}:null;
    const beside=FGTileLayout.alignedEdge(tiles,placed);
    const direct=FGTileLayout.nearestEdge(tiles,x,y);
    const edge=direct?.covered?direct:beside||direct;
    if(!edge)return null;
    const {piece,rect}=edge.tile;
    const set=sets.get(piece.setUid);
    if(!set)return null;
    const box=tiles.filter(tile=>tile.piece.setUid===set.uid);
    const centerX=rect.left+rect.width/2, centerY=rect.top+rect.height/2;
    const zoom=board.currentCSSZoom||1;
    const pitch=box.length>1?Math.abs(box[1].rect.left-box[0].rect.left):rect.width+4*zoom;
    if(edge.side==='top'||edge.side==='bottom'){
      const index=Math.max(0,ids.indexOf(p.tileId));
      const below=edge.side==='bottom';
      const step=rect.height+4*zoom;
      const across=tiles.find(({piece:other,rect:r})=>other.setUid!==set.uid&&
        Math.min(r.right,rect.right)-Math.max(r.left,rect.left)>rect.width*.6&&
        (below?r.top>=rect.bottom-.5&&r.top-rect.bottom<=step*.2:
          r.bottom<=rect.top+.5&&rect.top-r.bottom<=step*.2));
      const shiftUid=across&&(below?across.piece.setUid:set.uid);
      const lower=shiftUid&&tiles.find(tile=>tile.piece.setUid===shiftUid)?.rect;
      const space=lower&&lower.bottom+step<=tabletop.getBoundingClientRect().bottom;
      const shift=space?{uid:shiftUid,point:pointAt(lower.left+lower.width/2,lower.top+lower.height/2+step)}:null;
      return {type:'new_set',point:pointAt(centerX-index*pitch,
        centerY+(below?step:shift?0:-step)),shift,pitch:pitch/innerWidth};
    }
    const coveredIndex=set.tiles.findIndex(tile=>tile.id===piece.tileId);
    const neighborhood=tiles.filter(tile=>tile.piece.setUid!==set.uid&&
      Math.abs(tile.rect.top-rect.top)<=rect.height*.15);
    const gapToFill=edge===beside?pitch*ids.length:0;
    const joining=neighborhood.find(({rect:other})=>{
      const after=edge.side==='right';
      const onBoundary=after?coveredIndex===set.tiles.length-1:coveredIndex===0;
      const gap=after?other.left-rect.right:rect.left-other.right;
      return onBoundary&&gap>=-.5&&Math.abs(gap-gapToFill)<=pitch*.24;
    });
    const candidate=joining&&sets.get(joining.piece.setUid);
    const hasOpened=gameState.players[gameState.turnIndex]?.hasMelded;
    const drafts=new Set(gameState.turnPlacedTileIds||[]);
    const canEdit=item=>hasOpened||item.tiles.every(tile=>drafts.has(tile.id));
    const adjacent=candidate&&canEdit(set)&&canEdit(candidate)?candidate:null;
    const left=adjacent&&edge.side==='left'?adjacent:set;
    const right=adjacent&&left===set?adjacent:adjacent?set:null;
    const rowSets=right?[left,right]:[left];
    const remain=rowSets.flatMap(item=>item.tiles.filter(tile=>!moving.has(tile.id)));
    const tileIndex=remain.findIndex(tile=>tile.id===piece.tileId);
    if(tileIndex<0)return null;
    const index=tileIndex+(edge.side==='right'?1:0);
    const before=remain[index];
    const position=i=>pointAt(centerX+i*pitch,centerY);
    const newLeft=index===0?position(-ids.length):null;
    const original=tiles.find(tile=>tile.piece.tileId===remain[0]?.id)?.rect;
    const rowAnchor=original&&pointAt(original.left+original.width/2,original.top+original.height/2);
    // Before a player's opening meld, a public group can still be used as a
    // physical alignment guide without changing its tile membership.
    if((index===0||index===remain.length)&&!canEdit(set))
      return {type:'new_set',point:newLeft||position(1)};
    return {type:'move_to_set',targetSetUid:left.uid,joinUid:right?.uid,beforeId:before?.id??null,
      point:newLeft||rowAnchor,pitch:pitch/innerWidth};
  }
  function destination(el,x,y,p,anchor=null,allowedTurn=turnKey(),dropping=false){
    if(!el||!p)return null;
    if(rack.contains(el)||rackArea?.contains(el)){
      if(p.source!=='rack'&&(!allowedTurn||allowedTurn!==turnKey()))return null;
      if(el.closest('button')&&!el.closest('.rummy-tile'))return null;
      return {type:'return_to_rack',
        rackPoint:{x:x-(anchor?.x||0),y:y-(anchor?.y||0)}};
    }
    if(!allowedTurn||allowedTurn!==turnKey()||!tabletop.contains(el)||$('table-seats')?.contains(el)||$('castle-table')?.contains(el))return null;
    const point=pointAt(x,y,anchor);
    if(dropping)return tabletopDrop(x,y,p,anchor)||{type:'new_set',point,
      pitch:anchor?.halfWidth?(anchor.halfWidth*2+4*(board.currentCSSZoom||1))/innerWidth:undefined};
    if(board.contains(el)){
      const box=el.closest('#board-sets-container > div');
      const tiles=[...box?.querySelectorAll('.rummy-tile[data-piece]')||[]];
      const target=payloadFrom(tiles[0]);
      const hit=!!el.closest('.rummy-tile[data-piece]');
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
      arrangeRackDrop(ids,target.rackPoint,true);
      if(pendingRackDrop)applyRackPositions(true);
      pendingRackDrop=null;
      clearSelection();
      maintainUndoRackOrder();
      paintSelection();
      return;
    }
    if(!active())return;
    // Capture the natural deal before its first tile leaves the rack. The
    // underlying flex rack would otherwise close the newly created gap.
    if(p.source==='rack'&&syncRackScope()&&!rackPositions.size)rememberRackPositions();
    // A tabletop edit continues through the host's turn and ownership checks.
    // A manual drop switches the rack back to its explicit visual order.
    if(kind==='rack'){
      sortKind=null;sortedSets.clear();if(rackUndo)rackUndo.pinned=null;
      arrangeRackDrop(ids,target.rackPoint);
    }
    const memberships={};
    if(p.source==='board'){
      const moved=new Set(ids);
      const nodes=new Map([...board.querySelectorAll('.rummy-tile[data-piece]')]
        .map(node=>[node.dataset.piece,node]));
      for(const uid of new Set(p.sourceSetUids||[p.setUid])){
        const set=gameState.board.find(value=>value.uid===uid);
        if(!set)continue;
        const starts=set.tiles.filter((tile,i)=>!moved.has(tile.id)&&
          (!i||moved.has(set.tiles[i-1].id)));
        const segments=starts.flatMap(tile=>{
          const rect=nodes.get(uid+'/'+tile.id)?.getBoundingClientRect();
          return rect?.width?[{id:tile.id,point:pointAt(rect.left+rect.width/2,rect.top+rect.height/2)}]:[];
        });
        if(segments.length)memberships[uid]={...segments[0],segments};
      }
    }
    clearSelection();
    sendAction({type:'edit_tile_layout',source:p.source,tileIds:ids,
      sourceSetUids:p.sourceSetUids||ids.map(()=>p.setUid),kind,targetUid:target.targetSetUid,joinUid:target.joinUid,
      beforeId:target.beforeId,point:target.point,pitch:target.pitch,shift:target.shift,memberships,turnToken:gameState.tilePlacementToken});
    paintSelection();
  }
  let highlightType=null,highlightBox=null;
  function clearHighlight(){highlight(null,null);}
  function highlight(el,d){
    const type=d?.type??null;
    const box=type==='move_to_set'?el?.closest('#board-sets-container > div'):null;
    if(type===highlightType&&box===highlightBox)return;
    board.classList.toggle('direct-placement-ready',type==='new_set');
    rack.classList.toggle('direct-rack-target',type==='return_to_rack');
    highlightBox?.classList.remove('direct-placement-target');
    box?.classList.add('direct-placement-target');
    highlightType=type;
    highlightBox=box;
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
  function cleanDrag(){if(drag?.preview)preview.end(drag.preview);drag?.ghost?.remove();drag=null;clearHighlight();}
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
    const payload=selectedPayload(p);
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
    sendPublicDrag(drag,e.clientX,e.clientY,e.target);
    const d=destination(e.target,e.clientX,e.clientY,drag.payload,drag.anchor,drag.turn);
    highlight(e.target,d);
    if(!d)return;e.preventDefault();e.dataTransfer.dropEffect='move';
  },true);
  document.addEventListener('drop',e=>{
    if(!drag)return;
    const d=canContinue(drag)?destination(e.target,e.clientX,e.clientY,drag.payload,drag.anchor,drag.turn,true):null,p=drag.payload;
    e.preventDefault();e.stopImmediatePropagation();cleanDrag();if(d)place(p,d);
  },true);
  document.addEventListener('dragend',cleanDrag,true);
  document.addEventListener('click',e=>{
    const tile=e.target.closest('.rummy-tile[data-piece]'),p=payloadFrom(tile);
    if(p&&(p.source==='rack'||active())){
      e.preventDefault();e.stopImmediatePropagation();
      // Some touch browsers generate a compatibility click with detail 0.
      // Keyboard activation has no pointer type or touch source.
      const pointerClick=e.detail||e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents;
      if(pointerClick&&performance.now()<blockUntil&&(blocked?.id===tile.dataset.piece||
        Math.hypot(e.clientX-blocked?.x,e.clientY-blocked?.y)<12))return;
      select(p);return;
    }
    if(!active()||!selectedTile)return;
    const sel=selectedPayload(selectedTile);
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
    e.preventDefault();const bounds=board.getBoundingClientRect();place(selectedPayload(selectedTile),{type:'new_set',point:pointAt(bounds.left+bounds.width/2,bounds.top+bounds.height/2)});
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
    if(/red sets?/i.test(hint||''))hint='Check the marked drafts. End Turn keeps valid sets and returns unfinished rack tiles.';
    if(tableIds.size>1)hint=tableIds.size+' tiles selected — drag to your rack, an open spot, or another group.';
    else if(chosen.length>1)hint=chosen.length+' tiles selected — hold and drag any selected tile onto the table, or use a set’s + button.';
    else if(show)hint='Tap open table space to start a set, or a set’s "+" to place your selection.';
    if(hint && status.lastChild?.nodeType===Node.TEXT_NODE && status.lastChild.data!==' '+hint)
      status.lastChild.data=' '+hint;
    const note=rackArea.querySelector(':scope > .action-prompt');
    if(note && note.textContent!==status.textContent)note.textContent=status.textContent;
  }
  function cleanTouch(){if(gesture?.preview)preview.end(gesture.preview);clearTimeout(gesture?.holdTimer);cancelAnimationFrame(gesture?.frame);gesture?.ghost?.remove();gesture?.tile?.classList.remove('direct-tile-pressed');gesture=null;clearHighlight();}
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
    refreshTableRail();
  }
  const tableRail=document.createElement('div');
  tableRail.className='rummy-table-scroll';
  tableRail.hidden=true;
  for(const [sign,label,symbol] of [[-1,'Scroll tabletop up','▲'],[1,'Scroll tabletop down','▼']]){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=symbol;
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-controls',tabletop.id);
    button.onclick=()=>tabletop.scrollBy(0,sign*Math.max(32,tabletop.clientHeight*.65));
    tableRail.append(button);
  }
  screen.append(tableRail);
  function refreshTableRail(){
    const max=tabletop.scrollHeight-tabletop.clientHeight;
    tableRail.hidden=!viewLayout||max<=2;
    if(tableRail.hidden)return;
    const r=tabletop.getBoundingClientRect(),viewport=screen.getBoundingClientRect();
    tableRail.style.top=((r.top+r.height/2-viewport.top)/(screen.currentCSSZoom||1))+'px';
    tableRail.firstElementChild.disabled=tabletop.scrollTop<=1;
    tableRail.lastElementChild.disabled=tabletop.scrollTop>=max-1;
  }
  let tableScrollFrame=0;
  tabletop.addEventListener('scroll',()=>{
    if(!viewLayout||tableScrollFrame)return;
    tableScrollFrame=requestAnimationFrame(()=>{
      tableScrollFrame=0;
      locateSets();
    });
  },{passive:true});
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
  let rowStep=0,rackScrollMax=0;
  function scrollRack(top){
    const position=clamp(top,0,rackScrollMax);
    if(Math.abs(rack.scrollTop-position)>.5)rack.scrollTop=position;
    thumb.value=rack.scrollTop;
    rail.firstElementChild.disabled=rack.scrollTop<=1;
    rail.lastElementChild.disabled=rack.scrollTop>=rackScrollMax-1;
  }
  rack.addEventListener('scroll',()=>scrollRack(rack.scrollTop),{passive:true});
  rail.firstElementChild.onclick=()=>scrollRack(rack.scrollTop-rowStep);
  rail.lastElementChild.onclick=()=>scrollRack(rack.scrollTop+rowStep);
  function fitRackWindow(geometry,oldTop,placements){
    if(!viewLayout)return;
    const sizing=viewports.get(viewLayout);
    if(!sizing)return;
    const rackZoom=rack.currentCSSZoom||1;
    const trayZoom=rackArea.currentCSSZoom||1;
    const style=getComputedStyle(rack);
    const inset=(parseFloat(style.paddingBottom)||0)+(parseFloat(style.borderBottomWidth)||0);
    if(geometry){
      sizing.firstRow=geometry.rows[0]+geometry.tiles[0].height+inset;
      rowStep=geometry.step;
    }
    const firstRow=sizing.firstRow||sizing.rack;
    // The browser's scrollHeight counts original flex slots even after their
    // tiles were shifted. Only occupied visual rows determine the window.
    const measure=geometry?geometry.tiles.reduce((bottom,tile)=>{
      const placement=placements?.get(tile);
      const top=placement?geometry.rows[placement.row]:tile.y;
      return Math.max(bottom,top+tile.height);
    },0)+inset:0;
    const content=Math.ceil(Math.max(firstRow,measure));
    const needed=Math.max(0,content-Math.ceil(sizing.rack));
    let growth=0;
    if(needed&&rowStep){
      const bounds=tabletop.getBoundingClientRect();
      const tileHeight=(geometry?.tiles[0]?.height||rowStep)*rackZoom;
      const clearTable=Math.min(bounds.height,Math.max(52,tileHeight*1.75+8));
      const obstacles=[...board.querySelectorAll('.rummy-tile[data-piece]'),
        ...tabletop.querySelectorAll('.player-status-header')];
      const boardBottom=obstacles.reduce((bottom,tile)=>{
        const rect=tile.getBoundingClientRect();
        return rect.top>=bounds.bottom||rect.bottom<=bounds.top?bottom:Math.max(bottom,rect.bottom);
      },bounds.top);
      // The tray may extend over empty felt. Keep the base table in the same
      // place and leave played tiles and an open work area accessible.
      const clearEdge=Math.max(0,Math.min(bounds.height-clearTable,bounds.bottom-boardBottom-8));
      const fullRows=Math.floor((clearEdge/rackZoom+.5)/rowStep);
      growth=Math.min(needed,fullRows*rowStep);
    }
    const height=sizing.rack+growth;
    const trayGrowth=growth*rackZoom/trayZoom;
    openingRackLift=growth*rackZoom;
    rackArea.toggleAttribute('data-rack-expanded',growth>0);
    const setMetric=(name,pixels)=>{
      const value=pixels+'px';
      if(rackArea.style.getPropertyValue(name)!==value)rackArea.style.setProperty(name,value);
    };
    setMetric('--tray-height',sizing.area+trayGrowth);
    setMetric('--row-window',height);
    setMetric('--rail-height',height*rackZoom/trayZoom);
    const margin=trayGrowth?(sizing.margin-trayGrowth)+'px':sizing.inlineMargin;
    if(rackArea.style.marginBlockStart!==margin)rackArea.style.marginBlockStart=margin;
    rackScrollMax=needed>growth?Math.max(0,Math.ceil(content-height)):0;
    const overflowing=rackScrollMax>1;
    if(!overflowing)rackScrollMax=0;
    const overflow=overflowing?'auto':'hidden';
    if(rack.style.overflowY!==overflow)rack.style.overflowY=overflow;
    rail.hidden=!overflowing;
    thumb.max=rackScrollMax;
    scrollRack(oldTop);
  }

  // Fit once for the viewport, then leave the physical surfaces alone. An
  // intentional browser resize or display magnification change starts a new fit.
  const hdDesktop=matchMedia('(min-width:1800px) and (min-height:900px) and (pointer:fine)');
  const fitBeforePositioning=fitTabletopCards;
  let viewLayout=null,viewRoom='',openingRackMargin=rackArea.style.marginBlockStart,openingRackLift=0;
  const viewports=new Map();
  function releaseViewLayout(){
    if(!viewLayout)return;
    viewLayout=null;
    screen.removeAttribute('data-fg-rummy-layout');
    screen.removeAttribute('data-fg-rummy-two-seats');
    rackArea.removeAttribute('data-rack-expanded');
    openingRackLift=0;
    for(const key of ['--fg-rummy-card-scale','--fg-rummy-layout-zoom','--fg-rummy-header-height'])
      screen.style.removeProperty(key);
    delete rackArea.dataset.rows;
    rackArea.style.removeProperty('--tray-height');
    rackArea.style.removeProperty('--row-window');
    rackArea.style.removeProperty('--rail-height');
    rail.hidden=true;
    rackScrollMax=0;
    rack.style.removeProperty('overflow-y');
    rackArea.style.marginBlockStart=openingRackMargin;
    tableRail.hidden=true;
  }
  function establishViewLayout(key){
    screen.toggleAttribute('data-fg-rummy-two-seats',roster?.querySelectorAll('.table-seat').length===2);
    let sizing=viewports.get(key);
    if(!sizing){
      const sample=rack.querySelector('.rummy-tile');
      if(!sample||!rack.clientWidth||!rack.clientHeight)return;
      const fixed=hdDesktop.matches&&!screen.hasAttribute('data-fg-display-fit');
      const scale=Number(screen.style.getPropertyValue('--table-card-scale'))||1;
      const layout=Number(screen.style.getPropertyValue('--layout-zoom'))||1;
      const shared=Math.min(Number(rack.style.getPropertyValue('--rack-fit'))||1,
        Number(board.style.getPropertyValue('--set-fit'))||1);
      // The existing 1920×1080 opening size is 2 × 1.014 tile zoom.
      sizing={scale:fixed?1.014/(screen.currentCSSZoom||1):scale,
        layout:fixed?1:layout,fit:fixed?1:shared};
    }
    screen.style.setProperty('--fg-rummy-card-scale',sizing.scale);
    screen.style.setProperty('--fg-rummy-layout-zoom',sizing.layout);
    screen.setAttribute('data-fg-rummy-layout',innerWidth+'x'+innerHeight);
    rack.style.setProperty('--rack-fit',sizing.fit);
    board.style.setProperty('--set-fit',sizing.fit);
    if(!viewports.has(key)){
      const header=screen.querySelector(':scope > header');
      sizing.header=header?header.getBoundingClientRect().height/(header.currentCSSZoom||1):0;
      sizing.area=rackArea.getBoundingClientRect().height/(rackArea.currentCSSZoom||1);
      sizing.rack=rack.getBoundingClientRect().height/(rack.currentCSSZoom||1);
      sizing.rail=rack.getBoundingClientRect().height/(rackArea.currentCSSZoom||1);
      sizing.inlineMargin=rackArea.style.marginBlockStart;
      sizing.margin=parseFloat(getComputedStyle(rackArea).marginBlockStart)||0;
      if(viewports.size>=5)viewports.delete(viewports.keys().next().value);
      viewports.set(key,sizing);
    }
    if(sizing.header)screen.style.setProperty('--fg-rummy-header-height',sizing.header+'px');
    rackArea.style.setProperty('--tray-height',sizing.area+'px');
    rackArea.style.setProperty('--row-window',sizing.rack+'px');
    rackArea.style.setProperty('--rail-height',sizing.rail+'px');
    rackArea.dataset.rows='fixed';
    openingRackMargin=sizing.inlineMargin;
    viewLayout=key;
  }
  fitTabletopCards=function(...args){
    if(!tileGame()||!['playing','round_end'].includes(gameState.status)||
      screen.dataset.pieceType!=='tile'||!tabletop.clientWidth){
      releaseViewLayout();
      viewports.clear();
      viewRoom='';
      return fitBeforePositioning.apply(this,args);
    }
    const room=gameState.code+'/'+gameState.mode;
    if(viewRoom!==room){viewports.clear();viewRoom=room;}
    const key=[room,innerWidth,innerHeight,
      devicePixelRatio,screen.currentCSSZoom||1].join('/');
    const oldTop=rack.scrollTop;
    clearRackOffsets();
    if(viewLayout!==key){
      releaseViewLayout();
      updateGuideRoom();
      if(!viewports.has(key))fitBeforePositioning.apply(this,args);
      establishViewLayout(key);
    }
    const tile=rack.querySelector('.rummy-tile');
    if(tile&&!rowStep)rowStep=tile.getBoundingClientRect().height/(rack.currentCSSZoom||1)+2;
    locateSets();
    applyRackPositions(false,oldTop);
  };
  let resizeFrame=0;
  window.addEventListener('resize',()=>{
    if(!viewLayout||resizeFrame)return;
    resizeFrame=requestAnimationFrame(()=>{
      resizeFrame=0;
      fitTabletopCards();
    });
  },{passive:true});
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
    const payload=selectedPayload(p);
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,tile,payload,single:p,scope:rackKey(),turn:turnKey(),ghost:null};
    gesture.anchor=anchorFor(tile,payload,e);
    tile.classList.add('direct-tile-pressed');
    const press=gesture;
    press.holdTimer=setTimeout(()=>{
      if(gesture!==press||!canContinue(press))return;
      press.held=true;
      press.payload=holdPayload(p);
      press.anchor=anchorFor(tile,press.payload,e);
      showHeldSelection(press.payload);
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
        [...surface.querySelectorAll('.rummy-tile[data-piece]')].find(node=>
          payloadFrom(node)?.tileId===gesture.payload.tileId);
      if(!source){cleanTouch();return;}
      const g=ghostFor(source,gesture.payload);
      g.style.left='0';
      g.style.top='0';
      g.style.willChange='transform';
      document.body.appendChild(g);gesture.ghost=g;
    }
    e.preventDefault();
    const press=gesture;
    press.pointer={x:e.clientX,y:e.clientY};
    if(press.frame)return;
    press.frame=requestAnimationFrame(()=>{
      press.frame=0;
      if(gesture!==press)return;
      const {x,y}=press.pointer;
      const el=document.elementFromPoint(x,y);
      sendPublicDrag(press,x,y,el);
      highlight(el,destination(el,x,y,press.payload,press.anchor,press.turn));
      press.ghost.style.transform='translate3d('+(x-press.anchor.x)+'px,'+
        (y-press.anchor.y)+'px,0)';
    });
  },{capture:true,passive:false});
  document.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const {ghost,payload,tile,single,held,anchor,turn}=gesture;
    const el=document.elementFromPoint(e.clientX,e.clientY);
    const valid=canContinue(gesture),d=ghost&&valid?destination(el,e.clientX,e.clientY,payload,anchor,turn,true):null;
    cleanTouch();blocked={id:tile.dataset.piece,x:e.clientX,y:e.clientY};blockUntil=performance.now()+350;e.preventDefault();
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
    const rackTile=rack.querySelector('.rummy-tile');
    const reserved=(rackTile?.getBoundingClientRect().height||0)+4;
    const available=rackArea.getBoundingClientRect().top+openingRackLift-bottom-reserved-4;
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
    turnLabel.hidden=!tileGame();
    turnLabel.style.visibility=mine?'':'hidden';
    if(tileGame())turnLabel.textContent='It’s your turn!';
  }
  const render=renderGameTable;
  renderGameTable=function(...args){
    rackGuide.hidden=!tileGame()||!['playing','round_end'].includes(gameState.status);
    if(rackGuide.hidden)releaseViewLayout();
    reconcile();
    const currentRack=syncRackScope();
    const currentIds=new Set((ownRack()||[]).map(tile=>tile.id));
    const newDraws=new Set();
    if(currentRack&&previousRack){
      for(const id of currentIds){
        if(!previousRack.ids.has(id)&&!pendingRackDrop?.has(id))newDraws.add(id);
      }
      if(newDraws.size&&!rackPositions.size)rememberRackPositions();
      for(const id of previousRack.ids)if(!currentIds.has(id))rackPositions.delete(id);
      for(const id of newDraws)pendingDrawIds.add(id);
      for(const id of pendingDrawIds)if(!currentIds.has(id))pendingDrawIds.delete(id);
    }
    const savedRackScroll=rack.scrollTop;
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
      applyRackPositions(true,savedRackScroll);
      pendingRackDrop=drop&&!pendingRackDrop?drop:null;
      previousRack={ids:currentIds};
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


