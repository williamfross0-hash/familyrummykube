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
  const gradients = [
    {id:'honey-ivory', name:'Honey Ivory', preview:'linear-gradient(180deg,#fffaf0 0%,#f7e9cb 62%,#f1dbb7 100%)'},
    {id:'sea-glass', name:'Sea Glass', preview:'radial-gradient(ellipse at 28% 18%,#f3fff9 0%,#d5f2e9 52%,#cce6d9 100%)'},
    {id:'lilac-satin', name:'Lilac Satin', preview:'linear-gradient(125deg,#e5d7f1 0%,#f8f2ff 40%,#ece2f5 62%,#e3d5ef 100%)'}
  ];
  SHOP_TILES.push(...gradients.map(style=>({...style,cost:300,texture:true,tileMotion:'static-gradient'})));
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
  const previous = fitTabletopCards;
  const cache = new WeakMap();
  function fit(region, property, signature, scaleOwner = region, fitsSeats = () => true) {
    if (!region.clientWidth || !region.clientHeight) return;
    const key = [region.clientWidth, region.clientHeight, signature].join('/');
    const fits = () => region.scrollWidth <= region.clientWidth + 1 &&
      region.scrollHeight <= region.clientHeight + 1 && fitsSeats();
    if (cache.get(region) === key && fits()) return;
    const set = value => scaleOwner.style.setProperty(property, value);
    set(1);
    if (!fits()) {
      let lower = 0, upper = 1;
      for (let i = 0; i < 8; i++) {
        const middle = (lower + upper) / 2;
        set(middle);
        if (fits()) lower = middle;
        else upper = middle;
      }
      set(lower || 1 / 256);
    }
    cache.set(region, [region.clientWidth, region.clientHeight, signature].join('/'));
  }
  fitTabletopCards = function() {
    previous();
    const screen = $('screen-game');
    if (!screen.clientWidth || !gameState) return;
    const scale = screen.style.getPropertyValue('--table-card-scale') + '/' +
      screen.style.getPropertyValue('--layout-zoom');
    if (screen.dataset.pieceType === 'tile') {
      const rack = $('player-rack'), board = $('board-sets-container');
      fit(rack, '--rack-fit', scale + '/' + rack.childElementCount);
      fit(board, '--set-fit', scale + '/' + gameState.board.map(set => set.tiles.length).join(','));
    } else if (tableGames.get(gameState.mode)?.domino) {
      const rack = $('card-hand-dock');
      const counter = screen.querySelector('.domino-count');
      if (!counter) return;
      const seat = counter.parentElement;
      const area = $('tabletop-area');
      const chain = screen.querySelector('.domino-chain');
      const fitsSeat = () => counter.getBoundingClientRect().width <= seat.getBoundingClientRect().width &&
        (!chain || (area.scrollHeight <= area.clientHeight + 1 && area.scrollWidth <= area.clientWidth + 1));
      const signature = [scale, rack.querySelectorAll('.domino-piece').length, seat.clientWidth, chain?.childElementCount, area.clientHeight].join('/');
      fit(rack, '--domino-fit', signature, screen, fitsSeat);
    }
  };
})();
