// Gin Rummy's stock belongs to the shared felt, not to a player's hand.
(()=>{
  function arrange(){
    const screen=document.getElementById('screen-game');
    if(screen?.dataset.pieceType!=='gin')return;
    const panel=screen.querySelector('#castle-table > .castle-panel');
    const piles=panel?.querySelector('.castle-pile-summary');
    if(!piles||!piles.querySelector('.counted-deck[aria-label^="Stock:"]'))return;
    const seats=[...screen.querySelectorAll('#table-seats .table-seat')];
    for(const seat of seats){
      const header=seat.querySelector('.player-status-header');
      if(!header)continue;
      for(const deck of header.querySelectorAll(':scope > .status-deck')){
        if(deck.querySelector('.counted-deck[aria-label^="Stock:"]'))deck.remove();
      }
      // The old special local grid was only needed for its duplicate stock.
      header.classList.remove('gin-own-status');
    }
    if(!piles.querySelector('.gin-discard-pile')){
      const discard=piles.querySelector('.castle-card[aria-label^="Top discard"]');
      const station=document.createElement('div');station.className='gin-discard-pile';
      const label=document.createElement('span');label.className='gin-pile-label';label.textContent='Discard';
      station.append(label);
      if(discard)station.append(discard);
      else{
        const empty=document.createElement('span');empty.className='gin-empty-discard';
        empty.setAttribute('aria-label','Discard pile is empty');station.append(empty);
      }
      piles.append(station);
    }
    const players=gameState.players;
    const scores=new Map();
    let summary=null;
    // Use only the already-rendered public scores. Keep the original
    // summary if any player cannot be matched to a visible status card.
    for(const p of panel.querySelectorAll(':scope > p')){
      const parts=p.textContent.split(' · ');
      const found=new Map();
      for(const part of parts){
        for(const player of players){
          if(!part.startsWith(player.name+' '))continue;
          const value=part.slice(player.name.length+1);
          if(/^-?\d+$/.test(value))found.set(String(player.id),value);
        }
      }
      if(found.size===players.length&&parts.length===players.length){
        for(const [id,value] of found)scores.set(id,value);
        summary=p;break;
      }
    }
    const shown=new Set();
    for(const seat of seats){
      const header=seat.querySelector('.player-status-header');
      const id=header?.querySelector('.status-deck[data-back-owner]')?.dataset.backOwner;
      if(!scores.has(id))continue;
      let score=header.querySelector('.gin-seat-score');
      if(!score){score=document.createElement('small');score.className='gin-seat-score';header.append(score);}
      score.textContent=scores.get(id)+' pts';shown.add(id);
    }
    if(summary&&shown.size===scores.size)summary.remove();
    if(players.length===2){
      const dealer=[...panel.querySelectorAll(':scope > p')].find(p=>p.textContent.startsWith('Opponent: ')&&p.textContent.includes(' · Dealer: '));
      if(dealer)dealer.textContent=dealer.textContent.slice(dealer.textContent.indexOf(' · Dealer: ')+3);
    }
  }
  const previous=renderGameTable;
  renderGameTable=function(...args){
    const result=previous.apply(this,args);
    arrange();return result;
  };
})();
