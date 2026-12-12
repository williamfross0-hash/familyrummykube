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
  async function unlock(key) {
    if (!window.supabase) throw Error('Sign-in could not load. Refresh the page to retry.');
    const response = await fetch('game-playerbacks.bundle.txt?v=1');
    if (!response.ok) throw Error('The game could not load. Please try again.');
    const payload = (await response.text()).match(/<script id="payload" type="application\/octet-stream">([^<]+)</);
    if (!payload) throw Error('The game could not load. Please try again.');
    const clear = await crypto.subtle.decrypt({name:'AES-GCM', iv:bytes('4ifIHkdep73bVO6g')}, key, bytes(payload[1]));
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
      .replace(/<!-- How Coins Are Earned -->[\s\S]*?(?=<!-- Table Felt Themes -->)/,
        `<section data-shop-section="overview" class="bg-emerald-900/50 border border-emerald-700/50 rounded-xl p-3">
          <h4 class="font-bold text-amber-200 mb-2">How to earn Family Coins</h4>
          <ul class="space-y-1">
            <li><strong>500</strong> starting coins for a new profile.</li>
            <li><strong>+200</strong> for claiming the daily bonus once per local calendar day.</li>
            <li><strong>+40</strong> for completing an eligible non-casino hand or round.</li>
            <li><strong>+150</strong> for winning a completed non-casino game, on top of the completion reward.</li>
            <li><strong>+500</strong> birthday gift for your first win that earns a winner celebration on your birthday or your first visit afterward each year. Save your birthdate in Shop → Profile.</li>
            <li><strong>+300</strong> at every third consecutive completed non-casino game win. A completed loss resets the streak.</li>
            <li><strong>Poker and Texas Hold’em:</strong> win the pot or a share of it.</li>
            <li><strong>Blackjack:</strong> a regular win pays 1:1 profit and a natural blackjack pays 3:2, plus the returned stake. A push returns the stake only.</li>
          </ul>
        </section>` + '\n')
      .replace('<button type="button" data-tab="modes"', `<button type="button" data-tab="about" class="help-tab-btn px-3 py-2 text-xs font-bold rounded-t-xl border-b-2 border-transparent text-emerald-300 hover:text-white">Features</button>
        <button type="button" data-tab="modes"`)
      .replace('<div id="help-panel-howto"', `<section id="help-panel-about" class="help-panel hidden space-y-3" aria-labelledby="about-family-games">
          <h3 id="about-family-games" class="font-display text-xl font-bold text-amber-200">Family Games features</h3>
          <p>Play Solitaire on your own, practice against bots, or invite family to a room. The game selector lists the supported seats for each game. Select any of the 50 games or variants and open Help. Read the numbered steps to get started. Open Full rules for scoring and special cases, or use Rules topic to switch games.</p>
          <h4>Find a game</h4>
          <p>For dominoes, try Draw Dominoes, Block Dominoes, Bergen, Chicken Foot, Mexican Train, Muggins, or Fives and Threes. For specialty decks, try Take 5, Rat-a-Tat Cat, Sleeping Queens, Sushi Go!, UNO, or Skip-Bo. Rummy Kube has four tile modes with their own opening and joker rules.</p>
          <h4>Play and talk together</h4>
          <p>Host an online room and share its invite link or room code. Chat with Everyone, one player, or a private group. Voice is shared with the online table. Use React for a quick cheer beside your seat.</p>
          <h4>Make the table yours</h4>
          <p>Open the shop to try card backs, card faces, tile styles, and table themes. Galaxy is the free default back with 52 NASA images. Under Card backs, choose Galaxy’s Try on table and use the arrows to see each image, its mission, and its NASA source.</p>
          <p>Use Design card back to pick your initials, colors, and one of 14 emblems. In Seat mascots, preview 10 troll dolls and 13 animals, and adopt a mascot for 200 Family Coins. Equip an owned mascot anytime, or choose Keep my mascot still. After a completed match with another connected player, Send a gift lets you buy them a shop item. Select Open gifts to see what arrived.</p>
          <h4>Coins and awards</h4>
          <p>Shop → Coins lists the daily bonus, completion rewards, win and streak bonuses, and casino payouts. Poker, Texas Hold’em, and Blackjack use coin wagers. Open Scrapbook to replay a medal you have earned.</p>
          <h4>Profiles and birthdays</h4>
          <p>Use the same profile address on each device for your coins, purchases, and saved settings. Under Shop → Profile, enter your optional birthdate and select Save birthdate. To remove it, clear the date and save again.</p>
          <p>A birthday greeting appears once a year when the main menu opens, on your birthday or your first visit afterward. If your browser pauses the music, select Play birthday music during the greeting.</p>
          <p>On that day, your first win in a game with a winner celebration earns you 500 Family Coins and brings out the cake. Everyone at your table sees the birthday winner’s name. Only the winner clicks the cake to make a wish. The candle goes out, the birthday tune plays, and fireworks, flowers, and confetti fill the screen for five seconds. Your birthdate stays in your profile.</p>
          <h4>After the match</h4>
          <p>When the next-game vote appears, choose Rematch, Pick another game, or Surprise me. The choices fit the current table. The host’s vote breaks ties when possible.</p>
          <p>Software Designed by Bill Ross.</p>
        </section>
        <div id="help-panel-howto"`)
      .replace("if (myToken !== joinAttemptToken || conn !== hostConn || !data) return;", "$&\n          if (data.type === 'studio_delivery') { window.receiveStudioGift(data.from,data.packet); return; } if (data.type === 'seat_reaction') { window.showRoomReaction(data.id,data.reaction); return; }")
      .replace("peer.on('connection', (conn) => {", "$& if (window.acceptPrivateChat(conn)) return;")
      .replace("const openHostConnection = (attemptNum) => {", "peer.on('connection', conn => { if (!window.acceptPrivateChat(conn)) conn.close(); }); $&")
      .replaceAll("data.voicePeerId || conn.peer || null","conn.peer || null")
      .replace("if (data.peerId) p.voicePeerId = data.peerId;", "p.voicePeerId = conn.peer;")
      .replace('<title>Family Games — Multiplayer</title>', '<title>50 Family Games 5-95</title>')
      .replace(/(<h1[^>]*>\s*)Family Games(\s*<\/h1>)/,(_,before,after)=>before+'50 Family Games 5-95'+after)
      .replace('</body>',
      '<script src="royal-decks.js?v=closed-beetles"></script><script src="horse-portraits.js?v=full-muzzles"></script><script src="bird-flight.js?v=steady-clear"></script><link rel="stylesheet" href="scripture-deck.css?v=light-only"><script src="scripture-deck.js?v=light-only"></script><script src="beau-hunter.js?v=collections1"></script><script src="goat-backs.js?v=1"></script><link rel="stylesheet" href="tile-styles.css?v=fit-all-tiles"><script src="table-themes.js?v=1"></script><script src="studio-collections.js?v=scenic-tiles"></script><script src="tile-styles.js?v=scenic-tiles"></script><script src="galaxy-photos.js?v=1"></script><script src="deck-collections.js?v=moving-scenes"></script><link rel="stylesheet" href="christmas-decks.css?v=still-hover"><script src="christmas-decks.js?v=1"></script><script src="holiday-decks.js?v=clear-backs"></script><link rel="stylesheet" href="journey-backs.css?v=portrait2"><script src="featured-decks.js?v=upright"></script><script src="player-backs.js?v=table-render1"></script><link rel="stylesheet" href="solitaire.css?v=1"><link rel="stylesheet" href="play-design.css?v=seat-scale"><script src="shop-preview.js?v=galaxy"></script><script src="turn-results.js?v=1"></script><script src="solitaire.js?v=2"></script><script src="voice-controls.js?v=1"></script><link rel="stylesheet" href="table-games.css?v=seven-new"><script src="table-games.js?v=seven-new"></script><link rel="stylesheet" href="specialty-cards.css?v=seat-scale"><script src="specialty-cards.js?v=help-current"></script><link rel="stylesheet" href="number-games.css?v=seat-scale"><script src="number-games.js?v=help-current"></script><script src="victory-scenes.js?v=lantern-summit"></script><link rel="stylesheet" href="table-social.css?v=1"><script src="table-social.js?v=1"></script><link rel="stylesheet" href="shop-studio.css?v=seat-clearance"><script src="shop-studio.js?v=table-render1"></script><script src="catalog-copy.js?v=help-current"></script><script src="private-chat.js?v=help-current"></script><link rel="stylesheet" href="birthday.css?v=welcome1"><script src="birthday.js?v=welcome1"></script><link rel="stylesheet" href="game-help.css?v=1"><script src="game-help.js?v=1"></script></body>');
    await openFamilyProfile(gamePage, () => deviceKey(key), entry, showLoading);
  }
  form.onsubmit = async event => {
    event.preventDefault();
    showLoading(true);
    button.disabled = true;
    try {
      const material = await crypto.subtle.importKey('raw',new TextEncoder().encode(input.value),'PBKDF2',false,['deriveKey']);
      const key = await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:bytes(salt)},material,{name:'AES-GCM',length:256},false,['decrypt']);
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
