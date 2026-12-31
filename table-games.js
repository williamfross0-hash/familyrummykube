// Additional tables use the existing host-authoritative familyMove protocol.
const tableGames = new Map();
function registerTable(id, config) {
  tableGames.set(id, config);
  familyGames[id] = config;
  GAME_MODES[id] = {id, name:config.name, desc:config.description || config.rules, forceTimer:0};
  for (const select of [$('select-game-mode'), $('lobby-mode-select')]) {
    const seats = config.min === config.max ? config.min : config.min+'–'+config.max;
    const option = new Option(config.name+' ('+seats+' players)',id);
    select.add(option, Array.from(select.options).find(o=>o.text.localeCompare(option.text)>0) || null);
  }
  const tabs = document.querySelector('.rules-tabs');
  const button = tabs.querySelector('[data-tab="modes"]').cloneNode(false);
  button.dataset.tab=id;
  button.textContent=config.name;
  tabs.insertBefore(button,Array.from(tabs.children).find(b=>familyGames[b.dataset.tab] && b.textContent.localeCompare(config.name)>0) || tabs.lastElementChild);
  const panel=$('help-panel-howto').cloneNode(false);
  panel.id='help-panel-'+id;
  panel.classList.add('hidden');
  cardElement(panel,'h3',config.name);
  if (config.help) {
    for (const [heading, text] of config.help) {
      cardElement(panel,'h4',heading);
      cardElement(panel,'p',text);
    }
  } else cardElement(panel,'p',config.rules);
  $('help-panel-howto').after(panel);
}
// Public tabletop inventory: draw count and already-public discard top only.
function paintExtraCardPile(node,mode,label,g) {
  if(!['thirtyone','ninetynine','kingscorners','sequence'].includes(mode))return false;
  if(mode==='ninetynine'&&/^Total · \d+$/.test(label)){node.classList.add('fg-extra-public-info');return true;}
  if(/^Stock · \d+$/.test(label)&&Number.isInteger(g.stockCount)&&g.stockCount>=0){
    node.textContent='';node.classList.add('fg-extra-public-pile');
    const stock=renderCountedDeck(node,'Stock',g.stockCount);
    stock.classList.add('fg-public-pile');
    cardElement(stock,'span',label,'fg-pile-count-compact');
    return true;
  }
  if(mode!=='kingscorners'&&label.startsWith('Discard · ')){
    const top=g.discard.at(-1);
    const face=top&&FGPublicCardFace(fgName(top),'fg-extra-discard-face');
    if(!face){node.classList.add('fg-extra-public-pile');return true;} // No phantom card when empty.
    node.textContent='';node.classList.add('fg-extra-public-pile');
    cardElement(node,'span',label,'fg-phone-pile-text');
    const visual=cardElement(node,'span','','fg-extra-discard-visual');
    cardElement(visual,'span','Discard');
    face.setAttribute('aria-label','Discard top '+fgName(top));
    visual.append(face);
    return true;
  }
  return false;
}
function tableDeal(g,count) {
  for (const p of gameState.players) p.rack=g.stock.splice(0,count);
}
function tableNext(seat) { gameState.turnIndex=fgNext(seat); }
function tableWin(g,seat,reason) { fgFinish(g,fgZeros().map((_,i)=>Number(i===seat)),true,reason); }
function dominoStyle(player) {
  const owner = player.isBot ? gameState.players.find(p => p.isHost) : player;
  const id = owner?.id === myPlayerId ? wallet.equippedTiles : owner?.tileStyleId;
  return (SHOP_TILES.find(style => style.id === id) || SHOP_TILES[0]).preview;
}
const dominoPips = [[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8],[0,2,3,4,5,6,8],[0,1,2,3,5,6,7,8],[0,1,2,3,4,5,6,7,8]];
function paintDomino(el, tile, player) {
  el.textContent = '';
  el.setAttribute('aria-label', tile.a + ' by ' + tile.b);
  el.classList.add('pip-face');
  el.style.background = dominoStyle(player);
  for (const value of [tile.a, tile.b]) {
    const half = cardElement(el, 'span', '', 'pip-half');
    half.setAttribute('aria-hidden', 'true');
    for (const position of dominoPips[value]) {
      const dot = cardElement(half, 'i', '', 'domino-pip');
      dot.style.gridArea = (1 + Math.floor(position / 3)) + ' / ' + (1 + position % 3);
    }
  }
}
(() => {
  const start=startKids, moves=fgMoves, view=fgView, render=renderFamily;
  startKids=function(g,mode) {
    const rules=tableGames.get(mode);
    if (!rules) return start(g,mode);
    g.public={};
    rules.start(g);
  };
  fgMoves=function(seat=gameState.turnIndex) {
    const rules=tableGames.get(gameState.mode);
    if (!rules) return moves(seat);
    const result=[];
    rules.moves(gameState.family,seat,gameState.players[seat].rack,(label,run,weight=0,card=null,target=null)=>{
      result.push({label,run,weight,card:card?.id,target});
    });
    return result;
  };
  fgView=function(seat) {
    if (!tableGames.has(gameState.mode)) return view(seat);
    const g=gameState.family;
    const rules=tableGames.get(gameState.mode);
    const canAct=rules.canAct ? rules.canAct(g,seat) : seat===gameState.turnIndex;
    return {id:g.id,turn:rules.turnToken ? rules.turnToken(g,seat) : g.turn,
      phase:rules.prompt ? rules.prompt(g,seat) : g.phase,hand:g.hand,score:g.score,table:g.public,
      stockCount:g.stock.length,discard:g.discard.slice(-1),note:g.note,
      ...(rules.privateView ? rules.privateView(g,seat) : {}),
      choices:gameState.status==='playing' && canAct ? fgMoves(seat).map(({label,card,target})=>({label,card,target})):[]};
  };
  renderFamily=function(me) {
    const rules=tableGames.get(gameState.mode);
    if (!rules) return render(me);
    const root=$('castle-table');
    root.replaceChildren();
    if (!me) return;
    const g=isHost?fgView(gameState.players.indexOf(me)):gameState.family;
    if (rules.render) return rules.render(root,me,g);
    const table=cardPanel(root,rules.name+' · Hand '+g.hand);
    const ninetyNine=gameState.mode==='ninetynine';
    const memory=gameState.mode==='concentration';
    if(memory){table.classList.add('fg-memory-table');$('game-mode-badge').textContent='Concentration (24)';}
    const stableSeats=!rules.domino && gameState.mode!=='sequence';
    const rosterClass=stableSeats?'extra-seats fg-stable-extra-seats'+(ninetyNine?' ninetynine-seats':'')+(memory?' fg-memory-seats':''):'extra-seats';
    const seats=cardElement(table,'div','',rosterClass);
    if(stableSeats) {
      const n=gameState.players.length;
      seats.style.setProperty('--nn-columns',String(n));
      seats.style.setProperty('--nn-compact-columns',String(Math.min(n,4)));
      seats.dataset.seatCount=String(n);
      if(ninetyNine)table.classList.add('ninetynine-table');
      if(ninetyNine || gameState.mode==='thirtyone')table.classList.add('fg-expanded-card-table');
    }
    if(rules.domino) {
      table.classList.add('fg-domino-table');
      seats.classList.add('domino-seats');
      seats.dataset.seatCount=String(gameState.players.length);
      if (gameState.players.length <= 4) seats.classList.add('draw-domino-seats');
    }
    for (const [i,p] of gameState.players.entries()) {
      const seat=cardElement(seats,'div','','extra-seat');
      seat.dataset.backOwner=p.id;
      if(i===gameState.turnIndex)seat.setAttribute('aria-current','true');
      const count=isHost || p===me?p.rack.length:p.rackCount;
      if(stableSeats) {
        // Turn ownership is shown by the frame, not a glyph that changes name width.
        const name=cardElement(seat,'strong',p.name,'nn-name');
        name.title=p.name;
        const stats=cardElement(seat,'div','','nn-stats');
        if(memory)cardElement(stats,'span','Pairs: '+g.table.points[i],'nn-card-count');
        else cardElement(stats,'span',rules.seatStats?rules.seatStats(g,i,count):'Cards: '+count,'nn-card-count');
        if(ninetyNine)cardElement(stats,'span','Lives: '+g.table.lives[i],'ninetynine-lives');
        if(!memory && (!['sevens','knockoutwhist'].includes(gameState.mode) || p!==me)) {
          const hand=cardElement(seat,'div','','nn-hand');
          renderCountedDeck(hand,'Hand',count);
        }
        if(gameState.mode==='knockoutwhist'){
          const captured=g.table.wins[i]*(g.table.dealPlayers??g.table.alive.filter(Boolean).length);
          const taken=renderCountedDeck(seat,'Taken',captured);
          taken.classList.add('fg-whist-taken','fg-public-pile');
          cardElement(taken,'span','Taken · '+captured,'fg-pile-count-compact');
        }
        const action=cardElement(seat,'div','','nn-seat-action');
        if (!p.connected && isHost && !p.isBot) appendBotTakeover(action,p);
        continue;
      }
      cardElement(seat,'strong',p.name+(rules.seatLabel?' · '+rules.seatLabel(i):'')+(i===gameState.turnIndex?' ◀':''));
      if (rules.domino) {
        const stack=cardElement(seat,'span',String(count),'domino-count');
        stack.style.background=dominoStyle(p);
        if(rules.seatScore)cardElement(seat,'small',rules.seatScore(g,i)+' pts','domino-score');
      } else if(gameState.mode!=='sequence' || p!==me) renderCountedDeck(seat,'Hand',count);
      if (!p.connected && isHost && !p.isBot) appendBotTakeover(seat,p);
    }
    const active=!isHostDisconnected && g.choices.length>0;
    $('turn-status-text').textContent=(active?'Your turn':gameState.players[gameState.turnIndex].name)+' · '+g.phase;
    const submit=i=>sendAction({type:'familyMove',round:g.id,turn:g.turn,choice:i});
    const board=cardElement(table,'div','','extra-board');
    if (rules.pips) {
      const chain = cardElement(table, 'div', '', 'domino-chain');
      board.before(chain);
      if (rules.renderBranches) rules.renderBranches(chain,g,submit);
      else for (const [j,tile] of g.table.chain.entries()) {
        const piece=cardElement(chain,'span','','domino-piece');paintDomino(piece,tile,gameState.players[tile.seat]);
        if(g.table.chain.length>1&&(j===0||j===g.table.chain.length-1))piece.dataset.dropTarget=j===0?'left':'right';
      }
    }
    if(rules.renderBoard) rules.renderBoard(board,g);
    const targets=rules.renderBoard?[]:rules.board(g);
    const memoryTheme=memory?FGMemorySets.current():null;
    if(memory)FGMemorySets.skin(table,memoryTheme);
    if(rules.grid) board.classList.add(rules.grid);
    let pickedPile=null;
    function clearPile(){pickedPile?.node.removeAttribute('data-fg-selected');pickedPile?.node.setAttribute('aria-pressed','false');pickedPile=null;}
    if(active&&gameState.mode==='kingscorners')board.addEventListener('click',e=>{
      const dest=e.target.closest('[data-drop-target]'),move=pickedPile?.legal.find(m=>String(m.to)===dest?.dataset.dropTarget);
      if(move){e.preventDefault();e.stopImmediatePropagation();submit(move.i);}
    },true);
    for(const [key,label,style,art] of targets) {
      const i=g.choices.findIndex(m=>m.target===key && key!=null && m.card==null);
      const inventoryCell=['thirtyone','ninetynine','kingscorners'].includes(gameState.mode)&&/^(Stock|Discard) · /.test(label);
      const node=cardElement(board,active && i>=0?'button':inventoryCell?'div':'span',label,'extra-cell');
      if(key!=null)node.dataset.dropTarget=String(key);
      if(style) node.classList.add(style);
      if(memory){
        const state=g.table.cells[Number(key)];
        node.textContent='';node.dataset.memoryCard=String(key);
        const name=FGMemorySets.paintCard(node,state,memoryTheme);
        node.setAttribute('aria-label',name+' · card '+(Number(key)+1));
      }else if(art) {const image=cardElement(node,'img');image.src=art;image.alt='';}
      // Render public draw counts as actual face-down domino piles. Bergen
      // exposes only the drawable count, excluding its two reserved dominoes.
      const yard=rules.domino&&/^(Boneyard|Available to draw) · (-?\d+)$/.exec(label);
      if(yard){
        const count=Math.max(0,Number(yard[2]));
        node.classList.add('domino-boneyard');
        if(gameState.mode==='chickenfoot')node.classList.add('chicken-boneyard');
        node.textContent='';
        cardElement(node,'span',yard[1]);
        const pile=cardElement(node,'span',String(count),'domino-count domino-yard-stack');
        pile.style.background=dominoStyle(me);
        pile.dataset.stack=count===0?'empty':count===1?'single':'many';
        pile.setAttribute('aria-label',count+' face-down dominoes available');
      }
      paintExtraCardPile(node,gameState.mode,label,g);
      if(active && i>=0){node.onclick=()=>submit(i);node.title=g.choices[i].label;}
      if(active&&gameState.mode==='kingscorners'&&key!=null){
        const legal=g.choices.flatMap((m,i)=>Array.isArray(m.target)&&m.target[0]===key?[{to:m.target[1],i}]:[]);
        if(legal.length){
          node.onclick=()=>{const same=pickedPile?.node===node;clearPile();if(!same){pickedPile={node,legal};node.setAttribute('data-fg-selected','');node.setAttribute('aria-pressed','true');}};
          FGDrag.bind(node,hit=>{
          const dest=hit?.closest('[data-drop-target]');
          return dest&&board.contains(dest)&&legal.some(m=>String(m.to)===dest.dataset.dropTarget)?dest:null;
        },dest=>submit(legal.find(m=>String(m.to)===dest.dataset.dropTarget).i),()=>[node],clearPile);}
      }

    }
    if(memory){
      const stage=cardElement(table,'div','','fg-memory-stage');
      FGBoardTable.surround(stage,board,gameState.players,gameState.players.indexOf(me),gameState.turnIndex,null,null,null,{detail:s=>'Pairs: '+g.table.points[s]});
      seats.remove();table.querySelector(':scope > h3')?.remove();
    }else if(gameState.mode==='sequence'){
      table.classList.add('fg-sequence-table');
      const stage=cardElement(table,'div','','fg-sequence-stage');
      FGBoardTable.surround(stage,board,gameState.players,gameState.players.indexOf(me),gameState.turnIndex,null,null,null,{rows:Array.from(seats.children)});
      seats.remove();
      const side=cardElement(table,'div','','fg-sequence-info');
      const heading=table.querySelector(':scope > h3');if(heading)side.append(heading);
      if(rules.summary)cardElement(side,'p',rules.summary(g));
      if(g.note)cardElement(side,'p',g.note);
      const inventory=cardElement(side,'div','','fg-sequence-inventory');
      if(Number.isInteger(g.stockCount)&&g.stockCount>=0){
        const stock=cardElement(inventory,'div','','fg-extra-public-pile');
        paintExtraCardPile(stock,'sequence','Stock · '+g.stockCount,g);
      }
      if(Array.isArray(g.discard)){
        const top=g.discard.at(-1),label='Discard · '+(top?fgName(top):'Empty');
        const discard=cardElement(inventory,'div',label,'fg-extra-public-pile');
        paintExtraCardPile(discard,'sequence',label,g);
      }
      FGBoardTable.tools(stage,side);
    }else{
      if(rules.summary) cardElement(table,'p',rules.summary(g));
      if(g.note) cardElement(table,'p',g.note);
    }
    const hand=cardPanel(root,memory?'Concentration':(rules.domino?'Your rack':'Your hand')+' · '+g.phase);
    const row=cardElement(hand,'div','','castle-row');
    if(rules.handInfo) cardElement(hand,'small',rules.handInfo(me.rack));
    for(const c of me.rack) {
      const i=g.choices.findIndex(m=>m.card===c.id && m.target==null);
      const label=rules.domino?c.a+'│'+c.b:fgName(c);
      const el=cardElement(row,active && i>=0?'button':'span',label,rules.domino?'domino-piece':'castle-card');
      if(rules.pips) paintDomino(el,c,me);
      if(!rules.domino && [1,2].includes(c.suit)) el.classList.add('red');
      if(active && i>=0){el.onclick=()=>submit(i);el.title=g.choices[i].label;}
      if(active&&i>=0&&(rules.domino||['sequence','kingscorners'].includes(gameState.mode))){
        const legal=g.choices.filter(m=>m.card===c.id&&m.target!=null);
        if(legal.length)FGDrag.bind(el,hit=>{
          if(!hit||!table.contains(hit))return null;
          const cell=hit.closest('[data-drop-target]');
          if(cell)return legal.some(m=>String(m.target)===cell.dataset.dropTarget)?cell:null;
          if(rules.pips){
            const branch=hit.closest('.chicken-arm');
            if(branch&&legal.some(m=>String(m.target)===branch.dataset.dropTarget))return branch;
            const chain=hit.closest('.domino-chain');
            if(chain&&legal.length===1)return chain;
          }
          return rules.domino&&legal.length===1?table:null;
        },hit=>{
          const target=hit.dataset.dropTarget,choice=g.choices.findIndex(m=>m.card===c.id&&m.target!=null&&(target!=null?String(m.target)===target:legal.length===1&&m.target===legal[0].target));
          if(choice>=0)submit(choice);
        });
      }

    }
    const actions=cardElement(hand,'div','','castle-row');
    g.choices.forEach((m,i)=>{
      if(m.card!=null || m.target!=null || !active)return;
      cardElement(actions,'button',m.label,'castle-action').onclick=()=>submit(i);
    });
  };
})();

