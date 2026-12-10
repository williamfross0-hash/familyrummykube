(() => {
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const suitArt = [
    ['♥', 'hearts', 'Ruby heart|Rose|Strawberry|Pomegranate|Cardinal|Ballet slipper|Berry wreath|Lantern|Father Christmas|Sleigh|Ribbon spool|Trumpet|Cherries'],
    ['♠', 'spades', 'Porcelain swan|Pocket watch|Snowflake|Icicle|Crescent moon|Silver fish|Rocking horse|White dove|Village bell|Pearl balloon|Carousel|Teapot|Moon cradle'],
    ['♣', 'clubs', 'Pine cone|Christmas pickle|Snowy owl|Frog prince|Fly agaric|Peacock|Gilded pear|Christmas tree|Turtle|Acorn|Holly sprig|Forest gnome|Dragonfly'],
    ['♦', 'diamonds', 'Golden sun|Violin|Royal crown|Angel|Nutcracker|Sailing ship|Eight-pointed star|Candle|Gingerbread house|Floral egg|Honeybee|Folding fan|Comet']
  ];
  const ornaments = {id:'antique-christmas-ornaments', name:'Antique Christmas Ornaments', cost:500};
  const bySuit = new Map();
  for (const [suit, directory, titles] of suitArt) {
    const names = titles.split('|');
    const rankArt = Object.fromEntries(ranks.map((rank, i) => [rank, {
      name:names[i], motion:'ornament', picture:'deck-art/christmas/'+directory+'/'+(i+1)+'.webp'
    }]));
    bySuit.set(suit, {...ornaments, rankArt});
  }
  SHOP_CARD_FACES.push(ornaments);
  const priorPaintFace = paintFace;
  paintFace = function(card, item) {
    const face = item.id === ornaments.id ? bySuit.get(card.dataset.suit) : item;
    priorPaintFace(card, face || item);
  };

  const cabinScenes = extension => ranks.map((_, i) => 'deck-art/christmas/cabins/'+(i+1)+extension);
  const animatedCabins = cabinScenes('.svg');
  const stillCabins = cabinScenes('.webp');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  SHOP_CARD_BACKS.push({
    id:'christmas-cabins', name:'Christmas Cabins', cost:500, sceneCount:ranks.length,
    get sunrises() { return reducedMotion.matches ? stillCabins : animatedCabins; },
    get picture() { return this.sunrises[0]; }
  });
})();
