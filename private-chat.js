// Private messages travel over a separate WebRTC channel between the two seats.
(() => {
  const label=document.createElement('label');label.className='chat-recipient';label.textContent='Send to ';
  const select=document.createElement('select');select.id='chat-recipient';label.append(select);
  $('chat-messages').before(label);
  const privateBox=document.createElement('div');privateBox.className='private-thread';privateBox.hidden=true;
  privateBox.setAttribute('role','log');$('chat-messages').after(privateBox);
  const threads=new Map(), unread=new Map(), drafts=new Map(),seen=new Set(),channels=new Set();
  let target='',session=null;
  function member(id){return gameState?.players.find(p=>p.id===id && !p.isBot);}
  function log(id,text,mine){
    const list=threads.get(id)||[];list.push({text,mine});if(list.length>80)list.shift();threads.set(id,list);
    if(!mine && (target!==id || $('chat-drawer').classList.contains('hidden'))) unread.set(id,(unread.get(id)||0)+1);
    paint();
  }
  function paint(){
    if(!gameState)return;
    const hidden=$('chat-drawer').classList.contains('hidden');
    if(target && !hidden) unread.delete(target);
    const options=[new Option('Everyone','')];
    for(const p of gameState.players.filter(p=>p.id!==myPlayerId && !p.isBot && (p.connected || threads.has(p.id) || target===p.id))){
      options.push(new Option(p.name+(p.connected?'':' (offline)')+(unread.get(p.id)?' · '+unread.get(p.id)+' new':''),p.id));
    }
    if(target && !options.some(o=>o.value===target))options.push(new Option('Player left',target));
    select.replaceChildren(...options);select.value=target;label.hidden=isOfflineMode;
    $('chat-input').placeholder=target?'Private message…':'Say hello to the table...';
    $('chat-messages').hidden=!!target;privateBox.hidden=!target;
    if(target) {
      privateBox.replaceChildren();
      for(const m of threads.get(target)||[]){
        const row=document.createElement('p');const author=document.createElement('strong');
        author.textContent=(m.mine?'You':member(target)?.name||'Player')+' · ';
        row.append(author,document.createTextNode(m.text));privateBox.append(row);
      }
      privateBox.scrollTop=privateBox.scrollHeight;
    }
    const count=[...unread.values()].reduce((a,b)=>a+b,unreadChatCount);
    $('chat-unread-badge').textContent=String(count);$('chat-unread-badge').classList.toggle('hidden',!count);
  }
  function reset(){
    const old=[...channels];channels.clear();threads.clear();drafts.clear();unread.clear();seen.clear();target='';session=null;
    old.forEach(c=>c.close());$('chat-input').value='';privateBox.replaceChildren();privateBox.hidden=true;$('chat-messages').hidden=false;
  }
  const cleanup=cleanupNetworking;cleanupNetworking=function(){reset();return cleanup();};
  const render=renderChatMessages;
  renderChatMessages=function(){render();if(session!==peer){reset();session=peer;}paint();};
  select.onchange=()=>{drafts.set(target,$('chat-input').value);target=select.value;$('chat-input').value=drafts.get(target)||'';paint();$('chat-input').focus();};
  function track(conn){channels.add(conn);conn.on('close',()=>channels.delete(conn));}
  window.acceptPrivateChat=function(conn){
    if(conn.metadata?.purpose!=='family-private-chat')return false;
    track(conn);
    conn.on('data',packet=>{
      const sender=gameState?.players.find(p=>p.connected && !p.isBot && p.voicePeerId===conn.peer && p.id!==myPlayerId);
      if(!sender || packet?.room!==gameState.code || packet.to!==myPlayerId || packet.from!==sender.id ||
        typeof packet.text!=='string' || !packet.text.trim() || packet.text.length>140 || typeof packet.id!=='string' || packet.id.length>64) return;
      const key=sender.id+'/'+packet.id;
      if(!seen.has(key)){
        seen.add(key);if(seen.size>800)seen.delete(seen.values().next().value);
        log(sender.id,packet.text,false);
        if(target!==sender.id || $('chat-drawer').classList.contains('hidden')) showToast('Private message from '+sender.name,'info');
      }
      conn.send({ack:packet.id});
    });
    conn.on('error',()=>conn.close());return true;
  };
  const publicSend=sendChatMessage;
  sendChatMessage=function(value){
    if(!target)return publicSend(value);
    const text=value.trim().slice(0,140);if(!text)return;
    const id=target,p=member(id),room=gameState?.code,owner=peer;
    if(!owner || !p?.connected || !p.voicePeerId || isHostDisconnected){
      queueMicrotask(()=>{$('chat-input').value=value;});return showToast('Player offline. Private message was not sent.','warn');
    }
    const receipt=crypto.randomUUID();
    let conn,finished=false,timer;
    function finish(ok){
      if(finished)return;finished=true;clearTimeout(timer);
      if(session===owner && gameState?.code===room){
        if(ok)log(id,text,true);
        else {
          drafts.set(id,value);
          if(target===id && !$('chat-input').value)$('chat-input').value=value;
          showToast('Private delivery unconfirmed. Check the connection before retrying.','warn');
        }
      }
      conn?.close();
    }
    try{
      conn=owner.connect(p.voicePeerId,{reliable:true,serialization:'json',metadata:{purpose:'family-private-chat'}});
      track(conn);timer=setTimeout(()=>finish(false),12000);
      conn.on('open',()=>{if(gameState?.code!==room || !member(id)?.connected)return finish(false);conn.send({room,from:myPlayerId,to:id,id:receipt,text});});
      conn.on('data',m=>{if(m?.ack===receipt)finish(true);});
      conn.on('error',()=>finish(false));conn.on('close',()=>finish(false));
    }catch{queueMicrotask(()=>finish(false));}
  };
  cardElement($('help-panel-controls'),'p','In room chat, choose Everyone or select a player for a private conversation. Private messages go directly between the two players. Switching back to Everyone returns to room chat.');
})();
