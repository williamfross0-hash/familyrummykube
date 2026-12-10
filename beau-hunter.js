// Assign artwork by display order independently of the hidden card identities.
(() => {
  const pictures = Array.from({length:52}, (_, i) =>
    'deck-art/beau-hunter/' + String(i + 1).padStart(2, '0') + '.webp');
  for (let i = pictures.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pictures[i], pictures[j]] = [pictures[j], pictures[i]];
  }
  SHOP_CARD_BACKS.push({
    id: 'beau-hunter-ai',
    name: 'Beau and Hunter AI Life',
    cost: 600,
    picture: pictures[0],
    sunrises: pictures
  });
  // The multi-image back renderer caches positions. Clear them when the deck changes.
  const applyBacks = updateSunriseBacks;
  let previousId;
  updateSunriseBacks = function(back) {
    if (back.id !== previousId && back.sunrises) {
      document.querySelectorAll('[data-sunrise-scene]').forEach(card => {
        delete card.dataset.sunriseScene;
      });
    }
    previousId = back.id;
    applyBacks(back);
  };
})();
