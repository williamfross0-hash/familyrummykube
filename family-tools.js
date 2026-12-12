(() => {
  const make=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e;};
  function button(text,click){const b=make('button',text);b.type='button';b.onclick=click;return b;}
  const modal=make('dialog');modal.className='family-tool-dialog';document.body.append(modal);
  let refreshFinder=null;
  modal.addEventListener('close',()=>{refreshFinder=null;});
  function open(title){refreshFinder=null;modal.replaceChildren();const head=make('header');head.append(make('h2',title),button('Close',()=>modal.close()));modal.append(head);if(!modal.open)modal.showModal();}
  function link(id,title,fn){const b=button(title,fn);b.className='family-tool-link';$(id).after(b);return b;}
  function statement(){
    open('Family Coin statement');const w=loadWallet(),rows=w.statement||[],fmt=n=>n.toLocaleString();
    modal.append(make('p','Current balance · '+fmt(w.coins)+' coins'));
    const table=make('table'),header=table.createTHead().insertRow();
    for(const name of ['Transaction','Change','Balance'])header.append(make('th',name));
    for(const r of [...rows].reverse()){const tr=table.insertRow(),label=tr.insertCell();label.textContent=r.reason;label.append(make('small',new Date(r.time).toLocaleString()));tr.insertCell().textContent=(r.delta>0?'+':'')+fmt(r.delta);tr.insertCell().textContent=fmt(r.balance);}
    modal.append(table,make('p',rows.length?'Opening balance for these entries · '+fmt(rows[0].balance-rows[0].delta):'Your next coin transaction will appear here. Earlier transactions have no recorded history.'));
  }
  function fits(mode,n){
    return mode==='solitaire'?n===1:fitsMultiplayerTable(mode,n);
  }
  const quick=new Set('blackjack battleship candyland chutes concentration connectfour crazyeights drawdominoes gofish golf knockoutwhist ninetynine oldmaid poker holdem slapjack thirtyone war'.split(' '));
  const long=new Set('bridge canasta chess cribbage life monopoly pinochle scrabble spades tournament'.split(' '));
  const simple=new Set('candyland chutes concentration connectfour crazyeights gofish golf oldmaid sevens slapjack war uno blockdominoes drawdominoes'.split(' '));
  const advanced=new Set('bridge canasta chess cribbage go holdem monopoly ohhell pinochle spades tournament'.split(' '));
  const inLobby=()=>gameState?.status==='lobby'&&!$('screen-lobby').classList.contains('hidden');
  const priorTableWait=updateTableWait;
  updateTableWait=function(){if(gameState.status==='playing')delete gameState.gameVotes;priorTableWait();};
  const previousView=sanitizeStateForPlayer;
  sanitizeStateForPlayer=function(id){const state=previousView(id);state.gameVotes=gameState.gameVotes||{};return state;};
  const priorMessages=handleGuestMessage;
  handleGuestMessage=function(conn,msg){
    if(msg?.type!=='finder_vote')return priorMessages(conn,msg);
    if(isHost&&gameState?.status==='lobby'&&guestConns[conn._playerId]===conn)vote(conn._playerId,msg.mode);
  };
  function vote(pid,mode){
    if(!Object.hasOwn(GAME_MODES,mode)||!fits(mode,gameState.players.length))return;
    (gameState.gameVotes||={})[pid]=mode;broadcastState();
  }
  const render=renderCurrentScreen;
  renderCurrentScreen=function(){render();if(modal.open&&refreshFinder){if(inLobby())refreshFinder();else modal.close();}};
  function pick(id,choices,initial){
    const label=make('label',id),sel=make('select');for(const [value,text] of choices)sel.add(new Option(text,value));sel.value=initial;label.append(sel);modal.append(label);return sel;
  }
  function finder(){
    open('Find a game');const room=inLobby();const seats=pick('Players',Array.from({length:8},(_,i)=>[i+1,i+1]),room?gameState.players.length:2);seats.disabled=room;
    const time=pick('Estimated time',[['all','Any length'],['15','Up to 15 minutes'],['40','Up to 40 minutes'],['90','Longer games']],'all');
    const learning=pick('Learning curve',[['all','Any'],['easy','Easy to learn'],['medium','Some practice'],['advanced','More involved']],'all');
    modal.append(make('small','Time estimates are approximate and depend on the group.'),make('p',room?'Each player has one vote and can change it. The host chooses the game.':'Choose a game to use on the home screen.'));
    const list=make('div');modal.append(list);
    function draw(){list.replaceChildren();if(room)seats.value=gameState.players.length;
      const votes=room?gameState.players.filter(p=>p.connected&&!p.isBot).map(p=>gameState.gameVotes?.[p.id]):[];
      const games=Object.keys(GAME_MODES).filter(m=>(!room||m!=='solitaire')&&fits(m,+seats.value)).map(m=>({m,name:GAME_MODES[m].name,min:quick.has(m)?15:long.has(m)?90:40,level:simple.has(m)?'easy':advanced.has(m)?'advanced':'medium',count:votes.filter(v=>v===m).length})).filter(g=>(time.value==='all'||(time.value==='90'?g.min===90:g.min<=+time.value))&&(learning.value==='all'||g.level===learning.value)).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));
      if(!games.length)list.append(make('p','No games match. Try another time or learning curve.'));
      for(const g of games){const row=make('div');row.className='family-tool-row';const info=make('div');info.append(make('strong',g.name),make('small',(g.min===15?'Short':g.min===40?'Medium length':'Longer game')+' · '+({easy:'Easy to learn',medium:'Some practice',advanced:'More involved'}[g.level])));row.append(info);
        if(room){const b=button((gameState.gameVotes?.[myPlayerId]===g.m?'Voted':'Vote')+' · '+g.count,()=>isHost?vote(myPlayerId,g.m):sendPeerMessage(hostConn,{type:'finder_vote',mode:g.m}));row.append(b);}
        if(!room||isHost)row.append(button('Choose',()=>{const sel=$(room?'lobby-mode-select':'select-game-mode');sel.value=g.m;sel.dispatchEvent(new Event('change'));modal.close();}));list.append(row);}
    }
    seats.onchange=time.onchange=learning.onchange=draw;if(room)refreshFinder=draw;draw();
  }
  function guide(mode){
    open('Practice · '+GAME_MODES[mode].name);
    for(const step of familyTurnGuides[mode]||[GAME_MODES[mode].desc])modal.append(make('p',step));
    if(mode==='go'){
      modal.append(make('p','Try a capture. White is in the upper-left corner. Black already blocks its right side. Tap its last open side.'));
      const grid=make('div');grid.className='practice-corner';const note=make('p');note.setAttribute('aria-live','polite');
      const cells=[];for(let i=0;i<9;i++){const b=button(i===0?'○':i===1?'●':'+',()=>{if(i!==3){note.textContent='Count only the intersections directly beside White.';return;}cells[0].textContent='+';b.textContent='●';note.textContent='Captured! White had no open side left.';for(const c of cells)c.disabled=true;});b.setAttribute('aria-label','Row '+(1+Math.floor(i/3))+', column '+(1+i%3));cells.push(b);grid.append(b);}modal.append(grid,note);
    }
    if(mode==='cribbage'){
      modal.append(make('p','You hold 5, 5, 6, 7, K and Q. Pick two cards for the crib while keeping your pair and runs.'));
      const picked=new Set(),row=make('div'),note=make('p');note.setAttribute('aria-live','polite');
      ['5♠','5♥','6♣','7♦','K♣','Q♦'].forEach((v,i)=>{const b=button(v,()=>{picked.add(i);b.disabled=true;if(picked.size===2){const good=picked.has(4)&&picked.has(5);note.textContent=good?'You kept two 5–6–7 runs and a pair of fives.':'Try keeping both fives, the six and the seven.';if(!good){picked.clear();for(const c of row.children)c.disabled=false;}else for(const c of row.children)c.disabled=true;}});row.append(b);});modal.append(row,note);
    }
    if(window.practiceStore){
      const me=gameState?.players.findIndex(p=>p.id===myPlayerId);
      if(me>=0&&gameState.status==='playing'){
        const view=familyGames[mode]&&gameState.family?fgView(me):null;
        const labels=[...new Set((view?.choices||[]).map(c=>c.label).filter(Boolean))].slice(0,3);
        const step=make('p',labels.length?'Try a legal move on the table: '+labels.join(' · '):
          gameState.turnIndex===me?'It is your turn. Close this guide and try the controls on your table.':'Watch the other seat play. Open the guide again when your turn starts.');
        modal.append(step);
      }
      modal.append(button('Play my turn',()=>modal.close()));return;
    }
    const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('practice',mode);
    const a=make('a','Open practice table');a.className='family-tool-link';a.href=url.href;a.target='_blank';a.rel='noopener';modal.append(a,make('small','Practice opens a solo table with bots and a separate practice wallet.'));
  }
  if(window.practiceStore){
    const localOnly=()=>showToast('End practice to enter an online room.','info');
    hostOnlineRoom=joinOnlineRoom=localOnly;
  }
  window.addEventListener('DOMContentLoaded',()=>{
    link('btn-claim-daily','Coin statement',statement);
    for(const where of ['home','lobby']){link('btn-show-rules-'+where,'Find a game',finder);link('btn-show-rules-'+where,'Show me how',()=>guide(inLobby()?gameState.mode:$('select-game-mode').value));}
    const panel=$('help-panel-howto');panel.append(make('h4','Practice, voting and coins'),make('p','Choose Show me how for a practice table. In the lobby, Find a game filters by seats, time and learning curve. Vote for a favorite, or change your vote before the host chooses. In Shop → Coins, Coin statement lists the last 150 transactions.'));
    if(window.practiceStore){
      const mode=new URLSearchParams(location.search).get('practice');if(!Object.hasOwn(GAME_MODES,mode))return;
      $('select-game-mode').value=mode;$('input-player-name').value='Practice player';
      if(mode==='solitaire'){$('btn-play-solitaire').click();guide(mode);return;}
      startOfflineRoom();startNewRound();
      link('btn-show-rules-game','Practice guide',()=>guide(gameState.mode));
      link('btn-show-rules-game','End practice',()=>{window.close();if(!window.closed)location.replace(location.pathname);});guide(mode);
    }
  });
})();
