(() => {
  function addCandle() {
    const shop = document.getElementById('btn-open-shop-home');
    if (!shop?.parentElement || document.getElementById('home-candle')) return;

    const shelf = document.createElement('div');
    shelf.className = 'home-candle-shelf';

    const clue = document.createElement('span');
    clue.id = 'home-candle-clue';
    clue.textContent = 'Some doors only open by candlelight.';

    const candle = document.createElement('a');
    candle.id = 'home-candle';
    candle.className = 'home-candle';
    candle.href = 'blackthorn/';
    candle.setAttribute('aria-label', 'Follow the candlelight');
    candle.setAttribute('aria-describedby', clue.id);

    const flame = document.createElement('span');
    flame.setAttribute('aria-hidden', 'true');
    candle.append(flame);
    shelf.append(clue, candle);
    shop.parentElement.after(shelf);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addCandle, {once: true});
  } else {
    addCandle();
  }
})();

