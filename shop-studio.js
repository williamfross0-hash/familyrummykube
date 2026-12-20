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
  const onePet=pets=>pets.length?pets[Math.floor(Math.random()*pets.length)]:null;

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
  function myStudio(){
    const pets=myPets();
    return {design:design(wallet.monogram),pets,pet:pets[0]||'',still:!!wallet.stillMascot,
      owned:Array.from(catalog).filter(([,item])=>owned(item)).map(([key])=>key)};
  }
  function clean(s){
    const pets=withDefault(seatPets(s?.pets,s?.pet));
    return {design:design(s?.design),pets,pet:pets[0]||'',still:!!s?.still,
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
    if(p.kind==='poke'){
      const sender=seat(from);
      if(p.mode!==gameState.mode || p.round!==gameState.roundNumber || from===myPlayerId)return;
      const pets=equippedPets(sender);
      // Snapshot updates may arrive just before or after a visit. Use the
      // current seat's mascot if the packet refers to an outdated selection.
      if(p.pet===defaultPet||knownPet(p.pet))
        showPoke(sender.name,pets.includes(p.pet)?p.pet:pets[0],p.effect,from);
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
    const sortedIds=[...mascotIds].sort((a,b)=>Number(ownsMascot(b))-Number(ownsMascot(a)));
    let lastGroup;
    for(const id of sortedIds){
      const group=ownsMascot(id)?'Owned mascots':Object.hasOwn(dolls,id)?'Troll dolls':cartoonById.has(id)?'Cartoon characters':'Animals';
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
  const frontPet=(pets,selected)=>pets.includes(selected)?[selected,...pets.filter(pet=>pet!==selected)]:pets;
  function displayedPets(pets,playerId){
    const local=playerId===myPlayerId;
    const selected=local?(incomingPokeFocus?.target??outgoingPokeFocus?.pet):
      incomingPokeFocus?.sender===playerId?incomingPokeFocus.visitor:null;
    return frontPet(pets,selected);
  }
  function clearOutgoingPoke(){
    clearTimeout(outgoingPokeTimer);outgoingPokeTimer=null;
    if(!outgoingPokeFocus)return;
    outgoingPokeFocus=null;decorate();
  }
  function focusOutgoingPoke(pet,effectId){
    clearTimeout(outgoingPokeTimer);
    outgoingPokeFocus={pet,room:gameState.code,round:gameState.roundNumber};
    decorate();
    const effect=mascotPokes.get(effectId);
    // Beep's moving scene includes a seven-second recovery after impact.
    const duration=effect.stillDuration||pokeEndMs;
    outgoingPokeTimer=setTimeout(clearOutgoingPoke,duration);
  }
  // The viewer is anchored at the near edge of the complete roster, with
  // opponents packed at the far edge. Visual rank never changes player IDs,
  // the rules engine's seat indexes, or the underlying DOM order.
  let seatOrderGroups;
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
      // Preserve the renderer's existing box dimensions, including its
      // player-count and viewport-dependent sizing; only the gap expands.
      for(const item of items){
        item.style.setProperty('--fg-seat-width',item.offsetWidth+'px');
        item.style.setProperty('--fg-seat-height',item.offsetHeight+'px');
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
    if(!gameState)return;
    const lobby=gameState.status==='lobby';
    const maxPets=Math.max(1,...gameState.players.map(p=>equippedPets(p).length));
    $('screen-game').style.setProperty('--roster-pet-count',String(maxPets));
    $('screen-game').toggleAttribute('data-wide-mascots',maxPets>1);
    const seatsByOwner=new Map();
    if(!lobby){
      const seatSelector='.table-seat,.hearts-seat,.castle-panel,.skipbo-seat,.extra-seat,.special-seat,.disc-player,.at-seats > [data-back-owner],.candy-seat,.word-side > [data-back-owner],.y-paper th[data-back-owner]';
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
      const pets=displayedPets(equippedPets(p),p.id);
      const containers=lobby?[$('lobby-players-list').children[i]]:seatsByOwner.get(String(p.id)) || [];
      for(const el of containers){
        if(!el)continue;
        let badge=el.querySelector(':scope > .studio-pet');
        if(!pets.length){badge?.remove();el.classList.remove('studio-seat');el.style.removeProperty('--seat-pet-count');delete el.dataset.seatPets;continue;}
        el.style.setProperty('--seat-pet-count',String(pets.length));
        el.dataset.seatPets=String(pets.length);
        if(!badge){badge=node('span',null,'studio-pet');el.classList.add('studio-seat');el.append(badge);}
        badge.toggleAttribute('data-local-pet',p.id===myPlayerId);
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
  }
  const pokeTools=node('span',null,'poke-tools');
  const target=node('select');
  target.setAttribute('aria-label','Poke recipient');
  const poke=button('Poke',sendPoke);
  const animation=node('select');
  animation.setAttribute('aria-label','Poke animation');
  for(const id of mascotPokes.ids())animation.add(new Option(mascotPokes.get(id).label,id));
  animation.value='bump';
  poke.disabled=animation.disabled=target.disabled=true;
  pokeTools.append(poke,animation,target);
  $('btn-toggle-chat').before(pokeTools);
  let rosterKey='',activePoke=null;
  const incoming=node('div',null,'visit-preferences');
  incoming.id='incoming-mascot-visits';
  incoming.setAttribute('popover','auto');
  incoming.setAttribute('role','group');
  incoming.setAttribute('aria-label','Block Popups');
  incoming.append(node('strong','Block Popups'));
  const preferences=node('button','Block Popups','social-button');
  preferences.type='button';
  preferences.setAttribute('popovertarget',incoming.id);
  pokeTools.after(preferences);document.body.append(incoming);
  for(const [key,title] of [['receivePokes','Block incoming Pokes'],['receiveReactions','Block incoming Reacts']]){
    const label=node('label'),box=node('input');box.type='checkbox';
    label.append(box,document.createTextNode(title));incoming.append(label);
    incoming.addEventListener('beforetoggle',e=>{if(e.newState==='open')box.checked=wallet[key]===false;});
    box.onchange=()=>{
      wallet=loadWallet();wallet[key]=!box.checked;saveWallet();
      if(!box.checked)return;
      if(key==='receivePokes')activePoke?.stop();
      else clearReactions();
    };
  }
  const done=button('Done',()=>incoming.hidePopover());incoming.append(done);

  const reviewMode=window.practiceStore && new URLSearchParams(location.search).get('mascotReview');
  function opponents(){
    return socialOpponents(myPlayerId);
  }
  function refreshPoke(){
    if(!gameState || gameState.status!=='playing'){
      activePoke?.stop();clearOutgoingPoke();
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
      for(const p of players)target.add(new Option(p.name,p.id));
      target.value=players.some(p=>p.id===previous)?previous:'';
      rosterKey=key;
    }
    poke.disabled=animation.disabled=target.disabled=!players.length || isHostDisconnected;
    poke.title='Send a mascot to another player';
  }
  function sendPoke(){
    if(gameState?.status!=='playing'||poke.disabled)return;
    const players=opponents().filter(p=>!target.value||p.id===target.value);
    if(!players.length)return;
    const pet=onePet(myPets());
    const effect=animation.value;
    focusOutgoingPoke(pet,effect);
    const packet={kind:'poke',id:crypto.randomUUID(),pet,effect,round:gameState.roundNumber,mode:gameState.mode};
    for(const player of players)route(myPlayerId,player.id,packet);
    showToast('Poke sent to '+(target.value?players[0].name:'all opponents')+'.','info');
  }
  function localBadge(){
    return Array.from($('screen-game').querySelectorAll('.studio-pet[data-local-pet]')).find(el=>{
      const r=el.getBoundingClientRect();
      return r.width && r.height && r.bottom>0 && r.right>0 && r.left<innerWidth && r.top<innerHeight;
    });
  }
  function rightmostPortrait(){return localBadge()?.lastElementChild;}
  function leftmostPortrait(){return localBadge()?.firstElementChild;}
  function portraitBounds(portrait){
    if(!portrait)return;
    const row=portrait.parentElement.getBoundingClientRect(),size=row.height;
    const left=portrait===portrait.parentElement.firstElementChild?row.left:row.right-size;
    return {left,right:left+size,top:row.top,bottom:row.bottom,width:size,height:size};
  }
  function createVisit(name,id,caption,seated=false,still=false){
    const layer=node('div',null,'poke-layer');
    const visitor=node('span',null,'poke-visitor');
    const balloon=node('div',caption,'poke-balloon');
    balloon.setAttribute('role','status');
    balloon.append(node('strong',name));
    if(seated){
      visitor.classList.add('studio-pet');
      visitor.dataset.motion=still || wallet.stillMascot ? 'still' : 'wait';
      const portrait=node('span',null,'seat-portrait');
      paintMascot(portrait,id);
      visitor.append(portrait);
    }else paintMascot(visitor,id);
    layer.append(visitor,balloon);document.body.append(layer);
    return {layer,visitor,balloon};
  }
  let reactions=[];
  let reactionLayer=null,reactionTimer=null,reactionRoom=null;
  function clearReactions(){
    reactions.length=0;reactionRoom=null;
    endReaction();
  }
  function endReaction(){
    clearTimeout(reactionTimer);
    if(!reactionLayer)return;
    reactionLayer.remove();reactionLayer=null;
    if(reactions.length)nextReaction();
  }
  function nextReaction(){
    const item=reactions.shift();
    if(!item)return;
    const gift=item.phrase==='For You!!!'||item.phrase==='HUG';
    const visit=createVisit(item.name,item.pet,item.phrase,!gift,item.still);
    const {layer}=visit;
    layer.classList.add('compact-reaction');
    reactionLayer=layer;
    const badge=localBadge();
    const tileSeat=badge?.closest('.table-seat[data-local-seat]');
    const portrait=tileSeat?badge.firstElementChild:rightmostPortrait();
    const bounds=portraitBounds(portrait);
    const placement=reactionPlacement(bounds,innerWidth,innerHeight,tileSeat?.getBoundingClientRect());
    if(gift)handGiftVisit(visit,portrait,item.still||wallet.stillMascot,item.phrase,placement);
    else {
      layer.classList.add('mascot-reaction','seat-reaction');
      layer.style.setProperty('--reaction-x',placement.cx+'px');
      layer.style.setProperty('--reaction-y',placement.cy+'px');
      layer.style.setProperty('--portrait',placement.size+'px');
      positionReactionBubble(visit.balloon,placement);
    }
    reactionTimer=setTimeout(endReaction,gift?pokeEndMs:3000);
  }
  window.mascotVisits={
    clearReactions,
    pick(player){return onePet(equippedPets(player));},
    equipped(){return myPets();},
    react(player,phrase,selected){
      if(document.hidden || gameState?.status!=='playing')return;
      if(player.id===myPlayerId || wallet.receiveReactions===false)return;
      if(reactionRoom!==gameState.code)clearReactions();
      reactionRoom=gameState.code;
      // Older hosts may omit the portrait. Use a stable fallback across recipients.
      const pets=equippedPets(player);
      const pet=pets.includes(selected)?selected:pets[0];
      if(!pet)return;
      reactions.push({name:player.name,pet,phrase,still:!!player.studio?.still});
      if(!reactionLayer)nextReaction();
    }
  };
  function showPoke(name,id,effectId,senderId){
    if(wallet.receivePokes===false||document.hidden||gameState?.status!=='playing')return;
    activePoke?.stop();
    // Draw independently on every new incoming poke; do not change the wallet.
    incomingPokeFocus={target:onePet(myPets()),sender:senderId,visitor:id,room:gameState.code,round:gameState.roundNumber};
    decorate();
    let layer=null;
    const timers=[];
    const after=(ms,fn)=>timers.push(setTimeout(fn,ms));
    function stop(){
      timers.forEach(clearTimeout);
      window.removeEventListener('resize',stop);
      document.body.classList.remove('poke-rolling','poke-scene');
      layer?.remove();activePoke=null;incomingPokeFocus=null;decorate();
    }
    activePoke={stop};
    window.addEventListener('resize',stop);
    play();
    function play(){
      if(gameState?.status!=='playing'||gameState.code!==incomingPokeFocus?.room||
         gameState.roundNumber!==incomingPokeFocus.round||wallet.receivePokes===false||document.hidden){stop();return;}
      document.body.classList.add('poke-scene');
      const effect=mascotPokes.get(effectId);
      const visit=createVisit(name,id,effect.caption);
      layer=visit.layer;const {visitor,balloon}=visit;
      const width=innerWidth,height=innerHeight,portrait=leftmostPortrait(),anchor=portraitBounds(portrait);
      const x=anchor?anchor.left+anchor.width/2:width/2,y=anchor?anchor.top+anchor.height/2:height*.48;
      // Only the leftmost seated mascot is the target.
      if(anchor)visitor.style.width=anchor.width+'px';
      const visitorsize=visitor.offsetWidth;
      const bound=(v,min,max)=>Math.max(min,Math.min(max,v));
      const pose=(cx,cy,degrees=0)=>'translate('+cx+'px,'+cy+'px) translate(-50%,-50%) rotate('+degrees+'deg)';
      const move=(el,cx,cy)=>{el.style.transform=pose(cx,cy)};
      move(visitor,x,y);
      balloon.style.left=bound(x-balloon.offsetWidth/2,4,width-balloon.offsetWidth-4)+'px';
      balloon.style.top=bound(y>balloon.offsetHeight+visitorsize?y-visitorsize-balloon.offsetHeight:y+visitorsize*.64,4,height-balloon.offsetHeight-4)+'px';
      if(wallet.stillMascot||matchMedia('(prefers-reduced-motion: reduce)').matches){
        if(effect.flightMs){
          visitor.hidden=balloon.hidden=true;
          after(effect.flightMs,()=>{visitor.hidden=balloon.hidden=false;document.body.classList.add('poke-rolling');});
        }else if(effect.captionDuration){
          document.body.classList.add('poke-rolling');
          after(effect.captionDuration,()=>balloon.remove());
        }
        after(effect.stillDuration||pokeEndMs,stop);return;
      }
      balloon.hidden=true;
      const pet=portrait?.dataset.pet;
      const targets=pet&&anchor?[(()=>{
        const sprite=node('span',null,'poke-roller');
        paintMascot(sprite,pet);
        sprite.style.width=anchor.width+'px';move(sprite,x,y);sprite.hidden=true;
        layer.prepend(sprite);
        return {sprite,cx:x,cy:y,size:anchor.width};
      })()]:[];
      function impact(){
        balloon.hidden=false;
        document.body.classList.add('poke-rolling');
        for(const {sprite} of targets)sprite.hidden=false;
      }
      function holdAndRecover(){
        // All effects finish two seconds after impact, restoring original mascots.
        after(pokeEndMs-pokeImpactMs,stop);
      }
      try{effect.play({layer,visitor,balloon,stop,visitorsize,targets,x,y,width,height,move,pose,after,impact,holdAndRecover});}
      catch(error){stop();throw error;}
    }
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
      if(effect===0 && pet)showPoke(opponent.name,pet,['boop','squish','beep'][senderIndex%3],opponent.id);
      if(effect===1)window.showRoomReaction(opponent.id,senderIndex%4,pet);
      if(effect===2){displayCheer();senderIndex++;}
      effect=(effect+1)%3;
    },9000);
  }
  function scheduleCheer(){
    if(!playing()){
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
    const screens=new MutationObserver(scheduleCheer);
    for(const id of ['screen-game','screen-solitaire']){
      if($(id))screens.observe($(id),{attributes:true,attributeFilter:['class','hidden']});
    }
    scheduleCheer();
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
    render();if(reactionRoom && (gameState?.status!=='playing' || gameState.code!==reactionRoom))clearReactions();refreshPoke();observePlay();if(!gameState)return;
    if(gameState.code!==lastRoom){lastRoom=gameState.code;completed=false;}
    if(gameState.status==='round_end')completed=true;
    const available=!isOfflineMode&&gameState.players.some(p=>p.id!==myPlayerId&&seat(p.id));
    lobbyGift.hidden=!completed||!available;giftButton.hidden=!available;
    queueMicrotask(sync);
  };
  window.addEventListener('family-collection-reset', () => {
    activePoke?.stop();clearOutgoingPoke();clearReactions();
    dismiss();
    updateInbox();
    sync();
    decorate();
  });
  updateInbox();lobbyGift.hidden=true;giftButton.hidden=true;
})();
