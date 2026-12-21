// Butterflies use fully rendered forward-flight cycles; birds retain their bank route.
(() => {
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');

  const paint = paintFace;
  paintFace = function(card,item) {
    paint(card,item);
    const butterfly=item.id==='butterfly-collection';
    if (item.id !== 'gilded-star'&&!butterfly) return;
    const bird = card.querySelector('.rank-creature');
    if (!bird) return;
    if (butterfly) {
      // Translation, orientation and the independently articulated wing pairs
      // are baked into the 72 authored frames, not applied to a flat image.
      const key='butterfly-'+card.dataset.rank;
      Object.assign(bird.style,{position:'absolute',width:'84%',height:'76%',left:'8%',top:'12%',transform:'none',objectFit:'contain'});
      window.FGFrameMotion?.mount(bird,key,'complete-forward-flight-cycle',{still:'living-actions/stills/'+key+'.webp'});
      return;
    }
    const rank = ranks.indexOf(card.dataset.rank);
    const index = rank + 13*'♣♦♥♠'.indexOf(card.dataset.suit);
    window.FGFrameMotion?.mount(bird,'bird-'+card.dataset.rank,
      'bank-and-wingbeat',
      {still:bird.getAttribute('src').split('#')[0]+'#still'});
    const carrier = document.createElement('span');
    carrier.className = 'bird-flight';
    bird.replaceWith(carrier);
    carrier.append(bird);
    const routeIndex=Math.floor(Math.random()*52);
    animateCardPath(carrier,creatureLoop(routeIndex,'bird'),routeIndex,11+rank%5);
  };
})();