(() => {
  function score(rack) {
    const sums=[0,0,0,0];
    rack.forEach(c=>sums[c.suit]+=c.rank===14?11:Math.min(10,c.rank));
    return Math.max(...sums);
  }
  function finish(g,reason) {
    fgFinish(g,gameState.players.map(p=>score(p.rack)),true,reason);
  }
  registerTable('thirtyone',{name:'Thirty-One',min:2,max:8,deck:52,handInfo:r=>'Best suit · '+score(r),
    rules:'Single-hand Scat. Score your best suit in three cards. Aces count 11, face cards 10. Draw from stock or discard, then discard one. You cannot immediately return a card taken from the discard pile. Knock instead of drawing to give everyone else one final turn. A score of 31 wins immediately. If the stock runs out, finish the current turn and compare hands. Highest score wins, including ties.',
    start(g){tableDeal(g,3);g.discard.push(g.stock.pop());g.phase='Draw or knock';g.knocker=null;
      if(gameState.players.some(p=>score(p.rack)===31))finish(g,'31 on the deal');},
    moves(g,s,r,add){
      if(g.phase==='Discard'){
        for(const c of r)if(c.id!==g.pickup)add('Discard '+fgName(c),()=>{
          fgRemove(r,[c]);g.discard.push(c);g.pickup=null;tableNext(s);g.phase='Draw or knock';
          if(score(r)===31 || gameState.turnIndex===g.knocker || !g.stock.length)finish(g,'Hands compared');
        },score(r.filter(x=>x!==c)),c);
      }else{
        for(const [label,pile] of [['stock',g.stock],['discard',g.discard]]) {
          const top=pile.at(-1);
          const improves=label==='discard' && r.some(c=>score([...r.filter(x=>x!==c),top])>score(r));
          add('Draw from '+label,()=>{r.push(pile.pop());g.pickup=label==='discard'?top.id:null;g.phase='Discard';},improves?3:label==='stock'?1:0);
        }
        if(g.knocker===null)add('Knock',()=>{g.knocker=s;g.note=gameState.players[s].name+' knocked. One last turn each.';tableNext(s);},score(r)>=24?5:0);
      }
    },board:g=>[[null,'Stock · '+g.stockCount],[null,'Discard · '+(g.discard.length?fgName(g.discard[0]):'Empty')]]});
})();

