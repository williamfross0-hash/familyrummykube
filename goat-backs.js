// Reuse the Ember Crown purchase so existing owners keep their equipped back.
(() => {
  const index = SHOP_CARD_BACKS.findIndex(item => item.id === 'ember');
  if (index < 0) return;
  const {id, cost} = SHOP_CARD_BACKS[index];
  const pictures = Array.from({length:13}, (_, i) =>
    'deck-art/goats/' + String(i + 1).padStart(2, '0') + '.webp');
  SHOP_CARD_BACKS[index] = {id, cost, name:'Goat Antics', picture:pictures[0], sunrises:pictures};
})();
