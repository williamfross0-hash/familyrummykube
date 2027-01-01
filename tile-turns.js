// Host-authoritative timer resolution for the four Family Games Rummy modes.
// Uses the ordinary end_turn validator and settlement path for legal plays.
(() => {
  const modes = new Set(['classic','twist','tournament','megawrap']);
  const tileTurn = () => gameState && modes.has(gameState.mode);
  function legalMove(player, cfg) {
    if (!gameState.turnPlacedTileIds?.length || window.FGTileLayout?.heldPieces(turnSnapshot,player.rack).length) return false;
    if (!gameState.board.every(set => validateSet(set.tiles,gameState.mode).valid)) return false;
    return player.hasMelded || computeCurrentMeldPoints(player) >= cfg.initialMeld;
  }
  // An invalid set can depend on other sets through rearranged board tiles.
  // Roll back that entire connected component, but never discard an unrelated
  // legal play. All original tile IDs must be present exactly once.
  function recoverIndependentSets(player, manual = false) {
    const before = turnSnapshot;
    if (!before || !Array.isArray(before.board) || !Array.isArray(before.rack)) return false;
    const originalBoard = before.board;
    const originalRack = new Map(before.rack.map(t=>[t.id,t]));
    const originalOwners = new Map();
    const originalByUid = new Map(originalBoard.map((s,i)=>[s.uid,i]));
    originalBoard.forEach((s,i)=>s.tiles.forEach(t=>originalOwners.set(t.id,i)));
    const allBefore = [...originalBoard.flatMap(s=>s.tiles),...before.rack].map(t=>t.id);
    const allNow = [...gameState.board.flatMap(s=>s.tiles),...player.rack].map(t=>t.id);
    if (new Set(allBefore).size!==allBefore.length || new Set(allNow).size!==allNow.length ||
        allBefore.length!==allNow.length || allNow.some(id=>!originalRack.has(id)&&!originalOwners.has(id))) return false;
    const isValid=set=>validateSet(set.tiles,gameState.mode).valid;
    // If an unfinished addition alone broke a legal public set, put back the
    // draft tiles and keep the public set's current arrangement and position.
    const currentBoard=manual?gameState.board.map(set=>{
      if(isValid(set))return set;
      const publicTiles=set.tiles.filter(tile=>originalOwners.has(tile.id));
      return isValid({tiles:publicTiles})?{...set,tiles:publicTiles}:set;
    }):gameState.board;
    // Associate current sets with the original board groups whose tiles or
    // identifiers they contain. These are rollback dependency edges.
    const links=currentBoard.map(set=>{
      const owners=new Set();
      if (originalByUid.has(set.uid)) owners.add(originalByUid.get(set.uid));
      for (const tile of set.tiles) if(originalOwners.has(tile.id)) owners.add(originalOwners.get(tile.id));
      return owners;
    });
    const rejected=new Set(currentBoard.map((set,i)=>validateSet(set.tiles,gameState.mode).valid?-1:i).filter(i=>i>=0));
    const restored=new Set(player.rack.filter(t=>originalOwners.has(t.id)).map(t=>originalOwners.get(t.id)));
    const trimmed=manual&&currentBoard.some((set,i)=>set!==gameState.board[i]);
    if (!rejected.size&&!restored.size&&!trimmed) return false;
    let changed=true;
    while(changed) {
      changed=false;
      for (const i of rejected) for (const owner of links[i]) {
        if(!restored.has(owner)){restored.add(owner);changed=true;}
      }
      links.forEach((owners,i)=>{
        if(!rejected.has(i)&&[...owners].some(owner=>restored.has(owner))){rejected.add(i);changed=true;}
      });
    }
    const board=currentBoard.filter((_,i)=>!rejected.has(i))
      .concat(originalBoard.filter((_,i)=>restored.has(i)));
    const uids=new Set(board.map(set=>set.uid));
    let nextUid=gameState.nextSetUid;
    if(manual){
      // A rejected component can still contain a valid rack-only set. When
      // removing its public tiles leaves a legal set, keep that play as a
      // separate group at its attempted position.
      for(const i of rejected){
        const previous=currentBoard[i];
        if(!isValid(previous))continue;
        const tiles=previous.tiles.filter(tile=>originalRack.has(tile.id));
        if(!isValid({tiles}))continue;
        let uid=previous.uid;
        if(uids.has(uid)){
          while(uids.has(nextUid))nextUid++;
          uid=nextUid++;
        }
        uids.add(uid);
        board.push({...previous,uid,tiles});
      }
    }
    const boardIds=new Set(board.flatMap(s=>s.tiles.map(t=>t.id)));
    const placed=[...boardIds].filter(id=>originalRack.has(id));
    if ((!manual&&!placed.length) || board.some(set=>!isValid(set)) ||
        uids.size!==board.length ||
        boardIds.size!==board.reduce((n,s)=>n+s.tiles.length,0) ||
        [...originalOwners.keys()].some(id=>!boardIds.has(id))) return false;
    const rack=player.rack.filter(t=>originalRack.has(t.id)&&!boardIds.has(t.id));
    const rackIds=new Set(rack.map(t=>t.id));
    for(const [id,tile] of originalRack) if(!boardIds.has(id)&&!rackIds.has(id)) rack.push(tile);
    if(boardIds.size+rack.length!==allBefore.length)return false;
    // For an opening, only complete retained rack-origin sets count.
    if(!player.hasMelded&&placed.length){
      const pts=board.reduce((n,set)=>n+(set.tiles.every(t=>originalRack.has(t.id))?validateSet(set.tiles,gameState.mode).points:0),0);
      if(pts<GAME_MODES[gameState.mode].initialMeld)return false;
    }
    gameState.board=board;
    player.rack=rack;
    gameState.turnPlacedTileIds=placed;
    if(manual)gameState.nextSetUid=nextUid;
    return true;
  }

  function recognizeDraftRows(){
    if(!window.FGTileLayout?.splitDraftRows)return;
    const layout=window.FGTileLayout.splitDraftRows(
      gameState.board,gameState.nextSetUid,tiles=>validateSet(tiles,gameState.mode));
    gameState.board=layout.board;
    gameState.nextSetUid=layout.nextSetUid;
  }

  window.settleTileDraftsForEndTurn=function(player){
    recognizeDraftRows();
    const incomplete=gameState.board.some(set=>!validateSet(set.tiles,gameState.mode).valid)||
      !!window.FGTileLayout?.heldPieces(turnSnapshot,player.rack).length;
    // A true result selects the normal draw path, which restores the
    // snapshot once. A recovered legal play uses normal End Turn scoring.
    if(incomplete)return !recoverIndependentSets(player,true);
    return !player.hasMelded&&!!gameState.turnPlacedTileIds?.length&&
      computeCurrentMeldPoints(player)<GAME_MODES[gameState.mode].initialMeld;
  };

  window.resolveExpiredTileTurn = function() {
    if (!isHost || !tileTurn() || gameState.status !== 'playing' ||
        gameState.tableWait || gameState.turnSecondsLeft > 0) return false;
    const player = gameState.players[gameState.turnIndex];
    const cfg = GAME_MODES[gameState.mode];
    if (!player) return false;
    const round = gameState.tileRoundId, seat = gameState.turnIndex;
    recognizeDraftRows();
    const partial = !legalMove(player,cfg) && recoverIndependentSets(player);
    if (legalMove(player,cfg)) {
      const message = partial ? 'Valid independent sets kept; unfinished moves returned or restored.' : 'Valid play accepted automatically.';
      addSystemLog(`Time expired for ${player.name}. ${message}`);
      sendToastToPlayer(player.id,`Time is up. ${message}`,'info');
      applyMoveAction(player.id,{type:'end_turn'});
      // The ordinary commit advances the turn or completes the round. It must
      // never be followed by a draw or penalty.
      if (gameState.status !== 'playing' || gameState.tileRoundId !== round ||
          gameState.turnIndex !== seat) return true;
      // Defensive fallback: do not leave the table stuck if a commit fails.
    }
    const incomplete = gameState.board.some(set => !validateSet(set.tiles,gameState.mode).valid) ||
      !!window.FGTileLayout?.heldPieces(turnSnapshot,player.rack).length;
    const belowMeld = !player.hasMelded && gameState.turnPlacedTileIds?.length &&
      computeCurrentMeldPoints(player) < cfg.initialMeld;
    restoreTurnSnapshot();
    const drawCount = Math.min(incomplete || belowMeld ? 3 : (cfg.timeoutDraw || 1),gameState.pool.length);
    const reason = incomplete || belowMeld
      ? 'Unfinished or insufficient meld restored.'
      : 'No legal play was completed.';
    if (drawCount > 0) {
      for (let i=0;i<drawCount;i++) player.rack.push(gameState.pool.pop());
      gameState.consecutivePasses=0;
      addSystemLog(`Time expired for ${player.name}. ${reason} Drew ${drawCount} tile${drawCount===1?'':'s'}.`);
      sendToastToPlayer(player.id,`Time is up. ${reason} Drew ${drawCount} tile${drawCount===1?'':'s'}.`,'warn');
      advanceTurn();
    } else {
      gameState.consecutivePasses+=1;
      addSystemLog(`Time expired for ${player.name}. ${reason} Passed (draw pool empty).`);
      sendToastToPlayer(player.id,`Time is up. ${reason} The draw pool is empty, so your turn passed.`,'warn');
      if (gameState.consecutivePasses >= gameState.players.length) resolveStalemate();
      else advanceTurn();
    }
    return true;
  };
  // General rule corrections shared by manual moves, bots and timer resolution.
  const originalValidateSet=validateSet;
  validateSet=function(tiles,modeId) {
    if(!tiles||tiles.length<3)return originalValidateSet(tiles,modeId);
    if(tiles.every(t=>t.jokerType))return {valid:false,points:0,type:null,reason:'A set needs a numbered tile'};
    if(modeId==='twist') {
      const mi=tiles.findIndex(t=>t.jokerType==='mirror');
      if(mi>=0){
        const left=tiles.slice(0,mi), right=tiles.slice(mi+1).reverse();
        const bad={valid:false,points:0,type:null,reason:'Mirror sides must match'};
        if(!left.length||left.length!==right.length)return bad;
        const slots=[];
        for(let i=0;i<left.length;i++){
          const a=left[i],b=right[i];
          if(a.jokerType==='mirror'||b.jokerType==='mirror')return bad;
          if(!a.jokerType&&!b.jokerType&&(a.number!==b.number||a.color!==b.color))return bad;
          if([a,b].some(t=>t.jokerType&&t.jokerType!=='classic')) {
            if(a.jokerType!==b.jokerType)return bad;
            slots.push(null);if(a.jokerType==='double')slots.push(null);
          } else slots.push(a.jokerType?(b.jokerType?null:b.number):a.number);
        }
        const seqs=[];
        // Matching numbers (groups) or consecutive values (runs) on each side.
        if(!left.some(t=>t.jokerType==='double'||t.jokerType==='color_change') &&
           !right.some(t=>t.jokerType==='double'||t.jokerType==='color_change'))
          for(let n=1;n<=13;n++)seqs.push(slots.map(()=>n));
        for(let n=1;n<=13;n++)for(const dir of [1,-1]){
          const seq=slots.map((_,i)=>n+dir*i);
          if(seq.every(x=>x>=1&&x<=13))seqs.push(seq);
        }
        const seq=seqs.find(seq=>slots.every((n,i)=>n===null||n===seq[i]));
        if(!seq)return bad;
        return {valid:true,points:2*seq.reduce((x,n)=>x+n,0),type:'mirror'};
      }
      const doubles=tiles.filter(t=>t.jokerType==='double');
      const normals=tiles.filter(t=>!t.jokerType);
      if(doubles.length===1 && normals.length===2 && tiles.length===3 &&
         normals[0].number===normals[1].number && normals[0].color!==normals[1].color)
        return {valid:true,points:4*normals[0].number,type:'group'};
    }
    return originalValidateSet(tiles,modeId);
  };
  // The set validator also accepts permutations. Bots must lay out the actual
  // sequence, including the slot represented by a joker.
  function botExtension(tiles, tile) {
    const cfg = GAME_MODES[gameState.mode];
    const end = [...tiles, tile];
    const result = validateSet(end, gameState.mode);
    if (result.valid && (result.type === 'group' || result.type === 'mirror')) return end;
    if (validateRunSequence(end, cfg).valid) return end;
    const front = [tile, ...tiles];
    if (validateRunSequence(front, cfg).valid || validateSet(front, gameState.mode).type === 'mirror') return front;
    if (!result.valid || end.some(t => t.jokerType && t.jokerType !== 'classic')) return null;
    const numbered = new Map(end.filter(t => !t.jokerType).map(t => [t.number,t]));
    const jokers = end.filter(t => t.jokerType);
    if (numbered.size + jokers.length !== end.length) return null;
    for (let start = 1; start <= (cfg.wrapAround ? 13 : 14 - end.length); start++) {
      let j = 0;
      const sequence = Array.from({length:end.length}, (_,i) =>
        numbered.get((start + i - 1) % 13 + 1) || jokers[j++]);
      if (j === jokers.length && validateRunSequence(sequence, cfg).valid) return sequence;
    }
    return null;
  }
  function extendOneTile(bot) {
    for (const tile of bot.rack) {
      if (tile.jokerType) continue;
      for (const set of gameState.board) {
        const sequence = botExtension(set.tiles, tile);
        if (!sequence) continue;
        set.tiles = sequence;
        bot.rack.splice(bot.rack.indexOf(tile), 1);
        gameState.turnPlacedTileIds.push(tile.id);
        return true;
      }
    }
    return false;
  }

  // Publish one complete set or extension per step through the normal host
  // broadcast. The opening threshold applies to the entire planned meld.
  let plan;
  // Decisions take about as long as a person at the table, not the time
  // needed by the computer to calculate a move. Faster reaction games and
  // intermediate animation/selection steps have smaller, human-like pauses.
  const quickGames = new Set(['war','slapjack','concentration','oldmaid','gofish','candyland','chutes','crazy8','crazy8s','crazyeights']);
  const strategyGames = new Set(['chess','checkers','go','reversi','scrabble','blokus','carcassonne','catan','clue','labyrinth','ticket','tickettoride','qwirkle','azul','codenames']);
  const randomDelay=(low,high)=>Math.round(low+Math.random()*(high-low));
  window.botPlayDelay = function(context={}) {
    const mode=context.mode??gameState?.mode;
    const phase=String(context.phase??gameState?.family?.phase??'').toLowerCase();
    let time;
    if (mode==='gin') {
      time=phase==='discard'?randomDelay(3500,5500):phase==='layoff'?randomDelay(6000,9000):randomDelay(4500,6500);
    } else if (modes.has(mode)) {
      const continuing=plan?.token!=null&&plan.token===gameState?.tilePlacementToken;
      time=continuing?randomDelay(1500,2500):randomDelay(7500,9500);
      // Never force a bot to miss a short custom turn timer.
      if (gameState?.turnTimer>0&&gameState?.turnSecondsLeft>0&&gameState.turnSecondsLeft<20)
        time=Math.min(time,Math.max(250,(gameState.turnSecondsLeft-1)*1000/(continuing?1:2)));
    } else if(mode==='slapjack'&&phase==='slap the jack') {
      time=randomDelay(700,1500);
    } else if(mode==='war') {
      time=randomDelay(2200,4000);
    } else if(mode==='concentration'&&phase==='review the pair') {
      time=randomDelay(2200,3800);
    } else if(mode==='uno'&&(['color','challenge'].includes(gameState?.uno?.phase)||gameState?.uno?.drawn!=null)) {
      time=randomDelay(2500,4500);
    } else if(mode==='yahtzee'&&gameState?.family?.public?.rolls>0) {
      time=randomDelay(3000,5000);
    } else if(/buy or auction|settle debt|^auction$|choose.*(piece|vehicle|pawn|destination|train|branch|highlighted|left or right)|^discard$|use drawn card|end turn|flip a second card|remember card|choose their card|choose your swap card/.test(phase)) {
      time=randomDelay(3000,5500);
    } else if(strategyGames.has(mode)) {
      time=randomDelay(8000,12000);
    } else if(quickGames.has(mode)) {
      time=randomDelay(3500,6000);
    } else {
      time=randomDelay(6500,10500);
    }
    return Math.round(time);
  };
  window.playBotTileStep = function(bot) {
    if (!isHost || !tileTurn() || gameState.status !== 'playing' || gameState.tableWait ||
        gameState.players[gameState.turnIndex] !== bot || !bot.isBot) return;
    const token = gameState.tilePlacementToken;
    if (!plan || plan.token !== token || plan.bot !== bot) {
      const found = findBestBotSets(bot.rack, gameState.mode);
      const opening = GAME_MODES[gameState.mode].initialMeld;
      if (!bot.hasMelded && found.totalPts + computeCurrentMeldPoints(bot) < opening) {
        applyMoveAction(bot.id, {type:'draw_tile'});
        return;
      }
      plan = {token, bot, sets:found.sets};
    }
    const group = plan.sets.shift();
    if (group) {
      const ids = new Set(group.map(tile => tile.id));
      if (!group.every(tile => bot.rack.some(item => item.id === tile.id))) {
        plan = null;
        scheduleBotIfNeeded();
        return;
      }
      bot.rack = bot.rack.filter(tile => !ids.has(tile.id));
      gameState.turnPlacedTileIds.push(...ids);
      gameState.board.push({uid:gameState.nextSetUid++, tiles:group});
    } else if (!bot.hasMelded || !extendOneTile(bot)) {
      plan = null;
      applyMoveAction(bot.id, {type:gameState.turnPlacedTileIds.length ? 'end_turn' : 'draw_tile'});
      return;
    }
    broadcastState();
    scheduleBotIfNeeded();
  };

  // Partnership Gin tables have independent clocks. Re-scheduling after a
  // move on the other table must not restart the thinking pause.
  const ginClocks = new WeakMap();
  window.scheduleTimedGinBots = function() {
    const g = gameState.gin;
    const now = performance.now();
    let next = Infinity;
    for (const table of g.tables) {
      const player = gameState.players[table.actor];
      if (table.phase === 'done' || !player?.isBot) { ginClocks.delete(table); continue; }
      let clock = ginClocks.get(table);
      if (!clock || clock.actor !== table.actor || clock.turn !== table.turn || clock.phase !== table.phase) {
        clock = {actor:table.actor, turn:table.turn, phase:table.phase, due:now + window.botPlayDelay({mode:'gin',phase:table.phase})};
        ginClocks.set(table, clock);
      }
      next = Math.min(next, clock.due);
    }
    if (!Number.isFinite(next)) return;
    botTimeout = setTimeout(() => {
      if (!isHost || gameState?.gin !== g || gameState.status !== 'playing' || gameState.tableWait) return;
      const i = g.tables.findIndex(t => {
        const clock = ginClocks.get(t);
        return clock && t.actor === clock.actor && t.turn === clock.turn && t.phase === clock.phase && clock.due <= performance.now();
      });
      if (i < 0) { scheduleBotIfNeeded(); return; }
      const table = g.tables[i], player = gameState.players[table.actor];
      if (player.isBot && table.phase !== 'done')
        applyGinAction(player.id, {...ginBotAction(player.rack,table), round:g.id, table:i, turn:table.turn});
    }, Math.max(0, next - now));
  };

  // Hearts passing is simultaneous: each bot considers its three cards
  // independently instead of confirming at the very instant of the deal.
  const heartsClocks=new WeakMap();
  function paceHeartsPasses() {
    if(!isHost||gameState?.status!=='playing'||gameState.tableWait||!gameState.hearts?.passing)return;
    const h=gameState.hearts;
    let clocks=heartsClocks.get(h);
    if(!clocks){clocks=new Map();heartsClocks.set(h,clocks);}
    gameState.players.forEach((p,i)=>{
      if(!p.isBot||!p.connected||h.confirmed[i]||clocks.has(i))return;
      const timer=setTimeout(()=>{
        clocks.delete(i);
        if(!isHost||gameState?.hearts!==h||gameState.status!=='playing'||gameState.tableWait||!h.passing||h.confirmed[i]||gameState.players[i]!==p||!p.isBot||!p.connected)return;
        const risk=c=>c.rank+(heartsPenalty(c)===13?15:0);
        const ids=p.rack.slice().sort((a,b)=>risk(b)-risk(a)).slice(0,3).map(c=>c.id);
        if(confirmHeartsPass(i,ids)){broadcastState();scheduleBotIfNeeded();}
      },randomDelay(6500,10500));
      clocks.set(i,timer);
    });
  }
  fillHeartsBotPasses=paceHeartsPasses;
  const originalBotScheduler=scheduleBotIfNeeded;
  scheduleBotIfNeeded=function(){
    originalBotScheduler();
    if(gameState?.mode==='hearts'&&gameState.hearts?.passing)paceHeartsPasses();
  };

  // Pick the first player by drawing numbered tiles, with tied high draws
  // settled randomly. The actual shuffled pool is unchanged.
  window.chooseTileStarter=function(deck,playerCount){
    const draws=deck.filter(t=>!t.jokerType).slice(0,playerCount);
    const highest=Math.max(...draws.map(t=>t.number));
    const tied=draws.map((t,i)=>t.number===highest?i:-1).filter(i=>i>=0);
    return tied[Math.floor(Math.random()*tied.length)] ?? 0;
  };
  // For a blocked round, only the difference above the winner's remaining
  // tile value is charged to opponents; ordinary wins keep their full score.
  window.tileRoundOpponentPenalty=function(player,winner,isStalemate,modeId){
    const value=p=>p.rack.reduce((n,t)=>n+getTilePenalty(t,modeId),0);
    return Math.max(0,value(player)-(isStalemate?value(winner):0));
  };
})();
