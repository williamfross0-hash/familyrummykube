(async () => {
  const form = document.querySelector('form');
  const input = document.querySelector('#code');
  const message = document.querySelector('#message');
  const button = form.querySelector('button');
  const loading = document.querySelector('#loading');
  const entry = document.querySelector('#entry');
  function showLoading(active) {
    loading.hidden = !active;
    entry.hidden = active;
  }
  function bytes(value) {
    if (typeof Uint8Array.fromBase64 === 'function') return Uint8Array.fromBase64(value);
    const decoded = atob(value);
    const result = new Uint8Array(decoded.length);
    for (let i = 0; i < decoded.length; i++) result[i] = decoded.charCodeAt(i);
    return result;
  }
  const salt = 'QXucGJE4Yhw78JQeF6T1mw==';
  async function deviceKey(value) {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('family-games-device', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('keys');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('keys', value ? 'readwrite' : 'readonly');
        const keys = tx.objectStore('keys');
        const req = value ? keys.put(value, salt) : keys.get(salt);
        tx.oncomplete = () => resolve(req.result);
        tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  }
  function scaleCasino(source) {
    return source.replace('const coinLimit', 'const chip = 1000; const coinLimit')
      .replace('n >= 1 && n <= coinLimit', 'n >= chip && n % chip === 0 && n <= coinLimit')
      .replaceAll('g.raiseSize = 1;', 'g.raiseSize = chip;')
      .replace('g.price = 1;', 'g.price = chip;')
      .replace(/casinoDebit\((c|cs\[sb\]|cs\[bb\]), 1\)/g, 'casinoDebit($1, chip)')
      .replace("name + ' 1, ' + gameState.players[bb].name + ' 1'", "name + ' 1,000, ' + gameState.players[bb].name + ' 1,000'")
      .replace("'Bring coins to table', 1", "'Bring coins to table', chip")
      .replace("'Place bet', 1", "'Place bet', chip")
      .replace('Math.min(30, p.tableBank ?? 500)', 'Math.min(30 * chip, Math.floor((p.tableBank ?? 500000) / chip) * chip)')
      .replace('if (amount < 1)', 'if (amount < chip)')
      .replace('Math.min(3, c.stack)', 'Math.min(3 * chip, c.stack)')
      .replace('g.price <= 2', 'g.price <= 2 * chip')
      .replace('Math.max(3, c.stack / 2)', 'Math.max(3 * chip, c.stack / 2)')
      .replace('Choose a whole number between ', 'Choose a multiple of 1,000 between ')
      .replace("input.step = '1';", 'input.step = String(chip);')
      .replace('Math.max(1, Math.min(20, max))', 'Math.max(chip, Math.min(20 * chip, Math.floor(max / chip) * chip))')
      .replace('Math.floor(size / winners.length) + (j < size % winners.length ? 1 : 0)',
        'chip * (Math.floor(size / chip / winners.length) + (j < (size / chip) % winners.length ? 1 : 0))');
  }
  async function legacyPack() {
    const response = await fetch('game-playerbacks.bundle.txt?v=1');
    if (!response.ok) throw Error('The game could not load. Please try again.');
    const payload = (await response.text()).match(/<script id="payload" type="application\/octet-stream">([^<]+)</);
    if (!payload) throw Error('The game could not load. Please try again.');
    return {iv:bytes('4ifIHkdep73bVO6g'), data:bytes(payload[1])};
  }
  async function loadPack() {
    if (typeof DecompressionStream === 'function') {
      try {
        // Same game document, gzipped before encryption. The first 12 bytes are its IV.
        const response = await fetch('game-core-42930f2c3f61.bin', {cache:'force-cache', integrity:'sha256-QpMPLD9h32TGBCP3wE1gGi6oY016NKm+dj3WVzIcons='});
        if (response.ok) {
          const body = new Uint8Array(await response.arrayBuffer());
          return {iv:body.subarray(0,12), data:body.subarray(12), compressed:true};
        }
      } catch (_) { /* The original pack also works during a partial deployment. */ }
    }
    return legacyPack();
  }
  let signInReady;
  function loadSignIn() {
    if (window.supabase) return Promise.resolve();
    if (!signInReady) signInReady = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = 'supabase.min.js';
      script.integrity = 'sha384-2zrRDgDHSYB/GN3nFW3fsZXoxEhKIr3N2h63Tc6DEOB9JJdFIu8xMJT2Cph/gBil';
      script.crossOrigin = 'anonymous';
      script.onload = resolve;
      script.onerror = () => {
        signInReady = null;
        script.remove();
        reject(Error('Sign-in could not load. Check your connection and try again.'));
      };
      document.head.append(script);
    });
    return signInReady;
  }
  async function unlock(keyPromise) {
    const [key, pack] = await Promise.all([keyPromise, loadPack(), loadSignIn()]);
    const decrypt = p => crypto.subtle.decrypt({name:'AES-GCM', iv:p.iv}, key, p.data);
    let clear = await decrypt(pack);
    if (pack.compressed) {
      try {
        const stream = new Blob([clear]).stream().pipeThrough(new DecompressionStream('gzip'));
        clear = await new Response(stream).arrayBuffer();
      } catch (_) {
        clear = await decrypt(await legacyPack());
      }
    }
    // Family photographs use the same access key as the game, including on remembered devices.
    window.readFamilyPhotoPack = async pack => {
      if (!/^(?:good-pictures\/(?:clubs|diamonds|hearts|spades|framed-(?:clubs|diamonds|hearts|spades)-(?:0[1-9]|1[0-3]))|christmas-2010\/back)$/.test(pack)) {
        throw Error('Unknown photo collection.');
      }
      const response = await fetch('deck-art/featured/' + pack + '.bin');
      if (!response.ok) throw Error('Photo collection unavailable.');
      const data = new Uint8Array(await response.arrayBuffer());
      const plain = await crypto.subtle.decrypt({name:'AES-GCM', iv:data.subarray(0,12)}, key, data.subarray(12));
      return JSON.parse(new TextDecoder().decode(plain));
    };
    input.value = '';
    const gamePage = new TextDecoder().decode(clear)
      .replaceAll('max-width:1050px', 'max-width:1023px')
      .replaceAll('max-width:1100px', 'max-width:1023px')
      .replace('(min-width: 1100px) and (min-height: 700px)', '(min-width: 1024px) and (min-height: 700px)')
      .replace('(max-height:850px)', '(max-height:767px)')
      .replace('innerWidth * innerHeight / 950000', 'window.tableSizingArea(screen) / 950000')
      .replace("dock.getBoundingClientRect().height + 'px'", "dock.offsetHeight + 'px'")
      .replace("tap a set's <strong>+</strong> button or the <strong>Start New Set</strong> box to place it.", "select additional rack tiles in playing order, then drag any selected tile to open table space or an existing set. Tap again to deselect. Drag any unselected tile to arrange its whole set on your own table. Select a tile first to move it separately. Click or tap tiles one at a time to highlight them. Click a highlighted tile again to remove it from the selection. Hold any highlighted tile for half a second and drag to move all selected tiles together. Hold and release without dragging to clear the selection. To return tiles to your rack, select tiles you played this turn, even across different table sets. Keyboard: select tiles, focus the tabletop, then press Enter or Space.")
      .replace("Select a tile from your rack to play, or click \"+ Draw Tile\".", "Drag selected tiles onto the table, or choose End Turn to draw one tile and pass.")
      .replace("Tap a set’s \"+\" button or \"+ New Set\" to place your selected tile.", "Tap open table space to start a set, or a set’s \"+\" to place your selection.")
      .replace("const cfg = GAME_MODES[gameState.mode] || GAME_MODES.classic;\n          restoreTurnSnapshot();", "const cfg = GAME_MODES[gameState.mode] || GAME_MODES.classic;\n          if (window.resolveExpiredTileTurn?.()) return;\n          restoreTurnSnapshot();")
      .replace(/    function runBotTurn\(bot\) \{[\s\S]*?(?=    function seatLimit\()/, "    function runBotTurn(bot) { window.playBotTileStep(bot); }\n\n")
      .replace("}, isBettingTurn(gameState) ? 0 : 950);", "}, window.botPlayDelay());")
      .replace("bot ? 850 + Math.random() * 850 : 3500", "bot ? window.botPlayDelay() : 3500")
      .replace(/function scheduleGinBots\(\) \{[\s\S]*?(?=\n    let ginSelection)/, "function scheduleGinBots() { window.scheduleTimedGinBots(); }\n")
      .replace("if (action.type === 'draw_tile') {", "if (action.type === 'draw_tile' || (action.type === 'end_turn' && !placedIds.size && gameState.board.every(s => validateSet(s.tiles,gameState.mode).valid))) {")
      .replace("Place at least 1 tile from your rack, or click \"+ Draw Tile\" to pass.", "Fix the invalid table sets or undo your changes before ending your turn.")
      .replace(/<button id="btn-draw-tile"[\s\S]*?<\/button>/, "")
      .replace(/      const drawBtn = \$\('btn-draw-tile'\);\n      const endBtn/, "      const endBtn")
      .replace("      drawBtn.disabled = !isMyTurn;", "")
      .replace(/      \$\('btn-draw-tile'\)\.addEventListener[\s\S]*?(?=      \$\('btn-end-turn'\))/, "")
      .replace(/        if \(gameState && \(!gameState.turnPlacedTileIds[\s\S]*?animate-pulse'\), 2000\);\n        \}/, "")
      .replace("Click <strong>+ Draw Tile</strong> to draw 1 tile and end your turn.", "Choose <strong>End Turn</strong> to draw one tile and pass. If the pool is empty, you pass.")
      .replace("const totalTiles = deck.length;\n        gameState.board = [];", "const totalTiles = deck.length;\n        const firstSeat=window.chooseTileStarter?.(deck,gameState.players.length);\n        gameState.board = [];")
      .replace("gameState.turnIndex = (gameState.roundNumber - 1) % gameState.players.length;", "gameState.turnIndex = firstSeat ?? ((gameState.roundNumber - 1) % gameState.players.length);")
      .replace("const pen = p.rack.reduce((sum, t) => sum + getTilePenalty(t, modeId), 0);", "const pen = window.tileRoundOpponentPenalty?.(p,winner,isStalemate,modeId) ?? p.rack.reduce((sum, t) => sum + getTilePenalty(t, modeId), 0);")
      .replace("40-pt initial meld, mandatory 60s timer (3-tile timeout draw), 50-pt Joker penalty.", "40-pt initial meld, 60s turns, 3-tile draw if no legal play, 50-pt Joker penalty.")
      .replace("turn timer (running out draws <strong>3 penalty tiles</strong>)", "turn timer (three penalty tiles if no legal play remains)")
      .replace("Covers <strong>2 consecutive numbers</strong> in a run (e.g., 4 - ★★ - 7).", "Covers two consecutive numbers in a run or two missing colors in a group.")
      .replace("Double Joker — covers 2 consecutive numbers in a run", "Double Joker — two consecutive numbers in a run or two missing colors in a group")
      .replace("as long as every set on the board is valid when you end your turn.", "as long as every set on the board is valid when you end your turn. Reuse any freed joker in the same turn; never take a table tile into your rack.")
      .replace(/(function broadcastState\(\) \{[^]*?updateTableWait\(\);)[^]*?(?=      renderCurrentScreen\(\);)/, '$1\n      window.roomRecovery.publish();\n')
      .replace("if (data.type === 'state') {", "if(data.type==='live_play'){window.showLiveTable(data.state);return;} if(data.type==='room_backup'){window.roomRecovery.receive(data);return;} if (data.type === 'state') {window.roomRecovery.commit(data.recoveryId);")
      .replace("showToast(reasonMsg || 'Disconnected from host.', 'warn');", "$& window.roomRecovery.lost(canReconnect);")
      .replace("p.id === data.playerId || (!casinoModes.has(gameState.mode) && !p.connected && p.name.toLowerCase() === data.name.toLowerCase())", "p.id === data.playerId")
      .replace(/<!-- How Coins Are Earned -->[\s\S]*?(?=<!-- Table Felt Themes -->)/,
        `<section data-shop-section="overview" class="bg-emerald-900/50 border border-emerald-700/50 rounded-xl p-3">
          <h4 class="font-bold text-amber-200 mb-2">How to earn Family Coins</h4>
          <ul class="space-y-1">
            <li><strong>500,000</strong> starting coins for a new profile.</li>
            <li><strong>+200,000</strong> for claiming the daily bonus once per local calendar day.</li>
            <li><strong>+40,000</strong> for completing an eligible non-casino hand or round.</li>
            <li><strong>+150,000</strong> extra for a standard win, bringing the total to 190,000.</li>
            <li><strong>500,000 total</strong> for winning Monopoly, Life, Chutes and Ladders, Connect Four, Reversi, Chess, Checkers, Battleship, Yahtzee, Scrabble, Candy Land, or Go. This includes the completion reward.</li>
            <li><strong>+500,000</strong> birthday gift for your first win that earns a winner celebration on your birthday or your first visit within the next seven days each year. Save your birthdate in Shop → Backup.</li>
            <li><strong>+300,000</strong> at every third consecutive completed non-casino game win. A completed loss resets the streak.</li>
            <li><strong>Poker and Texas Hold’em:</strong> win the pot or a share of it.</li>
            <li><strong>Craps</strong> pays even money on winning line bets. Field, Any Seven, Any Craps and odds use the payouts shown under Help → Craps. The ten optional sets cost 300,000 coins each.</li>
            <li><strong>Blackjack:</strong> a regular win pays 1:1 profit and a natural blackjack pays 3:2, plus the returned stake. A push returns the stake only.</li>
          </ul>
        </section>` + '\n')
      .replace('<button type="button" data-tab="modes"', `<button type="button" data-tab="about" class="help-tab-btn px-3 py-2 text-xs font-bold rounded-t-xl border-b-2 border-transparent text-emerald-300 hover:text-white">Features</button>
        <button type="button" data-tab="guide" class="help-tab-btn px-3 py-2 text-xs font-bold rounded-t-xl border-b-2 border-transparent text-emerald-300 hover:text-white">Illustrated Player Guide (PDF)</button>
        <button type="button" data-tab="modes"`)
      .replace('<div id="help-panel-howto"', `<section id="help-panel-about" class="help-panel hidden space-y-3" aria-labelledby="about-family-games">
          <h3 id="about-family-games" class="font-display text-xl font-bold text-amber-200">Family Games features</h3>
          <p>Play Solitaire on your own, practice against bots, or invite family to a room. The game selector lists the supported seats for each game. Select a game or variant and open Help. Read the numbered steps to get started. Open Full rules for scoring and special cases, or use Rules topic to switch games.</p>
          <h4>Find a game</h4>
          <p>Drag a displayed card group, domino chain or dice group onto clear table space to arrange your own view. Legal game drops take priority. Opponents see staged cards and letter tiles as you place or return them. Bots pause briefly between plays and show each tile set in turn. For dominoes, try Draw Dominoes, Block Dominoes, Bergen, Chicken Foot, Mexican Train, Muggins, or Fives and Threes. For specialty decks, try Take 5, Rat-a-Tat Cat, Sleeping Queens, Sushi Go!, UNO, or Skip-Bo. Rummy Kube has four tile modes with their own opening and joker rules. Drag any unselected tile to arrange its whole set on your own table. Select a tile first to move it separately. Click or tap tiles one at a time to highlight them. Click a highlighted tile again to remove it from the selection. Hold any highlighted tile for half a second and drag to move all selected tiles together. Hold and release without dragging to clear the selection. To return tiles to your rack, select tiles you played this turn, even across different table sets.</p>
          <h4>Find and practice a game</h4>
          <p>Choose Find a game on Home or in the lobby. Filter by players, estimated time and learning curve. In the lobby each person can change their vote. The host selects Choose to set the game.</p>
          <p>Choose Show me how, then Open practice table. Practice uses a separate wallet. Go includes a capture exercise and Cribbage lets you try a discard.</p>
          <h4>Recover a room</h4><p>If the host disconnects, keep the other browsers open. Automatic recovery needs the standby guest and another connected guest, or a sole guest trusted by the host before opening the room. That trusted guest can access the private game state. The returning player uses the original browser and Rejoin last room. Leaving deliberately as host closes the room.</p>
          <h4>Read your coin statement</h4><p>Open Shop → Coins → Coin statement. Read the latest entry first. Each entry shows the date, reason, amount and resulting balance. Up to 150 recent transactions are kept.</p>
          <h4>Play and talk together</h4>
          <p>Host an online room and share its invite link or room code. Chat with Everyone, one player, or a private group. Voice is shared with the online table. During play, use React for a room-wide phrase or Poke for a visit to selected opponents. See the mascot controls below.</p>
          <div id="about-mascot-help"></div>
          <h4>Make the table yours</h4>
          <p>Each category lists your owned items first, including equipped designs. Open a game’s sets tab in the shop and select Try on table to preview its board and pieces. Use Previous and Next to compare sets. Each optional set costs 300,000 coins and applies only to your view. Open the shop to try card backs, card faces, tile styles, and table themes. Galaxy is the free default back with 52 NASA images. Under Card backs, choose Galaxy’s Try on table and use the arrows to see each image, its mission, and its NASA source.</p>
          <p>Use Design card back to pick your initials, colors, and one of 19 emblems. In Seat mascots, preview 10 troll dolls, 13 animals, and 5 cartoon characters.</p>
          <h4>Gifts</h4><p>After a completed match with another connected player, Send a gift lets you buy them a shop item. Select Open gifts to see what arrived.</p>
          <h4>Coins and awards</h4>
          <p>New profiles start with 500,000 coins. Claim 200,000 daily in Shop → Coins. Eligible non-casino completions earn 40,000. A standard win pays 190,000 total. The twelve themed board games pay 500,000 total. Every third straight completed win adds 300,000. Poker, Texas Hold’em, Blackjack and Craps use coin wagers. In Craps, choose one opening bet and add optional odds after the point. The shooter rolls for the whole table. Open Scrapbook to replay a medal you have earned.</p>
          <h4>Profiles and birthdays</h4>
          <p>Use the same profile address on each device for your coins, purchases, and saved settings. Under Shop → Backup, enter your optional birthdate and select Save birthdate. To remove it, clear the date and save again.</p>
          <p>A birthday greeting appears once a year when the main menu opens, on your birthday or your first visit within the next seven days. A late greeting says Happy Belated Birthday. If your browser pauses the music, select Play birthday music during the greeting.</p>
          <p>On that day, your first win in a game with a winner celebration earns you 500,000 Family Coins and brings out the cake. Everyone at your table sees the birthday winner’s name. Only the winner clicks the cake to make a wish. The candle goes out, the birthday tune plays, and fireworks, flowers, and confetti fill the screen for five seconds. Your birthdate stays in your profile.</p>
          <h4>After the match</h4>
          <p>When the next-game vote appears, choose Rematch, Pick another game, or Surprise me. The choices fit the current table. The host’s vote breaks ties when possible.</p>
          <p>Software Designed by Bill Ross.</p>
        </section>
        <section id="help-panel-guide" class="help-panel hidden space-y-3" aria-labelledby="guide-title">
          <h3 id="guide-title" class="font-display text-xl font-bold text-amber-200">Illustrated Player Guide</h3>
          <p>See pages 86–87 for React, all ten Pokes, and blocking incoming Pokes or Reacts. Use the guide’s clickable index to find game rules, illustrated examples and scoring. Open it in a new tab to keep your place at the table.</p>
          <div style="display:flex;gap:.65rem;flex-wrap:wrap">
            <a id="guide-open" href="Family-Games-Illustrated-Player-Guide.pdf?v=owned-first1" target="_blank" rel="noopener" style="border-radius:.7rem;background:#f6d686;color:#14392f;padding:.6rem 1rem;font-weight:700">Open PDF in new tab ↗</a>
            <a href="Family-Games-Illustrated-Player-Guide.pdf?v=owned-first1" download="Family-Games-Illustrated-Player-Guide.pdf" style="border-radius:.7rem;border:1px solid #b8d9cd;color:#f8f5df;padding:.6rem 1rem;font-weight:700">Download PDF</a>
          </div>
        </section>
        <div id="help-panel-howto"`)
      .replace("if (myToken !== joinAttemptToken || conn !== hostConn || !data) return;", "$&\n          if (data.type === 'studio_delivery') { window.receiveStudioGift(data.from,data.packet); return; } if (data.type === 'seat_reaction') { window.showRoomReaction(data.id,data.reaction,data.pet); return; }")
      .replace('setHomeConnBanner(`Could not open online room', "if (err.type==='unavailable-id' && isHost && !isOfflineMode && gameState?.code===currentRoomCode && gameState.players.some(p=>p.id===myPlayerId&&p.isHost)) { $('input-room-code').value=currentRoomCode;joinOnlineRoom();return; } $&")
      .replace("peer.on('connection', (conn) => {", "$& if (window.acceptPrivateChat(conn)) return;")
      .replace("const openHostConnection = (attemptNum) => {", "peer.on('connection', conn => { if (!window.acceptPrivateChat(conn)) conn.close(); }); $&")
      .replaceAll("data.voicePeerId || conn.peer || null","conn.peer || null")
      .replace('function startNewRound() {','function startNewRound() { if (window.deferEditionStart?.(gameState)) return;')
      .replace('function renderLobby() {','function renderLobby() { window.updateEditionLobby?.(gameState.mode);')
      .replaceAll('background:${item.preview}', 'background:${escapeHtml(item.preview)}')
      .replace("if (data.peerId) p.voicePeerId = data.peerId;", "p.voicePeerId = conn.peer;")
      .replace("$('castle-table').hidden = !cardMode;", `const previousBoard = $('castle-table');
      if (!cardMode && previousBoard.firstChild) previousBoard.replaceChildren();
      previousBoard.hidden = !cardMode;`)
      .replace('return `${cfg.name} (${deckSize})`;', 'return deckSize ? `${cfg.name} (${deckSize})` : cfg.name;')
      .replace('id="btn-toggle-chat" type="button"', 'id="btn-toggle-chat" type="button" aria-label="Open family chat" title="Open family chat"')
      .replace(/(id="btn-show-rules-game"[^>]*>)\s*❓\s*(<\/button>)/, '$1Help$2')
      // Price the fully assembled legacy catalogs before shop rendering and gift snapshots.
      .replace(/item\.cost\s*\+\s*' 🪙'/g, "item.cost.toLocaleString('en-US') + ' 🪙'")
      .replace(/\b1 coin\b/g, '1,000 coins')
      .replaceAll('half-coin winnings are kept', 'a 1,000-coin natural earns 1,500 coins in winnings')
      .replaceAll('odd coins awarded', 'leftover 1,000-coin chips awarded')
      .replace(/const coinLimit =[^]*?(?=function startFamilyHand\(\))/, scaleCasino)
      // Rewards are scaled at issuance. Stored wallet balances and receipts keep their value.
      .replace('wallet.coins += receipt.returned - (h.credit || 0);','recordCasinoReturn(wallet,receipt.returned,h.buy,h.credit); $&')
      .replace('wallet.coins += h.buy - (h.credit || 0);','recordCasinoReturn(wallet,h.buy,h.buy,h.credit); $&')
      .replaceAll('same name &amp; room code','original browser &amp; room code')
      .replace('coins: 500,','coins: 500000,')
      .replaceAll('p.tableBank ?? 500)', 'p.tableBank ?? 500000)')
      .replaceAll('class="coin-balance-text">500<','class="coin-balance-text">500,000<')
      .replace('wallet.coins += 200;', 'wallet.coins += 200000;')
      .replaceAll('+200 ', '+200,000 ')
      .replaceAll('+150 🪙', '+150,000 🪙')
      .replaceAll('+40 🪙', '+40,000 🪙')
      .replaceAll('40 coins', '40,000 coins')
      .replaceAll('40 Family Coins', '40,000 Family Coins')
      .replaceAll('150 more', '150,000 more')
      .replaceAll('plus 150 each', 'plus 150,000 each')
      .replaceAll('additional 150.', 'additional 150,000.')
      .replace('earn 300 bonus coins', 'earn 300,000 bonus coins')
      .replace('wallet[receipts].push(key);', `wallet.scaledAwardFrom ||= {};
        wallet.scaledAwardFrom[receipts] ??= wallet[receipts].length;
        wallet[receipts].push(key);`)
      .replace('wallet.coins+=base+bonus;', 'wallet.coins+=(base+bonus)*1000;')
      .replace('lastRoundCoinsEarned=base+lastStreakBonus;', `const scale=wallet[receipts].indexOf(key)>=(wallet.scaledAwardFrom?.[receipts]??Infinity)?1000:1;
      lastStreakBonus*=scale;
      lastRoundCoinsEarned=base*scale+lastStreakBonus;`)
      .replace('Includes +300 for a three-win streak!', "Includes +' + lastStreakBonus.toLocaleString() + ' for a three-win streak!")
      .replace('${lastRoundCoinsEarned} Family Coins','${lastRoundCoinsEarned.toLocaleString()} Family Coins')
      .replace('const base=won?190:40;', "const base=won?(['monopoly','life','chutes','connectfour','reversi','chess','checkers','battleship','yahtzee','scrabble','candyland','go'].includes(gameState.mode)?500:190):40;")
      .replace('<title>Family Games — Multiplayer</title>', '<title>Family Games</title>')
      // Optional web fonts must never block the profile-to-home startup.
      .replace(/<link href="(https:\/\/fonts\.googleapis\.com[^"]+)" rel="stylesheet"\s*\/?>/, '<link href="$1" rel="stylesheet" media="print" onload="this.media=\'all\'">')
      // Keep identities stable across sorting, selection and full table redraws.
      .replace('setBox.appendChild(tileEl);','tileEl.dataset.piece = setObj.uid + "/" + tile.id; $&')
      .replace('el.draggable = draggable;', '$& el.dataset.piece = tile.id;')
      .replace('el.dataset.color=color;', '$& el.dataset.piece=card.id;')
      .replace('const v=card.value,face=', 'el.dataset.piece=card.id; $&')
      .replace("if (c && [1, 2].includes(c.suit)) b.classList", "if(c) b.dataset.piece=c.id; $&")
      .replace("button.classList.toggle('red', card.suit", "button.dataset.piece=card.id; $&")
      // Mark only rows that represent live plays, leaving history and hints alone.
      .replace('const play=s.trick.find(t=>t.seat===i);','const play=(s.trick.length ? s.trick : s.last?.plays || []).find(t=>t.seat===i);')
      .replaceAll("play ? castleCardName(play.card) : '—');", "play ? castleCardName(play.card) : '—','live-play');")
      .replace("castleCardName(g.cut):'face down'));", "castleCardName(g.cut):'face down'),'live-play');")
      .replace("g.sequence.map(castleCardName).join(' ')||'none'));", "g.sequence.map(castleCardName).join(' ')||'none'),'live-play');")
      .replace("const text = (t) => cardElement(panel, 'p', t);", "const text = (t,cls) => cardElement(panel, 'p', t,cls);")
      .replace("fgName(x.card)).join(' · '));", "fgName(x.card)).join(' · '),'live-play');")
      .replace("(p.d ? fgName(p.d) : 'open')).join(' · '));", "(p.d ? fgName(p.d) : 'open')).join(' · '),'live-play');")
      .replace("? ' · Canasta' : ''),", "$& 'live-play',")
      .replace("if (opt.type === 'fund' && gameState.mode !== 'blackjack')", "if (opt.type === 'fund' && !['blackjack','craps'].includes(gameState.mode))")
      .replace("if (opt.type === 'bet') cost = amount;", "if (opt.type === 'bet' || (gameState.mode==='craps' && opt.min!=null && opt.type!=='fund')) cost = amount;")
      .replace("if (gameState.players.length < (gameState.mode==='blackjack'?1:2))", "if (gameState.players.length < (['blackjack','craps'].includes(gameState.mode)?1:2))")
      .replace('</body>', '<link rel="stylesheet" href="blackthorn-entrance.css?v=1"><script defer src="blackthorn-entrance.js?v=1"></script></body>')
      .replace('</body>',
      '<script src="royal-decks.js?v=closed-beetles"></script><script src="horse-portraits.js?v=portrait6"></script><script src="bird-flight.js?v=steady-clear"></script><link rel="stylesheet" href="scripture-deck.css?v=light-only"><script src="scripture-deck.js?v=light-only"></script><script src="beau-hunter.js?v=collections1"></script><script src="goat-backs.js?v=1"></script><link rel="stylesheet" href="tile-styles.css?v=desktop5"><script src="table-themes.js?v=1"></script><link rel="stylesheet" href="cartoon-collections.css?v=1"><script src="cartoon-collections.js?v=1"></script><script src="studio-collections.js?v=scenic-tiles"></script><script src="tile-styles.js?v=desktop5"></script><script src="galaxy-photos.js?v=1"></script><script src="deck-collections.js?v=moving-scenes"></script><link rel="stylesheet" href="christmas-decks.css?v=still-hover"><script src="christmas-decks.js?v=1"></script><script src="holiday-decks.js?v=clear-backs"></script><link rel="stylesheet" href="journey-backs.css?v=portrait2"><script src="featured-decks.js?v=upright"></script><script>for (const item of new Set([...SHOP_THEMES,...SHOP_TILES,...SHOP_CARD_BACKS,...SHOP_CARD_FACES])) item.cost *= 1000;</script><script src="player-backs.js?v=table-render1"></script><link rel="stylesheet" href="solitaire.css?v=club1"><link rel="stylesheet" href="play-design.css?v=desktop5"><script src="shop-preview.js?v=matching-racks1"></script><script src="turn-results.js?v=coin1000"></script><script src="solitaire.js?v=group-controls1"></script><script src="voice-controls.js?v=1"></script><link rel="stylesheet" href="table-games.css?v=memory2"><script src="game-drag.js?v=table-fit3"></script><script src="table-games.js?v=group-controls1"></script><link rel="stylesheet" href="specialty-cards.css?v=seat-scale"><script src="specialty-cards.js?v=group-controls1"></script><link rel="stylesheet" href="number-games.css?v=seat-scale"><script src="number-games.js?v=drag2"></script><script src="victory-scenes.js?v=award-art1"></script><link rel="stylesheet" href="table-social.css?v=reaction-overlay-fix1"><script src="table-social.js?v=human-pokes1"></script><link rel="stylesheet" href="shop-studio.css?v=desktop5"><script src="mascot-pokes.js?v=correct-motion1"></script><script src="mascot-gifts.js?v=local-seat75"></script><script src="shop-studio.js?v=owned-first1"></script><script src="catalog-copy.js?v=help-current"></script><script src="private-chat.js?v=help-current"></script><link rel="stylesheet" href="birthday.css?v=welcome1"><script src="birthday.js?v=owned-first1"></script><link rel="stylesheet" href="game-help.css?v=realistic-visits"><link rel="stylesheet" href="monopoly.css?v=illustrated-spaces"><link rel="stylesheet" href="board-look.css?v=1"><script src="board-shop.js?v=owned-first1"></script><script src="table-pieces.js?v=1"></script><script src="monopoly.js?v=pieces1"></script><link rel="stylesheet" href="life.css?v=1"><script src="life.js?v=pieces1"></script><link rel="stylesheet" href="chutes.css?v=1"><script src="chutes.js?v=craps6"></script><link rel="stylesheet" href="disc-games.css?v=3"><script src="disc-games.js?v=drag1"></script><script src="chess-engine.js?v=1"></script><script src="strategy-games.js?v=drag1"></script><link rel="stylesheet" href="yahtzee.css?v=club1"><script src="yahtzee.js?v=group-controls1"></script><link rel="stylesheet" href="scrabble.css?v=1"><script src="scrabble.js?v=live4"></script><link rel="stylesheet" href="candyland.css?v=1"><script src="candyland.js?v=cartoon-shop"></script><link rel="stylesheet" href="go.css?v=1"><script src="go.js?v=drag1"></script><link rel="stylesheet" href="craps.css?v=1"><script src="craps.js?v=1"></script><script src="game-help.js?v=bot-turn10"></script><link rel="stylesheet" href="atelier.css?v=showcase6"><script src="atelier.js?v=group-controls1"></script><script src="atelier-qwirkle.js?v=group-controls1"></script><script src="atelier-codenames.js?v=showcase6"></script><script src="atelier-ticket.js?v=group-controls1"></script><script src="atelier-blokus.js?v=showcase6"></script><script src="atelier-carcassonne.js?v=showcase6"></script><link rel="stylesheet" href="classics.css?v=drag2"><script src="classics.js?v=group-controls1"></script><link rel="stylesheet" href="family-tools.css?v=shopmenu1"><script src="coin-statement.js?v=1"></script><script src="family-tools.js?v=local-seat75"></script><script src="room-recovery.js?v=live4"></script><script src="table-motion.js?v=half-speed1"></script><link rel="stylesheet" href="easy-play.css?v=desktop5"><script src="easy-play.js?v=1"></script><script src="tile-turns.js?v=table-fit3"></script><link rel="stylesheet" href="oak-rack.css?v=classic-size6"><script src="tile-placement.js?v=desktop5"></script><script src="theme-racks.js?v=1"></script><script src="card-drag.js?v=live4"></script><script src="hand-sort.js?v=hand-sort1"></script></body>');
    if(new URLSearchParams(location.search).has('practice')){
      const data=new Map();
      window.practiceStore=data;
      window.familyProfile={read:k=>data.get(k),write:(k,v)=>data.set(k,v),writeFields:o=>Object.entries(o).forEach(([k,v])=>data.set(k,v)),flush:async()=>{}};
      const practicePage=gamePage.replace('function storageGet(key) {','function storageGet(key) { return window.practiceStore.get(key) ?? null;')
        .replace('function storageSet(key, val) {','function storageSet(key, val) { window.practiceStore.set(key,val); return;')
        .replace('function storageRemove(key) {','function storageRemove(key) { window.practiceStore.delete(key); return;');
      document.open();document.write(practicePage);document.close();return;
    }
    await openFamilyProfile(gamePage, () => deviceKey(key), entry, showLoading);
  }
  form.onsubmit = async event => {
    event.preventDefault();
    showLoading(true);
    button.disabled = true;
    try {
      const material = await crypto.subtle.importKey('raw',new TextEncoder().encode(input.value),'PBKDF2',false,['deriveKey']);
      const key = crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:bytes(salt)},material,{name:'AES-GCM',length:256},false,['decrypt']);
      await unlock(key);
    } catch (e) { showLoading(false); message.textContent = e.name === 'OperationError' ? 'Check the family access code and try again.' : e.message; }
    finally { button.disabled = false; }
  };
  button.disabled = true;
  try {
    if (localStorage.getItem('family-games-login')) {
      const key = await deviceKey();
      if (key) { await unlock(key); return; }
    }
  } catch (e) { message.textContent = e.message; }
  finally { button.disabled = false; }
  showLoading(false);
})();

