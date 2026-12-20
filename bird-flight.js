// Keep each flapping portrait on its own path within the card face.
(() => {
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');

  const paint = paintFace;
  paintFace = function(card,item) {
    paint(card,item);
    const butterfly=item.id==='butterfly-collection';
    if (item.id !== 'gilded-star'&&!butterfly) return;
    const bird = card.querySelector('.rank-creature');
    if (!bird) return;
    const rank = ranks.indexOf(card.dataset.rank);
    const index = rank + 13*'♣♦♥♠'.indexOf(card.dataset.suit);
    const carrier = document.createElement('span');
    carrier.className = 'bird-flight';
    bird.replaceWith(carrier);
    carrier.append(bird);
    animateCardPath(carrier,creatureLoop(index,butterfly?'butterfly':'bird'),index,butterfly?8+rank%4:7+rank%5);
  };
})();
