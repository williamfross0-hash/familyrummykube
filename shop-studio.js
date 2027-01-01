// Room snapshots carry public designs. Gift messages travel only to their addressed seat.
(() => {
  const backId='family-monogram';
  const animals=["fox", "dragon", "cat", "penguin", "bee", "octopus", "rabbit", "turtle", "bat", "kangaroo", "crab", "dolphin", "butterfly"];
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
  const mascotIds=[...Object.keys(dolls),...animals,...cartoonById.keys()];
  const knownPet=id=>Object.hasOwn(dolls,id)||animals.includes(id)||cartoonById.has(id);
  function seatPets(ids,legacy){
    return [...new Set(Array.isArray(ids)?ids:[legacy])].filter(knownPet).slice(0,4);
  }
  // Smiley is a free, implicit default, not a purchased or stored mascot.
  const defaultPet='poke-smiley';
  const withDefault=pets=>pets.length?pets:[defaultPet];
  const paidPets=()=>seatPets(wallet.mascots,wallet.mascot);
  const myPets=()=>withDefault(paidPets());
  const equippedPets=player=>{
    const pets=player.id===myPlayerId?paidPets():seatPets(player.studio?.pets,player.studio?.pet);
    return player.isBot?pets:withDefault(pets);
  };
  const onePet=pets=>pickVisitTarget(pets);

  function mascotName(id){if(id===defaultPet)return 'Smiley';return cartoonById.get(id)?.name || dolls[id] || id[0].toUpperCase()+id.slice(1);}
  function paintMascot(el,id){
    if(el.dataset.pet===id)return;
    el.dataset.pet=id;
    const image=document.createElement('img');
    image.alt='';
    const cartoon=cartoonById.get(id);
    if(cartoon) el.style.setProperty('--mascot-animation',cartoon.motion);
    else el.style.removeProperty('--mascot-animation');
    image.src=id===defaultPet?'poke-smiley.webp':cartoon ? cartoon.dir+'face-1.webp' : Object.hasOwn(dolls,id) ? 'mascot-art/'+id.slice(6)+'.webp' : 'mascot-art/animals/'+id+'.webp';
    if(animals.includes(id)) el.style.setProperty('--animal-motion-image','url("mascot-art/motion/'+id+'.webp")');
    else el.style.removeProperty('--animal-motion-image');
    el.replaceChildren(image);
  }
  // Keep the original four values valid for previously saved monograms.
  const emblemNames={'♛':'Crown','★':'Star','✿':'Flower','♦':'Diamond',
    compass:'Compass rose',anchor:'Anchor',mountains:'Mountain peaks',music:'Music notes',
    rocket:'Rocket',paw:'Paw print',moon:'Crescent moon',bolt:'Lightning bolt',leaf:'Leaf',heart:'Heart'};
  for(const {id,name} of cartoonCollections) emblemNames[id]=name;
  const originalEmblems={'♛':'crown','★':'star','✿':'flower','♦':'diamond'};
  function design(value={}) {
    const color=(v,fallback)=>/^#[a-f\d]{6}$/i.test(v)?v:fallback;
    return {initials:String(value?.initials||'FG').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'FG',
      base:color(value?.base,'#173864'),accent:color(value?.accent,'#ffce71'),
      emblem:Object.hasOwn(emblemNames,value?.emblem)?value.emblem:'♛'};
  }
  function art(value){
    const d=design(value);
    const emblem=originalEmblems[d.emblem] || d.emblem;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 144"><defs><pattern id="p" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M9 0 18 9 9 18 0 9Z" fill="none" stroke="${d.accent}" opacity=".24"/></pattern></defs><rect width="100" height="144" fill="${d.base}"/><rect width="100" height="144" fill="url(#p)"/><g stroke="${d.accent}" fill="none"><rect x="4" y="4" width="92" height="136" rx="8"/><rect x="8" y="8" width="84" height="128" rx="6"/><path d="M50 28 86 72 50 116 14 72Z" fill="${d.base}"/></g><g fill="${d.accent}" text-anchor="middle" font-family="serif"><text x="50" y="87" font-size="22" font-weight="bold">${d.initials}</text></g></svg>`;
    const image=cartoonById.has(emblem)?cartoonById.get(emblem).dir+'emblem.webp':'emblem-art/'+emblem+'.webp';
    return 'url("'+image+'"),url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  }
  const custom={id:backId,name:'Family Monogram',cost:300000,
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
  mascotIds.forEach(id=>catalogItem('Mascot',{id,name:mascotName(id),cost:200000},'ownedMascots'));
  function owned(item){return wallet[item.key]?.includes(item.id);}
  const incomingKey='fg_incoming_mascots_v1';
  const incomingModes=['all','visits','none'];
  const incomingProfile=window.familyProfile?.id?window.familyProfile:null;
  function readIncomingMode(){
    let saved;
    try{saved=incomingProfile?incomingProfile.read(incomingKey):localStorage.getItem(incomingKey);}
    catch{}
    if(incomingModes.includes(saved))return saved;
    return wallet.blockPopups===true||wallet.receivePokes===false||wallet.receiveReactions===false?'none':'all';
  }
  let incomingMode=readIncomingMode();
  function incomingVisitsAllowed(){
    return incomingMode!=='none'&&!compactMascotsOff;
  }
  function recipientAcceptsVisits(player){
    if(!player)return false;
    return player.id===myPlayerId?incomingVisitsAllowed():
      player.studio?.visitBlockV1!==1&&player.studio?.compactNoReceive!==true;
  }
  function myStudio(){
    const pets=myPets();
    return {design:design(wallet.monogram),pets,pet:pets[0]||'',still:!!wallet.stillMascot,mirrorV1:1,peekSizeV1:1,rocketV1:1,winnerV1:1,
      ...(compactMascotsOff?{compactNoReceive:true}:{}),
      ...(incomingMode==='none'?{visitBlockV1:1}:{}),
      owned:Array.from(catalog).filter(([,item])=>owned(item)).map(([key])=>key)};
  }
  function clean(s){
    const pets=withDefault(seatPets(s?.pets,s?.pet));
    return {design:design(s?.design),pets,pet:pets[0]||'',still:!!s?.still,...(s?.mirrorV1===1?{mirrorV1:1}:{}),...(s?.winnerV1===1?{winnerV1:1}:{}),...(s?.rocketV1===1?{rocketV1:1}:{}),...(s?.peekSizeV1===1?{peekSizeV1:1}:{}),
      ...(s?.compactNoReceive===true?{compactNoReceive:true}:{}),
      ...(s?.visitBlockV1===1?{visitBlockV1:1}:{}),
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
    if((packet?.kind==='poke'||packet?.kind==='peek')&&!recipientAcceptsVisits(seat(to)))return;
    if(to===myPlayerId)receive(from,packet);
    else if(isHost)sendPeerMessage(guestConns[to],{type:'studio_delivery',from,packet});
    else sendPeerMessage(hostConn,{type:'studio_send',to,packet});
  }
  const beforeMessage=handleGuestMessage;
  handleGuestMessage=function(conn,msg){
    if(!['studio_profile','studio_send'].includes(msg?.type))return beforeMessage(conn,msg);
    const id=conn._playerId;
    if(!isHost||guestConns[id]!==conn||!seat(id))return;
    if(msg.type==='studio_send'){if(msg.packet?.kind==='visit_mirror')return handleMirrorRequest(id,msg.packet);if(msg.packet?.kind==='peek')return;route(id,msg.to,msg.packet);return;}
    const value=clean(msg.studio);
    if(JSON.stringify(value)!==JSON.stringify(seat(id).studio)){seat(id).studio=value;broadcastState();}
  };
  function save(){saveWallet();updateWalletDisplays();}
  const pending=()=>wallet.giftOutbox||[];
  const inbox=()=>wallet.giftReceipts||[];
  async function receive(from,p){
    if(!seat(from)||!p||typeof p.id!=='string'||!/^[0-9a-f-]{36}$/i.test(p.id))return;
    if(p.kind==='visit_mirror')return receiveMirror(from,p);
    // Only the existing authenticated studio delivery endpoint may reach this branch.
    // New kind forwarding by the locked dispatcher is an explicit live gate, not assumed.
    if(p.kind==='peek'){
      const sender=seat(from);
      if(gameState.status!=='playing'||p.mode!==gameState.mode||p.round!==gameState.roundNumber||from===myPlayerId)return;
      if(!sender||sender.isBot||!Number.isInteger(p.reaction)||p.reaction<0||p.reaction>=13)return;
      if(p.pet!==defaultPet&&!knownPet(p.pet))return;
      if(p.winnerV1===1){
        if(p.reaction!==7||sender.studio?.winnerV1!==1||!equippedPets(sender).includes(p.pet))return;
        if(p.senderSize!==null&&validPeekSenderSize(p.pet,p.senderSize)===null)return;
        window.showRoomReaction?.(from,7,p.pet,p.senderSize,true);return;
      }
      if(validPeekSenderSize(p.pet,p.senderSize)===null)return;
      window.showRoomReaction?.(from,p.reaction,p.pet,p.senderSize);
      return;
    }
    if(p.kind==='poke'){
      const sender=seat(from);
      if(p.mode!==gameState.mode || p.round!==gameState.roundNumber || from===myPlayerId)return;
      const pets=equippedPets(sender);
      // Snapshot updates may arrive just before or after a visit. Use the
      // current seat's mascot if the packet refers to an outdated selection.
      if(p.pet===defaultPet||knownPet(p.pet)){
        const pet=pets.includes(p.pet)?p.pet:pets[0];
        showPoke(sender.name,pet,p.effect,from,validPokeSenderSize(pet,p.senderSize));
      }
      return;
    }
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
  const clearStudioNetwork=cleanupNetworking;
  cleanupNetworking=function(){clearMirrors(true);return clearStudioNetwork.apply(this,arguments);};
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
    const el=node('select');for(const [value,text] of entries)el.add(new Option(text,value));FGMenuOrder.select(el);return el;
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
    dlg.append(button(owned(item)?'Save and equip':'Buy and equip · 300,000 coins',()=>{
      if(!owned(item)){if(wallet.coins<item.cost)return showToast('You need 300,000 coins.','info');wallet.coins-=item.cost;wallet.ownedCardBacks.push(backId);}
      wallet.monogram=draft();wallet.equippedCardBack=backId;save();sync();applyCosmetics();renderShopModal();dlg.close();
    }));
  }
  function mascots(){
    panel('Seat mascots');
    const pets=paidPets();
    dlg.append(node('p',pets.length+' of 4 purchased mascots equipped. Select an equipped mascot to remove it.'));
    if(!pets.length){
      const preview=node('p','Smiley · Free default (equipped)');
      const sample=node('span',null,'mascot-sample');
      paintMascot(sample,defaultPet);preview.prepend(sample);dlg.append(preview);
      dlg.append(node('p','Your first adopted mascot replaces Smiley automatically.'));
    }
    const ownsMascot=id=>!!owned(catalog.get('Mascot/'+id));
    const groupFor=id=>ownsMascot(id)?'Owned mascots':Object.hasOwn(dolls,id)?'Troll dolls':cartoonById.has(id)?'Cartoon characters':'Animals';
    const sortedIds=[...mascotIds].sort((a,b)=>FGMenuOrder.compare(groupFor(a),groupFor(b)) ||
      FGMenuOrder.compare(catalog.get('Mascot/'+a).name,catalog.get('Mascot/'+b).name));
    let lastGroup;
    for(const id of sortedIds){
      const group=groupFor(id);
      if(group!==lastGroup){dlg.append(node('h3',group));lastGroup=group;}
      const item=catalog.get('Mascot/'+id);
      const equipped=pets.includes(id);
      const full=pets.length===4;
      const b=button(item.name+' · '+(equipped?'Unequip':owned(item)?'Equip':'Adopt for 200,000 coins'),()=>{
        if(!owned(item)){if(wallet.coins<item.cost)return showToast('You need 200,000 coins.','info');wallet.coins-=item.cost;(wallet.ownedMascots||=[]).push(id);}
        if(!equipped && full){save();sync();mascots();return;}
        wallet.mascots=equipped?pets.filter(pet=>pet!==id):[...pets,id];
        wallet.mascot=wallet.mascots[0]||'';dismiss();save();sync();decorate();mascots();
      });
      const sample=node('span',null,'mascot-sample');
      paintMascot(sample,id);sample.setAttribute('aria-hidden','true');
      b.prepend(sample);b.disabled=!equipped && full && owned(item);dlg.append(b);
    }
    const still=field('Keep my mascots still',node('input'));still.type='checkbox';still.checked=!!wallet.stillMascot;
    dlg.classList.toggle('mascots-still',still.checked);
    still.onchange=()=>{dlg.classList.toggle('mascots-still',still.checked);wallet.stillMascot=still.checked;save();sync();decorate();};
  }
  // The equipped order is persistent. A poke only changes the displayed order.
  let incomingPokeFocus=null,outgoingPokeFocus=null,outgoingPokeTimer=null;
  // Random target selection must never reorder or displace any equipped mascot.
  function displayedPets(pets,playerId){return pets;}
  function clearOutgoingPoke(){
    clearTimeout(outgoingPokeTimer);outgoingPokeTimer=null;
    if(!outgoingPokeFocus)return;
    outgoingPokeFocus=null;decorate();
  }
  function focusOutgoingPoke(pet,effectId){
    clearTimeout(outgoingPokeTimer);
    outgoingPokeFocus={pet,room:gameState.code,round:gameState.roundNumber};
    decorate();
    const effect=pokeChoice(effectId);
    // Keep the sender focus through flight, action, and speech hold.
    const duration=effect.stillDuration||pokeEndMs;
    outgoingPokeTimer=setTimeout(clearOutgoingPoke,duration);
  }
  // The viewer is anchored at the near edge of the complete roster, with
  // opponents packed at the far edge. Visual rank never changes player IDs,
  // the rules engine's seat indexes, or the underlying DOM order.
  let seatOrderGroups;
  let compactMascotsOff=false,compactLease='';
  // Existing compact breakpoint limits this exception; real physical overlap decides.
  function compactMascotKey(screen){
    if(!gameState||!['playing','round_end'].includes(gameState.status)||!visibleScreen(screen)
      ||!matchMedia('(max-width:600px), (max-height:500px) and (max-width:1023px)').matches)return '';
    if(!['life','monopoly','thirtyone','ninetynine'].includes(screen.dataset.pieceType))return '';
    return JSON.stringify([gameState.code,gameState.mode,innerWidth,innerHeight,
      gameState.players.map(p=>[p.id,equippedPets(p)])]);
  }
  function compactMascotCollision(screen){
    const art=[...document.querySelectorAll('.fg-local-mascots>.fg-local-mascot'),
      ...screen.querySelectorAll('.studio-pet:not([data-local-pet])>.seat-portrait')];
    const targets=screen.querySelectorAll('.nn-name,.nn-stats,.fg-seat-name,.fg-cash-total,.fg-seat-detail,.fg-bill-tray,.player-name,.player-status-header strong,.special-seat strong,.extra-seat strong,.table-seat strong,.fg-board-table .estate-board,.fg-board-table .life-board,.num-card,.counted-deck,.castle-action,button:not(.social-button)');
    const rects=[...targets].filter(e=>!e.closest('.studio-pet,.fg-local-mascots')).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
    return art.some(e=>{
      const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;
      return rects.some(t=>Math.min(r.right,t.right)-Math.max(r.left,t.left)>1&&Math.min(r.bottom,t.bottom)-Math.max(r.top,t.top)>1);
    });
  }
  function markCompactMascots(screen,off){
    if(compactMascotsOff===off)return;
    compactMascotsOff=off;
    screen.toggleAttribute('data-compact-mascots-off',off);
    // Device-only policy: never persist or overwrite Block Popups.
    if(off){activePoke?.stop();clearReactions();clearMirrors();dismiss();}
    queueMicrotask(()=>{sync();refreshPoke();refreshIncomingControl();});
  }
  function removeMascotBadges(screen){
    for(const seat of screen.querySelectorAll('.studio-seat')){
      seat.querySelector(':scope > .studio-pet')?.remove();
      seat.classList.remove('studio-seat');seat.style.removeProperty('--seat-pet-count');delete seat.dataset.seatPets;
    }
    screen.style.setProperty('--roster-pet-count','1');
    screen.removeAttribute('data-wide-mascots');
  }
  function orderPlayerSeats(seatsByOwner){
    const screen=$('screen-game');
    for(const previous of screen.querySelectorAll('[data-fg-seat-anchor]')){
      previous.removeAttribute('data-fg-seat-anchor');
      previous.style.removeProperty('--fg-seat-columns');previous.style.removeProperty('--fg-seat-gap');
    }
    for(const previous of screen.querySelectorAll('[data-fg-seat-order]')){
      previous.removeAttribute('data-fg-seat-order');
      previous.style.removeProperty('--fg-seat-rank');
      previous.style.removeProperty('--fg-seat-width');
      previous.style.removeProperty('--fg-seat-height');
      previous.removeAttribute('data-fg-seat-local');
    }
    // The desktop tile rack deliberately docks its local seat just above the
    // rack. Do not disturb this dedicated vertical layout.
    if(screen.dataset.pieceType==='tile' &&
       matchMedia('(min-width: 1024px) and (min-height: 650px)').matches)return;
    const groups=new Map();
    for(const [owner,seats] of seatsByOwner){
      for(const seat of seats){
        const parent=seat.parentElement;
        if(!parent||seat.tagName==='TH'||parent.tagName==='TR')continue;
        if(!groups.has(parent))groups.set(parent,new Map());
        groups.get(parent).set(seat,owner);
      }
    }
    function rank(items,offset=0){
      items.forEach((item,index)=>{
        item.dataset.fgSeatOrder='ranked';
        item.style.setProperty('--fg-seat-rank',String(index+offset));
      });
    }
    for(const [parent,seats] of groups){
      if(new Set(seats.values()).size<2||!parent.isConnected)continue;
      const style=getComputedStyle(parent);
      if(!/flex|grid/.test(style.display))continue;
      const column=style.display.includes('flex')?style.flexDirection.startsWith('column'):
        !style.gridAutoFlow.includes('column')&&style.gridTemplateColumns.trim().split(/\s+/).length===1&&style.gridTemplateColumns!=='none';
      const reverse=style.display.includes('flex')&&style.flexDirection.endsWith('reverse');
      const local=[...seats].find(([,owner])=>owner===String(myPlayerId))?.[0];
      if(!local)continue;
      const items=[...parent.children].filter(e=>e.offsetWidth>0&&e.offsetHeight>0);
      const pure=items.length===seats.size&&items.every(e=>seats.has(e));
      // Mixed tabletop panels retain their existing layout. Shared board
      // rails already stretch their equal-height seats from top to bottom.
      if(!pure&&parent.id==='castle-table'&&screen.dataset.pieceType==='castle'){
        // Keep the full-width public piles from interleaving the player panels.
        const players=items.filter(e=>seats.has(e)&&e!==local);
        const ordered=column?[...players,local]:[local,...players.reverse()];
        rank(ordered,-ordered.length);continue;
      }
      if(!pure || (column&&parent.classList.contains('fg-seat-list'))){
        local.dataset.fgSeatOrder=(column!==reverse)?'last':'first';
        continue;
      }
      const opponents=items.filter(e=>e!==local);
      local.dataset.fgSeatLocal='';
      // Match the opponent box width, accommodating the tallest label/content.
      const seatWidth=Math.max(...opponents.map(item=>item.offsetWidth));
      const seatHeight=Math.max(...items.map(item=>item.offsetHeight));
      for(const item of items){
        item.style.setProperty('--fg-seat-width',seatWidth+'px');
        item.style.setProperty('--fg-seat-height',seatHeight+'px');
      }
      if(column){
        parent.dataset.fgSeatAnchor='vertical';
        rank([...opponents,local]);
        continue;
      }
      const baseline=items.map(item=>item.getBoundingClientRect());
      const columns=Math.max(1,...baseline.map(r=>baseline.filter(s=>s.top<r.bottom-2&&s.bottom>r.top+2).length));
      parent.style.setProperty('--fg-seat-columns',String(columns));
      parent.style.setProperty('--fg-seat-gap',((parseFloat(style.columnGap)||0)+1)+'px');
      parent.dataset.fgSeatAnchor='horizontal';
      // Put the first opponent at the right edge and pack the others inward.
      // If wrapping is required, the viewer belongs at the left of the last
      // row, below all complete opponent rows.
      const ordered=[...opponents].reverse();
      rank([...ordered,local]);
      const bottom=local.getBoundingClientRect();
      const sameRow=ordered.filter(item=>{
        const r=item.getBoundingClientRect();
        return r.top<bottom.bottom-2&&r.bottom>bottom.top+2;
      });
      const upper=ordered.filter(item=>!sameRow.includes(item));
      rank([...upper,local,...sameRow]);
    }
  }
  function decorate(){
    const screen=$('screen-game');
    const key=compactMascotKey(screen);
    if(compactLease!==key){compactLease=key;markCompactMascots(screen,false);}
    if(!gameState){syncLocalMascots();return;}
    const lobby=gameState.status==='lobby';
    const maxPets=compactMascotsOff?1:Math.max(1,...gameState.players.map(p=>equippedPets(p).length));
    $('screen-game').style.setProperty('--roster-pet-count',String(maxPets));
    $('screen-game').toggleAttribute('data-wide-mascots',maxPets>1);
    const seatsByOwner=new Map();
    if(!lobby){
      const seatSelector='.table-seat,.hearts-seat,.castle-panel,.skipbo-seat,.extra-seat,.special-seat,.disc-player,.at-seats > [data-back-owner],.candy-seat,.word-side > [data-back-owner],.y-seat';
      for(const marker of $('screen-game').querySelectorAll('[data-back-owner]')){
        // Board status cards own the mascot, including cards that adopt a nested player row.
        const container=marker.closest('.fg-table-seat')||marker.closest(seatSelector);
        if(!container || (container.matches('.castle-panel:has(> .crib-board)') && marker.matches('.counted-pile')))continue;
        const owner=marker.dataset.backOwner;
        if(!seatsByOwner.has(owner))seatsByOwner.set(owner,new Set());
        seatsByOwner.get(owner).add(container);
      }
    }
    for(const [i,p] of gameState.players.entries()){
      const s=p.id===myPlayerId?{pets:myPets(),still:wallet.stillMascot}:p.studio;
      const pets=lobby||compactMascotsOff?[]:displayedPets(equippedPets(p),p.id);
      const containers=lobby?[$('lobby-players-list').children[i]]:seatsByOwner.get(String(p.id)) || [];
      for(const el of containers){
        if(!el)continue;
        let badge=el.querySelector(':scope > .studio-pet');
        if(!pets.length){badge?.remove();el.classList.remove('studio-seat');el.style.removeProperty('--seat-pet-count');delete el.dataset.seatPets;continue;}
        el.style.setProperty('--seat-pet-count',String(pets.length));
        el.dataset.seatPets=String(pets.length);
        if(!badge){badge=node('span',null,'studio-pet');el.classList.add('studio-seat');el.append(badge);}
        badge.toggleAttribute('data-local-pet',p.id===myPlayerId);
        badge.dataset.owner=p.id;
        if(badge.dataset.team!==pets.join(' ')){
          badge.dataset.team=pets.join(' ');
          badge.dataset.count=pets.length;
          badge.replaceChildren(...pets.map(id=>{
            const portrait=node('span',null,'seat-portrait');
            paintMascot(portrait,id);
            return portrait;
          }));
          badge.title=p.name+' · '+pets.map(mascotName).join(', ');
        }
        badge.dataset.motion=s?.still?'still':gameState.status==='round_end'?'cheer':!lobby&&i===gameState.turnIndex?'active':'wait';
      }
    }
    // Casino seats have their own styling and should not receive mascot badges.
    if(!lobby)for(const seat of $('screen-game').querySelectorAll('[data-fg-seat-owner]')){
      const owner=seat.dataset.fgSeatOwner;
      if(!seatsByOwner.has(owner))seatsByOwner.set(owner,new Set());
      seatsByOwner.get(owner).add(seat);
    }
    seatOrderGroups=lobby?null:seatsByOwner;
    if(seatOrderGroups)orderPlayerSeats(seatOrderGroups);
    syncMirrorBadges();
    syncLocalMascots();
    if(key&&!compactMascotsOff&&compactMascotCollision(screen)){
      markCompactMascots(screen,true);
      removeMascotBadges(screen);
      if(seatOrderGroups)orderPlayerSeats(seatOrderGroups);
      syncLocalMascots();
    }
  }
  const pokeTools=node('span',null,'poke-tools');
  const target=node('select');
  target.setAttribute('aria-label','Poke recipient');
  const poke=button('Poke',sendPoke);
  const animation=node('select');
  animation.setAttribute('aria-label','Poke animation');
  for(const id of mascotPokes.ids())animation.add(new Option(mascotPokes.get(id).label,id));
  const rocketOption=new Option(rocketVisit.label,rocketVisit.id);
  animation.add(rocketOption);rocketOption.disabled=true;
  const supportsRocket=players=>players.length>0&&players.every(p=>p.studio?.rocketV1===1);
  function refreshRocket(){
    rocketOption.disabled=!supportsRocket(opponents().filter(p=>!target.value||target.value===p.id));
  }
  target.addEventListener('change',refreshPoke);
  animation.value='bump';FGMenuOrder.select(animation);
  poke.disabled=animation.disabled=target.disabled=true;
  pokeTools.append(poke,animation,target);
  $('btn-toggle-chat').before(pokeTools);
  let rosterKey='',activePoke=null;
  const incomingLabels={
    all:{text:'All',name:'Green. All incoming mascots allowed.'},
    visits:{text:'Visits',name:'Yellow. Peeks and Pokes only.'},
    none:{text:'Blocked',name:'Red. All incoming mascots blocked.'},
  };
  const preferences=node('button',null,'social-button fg-incoming-mascots');
  preferences.type='button';
  preferences.id='incoming-mascot-visits';
  preferences.append(node('span','Mascots'));
  const incomingLabel=node('span',null,'fg-incoming-mascot-state');
  preferences.append(incomingLabel);
  pokeTools.after(preferences);
  function refreshIncomingControl(){
    const label=incomingLabels[incomingMode],next=incomingModes[(incomingModes.indexOf(incomingMode)+1)%3];
    const compact=compactMascotsOff?' Compact table sends only.':'';
    preferences.dataset.receiveMode=incomingMode;
    incomingLabel.textContent=label.text;
    const name='Incoming mascots. '+label.name+compact+' Next press: '+incomingLabels[next].name;
    preferences.title=name;preferences.setAttribute('aria-label',name);
  }
  preferences.onclick=()=>{
    incomingMode=incomingModes[(incomingModes.indexOf(incomingMode)+1)%3];
    try{
      if(incomingProfile)incomingProfile.write(incomingKey,incomingMode);
      else localStorage.setItem(incomingKey,incomingMode);
    }catch{}
    refreshIncomingControl();
    if(incomingMode==='none'){activePoke?.stop();clearReactions();clearMirrors();}
    scheduleCheer();
    sync();
  };
  refreshIncomingControl();

  const reviewMode=window.practiceStore && new URLSearchParams(location.search).get('mascotReview');
  function opponents(){
    return socialOpponents(myPlayerId).filter(recipientAcceptsVisits);
  }
  function refreshPoke(){
    if(!gameState || gameState.status!=='playing'){
      activePoke?.stop();clearOutgoingPoke();clearReactions();syncLocalMascots();
      poke.disabled=animation.disabled=target.disabled=true;
      target.replaceChildren();rosterKey='';
      return;
    }
    if(incomingPokeFocus && (incomingPokeFocus.room!==gameState.code || incomingPokeFocus.round!==gameState.roundNumber))activePoke?.stop();
    if(outgoingPokeFocus && (outgoingPokeFocus.room!==gameState.code || outgoingPokeFocus.round!==gameState.roundNumber))clearOutgoingPoke();
    const players=opponents();
    const key=JSON.stringify([gameState.code,...players.map(p=>[p.id,p.name])]);
    if(key!==rosterKey){
      const previous=rosterKey?target.value:'';
      target.replaceChildren(new Option('All human opponents',''));
      for(const p of FGMenuOrder.sorted(players,p=>p.name))target.add(new Option(p.name,p.id));
      if(previous&&!players.some(p=>p.id===previous)&&seat(previous)){
        const unavailable=new Option(seat(previous).name+' (unavailable)',previous);
        unavailable.disabled=true;target.add(unavailable);
      }
      target.value=[...target.options].some(p=>p.value===previous)?previous:'';
      rosterKey=key;
    }
    animation.disabled=target.disabled=!players.length||isHostDisconnected;
    poke.disabled=target.disabled||!players.some(p=>!target.value||p.id===target.value);
    refreshRocket();
    poke.title='Send a mascot to another player';
  }
  // The host commits one recipient snapshot per scene. Prepare exchanges also
  // estimate each client's clock relative to the host before choosing a start.
  const mirrorPending=new Map(), mirrorPrepared=new Map(), mirrorActive=new Map();
  const mirrorHold=new Map(),mirrorLast=new Map();
  const mirrorSmokeMs=620,mirrorPrepareMs=1250,mirrorSafetyMs=17500;
  const mirrorId=id=>typeof id==='string'&&/^[0-9a-f-]{36}$/i.test(id);
  const mirrorRound=m=>gameState?.status==='playing'&&m.room===gameState.code&&m.round===gameState.roundNumber;
  const mirrorStill=()=>!!wallet.stillMascot||matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mirrorPacket(m){
    return {...m,kind:'visit_mirror',room:gameState.code,round:gameState.roundNumber};
  }
  function mirrorToClient(to,from,m){
    if(to===myPlayerId)return receiveMirror(from,m);
    const conn=guestConns[to];
    if(conn?.open)sendPeerMessage(conn,{type:'studio_delivery',from,packet:m});
  }
  function mirrorToHost(m){
    if(isHost)handleMirrorRequest(myPlayerId,m);
    else if(hostConn?.open)sendPeerMessage(hostConn,{type:'studio_send',packet:m});
  }
  function validMirrorTarget(raw,player){
    if(!raw||!player||!equippedPets(player).includes(raw.pet)||typeof raw.still!=='boolean'||
       !Number.isInteger(raw.width)||!Number.isInteger(raw.height)||
       raw.width<220||raw.height<220||raw.width>8192||raw.height>8192||
       !Number.isFinite(raw.x)||!Number.isFinite(raw.y)||!validPeekSenderSize(raw.pet,raw.size))return null;
    const {x,y,pet,width,height,size,still}=raw;
    const motion=['wait','active','still'].includes(raw.motion)?raw.motion:'wait';
    if(x<size/2-1||x>width-size/2+1||y<size/2-1||y>height-size/2+1)return null;
    const obstacles=Array.isArray(raw.obstacles)?raw.obstacles.slice(0,48).filter(r=>
      r&&[r.left,r.top,r.right,r.bottom].every(Number.isFinite)&&r.left>=0&&r.top>=0&&
      r.right<=width&&r.bottom<=height&&r.left<r.right&&r.top<r.bottom)
      .map(({left,top,right,bottom})=>({left,top,right,bottom})):[];
    return {x,y,pet,width,height,size,still,motion,obstacles};
  }
  function acceptsMirror(action){
    return incomingVisitsAllowed()&&!document.hidden;
  }
  function mirrorActionEffect(action){
    if(action.type==='poke'){
      return mascotPokes.ids().includes(action.effect)||action.effect===rocketVisit.id?pokeChoice(action.effect):null;
    }
    if(action.type!=='peek')return null;
    return action.effect==='Winner'?winnerVisit:mascotPeeks.ids().includes(action.effect)?mascotPeeks.get(action.effect):null;
  }
  function submitMirror(type,pet,effect,ids,senderSize){
    if(gameState?.status!=='playing'||!ids.length||ids.some(id=>seat(id)?.studio?.mirrorV1!==1))return false;
    const id=crypto.randomUUID();
    mirrorToHost(mirrorPacket({step:'request',id,ids,type,effect,pet,senderSize,still:mirrorStill()}));
    return true;
  }
  function finishMirrorPrepare(entry){
    clearTimeout(entry.timer);
    if(!mirrorPending.delete(entry.action.id)||!mirrorRound(entry.action)||!seat(entry.from))return;
    const senderAnswer=entry.ready.get(entry.from);
    const scenes=entry.targets.flatMap(to=>{
      const answer=entry.ready.get(to);
      return answer?.geometry&&recipientAcceptsVisits(seat(to))?[{to,...answer.geometry}]:[];
    });
    if(!senderAnswer||!scenes.length)return;
    const delay=Math.max(370,Math.min(1000,Math.max(...[...entry.ready.values()].map(r=>r.rtt))+220));
    const smoke=Date.now()+delay;
    const action=entry.action;
    for(const scene of scenes){
      const still=action.still||scene.still;
      scene.still=still;
      mirrorToClient(scene.to,entry.from,{...action,step:'commit',smoke:smoke+entry.ready.get(scene.to).offset,scenes:[scene]});
    }
    mirrorToClient(entry.from,scenes[0].to,{...action,step:'commit',smoke:smoke+senderAnswer.offset,scenes});
  }
  function handleMirrorRequest(from,m){
    if(!isHost||!seat(from)||!mirrorRound(m)||!mirrorId(m.id))return;
    if(m.step==='ready'){
      const e=mirrorPending.get(m.id),start=e?.asked.get(from);
      if(start===undefined||e.ready.has(from)||!Number.isSafeInteger(m.at))return;
      const now=Date.now(),rtt=now-start;
      if(rtt<0||rtt>mirrorPrepareMs)return;
      e.ready.set(from,{rtt,offset:m.at-(start+now)/2,geometry:from===e.from?null:validMirrorTarget(m.geometry,seat(from))});
      if(e.ready.size===e.asked.size)finishMirrorPrepare(e);
      return;
    }
    if(m.step==='cancel'){
      const e=mirrorPending.get(m.id);
      if(e?.from===from){clearTimeout(e.timer);mirrorPending.delete(m.id);}
      return;
    }
    if(m.step!=='request'||!Array.isArray(m.ids)||m.ids.length>8||mirrorPending.has(m.id)||
       !['peek','poke'].includes(m.type)||typeof m.effect!=='string'||!mirrorActionEffect(m)||
       !equippedPets(seat(from)).includes(m.pet)||seat(from).studio?.mirrorV1!==1)return;
    if(m.effect==='Winner'&&gameState.players.some(p=>p.connected&&!p.isBot&&p.studio?.winnerV1!==1))return;
    const now=Date.now();
    if(now-(mirrorLast.get(from)??0)<900||[...mirrorPending.values()].some(e=>e.from===from))return;
    const targets=[...new Set(m.ids)].filter(id=>id!==from&&seat(id)?.studio?.mirrorV1===1&&
       recipientAcceptsVisits(seat(id))&&(id===myPlayerId||guestConns[id]?.open)&&
       (m.effect!==rocketVisit.id||seat(id).studio?.rocketV1===1));
    if(!targets.length)return;
    mirrorLast.set(from,now);
    const action=mirrorPacket({id:m.id,step:'prepare',type:m.type,effect:m.effect,pet:m.pet,
      senderSize:validPeekSenderSize(m.pet,m.senderSize),still:m.still===true,sender:from});
    const asked=new Map([from,...targets].map(id=>[id,Date.now()]));
    const entry={action,from,targets,asked,ready:new Map()};
    entry.timer=setTimeout(()=>finishMirrorPrepare(entry),mirrorPrepareMs);
    mirrorPending.set(m.id,entry);
    for(const id of asked.keys())mirrorToClient(id,id===from?targets[0]:from,action);
  }
  function mirrorRandom(id){
    let state=2166136261;
    for(const c of id)state=Math.imul(state^c.charCodeAt(0),16777619)>>>0;
    return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  }
  function syncMirrorBadges(){
    const replaced=new Map();
    function mark(owner,pet){
      if(!replaced.has(owner))replaced.set(owner,new Set());
      replaced.get(owner).add(pet);
    }
    for(const entry of mirrorActive.values()){
      if(!entry.started)continue;
      const m=entry.record;
      if(m.sender===myPlayerId){for(const s of m.scenes)mark(s.to,s.pet);}
      else mark(m.sender,m.pet);
    }
    for(const badge of $('screen-game').querySelectorAll('.studio-pet[data-owner]:not([data-local-pet])')){
      for(const portrait of badge.children)portrait.classList.toggle('fg-mirror-seat-hidden',replaced.get(badge.dataset.owner)?.has(portrait.dataset.pet)===true);
    }
  }
  function acquireMirrorPortrait(el){
    if(!el)return ()=>{};
    mirrorHold.set(el,(mirrorHold.get(el)||0)+1);
    el.classList.add('fg-mirror-hidden');
    let released=false;
    return ()=>{
      if(released)return;
      released=true;
      const left=mirrorHold.get(el)-1;
      if(left>0)mirrorHold.set(el,left);
      else {mirrorHold.delete(el);el.classList.remove('fg-mirror-hidden');}
    };
  }
  function playDeparture(el,still,finish){
    if(!el||!el.isConnected||still){finish(acquireMirrorPortrait(el));return ()=>{};}
    const r=el.getBoundingClientRect(),s=Math.max(62,Math.max(r.width,r.height)*1.85);
    const layer=node('div',null,'poke-layer fg-winner-peek fg-mirror-departure');
    const plume=node('span',null,'fg-winner-art');
    const cloud=node('span',null,'fg-mirror-smoke-cloud');
    layer.append(cloud,plume);document.body.append(layer);
    const x=r.left+r.width/2,y=r.top+r.height/2;
    for(const part of [cloud,plume])Object.assign(part.style,{width:s+'px',height:s+'px',transform:visitPose(x,y)});
    let frame,release=null;
    const hide=()=>{if(!release){release=acquireMirrorPortrait(el);finish(release);}};
    const hideTimer=setTimeout(hide,Math.floor(mirrorSmokeMs*.31));
    const start=performance.now();
    function draw(now){
      const u=Math.min(1,(now-start)/mirrorSmokeMs);
      winnerAtlasFrame(plume,winnerSmokeFrame(u));
      plume.style.opacity=String(Math.min(1,u*7,(1-u)*5));
      // A soft expanding cloud covers the portrait even on a cold atlas load.
      cloud.style.opacity=String(Math.min(.94,u*6,(1-u)*3.2));
      cloud.style.transform=visitPose(x,y-s*u*.21,-13*u,.4+u);
      if(u>=.31)hide();
      if(u<1)frame=requestAnimationFrame(draw);else layer.remove();
    }
    frame=requestAnimationFrame(draw);
    return ()=>{clearTimeout(hideTimer);cancelAnimationFrame(frame);layer.remove();};
  }
  function mirrorScene(data,start,random){
    const scene={...data,start,random,innerWidth:data.width,innerHeight:data.height};
    scene.mount=layer=>{
      layer.classList.add('fg-mirror-plane');
      layer.style.width=data.width+'px';layer.style.height=data.height+'px';
      layer.style.setProperty('--fg-mirror-x',String(innerWidth/data.width));
      layer.style.setProperty('--fg-mirror-y',String(innerHeight/data.height));
      layer.style.setProperty('--fg-mirror-img-x',String(Math.min(innerWidth/data.width,innerHeight/data.height)/(innerWidth/data.width)));
      layer.style.setProperty('--fg-mirror-img-y',String(Math.min(innerWidth/data.width,innerHeight/data.height)/(innerHeight/data.height)));
      document.body.append(layer);
    };
    return scene;
  }
  function playMirror(m){
    const outgoing=m.sender===myPlayerId, release=[], timers=[], plays=[];
    let departure=null,stopped=false,remaining=m.scenes.length;
    const entry={record:m,started:false,stop};
    mirrorActive.set(m.id,entry);
    function stop(){
      if(stopped)return;
      stopped=true;
      mirrorActive.delete(m.id);
      syncMirrorBadges();
      for(const id of timers)clearTimeout(id);
      departure?.();
      for(const item of plays)item?.stop();
      for(const done of release)done();
    }
    function done(){if(--remaining<=0)stop();}
    const beginAt=performance.now()+Math.max(0,m.smoke-Date.now())+mirrorSmokeMs;
    timers.push(setTimeout(()=>{entry.started=true;syncMirrorBadges();},Math.max(0,beginAt-performance.now())));
    if(outgoing)timers.push(setTimeout(()=>{
      // Settings can change between prepare and the scheduled departure.
      m.scenes=m.scenes.filter(scene=>recipientAcceptsVisits(seat(scene.to)));
      remaining=m.scenes.length;
      if(!remaining){stop();return;}
      const original=localPortraits.get(m.pet);
      original?.classList.add('fg-mirror-departing');
      release.push(()=>original?.classList.remove('fg-mirror-departing'));
      departure=playDeparture(original,m.still,done=>release.push(done));
    },Math.max(0,m.smoke-Date.now())));
    // Start building layers during departure. Their motion clock remains held
    // until the authored smoke phase is over.
    timers.push(setTimeout(()=>{
      if(!mirrorRound(m)||(!outgoing&&!acceptsMirror(m))){stop();return;}
      for(const data of m.scenes){
        const scene=mirrorScene(data,beginAt,mirrorRandom(m.id+'/'+data.to));
        const residentLayer=node('div',null,'poke-layer fg-mirror-resident');
        scene.mount(residentLayer);
        residentLayer.style.zIndex='119';
        const resident=node('span',null,'seat-portrait fg-local-mascot');
        resident.dataset.motion=data.still?'still':data.motion;
        paintMascot(resident,data.pet);
        Object.assign(resident.style,{width:data.size+'px',height:data.size+'px',transform:visitPose(data.x,data.y)});
        // Existing optical masks and effects measure the resident in scene px.
        const left=data.x-data.size/2,top=data.y-data.size/2;
        resident.getBoundingClientRect=()=>({x:left,y:top,left,top,right:left+data.size,bottom:top+data.size,width:data.size,height:data.size});
        residentLayer.append(resident);
        // The original local resident stays visible until the shared visit begins.
        residentLayer.style.visibility='hidden';
        timers.push(setTimeout(()=>{
          if(!outgoing){
            const original=localPortraits.get(data.pet);
            if(!original?.isConnected){stop();return;}
            release.push(acquireMirrorPortrait(original));
          }
          residentLayer.style.visibility='';
        },Math.max(0,beginAt-performance.now())));
        release.push(()=>residentLayer.remove());
        const visit=startMascotVisit({name:seat(m.sender)?.name||'',pet:m.pet,effect:mirrorActionEffect(m),
          anchor:()=>resident,paint:paintMascot,still:data.still,senderSize:m.senderSize,mirror:scene,onDone:done});
        if(stopped){visit?.stop();break;}
        if(visit?.layer){
          visit.layer.style.visibility='hidden';
          timers.push(setTimeout(()=>{visit.layer.style.visibility='';},Math.max(0,beginAt-performance.now())));
        }
        plays.push(visit);
      }
    },Math.max(0,m.smoke-Date.now())));
    timers.push(setTimeout(stop,mirrorSafetyMs));
  }
  function receiveMirror(from,m){
    if(!seat(from)||!seat(m.sender)||!mirrorId(m.id)||!mirrorRound(m)||!mirrorActionEffect(m)||
       !equippedPets(seat(m.sender)).includes(m.pet)||document.hidden)return;
    const outgoing=m.sender===myPlayerId;
    if(m.step==='prepare'){
      if(mirrorPrepared.has(m.id))return;
      let geometry=null;
      if(!outgoing&&acceptsMirror(m)){
        const pet=onePet(myPets()),el=localPortraits.get(pet),r=el?.getBoundingClientRect();
        const size=localPokeSenderSize(pet,true);
        if(el&&r&&size)geometry={pet,size,x:r.left+r.width/2,y:r.top+r.height/2,
          width:innerWidth,height:innerHeight,still:mirrorStill(),motion:el.dataset.motion,
          ...(m.effect==='cannon'?{obstacles:cannonObstacles(document.body.querySelector('.fg-mirror-plane')||document.createElement('div'),innerWidth,innerHeight).slice(0,48)}:{})};
      }
      if(outgoing||geometry){
        const expiry=setTimeout(()=>mirrorPrepared.delete(m.id),4000);
        mirrorPrepared.set(m.id,{sender:m.sender,geometry,expiry});
        const incoming=node('span');
        paintMascot(incoming,m.pet);
        incoming.querySelector('img')?.decode?.().catch(()=>{});
        if(travelGaits[m.pet])winnerAssetReady('mascot-art/gait/'+m.pet+'.webp');
        winnerAssetReady(winnerAtlas);
      }
      mirrorToHost(mirrorPacket({step:'ready',id:m.id,at:Date.now(),geometry}));
      return;
    }
    const prepared=mirrorPrepared.get(m.id);
    if(!prepared||m.step!=='commit'||prepared.sender!==m.sender||mirrorActive.has(m.id)||
       !Array.isArray(m.scenes)||!m.scenes.length||m.scenes.length>7||
       !Number.isFinite(m.smoke)||Math.abs(m.smoke-Date.now())>3000||
       (!outgoing&&(!acceptsMirror(m)||m.scenes.length!==1||m.scenes[0]?.to!==myPlayerId)))return;
    const scenes=m.scenes.flatMap(raw=>{
      const patient=validMirrorTarget(raw,seat(raw?.to));
      return patient?[{...patient,to:raw.to}]:[];
    });
    if(!scenes.length)return;
    clearTimeout(prepared.expiry);
    mirrorPrepared.delete(m.id);
    playMirror({...m,scenes});
  }
  function clearMirrors(force=false){
    for(const item of [...mirrorActive.values()]){
      const m=item.record;
      if(force||!mascotTable()||!mirrorRound(m)||!seat(m.sender)||m.scenes.some(s=>!seat(s.to))||
         (m.sender!==myPlayerId&&!acceptsMirror(m))||
         (m.sender===myPlayerId&&!item.started&&!m.scenes.some(s=>recipientAcceptsVisits(seat(s.to)))))item.stop();
    }
    if(force){
      for(const e of mirrorPrepared.values())clearTimeout(e.expiry);
      for(const e of mirrorPending.values())clearTimeout(e.timer);
      mirrorPrepared.clear();mirrorPending.clear();mirrorLast.clear();
    }
  }
  window.addEventListener('resize',()=>clearMirrors(true));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearMirrors(true);});

  function sendPoke(){
    if(gameState?.status!=='playing'||poke.disabled)return;
    const players=opponents().filter(p=>!target.value||p.id===target.value);
    if(!players.length)return;
    const pet=onePet(myPets());
    const senderSize=localPokeSenderSize(pet,true);
    const effect=animation.value;
    if(effect===rocketVisit.id&&!supportsRocket(players)){showToast('Select players with Rocket support.','info');return;}
    if(submitMirror('poke',pet,effect,players.map(p=>p.id),senderSize))return;
    focusOutgoingPoke(pet,effect);
    const packet={kind:'poke',id:crypto.randomUUID(),pet,effect,round:gameState.roundNumber,mode:gameState.mode,...(senderSize===null?{}:{senderSize})};
    for(const player of players)route(myPlayerId,player.id,packet);
    showToast('Poke sent to '+(target.value?players[0].name:'all opponents')+'.','info');
  }
  function localBadge(){
    return Array.from($('screen-game').querySelectorAll('.studio-pet[data-local-pet]')).find(el=>{
      const r=el.getBoundingClientRect();
      return r.width && r.height && r.bottom>0 && r.right>0 && r.left<innerWidth && r.top<innerHeight;
    });
  }
  const localPortraits=new Map();
  let floatingLayer;
  let mascotPositions={};
  try{mascotPositions=JSON.parse(localStorage.getItem('fg-local-mascot-positions')||'{}')||{};}catch{}
  function visibleScreen(el){
    if(!el || el.hidden || el.classList.contains('hidden'))return false;
    const r=el.getBoundingClientRect(),style=getComputedStyle(el);
    return r.width>0&&r.height>0&&style.display!=='none'&&style.visibility!=='hidden';
  }
  function mascotTable(){
    if(visibleScreen($('modal-shop'))||dlg.open)return null;
    if(visibleScreen($('screen-solitaire')))return $('screen-solitaire');
    return ['playing','round_end'].includes(gameState?.status)&&visibleScreen($('screen-game'))?$('screen-game'):null;
  }
  function syncLocalMascots(){
    const table=mascotTable();
    if(!table||(table.id==='screen-game'&&typeof compactMascotsOff!=='undefined'&&compactMascotsOff)){
      floatingLayer?.remove();floatingLayer=null;localPortraits.clear();
      for(const original of document.querySelectorAll('.fg-local-placeholder'))original.classList.remove('fg-local-placeholder');
      return;
    }
    const badge=table.id==='screen-game'?localBadge():null;
    if(!floatingLayer){floatingLayer=node('div',null,'fg-local-mascots');document.body.append(floatingLayer);}
    const seated=badge?[...badge.children]:[],pets=displayedPets(myPets(),myPlayerId);
    // Match Classic's 42px original portrait at desktop size, independent of
    // renderer badge widths/zoom. Compact phones use the 40px original portrait.
    const portraitSize=matchMedia('(max-width:600px), (max-height:500px) and (max-width:1023px)').matches?40:42;
    // The original-size free smiley stays half the size of paid local mascots.
    const sizeFactor=pets.length===1&&pets[0]===defaultPet?1:2;
    const size=Math.min(innerWidth,innerHeight,sizeFactor*portraitSize);
    const gap=6,step=size+gap,columns=Math.max(1,Math.min(pets.length,Math.floor((innerWidth+gap)/step))),rows=Math.ceil(pets.length/columns);
    const seatRect=seated[0]?.getBoundingClientRect(),anchorX=seatRect?.width?seatRect.left+seatRect.width/2:size/2+12;
    const anchorY=seatRect?.height?seatRect.top+seatRect.height/2:(table.querySelector('header')?.getBoundingClientRect().bottom||0)+size/2+12;
    const startX=Math.max(size/2,Math.min(innerWidth-size/2-(columns-1)*step,anchorX));
    const startY=Math.max(size/2,Math.min(innerHeight-size/2-(rows-1)*step,anchorY));
    for(const [pet,p] of localPortraits)if(!pets.includes(pet)){p.remove();localPortraits.delete(pet);}
    for(const [index,pet] of pets.entries()){
      const original=seated.find(e=>e.dataset.pet===pet);
      original?.classList.add('fg-local-placeholder');
      let item=localPortraits.get(pet);
      if(!item){
        item=node('span',null,'seat-portrait fg-local-mascot');paintMascot(item,pet);floatingLayer.append(item);localPortraits.set(pet,item);
        item.title=mascotName(pet)+' · Drag to move; double-click to return to your seat';
        item.setAttribute('aria-label',item.title);item.tabIndex=0;
        bindMascotDrag(item,(x,y)=>{mascotPositions[pet]=[x/innerWidth,y/innerHeight];item.style.transform=visitPose(x,y);
          try{localStorage.setItem('fg-local-mascot-positions',JSON.stringify(mascotPositions));}catch{}});
        item.addEventListener('dblclick',()=>{delete mascotPositions[pet];try{localStorage.setItem('fg-local-mascot-positions',JSON.stringify(mascotPositions));}catch{}syncLocalMascots();});
        item.addEventListener('keydown',e=>{if(item.classList.contains('fg-mirror-departing')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();
          const r=item.getBoundingClientRect(),size=r.width,step=e.shiftKey?30:8;
          const x=Math.max(size/2,Math.min(innerWidth-size/2,r.left+r.width/2+({ArrowLeft:-step,ArrowRight:step}[e.key]||0)));
          const y=Math.max(size/2,Math.min(innerHeight-size/2,r.top+r.height/2+({ArrowUp:-step,ArrowDown:step}[e.key]||0)));
          mascotPositions[pet]=[x/innerWidth,y/innerHeight];item.style.transform=visitPose(x,y);try{localStorage.setItem('fg-local-mascot-positions',JSON.stringify(mascotPositions));}catch{}});
      }
      item.style.width=item.style.height=size+'px';
      item.dataset.motion=badge?.dataset.motion||(wallet.stillMascot?'still':gameState?.status==='round_end'?'cheer':'wait');
      const pos=mascotPositions[pet],x=pos&&Number.isFinite(pos[0])?pos[0]*innerWidth:startX+(index%columns)*step,y=pos&&Number.isFinite(pos[1])?pos[1]*innerHeight:startY+Math.floor(index/columns)*step;
      item.style.transform=visitPose(Math.max(size/2,Math.min(innerWidth-size/2,x)),Math.max(size/2,Math.min(innerHeight-size/2,y)));
    }
  }
  window.addEventListener('resize',()=>requestAnimationFrame(syncLocalMascots));
  window.addEventListener('resize',()=>requestAnimationFrame(decorate));
  function localPortrait(pet){return localPortraits.get(pet)||[...localPortraits.values()][0]||localBadge()?.firstElementChild;}
  // Only the authored local floating portrait can establish the actual sender size.
  // Optional transport metadata is constrained to the four exact authored CSS sizes,
  // with free/paid validation against the receiver's authenticated resolved pet.
  function validPokeSenderSize(pet,size){
    const allowed=pet===defaultPet?[40,42]:knownPet(pet)?[80,84]:[];
    return allowed.includes(size)?size:null;
  }
  function localPokeSenderSize(pet,allowHeld=false){
    const item=localPortraits.get(pet);
    if(!item?.isConnected||!item.getClientRects().length||
       (getComputedStyle(item).visibility!=='visible'&&!(allowHeld&&mirrorHold.has(item))))return null;
    const r=item.getBoundingClientRect();
    const n=Math.round(r.width);
    return Math.abs(r.width-n)<=.25&&Math.abs(r.height-n)<=.25?validPokeSenderSize(pet,n):null;
  }
  // Only exact authored local floating portrait geometry; metadata can never prove more
  // than its bounded size/type. Missing, stale or invalid metadata uses the old render.
  function validPeekSenderSize(pet,size){
    const allowed=pet===defaultPet?[40,42]:knownPet(pet)?[80,84]:[];
    return allowed.includes(size)?size:null;
  }
  function localPeekSender(){
    const pet=onePet(myPets()),senderSize=localPokeSenderSize(pet,true);
    return senderSize===null?null:{pet,senderSize};
  }
  function validatePeekSender(player,meta){
    if(!player||!meta||!equippedPets(player).includes(meta.pet))return null;
    const senderSize=validPeekSenderSize(meta.pet,meta.senderSize);
    return senderSize===null?null:{pet:meta.pet,senderSize};
  }
  function forwardSizedPeek(from,to,index,meta){
    // Original host relay retains its 900ms rate limit and audience filtering.
    // A capable target receives exactly one route; false means original seat_reaction.
    const sender=seat(from),target=seat(to);
    const qualified=validatePeekSender(sender,meta);
    if(!isHost||gameState?.status!=='playing'||!sender||!target||from===to||to===myPlayerId||!recipientAcceptsVisits(target)||target.studio?.peekSizeV1!==1||!guestConns[to]?.open||!qualified||!Number.isInteger(index)||index<0||index>=13)return false;
    route(from,to,{kind:'peek',id:crypto.randomUUID(),pet:qualified.pet,reaction:index,senderSize:qualified.senderSize,round:gameState.roundNumber,mode:gameState.mode});
    return true;
  }
  function forwardWinner(from,to,pet,senderSize){
    const sender=seat(from),target=seat(to);
    if(!isHost||gameState?.status!=='playing'||from===to||to===myPlayerId||!guestConns[to]?.open||
       sender?.studio?.winnerV1!==1||target?.studio?.winnerV1!==1||!recipientAcceptsVisits(target)||
       !equippedPets(sender).includes(pet)||(senderSize!==null&&validPeekSenderSize(pet,senderSize)===null))return;
    route(from,to,{kind:'peek',winnerV1:1,id:crypto.randomUUID(),pet,reaction:7,senderSize,round:gameState.roundNumber,mode:gameState.mode});
  }
  let reactions=[],reactionVisit=null,reactionRoom=null;
  function clearReactions(){reactions.length=0;reactionRoom=null;const old=reactionVisit;reactionVisit=null;old?.stop();}
  function nextReaction(){
    if(!incomingVisitsAllowed()){clearReactions();return;}
    const item=reactions.shift();if(!item)return;
    const target=onePet(myPets());
    reactionVisit=startMascotVisit({name:item.name,pet:item.pet,effect:item.phrase==='Winner'?winnerVisit:mascotPeeks.get(item.phrase),anchor:()=>localPortrait(target),paint:paintMascot,still:item.still||wallet.stillMascot,senderSize:validPeekSenderSize(item.pet,item.senderSize),onDone(){reactionVisit=null;if(reactions.length)nextReaction();}});
  }
  window.mascotVisits={
    clearReactions,submitMirror,recipientAcceptsVisits,
    pick(player){return onePet(equippedPets(player));},
    equipped(){return myPets();},
    localPeekSender,validatePeekSender,forwardSizedPeek,forwardWinner,
    react(player,phrase,selected,senderSize=null){
      if(!incomingVisitsAllowed()||document.hidden||gameState?.status!=='playing'||player.id===myPlayerId)return;
      if(reactionRoom!==gameState.code)clearReactions();reactionRoom=gameState.code;
      const pets=equippedPets(player),pet=pets.includes(selected)?selected:pets[0];if(!pet)return;
      reactions.push({name:player.name,pet,phrase,still:!!player.studio?.still,senderSize:pet===selected?validPeekSenderSize(pet,senderSize):null});
      if(!reactionVisit)nextReaction();
    }
  };
  if(typeof window.showRoomReaction==='function'){
    const showRoomReaction=window.showRoomReaction;
    window.showRoomReaction=function(senderId,...args){
      if(!incomingVisitsAllowed()&&senderId!==myPlayerId)return;
      return showRoomReaction.call(this,senderId,...args);
    };
  }
  function showPoke(name,id,effectId,senderId,senderSize=null){
    if(!incomingVisitsAllowed()||document.hidden||gameState?.status!=='playing')return;
    activePoke?.stop();
    incomingPokeFocus={target:onePet(myPets()),sender:senderId,visitor:id,room:gameState.code,round:gameState.roundNumber};
    const selected=incomingPokeFocus.target;decorate();
    if(compactMascotsOff){incomingPokeFocus=null;return;}
    activePoke=startMascotVisit({name,pet:id,effect:pokeChoice(effectId),anchor:()=>localPortrait(selected),paint:paintMascot,still:wallet.stillMascot,senderSize:validPokeSenderSize(id,senderSize),onDone(){activePoke=null;incomingPokeFocus=null;decorate();}});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){activePoke?.stop();clearOutgoingPoke();clearReactions();}});
  // Each device cheers for its own player. Table redraws never restart the clock.
  const cheers=[
    'You’ve got this!', 'Keep going!', 'Trust your gut!', 'Take your time.',
    'I’m rooting for you!', 'One play at a time.', 'You can do it!',
    'Stay curious!', 'Keep it up!', 'I’m on your team!', 'Go for it!',
    'I believe in you!', 'You’re doing great!', 'Hang in there!', 'Think big!'
  ];
  let nextCheer, endCheer, popup;
  let unusedCheers=[],lastTimedLine;
  function playing(){
    if(!gameState || document.hidden)return false;
    if(gameState.mode==='solitaire')return $('screen-solitaire')?.hidden===false;
    return gameState.status==='playing' && !$('screen-game').classList.contains('hidden');
  }
  function dismiss(){
    clearTimeout(endCheer);
    popup?.remove();
    popup=null;
  }
  function positionCheer(){
    if(!popup)return;
    const root=$(gameState.mode==='solitaire'?'screen-solitaire':'screen-game');
    const obstacles=Array.from(root.querySelectorAll('button,input,.castle-card,.rummy-tile,.domino-piece,.uno-card,.skipbo-card,.word-tile,.num-card,.special-face,.counted-deck,.studio-pet,.estate-board,.sol-lane,h3,strong,#turn-status-text'))
      .map(el=>el.getBoundingClientRect()).filter(r=>r.width && r.height);
    const w=popup.offsetWidth,h=popup.offsetHeight;
    const gap=innerWidth<600?10:32;
    let best=Infinity;
    for(const y of [.54,.42,.66,.3,.76,.2,.86,.12]){
      for(const x of [innerWidth-w-gap,gap,(innerWidth-w)/2]){
        const top=Math.max(4,Math.min(innerHeight-h-4,innerHeight*y-h/2));
        const cost=obstacles.reduce((sum,r)=>sum+
          Math.max(0,Math.min(x+w,r.right)-Math.max(x,r.left))*
          Math.max(0,Math.min(top+h,r.bottom)-Math.max(top,r.top)),0);
        if(cost<best){
          popup.style.left=Math.max(4,Math.min(innerWidth-w-4,x))+'px';
          popup.style.top=top+'px';
          best=cost;
          if(!cost)return;
        }
      }
    }
  }
  function showCheer(){
    nextCheer=null;
    if(!playing())return;
    scheduleCheer();
    if(document.querySelector('dialog[open],.deal-flight')||popup)return;
    displayCheer();
  }
  // Timed encouragement and achievement lines share Smiley, independent of equipped mascots.
  function cheerLine(event){
    if(!event){
      if(!unusedCheers.length)unusedCheers=[...cheers];
      const choices=unusedCheers.filter(line=>line!==lastTimedLine);
      const pool=choices.length?choices:unusedCheers;
      const line=pool[Math.floor(Math.random()*pool.length)];
      unusedCheers.splice(unusedCheers.indexOf(line),1);
      lastTimedLine=line;
      return line;
    }
    const pool=eventLines[event];
    if(!pool?.length)return;
    const key='ftr_mascot_lines_v1/'+myPlayerId+'/'+event;
    let history;
    try{history=JSON.parse(storageGet(key));}catch{}
    const valid=list=>Array.isArray(list)?[...new Set(list.filter(line=>pool.includes(line)))]:[];
    let remaining=valid(history?.remaining);
    const previous=valid(history?.previous);
    if(!remaining.length)remaining=[...pool];
    const choices=remaining.filter(line=>!previous.includes(line));
    const available=choices.length?choices:remaining;
    const line=available[Math.floor(Math.random()*available.length)];
    remaining.splice(remaining.indexOf(line),1);
    storageSet(key,JSON.stringify({remaining,previous:[line]}));
    return line;
  }
  function displayCheer(event){
    if(incomingMode!=='all'||compactMascotsOff)return;
    const line=cheerLine(event);
    if(!line)return;
    dismiss();
    popup=node('aside',null,'mascot-cheer');
    popup.dataset.still=String(!!wallet.stillMascot);
    popup.dataset.trigger=event||'timed';
    popup.setAttribute('role','status');
    const words=node('span',line,'cheer-words');
    const pet=node('span',null,'cheer-pet');
    paintMascot(pet,defaultPet);
    pet.firstElementChild.alt=mascotName(defaultPet);
    words.setAttribute('aria-label',mascotName(defaultPet)+' says '+line);
    popup.append(words,pet);
    document.body.append(popup);
    positionCheer();
    endCheer=setTimeout(dismiss,7000);
    return popup;
  }
  if(reviewMode==='eight'){
    let effect=0, senderIndex=0;
    setInterval(()=>{
      if(document.hidden || !playing())return;
      const opponents=gameState.players.filter(p=>p.isBot);
      const opponent=opponents[senderIndex%opponents.length];
      if(!opponent)return;
      const pet=onePet(equippedPets(opponent));
      if(effect===0 && pet)showPoke(opponent.name,pet,['bump','drop','cannon'][senderIndex%3],opponent.id);
      if(effect===1)window.showRoomReaction(opponent.id,senderIndex%4,pet);
      if(effect===2){displayCheer();senderIndex++;}
      effect=(effect+1)%3;
    },9000);
  }
  function scheduleCheer(){
    if(incomingMode!=='all'||compactMascotsOff){
      clearTimeout(nextCheer);nextCheer=null;dismiss();
    }else if(!playing()){
      clearTimeout(nextCheer);
      nextCheer=null;
      if(document.hidden || !popup?.dataset.settlement || gameState?.status!=='round_end')dismiss();
    }else if(!nextCheer){
      nextCheer=setTimeout(showCheer,90000+Math.floor(Math.random()*60001));
    }
  }
  document.addEventListener('visibilitychange',scheduleCheer);
  window.addEventListener('resize',()=>{positionCheer();if(seatOrderGroups)orderPlayerSeats(seatOrderGroups);});
  window.addEventListener('DOMContentLoaded',()=>{
    const screens=new MutationObserver(()=>{
      const key=compactMascotKey($('screen-game'));
      if(key!==compactLease)decorate();
      scheduleCheer();syncLocalMascots();clearMirrors();
    });
    for(const id of ['screen-game','screen-solitaire','screen-home','screen-lobby','modal-shop']){
      if($(id))screens.observe($(id),{attributes:true,attributeFilter:['class','hidden','style']});
    }
    screens.observe(dlg,{attributes:true,attributeFilter:['open']});
    scheduleCheer();syncLocalMascots();
  });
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
        what.add(new Option(item.name+' · '+item.cost.toLocaleString('en-US')+' coins',key));
      FGMenuOrder.select(what);
      const item=catalog.get(what.value);send.disabled=!item||wallet.coins<item.cost;
      send.textContent=!item?'No items available':wallet.coins<item.cost?'More coins needed':'Send gift · '+item.cost.toLocaleString('en-US')+' coins';
    }
    who.onchange=list;what.onchange=()=>{const item=catalog.get(what.value);send.disabled=wallet.coins<item.cost;send.textContent=send.disabled?'More coins needed':'Send gift · '+item.cost.toLocaleString('en-US')+' coins';};list();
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
  const eventLines={
    win:["Take a bow!", "That round is yours!", "What a finish!", "Bravo!", "Cue the applause!", "Winner at this table!", "You pulled it off!", "A round to remember!", "That deserves a high five!", "The crowd goes wild!", "You earned that win!", "Put that one in the scrapbook!", "Victory dance time!", "You closed it out!", "Hats off to you!", "One for the win column!"],
    emptyRack:["Where’d they all go?", "Every tile down!", "Empty rack!", "Clean sweep!", "Last tile home!", "Bare wood showing!", "You placed the lot!", "Nothing left to count!", "Rack cleared!", "All tucked into sets!", "Even the last one fit!", "That rack looks roomy!", "Down to zero!", "A home for every tile!", "No leftovers today!", "Tile tray for sale!"],
    uno:["One card to go!", "Down to one!", "UNO time!", "Just a single card!", "Hold on to that last card!", "One more match!", "The last card awaits!", "Your hand looks tiny!", "I can count that hand!", "A hand of one!", "One card from home!", "Keep that last card handy!", "Next stop, empty hand!", "One little card left!", "I see a solo card!", "UNO on the horizon!"],
    tiles:["Look at that rack shrink!", "What a tile play!", "Room to spare!", "Big move!", "You made some space!", "That’s a handful played!", "Tiles on parade!", "They fit together!", "Nice bit of arranging!", "Look at that spread!", "A lighter rack already!", "Those tiles belong together!", "Quite a few in one go!", "The table just grew!", "That freed up room!", "A tidy bit of tilework!"],
    qwirkle:["All six!", "That line is perfect!", "A full set!", "What a Qwirkle!", "Six in a row!", "That’s a dozen points!", "No room for a seventh!", "Line complete!", "Six looks good on you!", "Count them: six!", "You found the missing tile!", "Bonus six!", "That’s a six-pack!", "What a lineup!", "Six tiles, one Qwirkle!", "That last tile did it!"],
    ticket:["We made it!", "Right on track!", "Ticket complete!", "All aboard!", "Last stop on this ticket!", "Stamp that ticket!", "End to end!", "Destination reached!", "Sound the whistle!", "Those cities connect!", "Tickets, please!", "That trip is in the books!", "Rails all the way!", "The timetable checks out!", "Punch that ticket!", "Next ticket, conductor!"],
    carcassonne:["Look at those walls!", "A city worth cheering!", "What a citadel!", "Ten points or more!", "Raise the town flag!", "The city is complete!", "Ring the town bells!", "Safe behind those walls!", "A feast in the great hall!", "Open the city gates!", "That skyline is yours!", "Those walls paid off!", "A toast to the builders!", "A mighty fine fortress!", "Hear the town crier!", "Time for a city festival!"]
  };
  let previousPlay;
  function observePlay(){
    const g=gameState;
    const prior=previousPlay;
    previousPlay=null;
    if(!g || document.hidden)return;
    const me=g.players.find(p=>p.id===myPlayerId);
    if(!me)return;
    const count=me.rack?.length;
    const moment=(isHost?g.family?.mascotMoments?.[g.players.indexOf(me)]:g.family?.mascotMoment)||0;
    if(g.status==='playing'){
      previousPlay={moment,deal:g.family?.id,code:g.code,round:g.roundNumber,mode:g.mode,count,
        tile:$('screen-game').dataset.pieceType==='tile'};
    }
    if(!prior || prior.code!==g.code || prior.round!==g.roundNumber || prior.mode!==g.mode)return;
    if(g.status==='round_end' && (g.lastRoundSummary?.winnerId===myPlayerId || g.lastRoundSummary?.scores?.some(row=>row.id===myPlayerId && row.isWinner && row.eligible!==false)) && !casinoModes.has(g.mode)){
      const cheer=displayCheer(prior.tile && count===0?'emptyRack':'win');
      if(cheer)cheer.dataset.settlement='true';
    }else if(['qwirkle','ticket','carcassonne'].includes(g.mode) && prior.deal===g.family?.id && moment>prior.moment && (playing()||g.status==='round_end')){
      const cheer=displayCheer(g.mode);if(cheer&&g.status==='round_end')cheer.dataset.settlement='true';
    }else if(playing() && prior.count>1 && count===1 && g.mode==='uno'){
      displayCheer('uno');
    }else if(playing() && prior.tile && count>0 && prior.count-count>=3){
      displayCheer('tiles');
    }
  }
  let lastRoom=null,completed=false;
  const previousLobby=renderLobby, previousTable=renderGameTable;
  renderLobby=function(){previousLobby();decorate();};
  renderGameTable=function(){previousTable();decorate();scheduleCheer();if(popup)positionCheer();};
  const render=renderCurrentScreen;
  renderCurrentScreen=function(){
    render();syncLocalMascots();clearMirrors();if(reactionRoom && (gameState?.status!=='playing' || gameState.code!==reactionRoom))clearReactions();refreshPoke();observePlay();if(!gameState)return;
    if(gameState.code!==lastRoom){lastRoom=gameState.code;completed=false;}
    if(gameState.status==='round_end')completed=true;
    const available=!isOfflineMode&&gameState.players.some(p=>p.id!==myPlayerId&&seat(p.id));
    lobbyGift.hidden=!completed||!available;giftButton.hidden=!available;
    queueMicrotask(sync);
  };
  window.addEventListener('family-collection-reset', () => {
    clearMirrors(true);
    activePoke?.stop();clearOutgoingPoke();clearReactions();
    dismiss();
    updateInbox();
    sync();
    decorate();
  });
  updateInbox();lobbyGift.hidden=true;giftButton.hidden=true;
})();