(() => {
  registerTable('germanwhist',{name:'German Whist',min:2,max:2,deck:52,
    rules:'Deal 13 cards each. The first face-up stock card sets trump for the whole hand. Follow the led suit if possible. The higher trump wins, otherwise the higher card of the led suit wins. The winner leads next and takes the face-up prize; the loser takes the next stock card unseen. Only the last 13 tricks score. Win at least seven of them to win the hand.',
    start(g){tableDeal(g,13);g.public.prize=g.stock.pop();g.public.trump=g.public.prize.suit;g.public.trick=[];g.public.won=[0,0];g.phase='Play a card';},
    moves(g,s,r,add){
      const t=g.public,lead=t.trick[0]?.card;
      const follows=r.some(c=>c.suit===lead?.suit);
      for(const c of r.filter(c=>!follows || c.suit===lead.suit)){
        const beats=lead && ((c.suit===lead.suit && c.rank>lead.rank) || (c.suit===t.trump && lead.suit!==t.trump));
        const valuable=!t.prize || t.prize.suit===t.trump || t.prize.rank>=10;
        add('Play '+fgName(c),()=>{
          fgRemove(r,[c]);t.trick.push({seat:s,card:c});
          if(!lead){tableNext(s);return;}
          const winner=beats?s:1-s;
          g.note=gameState.players[winner].name+' won '+t.trick.map(x=>fgName(x.card)).join(' / ')+'.';
          if(t.prize){
            gameState.players[winner].rack.push(t.prize);gameState.players[1-winner].rack.push(g.stock.pop());
            t.prize=g.stock.pop() || null;
          }else t.won[winner]++;
          t.trick=[];gameState.turnIndex=winner;
          if(!r.length)fgFinish(g,t.won,true,'Final 13 tricks scored');
        },lead?(valuable && beats?30:0)-c.rank:(valuable?c.rank:-c.rank),c);
      }
    },
    seatStats:(g,i)=>'Tricks: '+g.table.won[i],
    renderBoard(board,g){
      board.classList.add('whist-board');
      const supply=cardElement(board,'div','','whist-supply');
      if(g.table.prize){
        const stock=cardElement(supply,'div','','whist-stock');
        renderCountedDeck(stock,'Stock',g.stockCount);
        const prize=cardElement(supply,'div','','whist-prize');
        cardElement(prize,'span','Prize','whist-pile-label');
        const face=FGPublicCardFace(fgName(g.table.prize),'whist-face');
        face.setAttribute('aria-label','Face-up prize '+fgName(g.table.prize));
        prize.append(face);
      }else {
        cardElement(supply,'span','Scoring tricks');
        for(const [i,won] of g.table.won.entries()){
          const taken=renderCountedDeck(supply,gameState.players[i].name+' taken',won*2);
          taken.classList.add('fg-public-pile');taken.dataset.backOwner=gameState.players[i].id;
          cardElement(taken,'span',gameState.players[i].name+' taken · '+won*2,'fg-pile-count-compact');
        }
      }
      // Each completed first-phase trick consumes two cards; these are not scoring captures.
      const spent=26-(g.table.prize?g.stockCount+1:0);
      const cleared=renderCountedDeck(supply,'Spent',spent);
      cleared.classList.add('fg-public-pile');
      cardElement(cleared,'span','Spent · '+spent,'fg-pile-count-compact');
      const field=cardElement(board,'div','','whist-field');
      cardElement(field,'p','Trump '+castleSuits[g.table.trump],'whist-trump');
      const trick=cardElement(field,'div','','whist-trick');
      for(const entry of [...g.table.trick].sort((a,b)=>a.card.rank-b.card.rank)){
        const slot=cardElement(trick,'div','','whist-play');
        slot.append(FGPublicCardFace(fgName(entry.card),'whist-face'));
        cardElement(slot,'span',gameState.players[entry.seat].name);
      }
    },board:g=>[[null,'Trump '+castleSuits[g.table.trump]],[null,g.table.prize?'Prize '+fgName(g.table.prize):'Scoring tricks'],
      [null,'Tricks · '+g.table.won.join(' – ')],...[...g.table.trick].sort((a,b)=>a.card.rank-b.card.rank).map(x=>[null,fgName(x.card)])]});
})();

(() => {
  const red=c=>c.suit===1 || c.suit===2;
  const label=i=>(i<4?'Side '+(i+1):'Corner '+(i-3));
  function fits(c,pile,i){
    const top=pile.at(-1);
    return top?fgLow(top)===fgLow(c)+1 && red(top)!==red(c):i<4 || c.rank===13;
  }
  registerTable('kingscorners',{name:'Kings in the Corners',min:2,max:4,deck:52,grid:'kings-layout',
    rules:'Deal seven cards each and start four side piles. Build down in alternating colors, with aces low. Only a king can start an empty corner. Select a card or a whole pile, then a highlighted destination. Any card can fill an empty side. Make as many plays as you like, then draw one to end your turn. First empty hand wins. If the stock is empty and everyone passes without playing, fewest cards wins.',
    start(g){tableDeal(g,7);g.public.piles=Array.from({length:8},(_,i)=>i<4?[g.stock.pop()]:[]);g.selected=null;g.passes=0;g.phase='Choose a card or pile';},
    moves(g,s,r,add){
      const piles=g.public.piles;
      function destinations(c,src){return piles.map((pile,i)=>i!==src && fits(c,pile,i) && (src===null || pile.length || (i>=4 && src<4))?i:-1).filter(i=>i>=0);}
      function place(c,src,i){
          if(src===null){fgRemove(r,[c]);piles[i].push(c);}else piles[i].push(...piles[src].splice(0));
          g.selected=null;g.played=true;g.phase='Choose a card or pile';
          if(!r.length)tableWin(g,s,'Empty hand');
      }
      if(g.selected){
        const {card,src}=g.selected,c=src===null?r.find(x=>x.id===card):piles[src][0];
        for(const i of destinations(c,src))add('Place on '+label(i),()=>place(c,src,i),10+(piles[i].length?3:0)+(i>=4?2:0),null,i);
        add('Cancel',()=>{g.selected=null;g.phase='Choose a card or pile';},-1);
        return;
      }
      const select=(card,src)=>{g.selected={card:card.id,src};g.phase='Choose a destination';};
      for(const c of r)if(destinations(c,null).length){add('Play '+fgName(c),()=>select(c,null),20+fgLow(c),c);for(const i of destinations(c,null))add('Place '+fgName(c)+' on '+label(i),()=>place(c,null,i),-100,c,i);}
      for(const [i,p] of piles.entries())if(p.length && destinations(p[0],i).length){add('Move '+label(i),()=>select(p[0],i),5,null,i);for(const j of destinations(p[0],i))add('Move '+label(i)+' to '+label(j),()=>place(p[0],i,j),-100,null,[i,j]);}
      add(g.stock.length?'Draw and end turn':'End turn',()=>{
        if(g.stock.length){r.push(g.stock.pop());g.passes=0;}else g.passes=g.played?0:g.passes+1;
        g.played=false;tableNext(s);
        if(g.passes>=gameState.players.length)fgFinish(g,gameState.players.map(p=>p.rack.length),true,'Blocked table · fewest cards wins',true);
      });
    },board:g=>[4,0,5,1,null,2,6,3,7].map(i=>i===null?[null,'Stock · '+g.stockCount]:[i,label(i)+' · '+(g.table.piles[i].length?fgNames(g.table.piles[i]):'Empty')])});
})();

