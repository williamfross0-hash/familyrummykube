// Continuous closed trajectories: no duplicate keyframe offsets, off-card
// teleport or abrupt direction reversal. The original wing/leg artwork animates
// independently of the carrier, and the loop preserves phase on resize.
function creatureLoop(index,kind){
  const butterfly=kind==='butterfly',flying=kind==='bird'||kind==='flying-insect'||butterfly,phase=(index*17%53)/53*Math.PI*2;
  const direction=index%2?1:-1,steps=144;
  const rx=butterfly?17+index%5:flying?20+index%5:16+index%5,ry=butterfly?20+index%4:flying?24+index%4:20+index%6;
  const frames=[];let prevAngle=0;
  for(let i=0;i<=steps;i++){
    const t=i/steps*Math.PI*2*direction+phase;
    const x=rx*Math.cos(t)+2*Math.sin(3*t+phase),y=ry*Math.sin(t)+2*Math.sin(2*t+phase);
    const dx=direction*(-rx*Math.sin(t)+6*Math.cos(3*t+phase)),dy=direction*(ry*Math.cos(t)+4*Math.cos(2*t+phase));
    let angle=kind==='bird'||butterfly?(butterfly?18:12)*Math.sin(t)+5*Math.sin(2*t+phase):Math.atan2(dy,dx)*180/Math.PI;
    if(kind!=='bird'&&!butterfly&&i){while(angle-prevAngle>180)angle-=360;while(angle-prevAngle< -180)angle+=360;}
    prevAngle=angle;frames.push([x,y,angle,1]);
  }
  return frames;
}
const animateCardPath=(()=>{
  const routes=new WeakMap(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function update(carrier,width,height){
    const r=routes.get(carrier);if(!r)return;
    const phase=r.animation&&r.duration ? (r.animation.currentTime%r.duration)/r.duration:r.phase;
    r.animation?.cancel();r.animation=null;
    if(reduced.matches||!width||!height)return;
    let length=0,previous;const frames=r.path.map(([x,y,angle,facing])=>{
      const px=x*width/100,py=y*height/100;
      if(previous)length+=Math.hypot(px-previous[0],py-previous[1]);previous=[px,py];
      return {offset:length,transform:'translate('+px+'px,'+py+'px) rotate('+angle+'deg) scaleX('+facing+')'};
    });
    for(const frame of frames)frame.offset/=length;
    r.duration=r.seconds*1000;r.animation=carrier.animate(frames,{duration:r.duration,iterations:Infinity,easing:'linear'});
    r.animation.currentTime=phase*r.duration;
  }
  const observer=new ResizeObserver(entries=>{for(const {target,contentRect} of entries)update(target,contentRect.width,contentRect.height);});
  reduced.addEventListener('change',()=>{for(const node of document.querySelectorAll('.insect-track,.bird-flight'))if(routes.has(node))update(node,node.clientWidth,node.clientHeight);});
  return (carrier,path,index,seconds)=>{routes.set(carrier,{path,phase:((index*19+9)%52)/52,seconds});observer.observe(carrier);};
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

  const flyingRanks=new Set(['A','3','6','7','10','J','K']);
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
    const flying=flyingRanks.has(card.dataset.rank);
    animateCardPath(track,creatureLoop(cardIndex,flying?'flying-insect':'crawl'),cardIndex,flying?6.5+cardIndex%3:12+cardIndex%5);
  };
  install("chess", "Chess Royalty", "chess", ["Boxwood Pawn", "Ebony Pawn", "Rosewood Pawn", "Ivory Pawn", "Ivory Rook", "Ebony Rook", "Boxwood Knight", "Walnut Knight", "Ivory Bishop", "Ebony Bishop", "Armored Knight", "Royal Queen", "Royal King"]);
})();
