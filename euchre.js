// Euchre keeps the public upcard, concealed kitty and tricks physical.
(()=>{
  const face=label=>FGPublicCardFace(label,'euchre-face');
  function arrange(){
    const screen=document.getElementById('screen-game');
    if(screen?.dataset.pieceType!=='euchre')return;
    const panel=screen.querySelector('#castle-table > .castle-panel');
    if(!panel||panel.querySelector('.euchre-stage'))return;
    const summary=[...panel.querySelectorAll(':scope > p')].find(p=>/^Trump /.test(p.textContent));
    const match=summary?.textContent.match(/^Trump (.*?) · Upcard (10|[2-9JQKA])([♣♦♥♠]) · Dealer (.*)$/);
    if(!match)return;
    const prompt=screen.querySelector('#card-hand-dock .action-prompt')?.textContent||'';
    const faceUp=match[1]==='undecided'&&/order up/i.test(prompt);
    const count=faceUp||/dealer discard/i.test(prompt)?3:4;
    const stage=document.createElement('div');stage.className='euchre-stage';
    const kitty=document.createElement('div');kitty.className='euchre-kitty';
    const stack=document.createElement('div');stack.className='euchre-kitty-stack';
    const back=document.createElement('div');back.className='counted-deck stacked';
    back.setAttribute('role','img');back.setAttribute('aria-label','Kitty: '+count+' face-down cards');
    const num=document.createElement('span');num.className='deck-count';num.textContent=String(count);back.append(num);
    const caption=document.createElement('span');caption.className='euchre-kitty-caption';caption.textContent='Kitty';
    stack.append(back);
    if(faceUp){
      const up=face(match[2]+match[3]);up.classList.add('euchre-upcard');
      up.setAttribute('aria-label','Face-up bidding card '+match[2]+match[3]);
      stack.classList.add('has-upcard');stack.append(up);
    }
    kitty.append(caption,stack);
    const dealer=document.createElement('p');dealer.textContent='Dealer '+match[4];kitty.append(dealer);
    const field=document.createElement('div');field.className='euchre-trick-field';
    summary.textContent='Trump '+match[1];
    field.append(summary);
    const notices=[...panel.querySelectorAll(':scope > p:not(.live-play)')];
    field.append(...notices);
    const trick=document.createElement('div');trick.className='euchre-trick';
    for(const p of panel.querySelectorAll(':scope > .live-play')){
      const raw=p.textContent.trim();
      const cards=[...raw.matchAll(/(10|[2-9JQKA])([♣♦♥♠])(?=\s*(?:·|$))/g)];
      if(!cards.length){trick.append(p);continue;}
      let from=0;
      for(const m of cards){
        const name=raw.slice(from,m.index).replace(/^\s*·\s*/,'').trim();
        const slot=document.createElement('div');slot.className='euchre-trick-card';
        const label=document.createElement('span');label.textContent=name;
        const card=face(m[0]);slot.append(card,label);
        trick.append(slot);from=m.index+m[0].length;
      }
      p.remove();
    }
    // Reorder complete visual slots, keeping the player's label with each card.
    const slots=[...trick.querySelectorAll(':scope > .euchre-trick-card')];
    slots.sort((a,b)=>FGPublicCardRank(a.querySelector('.castle-card').dataset.rank)-FGPublicCardRank(b.querySelector('.castle-card').dataset.rank));
    trick.append(...slots);
    field.append(trick);stage.append(kitty,field);panel.append(stage);
    // This is the actual installed card-back artwork; no hidden value is read.
    paintTableBacks(screen);
  }
  const previous=renderGameTable;
  renderGameTable=function(...args){
    const result=previous.apply(this,args);
    arrange();
    return result;
  };
})();
