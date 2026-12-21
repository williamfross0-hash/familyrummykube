// The host distributes catalog IDs only. Each browser renders its installed artwork.
const tableBackCatalog = new Map(SHOP_CARD_BACKS.map(item => [item.id, item]));
function knownBackId(id) {
  id = collectionBackAliases.get(id) || id;
  return tableBackCatalog.has(id) ? id : 'crosshatch';
}
function equippedBackId() {
  return wallet.ownedCardBacks?.includes(wallet.equippedCardBack)
    ? knownBackId(wallet.equippedCardBack) : 'crosshatch';
}
function syncEquippedBack(id) {
  if (!gameState) return;
  const player = getPlayerById(myPlayerId);
  if (!player || player.cardBackId === id) return;
  player.cardBackId = id;
  if (isHost) broadcastState();
  else if (hostConn?.open) sendPeerMessage(hostConn, {type:'card_back', cardBackId:id});
}

// Rotate a deck's pictures by a public room/round/seat seed. Hidden card data is never an input.
function sceneOffset(key, count) {
  let hash = 2166136261;
  for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0) % count;
}
const tableBackStyles = new Map();
function paintTableBacks(screen = document.getElementById('screen-game')) {
  if (!gameState || !screen || screen.dataset.pieceType === 'tile') return;
  const legacy = typeof window === 'undefined' ? undefined : window.FGLegacyBackMotion;
  const players = new Map(gameState.players.map(p => [p.id,p]));
  const host = gameState.players.find(p => p.isHost);
  // Reuse work within this pass so edits to a player’s design appear on the next refresh.
  const ownerArt = new Map();
  const nextScene = new Map();
  const selector = '.table-seat-card:not(.tile),.table-pile-back,.counted-deck:not(.empty),.castle-card.back';
  for (const card of screen.querySelectorAll(selector)) {
    if (card.closest('.tile-deck')) continue;
    const seat = players.get(card.closest('[data-back-owner]')?.dataset.backOwner);
    const owner = seat && !seat.isBot ? seat : host;
    const id = owner?.id === myPlayerId ? equippedBackId() : knownBackId(owner?.cardBackId);
    const item = tableBackCatalog.get(id);
    if (item.ownerArt) {
      legacy?.unmount(card);
      if (!ownerArt.has(owner)) ownerArt.set(owner, item.ownerArt(owner));
      card.style.setProperty('--card-back', ownerArt.get(owner));
      card.querySelector(':scope > .scripture-scene')?.remove();
    card.querySelector(':scope > .fg-curious-back')?.remove();
    card.querySelector(':scope > .fg-living-back')?.remove();
      card.dataset.tableBack=id;
      delete card.dataset.backScene;
      continue;
    }
    const count = item.sceneCount || item.sunrises?.length || 1;
    const zone = seat ? 'seat/'+seat.id : 'pile/'+(card.closest('.counted-pile')?.firstElementChild?.textContent || 'table');
    const scene = nextScene.get(zone) ?? sceneOffset([gameState.code,gameState.roundNumber,zone].join('/'),count);
    nextScene.set(zone, (scene + 1) % count);
    if (card.dataset.tableBack === id && card.dataset.backScene === String(scene)) continue;
    card.dataset.tableBack = id;
    card.dataset.backScene = String(scene);
    card.querySelector(':scope > .scripture-scene')?.remove();
    card.querySelector(':scope > .fg-curious-back')?.remove();
    card.querySelector(':scope > .fg-living-back')?.remove();
    legacy?.unmount(card);
    if (legacy?.mount(card,id,scene)) continue;
    if (item.paintScene) {
      card.style.setProperty('--card-back','#342417');
      item.paintScene(card,scene);
    } else if (item.sunrises) {
      const url = item.sunrises[scene];
      card.style.setProperty('--card-back','url("'+url+'")');
    } else {
      if (!tableBackStyles.has(id)) {
        const property = '--catalog-back-'+id;
        document.documentElement.style.setProperty(property,cardBackArt(item));
        tableBackStyles.set(id,'var('+property+')');
      }
      card.style.setProperty('--card-back',tableBackStyles.get(id));
    }
  }
}
