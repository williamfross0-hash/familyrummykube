// Draw-one Klondike. Cards use suit * 13 + zero-based rank.
(() => {
  const suits = ['♣', '♦', '♥', '♠'];
  const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const rank = card => card % 13;
  const suit = card => Math.floor(card / 13);
  const red = card => [1,2].includes(suit(card));
  const name = card => ranks[rank(card)] + suits[suit(card)];
  const below = (lower, upper) => rank(lower) === rank(upper) + 1 && red(lower) !== red(upper);
  let deal, selected, previous, table, message, piles;
  function freshDeal() {
    const deck = Array.from({length:52}, (_, i) => i);
    for (let i=51; i>0; i--) {
      const j=Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    const columns=Array.from({length:7},(_,i)=>({cards:[],hidden:i}));
    for (let row=0;row<7;row++) for (let i=row;i<7;i++) columns[i].cards.push(deck.pop());
    return {id:'solitaire-'+crypto.randomUUID(),stock:deck,waste:[],columns,foundations:[[],[],[],[]],moves:0};
  }
  function stack(loc) {
    if (loc.zone==='column') return deal.columns[loc.pile].cards;
    if (loc.zone==='foundation') return deal.foundations[loc.pile];
    return deal.waste;
  }
  function movable(loc) {
    const cards=stack(loc);
    if (loc.index<0 || loc.index>=cards.length) return false;
    if (loc.zone!=='column') return loc.index===cards.length-1;
    return loc.index>=deal.columns[loc.pile].hidden &&
      cards.slice(loc.index+1).every((card,i)=>below(cards[loc.index+i],card));
  }
  function canPlace(from, to) {
    if (from.zone===to.zone && from.pile===to.pile) return false;
    const cards=stack(from), first=cards[from.index], target=stack(to);
    if (to.zone==='foundation') return from.index===cards.length-1 && suit(first)===to.pile && rank(first)===target.length;
    return to.zone==='column' && (target.length ? below(target.at(-1),first) : rank(first)===12);
  }
  function won() {return deal.foundations.every(p=>p.length===13)}
  function changed(text) {
    selected=null;deal.moves++;
    if (won()) {
      previous=null;
      awardRoundCoinsIfNeeded({familyId:deal.id,winnerId:myPlayerId,scores:[{id:myPlayerId,isWinner:true}]});
      text='You won! All 52 cards are on the foundations. '+roundRewardText();
    }
    drawBoard(text);
  }
  function choose(loc) {
    if (won()) return;
    if (selected && canPlace(selected,loc)) {
      previous=structuredClone(deal);
      const src=stack(selected), moved=src.splice(selected.index);
      stack(loc).push(...moved);
      if (selected.zone==='column') {
        const col=deal.columns[selected.pile];
        if (col.hidden && col.cards.length===col.hidden) col.hidden--;
      }
      changed('Moved '+name(moved[0])+'.');return;
    }
    if (selected && selected.zone===loc.zone && selected.pile===loc.pile && selected.index===loc.index) {
      selected=null;drawBoard('Selection cleared.');return;
    }
    if (movable(loc)) {
      selected=loc;drawBoard(name(stack(loc)[loc.index])+' selected. Choose a column or foundation.');return;
    }
    message.textContent='That move doesn’t fit. Build down in alternating colors, or up by suit on a foundation.';
  }
  function drawStock() {
    if (won() || (!deal.stock.length && !deal.waste.length)) return;
    previous=structuredClone(deal);
    if (deal.stock.length) {
      const card=deal.stock.pop();deal.waste.push(card);changed('Drew '+name(card)+'.');
    } else {
      deal.stock=deal.waste.reverse();deal.waste=[];changed('Waste returned to stock.');
    }
  }
  function control(parent,label,click,cls) {
    const el=document.createElement('button');el.type='button';el.className=cls;el.textContent=label;
    el.onclick=click;parent.append(el);return el;
  }
  function slot(parent,loc,card,empty) {
    let el;
    if (card==null) {
      el=control(parent,empty,()=>choose(loc),'sol-card sol-empty');
    } else {
      el=cardElement(parent,'button',name(card),'sol-card castle-card');
      el.type='button';el.classList.toggle('red',red(card));el.onclick=()=>choose(loc);
      const active=selected && selected.zone===loc.zone && selected.pile===loc.pile && (selected.index===loc.index||loc.zone==='column'&&loc.index>=selected.index);
      el.setAttribute('aria-pressed',String(!!active));el.classList.toggle('sol-selected',!!active);
    }
    if(card!=null&&movable(loc)){
      const from=()=>selected?.zone==='column'&&loc.zone==='column'&&selected.pile===loc.pile&&selected.index<=loc.index?selected:loc;
      FGDrag.bind(el,target=>{
        const b=target?.closest('.sol-card[data-zone]');if(!b||!piles.contains(b))return null;
        const to={zone:b.dataset.zone,pile:Number(b.dataset.pile),index:Number(b.dataset.index)};
        return ['column','foundation'].includes(to.zone)&&canPlace(from(),to)?b:null;
      },b=>{selected=from();choose({zone:b.dataset.zone,pile:Number(b.dataset.pile),index:Number(b.dataset.index)});},
      ()=>loc.zone==='column'?[...el.parentElement.querySelectorAll('button[data-index]')].filter(n=>Number(n.dataset.index)>=from().index):[el],()=>{selected=null;drawBoard('Selection cleared.');});
    }
    el.dataset.zone=loc.zone;el.dataset.pile=String(loc.pile);el.dataset.index=String(loc.index);
    return el;
  }
  function drawBoard(text) {
    const focus=document.activeElement;
    const restore=focus && piles.contains(focus) ? {...focus.dataset} : null;
    message.textContent = !selected && !won() && !text.startsWith('Select') ? text + ' Select a face-up card or use the stock.' : text;
    piles.replaceChildren();
    table.querySelector('[data-sol-moves]').textContent='Moves '+deal.moves;
    table.querySelector('[data-sol-undo]').disabled=!previous;
    const stock=control(piles,deal.stock.length?String(deal.stock.length):'↻',drawStock,
      'sol-card '+(deal.stock.length?'castle-card back sol-stock':'sol-empty'));
    stock.dataset.zone='stock';stock.setAttribute('aria-label',deal.stock.length?'Draw from stock, '+deal.stock.length+' cards':'Recycle waste');
    stock.disabled=!deal.stock.length&&!deal.waste.length;
    const waste=slot(piles,{zone:'waste',pile:0,index:deal.waste.length-1},deal.waste.at(-1),'Waste');
    if (!deal.waste.length) waste.disabled=true;
    piles.append(document.createElement('span'));
    deal.foundations.forEach((f,i)=>{
      const b=slot(piles,{zone:'foundation',pile:i,index:f.length-1},f.at(-1),suits[i]);
      b.setAttribute('aria-label',suits[i]+' foundation, '+(f.length?name(f.at(-1)):'empty'));
    });
    const maxSpread=Math.max(1,...deal.columns.map(c=>c.hidden*.45+Math.max(0,c.cards.length-c.hidden-1)));
    piles.style.setProperty('--spread-units',maxSpread);
    deal.columns.forEach((col,i)=>{
      const lane=document.createElement('div');lane.className='sol-lane';piles.append(lane);
      if (!col.cards.length) {
        slot(lane,{zone:'column',pile:i,index:-1},null,'K').setAttribute('aria-label','Empty column '+(i+1));return;
      }
      col.cards.forEach((c,j)=>{
        let el;
        if(j<col.hidden) {
          el=document.createElement('span');el.className='sol-card castle-card back';el.setAttribute('aria-hidden','true');lane.append(el);
        } else el=slot(lane,{zone:'column',pile:i,index:j},c);
        el.style.setProperty('--offset',Math.min(j,col.hidden)*.45+Math.max(0,j-col.hidden));
      });
    });
    paintTableBacks(table);
    if (restore?.zone) {
      const next=[...piles.querySelectorAll('button')].find(el=>el.dataset.zone===restore.zone &&
        el.dataset.pile===restore.pile && el.dataset.index===restore.index);
      (next||stock).focus({preventScroll:true});
    }
  }
  function start() {
    if (!deal || won()) {deal=freshDeal();previous=null}
    selected=null;isOfflineMode=true;isHost=true;
    gameState=createInitialGameState('SOLO',storageGet('ftr_player_name')||'Player','solitaire',0);
    gameState.mode='solitaire';gameState.roundNumber=1;
    showScreen('screen-solitaire');table.hidden=false;
    drawBoard('Select a face-up card, then its destination.');table.querySelector('h1').focus();
  }
  function leave() {
    table.hidden=true;gameState=null;isHost=false;isOfflineMode=false;showScreen('screen-home');$('select-game-mode').focus();
  }
  const rules = 'Draw one card at a time. Recycle the waste when the stock is empty. Build each foundation from ace to king by suit. In the seven columns, stack cards in descending order with alternating colors. Select the first card of an ordered run to move the whole run. Only a king or a run starting with a king can fill an empty column.';
  const helpTab=document.querySelector('[data-tab="slapjack"]').cloneNode(false);
  helpTab.dataset.tab='solitaire';helpTab.textContent='Solitaire';
  document.querySelector('[data-tab="slapjack"]').after(helpTab);
  const helpPanel=document.getElementById('help-panel-slapjack').cloneNode(false);
  helpPanel.id='help-panel-solitaire';helpPanel.textContent=rules;
  document.getElementById('help-panel-slapjack').after(helpPanel);
  window.addEventListener('DOMContentLoaded',()=>{
    const mode=$('select-game-mode'),online=$('btn-create-online'),solo=$('btn-create-offline');
    const option=new Option('Solitaire (1 Player)','solitaire');
    mode.add(option,[...mode.options].find(o=>o.text.localeCompare(option.text)>0)||null);
    GAME_MODES.solitaire={id:'solitaire',name:'Solitaire',desc:'Draw-one Klondike. Build four foundations from ace to king.',forceTimer:0};
    const play=control(solo.parentElement,'Play Solitaire',start,solo.className);
    play.id='btn-play-solitaire';
    $('btn-show-rules-home').addEventListener('click',()=>{if(mode.value==='solitaire')helpTab.click()});
    function toggle() {
      const single=mode.value==='solitaire';
      play.hidden=!single;online.hidden=single;solo.hidden=single;
    }
    mode.addEventListener('change',toggle);toggle();
    table=document.createElement('section');table.id='screen-solitaire';table.hidden=true;
    table.className='felt-table';table.innerHTML=`
      <div class="sol-wrap"><header><h1 tabindex="-1">Solitaire</h1><span data-sol-moves></span>
      <div class="sol-actions"><button data-sol-undo>Undo</button><button data-sol-new>New deal</button><button data-sol-menu>Main menu</button></div></header>
      <details><summary>How to play</summary><p>${rules}</p></details>
      <p role="status" class="sol-status"></p><div class="sol-piles"></div></div>`;
    document.body.append(table);message=table.querySelector('.sol-status');piles=table.querySelector('.sol-piles');
    table.querySelector('[data-sol-undo]').onclick=()=>{if(previous){deal=previous;previous=null;selected=null;drawBoard('Move undone.')}};
    table.querySelector('[data-sol-new]').onclick=()=>{if(deal.moves && !won() && !confirm('Start a new deal and leave this one?'))return;deal=freshDeal();previous=null;selected=null;drawBoard('New deal.');};
    table.querySelector('[data-sol-menu]').onclick=leave;
  });
})();
