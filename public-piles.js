// Public tabletop objects only. Never expose the contents of a concealed pile.
(()=>{
  // The existing Hearts "taken" field contains penalty points, NOT the number
  // of captured cards. Record each completed trick once on the authoritative
  // host and let the ordinary Hearts public snapshot carry the counts.
  function recordHeartsCaptures(h){
    const completed=Math.floor(h.turn/4);
    if(!h.capturedCards){
      if(completed>1)return;
      h.capturedCards={through:0,counts:[0,0,0,0]};
    }
    const progress=h.capturedCards;
    if(completed===progress.through)return;
    if(completed!==progress.through+1||!h.last||!Number.isInteger(h.last.winner)||h.last.winner<0||h.last.winner>=4)return;
    progress.counts[h.last.winner]+=4;
    progress.through=completed;
  }
  const broadcast=broadcastState;
  broadcastState=function(...args){
    if(isHost && gameState?.mode==='hearts' && gameState.hearts)recordHeartsCaptures(gameState.hearts);
    return broadcast.apply(this,args);
  };
  // Casino stock counts are public, but the shoe's card identities remain private.
  const casino=casinoView;
  casinoView=function(...args){
    const view=casino.apply(this,args);
    if(gameState.mode==='blackjack'&&Array.isArray(gameState.family.stock))view.shoeCount=gameState.family.stock.length;
    return view;
  };

  function element(parent,tag,cls,label){
    const el=document.createElement(tag);el.className=cls;
    if(label!==undefined)el.textContent=label;
    parent?.append(el);return el;
  }
  function pile(parent,label,count,owner){
    const slot=renderCountedDeck(parent,label,count);
    slot.classList.add('fg-public-pile');
    if(owner)slot.dataset.backOwner=owner;
    element(slot,'span','fg-pile-count-compact',label+' · '+count);
    return slot;
  }
  function playerOrder(){
    const indices=gameState.players.map((_,i)=>i);
    const mine=gameState.players.findIndex(p=>p.id===myPlayerId);
    return [...indices.filter(i=>i===mine),...indices.filter(i=>i!==mine).reverse()];
  }
  function tray(panel,roster,cls){
    const row=element(null,'div','fg-pile-tray '+cls);
    if(roster)roster.after(row);else panel.append(row);
    return row;
  }
  // The status layout can change after the card renderer runs (seat ordering,
  // mascot widths, fit scaling, or a browser resize). Align to the actual
  // visible box centers, not four equal-width columns.
  let captureObserver=null;
  function alignHeartsPiles(row,roster,seats){
    captureObserver?.disconnect();
    let pending=false;
    function align(){
      pending=false;
      if(!row.isConnected||!roster.isConnected){observer.disconnect();return;}
      const rects=seats.map(seat=>({seat,rect:seat.getBoundingClientRect()}));
      const compact=rects.some(({rect})=>Math.abs(rect.top-rects[0].rect.top)>3);
      row.toggleAttribute('data-piles-compact',compact);
      if(compact)return;
      const bounds=row.getBoundingClientRect();
      if(!bounds.width)return;
      for(const slot of row.querySelectorAll('.fg-capture-slot')){
        const box=rects.find(({seat})=>seat.querySelector('.status-deck')?.dataset.backOwner===slot.dataset.captureOwner)?.rect;
        if(!box)continue;
        const center=(box.left+box.width/2-bounds.left)/bounds.width*100;
        slot.style.setProperty('--fg-capture-x',center+'%');
      }
      row.dataset.pilesAligned='';
    }
    function schedule(){if(!pending){pending=true;requestAnimationFrame(align);}}
    const observer=new ResizeObserver(schedule);
    captureObserver=observer;
    observer.observe(roster);
    seats.forEach(seat=>observer.observe(seat));
    schedule();
  }
  function hearts(panel,roster){
    const h=gameState.hearts;
    const info=h?.capturedCards;
    if(!info || info.through!==Math.floor(h.turn/4)||h.passing||!roster)return;
    const row=tray(panel,roster,'fg-hearts-captures');row.setAttribute('aria-label','Captured cards by player');
    const seats=[...roster.querySelectorAll(':scope > .hearts-seat')];
    for(const i of playerOrder()){
      const p=gameState.players[i],n=info.counts[i];
      const slot=element(row,'div','fg-capture-slot');
      slot.dataset.captureOwner=p.id;
      element(slot,'span','fg-capture-name',p.name);
      pile(slot,'Taken',n,p.id);
      const seat=seats.find(s=>s.querySelector('.status-deck')?.dataset.backOwner===p.id);
      const score=seat?.querySelector(':scope > small');
      if(score)element(score,'span','fg-hearts-capture-count',' · '+n+' cards');
    }
    alignHeartsPiles(row,roster,seats);
  }

  // Spades reports the public number of tricks taken by each player.
  // Each complete four-seat trick contains four cards. This is visual only.
  function spades(panel,roster){
    if(!roster)return;
    const seats=[...roster.querySelectorAll(':scope > .hearts-seat')];
    const captured=playerOrder().map(i=>{
      const p=gameState.players[i];
      const seat=seats.find(s=>s.querySelector('.status-deck')?.dataset.backOwner===p.id);
      const score=seat?.querySelector(':scope > small');
      const m=score?.textContent.match(/\b(\d+) taken\b/);
      return m?{p,score,n:Number(m[1])*4}:null;
    });
    if(captured.length!==4||captured.some(c=>!c||c.n>52)||captured.reduce((sum,c)=>sum+c.n,0)>52)return;
    const row=tray(panel,roster,'fg-hearts-captures');
    row.setAttribute('aria-label','Captured cards by player');
    for(const {p,score,n} of captured){
      const slot=element(row,'div','fg-capture-slot');
      slot.dataset.captureOwner=p.id;
      element(slot,'span','fg-capture-name',p.name);
      pile(slot,'Taken',n,p.id);
      element(score,'span','fg-hearts-capture-count',' · '+n+' cards');
    }
    alignHeartsPiles(row,roster,seats);
  }
  function teamTricks(panel,roster,mode){
    const g=gameState.family;
    if(!g?.taken||g.phase!=='Play')return;
    const count=mode==='euchre'&&g.lone>=0?3:4;
    const row=tray(panel,roster,'fg-team-captures');
    for(const [team,name] of [[0,'Gold'],[1,'Blue']]){
      const n=(g.taken[team]+g.taken[team+2])*count;
      pile(row,name+' taken',n,gameState.players[team]?.id);
    }
  }
  function books(panel,roster){
    const groups=gameState.family?.collections;
    if(!groups?.some(g=>g.length))return;
    const row=tray(panel,roster,'fg-books-tray');
    for(const i of playerOrder()){
      if(!groups[i].length)continue;
      const p=gameState.players[i],slot=element(row,'div','fg-book-group');
      element(slot,'span','fg-capture-name',p.name);
      const cards=element(slot,'div','fg-book-cards');
      for(const rank of [...groups[i]].sort((a,b)=>a-b)){
        const label=({11:'J',12:'Q',13:'K',14:'A'})[rank]||String(rank);
        const book=FGPublicCardFace(label+'♠','fg-book-stack');
        if(!book)continue;
        book.setAttribute('aria-label','Book of '+label+': all four suits');
        book.title='Book of '+label+' · 4 cards';
        cards.append(book);
      }
    }
  }
  function durak(panel){
    const g=gameState.family,station=panel.querySelector('.durak-stock-station');
    if(!station||!Array.isArray(g?.pairs))return;
    const stock=Number(station.querySelector('.deck-count')?.textContent);
    const counts=[...panel.querySelectorAll('.hearts-seat .status-deck .deck-count')].map(e=>Number(e.textContent));
    if(counts.length!==gameState.players.length||!counts.every(Number.isFinite)||!Number.isFinite(stock))return;
    const played=g.pairs.reduce((n,p)=>n+(p.d?2:1),0);
    const spent=36-stock-counts.reduce((a,b)=>a+b,0)-played;
    if(spent<0||spent>36)return;
    const aside=element(station,'div','fg-durak-spent');
    pile(aside,'Beaten cards',spent);
  }
  function cribbage(panel){
    const lines=[...panel.querySelectorAll(':scope > .live-play')];
    const starter=lines.find(p=>/^Dealer: .* · Starter: /.test(p.textContent));
    const pegging=lines.find(p=>/^Pegging count: /.test(p.textContent));
    if(starter){
      const raw=starter.textContent, m=raw.match(/^(Dealer: .*) · Starter: (face down|(?:10|[2-9JQKA])[♣♦♥♠])$/);
      if(m){
        starter.replaceChildren();starter.classList.add('fg-crib-starter');
        element(starter,'span','fg-phone-pile-text',raw);
        const visual=element(starter,'span','fg-crib-visual');
        element(visual,'span','',m[1]+' · Starter');
        if(m[2]==='face down'){
          const back=element(visual,'span','castle-card back');back.setAttribute('aria-label','Face-down starter');
        }else visual.append(FGPublicCardFace(m[2],'fg-crib-face'));
      }
    }
    if(pegging){
      const raw=pegging.textContent, m=raw.match(/^(Pegging count: \d+) · Cards: (.*)$/);
      const cards=m?.[2].match(/(?:10|[2-9JQKA])[♣♦♥♠]/g)||[];
      if(cards.length){
        pegging.replaceChildren();pegging.classList.add('fg-crib-pegging');
        element(pegging,'span','fg-phone-pile-text',raw);
        const visual=element(pegging,'span','fg-crib-visual');
        element(visual,'span','',m[1]);
        const row=element(visual,'span','fg-crib-plays');
        for(const c of cards)row.append(FGPublicCardFace(c,'fg-crib-face'));
      }
    }
  }
  function blackjack(panel){
    const g=gameState.family;
    const n=isHost?g.stock?.length:g.shoeCount;
    if(!Number.isInteger(n)||n<0)return;
    const dealer=panel.querySelector(':scope > .castle-row');
    if(!dealer)return;
    const station=element(null,'div','fg-blackjack-shoe');
    dealer.before(station);
    station.append(dealer);
    pile(station,'Shoe',n);
  }
  function canasta(panel){
    // One physical discard pile: face-up top card and public size, not a duplicate back.
    const count=panel.querySelector('.castle-pile-pair .counted-deck[aria-label^="Discards:"]');
    const row=[...panel.querySelectorAll(':scope > .labeled-hand')].find(e=>e.querySelector('strong')?.textContent==='Discard');
    const top=row?.querySelector('.castle-card:not(.back)');
    if(!count||!top)return;
    const n=count.querySelector('.deck-count')?.textContent;
    const slot=count.closest('.counted-pile');
    if(slot?.firstElementChild&&n)slot.firstElementChild.textContent='Discard · '+n;
    top.classList.toggle('fg-face-stack',Number(n)>1);
    count.replaceWith(top);
    row.remove();
  }
  function arrange(){
    const screen=document.getElementById('screen-game');
    const panel=screen?.querySelector('#castle-table > .castle-panel');
    if(!panel||panel.dataset.fgPublicPiles!==undefined)return;
    const mode=gameState?.mode;
    const roster=panel.querySelector(':scope > .hearts-seats');
    if(mode==='hearts')hearts(panel,roster);
    else if(mode==='spades')spades(panel,roster);
    else if(mode==='bridge'||mode==='euchre')teamTricks(panel,roster,mode);
    else if(mode==='gofish')books(panel,roster);
    else if(mode==='durak')durak(panel);
    else if(mode==='cribbage')cribbage(panel);
    else if(mode==='blackjack')blackjack(panel);
    else if(mode==='canasta')canasta(panel);
    else return;
    panel.dataset.fgPublicPiles='';
    paintTableBacks(screen);
  }
  const render=renderGameTable;
  renderGameTable=function(...args){const r=render.apply(this,args);arrange();return r;};
})();
