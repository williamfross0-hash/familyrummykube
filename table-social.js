function fitsMultiplayerTable(id,n){
  if(id==='solitaire')return false;
  if(familyGames[id])return n>=familyGames[id].min && n<=familyGames[id].max;
  if(id==='gin'||id==='cribbage')return n===2 || n===4;
  if(isFourSeatCardGame(id))return n===4;
  return n>=2 && n<=(id==='skipbo'?6:id==='castle'?5:MAX_PLAYERS);
}
function socialOpponents(sender){
  return (gameState?.players||[]).filter(p=>p.id!==sender&&p.connected&&!p.isBot);
}
// Respect a receiver's room preference and any device-only receive restriction.
function peekOpponents(sender){
  return socialOpponents(sender).filter(p=>window.mascotVisits?.recipientAcceptsVisits(p)??p.studio?.compactNoReceive!==true);
}
// Host-owned ballots use room snapshots. Reactions are transient room messages.
(() => {
  const phrases=['Nice play!','So close!','👏 Applause','Good game!','I’m thrilled!','What a relief!','Oh no!','Plot twist!','I’m on the edge of my seat!','You got me laughing!','That made my day!','For You!!!','HUG'];
  const choices={rematch:'Rematch',pick:'Pick another game',surprise:'Surprise me'};
  function button(parent,label,fn){
    const b=document.createElement('button');b.type='button';b.textContent=label;b.className='social-button';
    b.onclick=fn;parent.append(b);return b;
  }
  const menu=document.createElement('div');
  menu.className='reaction-menu';menu.setAttribute('popover','auto');
  document.body.append(menu);
  const recipients=document.createElement('select');
  recipients.setAttribute('aria-label','Peek recipient');menu.append(recipients);
  let roster='',winnerButton=null;
  function refreshReact(){
    const people=gameState?.status==='playing'?peekOpponents(myPlayerId):[];
    if(winnerButton){
      const label=winnerRoom()?'Winner':phrases[7];
      if(winnerButton.textContent!==label)winnerButton.textContent=label;
      FGMenuOrder.list(menu,menu.querySelectorAll(':scope > button'),b=>b.textContent);
    }
    const key=JSON.stringify(people.map(p=>[p.id,p.name]));
    if(key!==roster){
      const saved=recipients.value;
      recipients.replaceChildren(new Option('All human opponents',''));
      for(const p of FGMenuOrder.sorted(people,p=>p.name))recipients.add(new Option(p.name,p.id));
      if(people.some(p=>p.id===saved))recipients.value=saved;
      else if(saved&&menu.matches(':popover-open'))menu.hidePopover();
      roster=key;
    }
    react.disabled=recipients.disabled=!people.length||isHostDisconnected;
    if(react.disabled&&menu.matches(':popover-open'))menu.hidePopover();
  }
  const react=button($('btn-toggle-chat').parentElement,'Peek',()=>{
    refreshReact();if(react.disabled)return;
    const rect=react.getBoundingClientRect();
    menu.showPopover();
    const gap=4;
    const below=rect.bottom+gap;
    const top=below+menu.offsetHeight<=innerHeight-gap ? below : rect.top-menu.offsetHeight-gap;
    menu.style.left=Math.max(gap,Math.min(innerWidth-menu.offsetWidth-gap,rect.left))+'px';
    menu.style.top=Math.max(gap,Math.min(innerHeight-menu.offsetHeight-gap,top))+'px';
  });
  $('btn-toggle-chat').before(react);
  react.disabled=true;
  const screenRender=renderCurrentScreen;
  renderCurrentScreen=function(){const result=screenRender.apply(this,arguments);refreshReact();return result;};
  phrases.forEach((label,i)=>{const option=button(menu,label,()=>{
    menu.hidePopover();
    if(gameState?.status!=='playing'||isHostDisconnected)return;
    const to=recipients.value;
    if(!peekOpponents(myPlayerId).some(p=>!to||p.id===to))return;
    const sizeMeta=window.mascotVisits.localPeekSender?.()||null;
    const winner=i===7&&winnerButton.textContent==='Winner';
    if(i===7&&winner!==winnerRoom()){refreshReact();return;}
    const participants=peekOpponents(myPlayerId).filter(p=>!to||p.id===to);
    const pet=sizeMeta?.pet||window.mascotVisits.pick(getPlayerById(myPlayerId));
    if(window.mascotVisits.submitMirror?.('peek',pet,winner?'Winner':phrases[i],
      participants.map(p=>p.id),sizeMeta?.senderSize??null))return;
    if(isHost)relay(myPlayerId,i,to,sizeMeta,winner);
    else sendPeerMessage(hostConn,{type:'room_react',reaction:i,to,...(winner?{winnerV1:1}:{}),...(sizeMeta?{sizeMeta}: {})});
  });if(i===7)winnerButton=option;});
  function winnerRoom(){
    const humans=gameState?.players?.filter(p=>p.connected&&!p.isBot)||[];
    return humans.length>1&&humans.every(p=>p.studio?.winnerV1===1);
  }
  const last=new Map();
  function showReaction(id,index,pet,senderSize=null,winner=false){
    const player=gameState?.players.find(p=>p.id===id);
    if(player && Number.isInteger(index) && phrases[index] && gameState.status==='playing')
      window.mascotVisits.react(player,winner&&index===7?'Winner':phrases[index],pet,senderSize);
  }
  window.showRoomReaction=showReaction;
  function relay(id,index,to='',sizeMeta=null,winner=false){
    if(winner&&(index!==7||!winnerRoom()))return;
    if(gameState.status!=='playing' || !Number.isInteger(index) || !phrases[index])return;
    const now=performance.now();
    if(now-(last.get(id)??-Infinity)<900)return;
    const player=gameState.players.find(p=>p.id===id);
    if(!player?.connected||player.isBot||typeof to!=='string')return;
    const audience=peekOpponents(id).filter(p=>!to||p.id===to);
    if(!audience.length)return;
    const qualified=window.mascotVisits.validatePeekSender?.(player,sizeMeta)||null;
    const pet=qualified?.pet||window.mascotVisits.pick(player);
    last.set(id,now);
    for(const p of audience){
      if(p.id===myPlayerId)showReaction(id,index,pet,qualified?.senderSize??null,winner);
      else if(guestConns[p.id]?.open){
        if(winner){window.mascotVisits.forwardWinner(id,p.id,pet,qualified?.senderSize??null);continue;}
        if(qualified&&window.mascotVisits.forwardSizedPeek?.(id,p.id,index,qualified))continue;
        sendPeerMessage(guestConns[p.id],{type:'seat_reaction',id,reaction:index,pet});
      }
    }
  }
  const clearNetwork=cleanupNetworking;
  cleanupNetworking=function(){last.clear();window.mascotVisits?.clearReactions();return clearNetwork();};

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
    if(msg.type==='room_react')relay(conn._playerId,msg.reaction,msg.to,msg.sizeMeta,msg.winnerV1===1);else accept(conn._playerId,msg);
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
      select.value=mine||'';FGMenuOrder.select(select);select.onchange=()=>{if(select.value)cast(select.value);};panel.append(select);
    }else FGMenuOrder.sorted(allowed,key=>choices[key]).forEach(key=>{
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
