// A guest holds one half of a room snapshot. Other guests hold its independent
// encryption key. Neither half reveals hands. Join traffic reunites them only after
// the successor owns the room's original PeerJS ID.
window.roomRecovery=(()=>{
  let packets=[],standby=null,waiting=[],candidate=null,attempt=null,timer=null,epoch=0,committed=null;
  const key=code=>'ftr_resume_'+myPlayerId+'_'+code;
  function token(code){let t=storageGet(key(code));if(!t){t=crypto.randomUUID();storageSet(key(code),t);}return t;}
  function encode(bytes){let out='';for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(out);}
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  let serial=Promise.resolve(), sequence=0, publishing=null;
  function remember(){const k='ftr_last_room_'+myPlayerId;if(!isOfflineMode&&currentRoomCode&&storageGet(k)!==currentRoomCode)storageSet(k,currentRoomCode);}
  function publish(){
    const room=gameState;if(isOfflineMode||!peer)return;
    remember();room.resumeTokens||={};room.resumeTokens[myPlayerId]=token(room.code);
    const guests=room.players.filter(p=>!p.isBot&&p.id!==myPlayerId&&guestConns[p.id]?.open);
    const links=guests.map(p=>guestConns[p.id]),frames=guests.map(p=>structuredClone(sanitizeStateForPlayer(p.id)));
    const show=recoveryId=>links.forEach((c,i)=>{if(c===guestConns[guests[i].id])send(c,{type:'state',recoveryId,state:frames[i]});});
    const generation=++sequence;publishing=null;
    if(!guests.length)return;
    if(guests.length===1&&!room.trustedPair){send(links[0],{type:'room_backup',disabled:true,code:room.code});show();return;}
    // Spectators can paint each play while the recovery snapshot is in flight.
    // Keep the committed recovery point until the normal acknowledgements arrive.
    if (room.status === 'playing' && !room.tableWait) {
      links.forEach((link,i) => {
        if (room.players[room.turnIndex]?.id !== guests[i].id)
          send(link,{type:'live_play',state:frames[i]});
      });
    }
    const payload=new TextEncoder().encode(JSON.stringify({g:room,snapshot:turnSnapshot}));
    // Coalesce superseded renders. Only commit a guest view after the standby
    // and a witness have acknowledged matching recovery material.
    serial=serial.then(async()=>{
      if(sequence!==generation||gameState!==room||!isHost)return;
      const raw=crypto.getRandomValues(new Uint8Array(32)),iv=crypto.getRandomValues(new Uint8Array(12));
      const k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt']);
      const cipher=encode(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,payload)));
      if(sequence!==generation||gameState!==room||!isHost)return;
      const id=crypto.randomUUID(),pad=encode(raw),first=guests[0].id;
      publishing={id,first,single:guests.length===1,acks:new Set(),show};
      for(const [i,c] of links.entries())send(c,{type:'room_backup',code:room.code,id,version:generation,successor:first,
        ...(i===0?{cipher,iv:encode(iv),...(guests.length===1?{pad}:{})}:{pad})});
    }).catch(()=>{if(sequence===generation)showToast('The room backup failed. Reconnect before continuing.','warn');});
  }
  function receive(packet){
    if(packet.code!==currentRoomCode||isHost)return;
    if(packet.disabled){packets=[];committed=null;standby=null;return;}
    if(standby!==packet.successor||packets[0]?.code!==packet.code){packets=[];committed=null;}
    standby=packet.successor;packets.unshift(packet);packets.length=Math.min(3,packets.length);remember();send(hostConn,{type:'room_backup_ack',id:packet.id});
  }
  const send=sendPeerMessage;
  sendPeerMessage=function(conn,msg){
    if(msg.type==='join'){const available=[...packets,...(committed&&!packets.includes(committed)?[committed]:[])];const share=available.find(p=>p.code===currentRoomCode&&!p.cipher);msg={...msg,resumeToken:token(currentRoomCode),...(share?{recoveryShares:available.filter(p=>p.pad&&!p.cipher).map(p=>({id:p.id,pad:p.pad}))}:{})};remember();}
    return send(conn,msg);
  };
  const prior=handleGuestMessage;
  handleGuestMessage=function(conn,msg){
    if(msg?.type==='room_backup_ack'){
      const job=publishing;if(!isHost||!job||job.id!==msg.id||guestConns[conn._playerId]!==conn)return;
      job.acks.add(conn._playerId);
      if(job.acks.has(job.first)&&(job.single||job.acks.size>=2)){publishing=null;job.show(job.id);}
      return;
    }
    if(msg?.type!=='join')return prior(conn,msg);
    if(typeof msg.playerId!=='string'||typeof msg.resumeToken!=='string'||msg.resumeToken.length!==36)return send(conn,{type:'error',msg:'Refresh Family Games and rejoin this room.'});
    const g=gameState,existing=g?.players.find(p=>p.id===msg.playerId);
    if(!g||msg.playerId===myPlayerId||(existing&&g.resumeTokens?.[msg.playerId]!==msg.resumeToken))return send(conn,{type:'error',msg:'This seat belongs to another device. Rejoin from your original browser.'});
    g.resumeTokens||={};g.resumeTokens[msg.playerId]=msg.resumeToken;prior(conn,msg);
    if(!g.players.some(p=>p.id===msg.playerId))delete g.resumeTokens[msg.playerId];
  };
  async function restore(packet,share){
    const owner=candidate;if(!owner||packet.code!==currentRoomCode)return false;
    let recovered;
    try{
      const k=await crypto.subtle.importKey('raw',decode(share.pad),'AES-GCM',false,['decrypt']);
      const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(packet.iv)},k,decode(packet.cipher));
      recovered=JSON.parse(new TextDecoder().decode(plain));
    }catch{return false;}
    const g=recovered.g;if(candidate!==owner||g?.code!==currentRoomCode||g.resumeTokens?.[myPlayerId]!==token(g.code))return false;
    const owned=candidate;candidate=null;attempt=null;
    ++joinAttemptToken;cleanupNetworking();peer=owned;isHost=true;isOfflineMode=false;gameState=g;turnSnapshot=recovered.snapshot;
    for(const p of g.players){p.isHost=p.id===myPlayerId;p.connected=p.isHost||p.isBot;p.voiceActive=false;p.voiceMuted=false;p.voicePeerId=p.isHost?peer.id:null;}
    for(const [pid,receipts] of Object.entries(g.tableReceipts||{}))
      cashMailbox(pid,rows=>[...rows,...receipts.filter(r=>!rows.some(x=>x.id===r.id))]);
    packets=[];committed=null;standby=null;g.tableWait=false;
    const pending=waiting;waiting=[];for(const [conn,msg] of pending)if(conn.open)handleGuestMessage(conn,msg);
    $('modal-host-disconnected').classList.add('hidden');addSystemLog(getPlayerById(myPlayerId).name+' is now hosting. Rejoin with the same room code.');
    const seconds=g.turnSecondsLeft;startTurnTimerIfHost();g.turnSecondsLeft=seconds;broadcastState();scheduleBotIfNeeded();return true;
  }
  function bind(conn){
    if(window.acceptPrivateChat(conn))return;
    if(window.roomTransport)conn=window.roomTransport(conn,true);
    conn.on('data',createChunkAssembler(msg=>{
      if(!candidate){if(isHost)handleGuestMessage(conn,msg);return;}
      if(msg.type!=='join')return;
      waiting=waiting.filter(([c])=>c!==conn);waiting.push([conn,msg]);
      for(const s of msg.recoveryShares||[]){const p=[...packets,committed].find(p=>p?.cipher&&p.id===s.id&&p.version>=(committed?.version||0));if(p){void restore(p,s);break;}}
    }));
    conn.on('close',()=>{if(isHost)handleGuestDisconnect(conn);});
    conn.on('error',()=>{if(isHost)handleGuestDisconnect(conn);});
  }
  function rejoin(code){if(!code)return;$('input-room-code').value=code;joinOnlineRoom();}
  function lost(canReconnect){
    if(!canReconnect||isHost||!packets.length||packets[0].code!==currentRoomCode)return;
    const code=currentRoomCode,seq=++epoch;clearTimeout(timer);
    $('disconnect-modal-msg').textContent='Recovering the table. Keep this window open.';
    const lead=standby===myPlayerId;
    let tries=0;
    function retry(){
      if(seq!==epoch||isHost||currentRoomCode!==code||tries++>=4)return;
      if(!lead){rejoin(code);timer=setTimeout(retry,18000);return;}
      if(tries>1){++joinAttemptToken;cleanupNetworking();isHostDisconnected=true;}
      const p=new Peer('ftr-'+code,getPeerConfig());attempt=p;
      p.on('connection',bind);p.on('call',handleIncomingVoiceCall);
      p.on('open',()=>{
        if(seq!==epoch||currentRoomCode!==code){p.destroy();return;}
        candidate=p;const packet=packets[0];if(packet?.cipher&&packet.pad)void restore(packet,packet);
      });
      p.on('disconnected',()=>{if(isHost&&peer===p&&!p.destroyed)p.reconnect();});
      p.on('error',err=>{
        if(isHost&&peer===p){if(err.type==='unavailable-id')rejoin(code);return;}
        if(seq!==epoch||attempt!==p)return;
        attempt=null;candidate=null;p.destroy();rejoin(code);timer=setTimeout(retry,18000);
      });
    }
    timer=setTimeout(retry,lead?450:2600);
  }
  const oldLeave=leaveRoom;leaveRoom=function(){++epoch;clearTimeout(timer);if(attempt){attempt.destroy();attempt=null;}candidate=null;waiting=[];standby=null;packets=[];committed=null;storageRemove('ftr_last_room_'+myPlayerId);oldLeave();};
  window.addEventListener('DOMContentLoaded',()=>{
    const help=$('help-panel-howto'),p=document.createElement('p');
    p.textContent='Host recovery works with three or more connected people. Keep the next occupied human seat and one other player online so they can restore the room. Reopen the same browser and choose Rejoin last room to return to your hand. Choosing Leave as host closes the room.';
    help.append(p);
    const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';
    label.append(box,' Trust a sole guest with room recovery (includes private hands and deck)');label.style.display='block';
    $('btn-create-online').before(label);
    const init=createInitialGameState;createInitialGameState=function(...args){const g=init(...args);if(!isOfflineMode){g.trustedPair=box.checked;g.resumeTokens={[myPlayerId]:token(g.code)};remember();}return g;};
    const last=storageGet('ftr_last_room_'+myPlayerId);if(last){const b=document.createElement('button');b.className='family-tool-link';b.textContent='Rejoin last room · '+last;b.onclick=()=>rejoin(last);$('btn-join-room').after(b);}
  });
  return {publish,receive,lost,commit(id){++epoch;clearTimeout(timer);committed=packets.find(p=>p.id===id)||null;}};
})();

// Only refresh an established spectator's table in the same round. Joining,
// turn changes, payouts and recovery continue through the committed state path.
window.showLiveTable = function(view) {
  if (isHost || isHostDisconnected || !view || !gameState || gameState.tableWait ||
      gameState.status !== 'playing' || view.status !== 'playing' ||
      gameState.code !== view.code || gameState.mode !== view.mode ||
      gameState.roundNumber !== view.roundNumber || gameState.turnIndex !== view.turnIndex ||
      view.players[view.turnIndex]?.id === myPlayerId ||
      view.family?.choices?.length || view.family?.options?.length ||
      view.mode === 'gin' || gameState.hearts?.passing || gameState.castle?.setup) return;
  const committed = gameState;
  try {
    gameState = view;
    applyLocalRackOrder();
    renderGameTable();
  } finally {
    gameState = committed;
  }
};