(() => {
  const pips=d=>d.a+d.b;
  const tileName=d=>d.a+'│'+d.b;
  const trainName=i=>i===gameState.players.length?'Mexican train':gameState.players[i].name+'’s train';
  function finish(g,why){
    fgFinish(g,gameState.players.map(p=>p.rack.reduce((sum,d)=>sum+pips(d),0)),g.hand===13,why,true);
  }
  registerTable('mexicantrain',{name:'Mexican Train Dominoes',min:2,max:8,deck:91,domino:true,summary:g=>'Totals · '+gameState.players.map((p,i)=>p.name+' '+g.score[i]).join(' · '),
    rules:'Play 13 rounds with a double-twelve set. Deal 15 tiles each with 2–4 players, 12 with 5–6, or 10 with 7–8. The station starts at double twelve and drops one pip each round. Each turn play one matching domino on your own train, the shared Mexican train, or a marked personal train. Cover a double before playing elsewhere. If you cannot play, draw one and play it if possible. Otherwise your train opens to others. Playing on your own train closes it. Going out ends the round, including on a double. A full table of passes with an empty boneyard also ends it. Count the pips left in hand, with blanks worth zero. Lowest total after double blank wins.',
    start(g){
      const t=g.public,n=gameState.players.length;
      t.engine=13-g.hand;t.trains=Array.from({length:n+1},()=>[]);t.marked=Array(n).fill(false);
      t.double=null;g.stock=[];
      for(let a=0;a<=12;a++)for(let b=a;b<=12;b++)if(a!==t.engine || b!==t.engine)g.stock.push({id:a*13+b,a,b});
      shuffleDeck(g.stock);tableDeal(g,n<=4?15:n<=6?12:10);
      g.phase='Select a domino';g.selected=null;g.drawn=null;g.passes=0;
    },
    moves(g,s,r,add){
      const t=g.public,n=gameState.players.length;
      const end=i=>t.trains[i].at(-1)?.b??t.engine;
      const targets=d=>t.trains.map((_,i)=>{
        const open=t.double!==null?i===t.double:i===s || i===n || t.marked[i];
        return open && (d.a===end(i) || d.b===end(i))?i:-1;
      }).filter(i=>i>=0);
      const place=(d,i)=>{
          const a=end(i),b=d.a===a?d.b:d.a;
          t.trains[i].push({a,b});fgRemove(r,[d]);g.selected=null;g.drawn=null;g.passes=0;
          if(i===s)t.marked[s]=false;
          t.double=a===b?i:null;g.phase='Select a domino';
          if(!r.length)finish(g,'A player emptied their rack');
          else if(t.double===null)tableNext(s);
        };
      if(g.selected!==null){
        const d=r.find(x=>x.id===g.selected);
        for(const i of targets(d))add('Play on '+trainName(i),()=>place(d,i),i===s?3:2,null,i);
        add('Cancel',()=>{g.selected=null;g.phase='Select a domino';},-1);
        return;
      }
      const playable=r.filter(d=>(g.drawn===null || d.id===g.drawn) && targets(d).length);
      for(const d of playable){add('Play '+tileName(d),()=>{g.selected=d.id;g.phase='Choose a train';},1+pips(d),d);for(const i of targets(d))add('Place on '+trainName(i),()=>place(d,i),-100,d,i);}
      if(playable.length)return;
      if(g.drawn===null && g.stock.length){
        add('Draw one domino',()=>{const d=g.stock.pop();r.push(d);g.drawn=d.id;g.passes=0;});
      }else add('Mark train and pass',()=>{
        t.marked[s]=true;g.drawn=null;tableNext(s);
        if(!g.stock.length && ++g.passes>=n)finish(g,'All trains blocked');
      });
    },board:g=>[[null,'Station '+g.table.engine+'│'+g.table.engine],[null,'Boneyard · '+g.stockCount],
      ...g.table.trains.map((train,i)=>[i,trainName(i)+' · '+(train.length?tileName(train.at(-1)):'Start '+g.table.engine)+
        (g.table.double===i?' · Cover double':g.table.marked[i]?' · Open':'')])]});
})();

(() => {
  const colors=['Blue','Green','Red'];
  const corners=new Set([0,9,90,99]);
  const lines=[];
  for(let y=0;y<10;y++)for(let x=0;x<10;x++)for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
    if(x+4*dx<0 || x+4*dx>9 || y+4*dy>9)continue;
    lines.push(Array.from({length:5},(_,k)=>(y+k*dy)*10+x+k*dx));
  }
  const team=s=>gameState.players.length===4?s%2:s;
  const oneEye=c=>c.rank===11 && ['♥','♠'].includes(castleSuits[c.suit]);
  function targets(t,c,side){
    const spots=[];
    for(let i=0;i<100;i++){
      if(corners.has(i))continue;
      if(oneEye(c)){
        if(t.chips[i]!==null && t.chips[i]!==side && !t.locked.includes(i))spots.push(i);
      }else if(t.chips[i]===null && (c.rank===11 || t.faces[i]===fgName(c)))spots.push(i);
    }
    return spots;
  }
  function strength(t,i,side){
    let best=0;
    for(const line of lines){
      if(!line.includes(i))continue;
      const friendly=line.filter(j=>t.chips[j]===side || corners.has(j)).length;
      const enemy=line.filter(j=>t.chips[j]!==null && t.chips[j]!==side).length;
      best=Math.max(best,!enemy?friendly*3:0,enemy>=3?enemy*2:0);
    }
    return best;
  }
  function replaceCard(g,r,c){
    fgRemove(r,[c]);g.discard.push(c);
    if(!g.stock.length){g.stock=g.discard.splice(0);shuffleDeck(g.stock);}
    r.push(g.stock.pop());
  }
  function endTurn(g,s){g.selected=null;g.swapped=false;g.phase='Select a card';tableNext(s);}
  registerTable('sequence',{name:'Sequence',min:2,max:4,deck:104,grid:'sequence-layout',seatLabel:i=>colors[team(i)],summary:g=>'Lines · '+g.table.lines.slice(0,gameState.players.length===3?3:2).map((xs,i)=>colors[i]+' '+xs.length).join(' · '),
    rules:'The 10×10 board has two spaces for each non-jack card and four free corners. This table shuffles the board at the start. Select a card, then a highlighted space to place your chip. The jacks of clubs and diamonds place a chip anywhere open. The jacks of hearts and spades remove an opposing chip outside a completed line. Once per turn you may exchange a dead non-jack. Draws are automatic. Make five in a straight line. With two players or two teams, make two lines (one shared chip allowed). With three players, one line wins. At four seats opposite partners share a color.',
    start(g){
      const t=g.public;
      g.stock=standardCardDeck(2);tableDeal(g,gameState.players.length===4?6:7);
      const faces=standardCardDeck(2).filter(c=>c.rank!==11).map(fgName);
      t.faces=Array.from({length:100},(_,i)=>corners.has(i)?'★':faces.pop());
      t.chips=Array(100).fill(null);t.locked=[];t.lines=[[],[],[]];g.selected=null;g.phase='Select a card';g.passes=0;
    },moves(g,s,r,add){
      const t=g.public,side=team(s);
      function place(c,i){
          replaceCard(g,r,c);g.passes=0;
          if(oneEye(c))t.chips[i]=null;
          else{
            t.chips[i]=side;
            for(const line of lines){
              if(!line.includes(i) || !line.every(j=>corners.has(j)||t.chips[j]===side))continue;
              if(t.lines[side].some(old=>line.filter(j=>old.includes(j)).length>1))continue;
              t.lines[side].push(line);
              t.locked=[...new Set([...t.locked,...line])];
            }
          }
          endTurn(g,s);
          if(t.lines[side].length>=(gameState.players.length===3?1:2)){
            const winners=gameState.players.flatMap((_,j)=>team(j)===side?[j]:[]);
            fgFinish(g,fgZeros().map((_,j)=>Number(winners.includes(j))),true,colors[side]+' completed the required lines',false,winners);
          }
      }
      if(g.selected!==null){
        const c=r.find(x=>x.id===g.selected);
        for(const i of targets(t,c,side))add('Choose '+t.faces[i],()=>place(c,i),1+strength(t,i,side),null,i);
        add('Cancel',()=>{g.selected=null;g.phase='Select a card';},-1);
        return;
      }
      let playable=false;
      for(const c of r){
        const spots=targets(t,c,side);
        if(spots.length){
          playable=true;
          add('Play '+fgName(c),()=>{g.selected=c.id;g.phase='Choose a highlighted space';},2+Math.max(...spots.map(i=>strength(t,i,side))),c);for(const i of spots)add('Place '+fgName(c)+' at '+i,()=>place(c,i),-100,c,i);
        }else if(!g.swapped && c.rank!==11){
          add('Exchange dead '+fgName(c),()=>{replaceCard(g,r,c);g.swapped=true;g.note='Dead card exchanged.';},1,c);
        }
      }
      if(!playable)add('Pass',()=>{
        endTurn(g,s);
        if(++g.passes>=gameState.players.length)fgFinish(g,fgZeros().map((_,j)=>t.lines[team(j)].length),true,'No playable cards · completed lines scored');
      },0);
    },board:g=>g.table.faces.map((f,i)=>{
      const side=g.table.chips[i],locked=g.table.locked.includes(i);
      return [i,side===null?f:colors[side][0]+' '+f+(locked?'✓':''),side===null?'sequence-free':'sequence-'+side];
    })});
})();

