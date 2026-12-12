// Keep the transaction and its resulting balance in the same wallet write.
function appendCoinEntry(w,reason,delta,balance) {
  w.statement=[...(w.statement||[]),{time:Date.now(),reason,delta,balance}].slice(-150);
}
function recordCasinoReturn(w,returned,buy,credit=0){
  const delta=returned-credit,net=returned-buy;
  appendCoinEntry(w,'Casino settlement · net '+(net>0?'+':'')+net.toLocaleString(),delta,w.coins+delta);
}
function recordCoinChange(current, previous, reason) {
  const old=previous?.coins ?? 500000, delta=current.coins-old;
  if(!Number.isFinite(delta)||!delta)return;
  const last=current.statement?.at(-1);
  if(last?.balance===current.coins&&JSON.stringify(last)!==JSON.stringify(previous?.statement?.at(-1)))return;
  const add=(list,key)=>current[list]?.find(item=>!(previous?.[list]||[]).some(other=>key(other)===key(item)));
  const game=GAME_MODES[gameState?.mode]?.name || 'Game';
  if(!reason){
    const gift=add('giftOutbox',o=>o.id);
    const refund=previous?.giftOutbox?.find(o=>!current.giftOutbox?.some(item=>item.id===o.id));
    if(gift)reason='Gift sent · '+gift.key.split('/').pop();
    else if(refund&&delta>0)reason='Gift refund · '+refund.key.split('/').pop();
    else if(current.lastDailyClaim!==previous?.lastDailyClaim&&current.lastDailyClaim)reason='Daily claim';
    else if(JSON.stringify(current.tableHolds||{})!==JSON.stringify(previous?.tableHolds||{}))
      reason=delta<0?'Casino buy-in':'Casino cash-out';
    else if(delta>0)reason=game+' reward'+(current.streakBonusReceipts?.length>(previous?.streakBonusReceipts?.length||0)?' + winning streak':'');
    else {
      const catalogs={ownedThemes:SHOP_THEMES,ownedTiles:SHOP_TILES,ownedCardFaces:SHOP_CARD_FACES,ownedCardBacks:SHOP_CARD_BACKS};
      for(const [key,items] of Object.entries(current)){
        if(!Array.isArray(items)||!(/^(owned|.*Sets$)/.test(key)))continue;
        const id=items.find(i=>!previous?.[key]?.includes(i));if(!id)continue;
        reason='Purchase · '+(catalogs[key]?.find(i=>i.id===id)?.name || String(id).replaceAll('-',' '));break;
      }
      reason ||= 'Shop purchase';
    }
  }
  appendCoinEntry(current,reason,delta,current.coins);
}
const saveBeforeStatement=saveWallet;
saveWallet=function(){recordCoinChange(wallet,loadWallet());saveBeforeStatement();};
