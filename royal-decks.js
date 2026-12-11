// Time each straight segment by its rendered length so position advances
// uniformly through curves, across different edges, and after a resize.
const animateCardPath = (() => {
  const routes = new WeakMap();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function update(carrier,width,height) {
    const route = routes.get(carrier);
    route.animation?.cancel();
    if (reduced.matches || !width || !height) return;
    const frames = [];
    let seconds = 0;
    for (const pass of route.passes) {
      let previous;
      for (const [x,y,angle,facing] of pass) {
        const px = x*width/100, py = y*height/100;
        if (previous) seconds += Math.hypot(px-previous[0],py-previous[1])/(width*.65);
        frames.push({offset:seconds,opacity:1,transform:
          'translate('+px+'px,'+py+'px) rotate('+angle+'deg) scaleX('+facing+')'});
        previous = [px,py];
      }
      frames.push({...frames[frames.length-1],opacity:0});
      seconds += .12;
      frames.push({...frames[frames.length-1],offset:seconds});
    }
    for (const frame of frames) frame.offset /= seconds;
    const duration = seconds*1000;
    route.animation = carrier.animate(frames,{duration,iterations:Infinity,easing:'linear'});
    route.animation.currentTime = (performance.now()+duration*route.phase)%duration;
  }
  const observer = new ResizeObserver(entries=>{
    for (const {target,contentRect} of entries) update(target,contentRect.width,contentRect.height);
  });
  reduced.addEventListener('change',()=>{
    for (const node of document.querySelectorAll('.insect-track,.bird-flight')) {
      if (routes.has(node)) update(node,node.clientWidth,node.clientHeight);
    }
  });
  return (carrier,passes,index)=>{
    routes.set(carrier,{passes,phase:((index*19+9)%52)/52});
    observer.observe(carrier);
  };
})();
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
        if (directory === 'insects') return 'deck-art/insects/' + rank + '-still.webp?v=closed-beetles';
        const suffix = useStillPortrait || reducedMotion.matches ? '-still' : '';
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
  const walkRoutes = new Map();
  function insectRoute(index) {
    if (!walkRoutes.has(index)) {
      const directions = [[1,0,0,1],[0,1,90,1],[-1,0,180,1],[0,-1,-90,1]];
      const order = Math.random() < .5 ? 1 : -1;
      const passes = Array.from({length:4}, (_,pass)=>{
        const [dx,dy,angle,facing] = directions[(index+4+pass*order)%4];
        const lane = Math.round(Math.random()*36-18);
        return [-74,74].map(position=>[dx ? dx*position : lane,
          dy ? dy*position : lane,angle,facing]);
      });
      walkRoutes.set(index,passes);
    }
    return walkRoutes.get(index);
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
    const picture = document.createElement('picture');
    const moving = document.createElement('source');
    moving.media = '(prefers-reduced-motion: no-preference)';
    moving.srcset = 'deck-art/insects/' + card.dataset.rank + '.webp?v=closed-beetles';
    portrait.replaceWith(track);
    picture.append(moving, portrait);
    track.append(picture);
    animateCardPath(track,insectRoute(cardIndex),cardIndex);
  };
  install("chess", "Chess Royalty", "chess", ["Boxwood Pawn", "Ebony Pawn", "Rosewood Pawn", "Ivory Pawn", "Ivory Rook", "Ebony Rook", "Boxwood Knight", "Walnut Knight", "Ivory Bishop", "Ebony Bishop", "Armored Knight", "Royal Queen", "Royal King"]);
})();