(() => {
  const pipTotal = tile => tile.a + tile.b;
  const openingRank = tile => (tile.a === tile.b ? 1000 : 0) + 10 * pipTotal(tile) + tile.b;

  const isBergen = () => gameState.mode === 'bergen';
  const isBlock = () => gameState.mode === 'blockdominoes';
  const endScoring = () => ['muggins', 'fivesandthrees'].includes(gameState.mode);
  function targetScore() {
    if (gameState.mode === "fivesandthrees") return 61;
    if (isBergen()) return gameState.players.length === 2 ? 15 : 10;
    return isBlock() && gameState.players.length > 2 ? 61 : 100;
  }
  function finishHand(g, seat) {
    const totals = gameState.players.map(p => p.rack.reduce((sum, tile) => sum + pipTotal(tile), 0));
    const blocked = seat === null;
    if (endScoring()) {
      if (!blocked && gameState.mode === "muggins") {
        g.public.earned[seat] += 5 * Math.round(totals.reduce((a,b)=>a+b,0)/5);
      }
      return fgFinish(g,g.public.earned, scores=>Math.max(...scores)>=targetScore(), blocked ? "Blocked hand" : "Empty rack");
    }
    if (blocked) {
      const lowest = Math.min(...totals);
      const tied = totals.filter(total => total === lowest).length > 1;
      if (tied) return fgFinish(g, isBergen() ? g.public.earned : fgZeros(), false, 'Blocked hand tied. No end-of-hand bonus.');
      seat = totals.indexOf(lowest);
    }
    if (isBergen()) {
      g.public.earned[seat] += blocked ? 1 : 2;
      return fgFinish(g,g.public.earned,scores => Math.max(...scores)>=targetScore(),
        (blocked ? 'Fewest dots' : 'Empty rack')+' · '+gameState.players[seat].name);
    }
    const points = totals.reduce((sum, total, i) => sum + (i === seat ? 0 : total), 0) - totals[seat];
    const delta = fgZeros();
    delta[seat] = points;
    const reason = (blocked ? 'Blocked hand. ' : 'Empty rack. ') + gameState.players[seat].name + ' scores ' + points + '.';
    fgFinish(g, delta, scores => scores[seat] >= targetScore(), reason);
  }

  function legalEnds(chain, tile, opener) {
    if (!chain.length) return tile.id === opener ? ['start'] : [];
    const ends = [];
    const left = chain[0].a, right = chain.at(-1).b;
    if (tile.a === left || tile.b === left) ends.push('left');
    if (tile.a === right || tile.b === right) ends.push('right');
    return ends;
  }

  function place(g, seat, rack, tile, end) {
    const chain = g.public.chain;
    let {a, b} = tile;
    if ((end === 'left' && b !== chain[0].a) || (end === 'right' && a !== chain.at(-1).b)) [a,b] = [b,a];
    const played = {a,b,seat};
    if (end === 'left') chain.unshift(played);
    else chain.push(played);
    fgRemove(rack,[tile]);
    g.selected = null;
    g.passes = 0;
    g.phase = 'Match an open end';
    if (endScoring()) {
      const first=chain[0], last=chain.at(-1);
      const ends=chain.length===1 ? a+b : first.a + last.b + (first.a===first.b ? first.b : 0) + (last.a===last.b ? last.a : 0);
      const points=gameState.mode==='muggins' ? (ends%5===0 ? ends : 0) :
        (ends%5===0 ? ends/5 : 0)+(ends%3===0 ? ends/3 : 0);
      g.public.earned[seat]+=points;
      g.note='Open ends total '+ends+' · '+points+' points';
      if(g.score[seat]+g.public.earned[seat]>=targetScore()) return fgFinish(g,g.public.earned,true,g.note);
    }
    if (isBergen() && chain[0].a === chain.at(-1).b) {
      const first=chain[0], last=chain.at(-1);
      const triple=chain.length>1 && (first.a===first.b || last.a===last.b);
      const remaining=targetScore()-g.score[seat]-g.public.earned[seat];
      const points=remaining<=2 ? 1 : remaining===3 ? 2 : triple ? 3 : 2;
      g.public.earned[seat]+=points;
      g.note=gameState.players[seat].name+' matched the ends for '+points+'.';
      if (points>=remaining) return fgFinish(g,g.public.earned,true,g.note);
    }
    if (rack.length) tableNext(seat);
    else finishHand(g,seat);
  }

  const lineGame = {
    name:'Draw Dominoes', min:2, max:4, deck:28, domino:true, pips:true,
    description:'Match dots at either end. First to 100 wins.',
    help:[
      ['Start', 'Two players get 7 tiles each. With 3 or 4 players, take 5 each. The rest form the draw pile (boneyard).'],
      ['First tile', 'Play the highest double anyone holds. If no one has a double, play the tile with the most dots. A tie goes to the tile with the higher end. The game highlights the opening tile.'],
      ['Your turn', 'Pick a tile that matches an open end. If it fits both ends, choose Left or Right. If none fit, draw until you can play. Pass only if the boneyard is empty and you cannot play.'],
      ['Score', 'Empty your hand to score all the dots left in the other hands. If everyone passes, the player with the fewest dots scores the others’ dots minus their own. A tie for fewest scores nothing. First to 100 wins.']
    ],
    start(g) {
      g.stock = [];
      for (let a=0; a<=6; a++) for (let b=a; b<=6; b++) g.stock.push({a,b,id:a*7+b});
      shuffleDeck(g.stock);
      const n=gameState.players.length;
      tableDeal(g,isBergen() ? (n===4 ? 5 : 6) : (n===2 ? 7 : 5));
      if (isBergen()) {
        g.public.earned=fgZeros();
        // A hand needs a double to start. Exchange one stock double if none were dealt.
        if (!gameState.players.some(p=>p.rack.some(t=>t.a===t.b))) {
          const i=g.stock.findIndex(t=>t.a===t.b);
          const rack=gameState.players[g.dealer].rack;
          [rack[0],g.stock[i]]=[g.stock[i],rack[0]];
        }
      }
      let best = -1;
      gameState.players.forEach((p,seat) => {
        for (const tile of p.rack) {
          const rank = isBergen() ? (tile.a===tile.b ? 10-tile.a : -2) : openingRank(tile);
          if (rank <= best) continue;
          best = rank;
          gameState.turnIndex = seat;
          g.opener = tile.id;
        }
      });
      if(endScoring()) g.public.earned=fgZeros();
      g.public.chain = [];
      g.selected = null;
      g.passes = 0;
      g.phase = 'Play the opening domino';
    },
    moves(g,seat,rack,add) {
      const chain = g.public.chain;
      if (g.selected !== null) {
        const tile = rack.find(t => t.id === g.selected);
        for (const end of legalEnds(chain,tile,g.opener)) {
          add('Play on the '+end, () => place(g,seat,rack,tile,end), 1, null, end);
        }
        add('Cancel', () => { g.selected=null; g.phase='Match an open end'; }, -1);
        return;
      }
      let playable = false;
      for (const tile of rack) {
        const ends = legalEnds(chain,tile,g.opener);
        if (!ends.length) continue;
        playable = true;
        add('Play '+tile.a+' by '+tile.b, () => {
          if (ends.length === 1) return place(g,seat,rack,tile,ends[0]);
          g.selected = tile.id;
          g.phase = 'Choose Left or Right';
        }, 1+pipTotal(tile), tile);
        for(const end of ends)add('Place '+tile.a+' by '+tile.b+' on '+end,()=>place(g,seat,rack,tile,end),-100,tile,end);
      }
      if (playable) return;
      if (!isBlock() && g.stock.length>(isBergen()?2:0)) add('Draw one domino', () => rack.push(g.stock.pop()));
      else add('Pass', () => {
        if (++g.passes === gameState.players.length) finishHand(g,null);
        else tableNext(seat);
      });
    },
    board(g) {
      const chain = g.table.chain;
      const targets = isBlock() ? [] : [[null,isBergen() ? 'Available to draw · '+(g.stockCount-2) : 'Boneyard · '+g.stockCount]];
      if (chain.length) targets.push(['left','Left · '+chain[0].a], ['right','Right · '+chain.at(-1).b]);
      return targets;
    },
    seatScore:(g,i)=>g.score[i]+(g.table.earned?.[i]||0),
    summary:g => 'First to '+targetScore()
  };
  registerTable('drawdominoes',lineGame);
  for (const [id,name,scoring] of [
    ['muggins','Muggins','Score the open-end total when divisible by five. Going out also scores the remaining pips rounded to the nearest five. First to 100 wins.'],
    ['fivesandthrees','Fives and Threes','Score one point per three and one per five when the total divides exactly. Fifteen scores eight. First to 61 wins.']
  ]) registerTable(id,{...lineGame,name,description:scoring,help:[...lineGame.help.slice(0,3),['House scoring',scoring+' Both halves of an exposed double count. Blocked hands keep points already scored.']]});
  registerTable('blockdominoes',{...lineGame,name:'Block Dominoes',
    description:'Match either end. Pass if you’re stuck.',
    help:[
      ['Start','Each player gets 7 tiles for two players, or 5 for three or four. The highest double opens. If nobody holds a double, the heaviest tile opens.'],
      ['Your turn','Match either end of the chain. Choose Left or Right if both fit. If nothing fits, pass. Nobody draws.'],
      ['Score','Empty your hand to score the dots left in other hands. If everyone passes, the lowest hand scores the others’ dots minus its own. A tie scores zero. Play to 100 with two players, or 61 with three or four.']
    ]});
  registerTable('bergen',{...lineGame,name:'Bergen',
    description:'Make both ends match to score.',
    help:[
      ['Start','The lowest double opens and scores 2. You get 6 tiles each, or 5 with four players.'],
      ['Your turn','Match an end. If stuck, draw until you can play. The last two tiles stay in the pile. Pass when you cannot draw or play.'],
      ['Score','Leave equal ends for 2 points, or 3 if one end is a double. With 3 points to go, a match earns 2. With 1 or 2 to go, it earns 1.'],
      ['Win','Going out earns 2. If everyone passes, fewest dots earns 1. A tie earns zero. First to 15 wins with two players, or 10 with three or four.']
    ]});
})();

