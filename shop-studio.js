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
  const myPets=()=>seatPets(wallet.mascots,wallet.mascot);
  function mascotName(id){return cartoonById.get(id)?.name || dolls[id] || id[0].toUpperCase()+id.slice(1);}
  function paintMascot(el,id){
    if(el.dataset.pet===id)return;
    el.dataset.pet=id;
    const image=document.createElement('img');
    image.alt='';
    const cartoon=cartoonById.get(id);
    if(cartoon) el.style.setProperty('--mascot-animation',cartoon.motion);
    else el.style.removeProperty('--mascot-animation');
    image.src=cartoon ? cartoon.dir+'face-1.webp' : Object.hasOwn(dolls,id) ? 'mascot-art/'+id.slice(6)+'.webp' : 'mascot-art/animals/'+id+'.webp';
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
    const pets=seatPets(s?.pets,s?.pet);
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
      if(p.mode===gameState.mode && p.round===gameState.roundNumber && from!==myPlayerId &&
         seatPets(sender.studio?.pets,sender.studio?.pet).includes(p.pet))showPoke(sender.name,p.pet);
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
    const pets=myPets();
    dlg.append(node('p',pets.length+' of 4 equipped. Select an equipped mascot to remove it.'));
    for(const id of mascotIds){
      if(id===mascotIds[0])dlg.append(node('h3','Troll dolls'));
      if(id===cartoonCollections[0].id)dlg.append(node('h3','Cartoon characters'));
      if(id==='fox')dlg.append(node('h3','Animals'));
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
  function decorate(){
    if(!gameState)return;
    const lobby=gameState.status==='lobby';
    const seatsByOwner=new Map();
    if(!lobby){
      const seatSelector='.table-seat,.hearts-seat,.castle-panel,.skipbo-seat,.extra-seat,.special-seat,.disc-player,.at-seats > [data-back-owner],.candy-seat,.word-side > [data-back-owner],.y-paper th[data-back-owner]';
      for(const marker of $('screen-game').querySelectorAll('[data-back-owner]')){
        const container=marker.closest(seatSelector);
        if(!container)continue;
        const owner=marker.dataset.backOwner;
        if(!seatsByOwner.has(owner))seatsByOwner.set(owner,new Set());
        seatsByOwner.get(owner).add(container);
      }
    }
    for(const [i,p] of gameState.players.entries()){
      const s=p.id===myPlayerId?{pets:myPets(),still:wallet.stillMascot}:p.studio;
      const pets=seatPets(s?.pets,s?.pet);
      const containers=lobby?[$('lobby-players-list').children[i]]:seatsByOwner.get(String(p.id)) || [];
      for(const el of containers){
        if(!el)continue;
        let badge=el.querySelector(':scope > .studio-pet');
        if(!pets.length){badge?.remove();continue;}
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
        badge.dataset.motion=s.still?'still':gameState.status==='round_end'?'cheer':!lobby&&i===gameState.turnIndex?'active':'wait';
      }
    }
  }
  const pokeTools=node('span',null,'poke-tools');
  const target=node('select');
  target.setAttribute('aria-label','Poke recipient');
  const poke=button('Poke',sendPoke);
  pokeTools.append(poke,target);
  $('btn-toggle-chat').before(pokeTools);
  let rosterKey='',activePoke=null;
  const review=!!window.practiceStore && new URLSearchParams(location.search).get('mascotReview')==='1';
  function opponents(){
    return gameState.players.filter(p=>p.id!==myPlayerId && (review || seat(p.id)));
  }
  function refreshPoke(){
    if(!gameState || gameState.status!=='playing'){
      activePoke?.stop();
      rosterKey='';
      return;
    }
    const players=opponents();
    const key=JSON.stringify([gameState.code,...players.map(p=>[p.id,p.name])]);
    if(key!==rosterKey){
      const previous=rosterKey?target.value:'';
      target.replaceChildren(new Option('All players',''));
      for(const p of players)target.add(new Option(p.name,p.id));
      target.value=players.some(p=>p.id===previous)?previous:'';
      rosterKey=key;
    }
    poke.disabled=target.disabled=!players.length || isHostDisconnected;
    poke.title=review?'Preview a poke from your practice opponent':'Send a mascot to another player';
  }
  function sendPoke(){
    if(gameState?.status!=='playing'||poke.disabled)return;
    const pets=myPets();
    if(!pets.length)return showToast('Equip a mascot in Shop → Seat mascots first.','info');
    const players=opponents().filter(p=>!target.value||p.id===target.value);
    const pet=pets[Math.floor(Math.random()*pets.length)];
    if(review && players.length)return showPoke(players[0].name,pet);
    const packet={kind:'poke',id:crypto.randomUUID(),pet,round:gameState.roundNumber,mode:gameState.mode};
    for(const player of players)route(myPlayerId,player.id,packet);
    if(players.length)showToast('Poke sent to '+(target.value?players[0].name:'all opponents')+'.','info');
  }
  function localBadge(){
    return Array.from($('screen-game').querySelectorAll('.studio-pet[data-local-pet]')).find(el=>{
      const r=el.getBoundingClientRect();
      return r.width && r.height && r.bottom>0 && r.right>0 && r.left<innerWidth && r.top<innerHeight;
    });
  }
  function showPoke(name,id){
    if(document.hidden||!knownPet(id)||gameState?.status!=='playing')return;
    activePoke?.stop();
    const layer=node('div',null,'poke-layer');
    const balloon=node('div','Booped by','poke-balloon');
    balloon.setAttribute('role','status');
    balloon.append(node('strong',name));
    const visitor=node('span',null,'poke-visitor');
    paintMascot(visitor,id);
    layer.append(visitor,balloon);
    document.body.append(layer);
    const width=innerWidth,height=innerHeight;
    const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
    const badge=localBadge();
    const anchor=badge?.getBoundingClientRect();
    const x=anchor?clamp(anchor.left+anchor.width/2,28,width-28):width/2;
    const y=anchor?clamp(anchor.top+anchor.height/2,28,height-28):height*.48;
    // Charge along the axis with the most room beyond the target.
    function longPath(cx,cy){
      const horizontal=Math.max(cx,width-cx)>=Math.max(cy,height-cy);
      const origin=horizontal?cx:cy;
      const limit=horizontal?width:height;
      const sign=origin<limit/2?1:-1;
      return {horizontal,sign,limit,first:sign>0?limit-origin:origin};
    }
    const charge=longPath(x,y);
    const runUp=Math.min(128,Math.max(48,charge.limit-charge.first-32));
    const startX=x-(charge.horizontal?charge.sign*runUp:0);
    const startY=y-(charge.horizontal?0:charge.sign*runUp);
    const place=(el,cx,cy,angle=0)=>{
      el.style.transform='translate('+cx+'px,'+cy+'px) translate(-50%,-50%) rotate('+angle+'deg)';
    };
    place(visitor,startX,startY);
    balloon.style.left=clamp(startX-balloon.offsetWidth/2,5,width-balloon.offsetWidth-5)+'px';
    balloon.style.top=clamp(startY>balloon.offsetHeight+42?startY-balloon.offsetHeight-36:startY+36,5,height-balloon.offsetHeight-5)+'px';
    const still=wallet.stillMascot||matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pets=still?[]:myPets();
    // Draw without replacement so a group always scatters to distinct edges.
    const edges=['left','right','top','bottom'];
    function rollPath(cx,cy){
      if(pets.length===1)return longPath(cx,cy);
      const [edge]=edges.splice(Math.floor(Math.random()*edges.length),1);
      const horizontal=edge==='left'||edge==='right';
      const sign=edge==='left'||edge==='top'?-1:1;
      const limit=horizontal?width:height;
      const origin=horizontal?cx:cy;
      return {horizontal,sign,limit,first:sign>0?limit-origin:origin};
    }
    const rolling=pets.map((pet,i)=>{
      const sprite=node('span',null,'poke-roller');
      paintMascot(sprite,pet);
      const rect=badge?.children[i]?.getBoundingClientRect();
      const size=rect?.width||(pets.length===1?48:26);
      sprite.style.width=size+'px';
      sprite.hidden=true;
      layer.append(sprite);
      const cx=rect?rect.left+rect.width/2:x+(pets.length===1?0:(i%2-.5)*size);
      const cy=rect?rect.top+rect.height/2:y+(pets.length<=2?0:(Math.floor(i/2)-.5)*size);
      const path=rollPath(cx,cy);
      const cross=path.horizontal?cy:cx;
      const crossLimit=path.horizontal?height:width;
      const lane=pets.length===1?cross:clamp(cross+Math.random()*140-70,size,crossLimit-size);
      return {sprite,cx,cy,size,...path,bend:lane-cross};
    });
    let frame;
    const endVisit=setTimeout(stop,4000);
    function stop(){
      clearTimeout(endVisit);
      cancelAnimationFrame(frame);
      layer.remove();
      document.body.classList.remove('poke-rolling');
      activePoke=null;
    }
    activePoke={stop};
    const began=performance.now(),impact=850,rollDuration=1800;
    function tick(now){
      const elapsed=now-began;
      if(document.hidden||width!==innerWidth||height!==innerHeight)return stop();
      if(elapsed>=impact+rollDuration){
        document.body.classList.remove("poke-rolling");
        for(const {sprite} of rolling)sprite.remove();
        visitor.remove();
        return; // Leave the balloon up until the four-second timer ends.
      }
      if(!still){
        const approach=clamp((elapsed-520)/(impact-520),0,1);
        const recoil=clamp((elapsed-impact)/410,0,1);
        const gap=runUp*(1-approach**3)+40*recoil;
        place(visitor,x-(charge.horizontal?charge.sign*gap:0),
          y-(charge.horizontal?0:charge.sign*gap)-18*Math.sin(Math.PI*recoil),-charge.sign*12*recoil);
        visitor.style.opacity=1-recoil;
        if(elapsed>=impact){
          document.body.classList.add('poke-rolling');
          const progress=1-(1-(elapsed-impact)/rollDuration)**1.45;
          for(const {sprite,cx,cy,size,horizontal,sign,limit,first,bend} of rolling){
            sprite.hidden=false;
            const span=limit+size;
            const distance=span*progress;
            const travel=sign*(distance<=first+size/2?distance:distance-span);
            const drift=bend*Math.sin(Math.PI*progress);
            place(sprite,cx+(horizontal?travel:drift),cy+(horizontal?drift:travel),sign*progress*1440);
          }
        }
      }
      frame=requestAnimationFrame(tick);
    }
    if(!still)frame=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)activePoke?.stop();});
  // Each device cheers for its own player. Table redraws never restart the clock.
  const cheers=[
    'You’ve got this!', 'Keep going!', 'Trust your gut!', 'Take your time.',
    'I’m rooting for you!', 'One play at a time.', 'You can do it!',
    'Stay curious!', 'Keep it up!', 'I’m on your team!', 'Go for it!',
    'I believe in you!', 'You’re doing great!', 'Hang in there!', 'Think big!'
  ];
  let nextCheer, endCheer, lastSpeaker, popup;
  let unusedCheers=[],lastTimedLine;
  function playing(){
    if(!gameState || document.hidden || !myPets().length)return false;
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
          popup.style.left=x+'px';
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
    if(document.querySelector('dialog[open],.deal-flight'))return;
    if(popup)return;
    const pets=myPets();
    const id=pets[(pets.indexOf(lastSpeaker)+1)%pets.length];
    if(!unusedCheers.length)unusedCheers=[...cheers];
    const choices=unusedCheers.filter(line=>line!==lastTimedLine);
    const line=choices[Math.floor(Math.random()*choices.length)];
    unusedCheers.splice(unusedCheers.indexOf(line),1);
    lastTimedLine=line;
    lastSpeaker=id;
    displayCheers([{id,line}]);
  }
  function reactTogether(event){
    const pets=myPets(),pool=eventLines[event];
    const key='ftr_mascot_lines_v1/'+myPlayerId+'/'+event;
    let history;
    try{history=JSON.parse(storageGet(key));}catch{}
    const valid=list=>Array.isArray(list)?[...new Set(list.filter(line=>pool.includes(line)))]:[];
    let remaining=valid(history?.remaining);
    const previous=valid(history?.previous),chosen=[];
    for(const pet of pets){
      if(!remaining.length)remaining=[...pool];
      const choices=remaining.filter(line=>!previous.includes(line)&&!chosen.includes(line));
      const line=choices[Math.floor(Math.random()*choices.length)];
      remaining.splice(remaining.indexOf(line),1);chosen.push(line);
    }
    storageSet(key,JSON.stringify({remaining,previous:chosen}));
    displayCheers(pets.map((id,i)=>({id,line:chosen[i]})),true);
  }
  function celebrateMotion(pet,home){
    const range=(a,b)=>a+Math.random()*(b-a);
    const rest='translate(0%,0%) rotate(0deg) scale(1,1)';
    const hops=[{offset:0,transform:rest}];
    let time=range(15,240);
    while(time<2730){
      const span=Math.min(range(320,650),3000-time);
      const height=range(42,118),drift=range(-28,28),tilt=range(-15,15);
      const frame=(phase,transform,easing)=>hops.push({offset:(time+phase*span)/3000,transform,easing});
      frame(0,rest,'ease-in');
      frame(.12,'translateY(3%) scale(1.06,.93)','ease-out');
      frame(.52,'translate('+drift+'%,-'+height+'%) rotate('+tilt+'deg)','ease-in');
      frame(.88,'translateY(2%) scale(1.07,.92)','ease-out');
      frame(1,rest,'linear');
      time+=span+range(15,160);
    }
    hops.push({offset:1,transform:rest});
    pet.firstElementChild.animate(hops,{duration:3000});

    // Each dash bends toward a new target. Short pauses and changes of
    // stride give the turns different rhythms without moving the captions.
    const stops=[home];
    const count=Math.floor(range(3,7));
    for(let n=0;n<count;n++)stops.push([range(3,97),range(0,100)]);
    stops.push(home);
    const path=[],stride=[];
    time=0;
    for(let n=1;n<stops.length;n++){
      const [x,y]=stops[n-1],[u,v]=stops[n];
      const bendX=range(0,100),bendY=range(0,100);
      const span=range(.7,1.3)*(30+Math.hypot(u-x,v-y));
      const steps=12;
      for(let j=n===1?0:1;j<=steps;j++){
        const f=j/steps,k=1-f,at=time+f*span;
        path.push({offset:at,left:(k*k*x+2*k*f*bendX+f*f*u)+'%',top:(k*k*y+2*k*f*bendY+f*f*v)+'%'});
        const lift=Math.abs(Math.sin(f*Math.PI*3));
        stride.push({offset:at,transform:'translateY(-'+(lift*11)+'%) rotate('+(lift*Math.sign(u-x)*8)+'deg)'});
      }
      time+=span;
      if(n<stops.length-1){
        time+=range(0,15);
        path.push({...path.at(-1),offset:time});
        stride.push({offset:time,transform:rest});
      }
    }
    for(const frames of [path,stride])for(const frame of frames)frame.offset/=time;
    pet.animate(path,{delay:3000,duration:3000});
    pet.firstElementChild.animate(stride,{delay:3000,duration:3000});
  }
  function displayCheers(replies,event=false){
    dismiss();
    popup=node('aside',null,'mascot-cheer');
    popup.dataset.count=replies.length;
    popup.setAttribute('role','status');
    popup.dataset.still=String(!!wallet.stillMascot);
    let track;
    if(event){
      popup.classList.add('event-cheer');
      const floor=node('div',null,'cheer-floor');
      track=node('div',null,'cheer-track');floor.append(track);popup.append(floor);
    }
    for(const [i,{id,line}] of replies.entries()){
      const reply=node('span',null,'mascot-reply');
      const pet=node('span',null,'cheer-pet');
      paintMascot(pet,id);
      pet.firstElementChild.alt=mascotName(id);
      const words=node('span',line,'cheer-words');
      reply.append(words);
      if(track){
        words.title=mascotName(id);words.setAttribute('aria-label',mascotName(id)+' says '+line);
        const home=replies.length===1?[50,50]:replies.length===2?[[45,50],[55,50]][i]:
          replies.length===3&&i===2?[50,72]:[[45,28],[55,28],[45,72],[55,72]][i];
        pet.style.left=home[0]+'%';pet.style.top=home[1]+'%';track.append(pet);
        if(!wallet.stillMascot && !matchMedia('(prefers-reduced-motion: reduce)').matches){
          celebrateMotion(pet,home);
        }
      }else reply.append(pet);
      popup.append(reply);
    }
    document.body.append(popup);
    positionCheer();
    endCheer=setTimeout(dismiss,7000);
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
  window.addEventListener('resize',positionCheer);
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
    if(!g || document.hidden || !myPets().length)return;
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
      reactTogether(prior.tile && count===0?'emptyRack':'win');
      popup.dataset.settlement='true';
    }else if(['qwirkle','ticket','carcassonne'].includes(g.mode) && prior.deal===g.family?.id && moment>prior.moment && (playing()||g.status==='round_end')){
      reactTogether(g.mode);if(g.status==='round_end')popup.dataset.settlement='true';
    }else if(playing() && prior.count>1 && count===1 && g.mode==='uno'){
      reactTogether('uno');
    }else if(playing() && prior.tile && count>0 && prior.count-count>=3){
      reactTogether('tiles');
    }
  }
  let lastRoom=null,completed=false;
  const previousLobby=renderLobby, previousTable=renderGameTable;
  renderLobby=function(){previousLobby();decorate();};
  renderGameTable=function(){previousTable();decorate();scheduleCheer();if(popup)positionCheer();};
  const render=renderCurrentScreen;
  renderCurrentScreen=function(){
    render();refreshPoke();observePlay();if(!gameState)return;
    if(gameState.code!==lastRoom){lastRoom=gameState.code;completed=false;}
    if(gameState.status==='round_end')completed=true;
    const available=!isOfflineMode&&gameState.players.some(p=>p.id!==myPlayerId&&seat(p.id));
    lobbyGift.hidden=!completed||!available;giftButton.hidden=!available;
    queueMicrotask(sync);
  };
  window.addEventListener('family-collection-reset', () => {
    activePoke?.stop();
    dismiss();
    updateInbox();
    sync();
    decorate();
  });
  updateInbox();lobbyGift.hidden=true;giftButton.hidden=true;
})();
