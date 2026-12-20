// Only independent public trick cards may be rearranged; not the game state.
(()=>{
  const modes=new Set(['bridge','spades','ohhell','pinochle']);
  function arrange(){
    const screen=document.getElementById('screen-game');
    if(!modes.has(gameState?.mode))return;
    const panel=screen?.querySelector('#castle-table > .castle-panel');
    if(!panel||panel.querySelector('.fg-ranked-trick'))return;
    const roster=panel.querySelector(':scope > .hearts-seats');
    const plays=[], sources=[];
    function add(label,name){
      const face=FGPublicCardFace(label,'ranked-trick-face');
      if(!face)return false;
      const slot=document.createElement('div');slot.className='fg-ranked-play';
      const caption=document.createElement('small');caption.textContent=name;
      slot.append(face,caption);
      plays.push({slot,rank:FGPublicCardRank(face.dataset.rank)});
      return true;
    }
    for(const seat of roster?.querySelectorAll(':scope > .hearts-seat')||[]){
      const shown=seat.querySelector(':scope > .live-play');
      if(!shown)continue;
      const label=shown.textContent.trim().replace(/\s/g,'');
      const name=seat.querySelector('.table-seat-name,strong')?.textContent.trim().replace(/^▸\s*/,'');
      if(name&&add(label,name))sources.push(shown);
    }
    // Other trick renderers use a flat list of "player · card" labels.
    // Parse only completely recognized lists so notices and bids stay untouched.
    if(!plays.length){
      for(const p of panel.querySelectorAll(':scope > .live-play')){
        const raw=p.textContent.trim();
        const matches=[...raw.matchAll(/(10|[2-9JQKA])([♣♦♥♠])(?=\s*(?:·|$))/g)];
        if(!matches.length)continue;
        let from=0;const items=[];
        for(const m of matches){
          const name=raw.slice(from,m.index).replace(/^\s*·\s*/,'').trim().replace(/\s*[:·]\s*$/,'');
          if(!name){items.length=0;break;}
          items.push([m[0],name]);from=m.index+m[0].length;
        }
        if(!items.length||raw.slice(from).trim())continue;
        for(const [label,name] of items)add(label,name);
        sources.push(p);
      }
    }
    if(!plays.length)return;
    const trick=document.createElement('div');trick.className='fg-ranked-trick';
    trick.setAttribute('aria-label','Current trick');
    plays.sort((a,b)=>a.rank-b.rank);
    trick.append(...plays.map(p=>p.slot));
    for(const source of sources)source.hidden=true;
    panel.append(trick);
  }
  const original=renderGameTable;
  renderGameTable=function(...args){const result=original.apply(this,args);arrange();return result;};
})();
