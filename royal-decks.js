// The normal card and shop renderers both use the rankArt catalog.
(() => {
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function withMotionPreference(url) {
    return reducedMotion.matches ? url + '#still' : url;
  }
  reducedMotion.addEventListener('change', () => {
    for (const image of document.querySelectorAll('img.rank-creature')) {
      const url = image.getAttribute('src')?.split('#')[0];
      if (/^deck-art\/(birds|butterflies|dragons)\/.*\.svg$/.test(url)) image.src = withMotionPreference(url);
    }
  });
  function install(id, title, directory, portraits) {
    const index = SHOP_CARD_FACES.findIndex(item => item.id === id);
    if (index < 0) return;
    const previous = SHOP_CARD_FACES[index];
    const useStillPortrait = directory === 'horses';
    const rankArt = Object.fromEntries(ranks.map((rank, i) => [rank, {
      name: portraits[i],
      motion: useStillPortrait ? 'highlight' : 'portrait',
      get picture() {
        if (directory === 'birds' || directory === 'butterflies') return withMotionPreference('deck-art/' + directory + '/' + rank + '.svg');
        if (directory === 'dragons') return withMotionPreference('deck-art/dragons/' + rank + '-fire.svg');
        const suffix = directory === 'insects' || useStillPortrait || reducedMotion.matches ? '-still' : '';
        return 'deck-art/' + directory + '/' + rank + suffix + '.webp';
      }
    }]));
    SHOP_CARD_FACES[index] = { id, name: title, cost: previous.cost, rankArt };
  }
  install("golden-sunflower", "Equestrian Portraits", "horses", ["Friesian", "Arabian", "Thoroughbred", "Palomino", "Appaloosa", "Andalusian", "Norwegian Fjord", "Pinto", "Red Roan", "Lipizzaner", "Buckskin Mustang", "Icelandic Pony", "Shire"]);
  install("dragons", "Mythic Dragons", "dragons", [
    "Obsidian Ramhorn", "Copper Dune Drake", "Glacier Crown", "Emerald Hart",
    "Garnet Caldera", "Pearl Plume", "Amethyst Viper", "Tidal Sea Drake",
    "Sandstone Trident", "Silver Razorcrest", "Ironjaw", "Golden Sunmane", "Crimson Elder"
  ]);
  install("butterfly-collection", "Butterfly Collection", "butterflies", [
    "Monarch", "Blue Morpho", "Tiger Swallowtail", "Red Lacewing", "Emerald Swallowtail",
    "European Peacock", "Painted Lady", "Black Swallowtail", "Small Copper", "Glasswing",
    "Red Admiral", "Malachite", "Zebra Longwing"
  ]);
  install("gilded-star", "Bird Collection", "birds", [
    "Northern Cardinal", "Blue Jay", "Snowy Owl", "Ruby-throated Hummingbird", "Bald Eagle",
    "Barn Swallow", "Atlantic Puffin", "Scarlet Macaw", "Mallard", "American Kestrel",
    "Common Kingfisher", "White Dove", "Great Blue Heron"
  ]);
  install("monarch", "Insect Collection", "insects", [
    "Monarch Butterfly", "Carpenter Ant", "Honeybee", "Field Cricket", "Lady Beetle",
    "Housefly", "Mosquito", "Cockroach", "Emerald Scarab", "Luna Moth", "Dragonfly",
    "Praying Mantis", "Firefly"
  ]);

  const paintPortrait = paintFace;
  paintFace = function(card, item) {
    paintPortrait(card, item);
    if (item.id !== 'monarch') return;
    const portrait = card.querySelector('.rank-creature');
    if (!portrait) return;
    const track = document.createElement('span');
    track.className = 'insect-track';
    const suit = '♣♦♥♠'.indexOf(card.dataset.suit);
    const cardIndex = suit * ranks.length + ranks.indexOf(card.dataset.rank);
    // A stride coprime to 52 spreads adjacent ranks across distinct phases.
    const phase = (cardIndex * 19) % 52;
    track.style.setProperty('--walk-phase', String(phase / 52));
    track.classList.toggle('walk-left', cardIndex % 2 === 1);
    const picture = document.createElement('picture');
    const moving = document.createElement('source');
    moving.media = '(prefers-reduced-motion: no-preference)';
    moving.srcset = 'deck-art/insects/' + card.dataset.rank + '.webp';
    portrait.replaceWith(track);
    picture.append(moving, portrait);
    const incoming = picture.cloneNode(true);
    incoming.setAttribute('aria-hidden','true');
    track.append(incoming, picture);
  };
  install("chess", "Chess Royalty", "chess", ["Boxwood Pawn", "Ebony Pawn", "Rosewood Pawn", "Ivory Pawn", "Ivory Rook", "Ebony Rook", "Boxwood Knight", "Walnut Knight", "Ivory Bishop", "Ebony Bishop", "Armored Knight", "Royal Queen", "Royal King"]);
})();
