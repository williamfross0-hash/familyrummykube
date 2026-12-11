// Keep each flapping portrait on its own path within the card face.
(() => {
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');

  function curve(points,t) {
    const u = 1-t;
    return points[0]*u*u*u + 3*points[1]*u*u*t + 3*points[2]*u*t*t + points[3]*t*t*t;
  }
  function flightPath(rank) {
    const bend = 22 + (rank*13)%34;
    const shift = (rank*7)%27 - 13;
    const passes = [];
    // The first pass crosses opposite edges. The return crosses the other two.
    function pass(x,y) {
      const points = [];
      for (let step=0;step<=24;step++) {
        const t = step/24;
        let dx = curve(x,t), dy = curve(y,t);
        if (rank%2) dx = -dx;
        if (rank%4 >= 2) dy = -dy;
        if (rank%3 === 1) [dx,dy] = [dy,dx];
        const bank = 9*Math.sin(2*Math.PI*t)*(rank%2 ? -1 : 1);
        points.push([dx,dy,bank,1]);
      }
      passes.push(points);
    }
    pass([-74,-24,23,74],[shift,-bend,bend,shift-6]);
    pass([shift+9,bend,-bend,shift],[74,21,-24,-74]);
    return passes;
  }
  const paths = ranks.map((_,rank)=>flightPath(rank));

  const paint = paintFace;
  paintFace = function(card,item) {
    paint(card,item);
    if (item.id !== 'gilded-star') return;
    const bird = card.querySelector('.rank-creature');
    if (!bird) return;
    const rank = ranks.indexOf(card.dataset.rank);
    const index = rank + 13*'♣♦♥♠'.indexOf(card.dataset.suit);
    const carrier = document.createElement('span');
    carrier.className = 'bird-flight';
    bird.replaceWith(carrier);
    carrier.append(bird);
    animateCardPath(carrier,paths[rank],index);
  };
})();
