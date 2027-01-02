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
  async function legacyPack() {
    const response = await fetch('game-playerbacks.bundle.txt?v=78c46ddfdc34');
    if (!response.ok) throw Error('The game could not load. Please try again.');
    const payload = (await response.text()).match(/<script id="payload" type="application\/octet-stream">([^<]+)</);
    if (!payload) throw Error('The game could not load. Please try again.');
    return {iv:bytes('eWVuh92mMfleZjT2'), data:bytes(payload[1])};
  }
  async function loadPack() {
    if (typeof DecompressionStream === 'function') {
      try {
        // Same game document, gzipped before encryption. The first 12 bytes are its IV.
        const response = await fetch('game-core-78c46ddfdc34.bin', {cache:'force-cache', integrity:'sha256-eMRt39w0ob099p5QUcZWmynRrTxHX+z7OEsRiXOhkBo='});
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
    // Wordverse solo-only correction: the verified core's ordinary Start gate hardcodes 2 seats.
    // Change this exact single guard after the normal legitimate unlock, or fail closed.
    const wordverseCoreSource = new TextDecoder().decode(clear);
    const wordverseGateOld = "if (gameState.players.length < (['blackjack','craps'].includes(gameState.mode)?1:2)) {";
    const wordverseGateNew = "const wordverseSoloMode = [\"wordverse-astrocross\",\"wordverse-letter-compass\",\"wordverse-theme-trails\",\"wordverse-letter-foundry\",\"wordverse-word-path\"].includes(gameState.mode);\n      if (wordverseSoloMode && (!isOfflineMode || gameState.players.length !== 1 || gameState.players[0]?.id !== myPlayerId || gameState.players[0]?.isBot)) {\n        showToast('This word game is for one player. Start an offline solo game from Home.', 'warn');\n        return;\n      }\n      if (gameState.players.length < ((['blackjack','craps','jigsaw'].includes(gameState.mode)||wordverseSoloMode)?1:2)) {";
    // Scope the exact correction to the verified function prefix, not any identical guard elsewhere.
    // Allow only document CRLF/LF equivalence. No broader fallback or gate bypass.
    const wordverseStartPrefix = "function startNewRound() { if (window.deferEditionStart?.(gameState)) return;\n      if (gameState?.tableWait) return;\n      if (!isHost || !gameState) return;\n      if (gameState.players.length < (['blackjack','craps'].includes(gameState.mode)?1:2)) {";
    const wordverseSourceLF = wordverseCoreSource.replace(/\r\n/g, '\n');
    const wordversePrefixCount = wordverseSourceLF.split(wordverseStartPrefix).length - 1;
    if (wordversePrefixCount !== 1) throw Error('Wordverse solo core version is not qualified.');
    let wordverseRawPrefix=wordverseStartPrefix;
    if (!wordverseCoreSource.includes(wordverseRawPrefix)) wordverseRawPrefix=wordverseStartPrefix.replace(/\n/g,'\r\n');
    if (wordverseCoreSource.split(wordverseRawPrefix).length !== 2) throw Error('Wordverse solo core version is not qualified.');
    const wordversePatchedPrefix=wordverseRawPrefix.replace(wordverseGateOld,wordverseGateNew.replace(/\n/g,wordverseRawPrefix.includes('\r\n')?'\r\n':'\n'));
    const gamePage = wordverseCoreSource.replace(wordverseRawPrefix,wordversePatchedPrefix)
      .replace('<div id="modal-round-end"', '<style id="round-end-leave446-style">#modal-round-end > div{max-height:calc(100dvh - 2rem);overflow-y:auto;overscroll-behavior:contain}#btn-leave-round-end{min-height:44px;width:100%;flex-shrink:0}</style><div id="modal-round-end"')
      .replace('<p id="round-end-wait-msg"', '<button id="btn-leave-round-end" type="button" class="w-full py-2 rounded-xl bg-rose-900/75 hover:bg-rose-800 text-rose-100 font-bold text-sm transition">Leave Game</button><p id="round-end-wait-msg"')
      .replace("$('btn-leave-game').addEventListener('click', leaveRoom);", "$('btn-leave-game').addEventListener('click', leaveRoom); $('btn-leave-round-end').addEventListener('click', leaveRoom);")
      .replace('Create a Table', 'Start Game')
      .replace('<button type="button" data-tab="modes"', `<button type="button" data-tab="about" class="help-tab-btn px-3 py-2 text-xs font-bold rounded-t-xl border-b-2 border-transparent text-emerald-300 hover:text-white">Features</button>
        <button type="button" data-tab="guide" class="help-tab-btn px-3 py-2 text-xs font-bold rounded-t-xl border-b-2 border-transparent text-emerald-300 hover:text-white">Illustrated Player Guide (PDF)</button>
        <button type="button" data-tab="modes"`)
      .replace('<div id="help-panel-howto"', `<section id="help-panel-about" class="help-panel hidden space-y-3" aria-labelledby="about-family-games">
          <h3 id="about-family-games" class="font-display text-xl font-bold text-amber-200">Family Games features</h3>
          <p>The game selector lists 81 entries, including five solo Wordverse modes and The Lantern Chronicles. Play on your own, practice against bots, or invite family to a room. The game selector lists the supported seats for each game. Select a game or variant and open Help. Read the numbered steps to get started. Open Full rules for scoring and special cases, or use Rules topic to switch games.</p>
          <h4>Find a game</h4>
          <p>For dominoes, try Draw Dominoes, Block Dominoes, Bergen, Chicken Foot, Mexican Train, Muggins, or Fives and Threes. For specialty decks, try Take 5, Rat-a-Tat Cat, Sleeping Queens, Sushi Go!, UNO, or Skip-Bo. Rummy Kube has four tile modes with their own opening and joker rules. </p><h4>Arrange your table</h4><p>In Rummy Kube, you can arrange your own rack at any time, leaving gaps anywhere along it. New draws fill the leftmost space. Tap tiles to select them, then hold a selected tile to move the selection. Hold a tile in a run or group to move that set. On your turn, drop on open felt to place tiles there. Return original tabletop tiles to legal sets before End Turn. Legal sets stay put and count.</p><p>Extra rack rows use the gold arrows or scrollbar on the right. The rack and playing area stay in place. If the tabletop fills up, scroll it or use its arrows to reach other sets. The table and tile size stay fixed during play. The rack and table use the same tile size. HD and larger desktop screens use the same size in CSS pixels. The layout fits again when you resize or rotate the screen. Drag a player’s name or rack-count icon to move both together. This works for your own status and opponents. Double-click either part to reset its position. Your placements are visible only on your screen.</p><h4>Watch a turn</h4><p>The active player’s name lights up on each player’s table, including when a bot takes its turn. Games and phases with no single active player, such as Jigsaw Puzzles, have no turn highlight. Staged cards and letters can return to a hand before confirmation. Private choices stay hidden.</p><h4>Browse the Shop</h4><p>Items appear in alphabetical order for your profile. Previews resize with your screen.</p>
          <h4>Mahjong</h4><p>Select Mahjong for four seats. Add bots to fill vacancies, and open Help for the Family rules. Shop offers five still and five animated table themes.</p><h4>Jigsaw Puzzles</h4><p>Assemble a scenic photo in 250 interlocking pieces. Play alone or with up to seven others. The browser that chooses the picture cycles through all 50 before repeating. Select Fit to find scattered pieces, Pan to move the view, and Reference to see the picture. When all pieces join, the host selects Finish puzzle, including in Solo.</p><h4>Find and practice a game</h4>
          <p>Choose Find a game on Home or in the lobby. Filter by players, estimated time and learning curve. In the lobby each person can change their vote. The host selects Choose to set the game.</p>
          <p>Choose Show me how, then Open practice table. Practice uses a separate wallet. Go includes a capture exercise and Cribbage lets you try a discard.</p>
          <h4>Recover a room</h4><p>If the host disconnects, keep the other browsers open. Automatic recovery needs the standby guest and another connected guest, or a sole guest trusted by the host before opening the room. That trusted guest can access the private game state. The returning player uses the original browser and Rejoin last room. Leaving deliberately as host closes the room.</p>
          <h4>Read your coin statement</h4><p>Open Shop → Coins → Coin statement. Read the latest entry first. Each entry shows the date, reason, amount and resulting balance. Up to 150 recent transactions are kept.</p>
          <h4>Play and talk together</h4>
          <p>Host an online room and share its invite link or room code. Chat with Everyone, one player, or a private group. Voice is shared with the online table. During play, use Peek or Poke with one human opponent or all of them. Every human player starts with the free Smiley mascot. Your first adopted mascot replaces it; unequip all purchased mascots to restore Smiley. The Mascots button cycles through All, Visits only, and Blocked. You can still send visits. See the mascot controls below.</p>
          <div id="about-mascot-help"></div>
          <h4>Make the table yours</h4>
          <p>Each category lists your items by name, including equipped designs. Open a game’s sets tab in the shop and select Try on table to preview its board and pieces. Use Previous and Next to compare sets. Each optional set costs 300,000 coins and applies only to your view. Open the shop to try card backs, card faces, tile styles, and table themes. Galaxy is the free default back with 52 NASA images. Under Card backs, choose Galaxy’s Try on table and use the arrows to see each image, its mission, and its NASA source.</p>
          <p>Use Design card back to pick your initials, colors, and one of 19 emblems. In Seat mascots, preview 10 troll dolls, 13 animals, and 5 cartoon characters.</p>
          <h4>Animated card backs and faces</h4>
          <p>Visual Illusions has 13 looping card backs. Preview each one and equip your favorite in Shop → Card backs. On supported animated face decks, mobile characters keep their original portrait size as they walk, fly, swim, hop or float to another face-up card in the same set. They can enter from the opposite edge of a card whose own artwork stays still. Multiple characters can share a card, and some cards may be empty. Only visible eligible faces draw the animation. Private faces stay hidden. Use the motion setting or device reduced-motion preference for still artwork.</p>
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
          <p>Use the clickable index to find your game. Pages 86–87 cover Peek, all 13 Pokes and incoming mascot settings. Page 93 covers Mahjong, page 94 covers Jigsaw Puzzles, and page 95 covers animated backs and wandering face cards. See pages 91–92 for The Lantern Chronicles.</p><p><a style="text-decoration:underline" href="https://lantern-chronicles-family-games.precision-co-1669.chatgpt.site/guide.html#truth" target="_blank" rel="noopener">Open the Lantern field guide and first case</a></p>
          <div style="display:flex;gap:.65rem;flex-wrap:wrap">
            <a id="guide-open" href="Family-Games-Illustrated-Player-Guide.pdf?v=docs-fixed-table5" target="_blank" rel="noopener" style="border-radius:.7rem;background:#f6d686;color:#14392f;padding:.6rem 1rem;font-weight:700">Open PDF in new tab ↗</a>
            <a href="Family-Games-Illustrated-Player-Guide.pdf?v=docs-fixed-table5" download="Family-Games-Illustrated-Player-Guide.pdf" style="border-radius:.7rem;border:1px solid #b8d9cd;color:#f8f5df;padding:.6rem 1rem;font-weight:700">Download PDF</a>
            <a href="Family-Games-Documentation.zip?v=docs-fixed-table5" download style="padding:.6rem 1rem;text-decoration:underline">Download documentation ZIP</a>
            <a href="QUICK-START.md" target="_blank" rel="noopener" style="padding:.6rem 1rem;text-decoration:underline">Quick start</a>
            <a href="FAQ.md" target="_blank" rel="noopener" style="padding:.6rem 1rem;text-decoration:underline">FAQ</a>
          </div>
        </section>
        <div id="help-panel-howto"`)
      .replace('</body>', '<link rel="stylesheet" href="blackthorn-entrance.css?v=1"><script defer src="blackthorn-entrance.js?v=1"></script></body>')
      .replace('</body>',
      '<script src="menu-order.js?v=alphabetical1"></script><script src="royal-decks.js?v=creature-flight9"></script><script src="bird-flight.js?v=creature-flight9"></script><link rel="stylesheet" href="scripture-deck.css?v=rig56-scripture-visibility"><script src="scripture-deck.js?v=rig56-scripture-visibility"></script><script src="beau-hunter.js?v=collections1"></script><script src="goat-backs.js?v=1"></script><link rel="stylesheet" href="tile-styles.css?v=desktop5-chicken-min1-portrait-rail1-tile584-hud628"><script src="table-themes.js?v=1"></script><link rel="stylesheet" href="cartoon-collections.css?v=purpose1"><script src="cartoon-collections.js?v=1"></script><script src="studio-collections.js?v=rig157-frog-statics"></script><script src="tile-styles.js?v=strict-table-fit1-chicken-min1"></script><script src="galaxy-photos.js?v=1"></script><script src="deck-collections.js?v=rig46-static-orchid-illusion7"></script><link rel="stylesheet" href="christmas-decks.css?v=lean2"><script src="christmas-decks.js?v=1"></script><script src="holiday-decks.js?v=rig92-holiday-repairs"></script><link rel="stylesheet" href="journey-backs.css?v=portrait2"><script src="featured-decks.js?v=rig48-christmas"></script><link rel="stylesheet" href="curious-portraits.css?v=curious4"><script src="curious-portraits.js?v=rig55-lifecycle"></script><script src="living-set-motion.js?v=rig158-frog-path-release686-wander2"></script><script src="legacy-back-gate.js?v=rig139-cross-mode-poster-illusion7"></script><script>for (const item of new Set([...SHOP_THEMES,...SHOP_TILES,...SHOP_CARD_BACKS,...SHOP_CARD_FACES])) item.cost *= 1000;</script><script src="player-backs.js?v=rig57-legacy-poster"></script><link rel="stylesheet" href="solitaire.css?v=landscape2-sol629"><link rel="stylesheet" href="play-design.css?v=cribbage-layout8-rig53-route-fit-cribbage-roster1"><script src="shop-preview.js?v=rig57-legacy-poster-alphabetical1"></script><script src="turn-results.js?v=turn-handoff1-cue397"></script><script src="solitaire.js?v=group-controls1"></script><script src="voice-controls.js?v=1"></script><link rel="stylesheet" href="table-games.css?v=spades-compact2-legacy-piles2-sequence-publiccards1-numberv7"><script src="drag-preview.js?v=rummy-preview-only2"></script><script src="game-drag.js?v=table-fit3-full-desktop2-table-outline1-chickenpanv5"></script><script src="table-games.js?v=public-piles1-legacy-piles2-sequence-publiccards1-warm630"></script><link rel="stylesheet" href="wordverse-tabletop.css?v=layout480"><script src="wordverse-tabletop.js?v=layout476"></script><link rel="stylesheet" href="specialty-cards.css?v=uno-compact4-roster-size1-compact-landscape1"><script src="specialty-cards.js?v=group-controls1-status4"></script><link rel="stylesheet" href="number-games.css?v=seat-scale"><script src="number-games.js?v=drag2-status4"></script><script src="victory-scenes.js?v=award-art1"></script><link rel="stylesheet" href="table-social.css?v=reaction-overlay-fix1"><script src="table-social.js?v=house-peeks1-compact561-size563-winner573-mascot-incoming1-alphabetical1-mirror3"></script><link rel="stylesheet" href="shop-studio.css?v=distance-gaits8-mascot-table-hotfix1-left-roster1-circus1-equal-seats1-rocket569-winner573-mascot-incoming1-mirror3"><script src="mascot-pokes.js?v=rig48-visit-size-circus-roll1-speech554-size563-face564-arrive565-ranged568-rocket569-photo570-reaction571-yoyo572-winner573-boop575-mount575b-rigid576-drop577-ufo578-stage579-release686-mirror3"></script><script src="mascot-gifts.js?v=local-seat75"></script><script src="shop-studio.js?v=distance-gaits8-mascot-table-hotfix1-mascot-double1-equal-seats1-smiley-original1-classic-size1-status4-compact561-size563-rocket569-winner573-mascot-incoming1-alphabetical1-mirror3"></script><script src="catalog-copy.js?v=help-current"></script><script src="private-chat.js?v=help-current-alphabetical1"></script><link rel="stylesheet" href="birthday.css?v=welcome1"><script src="birthday.js?v=owned-first1"></script><link rel="stylesheet" href="game-help.css?v=realistic-visits-help637"><link rel="stylesheet" href="monopoly.css?v=illustrated-spaces-estate-picker1"><link rel="stylesheet" href="board-look.css?v=native-pieces1"><script src="board-shop.js?v=shop-preview2-mahjong1-alphabetical1"></script><script src="memory-sets.js?v=2"></script><script src="table-pieces.js?v=turn-handoff1-physical"></script><script src="shared-board.js?v=left-rail1"></script><script src="monopoly.js?v=turn-handoff1-cash-sheet8-physical"></script><link rel="stylesheet" href="life.css?v=1"><script src="life.js?v=life-photo2-cash-sheet7"></script><link rel="stylesheet" href="chutes.css?v=large-pieces2"><script src="chutes.js?v=turn-handoff1"></script><link rel="stylesheet" href="disc-games.css?v=native-pieces1"><script src="disc-games.js?v=reversi-material3"></script><script src="chess-engine.js?v=1"></script><script src="strategy-games.js?v=aligned-checkerboard1-coordinates1"></script><link rel="stylesheet" href="yahtzee.css?v=club1-status4-seat-turn2"><script src="yahtzee.js?v=turn-handoff1-status4-physical-alphabetical1"></script><link rel="stylesheet" href="scrabble.css?v=1"><script src="scrabble.js?v=physical-inventory2"></script><link rel="stylesheet" href="candyland.css?v=1"><script src="candyland.js?v=public-piles2"></script><link rel="stylesheet" href="go.css?v=captured-stones1"><script src="go.js?v=captured-stones1"></script><link rel="stylesheet" href="craps.css?v=compact-dock1"><script src="craps.js?v=local-seat-order1-craps-alphabetical1"></script><script src="game-help.js?v=fixed-table5-draft-links2-rack-anyturn3-rack-spatial1-distance-gaits8-winner573-free-tiles1-open-yellow1-open-yellow1-open-yellow1-mascot-docs-review1-rummy-fixed1"></script><link rel="stylesheet" href="atelier.css?v=codenames-layout1"><script src="atelier.js?v=codenames-layout1-status4-alphabetical1"></script><script src="atelier-qwirkle.js?v=group-controls1-fit413b"></script><script src="atelier-codenames.js?v=codenames-layout1"></script><script src="atelier-ticket.js?v=group-controls1-keep380"></script><script src="atelier-blokus.js?v=showcase6"></script><script src="atelier-carcassonne.js?v=showcase6"></script><link rel="stylesheet" href="classics.css?v=house-peeks1"><script src="classics.js?v=house-peeks1-physical-sorry596-azul597-alphabetical1"></script><link rel="stylesheet" href="mahjong.css?v=3-seat-turn2"><script src="mahjong-rules.js?v=1"></script><script src="mahjong.js?v=2-seat-turn2"></script><link rel="stylesheet" href="family-tools.css?v=shopmenu1"><script src="coin-statement.js?v=house-peeks1"></script><script src="family-tools.js?v=rig48-christmas-finder673-docs-face-size2-alphabetical1"></script><script src="room-recovery.js?v=live4"></script><link rel="stylesheet" href="durak.css?v=compact-phone11"><script src="public-table-cards.js?v=2"></script><script src="durak.js?v=shared-faces1"></script><link rel="stylesheet" href="euchre.css?v=stable-dock1"><script src="euchre.js?v=ranked-tricks1"></script><link rel="stylesheet" href="gin-layout.css?v=3"><script src="gin-layout.js?v=2"></script><link rel="stylesheet" href="golf-layout.css?v=8"><script src="golf-layout.js?v=3"></script><link rel="stylesheet" href="hearts-layout.css?v=6"><script src="hearts-layout.js?v=2"></script><link rel="stylesheet" href="ranked-tricks.css?v=1"><script src="ranked-tricks.js?v=1"></script><link rel="stylesheet" href="public-piles.css?v=2"><script src="public-piles.js?v=spades-captures1"></script><script src="table-motion.js?v=ranked-tricks1-free-layout1-open-yellow1"></script><link rel="stylesheet" href="easy-play.css?v=lean1"><script src="easy-play.js?v=chat-label2-tile-yellow1"></script><script src="tile-layout.js?v=free-draft3-draft-links2-1"></script><script src="tile-turns.js?v=free-draft3-draft-links2-human-pace1-free-layout1"></script><link rel="stylesheet" href="oak-rack.css?v=draft-links2-lean1-equal-seats1-table-outline1-free-layout1-open-yellow1-spatial1-rack-anyturn3-rummy-fixed1"><script src="tile-placement.js?v=rummy-preview-only2-fixed-table5-rack-window4-free-draft3-draft-links2-undo-order1-adjacent-group1-equal-seats1-free-layout1-open-yellow1-spatial1-rack-anyturn3-rummy-fixed1"></script><script src="theme-racks.js?v=1"></script><script src="card-drag.js?v=golf-drawn1"></script><script src="hand-sort.js?v=hand-sort1-empty623-ticket673"></script><link rel="stylesheet" href="shared-board.css?v=native-pieces1"><link rel="stylesheet" href="stable-controls.css?v=status-readable1-dock582-queens587-phone589-qw595-code598-hud599-board600-fleet601-hud602-strategy603-disc604-fit605-pick606-grid607-sort608-pin609-trick610-bid611-sort612-hand613-suit614-peg615-hud616-meld617-hud618-deck619-fit620-dom621-dom622-fit623-map632-pile635-foot636-online669"><link rel="stylesheet" href="board-left-layout.css?v=life-compact19-responsive-rails1"><link rel="stylesheet" href="active-turn.css?v=4"><link rel="stylesheet" href="menu-themes.css?v=menu-palette3-coins-fit3-coins638-home639"><script src="menu-themes.js?v=menu-palette3-coins-fit3-coins638-home639-alphabetical1"></script><link rel="stylesheet" href="display-fit.css?v=3"><script src="display-fit.js?v=3"></script><link rel="stylesheet" href="table-transparency.css?v=7-seat-turn2"><link rel="stylesheet" href="status-content-center.css?v=5-uno-portrait1"><script src="status-drag.js?v=9-native-zoom-reset1-menu-null1-seat-turn2-rummy-fixed1"></script><link rel="stylesheet" href="cash-status-compact.css?v=9"><script src="cash-action-sheet.js?v=8"></script><script src="skipbo-fit.js?v=4-landscape"></script><link rel="stylesheet" href="yahtzee-compact-v11.css?v=1"><link rel="stylesheet" href="thirtyone-round-end-compact-v3.css?v=1"><link rel="stylesheet" href="ticket-desktop.css?v=561"><link rel="stylesheet" href="sequence-narrow-desktop-rail.css?v=410b"><link rel="stylesheet" href="status-turn-hotfix.css?v=1-seat-turn2"><script src="status-turn-hotfix.js?v=3-active-visible1-heading1-seat-turn5"></script></body>');
    const jigsawPage = gamePage.replace('</body>','<link rel="stylesheet" href="wander-face.css?v=2"><script src="wander-face-art.js?v=13"></script><script src="wander-face.js?v=6-idle1"></script><link rel="stylesheet" href="jigsaw.css?v=250b"><script src="jigsaw-photos.js?v=250b"></script><script src="jigsaw-engine.js?v=250b"></script><script src="jigsaw-table.js?v=250b-visible1"></script><script src="jigsaw-family.js?v=250b-docs-face-size2"></script></body>');
    if(new URLSearchParams(location.search).has('practice')){
      const data=new Map();
      window.practiceStore=data;
      window.familyProfile={read:k=>data.get(k),write:(k,v)=>data.set(k,v),writeFields:o=>Object.entries(o).forEach(([k,v])=>data.set(k,v)),flush:async()=>{}};
      const practicePage=jigsawPage.replace('function storageGet(key) {','function storageGet(key) { return window.practiceStore.get(key) ?? null;')
        .replace('function storageSet(key, val) {','function storageSet(key, val) { window.practiceStore.set(key,val); return;')
        .replace('function storageRemove(key) {','function storageRemove(key) { window.practiceStore.delete(key); return;');
      document.open();document.write(practicePage);document.close();return;
    }
    await openFamilyProfile(jigsawPage, () => deviceKey(key), entry, showLoading);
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
