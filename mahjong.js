/* Family Games host-authoritative Mahjong registration and tabletop. */
(() => {
  const key = 'mahjong';
  const gameName = 'Mahjong · Family edition';
  const M = FGMahjong;
  const winds = ['East','South','West','North'];
  const help = [
    ['Table', 'Four seats play four hands. Bots can fill vacant seats. East deals thirteen tiles to each seat and takes the first draw. East moves one seat after every hand.'],
    ['Draw and discard', 'Draw one tile, then discard one. Tap a tile and tap the discard area, or drag it there. Flowers and seasons are displayed face up and replaced from the far end of the wall.'],
    ['Claim a discard', 'A winning claim takes priority, then pung or kong, then chow. Only the next seat can chow. Ties go to the nearest seat in play order. A pung is three identical tiles, a kong four, and a chow three consecutive tiles in one suit.'],
    ['Win and score', 'Declare four melds and a pair, or seven distinct pairs without open melds. A win scores one point on a discard or two on a self-draw, plus one for each flower or season. An exhausted wall scores zero. The highest total after four hands wins.'],
    ['Family rules', 'You may declare a concealed kong on your turn or claim a discard for an exposed kong. Both draw a replacement. There is no added kong, robbing a kong, minimum fan or tournament scoring in this variant.'],
  ];
  const themes = [
    ['basic','House Edition',10],
    ['suzhou','Suzhou · Celadon & Rosewood',0],
    ['isfahan','Isfahan · Glazed Gardens',1],
    ['oaxaca','Oaxaca · Woven Terraces',2],
    ['akan','Akan · Woven Gold',3],
    ['lisbon','Lisbon · Azulejo Court',4],
    ['kyoto','Kyoto · Folding Fan',5,'fan'],
    ['istanbul','Istanbul · Bosphorus Ferry',6,'ferry'],
    ['jaipur','Jaipur · Block Printing',7,'print'],
    ['marrakesh','Marrakesh · Courtyard Fountain',8,'fountain'],
    ['bergen','Bergen · Harbor Winch',9,'winch'],
  ];
  const tileMarks = ['萬','竹','筒'];
  const honorMarks = ['東','南','西','北','中','發','白','梅','蘭','菊','竹','春','夏','秋','冬'];
  const make = (parent, tag, text = '', style = '') => cardElement(parent,tag,text,style);

  function skin(node, theme) {
    node.classList.add('mj-skin');
    node.dataset.mjTheme = theme[0];
    node.style.setProperty('--mj-scene-x', (theme[2] % 4) * 100 / 3 + '%');
    const atlasRow = Math.floor(theme[2] / 4);
    node.style.setProperty('--mj-scene-y', ['0%','45.73%','100%'][atlasRow]);
    node.style.setProperty('--mj-scene-zoom', atlasRow === 2 ? '268.06%' : '319.01%');
    node.style.setProperty('--estate-light','#335155');
    node.style.setProperty('--estate-dark','#182f32');
  }

  function tile(parent, value, tag = 'span') {
    const el = make(parent,tag,'','mj-tile');
    if (tag === 'button') el.type = 'button';
    if (value === null) {
      el.classList.add('mj-back');
      el.setAttribute('aria-label','Concealed tile');
      return el;
    }
    el.setAttribute('aria-label',M.tileName(value));
    el.dataset.mjSuit = String(Math.floor(value / 9));
    const face = make(el,'span',value < 27 ? String(value % 9 + 1) : honorMarks[value - 27], 'mj-mark');
    face.setAttribute('aria-hidden','true');
    if (value < 27) make(el,'small',tileMarks[Math.floor(value / 9)]).setAttribute('aria-hidden','true');
    return el;
  }

  function scene(parent,theme,preview = false) {
    const surface = make(parent,'div','','mj-surface'+(preview?' classic-display mj-preview':''));
    skin(surface,theme);
    addMotion(surface,theme);
    return surface;
  }

  function addMotion(surface,theme,thumbnail = false) {
    if (!theme[3]) return;
    const motion = make(surface,'div','','mj-motion');
    motion.dataset.mjMotion = theme[3];
    motion.setAttribute('aria-hidden','true');
    const parts = {fan:7,ferry:3,print:2,fountain:5,winch:4};
    for (let i=0;i<parts[theme[3]];i++) {
      const part=make(motion,'i');
      part.style.setProperty('--part',String(i));
    }
    const duration = {fan:8,ferry:10,print:7,fountain:1.85,winch:8}[theme[3]] * (thumbnail?1.4:1);
    motion.style.setProperty('--mj-offset', -(Date.now()/1000 % duration)+'s');
    motion.style.setProperty('--mj-duration',duration+'s');
    watchMotion(motion);
  }

  const visible = new IntersectionObserver((records) => {
    for (const record of records) record.target.toggleAttribute('data-mj-moving',record.isIntersecting && record.intersectionRatio >= .25);
  }, {threshold:.25});
  document.addEventListener('visibilitychange',()=>document.documentElement.toggleAttribute('data-mj-background',document.hidden));
  const watched = new Set();
  const clean = new MutationObserver(() => {
    for (const node of watched) if (!node.isConnected) {
      visible.unobserve(node);
      watched.delete(node);
    }
    if (!watched.size) clean.disconnect();
  });
  function watchMotion(node) {
    if (!watched.size) clean.observe(document.body,{childList:true,subtree:true});
    watched.add(node);
    visible.observe(node);
  }

  const current = registerBoardShop({
    mode:key,title:'Mahjong sets',themes,ownedKey:'mahjongSets',selectedKey:'mahjongTheme',
    cost:300000,skin,includeCartoons:false,applyOnUnlock:false,
    decorateSwatch(box,theme) { addMotion(box,theme,true); },
    preview(parent,theme) { scene(parent,theme,true); },
    token(parent,theme,index) { tile(parent,[4,14,22,27,31][index]); },
    previewCount:5,
  });

  function actionLabel(action) {
    if (action.type === 'discard') return 'Discard ' + M.tileName(action.tile);
    if (action.type === 'closed-kong') return 'Concealed kong · ' + M.tileName(action.tile);
    if (action.type === 'chow') return 'Chow with ' + action.tiles.map(M.tileName).join(' + ');
    return {draw:'Draw tile',pass:'Pass',win:'Declare Mahjong',kong:'Claim kong',pung:'Claim pung'}[action.type];
  }

  function weight(state, action) {
    if (action.type === 'win') return 50;
    if (action.type === 'closed-kong') return 8;
    if (['pung','kong'].includes(action.type)) return 4;
    if (action.type !== 'discard') return action.type === 'chow' ? 2 : 0;
    // The bot uses only its own rack and favors discarding isolated tiles.
    const rack = state.hands[state.actor];
    const related = rack.filter((tile) => tile === action.tile ||
      (tile < 27 && action.tile < 27 && Math.floor(tile/9) === Math.floor(action.tile/9) &&
        Math.abs(tile-action.tile) <= 2));
    return 10 - related.length + Math.random() * .1;
  }

  const startEdition = deferEditionStart;
  deferEditionStart = function(room) {
    if (room?.mode === key && room.players.length !== 4) {
      showToast('Mahjong needs four seats. Wait for players or add bots.','warn');
      return true;
    }
    return startEdition(room);
  };

  registerTable(key,{
    name:gameName,min:4,max:4,deck:0,
    description:'Draw, discard and claim in a four-seat tile game.',
    help,
    start(g) {
      g.mahjongState = M.start(atelier.mix(M.deck()),((g.hand || 1) - 1) % 4);
      g.stock = [];
      g.public = M.publicState(g.mahjongState);
      gameState.turnIndex = g.mahjongState.actor;
    },
    prompt(g,seat) {
      const state=g.mahjongState;
      if (state.result) return 'Hand complete';
      if (seat !== state.actor) return state.phase === 'claim' ? 'Waiting for claim' : 'Waiting for turn';
      return {draw:'Draw a tile',discard:'Select a tile to discard',claim:'Claim the discard or pass'}[state.phase];
    },
    privateView(g,seat) { return {mahjongRack:[...g.mahjongState.hands[seat]].sort((a,b)=>a-b)}; },
    moves(g,seat,rack,add) {
      const state = g.mahjongState;
      M.choices(state,seat).forEach((action,index) => add(actionLabel(action),() => {
        if (!M.play(state,seat,index)) return;
        gameState.turnIndex = state.actor;
        g.public = M.publicState(state);
        if (!state.result) return;
        const {seat:winner,points,method} = state.result;
        const delta = [0,0,0,0];
        if (winner !== null) delta[winner] = points;
        const note = winner === null ? 'Wall exhausted' : gameState.players[winner].name+' · '+method+' · '+points+' points';
        fgFinish(g,delta,g.hand >= 4,note);
      },weight(state,action),null,action.type === 'discard' ? 'discard:'+action.tile : action.type));
    },
    render(root,me,view) {
      const table = view.table, theme=current();
      const seat=gameState.players.indexOf(me),active=table.actor;
      const panel=cardPanel(root,'Mahjong · Hand '+view.hand);
      skin(panel,theme);
      panel.classList.add('mj-table');
      const stage=scene(panel,theme);
      const roster=make(stage,'div','','mj-roster');
      const row=(parent,tiles)=>{const strip=make(parent,'div','','mj-tiles');for(const value of tiles)tile(strip,value);return strip};
      for(let offset=1;offset<=4;offset++){
        const i=(seat+offset)%4,p=gameState.players[i];
        const player=make(roster,'section','','mj-seat');
        player.dataset.fgSeatOwner=String(p.id);
        if(i===active&&!table.result)player.setAttribute('aria-current','true');
        make(player,'strong',p.name+' · '+winds[(i-table.dealer+4)%4]);
        const score=view.score?.[i]||0;
        make(player,'small',table.counts[i]+' tiles · '+score+' pts');
        for(const meld of table.melds[i])row(player,meld.tiles);
        if(table.bonus[i].length)row(player,table.bonus[i]);
        if(!p.connected&&isHost&&!p.isBot)appendBotTakeover(player,p);
      }
      const center=make(stage,'section','','mj-center');
      make(center,'strong','Wall · '+table.remaining);
      const walls=make(center,'div','','mj-wall');
      walls.setAttribute('aria-hidden','true');
      for(let i=0;i<Math.min(18,Math.ceil(table.remaining/8));i++)make(walls,'i');
      const rivers=make(stage,'section','','mj-rivers');
      table.river.forEach((tiles,i)=>{
        const bin=make(rivers,'button','','mj-river');
        bin.type='button';
        const heading=make(bin,'small',winds[(i-table.dealer+4)%4]+' · '+tiles.length);
        heading.title=gameState.players[i].name+' discards';
        row(bin,tiles.slice(-6));
        bin.setAttribute('aria-label','See '+gameState.players[i].name+' discards ('+tiles.length+')');
        bin.onclick=()=>{
          const dialog=make(document.body,'dialog','','mj-river-dialog');
          dialog.setAttribute('aria-label',gameState.players[i].name+' discards');
          make(dialog,'h3',gameState.players[i].name+' discards');
          if(tiles.length)row(dialog,tiles);
          else make(dialog,'p','No discards yet');
          const close=make(dialog,'button','Close','castle-action');
          close.type='button';close.onclick=()=>dialog.close();
          dialog.onclose=()=>dialog.remove();
          dialog.showModal();
        };
      });
      const controls=make(panel,'section','','mj-actions');
      const target=make(controls,'button',table.offer?'Offered · '+M.tileName(table.offer.tile):'Discard selected tile','mj-drop');
      target.type='button';target.disabled=true;
      const submit=(i)=>sendAction({type:'familyMove',round:view.id,turn:view.turn,choice:i});
      const rack=make(panel,'div','','mj-tiles mj-rack');
      let selected=null;
      for(const value of view.mahjongRack||[]){
        const option=view.choices.findIndex((choice)=>choice.target==='discard:'+value);
        const item=tile(rack,value,option<0?'span':'button');
        if(option<0)continue;
        item.setAttribute('aria-pressed','false');
        item.onclick=()=>{
          selected?.node.setAttribute('aria-pressed','false');
          selected={node:item,option};
          item.setAttribute('aria-pressed','true');
          target.disabled=false;
        };
        if(typeof FGDrag!=='undefined')FGDrag.bind(item,el=>el?.closest('.mj-drop')===target?target:null,()=>submit(option),()=>[item],()=>{
          target.disabled=false;
          selected={node:item,option};
        });
      }
      target.onclick=()=>{if(selected)submit(selected.option)};
      view.choices.forEach((choice,index)=>{
        if(choice.target.startsWith('discard:'))return;
        const btn=make(controls,'button',choice.label,'castle-action');
        btn.type='button';btn.onclick=()=>submit(index);
      });
      const guidance=table.result?'Hand complete':(view.choices.length?'Your turn':gameState.players[active].name)+' · '+view.phase;
      $('turn-status-text').textContent=guidance;
    },
  });

  familyTurnGuides[key]=help.map(([,text])=>text);
  const priorNote=window.familyEditionNote;
  window.familyEditionNote=(mode)=>mode===key?'Four seats · four hands · Family scoring':priorNote?.(mode)||'';
})();
