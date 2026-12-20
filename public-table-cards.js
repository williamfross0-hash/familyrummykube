// Common themed rendering for cards whose full rank and suit are already public.
(()=>{
  const rankSuit=/^(10|[2-9JQKA])([♣♦♥♠])$/;
  function face(label, className='public-table-face'){
    const match=label.match(rankSuit);
    if(!match)return null;
    const card=document.createElement('span');
    card.className='castle-card '+className+(/[♥♦]/.test(match[2])?' red':'');
    card.dataset.rank=match[1];card.dataset.suit=match[2];
    card.setAttribute('role','img');card.setAttribute('aria-label',label);
    const center=document.createElement('span');
    center.className='standard-card-center';center.setAttribute('aria-hidden','true');
    card.append(center);
    const item=SHOP_CARD_FACES.find(x=>x.id===wallet.equippedCardFace)||SHOP_CARD_FACES.find(x=>x.id==='classic');
    if(item)paintFace(card,item);
    return card;
  }
  window.FGPublicCardFace=face;
  // Ace high for ordinary face-up trick displays; never used by game rules.
  window.FGPublicCardRank=rank=>({'J':11,'Q':12,'K':13,'A':14}[rank]??Number(rank));
})();
