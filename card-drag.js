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
  function staged(scope,target,re){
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
      const c=rack[i];let b=old;if(old.tagName!=='BUTTON'){b=document.createElement('button');b.className=old.className;b.innerHTML=old.innerHTML;old.replaceWith(b);visible[i]=b;}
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
    const stock=panel.querySelector('.castle-pile-pair .counted-pile'),discard=Array.from(panel.querySelectorAll('.labeled-hand')).find(n=>n.textContent.includes('Discard'))?.querySelector('.castle-card');
    const draw=v.choices.findIndex(c=>c.label==='Draw from stock'),take=v.choices.findIndex(c=>c.label.startsWith('Take '));
    if(stock&&draw>=0)FGDrag.bind(stock,hit=>within(hit,h)||within(hit,$('card-hand-dock')),()=>submit(draw));
    if(discard&&take>=0)FGDrag.bind(discard,hit=>within(hit,h)||within(hit,$('card-hand-dock')),()=>submit(take));
    if(v.phase!=='Place card'||!row)return;
    const drawn=h.querySelector('.castle-row .castle-card'),slots=[...row.querySelectorAll('.castle-card')];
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
  let key='',chosen=[];
  const groupModes=new Set(['president','yaniv','rummy500','canasta']);
  const original=renderFamily;
  renderFamily=function(me){
    const result=original.apply(this,arguments);
    if(!me||gameState.status!=='playing'||isHostDisconnected||gameState.tableWait)return result;
    if(casinoModes.has(gameState.mode)){if(gameState.mode==='poker')pokerDraft(me,isHost?casinoView(gameState.players.indexOf(me)):gameState.family);return result;}
    const mode=gameState.mode,view=isHost?fgView(gameState.players.indexOf(me)):gameState.family;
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
      if(key!==k){key=k;chosen=[];}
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
      const refresh=()=>visible.forEach((b,i)=>{b.toggleAttribute('data-fg-selected',chosen.includes(sorted[i].id));b.setAttribute('aria-pressed',String(chosen.includes(sorted[i].id)));});
      visible.forEach((old,i)=>{
        const c=sorted[i],eligible=view.choices.some(m=>m.card===c.id||m.label.includes(fgName(c)));
        if(!eligible)return;
        let b=old;
        if(b.tagName!=='BUTTON'){b=document.createElement('button');b.className=old.className;b.innerHTML=old.innerHTML;old.replaceWith(b);visible[i]=b;}
        b.type='button';b.onclick=()=>{chosen=chosen.includes(c.id)?chosen.filter(id=>id!==c.id):[...chosen,c.id];refresh();};
        FGDrag.bind(b,el=>{
          if(within(el,hand()))return hand();
          if(!within(el,table()))return null;
          const ids=chosen.includes(c.id)?chosen:[c.id];return choicesFor(ids).length===1?table():null;
        },t=>{
          if(t===hand()){chosen=chosen.filter(id=>id!==c.id);refresh();return;}
          const ids=chosen.includes(c.id)?chosen:[c.id],matches=choicesFor(ids);
          if(matches.length===1){chosen=[];sendAction({type:'familyMove',round:view.id,turn:view.turn,choice:matches[0]});}
        },()=>chosen.includes(c.id)?visible.filter((n,j)=>chosen.includes(sorted[j].id)):[b],()=>{chosen=[];refresh();});
      });
      refresh();
      const confirm=cardElement(hand(),'button','Play selected cards','castle-action');
      confirm.onclick=()=>{const matches=choicesFor(chosen);if(matches.length!==1)return showToast('Select a legal group or one legal card.','warn');chosen=[];sendAction({type:'familyMove',round:view.id,turn:view.turn,choice:matches[0]});};
      return result;
    }
    // Card actions with a single unambiguous source. Target-only/deck
    // actions (memory, voting, bidding, automatic movement) are untouched.
    const row=hand().querySelector('.castle-row');
    if(row&&!['ratatatcat','gofish','oldmaid','war','slapjack','concentration'].includes(mode))for(const b of buttons(row))if(!b.hasAttribute('data-fg-drag'))bindClick(b,table());
    return result;
  };
})();
