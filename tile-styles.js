(() => {
  const names = {
    ivory:'Willow Porcelain', obsidian:'Ember Caldera', bamboo:'Firefly Bamboo', gold:'Solar Scarab',
    'mint-check':'Topiary Chess Garden', 'dawn-gradient':'Balloon Sunrise', 'porcelain-dots':'Jellyfish Ballet',
    'lemon-pinstripe':'Citrus Blossom', 'lavender-rings':'Violet Star Spiral', 'coral-gingham':'Clownfish Cove',
    'ice-facets':'Glacier Grotto', 'peach-scallop':'Pearl Tide', 'silver-diagonal':'Midnight Streamliner',
    'rose-graph':'Stained Glass Roses'
  };
  for (const item of SHOP_TILES) {
    if (!names[item.id]) continue;
    Object.assign(item,{name:names[item.id],texture:true,sparkle:false,tileMotion:'illustrated',
      preview:"var(--tile-art-"+item.id+",url('tile-art/"+item.id+".svg')) center / 100% 100% no-repeat"});
  }
  for (const [id,name] of [['honey-ivory','Honey Ivory'],['sea-glass','Sea Glass'],['lilac-satin','Lilac Satin']]) {
    SHOP_TILES.push({id,name,cost:300,texture:true,tileMotion:'illustrated',
      preview:"url('tile-art/scenes/"+id+".webp') center / cover no-repeat"});
  }
})();

// Rack counts are public. Share only the selected catalog ID for each seat.
(() => {
  const catalog = new Map(SHOP_TILES.map(item => [item.id, item]));
  const knownId = id => catalog.has(id) ? id : 'ivory';
  const equippedId = () => wallet.ownedTiles?.includes(wallet.equippedTiles)
    ? knownId(wallet.equippedTiles) : 'ivory';

  function seatStyle(player) {
    if (player.id === myPlayerId) return equippedId();
    if (player.isBot) {
      const host = gameState.players.find(seat => seat.isHost);
      return host?.id === myPlayerId ? equippedId() : knownId(host?.tileStyleId);
    }
    return knownId(player.tileStyleId);
  }

  const serialize = sanitizeStateForPlayer;
  sanitizeStateForPlayer = function(playerId) {
    const state = serialize(playerId);
    state.players.forEach((seat, index) => {
      seat.tileStyleId = seatStyle(gameState.players[index]);
    });
    return state;
  };

  const send = sendPeerMessage;
  sendPeerMessage = function(conn, message) {
    const sent = send(conn, message);
    if (sent && message.type === 'join') {
      send(conn, {type:'tile_style', tileStyleId:equippedId()});
    }
    return sent;
  };

  const receive = handleGuestMessage;
  handleGuestMessage = function(conn, message) {
    if (message.type !== 'tile_style') return receive(conn, message);
    if (!isHost || !gameState || guestConns[conn._playerId] !== conn) return;
    const player = getPlayerById(conn._playerId);
    const id = knownId(message.tileStyleId);
    if (player && player.tileStyleId !== id) {
      player.tileStyleId = id;
      broadcastState();
    }
  };

  function paintStacks() {
    for (const rack of document.querySelectorAll('#table-seats .tile-deck[data-back-owner]')) {
      const player = getPlayerById(rack.dataset.backOwner);
      const stack = rack.querySelector('.counted-deck:not(.empty)');
      if (player && stack) stack.style.background = catalog.get(seatStyle(player)).preview;
    }
  }

  const renderSeats = renderTableSeats;
  renderTableSeats = function(me, cardMode) {
    renderSeats(me, cardMode);
    if (!cardMode && me) paintStacks();
  };

  const apply = applyCosmetics;
  applyCosmetics = function() {
    apply();
    if (!gameState) return;
    const me = getPlayerById(myPlayerId);
    if (!me) return;
    const id = equippedId();
    if (me.tileStyleId !== id) {
      me.tileStyleId = id;
      if (isHost) broadcastState();
      else if (hostConn?.open) send(hostConn, {type:'tile_style', tileStyleId:id});
    }
    paintStacks();
  };
})();

