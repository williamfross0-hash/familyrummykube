// Private messages travel over a separate WebRTC channel to each selected seat.
(() => {
  const label=document.createElement('label');label.className='chat-recipient';label.textContent='Send to ';
  const select=document.createElement('select');select.id='chat-recipient';label.append(select);
  $('chat-messages').before(label);
  const privateBox=document.createElement('div');privateBox.className='private-thread';privateBox.hidden=true;
  privateBox.setAttribute('role','log');$('chat-messages').after(privateBox);
  const audience=document.createElement('p');audience.className='private-audience';audience.hidden=true;
  privateBox.before(audience);
  const threads=new Map(), unread=new Map(), drafts=new Map(),seen=new Set(),channels=new Set();
  let target='',session=null;
  function member(id){return gameState?.players.find(p=>p.id===id && !p.isBot);}
  const groups=new Map();
  const picker=document.createElement('dialog');
  picker.id='private-group-picker';
  picker.setAttribute('aria-labelledby','private-group-title');
  picker.innerHTML='<form><h3 id="private-group-title">Choose players</h3><fieldset><legend>Include in private chat</legend></fieldset><footer><button type="button">Cancel</button><button type="submit">Open private chat</button></footer></form>';
  document.body.append(picker);
  const choices=picker.querySelector('fieldset'), confirm=picker.querySelector('[type=submit]');
  function recipients(key){return groups.get(key) || [key];}
  function playerName(id){return member(id)?.name || 'Player who left';}
  function groupKey(ids){
    const others=ids.filter(id=>id!==myPlayerId).sort();
    if(others.length===1)return others[0];
    const key='group:'+JSON.stringify([...ids].sort());
    groups.set(key,others);
    return key;
  }
  function switchTo(key){
    drafts.set(target,$('chat-input').value);target=key;
    $('chat-input').value=drafts.get(key)||'';paint();$('chat-input').focus();
  }
  function openPicker(){
    choices.querySelectorAll('label').forEach(el=>el.remove());
    for(const p of FGMenuOrder.sorted(gameState.players.filter(p=>p.id!==myPlayerId && !p.isBot && p.connected),p=>p.name)){
      const option=document.createElement('label'),box=document.createElement('input');
      box.type='checkbox';box.value=p.id;box.checked=!!target && recipients(target).includes(p.id);
      option.append(box,document.createTextNode(p.name));choices.append(option);
    }
    confirm.disabled=!choices.querySelector(':checked');picker.showModal();
  }
  choices.onchange=()=>{confirm.disabled=!choices.querySelector(':checked');};
  picker.querySelector('[type=button]').onclick=()=>picker.close();
  picker.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const ids=[...choices.querySelectorAll(':checked')].map(box=>box.value);
    if(!ids.length)return;
    picker.close();switchTo(groupKey([myPlayerId,...ids]));
  };
  function log(id,text,from,status){
    const list=threads.get(id)||[];const entry={text,from,status};list.push(entry);if(list.length>80)list.shift();threads.set(id,list);
    if(from!==myPlayerId && (target!==id || $('chat-drawer').classList.contains('hidden'))) unread.set(id,(unread.get(id)||0)+1);
    paint();return entry;
  }
  function paint(){
    if(!gameState)return;
    const hidden=$('chat-drawer').classList.contains('hidden');
    if(target && !hidden) unread.delete(target);
    const options=[new Option('Everyone','')];
    for(const p of gameState.players.filter(p=>p.id!==myPlayerId && !p.isBot && (p.connected || threads.has(p.id) || target===p.id))){
      options.push(new Option(p.name+(p.connected?'':' (offline)')+(unread.get(p.id)?' · '+unread.get(p.id)+' new':''),p.id));
    }
    for(const [key,ids] of groups){
      const names=ids.map(playerName).join(', ');
      options.push(new Option(names+(unread.get(key)?' · '+unread.get(key)+' new':''),key));
    }
    if(gameState.players.some(p=>p.connected && !p.isBot && p.id!==myPlayerId))options.push(new Option('Choose players…','pick-group'));
    if(target && !options.some(o=>o.value===target))options.push(new Option('Player left',target));
    select.replaceChildren(...options);select.value=target;
    FGMenuOrder.select(select,o=>!o.value||o.value==='pick-group'||o.label==='Player left');label.hidden=isOfflineMode;
    audience.hidden=!groups.has(target);
    audience.textContent=groups.has(target)?'Private group · You, '+recipients(target).map(playerName).join(', '):'';
    $('chat-input').placeholder=target?'Private message…':'Say hello to the table...';
    $('chat-messages').hidden=!!target;privateBox.hidden=!target;
    if(target) {
      privateBox.replaceChildren();
      for(const m of threads.get(target)||[]){
        const row=document.createElement('p');const author=document.createElement('strong');
        author.textContent=(m.from===myPlayerId?'You':playerName(m.from))+' · ';
        row.append(author,document.createTextNode(m.text));if(m.status)row.append(document.createElement('br'),document.createTextNode(m.status));privateBox.append(row);
      }
      privateBox.scrollTop=privateBox.scrollHeight;
    }
    const count=[...unread.values()].reduce((a,b)=>a+b,unreadChatCount);
    $('chat-unread-badge').textContent=String(count);$('chat-unread-badge').classList.toggle('hidden',!count);
  }
  function reset(){
    const old=[...channels];channels.clear();groups.clear();if(picker.open)picker.close();threads.clear();drafts.clear();unread.clear();seen.clear();target='';session=null;audience.hidden=true;audience.textContent='';
    old.forEach(c=>c.close());$('chat-input').value='';privateBox.replaceChildren();privateBox.hidden=true;$('chat-messages').hidden=false;
  }
  const cleanup=cleanupNetworking;cleanupNetworking=function(){reset();return cleanup();};
  const render=renderChatMessages;
  renderChatMessages=function(){render();if(session!==peer){reset();session=peer;}paint();};
  select.onchange=()=>{
    if(select.value==='pick-group'){select.value=target;openPicker();}
    else switchTo(select.value);
  };
  function track(conn){channels.add(conn);conn.on('close',()=>channels.delete(conn));}
  window.acceptPrivateChat=function(conn){
    const grouped=conn.metadata?.purpose==='family-private-group';
    if(!grouped && conn.metadata?.purpose!=='family-private-chat')return false;
    track(conn);
    conn.on('data',packet=>{
      const sender=gameState?.players.find(p=>p.connected && !p.isBot && p.voicePeerId===conn.peer && p.id!==myPlayerId);
      if(!sender || packet?.room!==gameState.code || packet.to!==myPlayerId || packet.from!==sender.id ||
        typeof packet.text!=='string' || !packet.text.trim() || packet.text.length>140 || typeof packet.id!=='string' || packet.id.length>64) return;
      const ids=packet.members;
      if(grouped && (!Array.isArray(ids) || ids.length<3 || ids.length>8 || new Set(ids).size!==ids.length ||
        !ids.includes(myPlayerId) || !ids.includes(sender.id) || !ids.every(id=>typeof id==='string' && member(id))))return;
      const thread=grouped?groupKey(ids):sender.id;
      const key=sender.id+'/'+packet.id;
      if(!seen.has(key)){
        seen.add(key);if(seen.size>800)seen.delete(seen.values().next().value);
        log(thread,packet.text,sender.id);
        if(target!==thread || $('chat-drawer').classList.contains('hidden')) showToast('Private message from '+sender.name,'info');
      }
      conn.send({ack:packet.id});
    });
    conn.on('error',()=>conn.close());return true;
  };
  const publicSend=sendChatMessage;
  sendChatMessage=function(value){
    if(!target)return publicSend(value);
    const text=value.trim().slice(0,140);if(!text)return;
    const room=gameState?.code,owner=peer,key=target,ids=recipients(key);
    const packet={room,from:myPlayerId,id:crypto.randomUUID(),text};
    if(ids.length>1)packet.members=[myPlayerId,...ids];
    const status=new Map(ids.map(id=>[id,'Sending']));
    const entry=log(key,text,myPlayerId,'Sending…');
    function report(id,ok){
      if(session!==owner || gameState?.code!==room)return;
      status.set(id,ok?'Delivered':'Unconfirmed');
      const details=[];
      for(const state of ['Delivered','Sending','Unconfirmed']){
        const players=ids.filter(id=>status.get(id)===state);
        if(players.length)details.push(state+' · '+players.map(playerName).join(', '));
      }
      entry.status=details.join(' / ');paint();
    }
    for(const id of ids)deliver(id,owner,packet,report);
  };
  function deliver(id,owner,packet,report){
    const p=member(id);
    if(!owner || !p?.connected || !p.voicePeerId || isHostDisconnected){report(id,false);return;}
    let conn,finished=false,timer;
    function finish(ok){
      if(finished)return;finished=true;clearTimeout(timer);report(id,ok);conn?.close();
    }
    try{
      const purpose=packet.members?'family-private-group':'family-private-chat';
      conn=owner.connect(p.voicePeerId,{reliable:true,serialization:'json',metadata:{purpose}});
      track(conn);timer=setTimeout(()=>finish(false),12000);
      conn.on('open',()=>{
        if(gameState?.code!==packet.room || !member(id)?.connected)return finish(false);
        conn.send({...packet,to:id});
      });
      conn.on('data',m=>{if(m?.ack===packet.id)finish(true);});
      conn.on('error',()=>finish(false));conn.on('close',()=>finish(false));
    }catch{finish(false);}
  }
  cardElement($('help-panel-controls'),'p','In Chat, choose a name under Send to for a one-to-one message. For a group, select Choose players, check the names, then select Open private chat. Check the names above the conversation before sending. Replies go only to that group. Delivered and Unconfirmed show the status for each recipient. Select Everyone for a room message. Voice still goes to the table.');
})();
