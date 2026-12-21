// Continuous closed trajectories: no duplicate keyframe offsets, off-card
// teleport or abrupt direction reversal. The original wing/leg artwork animates
// independently of the carrier, and the loop preserves phase on resize.
// Camera orientation is part of the artwork: butterflies are overhead and
// point UP; all insect collection creatures point RIGHT. Frontal birds bank
// while approaching on a shallow flight path; they never rotate upside down.
function creatureLoop(index,kind){
  const phase=(index*17%53)/53*Math.PI*2,dir=index%2?1:-1,steps=144;
  const rx=kind==='butterfly'?21+index%4:kind==='crawl'?17+index%4:21+index%4;
  const ry=kind==='butterfly'?20+index%4:kind==='crawl'?17+index%5:23+index%4;
  const frames=[];
  for(let i=0;i<=steps;i++){
    const t=i/steps*Math.PI*2*dir+phase;
    if(kind==='bird'){
      // Front-view wingbeats, modest bank and perspective depth, no lateral orbit.
      frames.push([10*Math.sin(t),-9*Math.cos(t),-12*Math.cos(t)*dir,.92+.065*Math.cos(t)]);
    }else{
      // An asymmetric, continuously curving route with no reversal.
      frames.push([rx*Math.cos(t)+2*Math.sin(2*t),ry*Math.sin(t)+1.5*Math.cos(3*t),0,1]);
    }
  }
  frames.kind=kind;
  return frames;
}
function creatureFlightFrames(path,width,height){
  const n=path.length-1,kind=path.kind,positions=path.map(([x,y,angle,scale])=>[x*width/100,y*height/100,angle,scale]);
  let length=0,previous,prevAngle;
  const frames=positions.map(([x,y,angle,scale],i)=>{
    if(kind!=='bird'){
      const a=positions[(i+n-1)%n],b=positions[(i+1)%n];
      angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI+(kind==='butterfly'?90:0);
      if(prevAngle!==undefined){while(angle-prevAngle>180)angle-=360;while(angle-prevAngle< -180)angle+=360}
      prevAngle=angle;
    }
    if(previous)length+=Math.hypot(x-previous[0],y-previous[1]);previous=[x,y];
    return {offset:length,transform:'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+scale+')',heading:angle,x,y};
  });
  return frames.map(f=>({...f,offset:f.offset/length}));
}
const animateCardPath=(()=>{
  const routes=new WeakMap(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function update(carrier,width,height){
    const r=routes.get(carrier);if(!r)return;
    const phase=r.animation&&r.duration ? (r.animation.currentTime%r.duration)/r.duration:r.phase;
    r.animation?.cancel();r.animation=null;
    if(reduced.matches||!width||!height)return;
    const frames=creatureFlightFrames(r.path,width,height).map(({offset,transform})=>({offset,transform}));
    // Native flight timing is intentionally slower in the compact shop list,
    // where even a few pixels of rapid travel appears frantic.
    const thumbnail=!!carrier.closest('#shop-cardfaces-grid');
    r.duration=r.seconds*1000*(thumbnail?1.65:1);
    carrier.dataset.motionRoute=r.path.kind;
    carrier.dataset.motionDuration=String(r.duration);
    r.animation=carrier.animate(frames,{duration:r.duration,iterations:Infinity,easing:'linear'});
    r.animation.currentTime=phase*r.duration;
    if(!r.visible)r.animation.pause();
  }
  const observer=new ResizeObserver(entries=>{for(const {target,contentRect} of entries)update(target,contentRect.width,contentRect.height);});
  reduced.addEventListener('change',()=>{for(const node of document.querySelectorAll('.insect-track,.bird-flight'))if(routes.has(node))update(node,node.clientWidth,node.clientHeight);});
  return (carrier,path,index,seconds)=>{const route={path,phase:((index*19+9)%52)/52,seconds,visible:!window.FGFrameMotion};routes.set(carrier,route);window.FGFrameMotion?.observeVisibility(carrier,visible=>{route.visible=visible;carrier.dataset.routeState=visible?'running':'paused';if(route.animation){if(visible&&!reduced.matches)route.animation.play();else route.animation.pause();}});observer.observe(carrier);};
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
    const useStillPortrait = directory === 'horses' || directory === 'chess';
    const rankArt = Object.fromEntries(ranks.map((rank, i) => [rank, {
      name: portraits[i],
      motion: directory === 'chess' ? 'static' : useStillPortrait ? 'highlight' : 'portrait',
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
    if(item.id==='chess'){
      const im=card.querySelector('img.rank-creature');
      if(im){im.src='deck-art/chess/'+card.dataset.rank+'-still.webp';im.dataset.motion='static';im.style.animation='none';}
      return;
    }
    if (item.id !== 'monarch') return;
    const portrait = card.querySelector('.rank-creature');
    if (!portrait) return;
    const track = document.createElement('span');
    track.className = 'insect-track';
    const suit = '♣♦♥♠'.indexOf(card.dataset.suit);
    const cardIndex = suit * ranks.length + ranks.indexOf(card.dataset.rank);
    const still='deck-art/insects/'+card.dataset.rank+'-still.webp?v=closed-beetles';
    const action=flyingRanks.has(card.dataset.rank)?'forward-flight-wingbeats':'six-legged-forward-gait';
    window.FGFrameMotion?.mount(portrait,'insect-'+card.dataset.rank,action,{still});
    portrait.replaceWith(track);
    track.append(portrait);
    const flying=flyingRanks.has(card.dataset.rank);
    const routeIndex=Math.floor(Math.random()*52);
    animateCardPath(track,creatureLoop(routeIndex,flying?'flying-insect':'crawl'),routeIndex,flying?9+cardIndex%3:16+cardIndex%5);
  };
  install("chess", "Chess Royalty", "chess", ["Boxwood Pawn", "Ebony Pawn", "Rosewood Pawn", "Ivory Pawn", "Ivory Rook", "Ebony Rook", "Boxwood Knight", "Walnut Knight", "Ivory Bishop", "Ebony Bishop", "Armored Knight", "Royal Queen", "Royal King"]);
})();
