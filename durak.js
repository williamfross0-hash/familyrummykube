// Durak's public cards use the same face renderer as the private hand.
// Only already-public trump and attack/defense labels are read here.
(()=>{
  const face=label=>FGPublicCardFace(label,'durak-face');
  function arrange(){
    const screen=document.getElementById('screen-game');
    if(screen?.dataset.pieceType!=='durak')return;
    const panel=screen.querySelector('#castle-table > .castle-panel');
    if(!panel||panel.querySelector('.durak-table-stage'))return;
    const trump=[...panel.querySelectorAll(':scope > p')].find(p=>/^Trump [♣♦♥♠]/.test(p.textContent));
    const stock=[...panel.querySelectorAll(':scope > .counted-pile')].find(p=>p.firstElementChild?.textContent==='Stock');
    if(!trump||!stock)return;
    const stage=document.createElement('div');stage.className='durak-table-stage';
    const station=document.createElement('div');station.className='durak-stock-station';
    const pile=document.createElement('div');pile.className='durak-stock-layout';
    const stockCount=Number(stock.querySelector('.deck-count')?.textContent||0);
    const bottom=trump.textContent.match(/Bottom card\s+(10|[2-9JQKA])([♣♦♥♠])/);
    if(bottom&&stockCount>0){
      const card=face(bottom[1]+bottom[2]);
      card.classList.add('durak-trump');
      card.setAttribute('aria-label','Face-up trump '+bottom[1]+bottom[2]);
      pile.append(card);
      pile.classList.add('has-trump');
      if(stockCount===1)pile.classList.add('last-trump');
    }
    pile.append(stock);station.append(pile);
    const suit=trump.textContent.match(/^Trump ([♣♦♥♠])/)[1];
    trump.textContent='Trump '+suit;station.append(trump);
    const field=document.createElement('div');field.className='durak-field';
    const status=[...panel.querySelectorAll(':scope > p:not(.live-play)')].filter(p=>p!==trump);
    field.append(...status);
    const plays=[...panel.querySelectorAll(':scope > .live-play')];
    const pairs=document.createElement('div');pairs.className='durak-pairs';
    for(const p of plays){
      const raw=p.textContent;
      const matches=[...raw.matchAll(/(10|[2-9JQKA])([♣♦♥♠])\s*\/\s*(open|(10|[2-9JQKA])([♣♦♥♠]))/gi)];
      if(!matches.length){pairs.append(p);continue;}
      for(const m of matches){
        const pair=document.createElement('div');pair.className='durak-pair';
        const attack=face(m[1]+m[2]);attack.classList.add('durak-attack');pair.append(attack);
        if(m[4]){
          const defense=face(m[4]+m[5]);defense.classList.add('durak-defense');pair.append(defense);
        }
        pairs.append(pair);
      }
      p.remove();
    }
    field.append(pairs);stage.append(station,field);panel.append(stage);
  }
  const previous=renderGameTable;
  renderGameTable=function(...args){
    const result=previous.apply(this,args);
    arrange();
    return result;
  };
})();
