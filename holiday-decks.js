// Face artwork is keyed by suit and rank. Backs rotate through public table positions.
(() => {
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const suits = {'♥':'hearts','♦':'diamonds','♣':'clubs','♠':'spades'};
  const facesById = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function install(id, faces, backs) {
    const folder = 'deck-art/holidays/'+id+'/';
    const deck = {id:id+'-ornaments', name:faces, cost:500};
    const art = {};
    for (const [suit, group] of Object.entries(suits)) {
      const rankArt = Object.fromEntries(ranks.map((rank,i) => [rank,{
        name:faces+' · '+rank+suit, motion:'ornament', picture:folder+group+'.svg'+(id==='st-patrick'&&group==='hearts'&&i===11?'?v=rig92-holiday-repairs':'')+'#r'+(i+1)
      }]));
      art[suit] = {...deck,rankArt};
    }
    facesById.set(deck.id,art);
    SHOP_CARD_FACES.push(deck);
    const sceneUrls = prefix => ranks.map((_,i) => folder+'scenes.svg#'+prefix+(i+1));
    const animated = sceneUrls('r');
    const still = sceneUrls('still');
    SHOP_CARD_BACKS.push({id:id+'-scenes',name:backs,cost:500,sceneCount:ranks.length,
      get sunrises(){return id === 'halloween' || reduced.matches ? still : animated;},
      get picture(){return this.sunrises[0];}
    });
  }
  install('new-year','New Year’s Keepsakes','Midnight Celebrations');
  install("valentine", "Valentine’s Day Keepsakes", "Valentine’s Day Scenes");
  install("st-patrick", "St. Patrick’s Day Keepsakes", "St. Patrick’s Day Scenes");
  install("easter", "Easter Keepsakes", "Easter Scenes");
  install("memorial", "Memorial Day Keepsakes", "Memorial Day Scenes");
  install("independence", "Independence Day Keepsakes", "Independence Day Scenes");
  install("labor", "Labor Day Keepsakes", "Labor Day Scenes");
  install("halloween", "Halloween Keepsakes", "Halloween Scenes");
  install("thanksgiving", "Thanksgiving Keepsakes", "Thanksgiving Scenes");
  const previous = paintFace;
  paintFace = function(card,item) {
    previous(card, facesById.get(item.id)?.[card.dataset.suit] || item);
  };
})();