// The public arms form a tree: every double is unique in a domino set.
// Dimensions are measured in one domino-half, independent of viewport size.
function chickenFootLayout(t) {
  const rad=Math.PI/180, dirs=Array.from({length:8},(_,i)=>({x:Math.cos(i*45*rad),y:Math.sin(i*45*rad)})), v=d=>dirs[((d/45)%8+8)%8];
  const shift=(p,d,n)=>({x:p.x+v(d).x*n,y:p.y+v(d).y*n});
  const root={tile:{a:t.center,b:t.center,seat:null},arm:-1,children:[],x:0,y:0,d:0,angle:90,root:true};
  const doubles=new Map([[t.center,root]]);
  for(const [arm,branch] of t.arms.entries()){
    let parent=doubles.get(branch.from);
    if(!parent)continue;
    for(const [j,tile] of branch.tiles.entries()){
      const node={tile,arm,j,children:[]};
      parent.children.push(node);parent=node;
      if(tile.a===tile.b)doubles.set(tile.a,node);
    }
  }
  // Reserve the next missing toe, so it cannot be blocked by another chain.
  const pending=t.toesLeft>0?doubles.get(t.foot):null;
  if(pending)for(let i=0;i<t.toesLeft;i++)pending.children.push({ghost:true,arm:'toe',children:[]});
  const placed=[root];
  const dot=(p,q)=>p.x*q.x+p.y*q.y;
  function box(n){
    const a=v(n.angle), b=v(n.angle+90);
    return {a,b,p:{x:n.x,y:n.y}};
  }
  function overlaps(p,q){
    if(Math.abs(p.x-q.x)>2.3||Math.abs(p.y-q.y)>2.3)return false;
    const a=box(p),b=box(q),diff={x:b.p.x-a.p.x,y:b.p.y-a.p.y};
    for(const axis of [a.a,a.b,b.a,b.b]){
      const extent=k=>Math.abs(dot(k.a,axis))+.5*Math.abs(dot(k.b,axis));
      if(Math.abs(dot(diff,axis))>=extent(a)+extent(b)-.0001)return false;
    }
    return true;
  }
  function candidates(parent,node,i,variant){
    const double=parent.tile.a===parent.tile.b;
    let entries=[];
    if(parent.root){
      const slots=[[0,-.5],[180,.5],[0,.5],[180,-.5]];
      const [d,y]=slots[i];
      entries=[{anchor:{x:d===0?.5:-.5,y},d}];
    }else if(double){
      // Three toes touch the outward edge and corners of the crosswise double.
      const side=[0,-1,1][i];
      const edge=shift(parent,parent.d,.5);
      entries=[{anchor:shift(edge,parent.d+90,side),d:parent.d+side*45}];
    }else{
      // Continue straight or make a right-angle bend at the outer half.
      const sign=variant%2?1:-1;
      let bends=[0,90*sign,-90*sign,45*sign,-45*sign];
      if(variant>=2){
        const order=(node.arm*37+node.j*13+variant*17)%7;
        if(order<3)bends=[90*sign,0,-90*sign,45*sign,-45*sign];
        else if(order===3)bends=[45*sign,-45*sign,0,90*sign,-90*sign];
        else if(order===4)bends=[-90*sign,0,90*sign,-45*sign,45*sign];
      }
      entries=bends.map(bend=>{
        const d=parent.d+bend;
        return {d,anchor:Math.abs(bend)===45?shift(shift(parent,parent.d,1),parent.d+Math.sign(bend)*90,.5):bend?shift(shift(parent,parent.d,.5),d,.5):shift(parent,parent.d,1)};
      });
    }
    if(variant===16){const base=entries.slice();for(let gap=1;gap<=110;gap++)for(const entry of base)entries.push({...entry,gap});}
    return entries.map(({anchor,d,gap=0})=>{
      const dbl=!node.ghost&&node.tile.a===node.tile.b, angle=d+(dbl?90:0);
      const p=shift(anchor,d,(dbl?.5:1)+gap);
      return {...node,x:p.x,y:p.y,d,angle,anchor,gap};
    });
  }
  // Breadth-first placement reserves siblings before extending them.
  // Backtracking adjusts earlier bends when a later foot would otherwise collide.
  function solve(variant){
    let tries=0;
    const tasks=root.children.map((node,i)=>({node,parent:root,i}));
    function walk(index){
      if(index===tasks.length)return true;
      if(++tries>2500)return false;
      const {node,parent,i}=tasks[index];
      for(const candidate of candidates(parent,node,i,variant)){
        if(placed.some(p=>overlaps(p,candidate)))continue;
        placed.push(candidate);
        const count=tasks.length;
        candidate.children.forEach((child,i)=>tasks.push({node:child,parent:candidate,i}));
        if(walk(index+1))return true;
        tasks.length=count;placed.pop();
      }
      return false;
    }
    return walk(0);
  }
  for(let attempt=0;attempt<16;attempt++){
    if(solve(attempt))return placed;
    placed.length=1;
  }
  // A heavily congested exceptional layout can separate a branch with a
  // short connector rather than overlap tiles or lose legal targets.
  if(solve(16))return placed;
  return null;
}

