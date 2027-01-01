(() => {
  function lanternHelp(panel){
    const guideLink=make('a','Open the Lantern field guide and first case');
    guideLink.href='https://lantern-chronicles-family-games.precision-co-1669.chatgpt.site/guide.html#truth';
    guideLink.target='_blank';
    guideLink.rel='noopener';
    guideLink.style.textDecoration='underline';
    panel.append(
      make('h4','Find the Truth meter'),
      make('p','Look beside the score in the room puzzle panel. Open Examine folio leaf or Field folio to see your progress under the story title. Read Witness statements, compare the testimony with the scene and match the evidence. A correct finding fills one step and earns 20 points. Solve the room puzzle separately to move on.'),
      make('p','The candle on Home opens a separate Blackthorn case. Look beside Journal for five discovery lights.'),
      make('h4','Talk, save and leave'),
      make('p','With another human in the race, open Party and choose Join voice. Allow microphone access. Use Mute to listen or Leave voice to disconnect audio.'),
      make('p','Progress saves automatically. Open Game saves or press Alt+S, then choose Save now. Each adventure or party keeps ten saves. Leave race lets you save and leave, leave without a new save or keep playing.'),
      make('p','On the same device and browser, reopen the adventure and use Game saves. For a shared race, choose Resume saved party. Only the host can Restore a checkpoint. Everyone returns to the saved scene, inventory and puzzle progress.'),
      guideLink);
  }
  const make=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e;};
  function button(text,click){const b=make('button',text);b.type='button';b.onclick=click;return b;}
  // Keep the existing shop action and live wallet indicators.
  const shop=$('btn-open-shop-home');
  const balance=shop.querySelector('.coin-balance-text').parentElement;
  const bonus=shop.querySelector('.daily-bonus-dot');
  const sign=make('strong');
  sign.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 8h16l1 13H3Z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>Shop';
  const details=make('span');
  details.append(make('span','Themes, decks & game pieces'),balance,make('span','Daily bonus'),bonus);
  shop.replaceChildren(sign,details);
  shop.parentElement.classList.add('home-shop-actions');
  shop.setAttribute('aria-haspopup','dialog');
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
  function fits(mode,n,room){
    if(room && !isOfflineMode && mode.startsWith('wordverse-') && familyGames[mode]?.max===1)return false;
    return mode==='solitaire'?n===1:fitsMultiplayerTable(mode,n);
  }
  const quick=new Set('craps blackjack battleship candyland chutes concentration connectfour crazyeights drawdominoes gofish golf knockoutwhist ninetynine oldmaid poker holdem slapjack thirtyone war'.split(' '));
  const long=new Set('bridge canasta chess cribbage jigsaw life mahjong monopoly pinochle scrabble spades tournament'.split(' '));
  const simple=new Set('candyland chutes concentration connectfour crazyeights gofish golf jigsaw oldmaid sevens slapjack war uno blockdominoes drawdominoes'.split(' '));
  const advanced=new Set('bridge canasta chess cribbage go holdem mahjong monopoly ohhell pinochle spades tournament'.split(' '));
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
    if(typeof mode!=='string'||!Object.hasOwn(GAME_MODES,mode)||!fits(mode,gameState.players.length,true))return;
    (gameState.gameVotes||={})[pid]=mode;broadcastState();
  }
  const render=renderCurrentScreen;
  renderCurrentScreen=function(){render();if(modal.open&&refreshFinder){if(inLobby())refreshFinder();else modal.close();}};
  function pick(id,choices,initial){
    const label=make('label',id),sel=make('select');for(const [value,text] of choices)sel.add(new Option(text,value));sel.value=initial;if(id==='Learning curve')FGMenuOrder.select(sel);label.append(sel);modal.append(label);return sel;
  }
  function finder(){
    open('Find a game');const room=inLobby();const seats=pick('Players',Array.from({length:8},(_,i)=>[i+1,i+1]),room?gameState.players.length:2);seats.disabled=room;
    const time=pick('Estimated time',[['all','Any length'],['15','Up to 15 minutes'],['40','Up to 40 minutes'],['90','Longer games']],'all');
    const learning=pick('Learning curve',[['all','Any'],['easy','Easy to learn'],['medium','Some practice'],['advanced','More involved']],'all');
    modal.append(make('small','Time estimates are approximate and depend on the group.'),make('p',room?'Each player has one vote and can change it. The host chooses the game.':'Choose a game to use on the home screen.'));
    const list=make('div');modal.append(list);
    function draw(){list.replaceChildren();if(room)seats.value=gameState.players.length;
      const votes=room?gameState.players.filter(p=>p.connected&&!p.isBot).map(p=>gameState.gameVotes?.[p.id]):[];
      const games=Object.keys(GAME_MODES).filter(m=>(!room||m!=='solitaire')&&fits(m,+seats.value,room)).map(m=>({m,name:GAME_MODES[m].name,min:quick.has(m)?15:long.has(m)?90:40,level:simple.has(m)?'easy':advanced.has(m)?'advanced':'medium',count:votes.filter(v=>v===m).length})).filter(g=>(time.value==='all'||(time.value==='90'?g.min===90:g.min<=+time.value))&&(learning.value==='all'||g.level===learning.value)).sort((a,b)=>FGMenuOrder.compare(a.name,b.name));
      if(!games.length)list.append(make('p','No games match. Try another time or learning curve.'));
      for(const g of games){const row=make('div');row.className='family-tool-row';const info=make('div');info.append(make('strong',g.name),make('small',(g.min===15?'Short':g.min===40?'Medium length':'Longer game')+' · '+({easy:'Easy to learn',medium:'Some practice',advanced:'More involved'}[g.level])));row.append(info);
        if(room){const b=button((gameState.gameVotes?.[myPlayerId]===g.m?'Voted':'Vote')+' · '+g.count,()=>isHost?vote(myPlayerId,g.m):sendPeerMessage(hostConn,{type:'finder_vote',mode:g.m}));row.append(b);}
        if(!room||isHost)row.append(button('Choose',()=>{const sel=$(room?'lobby-mode-select':'select-game-mode');sel.value=g.m;sel.dispatchEvent(new Event('change'));modal.close();}));list.append(row);}
    }
    seats.onchange=time.onchange=learning.onchange=draw;if(room)refreshFinder=draw;draw();
  }
  function guide(mode){
    if(mode==='lantern-chronicles'){open('The Lantern Chronicles');modal.append(make('p','Select an adventure. Play solo, choose up to seven bots, or host a multiplayer race and share the room code. First to the story’s goal wins.'));lanternHelp(modal);return;}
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
    const basics = $('help-panel-howto');
    const guidePanel = basics.cloneNode(false);
    guidePanel.id='help-panel-lantern-chronicles';
    guidePanel.classList.add('hidden');
    basics.after(guidePanel);
    const basicTab=document.querySelector('[data-tab="howto"]');
    const storyTab=basicTab.cloneNode(false);
    storyTab.dataset.tab='lantern-chronicles';
    storyTab.textContent='The Lantern Chronicles';
    basicTab.after(storyTab);
    guidePanel.prepend(
      make('h3','The Lantern Chronicles'),
      make('p','On Home, select The Lantern Chronicles under Game Mode. Choose one of ten adventures. Leave Bot opponents at None and press Play Solo, or select one to seven opponents and press Play vs. Bots. Explore rooms and hallways, examine items for clues, and solve the puzzles to complete the story’s goal.'),
      make('h4','Host or join a race'),
      make('p','Select a story and press Host Multiplayer Race. Share the ten-character room code. Each guest selects The Lantern Chronicles in Game Mode, enters that code under Join a Lantern Race, and presses Join Race.'),
      make('p','Up to eight players wait at the same entrance. When everyone is ready, the host presses Start. Explore independently. The first player to complete the story’s goal wins.')
    );
    lanternHelp(guidePanel);
  // Each signed-in player keeps the results they witnessed on their profile.
  if (window.familyProfile?.resetCollection && !window.practiceStore) {
    const features = document.querySelector('[data-tab="howto"]');
    const tab = features.cloneNode(false);
    tab.dataset.tab = 'backup';
    tab.textContent = 'Backup';
    features.after(tab);
    const panel = $('help-panel-howto').cloneNode(false);
    panel.id = 'help-panel-backup';
    panel.classList.add('hidden');
    panel.append(make('h3','Backup'),make('p','Family Games saves your profile automatically. Use the same profile address on your other devices. You can also reset purchases and scrapbooks from Shop → Backup.'));
    $('help-panel-howto').after(panel);
  }
  function installReset(profile, history) {
    const description = 'Reset your balance to 700,000 Family Coins and restore the default table, tiles, cards and game boards immediately. This permanently removes shop purchases, gifted items, mascots, custom designs, winner medals and saved postcards across your devices. Free Family Christmas card backs remain owned.';
    const warning = 'Your name, sign-in, birthday and rivalry records are kept. This cannot be undone.';
    let resetting = false;
    async function requestReset() {
      if (resetting) return;
      if (!window.confirm(description + '\n\n' + warning + '\n\nReset this profile now?')) return;
      resetting = true;
      try {
        const previous = loadWallet();
        // Keep transaction IDs so a repeated award, gift or table settlement cannot pay twice.
        const fresh = {coins:700000,ownedCardBacks:['crosshatch','christmas-2010']};
        for (const [field, value] of Object.entries(previous)) {
          if (field.endsWith('Receipts') || ['scaledAwardFrom','tableHolds','giftOutbox','lastDailyClaim'].includes(field))
            fresh[field] = value;
        }
        fresh.giftReceipts = (previous.giftReceipts || []).map(({id,from,key,accepted}) =>
          ({id,from,key,accepted,opened:true}));
        history.postcards = [];
        profile.resetCollection(JSON.stringify(fresh), structuredClone(history));
        wallet = loadWallet();
        applyCosmetics();
        renderShopModal();
        window.dispatchEvent(new Event('family-collection-reset'));
        if (gameState && gameState.mode !== 'solitaire') renderCurrentScreen();
        await profile.flush();
        showToast('Reset saved. Your new balance is 700,000 Family Coins.', 'info');
      } catch (error) {
        showToast('Could not confirm the reset. Reopen the game to check your saved profile.', 'error');
      } finally {
        resetting = false;
      }
    }
    for (const panel of [$('help-panel-backup'), document.querySelector('[data-shop-section="profile"]')]) {
      const reset = button('Reset purchases and scrapbooks', requestReset);
      reset.className = 'family-tool-link';
      reset.style.cssText = 'background:#7f1d1d;color:#fff;border:1px solid #fca5a5;padding:.6rem .9rem;border-radius:.55rem';
      panel.append(make('h4','Reset purchases and scrapbooks'), make('p',description), make('p',warning), reset);
    }
  }
  function installTableHistory() {
    const profile = window.familyProfile;
    if (!profile || window.practiceStore) return;
    const key = 'tableHistoryV1';
    const history = profile.read(key) || { records: [], receipts: [], postcards: [] };
    const save = () => profile.write(key, structuredClone(history));
    if (profile.resetCollection) installReset(profile, history);
    let lastResult = '';
    const lobbyLine = make('p');
    $('lobby-mode-select').parentElement.after(lobbyLine);

    function rivalryText(row, name = row.name) {
      return GAME_MODES[row.mode].name + ' vs ' + name + ' · ' + row.wins + (row.wins === 1 ? ' win, ' : ' wins, ') + row.losses + (row.losses === 1 ? ' loss' : ' losses');
    }
    const originalLobby = renderLobby;
    renderLobby = function() {
      originalLobby();
      const lines = [];
      for (const p of gameState.players) {
        const row = history.records.find(r => r.id === p.id && r.mode === gameState.mode);
        if (row) lines.push(rivalryText(row, p.name));
      }
      lobbyLine.textContent = lines.join('  •  ');
      lobbyLine.hidden = !lines.length;
    };
    function recordResult(summary, receipt) {
      if (!summary.winnerId || summary.casino || history.receipts.includes(receipt)) return;
      const me = summary.scores.find(p => p.id === myPlayerId);
      if (!me || me.eligible === false) return;
      let changed = false;
      for (const seat of gameState.players) {
        if (seat.isBot || seat.id === me.id) continue;
        const other = summary.scores.find(p => p.id === seat.id);
        if (!other || other.eligible === false || !!other.isWinner === !!me.isWinner) continue;
        let row = history.records.find(r => r.mode === gameState.mode && r.id === seat.id);
        if (!row) {
          row = {mode: gameState.mode, id: seat.id, wins: 0, losses: 0};
          history.records.push(row);
        }
        row.name = seat.name;
        row[me.isWinner ? 'wins' : 'losses']++;
        changed = true;
      }
      if (changed) { history.receipts.push(receipt); save(); }
    }
    function showRecords() {
      open('Family Rivalries');
      modal.append(make('p','Your wins and losses against other players, by game. A result counts when one of you wins and the other loses.'));
      for (const row of history.records) modal.append(make('p', rivalryText(row)));
      if (!history.records.length) modal.append(make('p','Finish a game against another family member to start your record.'));
    }
    function postcard(card) {
      const article = make('article');
      article.style.cssText = 'margin:.7rem 0;padding:1rem;border:1px solid #bca46c;border-radius:.7rem;background:#fff8e6;color:#382d22;overflow-wrap:anywhere';
      article.append(make('h3', card.game), make('time', new Date(card.date).toLocaleDateString()), make('p', card.title));
      for (const line of card.lines) article.append(make('div', line));
      for (const pet of card.pets) {
        const img = make('img');
        img.alt = pet.name; img.title = pet.name; img.src = pet.src;
        img.style.cssText = 'display:inline-block;width:3rem;height:3rem;object-fit:contain';
        article.append(img);
      }
      if (card.caption) article.append(make('p', card.caption));
      return article;
    }
    function scrapbook() {
      open('Table Scrapbook');
      if (!history.postcards.length) modal.append(make('p','After a game, choose Save this moment on the results screen to make your first postcard.'));
      for (const card of history.postcards) modal.append(postcard(card));
    }
    const resultButton = button('Save this moment', () => {});
    resultButton.className = 'family-tool-link';
    $('round-end-scores').after(resultButton);
    const originalSummary = renderRoundSummary;
    renderRoundSummary = function(summary) {
      originalSummary(summary);
      const deal = Object.entries(summary).find(([k]) => k.endsWith('Id') && k !== 'winnerId');
      const receipt = JSON.stringify([gameState.code, gameState.mode, deal?.[1], summary.roundNumber]);
      if (receipt !== lastResult) { recordResult(summary, receipt); lastResult = receipt; }
      const saved = history.postcards.some(card => card.receipt === receipt);
      resultButton.textContent = saved ? 'View saved moment' : 'Save this moment';
      resultButton.onclick = () => {
        if (history.postcards.some(card => card.receipt === receipt)) return scrapbook();
        const ids = window.mascotVisits.equipped();
        const pets = ids.map(id => {
          const cartoon = cartoonById.get(id);
          return {name: id==='poke-smiley'?'Smiley':cartoon?.name || id, src: id==='poke-smiley'?'poke-smiley.webp':cartoon ? cartoon.dir + 'face-1.webp' :
            id.startsWith('troll-') ? 'mascot-art/' + id.slice(6) + '.webp' : 'mascot-art/animals/' + encodeURIComponent(id) + '.webp'};
        });
        const card = {receipt, date: Date.now(), game: GAME_MODES[gameState.mode].name, title: $('round-end-title').textContent,
          lines: [$('round-end-subtitle').textContent, ...Array.from($('round-end-scores').children, el => el.innerText)].filter(Boolean), pets};
        open('Save this moment');
        const label = make('label', 'Caption (optional)'), input = make('input');
        input.maxLength = 180; input.style.color = '#222'; label.append(input);
        modal.append(postcard(card), label, button('Save postcard', () => {
          card.caption = input.value.trim(); history.postcards.unshift(card); save();
          resultButton.textContent = 'View saved moment'; scrapbook();
        }));
      };
    };
    link('btn-show-rules-home','Table Scrapbook', scrapbook);
    link('btn-show-rules-home','Family Rivalries', showRecords);
    $('help-panel-howto').append(make('h4','Family Rivalries and Table Scrapbook'), make('p','The lobby shows your record when you meet an opponent again in the same game. Open Family Rivalries from Home for all records. Choose Save this moment on the results screen to add a caption and keep a postcard in your profile. Open Table Scrapbook from Home to see it again.'));
  }
  function mascotReview() {
    const pets=['fox','dragon','penguin','rabbit'];
    const tools=make('section');
    tools.className='mascot-review-tools';
    const label=make('label','Equipped mascots ');
    const select=make('select');label.append(select);
    pets.forEach((_,i)=>select.add(new Option(String(i+1),String(i+1))));
    select.value='4';
    const note=make('span','Complete the red line to see your mascots celebrate.');
    const prepare=()=>{
      clearTimeout(botTimeout);
      const s=gameState.players.findIndex(p=>p.id===myPlayerId);
      const g=gameState.family;
      gameState.turnIndex=s;g.public.need=0;g.public.pending=[];g.public.quiet=0;
      g.public.cells={'0,0':0,'1,0':1,'2,0':2,'3,0':3,'4,0':4};
      g.racks[s]=[5,35];g.phase='Build a line';g.note='';
      wallet.mascots=pets.slice(0,Number(select.value));wallet.mascot=wallet.mascots[0];saveWallet();
      renderCurrentScreen();
    };
    const replay=button('Complete a Qwirkle',()=>{
      prepare();
      const g=gameState.family,s=gameState.turnIndex;
      const play=i=>sendAction({type:'familyMove',round:g.id,turn:g.turn,choice:i});
      play(fgMoves(s).findIndex(m=>m.target==='5,0'&&m.label==='red burst'));
      play(fgMoves(s).findIndex(m=>m.label.startsWith('Finish turn')));
      clearTimeout(botTimeout);
      note.textContent='Six red shapes scored a Qwirkle. Replay it or change the mascot count.';
    });
    select.onchange=prepare;
    tools.append(label,replay,note);$('screen-game').querySelector('header').after(tools);prepare();
  }
  window.addEventListener('DOMContentLoaded',()=>{
    const gameSelector = $('select-game-mode');
    const adventure = new Option('The Lantern Chronicles', 'lantern-chronicles');
    const nextGame = Array.from(gameSelector.options).find(option =>
      option.text.localeCompare(adventure.text, 'en') > 0
    );
    gameSelector.add(adventure, nextGame || null);
    const storyNames = ["The Bell Beneath Blackthorn","The Keep of Listening Wolves","The Glassfang Warrens","The Ashen Aqueduct","The Masquerade of Hollow Faces","The Forge Beneath the Red Mountain","The Abbey of the Thirteenth Shadow","The Leviathan’s Prison","The Library of Unwritten Deaths","The Last Gate of the Starless King"];
    const localActions = $('btn-create-offline').parentElement;
    const regularJoin = $('btn-join-room').parentElement;
    const timer = $('select-turn-timer').parentElement;
    const actions = make('div');
    actions.className = localActions.className;
    const join = make('div');
    join.className = regularJoin.className;
    const styles = make('style');
    styles.textContent = '[data-lantern-hidden]{display:none!important}';
    document.head.append(styles);
    function choice(label, items) {
      const wrap = make('label',label);
      const select = make('select');
      select.className = gameSelector.className;
      items.forEach(([name,value]) => select.add(new Option(name,value)));
      wrap.append(select);
      actions.append(wrap);
      return select;
    }
    const story = choice('Adventure',storyNames.map((name,index)=>[name,index]));
    const bots = choice('Bot opponents',Array.from({length:8},(_,i)=>[i ? String(i) : 'None · solo',i]));
    const roomCode = make('input');
    roomCode.className = $('input-room-code').className;
    roomCode.maxLength = 10;
    roomCode.placeholder = '10-character room code';
    roomCode.autocomplete = 'off';
    roomCode.required = true;
    function launch(play) {
      const params = new URLSearchParams({play,story:story.value,name:$('input-player-name').value.trim()});
      if(play==='bots')params.set('bots',bots.value);
      if(play==='join')params.set('code',roomCode.value.trim().toUpperCase());
      location.assign('https://lantern-chronicles-family-games.precision-co-1669.chatgpt.site/#'+params);
    }
    const solo = button('Play Solo',()=>launch(bots.value==='0'?'solo':'bots'));
    solo.className = $('btn-create-offline').className;
    bots.onchange = ()=>{solo.textContent=bots.value==='0'?'Play Solo':'Play vs. Bots'};
    const host = button('Host Multiplayer Race',()=>launch('host'));
    host.className = $('btn-create-online').className;
    actions.append(host,solo);
    localActions.after(actions);
    const joinForm = make('form');
    const codeLabel = make('label','Room code');
    codeLabel.append(roomCode);
    const submit = make('button','Join Race');
    submit.className = $('btn-join-room').className;
    joinForm.append(codeLabel,submit);
    joinForm.onsubmit = event=>{event.preventDefault();launch('join')};
    join.append(make('h2','Join a Lantern Race'),make('p','Enter the room code from your host.'),joinForm);
    regularJoin.after(join);
    function showLaunchControls() {
      const active = gameSelector.value===adventure.value;
      for(const el of [localActions,regularJoin,timer])el.toggleAttribute('data-lantern-hidden',active);
      for(const el of [actions,join])el.toggleAttribute('data-lantern-hidden',!active);
      if(active)$('mode-desc-home').textContent='Explore one of ten illustrated adventures. Solve puzzles alone or race to the goal.';
      return active;
    }
    gameSelector.addEventListener('change',event=>{
      if(showLaunchControls())event.stopImmediatePropagation();
    },true);
    window.addEventListener('pageshow',showLaunchControls);
    showLaunchControls();
    installTableHistory();
    link('btn-claim-daily','Coin statement',statement);
    for(const where of ['home','lobby']){link('btn-show-rules-'+where,'Find a game',finder);link('btn-show-rules-'+where,'Show me how',()=>guide(inLobby()?gameState.mode:$('select-game-mode').value));}
    const panel=$('help-panel-howto');panel.append(make('h4','Practice, voting and coins'),make('p','Choose Show me how for a practice table. In the lobby, Find a game filters by seats, time and learning curve. Vote for a favorite, or change your vote before the host chooses. In Shop → Coins, Coin statement lists the last 150 transactions.'));
    if(window.practiceStore){
      const mode=new URLSearchParams(location.search).get('practice');if(!Object.hasOwn(GAME_MODES,mode))return;
      $('select-game-mode').value=mode;$('input-player-name').value='Practice player';
      if(mode==='solitaire'){$('btn-play-solitaire').click();guide(mode);return;}
      if(mode==='classic' && new URLSearchParams(location.search).get('mascotReview')==='eight'){
        $('input-player-name').value='Layout player';
        $('select-turn-timer').selectedIndex=0;
        startOfflineRoom();
        for(let n=gameState.players.length;n<8;n++)$('btn-add-bot').click();
        wallet.mascots=['dragon','fox','penguin'];wallet.mascot=wallet.mascots[0];saveWallet();
        for(const p of gameState.players.filter(p=>p.isBot)){
          p.studio={...p.studio,pets:['fox','rabbit'],pet:'fox'};
        }
        startNewRound();
        return;
      }
      startOfflineRoom();startNewRound();
      link('btn-show-rules-game','Practice guide',()=>guide(gameState.mode));
      link('btn-show-rules-game','End practice',()=>{window.close();if(!window.closed)location.replace(location.pathname);});
      if(mode==='qwirkle'&&new URLSearchParams(location.search).get('mascotReview')==='1')mascotReview();else guide(mode);
    }
  });
})();