// Measure the actual scrollable region after the base layout sets its seat scale.
// The nested rack and meld board can overflow even when the outer table fits.
(() => {
  // Match the reference desktop's vertical proportions. At 4:3 the rack
  // can still use its normal fit pass to accommodate a narrower hand.
  window.tableSizingArea = screen => {
    if (innerWidth >= 1024 && innerHeight >= 768 && innerHeight <= 1023)
      return 1529 * 1023;
    return screen.clientWidth * screen.clientHeight;
  };
  function sizeDesktop() {
    const scale = innerWidth >= 1024 && innerHeight >= 768
      ? Math.min(1, innerHeight / 1023) : 1;
    document.documentElement.style.setProperty('--desktop-scale', scale);
  }
  sizeDesktop();
  window.addEventListener('resize', sizeDesktop);
  let lastFit;
  const previous = fitTabletopCards;
  const cache = new WeakMap();
  function fit(region, property, signature, scaleOwner = region, fitsSeats = () => true, linkedBoard = null, minimum = 0) {
    if (!region.clientWidth || !region.clientHeight) return;
    const key = () => [region.clientWidth, region.clientHeight, signature,
      linkedBoard?.clientWidth, linkedBoard?.clientHeight].join('/');
    const tolerance = linkedBoard ? 0 : 1;
    const fits = () => region.scrollWidth <= region.clientWidth + tolerance &&
      region.scrollHeight <= region.clientHeight + tolerance && fitsSeats() &&
      (!linkedBoard || (linkedBoard.scrollWidth <= linkedBoard.clientWidth &&
        linkedBoard.scrollHeight <= linkedBoard.clientHeight));
    if (cache.get(region) === key() && fits()) return;
    const set = value => {
      scaleOwner.style.setProperty(property, value);
      linkedBoard?.style.setProperty('--set-fit', value);
    };
    set(1);
    if (!fits()) {
      // Chicken Foot's content may overflow even at any piece scale.
      // Establish the mode-specific physical safety floor first; an
      // impossible geometry must never collapse the tiles into dots.
      const floor=Math.max(0, Math.min(1,minimum));
      let lower = floor, upper = 1;
      if (floor) set(floor);
      if (!floor || fits() || floor===1) for (let i = 0; i < 8; i++) {
        const middle = (lower + upper) / 2;
        set(middle);
        if (fits()) lower = middle;
        else upper = middle;
      }
      set(lower || 1 / 256);
    }
    cache.set(region, key());
  }
  fitTabletopCards = function() {
    const area = $('tabletop-area');
    const dock = $('card-hand-dock');
    previous();
    if (gameState && !area.clientHeight && dock.clientHeight) {
      // Board layouts with display:contents use the full grid, without a card-hand reservation.
      dock.style.removeProperty('min-height');
      const screen = $('screen-game');
      screen.style.removeProperty('--layout-zoom');
      if (dock.querySelector('.classic-panel')) {
        const ratio = Math.min(1, dock.clientHeight / dock.scrollHeight);
        screen.style.setProperty('--layout-zoom', Math.max(.75, ratio));
      }
      return;
    }
    const screen = $('screen-game');
    if (!screen.clientWidth || !gameState) return;
    const board = $('castle-table');
    if (!board.hidden && area.clientHeight && !tableGames.get(gameState.mode)?.domino) {
      const fits = () => [area, dock].every(el => el.hidden ||
        (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth));
      const current = Number(screen.style.getPropertyValue('--layout-zoom')) || 1;
      const limit = Math.min(1.4, Math.max(1, Math.sqrt(window.tableSizingArea(screen) / 1250000)));
      const key = [gameState.mode, gameState.roundNumber, innerWidth, innerHeight,
        gameState.players.length, current].join('/');
      if (key !== lastFit || !fits()) {
        dock.style.removeProperty('min-height');
        let lower = 0.4, upper = limit;
        for (let i = 0; i < 7; i++) {
          const zoom = (lower + upper) / 2;
          screen.style.setProperty('--layout-zoom', zoom);
          if (fits()) lower = zoom;
          else upper = zoom;
        }
        screen.style.setProperty('--layout-zoom', lower);
        lastFit = [gameState.mode, gameState.roundNumber, innerWidth, innerHeight,
          gameState.players.length, lower].join('/');
      }
    }
    const scale = screen.style.getPropertyValue('--table-card-scale') + '/' +
      screen.style.getPropertyValue('--layout-zoom');
    if (screen.dataset.pieceType === 'tile') {
      const rack = $('player-rack'), board = $('board-sets-container');
      const hand = scale + '/' + rack.childElementCount;
      const sets = scale + '/' + gameState.board.map(set => set.tiles.length).join(',');
      // Fit both phone regions in one pass, including gaps and set markers.
      if (matchMedia('(max-width:600px), (max-height:600px) and (max-width:1023px)').matches) {
        fit(rack, '--rack-fit', hand + '/shared/' + sets, rack, undefined, board);
        cache.delete(board);
      } else {
        fit(rack, '--rack-fit', hand);
        fit(board, '--set-fit', sets);
      }
    } else if (tableGames.get(gameState.mode)?.domino) {
      const rack = $('card-hand-dock');
      const counters = [...screen.querySelectorAll('.domino-seats .domino-count')];
      if (!counters.length) return;
      const area = $('tabletop-area');
      const chain = screen.querySelector('.domino-chain');
      const fitsSeat = () => counters.every(counter => counter.getBoundingClientRect().width <= counter.parentElement.getBoundingClientRect().width) &&
        (!chain || (area.scrollHeight <= area.clientHeight && area.scrollWidth <= area.clientWidth));
      const signature = [scale, rack.querySelectorAll('.domino-piece').length, counters.map(counter=>counter.parentElement.clientWidth).join(','), chain?.childElementCount, area.clientHeight].join('/');
      // Independent physical safety floor for Chicken Foot only; the
      // withdrawn experimental shared fitter is neither needed nor loaded.
      // Use actual computed zoom-chain values, not widths of resized tiles.
      let minimum=0;
      if (gameState.mode === 'chickenfoot') {
        const zoom = el => {
          if (Number.isFinite(el?.currentCSSZoom) && el.currentCSSZoom>0) return el.currentCSSZoom;
          let total=1;
          for(let node=el;node;node=node.parentElement){
            const raw=getComputedStyle(node).zoom,value=parseFloat(raw);
            if(Number.isFinite(value)&&value>0)total*=String(raw).endsWith('%')?value/100:value;
          }
          return total;
        };
        const rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;
        const target=20;
        const zRack=zoom(rack),zBoard=zoom(chain||board);
        const zSeats=Math.min(...counters.map(counter=>zoom(counter.parentElement)));
        minimum=Math.min(1,Math.max(.375,target/(3.5*rem*Math.min(zRack,zBoard,zSeats))));
        // CSS protects the independently sized public tree even if its
        // available container cannot fit the meaningful minimum.
        screen.style.setProperty('--chicken-safe-unit', (target/zBoard)+'px');
      }
      fit(rack, '--domino-fit', signature, screen, fitsSeat, null, minimum);
    }
  };
})();
