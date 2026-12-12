function fitsMultiplayerTable(id,n){
  if(id==='solitaire')return false;
  if(familyGames[id])return n>=familyGames[id].min && n<=familyGames[id].max;
  if(id==='gin'||id==='cribbage')return n===2 || n===4;
  if(isFourSeatCardGame(id))return n===4;
  return n>=2 && n<=(id==='skipbo'?6:id==='castle'?5:MAX_PLAYERS);
}
// Host-owned ballots use room snapshots. Reactions are transient room messages.
(() => {
  const phrases=['Nice play!','So close!','👏 Applause','Good game!'];
  const choices={rematch:'Rematch',pick:'Pick another game',surprise:'Surprise me'};
  function button(parent,label,fn){
    const b=document.createElement('button');b.type='button';b.textContent=label;b.className='social-button';
    b.onclick=fn;parent.append(b);return b;
  }
  const menu=document.createElement('div');
  menu.className='reaction-menu';menu.setAttribute('popover','auto');
  document.body.append(menu);
  const react=button($('btn-toggle-chat').parentElement,'React',()=>{
    const rect=react.getBoundingClientRect();
    menu.style.left=Math.max(4,Math.min(innerWidth-200,rect.left))+'px';
    menu.style.top=Math.min(rect.bottom+3,innerHeight-175)+'px';
    menu.showPopover();
  });
  $('btn-toggle-chat').before(react);
  phrases.forEach((label,i)=>button(menu,label,()=>{
    menu.hidePopover();
    if(!gameState || gameState.status!=='playing')return;
    if(isHost) relay(myPlayerId,i);
    else sendPeerMessage(hostConn,{type:'room_react',reaction:i});
  }));
  const active=new Map(),last=new Map();
  let animation=0;
  function place(){
    animation=0;
    for(const [id,item] of active){
      if(performance.now()>=item.until || gameState?.status!=='playing' || gameState.code!==item.room){
        item.bubble.remove();active.delete(id);continue;
      }
      const selector='[data-back-owner="'+CSS.escape(id)+'"]';
      if(!item.seat?.isConnected || !item.seat.offsetWidth || !item.seat.offsetHeight){
        item.seat=Array.from($('screen-game').querySelectorAll(selector)).find(el=>el.offsetWidth && el.offsetHeight);
      }
      const rect=(item.seat || react).getBoundingClientRect();
      const b=item.bubble;
      b.style.left=Math.max(4,Math.min(innerWidth-b.offsetWidth-4,rect.left+(rect.width-b.offsetWidth)/2))+'px';
      b.style.top=Math.max(4,Math.min(innerHeight-b.offsetHeight-4,rect.top-b.offsetHeight+3))+'px';
    }
    // A speech bubble follows a seat for less than three seconds.
    if(active.size)animation=setTimeout(place,80);
  }
  function showReaction(id,index){
    const p=gameState?.players.find(p=>p.id===id);
    if(!p || !Number.isInteger(index) || !phrases[index] || gameState.status!=='playing')return;
    active.get(id)?.bubble.remove();
    const bubble=document.createElement('span');bubble.className='seat-reaction';bubble.setAttribute('role','status');
    bubble.textContent=p.name+' · '+phrases[index];document.body.append(bubble);
    active.set(id,{bubble,room:gameState.code,until:performance.now()+2800});
    if(!animation)place();
  }
  window.showRoomReaction=showReaction;
  function relay(id,index){
    if(gameState.status!=='playing' || !Number.isInteger(index) || !phrases[index])return;
    const now=performance.now();
    if(now-(last.get(id)??-Infinity)<900)return;
    last.set(id,now);showReaction(id,index);
    for(const conn of Object.values(guestConns))if(conn?.open)sendPeerMessage(conn,{type:'seat_reaction',id,reaction:index});
  }
  const clearNetwork=cleanupNetworking;
  cleanupNetworking=function(){clearTimeout(animation);animation=0;last.clear();for(const item of active.values())item.bubble.remove();active.clear();return clearNetwork();};

  const voters=()=>gameState.players.filter(p=>p.connected && !p.isBot);
  function options(poll){
    const n=gameState.players.length;
    const games=Object.keys(GAME_MODES).filter(id=>id!==poll.previous && fitsMultiplayerTable(id,n)).sort((a,b)=>GAME_MODES[a].name.localeCompare(GAME_MODES[b].name));
    if(poll.phase==='game')return games;
    return Object.keys(choices).filter(key=>key==='rematch'?fitsMultiplayerTable(poll.previous,n):games.length);
  }
  function votes(poll,allowed){
    return poll.votes.filter(v=>voters().some(p=>p.id===v.id) && allowed.includes(v.value));
  }
  function resolve(poll,force=false){
    if(gameState.status!=='lobby' || poll.phase==='ready')return;
    const allowed=options(poll),valid=votes(poll,allowed);
    if(!valid.length || (!force && valid.length<voters().length))return;
    const counts=allowed.map(value=>valid.filter(v=>v.value===value).length);
    const top=allowed.filter((_,i)=>counts[i]===Math.max(...counts));
    const hostChoice=valid.find(v=>v.id===myPlayerId)?.value;
    const pick=top.includes(hostChoice)?hostChoice:top[0];
    if(poll.phase==='choice' && pick==='pick'){poll.phase='game';poll.votes=[];return;}
    let id=pick;
    if(poll.phase==='choice'){
      if(pick==='rematch')id=poll.previous;
      else {
        const games=options({...poll,phase:'game'});
        id=games[Math.floor(Math.random()*games.length)];
      }
    }
    gameState.mode=id;
    if(id==='gin')gameState.ginSeats=gameState.players.length;
    if(id==='cribbage')gameState.cribSeats=gameState.players.length;
    if(GAME_MODES[id].forceTimer!==null)gameState.turnTimer=GAME_MODES[id].forceTimer;
    poll.phase='ready';poll.selected=id;
  }
  function accept(id,msg){
    const poll=gameState?.nextGamePoll;
    if(!poll || !['round_end','lobby'].includes(gameState.status) || poll.phase==='ready' || msg.token!==poll.token ||
      msg.phase!==poll.phase || !voters().some(p=>p.id===id) || !options(poll).includes(msg.value))return;
    poll.votes=poll.votes.filter(v=>v.id!==id);poll.votes.push({id,value:msg.value});
    broadcastState();
  }
  const receive=handleGuestMessage;
  handleGuestMessage=function(conn,msg){
    if(!['room_react','next_game_vote'].includes(msg?.type))return receive(conn,msg);
    if(!isHost || !gameState || guestConns[conn._playerId]!==conn || !getPlayerById(conn._playerId)?.connected)return;
    if(msg.type==='room_react')relay(conn._playerId,msg.reaction);else accept(conn._playerId,msg);
  };
  const schedule=updateTableWait;
  updateTableWait=function(){
    const g=gameState;
    if(g.status==='playing')delete g.nextGamePoll;
    if(g.status==='round_end' && g.lastRoundSummary?.winnerId && !g.lastRoundSummary.casino && (!g.nextGamePoll || g.nextGamePoll.round!==g.roundNumber)){
      g.nextGamePoll={token:crypto.randomUUID(),round:g.roundNumber,previous:g.mode,phase:'choice',votes:[]};
    }
    if(g.nextGamePoll)resolve(g.nextGamePoll);
    schedule();
  };
  const serialize=sanitizeStateForPlayer;
  sanitizeStateForPlayer=function(id){const state=serialize(id);if(gameState.nextGamePoll)state.nextGamePoll=gameState.nextGamePoll;return state;};
  const panel=document.createElement('section');panel.className='next-vote';
  function renderPoll(){
    const poll=gameState?.nextGamePoll,lobby=gameState?.status==='lobby';
    if(!poll || (!lobby && gameState.status!=='round_end')){panel.remove();return;}
    if(lobby)$('lobby-host-controls').before(panel);
    else $('round-end-scores').after(panel);
    panel.replaceChildren();
    const heading=document.createElement('h3');panel.append(heading);
    if(poll.phase==='ready'){
      const cfg=GAME_MODES[gameState.mode];heading.textContent='Up next · '+cfg.name;
      const goals={thirtyone:'Draw and discard to get as close to 31 as possible in a single suit.',
        sequence:'Play a card to place a chip and build rows of five.',mexicantrain:'Match dominoes to open trains and finish with the fewest pips.',
        kingscorners:'Build down in alternating colors and empty your hand first.',germanwhist:'Win at least seven of the last thirteen tricks.'};
      const p=document.createElement('p');p.textContent=goals[cfg.id] || cfg.desc.split(/\.\s+/)[0].replace(/\.?$/,'.');panel.append(p);return;
    }
    heading.textContent=poll.phase==='choice'?'What shall we play next?':'Which game shall we play?';
    const allowed=options(poll),valid=votes(poll,allowed),mine=valid.find(v=>v.id===myPlayerId)?.value;
    function cast(value){
      const msg={type:'next_game_vote',token:poll.token,phase:poll.phase,value};
      if(isHost)accept(myPlayerId,msg);else sendPeerMessage(hostConn,msg);
    }
    if(poll.phase==='game'){
      const select=document.createElement('select');select.setAttribute('aria-label','Vote for the next game');
      select.add(new Option('Choose a game…',''));
      allowed.forEach(id=>select.add(new Option(GAME_MODES[id].name+' ('+valid.filter(v=>v.value===id).length+')',id)));
      select.value=mine||'';select.onchange=()=>{if(select.value)cast(select.value);};panel.append(select);
    }else allowed.forEach(key=>{
      const b=button(panel,choices[key]+' ('+valid.filter(v=>v.value===key).length+')',()=>cast(key));
      b.setAttribute('aria-pressed',String(mine===key));
    });
    const status=document.createElement('p');status.textContent=valid.length+' of '+voters().length+' voted. The host’s vote breaks ties when possible.';panel.append(status);
    if(isHost && lobby && valid.length)button(panel,'Use current votes',()=>{resolve(poll,true);broadcastState();});
  }
  const lobbyRender=renderLobby;
  renderLobby=function(){
    lobbyRender();renderPoll();
    const pending=gameState.nextGamePoll && gameState.nextGamePoll.phase!=='ready';
    $('lobby-host-controls').classList.toggle('hidden',!isHost || Boolean(pending));
  };
  const resultRender=renderRoundSummary;
  renderRoundSummary=function(summary){resultRender(summary);renderPoll();};
})();
