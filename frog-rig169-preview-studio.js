// Each rank repeats across suits. Back scenes rotate independently of hidden cards.
(() => {
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const collections = [
  [
    "frog",
    "Puddle Philharmonic",
    [
      "Conducting with a baton",
      "Violin",
      "Giant tuba",
      "Cello",
      "Piccolo flute",
      "Harp",
      "Timpani",
      "Cymbals",
      "Clarinet",
      "Bassoon",
      "Accordion",
      "Trumpet",
      "Grand piano"
    ]
  ],
  [
    "lost",
    "Lost Button Bureau",
    [
      "Button detective with magnifier",
      "Thimble constable",
      "Needle acrobat",
      "Spool librarian",
      "Pincushion hedgehog",
      "Measuring-tape dachshund",
      "Scissors crane",
      "Bobbin messenger",
      "Safety-pin stork",
      "Yarn grandmother",
      "Darning-mushroom doctor",
      "Embroidery-hoop artist",
      "Patchwork rabbit"
    ]
  ],
  [
    "opal",
    "Opal Caverns",
    [
      "Boulder opal",
      "Amethyst cathedral",
      "Fluorite cubes",
      "Labradorite slab",
      "Emerald cluster",
      "Aragonite stars",
      "Pink tourmaline",
      "Pyrite cubes",
      "Clear quartz crown",
      "Blue tourmaline",
      "Fire opal",
      "Bismuth staircase",
      "Phantom quartz"
    ]
  ],
  [
    "toast",
    "Breakfast Bandits",
    [
      "Toast sheriff",
      "Fried-egg desperado",
      "Croissant outlaw",
      "Bacon lasso rider",
      "Waffle marshal",
      "Pancake stack cook",
      "Blueberry muffin bandit",
      "Butter pat deputy",
      "Biscuit prospector",
      "Coffee mug ranger",
      "Bagel saloon musician",
      "Jam jar outlaw",
      "Cinnamon roll stagecoach driver"
    ]
  ],
  [
    "post",
    "Letters Home",
    [
      "Red mailbox with tiny love letter",
      "Open envelope holding paper wildflowers",
      "Postal bicycle",
      "Swallow carrying a letter",
      "Parcel with tied string",
      "Fountain pen and envelope",
      "Paper airplane with heart stamp",
      "Vintage postal van",
      "Postcard with seaside painting",
      "Rolled map tied with ribbon",
      "Red wax seal and brass stamp",
      "Pigeon carrying tiny mailbag",
      "Miniature paper house with a lit window"
    ]
  ]
];
  const movingScenes = [], stillScenes = [];
  for (const [key, name, captions] of collections) {
    const id = 'studio-' + key;
    const directory = 'deck-art/studio/' + key + '/';
    SHOP_THEMES.push({id, name, cost:500, texture:true,
      preview:"linear-gradient(#10192040,#10192055),url('" + directory + "table.webp') center / cover no-repeat"});
    SHOP_TILES.push({id, name, cost:300, texture:true, tileMotion:'illustrated',
      preview:"url('tile-art/scenes/" + id + ".webp') center / cover no-repeat"});
    const sunrises = ranks.map((_, i) => key === 'lost'
      ? directory + 'b' + (i+1) + '.webp'
      : directory + 'motion' + (i+1) + '.svg' + (key==='opal'?'?v=facet1':'?v=scene-rig1'));
    const back = {id, name, cost:500, picture:sunrises[0], sunrises, sceneCount:sunrises.length};
    if (key !== 'lost') {
      const property = i => '--' + id + '-scene-' + i;
      sunrises.forEach((url, i) => {
        movingScenes.push(property(i) + ':url("' + url + '")');
        stillScenes.push(property(i) + ':url("' + directory + 'b' + (i+1) + '.webp?v=full-scene")');
      });
      back.firstSceneStyle = 'var(' + property(0) + ')';
      back.paintScene = (card,i) => card.style.setProperty('--card-back','var(' + property(i) + ')');
    }
    SHOP_CARD_BACKS.push(back);
    const rankArt = Object.fromEntries(ranks.map((rank, i) => [rank, {
      name:captions[i], motion:'portrait', picture:key==='frog'&&(i===5||i===6)?'living-actions/native/frog-repairs-rig166/frog-'+(i+1)+'-game-still.webp':directory+'f'+(i+1)+'.webp'
    }]));
    SHOP_CARD_FACES.push({id, name, cost:500, rankArt});
  }
  const style = document.createElement('style');
  style.textContent = ':root{' + movingScenes.join(';') + '}@media(prefers-reduced-motion:reduce){:root{' + stillScenes.join(';') + '}}';
  document.head.append(style);
})();
