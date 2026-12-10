// The normal card and shop renderers both use the rankArt catalog.
(() => {
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function install(id, title, directory, portraits) {
    const index = SHOP_CARD_FACES.findIndex(item => item.id === id);
    if (index < 0) return;
    const previous = SHOP_CARD_FACES[index];
    const useStillPortrait = directory === 'horses' || directory === 'dragons';
    const rankArt = Object.fromEntries(ranks.map((rank, i) => [rank, {
      name: portraits[i],
      motion: useStillPortrait ? 'highlight' : 'portrait',
      get picture() {
        const suffix = useStillPortrait || reducedMotion.matches ? '-still' : '';
        return 'deck-art/' + directory + '/' + rank + suffix + '.webp';
      }
    }]));
    SHOP_CARD_FACES[index] = { id, name: title, cost: previous.cost, rankArt };
  }
  install("golden-sunflower", "Equestrian Portraits", "horses", ["Friesian", "Arabian", "Thoroughbred", "Palomino", "Appaloosa", "Andalusian", "Norwegian Fjord", "Pinto", "Red Roan", "Lipizzaner", "Buckskin Mustang", "Icelandic Pony", "Shire"]);
  install("dragons", "Mythic Dragons", "dragons", [
    "Obsidian Ramhorn", "Copper Dune Drake", "Glacier Crown", "Emerald Hart",
    "Garnet Caldera", "Pearl Plume", "Amethyst Viper", "Tidal Sea Drake",
    "Sandstone Trident", "Silver Razorcrest", "Ironjaw", "Golden Sunmane", "Crimson Elder"
  ]);
  install("chess", "Chess Royalty", "chess", ["Boxwood Pawn", "Ebony Pawn", "Rosewood Pawn", "Ivory Pawn", "Ivory Rook", "Ebony Rook", "Boxwood Knight", "Walnut Knight", "Ivory Bishop", "Ebony Bishop", "Armored Knight", "Royal Queen", "Royal King"]);
})();
