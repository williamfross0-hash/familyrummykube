// Each face follows the printed rank and suit; the table supplies a public position for each back.
(() => {
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const suits = {'♣':'clubs', '♦':'diamonds', '♥':'hearts', '♠':'spades'};
  const root = 'deck-art/featured/';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const styles = document.documentElement.style;
  const packs = new Map();
  const pictures = new Map();

  function setPicture(id, still, animated) {
    pictures.set(id, [still, animated]);
    styles.setProperty('--fg-' + id, 'url("' + (reduced.matches ? still : animated) + '")');
  }
  reduced.addEventListener('change', () => {
    for (const [id, urls] of pictures) setPicture(id, ...urls);
  });

  // Ellipses in the 250 × 350 Journey photographs, wholly inside visible water.
  const waterRegions = {
    'good-pictures-clubs-1':[50,70,35,18], 'good-pictures-clubs-11':[180,275,43,24],
    'good-pictures-spades-1':[145,291,55,22], 'good-pictures-spades-2':[125,290,64,23],
    'good-pictures-spades-5':[182,239,29,12], 'good-pictures-spades-8':[109,247,49,18],
    'good-pictures-spades-10':[95,194,30,10], 'good-pictures-hearts-1':[133,274,48,24],
    'good-pictures-hearts-13':[114,284,58,19]
  };
  function waterReflection(still, [x,y,rx,ry]) {
    const bands = [];
    for (let i=0;i<8;i++) {
      const top = y-ry+i*ry/4, height = ry/4;
      bands.push(`<svg y="${top}" width="250" height="${height}" viewBox="0 ${top} 250 ${height}" overflow="hidden"><use href="#photo" class="ripple" style="animation-delay:-${i*.32}s"/></svg>`);
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350">
      <style>.ripple{animation:ripple 2s ease-in-out infinite alternate}@keyframes ripple{from{transform:translateX(-1.8px)}to{transform:translateX(1.8px)}}</style>
      <defs><image id="photo" width="250" height="350" href="data:image/webp;base64,${still}"/>
      <radialGradient id="fade"><stop offset=".55" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
      <mask id="water"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#fade)"/></mask></defs>
      <use href="#photo"/><g mask="url(#water)">${bands.join('')}</g></svg>`;
    return URL.createObjectURL(new Blob([svg], {type:'image/svg+xml'}));
  }

  function photoPack(pack) {
    if (packs.has(pack)) return;
    packs.set(pack, true);
    window.readFamilyPhotoPack(pack).then(entries => {
      for (const [path, pair] of Object.entries(entries)) {
        const id = path.replace('/', '-');
        const still = pair[0];
        const bytes = Uint8Array.from(atob(still), c => c.charCodeAt(0));
        const stillUrl = URL.createObjectURL(new Blob([bytes], {type:'image/webp'}));
        const region = waterRegions[id];
        setPicture(id, stillUrl, region ? waterReflection(still, region) : stillUrl);
      }
    }).catch(() => {
      packs.delete(pack);
      console.warn('Family photo artwork could not load. Reopen the shop or game to retry.');
    });
  }

  function artwork(deck, group, number) {
    const id = deck + '-' + group + '-' + number;
    if (deck === 'good-pictures' || deck === 'christmas-2010') {
      const file = deck === 'good-pictures' ? 'framed-'+group+'-'+String(number).padStart(2,'0') : group;
      photoPack(deck+'/'+file);
    } else if (!pictures.has(id)) {
      const path = root + deck + '/' + group;
      const still = path + '-stills.svg#r' + number;
      if (deck === 'catholic-saints') {
        const portraits = path + '-stills.svg?v=halo';
        setPicture(id, portraits+'#r'+number, portraits+'#lit'+number);
      } else {
        setPicture(id, still, still);
      }
    }
    return 'var(--fg-' + id + ', linear-gradient(135deg,#283b37,#65766b))';
  }

  SHOP_CARD_FACES.push({id:'religious-symbols', name:'Religious Symbols', cost:500});
  const previousFace = paintFace;
  paintFace = function(card, item) {
    previousFace(card, item);
    if (item.id !== 'religious-symbols') return;
    const center = card.querySelector('.standard-card-center');
    const group = suits[card.dataset.suit];
    const number = ranks.indexOf(card.dataset.rank) + 1;
    if (!center || !group || !number) return;
    const art = document.createElement('span');
    art.className = 'rank-creature';
    art.dataset.motion = 'highlight';
    art.setAttribute('role', 'img');
    art.setAttribute('aria-label', item.name + ' · ' + card.dataset.rank + card.dataset.suit);
    art.style.background = artwork(item.id, group, number) + ' center / contain no-repeat';
    center.replaceChildren(art);
  };

  const journeyGroups = ['clubs', 'spades', 'diamonds', 'hearts'];
  function backArtwork(id, index) {
    if (id === 'a-journey') {
      const group = journeyGroups[index % journeyGroups.length];
      const photo = artwork('good-pictures', group, Math.floor(index / journeyGroups.length) + 1);
      return 'url("deck-art/featured/journey-frames.svg#r'+(index+1)+'"), '+photo;
    }
    return artwork(id, 'back', index + 1);
  }

  const familyChristmas = 'christmas-2010';
  const backs = new Set();
  for (const [id, name, sceneCount] of [
    ['a-journey', 'A Journey', 52],
    ['christmas-2010', 'Family Christmas', 13],
    ['catholic-saints', 'Catholic Saints', 13]
  ]) {
    backs.add(id);
    SHOP_CARD_BACKS.push({id, name, cost:id === familyChristmas ? 0 : 500, sceneCount,
      paintScene(card, index) { card.style.setProperty('--card-back', backArtwork(id, index)); }
    });
  }
  const previousBack = cardBackArt;
  cardBackArt = item => backs.has(item.id) ? backArtwork(item.id, 0) : previousBack(item);

  function transferJourney(saved) {
    if (!saved.ownedCardFaces?.includes('good-pictures')) return saved;
    saved.ownedCardFaces = saved.ownedCardFaces.filter(id => id !== 'good-pictures');
    if (!saved.ownedCardBacks.includes('a-journey')) saved.ownedCardBacks.push('a-journey');
    if (saved.equippedCardFace === 'good-pictures') {
      saved.equippedCardFace = 'classic';
      if (saved.equippedCardBack === 'crosshatch') saved.equippedCardBack = 'a-journey';
    }
    return saved;
  }
  // Family Christmas is a permanent entitlement, not a shop transaction.
  // Grant only ownership: leave the balance, ledger and equipped design untouched.
  function grantFamilyChristmas(saved) {
    if (!Array.isArray(saved.ownedCardBacks)) saved.ownedCardBacks = ['crosshatch'];
    if (!saved.ownedCardBacks.includes(familyChristmas)) saved.ownedCardBacks.push(familyChristmas);
    return saved;
  }
  const previousMigration = migrateCreatureFaces;
  migrateCreatureFaces = saved => grantFamilyChristmas(transferJourney(previousMigration(saved)));

  // Reloads (including restore, reset, and guest/local wallets) cannot revoke the grant.
  const previousLoadWallet = loadWallet;
  loadWallet = (...args) => grantFamilyChristmas(previousLoadWallet(...args));

  const needsSave = !wallet.ownedCardBacks?.includes(familyChristmas)
    || wallet.ownedCardFaces?.includes('good-pictures');
  grantFamilyChristmas(transferJourney(wallet));
  if (needsSave) saveWallet();

  // Keep owned backs before offers so free/equippable designs are easy to find.
  // The preview extension also reads this catalog in row order.
  const previousShop = renderShopModal;
  renderShopModal = function(...args) {
    grantFamilyChristmas(wallet);
    const owned = new Set(wallet.ownedCardBacks);
    SHOP_CARD_BACKS.sort((a,b) => Number(owned.has(b.id)) - Number(owned.has(a.id)));
    return previousShop.apply(this,args);
  };
})();
