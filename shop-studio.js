// Room snapshots carry public designs. Gift messages travel only to their addressed seat.
(() => {
  const backId='family-monogram';
  const pets={fox:'🦊',dragon:'🐉',cat:'🐈',penguin:'🐧',bee:'🐝',octopus:'🐙',rabbit:'🐇',
    turtle:'🐢',bat:'🦇',kangaroo:'🦘',crab:'🦀',dolphin:'🐬',butterfly:'🦋'};
  const dolls={
    'troll-daisy':'Daisy the Gardener',
    'troll-orion':'Orion the Stargazer',
    'troll-riff':'Riff the Rocker',
    'troll-maple':'Maple the Baker',
    'troll-coral':'Coral the Diver',
    'troll-clover':'Clover the Beekeeper',
    'troll-frost':'Frost the Ice Skater',
    'troll-copper':'Copper the Tinkerer',
    'troll-prism':'Prism the Roller Skater',
    'troll-cinder':'Cinder the Drummer'
  };
  const mascotIds=[...Object.keys(dolls),...Object.keys(pets)];
  const knownPet=id=>Object.hasOwn(dolls,id)||Object.hasOwn(pets,id);
  function mascotName(id){return dolls[id] || id[0].toUpperCase()+id.slice(1);}
  function paintMascot(el,id){
    if(el.dataset.pet===id)return;
    el.dataset.pet=id;
    if(Object.hasOwn(dolls,id)){
      const image=document.createElement('img');
      image.alt='';image.src='mascot-art/'+id.slice(6)+'.webp';el.replaceChildren(image);
    }else el.textContent=pets[id];
  }
  // Keep the original four values valid for previously saved monograms.
  const emblemNames={'♛':'Crown','★':'Star','✿':'Flower','♦':'Diamond',
    compass:'Compass rose',anchor:'Anchor',mountains:'Mountain peaks',music:'Music notes',
    rocket:'Rocket',paw:'Paw print',moon:'Crescent moon',bolt:'Lightning bolt',leaf:'Leaf',heart:'Heart'};
  // Original line art in a common 24-unit view box, tinted by the player's accent.
  const paths={
    compass:'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z M12 1v11l-3-3 M23 12H12l3 3 M12 23V12l-3 3',
    anchor:'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0z M12 6v15 M7 9h10 M2 13q1 6 10 8 9-2 10-8 M2 17v-4l4 2 M22 17v-4l-4 2',
    mountains:'M1 20 9 5l5 9 3-6 6 12z M6 11l3 2 2-3 M15 12l2 2 2-2',
    music:'M9 17V6l12-3v12 M9 9l12-3 M9 17c0 4-7 5-7 2s7-6 7-2z M21 15c0 4-7 5-7 2s7-6 7-2z',
    rocket:'M7 13Q12 3 22 2q-1 10-11 15z M7 13l-5 1 3-6 6-1 M11 17l-1 5 6-3 1-6 M6 17l-4 5 M16 7a1.5 1.5 0 1 0 .1 0z',
    paw:'M6 15q6-10 12 0 4 6-2 6l-4-1-4 1q-6 0-2-6z M5 9a2 3 0 1 1-4 0 2 3 0 1 1 4 0z M10 5a2 3 0 1 1-4 0 2 3 0 1 1 4 0z M17 5a2 3 0 1 1-4 0 2 3 0 1 1 4 0z M23 9a2 3 0 1 1-4 0 2 3 0 1 1 4 0z',
    moon:'M16 2a10 10 0 1 0 6 15A10 10 0 0 1 16 2z',
    bolt:'M15 1 3 14h8l-2 9 12-14h-8z',
    leaf:'M3 18Q0 4 21 2q1 20-16 17 M2 22 16 8 M7 17l-1-6 M11 13h5',
    heart:'M12 21 3 12C-3 4 7-2 12 6c5-8 15-2 9 6z'
  };
  function design(value={}) {
    const color=(v,fallback)=>/^#[a-f\d]{6}$/i.test(v)?v:fallback;
    return {initials:String(value?.initials||'FG').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'FG',
      base:color(value?.base,'#173864'),accent:color(value?.accent,'#ffce71'),
      emblem:Object.hasOwn(emblemNames,value?.emblem)?value.emblem:'♛'};
  }
  function art(value){
    const d=design(value);
    const emblem=Object.hasOwn(paths,d.emblem)
      ? `<path transform="translate(39 42)" d="${paths[d.emblem]}" fill="none" stroke="${d.accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<text x="50" y="63" font-size="25">${d.emblem}</text>`;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 144"><defs><pattern id="p" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M9 0 18 9 9 18 0 9Z" fill="none" stroke="${d.accent}" opacity=".24"/></pattern></defs><rect width="100" height="144" fill="${d.base}"/><rect width="100" height="144" fill="url(#p)"/><g stroke="${d.accent}" fill="none"><rect x="4" y="4" width="92" height="136" rx="8"/><rect x="8" y="8" width="84" height="128" rx="6"/><path d="M50 28 86 72 50 116 14 72Z" fill="${d.base}"/></g><g fill="${d.accent}" text-anchor="middle" font-family="serif">${emblem}<text x="50" y="87" font-size="22" font-weight="bold">${d.initials}</text></g></svg>`;
    return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  }
  const custom={id:backId,name:'Family Monogram',cost:300,
    ownerArt:p=>art(p?.id===myPlayerId?wallet.monogram:p?.studio?.design),
    paintScene:el=>el.style.setProperty('--card-back',art(wallet.monogram))};
  SHOP_CARD_BACKS.push(custom);tableBackCatalog.set(backId,custom);
  const oldArt=cardBackArt;
  cardBackArt=item=>item.id===backId?art(wallet.monogram):oldArt(item);
  const catalog=new Map();
  function catalogItem(group,item,key){
    if(item.cost>0 && !item.retired)catalog.set(group+'/'+item.id,{...item,key});
  }
  for(const [group,items,key] of [['Deck',SHOP_CARD_BACKS,'ownedCardBacks'],['Faces',SHOP_CARD_FACES,'ownedCardFaces'],['Table',SHOP_THEMES,'ownedThemes'],['Tiles',SHOP_TILES,'ownedTiles']])
    items.forEach(item=>catalogItem(group,item,key));
  mascotIds.forEach(id=>catalogItem('Mascot',{id,name:mascotName(id),cost:200},'ownedMascots'));
  function owned(item){return wallet[item.key]?.includes(item.id);}
  function myStudio(){
    return {design:design(wallet.monogram),pet:knownPet(wallet.mascot)?wallet.mascot:'',still:!!wallet.stillMascot,
      owned:Array.from(catalog).filter(([,item])=>owned(item)).map(([key])=>key)};
  }
  function clean(s){
    return {design:design(s?.design),pet:knownPet(s?.pet)?s.pet:'',still:!!s?.still,
      owned:Array.from(new Set(Array.isArray(s?.owned)?s.owned.filter(k=>catalog.has(k)):[])).sort()};
  }
  function sync(){
    const me=getPlayerById(myPlayerId);if(!me)return;
    const current=clean(myStudio());
    if(JSON.stringify(me.studio)===JSON.stringify(current))return;
    if(isHost){me.studio=current;broadcastState();}
    else if(hostConn?.open)sendPeerMessage(hostConn,{type:'studio_profile',studio:current});
  }
  const serialize=sanitizeStateForPlayer;
  sanitizeStateForPlayer=function(id){
    const state=serialize(id);
    state.players.forEach(p=>{p.studio=getPlayerById(p.id)?.studio;});return state;
  };
  function seat(id){return gameState?.players.find(p=>p.id===id && p.connected && !p.isBot);}
  function route(from,to,packet){
    if(!seat(from)||!seat(to)||from===to)return;
    if(to===myPlayerId)receive(from,packet);
    else if(isHost)sendPeerMessage(guestConns[to],{type:'studio_delivery',from,packet});
    else sendPeerMessage(hostConn,{type:'studio_send',to,packet});
  }
  const beforeMessage=handleGuestMessage;
  handleGuestMessage=function(conn,msg){
    if(!['studio_profile','studio_send'].includes(msg?.type))return beforeMessage(conn,msg);
    const id=conn._playerId;
    if(!isHost||guestConns[id]!==conn||!seat(id))return;
    if(msg.type==='studio_send'){route(id,msg.to,msg.packet);return;}
    const value=clean(msg.studio);
    if(JSON.stringify(value)!==JSON.stringify(seat(id).studio)){seat(id).studio=value;broadcastState();}
  };
  function save(){saveWallet();updateWalletDisplays();}
  const pending=()=>wallet.giftOutbox||[];
  const inbox=()=>wallet.giftReceipts||[];
  async function receive(from,p){
    if(!seat(from)||!p||typeof p.id!=='string'||!/^[0-9a-f-]{36}$/i.test(p.id))return;
    const item=catalog.get(p.key);if(!item)return;
    if(p.kind==='offer'){
      let receipt=inbox().find(e=>e.id===p.id&&e.from===from);
      if(!receipt){
        receipt={id:p.id,from,key:p.key,name:seat(from).name,note:String(p.note||'').slice(0,120),accepted:!owned(item),opened:false};
        if(receipt.accepted)(wallet[item.key]||=[]).push(item.id);
        (wallet.giftReceipts||=[]).push(receipt);save();
      }
      try{await familyProfile.flush();}catch{return;}
      route(myPlayerId,from,{kind:'receipt',id:p.id,key:receipt.key,accepted:receipt.accepted});
      sync();updateInbox();
    }else if(p.kind==='receipt' && typeof p.accepted==='boolean'){
      const order=pending().find(e=>e.id===p.id&&e.to===from&&e.key===p.key);
      if(!order)return;
      if(!p.accepted)wallet.coins+=order.cost;
      wallet.giftOutbox=pending().filter(e=>e!==order);save();
      showToast(p.accepted?'Gift delivered.':'Already owned. Your coins were returned.','info');
    }
  }
  window.receiveStudioGift=receive;
  async function retry(){
    if(!gameState || !pending().length)return;
    try{await familyProfile.flush();}catch{return;}
    for(const order of pending())route(myPlayerId,order.to,{...order,kind:'offer'});
  }
  setInterval(retry,4000);
  function node(tag,text,cls){
    const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;
  }
  function button(label,run){const b=node('button',label,'social-button');b.type='button';b.onclick=run;return b;}
  const dlg=node('dialog',null,'studio');dlg.setAttribute('aria-label','Family shop studio');document.body.append(dlg);
  function panel(title){
    dlg.replaceChildren();const h=node('header');h.append(node('h2',title),button('Close',()=>dlg.close()));dlg.append(h);
    if(!dlg.open)dlg.showModal();
  }
  function field(label,control){const l=node('label',label);l.append(control);dlg.append(l);return control;}
  function select(entries){
    const el=node('select');for(const [value,text] of entries)el.add(new Option(text,value));return el;
  }
  function studio(){
    panel('Personalized card back');
    const d=design(wallet.monogram),sample=node('div',null,'monogram-preview');dlg.append(sample);
    const initials=field('Monogram',node('input'));initials.maxLength=3;initials.value=d.initials;
    const colors=['Base color','Accent color'].map((s,i)=>{const el=field(s,node('input'));el.type='color';el.value=i?d.accent:d.base;return el;});
    const emblem=field('Emblem',select(Object.entries(emblemNames)));emblem.value=d.emblem;
    const draft=()=>design({initials:initials.value,base:colors[0].value,accent:colors[1].value,emblem:emblem.value});
    const preview=()=>sample.style.backgroundImage=art(draft());[initials,...colors,emblem].forEach(el=>el.oninput=preview);preview();
    const item=catalog.get('Deck/'+backId);
    dlg.append(button(owned(item)?'Save and equip':'Buy and equip · 300 coins',()=>{
      if(!owned(item)){if(wallet.coins<item.cost)return showToast('You need 300 coins.','info');wallet.coins-=item.cost;wallet.ownedCardBacks.push(backId);}
      wallet.monogram=draft();wallet.equippedCardBack=backId;save();sync();applyCosmetics();renderShopModal();dlg.close();
    }));
  }
  function mascots(){
    panel('Seat mascots');
    for(const id of mascotIds){
      if(id===mascotIds[0])dlg.append(node('h3','Troll dolls'));
      if(id==='fox')dlg.append(node('h3','Animals'));
      const item=catalog.get('Mascot/'+id);
      const b=button(item.name+' · '+(wallet.mascot===id?'Equipped':owned(item)?'Equip':'Adopt for 200 coins'),()=>{
        if(!owned(item)){if(wallet.coins<item.cost)return showToast('You need 200 coins.','info');wallet.coins-=item.cost;(wallet.ownedMascots||=[]).push(id);}
        wallet.mascot=id;save();sync();decorate();mascots();
      });
      const sample=node('span',null,'mascot-sample');
      paintMascot(sample,id);sample.setAttribute('aria-hidden','true');
      b.prepend(sample);b.disabled=wallet.mascot===id;dlg.append(b);
    }
    const still=field('Keep my mascot still',node('input'));still.type='checkbox';still.checked=!!wallet.stillMascot;
    dlg.classList.toggle('mascots-still',still.checked);
    still.onchange=()=>{dlg.classList.toggle('mascots-still',still.checked);wallet.stillMascot=still.checked;save();sync();decorate();};
    if(wallet.mascot)dlg.append(button('Remove from seat',()=>{wallet.mascot='';save();sync();decorate();mascots();}));
  }
  function decorate(){
    if(!gameState)return;
    const lobby=gameState.status==='lobby';
    for(const [i,p] of gameState.players.entries()){
      const s=p.id===myPlayerId?{pet:wallet.mascot,still:wallet.stillMascot}:p.studio;
      const seats=lobby?[$('lobby-players-list').children[i]]:Array.from($('screen-game').querySelectorAll('[data-back-owner="'+CSS.escape(p.id)+'"]'));
      const seatSelector='.table-seat,.hearts-seat,.castle-panel,.skipbo-seat,.extra-seat,.special-seat';
      const containers=lobby?seats:seats.map(el=>el.closest(seatSelector));
      for(const el of new Set(containers.filter(Boolean))){
        let badge=el.querySelector(':scope > .studio-pet');
        if(!s?.pet||!knownPet(s.pet)){badge?.remove();continue;}
        if(!badge){badge=node('span',null,'studio-pet');el.classList.add('studio-seat');el.append(badge);}
        paintMascot(badge,s.pet);badge.title=p.name+' · '+mascotName(s.pet);
        badge.dataset.motion=s.still?'still':gameState.status==='round_end'?'cheer':!lobby&&i===gameState.turnIndex?'active':'wait';
      }
    }
  }
  function gifts(){
    panel('Send a gift');
    if(pending().length)dlg.append(node('p','Pending gifts are delivered when you and the recipient are at the same table again.'));
    const players=gameState?.players.filter(p=>p.id!==myPlayerId&&seat(p.id)&&p.studio)||[];
    if(!players.length){dlg.append(node('p','A connected human player with the updated shop must be at your table.'));return;}
    const who=field('Recipient',select(players.map(p=>[p.id,p.name])));
    const what=field('Shop item',select([])),note=field('Gift note (optional)',node('input'));note.maxLength=120;
    const send=button('Send gift',()=>{
      const recipient=seat(who.value),item=catalog.get(what.value);
      if(!recipient||!item||recipient.studio?.owned.includes(what.value)||wallet.coins<item.cost)return list();
      wallet.coins-=item.cost;(wallet.giftOutbox||=[]).push({id:crypto.randomUUID(),to:recipient.id,key:what.value,cost:item.cost,note:note.value});
      save();dlg.close();retry();showToast('Gift queued for delivery.','info');
    });dlg.append(send);
    function list(){
      const recipient=seat(who.value);what.replaceChildren();
      for(const [key,item] of catalog)if(recipient&&!recipient.studio.owned.includes(key)&&!pending().some(o=>o.to===recipient.id&&o.key===key))
        what.add(new Option(item.name+' · '+item.cost+' coins',key));
      const item=catalog.get(what.value);send.disabled=!item||wallet.coins<item.cost;
      send.textContent=!item?'No items available':wallet.coins<item.cost?'More coins needed':'Send gift · '+item.cost+' coins';
    }
    who.onchange=list;what.onchange=()=>{const item=catalog.get(what.value);send.disabled=wallet.coins<item.cost;send.textContent=send.disabled?'More coins needed':'Send gift · '+item.cost+' coins';};list();
  }
  function openInbox(){
    panel('Your gifts');
    for(const g of inbox().filter(g=>g.accepted&&!g.opened)){
      const entry=node('section');entry.append(node('p','From '+g.name),button('Open gift',()=>{
        g.opened=true;save();entry.replaceChildren(node('strong',catalog.get(g.key)?.name||'Shop item'),node('p',g.note));updateInbox();
      }));dlg.append(entry);
    }
  }
  const inboxButton=button('Your gifts',openInbox);$('btn-open-shop-lobby').after(inboxButton);
  const homeInbox=button('Your gifts',openInbox);$('btn-open-shop-home').after(homeInbox);
  function updateInbox(){const n=inbox().filter(g=>g.accepted&&!g.opened).length;for(const b of [inboxButton,homeInbox]){b.hidden=!n;b.textContent='Open gifts ('+n+')';}}
  const toolbar=node('div',null,'studio-tools');toolbar.append(button('Design card back',studio),button('Seat mascots',mascots));$('shop-content').before(toolbar);
  const giftButton=button('Send a gift',gifts);$('round-end-scores').after(giftButton);
  const lobbyGift=button('Send a gift',gifts);$('btn-open-shop-lobby').after(lobbyGift);
  let lastRoom=null,completed=false;
  const previousLobby=renderLobby, previousTable=renderGameTable;
  renderLobby=function(){previousLobby();decorate();};
  renderGameTable=function(){previousTable();decorate();};
  const render=renderCurrentScreen;
  renderCurrentScreen=function(){
    render();if(!gameState)return;
    if(gameState.code!==lastRoom){lastRoom=gameState.code;completed=false;}
    if(gameState.status==='round_end')completed=true;
    const available=!isOfflineMode&&gameState.players.some(p=>p.id!==myPlayerId&&seat(p.id));
    lobbyGift.hidden=!completed||!available;giftButton.hidden=!available;
    queueMicrotask(sync);
  };
  updateInbox();lobbyGift.hidden=true;giftButton.hidden=true;
})();
