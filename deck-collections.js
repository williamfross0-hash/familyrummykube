// Old shop IDs also occur in profile exports and room state.
const collectionBackAliases = new Map();
(() => {
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const scenes = make => ranks.map((rank,i) => make(i,rank));
  const atlas = theme => scenes(i => 'deck-art/collections/'+theme+'.svg?v=clear#r'+(i+1));
  function back(id, name, pictures, aliases=[]) {
    const item = SHOP_CARD_BACKS.find(b=>b.id===id);
    Object.assign(item,{name,picture:pictures[0],sunrises:pictures,sceneCount:pictures.length});
    for (const alias of aliases) collectionBackAliases.set(alias,id);
  }
  back('rocky-coast-light','Coastal Lighthouses',scenes(i=>'deck-art/collections/lighthouses.svg?v=beam2#r'+(i+1)),
    ['spiral-dune-light','sunset-cliff-light','storm-harbor-light','aurora-light']);
  back('rivet-the-robot','Cartoon Adventures',atlas('cartoons'),
    ['captain-inkwell','comet-kid','skipper-the-frog','mossy-the-mage']);
  back('woodland-fox','Wildlife Portraits',atlas('wildlife'),
    ['moonlit-owl','bengal-tiger','reef-turtle','alpine-wolf']);
  back('midnight-express','Midnight Express',atlas('rail'));
  back('glass-tide','Tidal Hourglass',atlas('hourglass'));
  back('abyssal-bloom','Abyssal Bloom',atlas('abyss'));
  back('mythic-dragon','Mythic Dragons',scenes((i,r)=>'deck-art/dragons/'+r+'-fire.svg'));
  back('aurora','Fractal Gallery',atlas('fractals'),['ocean','violet','forest','sunburst','ice','rose']);
  back('midnight-fireworks','Midnight Fireworks',atlas('fireworks'));
  back('crosshatch','Galaxy',galaxyPhotos.map((_,i) => 'deck-art/galaxy/'+String(i+1).padStart(2,'0')+'.webp'));
  const sunrise = SHOP_CARD_BACKS.find(d=>d.id==='bubble-sub');
  back(sunrise.id,sunrise.name,Array.from({length:52}, (_,i) =>
    'deck-art/sunrises/'+String(i+1).padStart(2,'0')+'.svg?v=water'));
  const sunriseMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const dragons = SHOP_CARD_BACKS.find(item => item.id === 'mythic-dragon');
  function syncDragonMotion() {
    dragons.sunrises.forEach((url,i) => {
      const fragment = sunriseMotion.matches ? '#still' : '';
      document.documentElement.style.setProperty('--dragon-scene-'+i,'url("'+url+fragment+'")');
    });
  }
  syncDragonMotion();
  sunriseMotion.addEventListener('change',syncDragonMotion);
  dragons.paintScene = (card,i) => card.style.setProperty('--card-back','var(--dragon-scene-'+i+')');
  function syncSunriseMotion() {
    const still = sunriseMotion.matches;
    sunrise.sunrises.forEach((url,i) => {
      const glow = 'deck-art/sunrises/glow.svg#'+(still ? 's' : 'a')+(i+1);
      const photo = url+(still ? '#still' : '');
      document.documentElement.style.setProperty('--glowing-sunrise-'+i,'url("'+glow+'"), url("'+photo+'")');
    });
  }
  syncSunriseMotion();
  sunriseMotion.addEventListener('change',syncSunriseMotion);
  sunrise.paintScene = (card,i) => card.style.setProperty('--card-back','var(--glowing-sunrise-'+i+')');
  const illusions = [
    'guilloche','ripple-interference','cafe-wall','reversible-cubes','twisted-corridor',
    'false-spiral','twin-moons','glass-lens','moire-silk','bending-rails',
    'drift-wheels','faces-and-vase','perspective-steps'
  ].map(name=>'deck-art/illusions/'+name+'-still.webp?v=illusion7');
  SHOP_CARD_BACKS.push({id:'visual-illusions',name:'Visual Illusions',cost:500,
    picture:illusions[0],sunrises:illusions,sceneCount:illusions.length,
    nativeScene(index, swatch) {
      const still = illusions[index];
      if (!still) return null;
      return {still, moving:still.replace('-still.webp', swatch ? '-thumb.webp' : '-game.webp')};
    }});
  const migrateFaces = migrateCreatureFaces;
  migrateCreatureFaces = function(saved) {
    saved = migrateFaces(saved);
    const resolve = id => collectionBackAliases.get(id) || id;
    saved.ownedCardBacks = [...new Set((saved.ownedCardBacks || ['crosshatch']).map(resolve))];
    saved.equippedCardBack = resolve(saved.equippedCardBack);
    return saved;
  };
  wallet = migrateCreatureFaces(wallet);

  const faces = [
    ['woodland','woodland','strut'],['wonderland','wonderland','still'],['ocean','ocean','swim'],
    ['safari','safari','strut'],['garden','garden','rock'],['cosmos','cosmos','still'],
    ['blush-peony','lantern','glow'],['blue-iris','clockwork','rock'],
    ['scarlet-poppy','koi','swim'],['violet-orchid','orchid','still']
  ];
  for (const [id,theme,motion] of faces) {
    const item=SHOP_CARD_FACES.find(d=>d.id===id);
    const pictures=atlas(theme);
    item.rankArt=Object.fromEntries(ranks.map((rank,i)=>[rank,{
      name:item.name+' · '+rank, picture:pictures[i], motion
    }]));
  }
  // Classic faces keep their own suit ink and use traditional pip counts.
  const originalPaintFace=paintFace;
  paintFace=function(card,item) {
    originalPaintFace(card,item);
    if(item.id!=='classic') return;
    const center=card.querySelector('.standard-card-center');
    const i=ranks.indexOf(card.dataset.rank);
    if(!center || i<0) return;
    const pips=document.createElement('span');
    const count=i+1;
    pips.style.cssText='display:grid;grid-auto-flow:row;place-items:center;line-height:1;grid-template-columns:repeat('+
      (count<4||count>10?1:count<8?2:3)+',1fr);font-size:'+(count===1?1.25:count<4?.65:count>10?1:.44)+'rem';
    if(count>10) pips.textContent=['♞','♛','♚'][count-11];
    else for(let n=0;n<count;n++){const pip=document.createElement('span');pip.textContent=card.dataset.suit;pips.append(pip);}
    center.replaceChildren(pips);
  };
  // Use the collection's own preview even for the two built-in default back IDs.
  const priorArt=cardBackArt;
  cardBackArt=function(item) {
    if (item.firstSceneStyle) return item.firstSceneStyle;
    if (item === sunrise) return 'var(--glowing-sunrise-0)';
    return item.sunrises ? 'url("'+item.sunrises[0]+'")' : priorArt(item);
  };
})();
