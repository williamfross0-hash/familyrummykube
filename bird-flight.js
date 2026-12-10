// Keep each flapping portrait on its own path within the card face.
(() => {
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const styles = document.createElement('style');
  document.head.append(styles);
  function curve(points,t) {
    const u = 1-t;
    return points[0]*u*u*u + 3*points[1]*u*u*t + 3*points[2]*u*t*t + points[3]*t*t*t;
  }
  function flightPath(rank) {
    const bend = 22 + (rank*13)%34;
    const shift = (rank*7)%27 - 13;
    const frames = [];
    // The first pass crosses opposite edges. The return crosses the other two.
    function pass(start,end,x,y) {
      for (let step=0;step<=24;step++) {
        const t = step/24;
        let dx = curve(x,t), dy = curve(y,t);
        if (rank%2) dx = -dx;
        if (rank%4 >= 2) dy = -dy;
        if (rank%3 === 1) [dx,dy] = [dy,dx];
        const bank = 9*Math.sin(2*Math.PI*t)*(rank%2 ? -1 : 1);
        // Reserve 3% of the loop for each edge crossing. Together with the
        // longest gap (5%), the two crossings take at most 11% of 15.6s.
        let time;
        if (t < .25) time = start + 3*t/.25;
        else if (t > .75) time = end - 3*(1-t)/.25;
        else time = start + 3 + (end-start-6)*(t-.25)/.5;
        frames.push((time.toFixed(3))+'%{transform:translate('+
          dx.toFixed(2)+'%,'+dy.toFixed(2)+'%) rotate('+bank.toFixed(2)+'deg);opacity:1}');
      }
    }
    pass(0,46,[-81,-24,23,81],[shift,-bend,bend,shift-6]);
    frames.push('46.01%,50.99%{opacity:0}');
    pass(51,96,[shift+9,bend,-bend,shift],[81,21,-24,-81]);
    frames.push('96.01%,99.99%{opacity:0}');
    return '@keyframes bird-flight-'+rank+'{'+frames.join('')+'}';
  }
  styles.textContent = ranks.map((_,i)=>flightPath(i)).join('\n');

  const paint = paintFace;
  paintFace = function(card,item) {
    paint(card,item);
    if (item.id !== 'gilded-star') return;
    const bird = card.querySelector('.rank-creature');
    if (!bird) return;
    const rank = ranks.indexOf(card.dataset.rank);
    const index = rank + 13*'♣♦♥♠'.indexOf(card.dataset.suit);
    const duration = 10 + ((index*17)%57)/10;
    const carrier = document.createElement('span');
    carrier.className = 'bird-flight';
    carrier.style.setProperty('--flight-route','bird-flight-'+rank);
    carrier.style.setProperty('--flight-time',duration+'s');
    carrier.style.setProperty('--flight-offset',-duration*((index*19+11)%52)/52+'s');
    bird.replaceWith(carrier);
    carrier.append(bird);
  };
})();