(() => {
  const doubleName = n => n+'–'+n;
  function finish(g) {
    const penalty = gameState.players.map(p => p.rack.reduce((sum,t) => sum+(t.a+t.b || 50),0));
    fgFinish(g,penalty,g.hand===10,'Dots remaining in each rack',true);
  }
  function openArms(t) {
    if (t.toesLeft) return [{key:'toe',pip:t.foot}];
    return t.arms.flatMap((arm,i) => arm.closed ? [] : [{key:i,pip:arm.tiles.at(-1).b}]);
  }
  function play(g,seat,rack,tile,target) {
    const t=g.public;
    let arm;
    if (target.key==='toe') {
      arm={from:t.foot,tiles:[]};
      t.arms.push(arm);
      t.toesLeft--;
    } else arm=t.arms[target.key];
    const other=tile.a===target.pip ? tile.b : tile.a;
    arm.tiles.push({a:target.pip,b:other,seat});
    if (tile.a===tile.b) {
      arm.closed=true;
      t.foot=tile.a;
      t.toesLeft=3;
    }
    fgRemove(rack,[tile]);
    g.selected=null;
    g.drawn=false;
    g.passes=0;
    g.phase=t.toesLeft ? 'Fill '+t.toesLeft+' branches on '+doubleName(t.foot) : 'Match an open end';
    if (!rack.length) finish(g);
    else tableNext(seat);
  }
  registerTable('chickenfoot',{
    name:'Chicken Foot',min:2,max:8,deck:55,domino:true,pips:true,
    description:'Fill three branches on each new double.',
    help:[
      ['Start','Deal 10 tiles each with 2–4 players, 9 with five, 8 with six, 7 with seven, or 6 with eight. The center double starts with four branches. Fill all four before extending one. The center starts at double nine and drops by one each hand.'],
      ['Your turn','Match a tile to an open end. If several fit, tap the end you want. A new double needs three matching branches before anyone can play elsewhere.'],
      ['If stuck','Draw one tile. Play it if it fits. Otherwise pass. An empty rack or a full table of passes with an empty draw pile ends the hand.'],
      ['Score','Count the dots left in your rack. Double blank costs 50. Lowest total after ten hands wins.']
    ],
    start(g) {
      const center=10-g.hand,n=gameState.players.length;
      g.stock=[];
      for(let a=0;a<=9;a++) for(let b=a;b<=9;b++) {
        if(a!==center || b!==center) g.stock.push({a,b,id:10*a+b});
      }
      shuffleDeck(g.stock);
      tableDeal(g,Math.min(10,Math.floor(49/n)));
      Object.assign(g.public,{center,foot:center,toesLeft:4,arms:[]});
      g.phase='Fill four branches on '+doubleName(center);
      g.selected=null; g.passes=0; g.drawn=false;
    },
    moves(g,seat,rack,add) {
      const ends=openArms(g.public);
      const matches=tile=>ends.filter(end=>tile.a===end.pip || tile.b===end.pip);
      if(g.selected!==null) {
        const tile=rack.find(t=>t.id===g.selected);
        for(const end of matches(tile)) add('Choose branch '+(end.key+1),()=>play(g,seat,rack,tile,end),1,null,end.key);
        add('Cancel',()=>{g.selected=null;g.phase='Match an open end';},-1);
        return;
      }
      let playable=false;
      for(const tile of rack) {
        const options=matches(tile);
        if(!options.length) continue;
        playable=true;
        add('Play '+tile.a+' by '+tile.b,()=>{
          if(options.length===1) return play(g,seat,rack,tile,options[0]);
          g.selected=tile.id;g.phase='Tap a highlighted branch end';
        },1+(tile.a+tile.b || 50),tile);
        for(const end of options)add('Place at branch '+end.key,()=>play(g,seat,rack,tile,end),-100,tile,end.key);
      }
      if(playable) return;
      if(!g.drawn && g.stock.length) add('Draw one domino',()=>{rack.push(g.stock.pop());g.drawn=true;g.passes=0;});
      else add('Pass',()=>{
        g.drawn=false;
        if(!g.stock.length && ++g.passes>=gameState.players.length) finish(g);
        else tableNext(seat);
      });
    },
    renderBranches(chain,g,submit) {
      const t=g.table;
      chain.classList.add('chicken-branches');
      chain.setAttribute('aria-label','Chicken Foot tabletop');
      const nodes=chickenFootLayout(t);
      const owner=gameState.players.find(p=>p.isHost)||gameState.players[0];
      if(!nodes){
        // Preserve the game and all legal controls if an old invalid save cannot be laid out.
        const center=cardElement(chain,'span','','domino-piece');
        paintDomino(center,{a:t.center,b:t.center},owner);
        for(const [i,arm] of t.arms.entries()){
          const lane=cardElement(chain,'div','','chicken-arm');lane.dataset.dropTarget=String(i);
          for(const [j,tile] of arm.tiles.entries()){
            const choice=j===arm.tiles.length-1?g.choices.findIndex(m=>m.target===i&&m.card==null):-1;
            const el=cardElement(lane,choice>=0?'button':'span','','domino-piece');
            paintDomino(el,tile,gameState.players[tile.seat]||owner);
            if(choice>=0)el.onclick=()=>submit(choice);
          }
        }
        chain.classList.remove('chicken-branches');
        return;
      }
      const extent=n=>({x:Math.abs(Math.cos(n.angle*Math.PI/180))+.5*Math.abs(Math.sin(n.angle*Math.PI/180)),y:Math.abs(Math.sin(n.angle*Math.PI/180))+.5*Math.abs(Math.cos(n.angle*Math.PI/180))});
      const minX=Math.min(...nodes.map(n=>n.x-extent(n).x)),maxX=Math.max(...nodes.map(n=>n.x+extent(n).x));
      const minY=Math.min(...nodes.map(n=>n.y-extent(n).y)),maxY=Math.max(...nodes.map(n=>n.y+extent(n).y));
      const midX=(minX+maxX)/2,midY=(minY+maxY)/2;
      chain.style.setProperty('--foot-width',String(maxX-minX));
      chain.style.setProperty('--foot-height',String(maxY-minY));
      const position=(el,n)=>{
        el.style.setProperty('--foot-x',String(n.x-midX));el.style.setProperty('--foot-y',String(n.y-midY));
        el.style.setProperty('--foot-angle',n.angle+'deg');
      };
      for(const n of nodes)if(n.gap){
        const angle=n.d*Math.PI/180;
        const edge={x:n.anchor.x+Math.cos(angle)*n.gap/2,y:n.anchor.y+Math.sin(angle)*n.gap/2,angle:n.d};
        const line=cardElement(chain,'span','','chicken-link');
        position(line,edge);line.style.setProperty('--foot-gap',String(n.gap));line.setAttribute('aria-hidden','true');
      }
      for(const n of nodes){
        const open=n.ghost||(!n.root&&!t.arms[n.arm].closed&&n.j===t.arms[n.arm].tiles.length-1);
        const key=n.ghost?'toe':n.arm;
        const choice=open?g.choices.findIndex(m=>m.target===key&&m.card==null):-1;
        const el=cardElement(chain,choice>=0?'button':'span','',n.ghost?'chicken-toe-slot':'domino-piece chicken-table-tile');
        position(el,n);
        if(n.ghost){
          el.setAttribute('aria-label','Open branch on double '+t.foot);
          if(g.choices.some(m=>m.target===key))el.classList.add('chicken-legal');
        }else{
          paintDomino(el,n.tile,n.root?owner:gameState.players[n.tile.seat]||owner);
          if(n.root){el.classList.add('chicken-center');el.title='Center double '+doubleName(t.center);}
        }
        if(open)el.dataset.dropTarget=String(key);
        if(choice>=0){el.onclick=()=>submit(choice);el.title='Play at this end';}
      }
    },
    board:g=>[[null,'Boneyard · '+g.stockCount]],
    summary:g=>'Low score wins · '+gameState.players.map((p,i)=>p.name+' '+g.score[i]).join(' · ')
  });
})();

