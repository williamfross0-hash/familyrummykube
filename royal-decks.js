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

  // Each lap visits all four edges. Alternating axes guarantees a fresh entry
  // edge after an insect has walked out through the opposite edge.
  const walkStyles = document.createElement('style');
  document.head.append(walkStyles);
  const walkRoutes = new Set();
  function insectRoute(index) {
    const name = 'insect-crossing-'+index;
    if (walkRoutes.has(name)) return name;
    const directions = [[1,0,0,1],[0,1,90,1],[-1,0,0,-1],[0,-1,-90,1]];
    const order = Math.random() < .5 ? 1 : -1;
    const frames = [];
    for (let pass=0;pass<4;pass++) {
      const [dx,dy,angle,facing] = directions[(index+4+pass*order)%4];
      const lane = Math.round(Math.random()*36-18);
      // Percentages cover the entire pass, including the time beyond the clip.
      for (const [time,position,opacity] of [
        [0,-82,0],[.01,-82,1],[7,-40,1],[89,40,1],[96,82,1],[96.01,82,0],[99.99,82,0]
      ]) {
        const x = dx ? dx*position : lane;
        const y = dy ? dy*position : lane;
        frames.push((pass*25+time/4)+'%{opacity:'+opacity+';transform:translate('+
          x+'%,'+y+'%) rotate('+angle+'deg) scaleX('+facing+')}');
      }
    }
    frames.push('100%{opacity:0}');
    walkStyles.sheet.insertRule('@keyframes '+name+'{'+frames.join('')+'}');
    walkRoutes.add(name);
    return name;
  }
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
    const passSeconds = 4.8 + (cardIndex*11%17)/10;
    const duration = 4*passSeconds;
    const phase = ((cardIndex*19)%52+.5)/52;
    // Use a shared clock so repainting the hand cannot restart the first pass.
    const elapsed = performance.now()/1000 + passSeconds*(.18+.58*phase);
    track.style.setProperty('--walk-route',insectRoute(cardIndex));
    track.style.setProperty('--walk-time',duration+'s');
    track.style.setProperty('--walk-delay',-(elapsed%duration)+'s');
    const picture = document.createElement('picture');
    const moving = document.createElement('source');
    moving.media = '(prefers-reduced-motion: no-preference)';
    moving.srcset = 'deck-art/insects/' + card.dataset.rank + '.webp';
    portrait.replaceWith(track);
    picture.append(moving, portrait);
    track.append(picture);
  };
  install("chess", "Chess Royalty", "chess", ["Boxwood Pawn", "Ebony Pawn", "Rosewood Pawn", "Ivory Pawn", "Ivory Rook", "Ebony Rook", "Boxwood Knight", "Walnut Knight", "Ivory Bishop", "Ebony Bishop", "Armored Knight", "Royal Queen", "Royal King"]);
})();
