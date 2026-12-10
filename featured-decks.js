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

  function photoPack(deck, group) {
    const pack = deck + '/' + group;
    if (packs.has(pack)) return;
    packs.set(pack, true);
    window.readFamilyPhotoPack(pack).then(entries => {
      for (const [path, pair] of Object.entries(entries)) {
        const urls = pair.map(value => {
          const bytes = Uint8Array.from(atob(value), c => c.charCodeAt(0));
          return URL.createObjectURL(new Blob([bytes], {type:'image/webp'}));
        });
        setPicture(path.replace('/', '-'), ...urls);
      }
    }).catch(() => {
      packs.delete(pack);
      console.warn('Family photo artwork could not load. Reopen the shop or game to retry.');
    });
  }

  function artwork(deck, group, number) {
    const id = deck + '-' + group + '-' + number;
    if (deck === 'good-pictures' || deck === 'christmas-2010') {
      photoPack(deck, group);
    } else if (!pictures.has(id)) {
      const path = root + deck + '/' + group;
      setPicture(id, path + '-stills.svg#r' + number, path + '-' + number + '.webp');
    }
    return 'var(--fg-' + id + ', linear-gradient(135deg,#283b37,#65766b))';
  }

  const faces = new Set(['good-pictures', 'religious-symbols']);
  SHOP_CARD_FACES.push(
    {id:'good-pictures', name:'Good Pictures', cost:500},
    {id:'religious-symbols', name:'Religious Symbols', cost:500}
  );
  const previousFace = paintFace;
  paintFace = function(card, item) {
    previousFace(card, item);
    if (!faces.has(item.id)) return;
    const center = card.querySelector('.standard-card-center');
    const group = suits[card.dataset.suit];
    const number = ranks.indexOf(card.dataset.rank) + 1;
    if (!center || !group || !number) return;
    const art = document.createElement('span');
    art.className = 'rank-creature';
    art.setAttribute('role', 'img');
    art.setAttribute('aria-label', item.name + ' · ' + card.dataset.rank + card.dataset.suit);
    art.style.background = artwork(item.id, group, number) + ' center / contain no-repeat';
    center.replaceChildren(art);
  };

  const backs = new Set();
  for (const [id, name] of [['christmas-2010','Christmas 2010'], ['catholic-saints','Catholic Saints']]) {
    backs.add(id);
    SHOP_CARD_BACKS.push({id, name, cost:500, sceneCount:13,
      paintScene(card, index) { card.style.setProperty('--card-back', artwork(id, 'back', index + 1)); }
    });
  }
  const previousBack = cardBackArt;
  cardBackArt = item => backs.has(item.id) ? artwork(item.id, 'back', 1) : previousBack(item);
})();
