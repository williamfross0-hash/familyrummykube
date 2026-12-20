// Native game renderers retain tap/keyboard controls. Dragging invokes the same
// validated actions; committed cards cannot be withdrawn from public play.
(()=>{
  const root=$('castle-table');
  const cards='button.castle-card,button.uno-card,button.skipbo-card,button.special-face,button.num-card,button.domino-piece';
  const buttons=scope=>[...scope.querySelectorAll(cards)].filter(b=>!b.disabled);
  const text=b=>b.textContent.trim();
  const action=(scope,re)=>[...scope.querySelectorAll('button.castle-action')].find(b=>!b.disabled&&re.test(text(b)));
  const panels=()=>[...root.querySelectorAll(':scope > .castle-panel')];
  const hand=()=>$('card-hand-dock')?.querySelector(':scope > .castle-panel')||panels().at(-1);
  const table=()=>panels()[0];
  const within=FGDrag.within;
  // A card's corners are rendered from data-rank/data-suit, not its inner
  // artwork. Converting a face to a drag/select button must preserve all
  // presentation and accessible identity attributes, but not stale controls.
  function cardAsButton(old) {
    const button=document.createElement('button');
    const transient=new Set(['type','disabled','aria-disabled','aria-pressed','draggable','tabindex','data-fg-drag','data-fg-selected','data-fg-draft-key']);
    for(const {name,value} of old.attributes) {
      if(!transient.has(name)&&!name.startsWith('on'))button.setAttribute(name,value);
    }
    button.type='button';
    button.append(...old.childNodes);
    old.replaceWith(button);
    return button;
  }
  function bindClick(b,target){FGDrag.bind(b,el=>within(el,target),()=>b.click());}
  function standard(name,setup){
    const original=window[name];if(typeof original!=='function')return;
    window[name]=function(...args){const result=original.apply(this,args);if(gameState?.status==='playing'&&!isHostDisconnected&&hand()&&table())setup();return result;};
  }
  // Existing click selectors implement legal multi-card selection. A drop
  // commits the selected group, or selects the dragged card first.
  function clearPressed(scope){
    // Native selectors can redraw the hand after each toggle.
    for(let i=0;i<53;i++){
      const card=scope()?.querySelector('button[aria-pressed="true"]');
      if(!card)return;
      card.click();
      if(card.isConnected&&card.getAttribute('aria-pressed')==='true')return;
    }
  }
  let nativeTurn='',nativeStaged=new Set(),nativeReturning=new Set();
  function nativeDraft(scope,target){
    const mode=gameState.mode, state=gameState[mode];
    const turn=[gameState.code,mode,gameState.roundNumber,gameState.turnIndex,state?.id,state?.turn,state?.phase,state?.passing].join('/');
    if(nativeTurn!==turn){nativeTurn=turn;nativeStaged.clear();nativeReturning.clear();}
    const entries=buttons(scope).map((button,i)=>({
      button, home:button.parentElement, id:button.dataset.piece || [button.title,text(button),i].join('/')
    }));
    const tray=cardElement(table(),'div','','castle-row');
    tray.setAttribute('aria-label','Staged cards');
    const selected=e=>e.button.getAttribute('aria-pressed')==='true';
    for(const id of nativeStaged){
      if(!entries.some(e=>e.id===id && selected(e))){nativeStaged.delete(id);nativeReturning.delete(id);}
    }
    function refresh(){
      for(const {button,home,id} of entries){
        const parent=nativeStaged.has(id)?tray:home;
        if(button.parentElement!==parent)parent.append(button);
        button.toggleAttribute('data-fg-selected',nativeReturning.has(id));
      }
      tray.hidden=!nativeStaged.size;
    }
    for(const entry of entries){
      const {button,id}=entry;
      button.dataset.fgDraftKey=id;
      button.addEventListener('click',event=>{
        if(!nativeStaged.has(id))return;
        event.stopImmediatePropagation();event.preventDefault();
        if(nativeReturning.has(id))nativeReturning.delete(id);else nativeReturning.add(id);
        refresh();
      },true);
      const group=()=>nativeStaged.has(id)
        ? (nativeReturning.has(id)?entries.filter(e=>nativeReturning.has(e.id)):[entry])
        : (selected(entry)?entries.filter(e=>selected(e)&&!nativeStaged.has(e.id)):[entry]);
      FGDrag.bind(button,hit=>nativeStaged.has(id)?within(hit,scope)||within(hit,$('card-hand-dock')):within(hit,tray)||within(hit,target),()=>{
        const moving=group();
        if(nativeStaged.has(id)){
          for(const e of moving){nativeStaged.delete(e.id);nativeReturning.delete(e.id);}
          refresh();
          for(const e of moving){
            const current=hand()?.querySelector('[data-fg-draft-key="'+CSS.escape(e.id)+'"]');
            if(current?.getAttribute('aria-pressed')==='true')current.click();
          }
        }else{
          if(!selected(entry)){
            button.click();
            const fresh=hand()?.querySelector('[data-fg-draft-key="'+CSS.escape(id)+'"]');
            if(fresh?.getAttribute('aria-pressed')!=='true')return;
            nativeStaged.add(id);
            if(fresh!==button){renderGameTable();return;}
          }else for(const e of moving)nativeStaged.add(e.id);
          refresh();
        }
      },()=>group().map(e=>e.button),()=>{
        if(nativeStaged.has(id)){nativeReturning.clear();refresh();}
        else clearPressed(hand);
      });
    }
    refresh();
  }
  function staged(scope,target,re){
    if(target && gameState.mode!=='gin')return nativeDraft(scope,target);
    for(const b of buttons(scope)){
      const selected=()=>b.getAttribute('aria-pressed')==='true';
      FGDrag.bind(b,el=>within(el,target),()=>{
        if(!selected())b.click();
        const control=action(hand()||scope,re);
        if(control)control.click();
      },()=>selected()?[...scope.querySelectorAll('[aria-pressed="true"]')].filter(n=>n.matches(cards)):[b],()=>clearPressed(hand));
    }
  }
  standard('renderCastleTable',()=>{
    if(gameState.castle.setup)return;
    const dest=table().querySelector('.castle-pile-summary');
    staged(hand(),dest,/^Play selected cards$/);
    const me=gameState.players.find(p=>p.id===myPlayerId);
    const own=panels().find(p=>p.dataset.backOwner===me?.id);
    if(own){for(const b of buttons(own).filter(b=>b.classList.contains('back')))bindClick(b,dest);
      for(const b of buttons(own).filter(b=>!b.classList.contains('back')))FGDrag.bind(b,el=>within(el,dest),()=>{if(b.getAttribute('aria-pressed')!=='true')b.click();action(hand(),/^Play selected cards$/)?.click();},
      ()=>b.getAttribute('aria-pressed')==='true'?[...own.querySelectorAll('[aria-pressed="true"]')]:[b],()=>clearPressed(()=>panels().find(p=>p.dataset.backOwner===me?.id)));}
  });
  standard('renderHeartsTable',()=>{if(gameState.hearts.passing)staged(hand(),table(),/^Pass /);else buttons(hand()).forEach(b=>bindClick(b,table()));});
  standard('renderSpadesTable',()=>buttons(hand()).forEach(b=>bindClick(b,table())));
  standard('renderCribTable',()=>{if(gameState.cribbage.phase==='discard')staged(hand(),table(),/^Send .* to crib$/);else if(gameState.cribbage.phase==='peg')buttons(hand()).forEach(b=>bindClick(b,table()));});
  standard('renderGinTable',()=>staged(hand(),table().querySelector('.castle-pile-summary'),/^Discard$/));
  standard('renderUnoTable',()=>buttons(hand()).forEach(b=>bindClick(b,table().querySelector('.castle-pile-summary'))));
  standard('renderSkipbo',()=>{
    const me=root.querySelector('.skipbo-seat[data-back-owner="'+CSS.escape(myPlayerId)+'"]');
    const sources=[...buttons(hand()),...(me?buttons(me):[])];
    for(const b of sources){
      // A discard pile can be both source and target; only the active seat's
      // own piles are permitted. Resolve the destination again after selection.
      if(b.closest('.skipbo-history-detail')||b.getAttribute('aria-label')?.startsWith('Discard selected'))continue;
      FGDrag.bind(b,el=>{
        const p=el?.closest('.skipbo-pile');
        if(!p||p.contains(b))return null;
        if(p.closest('.skipbo-builds'))return p;
        return p.closest('.skipbo-discards')&&p.closest('.skipbo-seat')===me&&hand().contains(b)?p:null;
      },p=>{
        const all=[...root.querySelectorAll('.skipbo-pile')],i=all.indexOf(p);
        if(!b.classList.contains('selected'))b.click();
        const fresh=[...root.querySelectorAll('.skipbo-pile')][i];
        fresh?.querySelector('button:not(:disabled)')?.click();
      });
    }
  });
  // Pinochle transfer is private and reversible until Send four cards.
  const apply=applyFamilyAction;
  applyFamilyAction=function(pid,a){
    if(a?.type!=='pinoStage')return apply.apply(this,arguments);
    const g=gameState.family,seat=gameState.players.findIndex(p=>p.id===pid);
    if(gameState.mode!=='pinochle'||gameState.status!=='playing'||seat!==gameState.turnIndex||
       !gameState.players[seat]?.connected||!['Pass four to bidder','Return four'].includes(g.phase)||
       a.round!==g.id||a.turn!==g.turn||!Array.isArray(a.ids)||!a.ids.length||a.ids.length>4||
       new Set(a.ids).size!==a.ids.length||typeof a.back!=='boolean')return;
    const rack=gameState.players[seat].rack,from=a.back?g.transfer:rack,to=a.back?rack:g.transfer;
    if(!a.back&&to.length+a.ids.length>4)return;
    const items=a.ids.map(id=>from.find(c=>c.id===id));if(items.some(c=>!c))return;
    for(const c of items){from.splice(from.indexOf(c),1);to.push(c);}
    g.turn++;broadcastState();scheduleBotIfNeeded();
  };
  function pinoDraft(me,v){
    const h=hand(),row=h.querySelector('.castle-row'),rack=me.rack.slice().sort((a,b)=>a.suit-b.suit||a.rank-b.rank);
    const visible=[...row.querySelectorAll('.castle-card')],picked=new Set();
    if(visible.length!==rack.length)return;
    const draft=cardElement(h,'div','','castle-row pino-draft');
    draft.style.cssText='min-height:3rem;padding:.4rem;border:1px dashed #e9d290;border-radius:8px;';
    cardElement(draft,'strong','Pass cards · '+v.selectedPass.length+'/4');
    function send(ids,back){if(ids.length)sendAction({type:'pinoStage',round:v.id,turn:v.turn,ids,back});}
    const refresh=()=>visible.forEach((b,i)=>{b.toggleAttribute('data-fg-selected',picked.has(rack[i].id));b.setAttribute('aria-pressed',String(picked.has(rack[i].id)));});
    visible.forEach((old,i)=>{
      const c=rack[i];let b=old;if(old.tagName!=='BUTTON'){b=cardAsButton(old);visible[i]=b;}
      b.type='button';b.onclick=()=>{if(picked.has(c.id))picked.delete(c.id);else if(picked.size+v.selectedPass.length<4)picked.add(c.id);refresh();};
      FGDrag.bind(b,el=>within(el,draft),()=>send(picked.has(c.id)?[...picked]:[c.id],false),()=>picked.has(c.id)?visible.filter((_,j)=>picked.has(rack[j].id)):[b],()=>{picked.clear();refresh();});
    });
    const returning=FGDrag.selection();
    v.selectedPass.forEach(c=>{
      const b=cardElement(draft,'button',fgName(c),'castle-card'+([1,2].includes(c.suit)?' red':''));
      b.type='button';b.title='Return '+fgName(c)+' to hand';b.onclick=()=>returning.toggle(c.id,b);
      FGDrag.bind(b,el=>el&&!draft.contains(el)?(within(el,h)||within(el,$("card-hand-dock"))):null,()=>send(returning.keys(c.id),true),()=>returning.nodes(c.id,b),returning.clear);
    });
    if(v.selectedPass.length){const back=cardElement(draft,'button','Return selected','castle-action');back.onclick=()=>send(returning.all(),true);}
    const stage=cardElement(draft,'button','Stage selected','castle-action');stage.onclick=()=>send([...picked],false);
    for(const p of h.querySelectorAll('p,small'))if(/^(Selected \d+ of 4|Select by selecting)/.test(text(p)))p.remove();
    action(h,/^Reset selection$/)?.remove();
  }
  // Golf replaces one of six own slots; a discard-and-reveal action
  // still requires the player's explicit choice.
  function golfDrag(v){
    const panel=table(),h=hand(),row=panel.querySelector('[data-back-owner="'+CSS.escape(myPlayerId)+'"] .family-grid');
    const submit=i=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:i});
    const stock=panel.querySelector('.castle-pile-pair .counted-pile'),discard=panel.querySelector('.golf-discard-face')||Array.from(panel.querySelectorAll('.labeled-hand')).find(n=>n.textContent.includes('Discard'))?.querySelector('.castle-card');
    const draw=v.choices.findIndex(c=>c.label==='Draw from stock'),take=v.choices.findIndex(c=>c.label.startsWith('Take '));
    if(stock&&draw>=0)FGDrag.bind(stock,hit=>within(hit,h)||within(hit,$('card-hand-dock')),()=>submit(draw));
    if(discard&&take>=0)FGDrag.bind(discard,hit=>within(hit,h)||within(hit,$('card-hand-dock')),()=>submit(take));
    if(v.phase!=='Place card'||!row)return;
    const drawn=panel.querySelector('.golf-drawn .castle-card')||h.querySelector('.castle-row .castle-card'),slots=[...row.querySelectorAll('.castle-card')];
    const moves=slots.map((cell,i)=>({cell,i:v.choices.findIndex(c=>c.label==='Replace '+(i<3?'Top ':'Bottom ')+['left','middle','right'][i%3])})).filter(m=>m.i>=0);
    if(drawn)FGDrag.bind(drawn,hit=>moves.find(m=>hit&&m.cell.contains(hit))?.cell||null,cell=>submit(moves.find(m=>m.cell===cell).i));
  }
  // Five-card draw keeps private replacement selections until the existing
  // Draw selected cards action is confirmed. Dropping cards in the tray does
  // not reveal them or place any wager.
  function pokerDraft(me,v){
    if(v.phase!=='Exchange cards'||!v.options?.length||!hand()||!table())return;
    const h=hand(),row=h.querySelector('.castle-row'),cards=buttons(row);
    if(!cards.length)return;
    const tray=cardElement(table(),'div','','castle-row poker-draft');tray.style.cssText='min-height:3rem;padding:.35rem;border:1px dashed #e9d290;border-radius:8px';
    cardElement(tray,'strong','Your replacement draft');
    const staged=new Map(),returning=FGDrag.selection();
    function stage(card){
      if(staged.has(card))return;
      if(card.getAttribute('aria-pressed')!=='true')card.click();
      const copy=cardElement(tray,'button',fgName(me.rack[cards.indexOf(card)]),'castle-card'+(card.classList.contains('red')?' red':''));
      copy.type='button';copy.title='Return card to hand';card.style.visibility='hidden';
      function back(){card.style.visibility='';copy.remove();staged.delete(card);if(card.getAttribute('aria-pressed')==='true')card.click();}
      staged.set(card,{copy,back});
      copy.onclick=()=>returning.toggle(card,copy);
      FGDrag.bind(copy,hit=>within(hit,h)||within(hit,$('card-hand-dock')),()=>{
        const keys=returning.keys(card);returning.clear();for(const k of keys)staged.get(k)?.back();
      },()=>returning.nodes(card,copy),returning.clear);
    }
    cardElement(tray,'button','Return selected','castle-action').onclick=()=>{
      const keys=returning.all();returning.clear();for(const k of keys)staged.get(k)?.back();
    };
    const selected=()=>cards.filter(b=>b.getAttribute('aria-pressed')==='true'&&!staged.has(b));
    cards.forEach(card=>FGDrag.bind(card,hit=>within(hit,tray),()=>{const group=selected();(group.includes(card)?group:[card]).forEach(stage);},()=>selected().includes(card)?selected():[card],()=>{for(const b of selected())b.click();}));
  }
  let key='',chosen=[],draftIds=[];
  const groupModes=new Set(['president','yaniv','rummy500','canasta']);
  // Only pieces actually put on the public table are previewed. Selections,
  // exchanges, bids and private transfers stay in the active player's hand.
  const familyView = fgView;
  fgView = function(seat) {
    const view = familyView(seat);
    const stage = gameState.family?.tableStage;
    if (stage && stage.turn === view.turn && stage.round === view.id &&
        stage.seat === gameState.turnIndex && seat !== stage.seat) {
      view.tableStage = stage;
    }
    return view;
  };
  const familyAction = applyFamilyAction;
  applyFamilyAction = function(pid, action) {
    if (action?.type !== 'tableStage') return familyAction.apply(this,arguments);
    const room = gameState;
    const g = room.family;
    const seat = room.turnIndex;
    const player = room.players[seat];
    if (!isHost || room.status !== 'playing' || room.tableWait || !player?.connected ||
        player.id !== pid || !g || action.round !== g.id || action.turn !== g.turn ||
        !Array.isArray(action.items)) return;
    const stage = {seat, round:g.id, turn:g.turn};
    if (groupModes.has(room.mode)) {
      if (action.items.length > player.rack.length || new Set(action.items).size !== action.items.length) return;
      const cards = action.items.map(id => player.rack.find(c => c.id === id));
      if (cards.some(c => !c)) return;
      stage.cards = cards.map(({rank,suit}) => ({rank,suit}));
    } else if (room.mode === 'scrabble') {
      const rack = g.racks[seat];
      if (action.items.length > rack.length) return;
      const used = new Set();
      stage.letters = {};
      for (const item of action.items) {
        const at = item?.at, index = item?.index;
        if (!Number.isInteger(at) || at < 0 || at >= 225 || g.public.board[at] ||
            stage.letters[at] || !Number.isInteger(index) || !rack[index] || used.has(index)) return;
        used.add(index);
        stage.letters[at] = rack[index];
      }
    } else return;
    g.tableStage = action.items.length ? stage : null;
    broadcastState();
  };
  const original=renderFamily;
  renderFamily=function(me){
    const result=original.apply(this,arguments);
    if(!me||gameState.status!=='playing'||isHostDisconnected||gameState.tableWait)return result;
    if(casinoModes.has(gameState.mode)){if(gameState.mode==='poker')pokerDraft(me,isHost?casinoView(gameState.players.indexOf(me)):gameState.family);return result;}
    const mode=gameState.mode,view=isHost?fgView(gameState.players.indexOf(me)):gameState.family;
    if (view?.tableStage?.cards && table()) {
      const row = cardElement(table(),'div','','labeled-hand');
      const cards = cardElement(row,'div','','castle-row');
      for (const card of view.tableStage.cards) {
        const face = cardElement(cards,'span',fgName(card),'castle-card');
        face.classList.toggle('red',[1,2].includes(card.suit));
      }
      cardElement(row,'strong',gameState.players[view.tableStage.seat].name + ' · Staged');
    }
    if(!view?.choices?.length||!hand()||!table()||hand()===table())return result;
    if(mode==='golf'){golfDrag(view);return result;}
    if(mode==='pinochle'&&['Pass four to bidder','Return four'].includes(view.phase)){pinoDraft(me,view);return result;}
    if(mode==='oldmaid'){
      for(const b of buttons(table()).filter(b=>b.classList.contains('back')&&b.title))FGDrag.bind(b,hit=>within(hit,$('card-hand-dock'))||within(hit,hand()),()=>b.click());
      return result;
    }
    if(mode==='war'||mode==='slapjack'){
      const own=table().querySelector('[data-back-owner="'+CSS.escape(myPlayerId)+'"] .status-deck'),flip=action(hand(),/^Flip/);
      if(own&&flip)FGDrag.bind(own,el=>within(el,table())&&!own.contains(el)?table():null,()=>flip.click());
      return result;
    }
    if(groupModes.has(mode)&&view.choices.some(m=>/^(?:Play|Discard|Meld|Open ·) /.test(m.label))){
      const k=[gameState.code,mode,view.id,view.turn].join('/');
      if(key!==k){key=k;chosen=[];draftIds=[];}
      const row=hand().querySelector('.castle-row');
      const visible=Array.from(row?.querySelectorAll('.castle-card:not(.back)')||[]);
      const sorted=me.rack.slice().sort((a,b)=>a.suit-b.suit||a.rank-b.rank);
      if(visible.length!==sorted.length)return result;
      // A choice is matched by exact displayed card multiset, never by a
      // partial rank or substring. Duplicate equivalent actions are rejected.
      const names=ids=>ids.map(id=>fgName(sorted.find(c=>c.id===id))).sort().join('|');
      function choicesFor(ids){
        const wanted=names(ids);
        return view.choices.flatMap((m,i)=>{
          let match=m.label.match(/^(?:Play|Discard|Meld|Open ·) (.+)$/);
          if(!match)return [];
          const body=match[1].split(' on ')[0].replace(/\s*\/\s*/g,' ');
          return body.trim().split(/\s+/).sort().join('|')===wanted?[i]:[];
        });
      }
      const draft=cardElement(table(),'div','','castle-row');
      draft.setAttribute('aria-label','Cards staged for play');
      const confirm=cardElement(hand(),'button','Play selected cards','castle-action');
      const ids=sorted.map(card=>card.id);
      chosen=chosen.filter(id=>ids.includes(id));
      draftIds=draftIds.filter(id=>ids.includes(id));
      function refresh(){
        visible.forEach((button,i)=>{
          const id=ids[i], parent=draftIds.includes(id)?draft:row;
          if(button.parentElement!==parent)parent.append(button);
          button.toggleAttribute('data-fg-selected',chosen.includes(id));
          button.setAttribute('aria-pressed',String(chosen.includes(id)));
        });
        draft.hidden=!draftIds.length;
        confirm.textContent=draftIds.length?'Play staged cards':'Play selected cards';
      }
      visible.forEach((old,i)=>{
        const id=ids[i], button=cardAsButton(old);
        button.dataset.piece=id;visible[i]=button;
        const group=()=>chosen.includes(id)?chosen:[id];
        button.onclick=()=>{
          if(chosen.length && draftIds.includes(chosen[0])!==draftIds.includes(id))chosen=[];
          chosen=chosen.includes(id)?chosen.filter(k=>k!==id):[...chosen,id];
          refresh();
        };
        FGDrag.bind(button,hit=>draftIds.includes(id)
          ? within(hit,hand())||within(hit,$('card-hand-dock'))
          : within(hit,table()),()=>{
          const moved=group();
          draftIds=draftIds.includes(id)?draftIds.filter(k=>!moved.includes(k)):[...draftIds,...moved];
          chosen=[];refresh();
          sendAction({type:'tableStage',round:view.id,turn:view.turn,items:[...draftIds]});
        },()=>group().map(k=>visible[ids.indexOf(k)]),()=>{chosen=[];refresh();});
      });
      refresh();
      confirm.onclick=()=>{
        const matches=choicesFor(draftIds.length?draftIds:chosen);
        if(matches.length!==1)return showToast('Select a legal play before confirming.','warn');
        sendAction({type:'familyMove',round:view.id,turn:view.turn,choice:matches[0]});
      };
      return result;
    }
    // Card actions with a single unambiguous source. Target-only/deck
    // actions (memory, voting, bidding, automatic movement) are untouched.
    const row=hand().querySelector('.castle-row');
    if(row&&!['ratatatcat','gofish','oldmaid','war','slapjack','concentration'].includes(mode))for(const b of buttons(row))if(!b.hasAttribute('data-fg-drag'))bindClick(b,table());
    return result;
  };
})();
