/* Family Games integration: only the authenticated host commits a puzzle drop. */
(() => {
  'use strict';
  const id='jigsaw';
  const E=window.FGJigsawEngine;
  const library=window.FGJigsawPhotos;
  const photoById=new Map(library.map(photo=>[photo.id,photo]));
  const collectionIds=Array.from(photoById.keys());
  const cycleKey='fg-jigsaw-photo-cycle-1';
  let currentUI=null;
  let geometryKey=null;
  let currentGeometry=null;
  const lastInbound=new Map();
  const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];

  function choosePuzzle() {
    let previous;
    try {previous=JSON.parse(localStorage.getItem(cycleKey));} catch (_) {}
    const selection=E.nextPhoto(collectionIds,previous,seed());
    try {localStorage.setItem(cycleKey,JSON.stringify(selection.cycle));} catch (_) {}
    const photo=photoById.get(selection.photo);
    return E.create(photo.id,...photo.dimensions,seed());
  }

  function geometryFor(state) {
    const key=[state.photo,state.seed,state.width,state.height].join('/');
    if(key!==geometryKey) {
      geometryKey=key;
      currentGeometry=E.geometry(state.width,state.height,state.seed);
    }
    return currentGeometry;
  }

  function inPuzzle() {
    return gameState?.mode===id && gameState.status==='playing' && !!gameState.family;
  }

  function syncPuzzle() {
    // The established serializer and reconnect snapshot already carry
    // family.public; clients never supply its contents to the host.
    if (!isOfflineMode) broadcastState();
    currentUI?.table.update(gameState.family.public.jigsaw);
  }

  function submitDrop(msg) {
    if (!isHost || !inPuzzle())return;
    const family=gameState.family, puzzle=family.public.jigsaw;
    if (msg?.round!==family.id || msg.photo!==puzzle.photo || msg.seed!==puzzle.seed)return;
    const result=E.applyDrop(puzzle,geometryFor(puzzle),msg.action);
    if(!result.ok)return;
    family.public.jigsaw=result.state;
    family.phase=result.state.finished?'Puzzle complete':'Assemble the picture together';
    syncPuzzle();
  }

  function resetPuzzle() {
    if (!isHost || !inPuzzle()) return;
    gameState.family.public.jigsaw=choosePuzzle();
    gameState.family.phase='Assemble the picture together';
    gameState.family.jigsawRecorded=false;
    lastInbound.clear();
    syncPuzzle();
  }

  function finishPuzzle() {
    if (!isHost || !inPuzzle())return;
    const family=gameState.family;
    if (!family.public.jigsaw?.finished || family.jigsawRecorded)return;
    family.jigsawRecorded=true;
    const winners=gameState.players.flatMap((player,index)=>player.isBot?[]:[index]);
    fgFinish(family,gameState.players.map(player=>Number(!player.isBot)),true,
      'All 250 puzzle pieces assembled together',false,winners);
    if (!isOfflineMode)broadcastState();
  }

  const previousGuest=handleGuestMessage;
  handleGuestMessage=function(connection,msg) {
    if(msg?.type!=='fg_jigsaw_drop')return previousGuest(connection,msg);
    if(!isHost || !inPuzzle() || !connection?._playerId ||
        guestConns[connection._playerId]!==connection ||
        !getPlayerById(connection._playerId)?.connected)return;
    const now=Date.now();
    if(now-(lastInbound.get(connection._playerId)||0)<20)return;
    lastInbound.set(connection._playerId,now);
    submitDrop(msg);
  };

  const rules={
    name:'Jigsaw Puzzles',min:1,max:8,deck:0,
    description:'Put together a random scenic photograph in 250 interlocking pieces. Play alone or collaborate at the same table.',
    rules:'Drag each piece near an adjoining edge and drop to join. Make one group of all 250 pieces.',
    help:[
      ['Start a puzzle','Play Solo, or host a room and invite other people. The browser choosing the picture randomly cycles through all 50 before repeating. Everyone at the table gets the same picture.'],
      ['Move and join','Drop a piece near an adjoining piece. Only pieces that share a border join. Connected pieces drag as one group.'],
      ['Find pieces','Use Fit to see the whole table, Pan to move the view, and + or − to change the scale. Reference shows the complete image faintly.'],
      ['Photo credit','Open Photo credit to see the photographer, source and license.'],
      ['Finish the puzzle','When all 250 pieces form one group, the host selects Finish puzzle to record the result for the table. If you play Solo, you are the host.'],
      ['Keyboard controls','Choose a piece in the control list. Move it with the arrow keys and press Enter to drop or Escape to cancel.'],
      ['Play together','Everyone can move different pieces at the same time. If another player changes a group while you are moving it, the host keeps the first accepted move.'],
    ],
    start(g) {
      g.stock=[];
      g.public.jigsaw=choosePuzzle();
      g.phase='Assemble the picture together';
      lastInbound.clear();
    },
    prompt(g) {return g.public.jigsaw?.finished?'Puzzle complete':'Assemble the picture together';},
    canAct() {return false;},
    moves() {},
    render(parent,me,view) {
      const round=[gameState.code,view.id,myPlayerId,isHost].join('/');
      if(currentUI?.round!==round) {
        currentUI?.layout.disconnect();
        currentUI?.table.destroy();
        const table=window.FGJigsawTable.mount(document.body,{
          photos:library,
          canChoose:isHost,
          choose:resetPuzzle,finish:isHost?finishPuzzle:null,
          drop(action) {
            const view=isHost ? fgView(gameState.players.indexOf(getPlayerById(myPlayerId))) : gameState.family;
            const puzzle=view.table.jigsaw;
            const msg={type:'fg_jigsaw_drop',round:view.id,photo:puzzle.photo,seed:puzzle.seed,action};
            if(isHost)submitDrop(msg);
            else if(hostConn?.open)sendPeerMessage(hostConn,msg);
          }
        });
        parent.classList.add('fg-jigsaw-active');
        const header=parent.firstElementChild;
        const place=()=>table.element.style.setProperty('--fg-jigsaw-top',
          Math.ceil(header.getBoundingClientRect().bottom)+6+'px');
        const layout=new ResizeObserver(place);
        layout.observe(parent);
        layout.observe(header);
        place();
        currentUI={round,table,layout};
      }
      currentUI.table.update(view.table.jigsaw);
    },
  };
  registerTable(id,rules);
  familyTurnGuides[id]=rules.help.map(([,text])=>text);

  // Keep the jigsaw's input surface mounted while unrelated peer drops arrive.
  const previousRender=renderFamily;
  renderFamily=function(me) {
    if(gameState?.mode!==id || !me) {
      if(currentUI){currentUI.layout.disconnect();currentUI.table.destroy();currentUI=null;$('screen-game').classList.remove('fg-jigsaw-active');}
      return previousRender(me);
    }
    const parent=$('screen-game');
    const room=isHost?fgView(gameState.players.indexOf(me)):gameState.family;
    if(!room?.table?.jigsaw)return previousRender(me);
    return rules.render(parent,me,room);
  };
})();
