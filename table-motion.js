// A local presentation layer. Only the visible player's rendered pieces are used.
(() => {
  if (!Element.prototype.animate) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const style = document.createElement('style');
  style.textContent = `
    [data-incoming] { opacity:0!important; pointer-events:none!important }
    .deal-flight { position:fixed; z-index:5000; pointer-events:none!important;
      transform-origin:70% 72%; perspective:750px }
    .deal-flight * { pointer-events:none!important }
    .deal-token { display:inline-block }
    .deal-flight .deal-token { display:grid; place-items:center; background:ivory;
      color:#17202b; border-radius:5px; font:bold 16px system-ui }
  `;
  document.head.append(style);
  const selector = [
    '.castle-card:not(.reserved-card,.sol-stock)', '.uno-card','.skipbo-card:not(.empty)',
    '.special-face','.table-seat-card','.domino-piece','.word-tile','.rummy-tile',
    '.deal-token','.memory-piece','.num-card','.candy-card','.deal-stack'
  ].join(',');
  const index = el => Array.prototype.indexOf.call(el.parentNode.children,el);
  // A sorted hand is a multiset. Table piles, seats and individual board cells
  // are distinct destinations even when two packs contain the same rank.
  function zone(el) {
    if (el.closest('.number-rack') && gameState.mode==='ratatatcat') return 'slot/'+index(el);
    if (el.closest('#card-hand-dock,#player-rack')) return 'hand';
    if (el.closest('#board-sets-container')) return 'sets';
    const cell=el.closest('.word-cell,.extra-cell,.sol-lane,.castle-stack,.skipbo-pile,.sleeping-grid,.family-grid');
    const seat=el.closest('.hearts-seat,.special-seat,.skipbo-seat,.castle-panel');
    if (el.closest('.live-play') && !el.closest('.hearts-seat')) return 'plays';
    const row=el.closest('.bull-row,.castle-row,.labeled-hand,.casino-hand,.castle-discard-history,.live-play,.skipbo-stock-stack');
    return [seat && index(seat), row?.classList[0], row && index(row),
      cell?.classList[0],cell && index(cell),el.dataset.zone,el.dataset.pile,
      el.closest('.sleeping-grid,.family-grid') && index(el)].join('/');
  }
  function identity(el) {
    const d=el.dataset;
    if(d.memoryCard!==undefined)return 'memory/'+d.memoryCard;
    if (el.matches('.counted-deck,.back,.table-seat-card')) return 'back';
    return d.piece || (d.rank && d.rank+d.suit) || d.value ||
      el.getAttribute('aria-label') || el.textContent;
  }
  // A few games print public card ranks inline. Identify only exact standard
  // card labels for face-up desktop styling; keep compact phone labels and
  // non-card tokens (dominoes, Sevens ranges, scores) untouched.
  function markPlays(root,mode) {
    const cells=root.querySelectorAll('.extra-board:not(.sequence-layout) .extra-cell');
    if(mode==='war' || mode==='slapjack') {
      for(const deck of root.querySelectorAll('.hearts-seat .counted-deck:not(.empty)'))
        deck.classList.add('deal-stack');
    }
    if(mode==='concentration') {
      for(const c of cells) if(c.dataset.memoryState!=='collected') c.classList.add('memory-piece');
    }
    for(const el of root.querySelectorAll('.live-play,.extra-board:not(.sequence-layout) .extra-cell')) {
      if(el.children.length || el.classList.contains('memory-piece')) continue;
      const pattern=mode==='mexicantrain' ? /\d+│\d+/g :
        mode==='sevens' ? /[♣♦♥♠] (?:10|[2-9JQKA]) – (?:10|[2-9JQKA])/g :
        /(?:10|[2-9JQKA])[♣♦♥♠]|Joker/g;
      const s=el.textContent;
      let last=0;
      for(const m of s.matchAll(pattern)){
        if(last===0) el.replaceChildren();
        const token=document.createElement('span');
        token.className='deal-token';
        token.textContent=m[0];
        const face=m[0].match(/^(10|[2-9JQKA])([♣♦♥♠])$/);
        if (face || m[0]==='Joker') {
          token.dataset.publicCard='true';
          token.dataset.cardRank=face?face[1]:'JOKER';
          token.dataset.cardSuit=face?face[2]:'★';
          token.dataset.cardInk=face&&/[♥♦]/.test(face[2])?'red':'black';
          token.setAttribute('role','img');
          token.setAttribute('aria-label',m[0]);
        }
        el.append(s.slice(last,m.index),token);
        last=m.index+m[0].length;
      }
      if(last) el.append(s.slice(last));
    }
  }

  let hand='', previous=new Set(), pending=new Map(), queue=[], active=null;
  function clear() {
    if(active) {
      active.animation.onfinish=null;
      active.animation.cancel();
      active.flight.remove();
      active=null;
    }
    for(const el of pending.values()) el.removeAttribute('data-incoming');
    pending.clear();
    queue=[];
  }
  function reset(){clear();previous.clear();hand='';}
  // A fixed copy clears overflow-clipped racks without moving the real hit box.
  function flightFor(el,rect,tile) {
    const flight=document.createElement('div'), face=el.cloneNode(true);
    flight.className='deal-flight';
    flight.inert=true;
    flight.setAttribute('aria-hidden','true');
    face.removeAttribute('data-incoming');
    face.removeAttribute('id');
    const small=el.classList.contains('deal-token');
    if(el.matches('.extra-cell.deal-stack')) {
      face.textContent='';
      face.className='castle-card back';
    }
    const w=small?Math.max(rect.width,tile?44:35):rect.width;
    const h=small?Math.max(rect.height,tile?26:48):rect.height;
    const x=rect.left+(rect.width-w)/2, y=rect.top+(rect.height-h)/2;
    flight.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
    const css=getComputedStyle(el);
    if(!small && !el.matches(".extra-cell.deal-stack")) {
      for(const prop of ['display','grid-template-columns','grid-template-rows','align-items','justify-content','place-items','flex-direction',
        'background','border','border-radius','box-shadow','color','font','padding','overflow',
        '--piece-width','--piece-height','--card-back','--tile-bg','--spread-units']) {
        face.style.setProperty(prop,css.getPropertyValue(prop));
      }
    }
    face.style.cssText+=';position:relative!important;inset:auto!important;margin:0!important;transform:none!important;box-sizing:border-box;width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;opacity:1!important';
    flight.append(face);
    document.body.append(flight);
    const dx=innerWidth-w*.55-x, dy=innerHeight-h*.55-y;
    const pose=(p,lift,roll,flip,scale)=>({
      transform:'translate3d('+dx*p+'px,'+(dy*p-lift)+'px,0) perspective(750px) rotateZ('+roll+'deg) rotateY('+flip+'deg) scale('+scale+')',
      filter:'drop-shadow(0 '+(2+lift*.23)+'px '+(2+lift*.14)+'px #0005)'
    });
    const arc=Math.min(76,Math.hypot(dx,dy)*.12);
    const frames=tile ? [pose(1,0,0,0,1),pose(0,0,0,0,1)] :
      [pose(1,0,32,-78,.86),pose(.64,arc*.9,-13,-38,1.06),
       pose(.31,arc,-16,14,1.1),pose(.08,arc*.42,4,7,1.04),pose(0,0,0,0,1)];
    const animation=flight.animate(frames,{duration:queue.length>7?230:queue.length>1?306:490,
      easing:tile?'cubic-bezier(.18,.65,.28,1)':'cubic-bezier(.22,.44,.36,1)',fill:'forwards'});
    return {flight,animation};
  }
  function next(){
    while(queue.length){
      const key=queue.shift(), el=pending.get(key);
      if(!el) continue;
      const rect=el.getBoundingClientRect();
      if(!rect.width || !rect.height || rect.bottom<=0 || rect.top>=innerHeight ||
         rect.right<=0 || rect.left>=innerWidth || getComputedStyle(el).visibility==='hidden'){
        el.removeAttribute('data-incoming');pending.delete(key);continue;
      }
      const tile=el.matches('.rummy-tile,.word-tile,.domino-piece') || gameState.mode==='mexicantrain';
      active={key,...flightFor(el,rect,tile)};
      const running=active;
      active.animation.onfinish=()=>{
        if(active!==running)return;
        pending.get(key)?.removeAttribute('data-incoming');
        pending.delete(key);
        active.flight.remove();
        active=null;
        next();
      };
      return;
    }
  }
  function sync(root) {
    if(!gameState)return reset();
    const stamp=[gameState.code,gameState.mode,gameState.roundNumber].join('/');
    if(hand!==stamp){reset();hand=stamp;}
    markPlays(root,gameState.mode);
    const seen=new Map(), current=new Map(), placedTiles=new Set();
    const directTileMode=['classic','twist','tournament','megawrap'].includes(gameState.mode);
    const anchoredSets=directTileMode?new Set(gameState.board.filter(set=>set.tilePosition).map(set=>String(set.uid))):null;
    for(const el of root.querySelectorAll(selector)){
      if(root.id==='screen-game' && root.dataset.pieceType!=='tile' && el.closest('#board-sets-container,#player-rack'))continue;
      if(el.closest('.skipbo-history-detail,.skipbo-last,.result-detail,.shop-preview') || el.style.visibility==='hidden')continue;
      const piece=el.classList.contains('rummy-tile')&&el.dataset.piece;
      const directTile=anchoredSets&&piece&&el.closest('#board-sets-container,#player-rack');
      const [uid,placedId]=directTile?piece.split('/'):['',null];
      // A drag or rejoin moves an existing tile. Do not replay the deal or
      // suppress its hit box while the player is editing the next tile.
      const id=directTile?'tile/'+(placedId||piece):zone(el)+'/'+identity(el), n=seen.get(id)||0;
      if(placedId&&anchoredSets.has(uid))placedTiles.add(id+'#'+n);
      seen.set(id,n+1);
      current.set(id+'#'+n,el);
    }
    if(reduced.matches || document.hidden){clear();previous=new Set(current.keys());return;}
    for(const [key,old] of pending){
      old.removeAttribute('data-incoming');
      if(!current.has(key)) pending.delete(key);
    }
    if(active && !pending.has(active.key)){
      active.animation.onfinish=null;active.animation.cancel();active.flight.remove();active=null;
    }
    queue=queue.filter(k=>pending.has(k));
    for(const [key,el] of current){
      if(placedTiles.has(key)&&!pending.has(key))continue;
      if(!previous.has(key))queue.push(key);
      else if(!pending.has(key))continue;
      pending.set(key,el);
      el.setAttribute('data-incoming','');
    }
    previous=new Set(current.keys());
    if(!active && queue.length) requestAnimationFrame(()=>{if(!active) next();});
  }
  const render=renderGameTable;
  renderGameTable=function(...args){
    render.apply(this,args);
    sync($('screen-game'));
  };
  const show=showScreen;
  showScreen=function(id){
    if(id!=='screen-game')reset();
    return show(id);
  };
  window.addEventListener('DOMContentLoaded',()=>{
    const solo=$('screen-solitaire');
    if(solo) new MutationObserver(()=>{
      if(solo.hidden)return;
      if(solo.querySelector('.sol-status').textContent.startsWith('New deal.'))reset();
      sync(solo);
    })
      .observe(solo.querySelector('.sol-piles'),{childList:true});
  });

  // A player can grab an incoming rack tile at its destination. Complete
  // that visual arrival without cancelling the other tiles still in flight.
  window.FGDealMotion={
    finishRackArrival(tile){
      if(!tile.matches('#player-rack .rummy-tile[data-incoming]'))return false;
      const entry=[...pending].find(([,el])=>el===tile);
      if(!entry)return false;
      const [key]=entry;
      pending.delete(key);
      tile.removeAttribute('data-incoming');
      if(active?.key===key){
        active.animation.onfinish=null;
        active.animation.cancel();
        active.flight.remove();
        active=null;
        next();
      }
      return true;
    }
  };
  document.addEventListener('visibilitychange',clear);
  window.addEventListener('resize',clear);
  reduced.addEventListener('change',clear);
})();
