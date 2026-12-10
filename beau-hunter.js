// Assign artwork by display order independently of the hidden card identities.
(() => {
  const pictures = Array.from({length:13}, (_, i) =>
    'deck-art/beau-hunter/' + String(1 + 4*i).padStart(2, '0') + '.webp');
  SHOP_CARD_BACKS.push({
    id: 'beau-hunter-ai',
    name: 'Beau and Hunter AI Life',
    cost: 600,
    picture: pictures[0],
    sunrises: pictures
  });
})();
