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

  // Coordinates are percentages of the card measured from its center.
  const edges = ['left','right','top','bottom'];
  function edgePoint(edge, lane) {
    if (edge === 'left') return [-115,lane];
    if (edge === 'right') return [115,lane];
    return [lane, edge === 'top' ? -115 : 115];
  }
  function setWalk(track, entry, exit, lane, destination) {
    const [x,y] = edgePoint(entry,lane);
    const [endX,endY] = edgePoint(exit,destination);
    const dx = endX-x, dy = endY-y;
    // Account for the 5:7 card proportions when pointing the head along the path.
    const facing = dx < 0 ? -1 : 1;
    const angle = Math.atan2(dy*1.4*facing,dx*facing)*180/Math.PI;
    Object.entries({'--from-x':x+'%', '--from-y':y+'%', '--to-x':endX+'%',
      '--to-y':endY+'%', '--heading':angle+'deg','--facing':facing})
      .forEach(([key,value])=>track.style.setProperty(key,value));
  }
  function randomEdge(excluded) {
    const available = edges.filter(edge=>!excluded.includes(edge));
    return available[Math.floor(Math.random()*available.length)];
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
    const duration = 7 + (cardIndex*11%29)/10;
    const phase = ((cardIndex*19)%52+.5)/52;
    track.style.setProperty('--walk-time',duration+'s');
    track.style.setProperty('--walk-delay',-duration*(.29+.36*phase)+'s');
    let entry = cardIndex%2 ? 'right' : 'left';
    let exit = cardIndex%2 ? 'left' : 'right';
    setWalk(track,entry,exit,(cardIndex*7%35)-17,(cardIndex*13%35)-17);
    track.addEventListener('animationiteration',event=>{
      if (event.animationName !== 'insect-crossing') return;
      entry = randomEdge([entry,exit]);
      exit = randomEdge([entry]);
      setWalk(track,entry,exit,Math.random()*38-19,Math.random()*38-19);
    });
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
