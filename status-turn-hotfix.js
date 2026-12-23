/* Display only. Existing active seat markers indicate the visible actor,
   including board roll/motion actors. Do not infer ownership from the generic
   scheduling cursor during simultaneous picks/peeks or piece selection. */
(() => {
  'use strict';
  const SCREEN='#screen-game', MARK='data-fg-hotfix-active-name';
  const SEAT='.fg-table-seat,.table-seat,.skipbo-seat,.castle-seat-header,.castle-panel[data-back-owner],.hearts-seat,.uno-seat,.special-seat,.poker-seat,.extra-seat,.cp-seat,.disc-player,.candy-seat,.y-seat,.at-seat-status,.word-seat-summary';
  const ACTIVE='.fg-board-table .fg-table-seat[aria-current="true"],.table-seat.active,.table-seat[aria-current="true"],.skipbo-seat.active,.castle-panel.active,.castle-panel.current-seat,.hearts-seat.active,.hearts-seat[aria-current="true"],.hearts-seat:has(>strong[aria-current="true"]),.uno-seat.active,.uno-seat[aria-current="true"],.special-seat.active,.special-seat[aria-current="true"],.special-seat:has(.special-seat-status>strong[aria-current="true"]),.special-seat:has(>strong[aria-current="true"]),.poker-seat.active,.extra-seat[aria-current="true"],.cp-seat.cp-current,.y-seat[aria-current="true"],.disc-player[aria-current="true"],.candy-seat[aria-current="true"],.at-seat-status[data-fg-status-current],.word-seat-summary[aria-current="true"]';
  const LABEL='.table-seat-name,.fg-seat-name>strong,.at-seat-name,.nn-name,.player-status-header>strong,.castle-seat-header>h3,.special-seat-status>strong,.disc-player>strong,.word-seat-summary>strong,.candy-seat>strong,.hearts-seat>strong,.extra-seat>strong,.skipbo-seat>strong,.cp-seat>strong,.y-seat>strong,.uno-seat>strong,.poker-seat>strong,.castle-panel[data-back-owner]>h3';
  const ownerAttr='[data-back-owner],[data-fg-seat-owner],[data-player-id]';
  const excluded=mode=>typeof mode!=='string'||!mode||mode.toLowerCase().startsWith('lantern');
  const cleanText=s=>String(s||'').trim().replace(/^[▸◆◀\s]+/,'').trim();
  const begins=(text,name)=>{const s=cleanText(text);return !!name&&(s===name||s.startsWith(name+' ')||s.startsWith(name+'·')||s.startsWith(name+'('));};
  function actorFor(state,owners,hostDisconnected=false){
    if(!state||state.status!=='playing'||excluded(state.mode)||hostDisconnected)return null;
    if(state.mode==='sushigo'||(state.mode==='hearts'&&state.hearts?.passing))return null;
    // Take 5 normally chooses simultaneously, but its compulsory row choice
    // has a verified unique actor. Host raw phase and guest prompt differ.
    if(state.mode==='takefive'){
      const phase=state.family?.phase;
      return typeof phase==='string'&&(phase==='Choose a row'||phase.startsWith('Choose a row for '))?state.players?.[state.turnIndex]||null:null;
    }
    if(state.mode==='ratatatcat'&&(state.family?.phase==='Opening peek'||state.family?.phase==='Remember your outside cards'||state.family?.phase==='Waiting for peeks'))return null;
    const ids=[...new Set(owners.map(String))];
    if(ids.length!==1)return null;
    return state.players?.find(p=>String(p.id)===ids[0])||null;
  }
  function localText(text,name){
    const s=String(text||'').trim();
    if(/^Your turn(?:$|[! .·:—])/i.test(s))return s.replace(/^Your turn!/i,'Your turn');
    if(/^It[’']s your turn!?$/i.test(s))return 'Your turn';
    if(s==='Waiting for '+name)return s;
    if(s===name||s===name+' (You)'||s===name+' (you)')return 'Your turn';
    for(const person of [name+' (You)',name+' (you)',name]){
      if(s.startsWith(person+' · '))return 'Your turn · '+s.slice(person.length+3);
      if(s.endsWith(' · '+person))return 'Your turn · '+s.slice(0,-person.length-3);
    }
    return s?'Your turn · '+s:'Your turn';
  }
  function opponentText(text,name){
    const s=String(text||'');
    return s.replace(/^Your turn(?=$|[! .·:—])!?/i,name);
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={actorFor,localText,opponentText,begins};return;}
  const screen=document.querySelector(SCREEN);
  if(!screen||typeof renderGameTable!=='function')return;
  const previous=renderGameTable;
  let marked=new Set(), lastStatus=null, originalText='', renderedText='';
  function participant(node,players){
    const owner=node.closest(ownerAttr)||node.querySelector(':scope > '+ownerAttr.split(',').join(',:scope > '));
    const id=owner?.dataset.backOwner??owner?.dataset.fgSeatOwner??owner?.dataset.playerId;
    if(id!=null){const p=players.find(p=>String(p.id)===String(id));if(p)return p;}
    // Legacy status headings may omit owner attributes. Only an unambiguous
    // name among actual players is acceptable, never a positional guess.
    const candidates=[...node.querySelectorAll(LABEL)];
    if(node.matches(LABEL))candidates.unshift(node);
    const people=players.filter(p=>candidates.some(n=>begins(n.textContent,p.name)));
    return people.length===1?people[0]:null;
  }
  function nameNode(node,p){
    const candidates=[...node.querySelectorAll(LABEL)];
    if(node.matches(LABEL))candidates.unshift(node);
    return candidates.find(n=>begins(n.textContent,p.name)&&!n.querySelector('button,input,select,.status-deck,.counted-deck,.studio-pet'))||null;
  }
  function markName(label,who,out){
    if(!label)return;
    // Special/number-card score and normal core name decorations may share a
    // single strong. Split only its direct text into an inline name span;
    // preserve the exact full text, existing strong and drag/event owner.
    // Disc drag relies on leaf children, so do not split those labels.
    const prior=[...label.children].find(c=>c.hasAttribute('data-fg-hotfix-name-fragment')&&c.textContent===who.name);
    if(prior){out.add(prior);return;}
    if(!(label.closest('.disc-player')||label.closest('[data-fg-status-overlay]'))&&label.childElementCount===0&&label.childNodes.length===1&&label.firstChild?.nodeType===3){
      const text=label.textContent,at=text.indexOf(who.name);
      if(at>=0&&text!==who.name&&begins(text,who.name)){
        const fragment=document.createElement('span');fragment.setAttribute('data-fg-hotfix-name-fragment','');fragment.textContent=who.name;
        label.replaceChildren(document.createTextNode(text.slice(0,at)),fragment,document.createTextNode(text.slice(at+who.name.length)));
        out.add(fragment);return;
      }
    }
    out.add(label);
  }
  function visible(el){
    if(!el||el.hidden||!el.getClientRects().length)return false;
    const style=getComputedStyle(el);
    return style.visibility!=='hidden'&&style.display!=='none';
  }
  function statusSlot(el,heading=false){
    if(!visible(el))return null;
    if(!el.childElementCount)return el;
    // A heading can retain its separate action-prompt/controls. Modify only
    // the existing direct textual content, never flatten or replace children.
    if(heading)return [...el.childNodes].find(n=>n.nodeType===3&&n.data?.trim())||null;
    return null;
  }
  function findStatus(actor,isTile){
    if(isTile)return statusSlot(screen.querySelector('.tile-turn-label:not([hidden])'));
    // Some renderers already put the explicit turn cue in the visible dock
    // heading (Yahtzee). Keep that cue as the sole target rather than
    // repeating it inside the distinct action-prompt child.
    for(const heading of screen.querySelectorAll('#card-hand-dock .stable-card-panel>h3,#card-hand-dock>.castle-panel>h3')){
      const slot=statusSlot(heading,true);
      if(slot&&/^(?:Your turn(?:$|[! .·:—])|It[’']s your turn!?$)/i.test(String(valueOf(slot)||'').trim()))return slot;
    }
    // The shared banner is deliberately hidden when a visible action-prompt
    // exists. Choose exactly ONE existing visible slot. No new banners.
    const main=statusSlot(screen.querySelector('#turn-status-text'));
    if(main)return main;
    for(const sel of ['#card-hand-dock .action-prompt','#card-hand-dock .stable-card-panel>h3','#card-hand-dock>.castle-panel>h3','.cp-dock .cp-wait','.at-side>strong']){
      for(const el of screen.querySelectorAll(sel)){
        if(sel.includes('>h3')&&actor&&!begins(el.textContent,actor.name)&&!el.textContent.endsWith(' · '+actor.name)&&!/^(?:Your (?:turn|hand|rack)|Waiting for )/i.test(el.textContent.trim()))continue;
        const target=statusSlot(el,sel.includes('>h3'));if(target)return target;
      }
    }
    return null;
  }
  const valueOf=node=>node?.nodeType===3?node.data:node?.textContent;
  function setValue(node,value){if(node.nodeType===3)node.data=value;else node.textContent=value;}
  function restoreStatus(){
    if(lastStatus&&valueOf(lastStatus)===renderedText&&renderedText!==originalText)setValue(lastStatus,originalText);
    lastStatus=null;originalText='';renderedText='';
  }
  function updateStatus(actor,local,isTile){
    // Tile placement owns a live hint text node and selection guidance.
    // Keep that node untouched; it already has a dedicated visible turn label.
    const target=findStatus(actor,isTile);
    if(lastStatus&&lastStatus!==target)restoreStatus();
    if(!target){lastStatus=null;return;}
    if(target!==lastStatus||valueOf(target)!==renderedText){originalText=valueOf(target);lastStatus=target;}
    const value=isTile?((actor&&String(actor.id)===String(local))||/^It[’']s your turn!?$/i.test(originalText)?localText(originalText,actor?.name||''):originalText):actor?(String(actor.id)===String(local)?localText(originalText,actor.name):opponentText(originalText,actor.name)):originalText;
    renderedText=value;
    if(valueOf(target)!==value)setValue(target,value);
  }
  function sync(){
    const state=typeof gameState==='undefined'?null:gameState;
    const local=typeof myPlayerId==='undefined'?null:myPlayerId;
    const disconnected=typeof isHostDisconnected!=='undefined'&&isHostDisconnected;
    const live=state?.status==='playing'&&!screen.hidden&&!screen.classList.contains('hidden')&&!excluded(state.mode);
    const players=state?.players||[],seats=live?[...screen.querySelectorAll(ACTIVE)].filter(visible):[];
    const pairs=seats.map(node=>({node,p:participant(node,players)})).filter(x=>x.p);
    const actor=live?actorFor(state,pairs.map(x=>x.p.id),disconnected):null;
    const next=new Set();
    if(actor){
      const matching=pairs.filter(x=>String(x.p.id)===String(actor.id)).map(x=>x.node);
      // Take 5 compulsory row-choice has no active marker by renderer design.
      if(!matching.length&&state.mode==='takefive')matching.push(...[...screen.querySelectorAll('.special-seat[data-back-owner]')].filter(n=>n.dataset.backOwner===String(actor.id)));
      for(const seat of matching){
        const box=seat.closest(SEAT)||seat;markName(nameNode(box,actor),actor,next);
      }
      // Desktop drag portals copy computed text styles and strip data attrs.
      // Match the active actor's existing owner-keyed clone without changing
      // portal position, hit targets, or drag lifecycle.
      for(const overlay of document.querySelectorAll('[data-fg-status-overlay]')){
        if(!overlay.getAttribute('data-fg-status-overlay').endsWith('/'+String(actor.id)))continue;
        for(const ghost of overlay.querySelectorAll('[data-fg-status-ghost]')){
          const visual=ghost.firstElementChild;
          if(!visual||!begins(visual.textContent,actor.name))continue;
          const exact=[...visual.querySelectorAll('span')].find(n=>n.textContent===actor.name);
          if(exact)next.add(exact);else markName(visual,actor,next);
        }
      }
    }
    for(const node of marked)if(!next.has(node))node.removeAttribute(MARK);
    for(const node of next)if(!node.hasAttribute(MARK))node.setAttribute(MARK,'');
    marked=next;
    if(live)updateStatus(actor,local,screen.dataset.pieceType==='tile');
    else restoreStatus();
  }
  renderGameTable=function(...args){
    restoreStatus();
    const result=previous.apply(this,args);sync();return result;
  };
  // Source markers and status drag clones may settle after the renderer.
  // Coalesce microtasks; our own marker changes are deliberately not watched.
  let pending=false;
  function schedule(){if(pending)return;pending=true;queueMicrotask(()=>{pending=false;sync();});}
  window.addEventListener('resize',schedule);
  new MutationObserver(schedule).observe(screen,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-current','data-piece-type','data-fg-status-current']});
  new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('[data-fg-status-overlay],[data-fg-status-ghost]')||n.querySelector('[data-fg-status-overlay]')))))schedule();}).observe(document.body,{childList:true,subtree:true});
  sync();
})();