(() => {
  const players=()=>gameState.players;
  const rank=c=>c.rank===14?1:c.rank;
  function dealAll(g) {
    let seat=fgNext(g.dealer);
    while(g.stock.length) {players()[seat].rack.push(g.stock.pop());seat=fgNext(seat);}
  }
  registerTable('sevens',{name:'Sevens',min:2,max:8,deck:52,
    rules:'The seven of diamonds opens. Start another suit with its seven, or extend a suit one rank at either end. Aces are low. Pass only when stuck. Empty your hand to win.',
    start(g){dealAll(g);g.public.rows=castleSuits.map(()=>null);
      gameState.turnIndex=players().findIndex(p=>p.rack.some(c=>castleSuits[c.suit]==='♦'&&c.rank===7));g.phase='Build a suit';},
    renderBoard(board,g){
      board.classList.add('fg-sevens-board');
      for(const [suit,range] of g.table.rows.entries()){
        const row=cardElement(board,'div','','fg-sevens-row');
        row.setAttribute('aria-label',castleSuits[suit]+' suit');
        cardElement(row,'span',castleSuits[suit],'fg-sevens-suit'+([1,2].includes(suit)?' red':''));
        const cards=cardElement(row,'div','','fg-sevens-ranks');
        if(!range){cardElement(cards,'span','Waiting for 7','fg-sevens-empty');continue;}
        for(let value=range[0];value<=range[1];value++){
          const face=FGPublicCardFace(fgName({rank:value===1?14:value,suit}),'fg-sevens-face');
          face.style.gridColumn=String(value);
          cards.append(face);
        }
      }
    },
    board:v=>v.table.rows.map((row,i)=>[null,castleSuits[i]+' '+(row?row.map(n=>['A','2','3','4','5','6','7','8','9','10','J','Q','K'][n-1]).join(' – '):'Waiting for 7')]),
    moves(g,s,r,add){const rows=g.public.rows,first=rows.every(x=>!x);
      const legal=r.filter(c=>{const row=rows[c.suit];return row?rank(c)===row[0]-1||rank(c)===row[1]+1:c.rank===7&&(!first||castleSuits[c.suit]==='♦');});
      for(const c of legal)add('Play '+fgName(c),()=>{const row=rows[c.suit]||[7,7];rows[c.suit]=[Math.min(rank(c),row[0]),Math.max(rank(c),row[1])];
        fgRemove(r,[c]);if(!r.length)tableWin(g,s,'Empty hand');else tableNext(s);},Math.abs(rank(c)-7),c);
      if(!legal.length)add('Pass',()=>tableNext(s));}
  });

  function nextLive(s,alive){do{s=fgNext(s);}while(!alive[s]);gameState.turnIndex=s;}
  registerTable('ninetynine',{name:'Ninety-Nine',min:2,max:8,deck:52,
    rules:'Three lives each. Play one card and draw. An ace adds one, a four holds, a ten subtracts ten (floor zero), and a king sets 99. Other face cards add ten. If every play exceeds 99, lose a life and reset the total. Last player standing wins.',
    start(g){tableDeal(g,3);g.public.total=0;g.public.lives=players().map(()=>3);g.phase='Keep the total at or below 99';},
    board:v=>[[null,'Stock · '+v.stockCount],[null,'Total · '+v.table.total],[null,'Discard · '+(v.discard.length?fgName(v.discard[0]):'Empty')]],
    moves(g,s,r,add){const t=g.public;let legal=false;
      for(const c of r){const n=rank(c),total=n===13?99:n===10?Math.max(0,t.total-10):t.total+(n===4?0:Math.min(10,n));if(total>99)continue;
        legal=true;add(fgName(c)+' → '+total,()=>{fgRemove(r,[c]);g.discard.push(c);t.total=total;
          if(!g.stock.length){g.stock=g.discard.splice(0);shuffleDeck(g.stock);}r.push(g.stock.pop());nextLive(s,t.lives);},n===4||n===10?-1:total,c);}
      if(!legal)add('Lose one life',()=>{t.lives[s]--;t.total=0;if(!t.lives[s])g.discard.push(...r.splice(0));
        nextLive(s,t.lives);if(t.lives.filter(Boolean).length===1)tableWin(g,gameState.turnIndex,'Last player standing');});}
  });

  registerTable('idoubtit',{name:'I Doubt It',min:3,max:8,deck:52,
    rules:'Single-card family variant. Play one card face down claiming the required rank, cycling ace through king. Each opponent in seat order may believe or challenge. A caught bluffer takes the pile. A mistaken challenger takes it instead. An empty hand wins after challenges resolve.',
    start(g){dealAll(g);g.pile=[];g.public.claim=1;g.phase='Make a claim';},
    board:v=>[[null,'Claim · '+['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][v.table.claim-1]],[null,'Pile · '+(v.table.count||0)]],
    renderBoard(board,g){
      board.classList.add('doubt-board');
      cardElement(board,'strong','Claim: '+['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][g.table.claim-1],'doubt-claim');
      // Use only the public count, never an identity or rank from the hidden pile.
      const pile=cardElement(board,'div','','doubt-pile');
      renderCountedDeck(pile,'Pile',g.table.count||0);
    },
    moves(g,s,r,add){const t=g.public;
      function advance(){if(!players()[g.claimant].rack.length)return tableWin(g,g.claimant,'Final claim stands');
        t.claim=t.claim%13+1;g.phase='Make a claim';tableNext(g.claimant);}
      if(g.phase==='Make a claim'){for(const c of r)add('Claim with '+fgName(c),()=>{fgRemove(r,[c]);g.pile.push(c);t.count=g.pile.length;
        g.claimant=s;g.phase='Believe or challenge';tableNext(s);},rank(c)===t.claim?10:(r.filter(other=>rank(other)===rank(c)).length-1)*2+Math.random(),c);return;}
      add('Believe',()=>{tableNext(s);if(gameState.turnIndex===g.claimant)advance();},1);
      add('I doubt it!',()=>{const c=g.pile.at(-1),loser=rank(c)===t.claim?s:g.claimant;
        players()[loser].rack.push(...g.pile.splice(0));t.count=0;g.note=fgName(c)+' revealed · '+players()[loser].name+' takes the pile';advance();
      },(()=> {
        // Bots reason from their own cards, the public pile size and the claimant's hand count.
        // Unnecessary challenges recycle large piles and can prevent a three-seat game from ending.
        const held=r.filter(c=>rank(c)===t.claim).length;
        const remaining=players()[g.claimant].rack.length;
        if(held===4)return 3;
        const chance=remaining===0?Math.min(.85,.24+held*.14):
          Math.min(.65,(.012+held*.025+(remaining<=2?.07:0))/(1+g.pile.length/12));
        return Math.random()<chance*2/(players().length-1)?2:0;
      })());}
  });

  const memoryArt=['anchor','bolt','compass','crown','diamond','flower','heart','leaf','moon','music','paw','rocket'];
  registerTable('concentration',{name:'Concentration',min:2,max:8,deck:52,
    rules:'Find twelve matching emblem pairs in a 24-card grid. Reveal two cards. A match earns a point and another turn. Everyone can see a missed pair until the active player covers it. Most pairs wins.',
    start(g){g.faces=g.stock.filter(c=>c.suit<2&&c.rank!==14).map(c=>c.rank);g.stock=[];g.memory={};
      g.public.cells=g.faces.map(()=>null);g.public.points=fgZeros();g.flips=[];g.phase='Flip a card';},
    grid:'memory-grid',
    board:v=>v.table.cells.map((n,i)=>[String(i),n===0?'✓':n===null?'◆':memoryArt[n-2],null,n?'emblem-art/'+memoryArt[n-2]+'.webp':null]),
    moves(g,s,r,add){const t=g.public;
      if(g.flips.length===2){const [a,b]=g.flips,match=g.faces[a]===g.faces[b];add(match?'Collect pair':'Cover cards',()=>{
        t.cells[a]=t.cells[b]=match?0:null;g.flips=[];g.phase='Flip a card';
        if(match){t.points[s]++;if(t.cells.every(n=>n===0))fgFinish(g,t.points,true,'All pairs found');}else tableNext(s);});return;}
      t.cells.forEach((n,i)=>{if(n!==null)return;const remembered=g.memory[i],target=g.flips.length?g.faces[g.flips[0]]:null;
        const knownPair=remembered&&Object.keys(g.memory).some(k=>+k!==i&&t.cells[k]===null&&g.memory[k]===remembered);
        add('Flip card '+(i+1),()=>{t.cells[i]=g.memory[i]=g.faces[i];g.flips.push(i);g.phase=g.flips.length===1?'Flip a second card':'Review the pair';},
          (target&&remembered===target?10:!target&&knownPair?5:remembered?0:2)+Math.random(),null,String(i));});}
  });

  registerTable('knockoutwhist',{name:'Knock-Out Whist',min:2,max:7,deck:52,
    rules:'House game. Start with seven cards. Follow suit when possible. Highest trump wins, otherwise highest lead suit wins. The trick winner leads next. Win a trick to survive each deal. Deal one fewer card each round with a new random trump. Last survivor wins.',
    start(g){g.public.alive=players().map(()=>true);g.public.size=8;dealWhist(g);},
    seatStats:(g,i,count)=>'Cards: '+count+' · Tricks: '+g.table.wins[i]+(g.table.alive[i]?'':' · Out'),
    renderBoard(board,g){
      board.classList.add('fg-knockout-board');
      cardElement(board,'div','Deal · '+g.table.size+' · Trump '+castleSuits[g.table.trump],'fg-knockout-summary');
      const trick=cardElement(board,'div','','fg-knockout-trick');
      for(const entry of [...g.table.trick].sort((a,b)=>a.c.rank-b.c.rank)){
        const slot=cardElement(trick,'div','','fg-knockout-play');
        slot.append(FGPublicCardFace(fgName(entry.c),'fg-knockout-face'));
        cardElement(slot,'span',players()[entry.s].name);
      }
    },
    board:v=>[[null,'Deal · '+v.table.size],[null,'Trump · '+castleSuits[v.table.trump]],...[...v.table.trick].sort((a,b)=>a.c.rank-b.c.rank).map(x=>[null,players()[x.s].name+' · '+fgName(x.c)])],
    moves(g,s,r,add){const t=g.public,lead=t.trick[0]?.c.suit,follow=r.some(c=>c.suit===lead);
      for(const c of r.filter(c=>!follow||c.suit===lead))add('Play '+fgName(c),()=>{
        fgRemove(r,[c]);t.trick.push({s,c});if(t.trick.length<t.alive.filter(Boolean).length)return nextLive(s,t.alive);
        const strength=c=>c.rank+(c.suit===t.trump?40:c.suit===t.trick[0].c.suit?20:0);
        const win=t.trick.reduce((a,b)=>strength(a.c)>strength(b.c)?a:b).s;t.wins[win]++;t.trick=[];gameState.turnIndex=win;g.note=players()[win].name+' won the trick';
        if(!r.length){t.alive=t.wins.map(Boolean);if(t.alive.filter(Boolean).length===1)return tableWin(g,t.alive.indexOf(true),'Last survivor');dealWhist(g);}
      },c.rank,c);}
  });
  function dealWhist(g){const t=g.public;t.size--;t.trick=[];t.wins=fgZeros();t.dealPlayers=t.alive.filter(Boolean).length;g.stock=standardCardDeck(1);shuffleDeck(g.stock);
    players().forEach((p,i)=>{p.rack=t.alive[i]?g.stock.splice(0,t.size):[];});t.trump=g.stock.pop().suit;g.phase='Play a trick';}
})();

// Warm the selected surface while the Solo lobby opens, without delaying play.
if(typeof document!=='undefined' && typeof document.getElementById==='function')document.getElementById('btn-create-offline')?.addEventListener?.('click',()=>{
  if(document.getElementById('select-game-mode')?.value!=='chickenfoot')return;
  const style=SHOP_TILES.find(t=>t.id===wallet.equippedTiles)||SHOP_TILES[0];
  const box=document.createElement('span');
  box.style.cssText='position:absolute;visibility:hidden;pointer-events:none';
  box.style.background=style.preview;
  document.body.append(box);
  const image=getComputedStyle(box).backgroundImage;
  box.remove();
  const src=/^url\("([^"]+)"\)$/.exec(image)?.[1];
  if(!src||new URL(src,document.baseURI).origin!==location.origin)return;
  const art=new Image();
  art.src=src;
  art.decode().catch(()=>{});
},{capture:true});
