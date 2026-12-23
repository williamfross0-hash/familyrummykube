// Local presentation only. Drag the status display by its text; never send a
// game action or change the seat/turn order. Positions survive ordinary renders.
(() => {
  const screen=document.getElementById('screen-game');
  if(!screen)return;
  const selector='.castle-seat-header,.table-seat,.fg-table-seat:not(:has(> .at-seat-status)),.at-seat-status,.skipbo-seat,.hearts-seat,.uno-seat,.special-seat:not(:has(> .special-seat-status)),.special-seat-status,.poker-seat,.extra-seat,.cp-seat,.disc-player,.candy-seat,.estate-player,.y-seat,.at-seats > [data-back-owner],.word-seat-summary,.castle-panel[data-back-owner] > h3';
  const nameSelector='.table-seat-name,.fg-seat-name,.castle-seat-header h3,.player-status-header strong,h3,strong,small,.fg-seat-detail,.fg-cash-total,.nn-stats';
  const inactiveSelector='button,input,select,textarea,a,summary,[role="button"],[role="img"],.counted-deck,.counted-pile,.studio-pet,.seat-portrait,[data-fg-drag],.castle-card,.rummy-tile,.fg-bill-tray,.word-rack-backs,.domino-count,.status-deck,.skipbo-pile,.skipbo-discards,.skipbo-stock-stack,.table-seat-card,.table-pile-back,.tile-deck,.skipbo-card,.uno-card';
  const positions=new Map();
  let scope='',gesture=null,frame=0,blocked=null;
  const desktop=()=>innerWidth>=1024&&matchMedia('(pointer:fine)').matches;
  const alive=()=>!screen.hidden&&!screen.classList.contains('hidden')&&screen.getBoundingClientRect().width>0&&typeof gameState!=='undefined'&&!!gameState&&gameState.status==='playing';
  const style=document.createElement('style');
  style.textContent=`
    #screen-game#screen-game :is(.at-seats > [data-back-owner],.word-seat-summary,
      #meld-status-banner,#meld-progress-pill,.tile-turn-label,.action-prompt){
      background:transparent!important;border-color:transparent!important;outline:none!important;box-shadow:none!important;
    }
    #screen-game :is(#meld-progress-pill,#turn-status-text,.tile-turn-label,.action-prompt){
      text-shadow:0 1px 2px #000,0 0 3px #000;
    }
    #screen-game#screen-game .at-seats > [data-fg-status-current]{
      color:#fff33c!important;font-weight:700!important;text-shadow:0 1px 2px #000,0 0 3px #000!important;
    }
    @media(min-width:1024px) and (pointer:fine) {
      #screen-game [data-fg-status-handle]{cursor:grab;user-select:none;touch-action:none}
      #screen-game [data-fg-status-handle]:active{cursor:grabbing}
      /* Castle reserves a full grid column for the card stacks, not for the
         little name/count overlay. Fit the header to the visible content. */
      #screen-game#screen-game .castle-seat-header{
        width:max-content!important;max-width:100%!important;
        align-self:flex-start!important;justify-self:start!important;
      }
      #screen-game#screen-game [data-fg-status-free]{
        position:relative!important;translate:var(--fg-status-x,0px) var(--fg-status-y,0px)!important;
        z-index:65!important;overflow:visible!important;pointer-events:none!important;
      }
      /* The hidden container must not cover or swallow clicks on the table.
         Visible text handles and actual in-seat controls remain interactive. */
      #screen-game#screen-game [data-fg-status-free] :is([data-fg-status-handle],
        button,input,select,textarea,a,summary,[role="button"],[data-fg-drag],
        .studio-pet,.seat-portrait,.counted-deck){
        pointer-events:auto!important;
      }
      #screen-game#screen-game [data-fg-status-free][data-fg-status-handle]{
        pointer-events:auto!important;
      }
      /* Do not clip a moved status at its old roster/table/dock bounds. */
      #screen-game#screen-game [data-fg-status-path],
      #screen-game#screen-game:has([data-fg-status-free]) :is(#tabletop-area,#card-hand-dock,#rack-area) {
        overflow:visible!important;z-index:auto!important;
      }
      /* Keep an independently translated status visible above sibling board
         cells even when its original slot/rail establishes a stacking context. */
      #screen-game#screen-game .fg-board-table :is(.fg-seats-left,.fg-table-seat)[data-fg-status-path] {
        z-index:65!important;
      }
    }
  `;document.head.append(style);
  function seats(){
    // Castle's status header is independent of its actual face-up/down stacks.
    // Board-game disc-player entries nested in a standard seat move as one.
    return [...screen.querySelectorAll(selector)].filter(n=>!n.parentElement?.closest(selector)&&!n.closest('#player-rack'));
  }
  function key(node){
    const owner=node.closest('[data-back-owner],[data-fg-seat-owner],[data-player-id],[data-seat]')||node.querySelector('[data-back-owner],[data-fg-seat-owner],[data-player-id]');
    const id=owner?.dataset.backOwner??owner?.dataset.fgSeatOwner??owner?.dataset.playerId??owner?.dataset.seat;
    const kind=selector.split(',').find(s=>node.matches(s));
    if(id!=null&&id!=='')return kind+'/'+id;
    const name=node.querySelector('.table-seat-name,.fg-seat-name strong,h3,strong')?.textContent.trim()||'';
    // Prefer a unique player match on legacy markup whose name also contains
    // a changing turn marker or score. Fall back to the renderer's stable ordinal.
    const clean=name.replace(/^[▸◆◀\s]+/,'').trim();
    const candidates=(gameState.players||[]).filter(p=>p.name&&(clean===p.name||clean.startsWith(p.name+' ')||clean.startsWith(p.name+'·')));
    if(candidates.length===1&&candidates[0].id!=null)return kind+'/'+candidates[0].id;
    return kind+'/ordinal/'+seats().filter(n=>n.matches(kind)).indexOf(node);
  }
  function bounds(){
    const r=screen.getBoundingClientRect();
    return {left:Math.max(0,r.left),top:Math.max(0,r.top),right:Math.min(innerWidth,r.right),bottom:Math.min(innerHeight,r.bottom)};
  }
  function clamp(v,min,max){return Math.max(min,Math.min(Math.max(min,max),v))}
  function movingParts(node){
    // A shared board seat is a full-height layout slot. Its money, concealed
    // word tiles and studio mascot are physical artifacts, not status text.
    // Keep its established grid/flex positions; translate the text groups as
    // one logical display without reparenting any grid cells or art.
    if(!node.matches('.fg-table-seat')||!node.closest('.fg-board-table')){
      // Core card/tile seat renderers can nest their actual hand stacks in
      // the status header; Skip-Bo also nests playable discard/stock piles.
      // Move recognized text labels only, descending into that header (never
      // into any physical pile). Leave the layout and click targets in place.
      if(node.matches('.table-seat,.skipbo-seat,.uno-seat,.poker-seat')&&
        node.querySelector('.counted-deck,.counted-pile,.status-deck,.table-seat-card,.table-pile-back,.tile-deck,.skipbo-pile,.skipbo-discards,.skipbo-stock-stack,.castle-card,.skipbo-card,.uno-card,.domino-count,.domino-piece,.rummy-tile')){
        const labels=[];
        function collect(parent){
          for(const child of parent.children){
            if(child.matches(inactiveSelector))continue;
            if(child.matches('.player-status-header,.table-seat-name')&&child.querySelector(inactiveSelector)){collect(child);continue;}
            if(child.matches(nameSelector)&&!child.querySelector(inactiveSelector))labels.push(child);
            else if(child.matches('.player-status-header'))collect(child);
          }
        }
        collect(node);
        return labels;
      }
      // Legacy card and domino seats also combine physical counted stacks
      // with status text. Their groups use the same independent motion.
      const row=node.matches('.extra-seat,.hearts-seat')?node:
        node.matches('.fg-table-seat')?Array.from(node.children).find(n=>n.matches('.extra-seat')):null;
      if(!row||!row.querySelector('.counted-deck,.counted-pile,.domino-count,.status-deck'))return [node];
      const labels=Array.from(row.children).filter(n=>n.matches('strong,small,.nn-stats,.player-status-header,.table-seat-name')&&
        !n.querySelector('.counted-deck,.counted-pile,.domino-count,.status-deck,.castle-card,.domino-piece'));
      return labels.length?labels:[node];
    }
    const parts=[];
    for(const child of node.children){
      if(child.matches('.fg-seat-name,.fg-seat-detail,.fg-cash-total,.disc-player,.candy-seat'))parts.push(child);
      else if(child.matches('.word-seat-summary,.extra-seat'))for(const item of child.children)if(item.matches('strong,small,.nn-stats'))parts.push(item);
    }
    return parts;
  }
  function groupRect(parts){
    const boxes=parts.map(n=>n.getBoundingClientRect()).filter(r=>r.width&&r.height);
    if(!boxes.length)return null;
    const left=Math.min(...boxes.map(r=>r.left)),top=Math.min(...boxes.map(r=>r.top));
    const right=Math.max(...boxes.map(r=>r.right)),bottom=Math.max(...boxes.map(r=>r.bottom));
    return {left,top,right,bottom,width:right-left,height:bottom-top};
  }
  function clearPosition(node){
    for(const part of movingParts(node)){
      part.removeAttribute('data-fg-status-free');
      part.style.removeProperty('--fg-status-x');part.style.removeProperty('--fg-status-y');
    }
  }
  function refreshScope(){
    const next=alive()?[gameState.code,gameState.mode,gameState.family?.id].join('/'):'';
    if(next!==scope){positions.clear();scope=next;gesture=null;}
    return !!next;
  }
  function apply(node,point,b){
    clearPosition(node);
    const parts=movingParts(node),r=groupRect(parts);
    if(!r)return;
    const x=b.left+point.x*Math.max(0,b.right-b.left-r.width);
    const y=b.top+point.y*Math.max(0,b.bottom-b.top-r.height);
    for(const part of parts){
      const box=part.getBoundingClientRect();
      if(!box.width||!box.height)continue;
      const zoom=part.currentCSSZoom||box.width/Math.max(1,part.offsetWidth)||1;
      part.style.setProperty('--fg-status-x',(x-r.left)/zoom+'px');
      part.style.setProperty('--fg-status-y',(y-r.top)/zoom+'px');
      part.setAttribute('data-fg-status-free','');
    }
  }
  function paths(){
    for(const n of screen.querySelectorAll('[data-fg-status-path]'))n.removeAttribute('data-fg-status-path');
    for(const node of screen.querySelectorAll('[data-fg-status-free]')){
      for(let p=node.parentElement;p&&p!==screen;p=p.parentElement)p.setAttribute('data-fg-status-path','');
    }
  }
  function handle(node){
    // Atelier's renderer puts a compact label into a full-height shared board
    // slot. Move only the text/score/role row, not its invisible seat rectangle.
    if(node.matches('.at-seat-status')){
      const name=node.querySelector('.at-seat-name');
      if(name?.textContent.trim())name.setAttribute('data-fg-status-handle','');
      return;
    }
    if(node.matches('.at-seats > [data-back-owner],.castle-panel[data-back-owner] > h3')&&node.textContent.trim())node.setAttribute('data-fg-status-handle','');
    for(const el of node.querySelectorAll(nameSelector)){
      if(el.closest(inactiveSelector)||el.closest(selector)!==node&&el.closest('.fg-table-seat')!==node)continue;
      if(!movingParts(node).some(part=>part.contains(el)))continue;
      // Mark actual text only; cards, decks and mascot gestures are independent.
      if(el.textContent.trim())el.setAttribute('data-fg-status-handle','');
    }
  }
  function restore(){
    frame=0;
    const inGame=refreshScope(),active=inGame&&desktop(),b=bounds();
    for(const node of seats()){
      if(active)handle(node);
      if(node.matches('.at-seats > [data-back-owner]')&&alive()){
        const who=(gameState.players||[]).find(p=>String(p.id)===node.dataset.backOwner);
        const actor=node.closest('.at-side')?.querySelector(':scope > strong')?.textContent.trim();
        const current=who&&(actor?actor===who.name||actor.startsWith(who.name+' ·'):gameState.players[gameState.turnIndex]===who);
        if(current)node.setAttribute('data-fg-status-current','');else node.removeAttribute('data-fg-status-current');
      }
      const point=active?positions.get(key(node)):null;
      if(point)apply(node,point,b);else clearPosition(node);
    }
    paths();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(restore)}
  new MutationObserver(schedule).observe(screen,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','aria-current']});
  window.addEventListener('resize',schedule);
  if(typeof ResizeObserver!=='undefined'){
    const resize=new ResizeObserver(schedule);
    for(const node of [screen,document.getElementById('table-seats'),document.getElementById('rack-area'),document.getElementById('tabletop-area')])if(node)resize.observe(node);
  }
  document.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!desktop()||!refreshScope()||e.target.closest(inactiveSelector))return;
    const text=e.target.closest('[data-fg-status-handle]');
    if(!text)return;
    const node=seats().find(n=>n.contains(text));
    if(!node)return;
    const r=groupRect(movingParts(node));if(!r)return;
    gesture={id:e.pointerId,key:key(node),scope,x:e.clientX,y:e.clientY,offsetX:e.clientX-r.left,offsetY:e.clientY-r.top,moved:false,original:positions.get(key(node))};
    // No competing table-group drag should start from the name text.
    e.stopPropagation();
  },true);
  document.addEventListener('pointermove',e=>{
    const g=gesture;if(!g||g.id!==e.pointerId||g.scope!==scope||!alive())return;
    if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<6)return;
    const node=seats().find(n=>key(n)===g.key);if(!node)return;
    g.moved=true;e.preventDefault();
    const r=groupRect(movingParts(node)),b=bounds();if(!r)return;
    const maxX=Math.max(0,b.right-b.left-r.width),maxY=Math.max(0,b.bottom-b.top-r.height);
    const x=clamp(e.clientX-g.offsetX-b.left,0,maxX),y=clamp(e.clientY-g.offsetY-b.top,0,maxY);
    const point={x:x/Math.max(1,maxX),y:y/Math.max(1,maxY)};
    positions.set(g.key,point);apply(node,point,b);paths();
  },{capture:true,passive:false});
  document.addEventListener('pointerup',e=>{
    const g=gesture;if(!g||g.id!==e.pointerId)return;
    if(g.moved){e.preventDefault();blocked={x:e.clientX,y:e.clientY,until:performance.now()+400};}
    gesture=null;
  },true);
  function cancel(){
    const g=gesture;gesture=null;
    if(!g||!g.moved)return;
    if(g.original)positions.set(g.key,g.original);else positions.delete(g.key);
    schedule();
  }
  document.addEventListener('pointercancel',cancel,true);
  window.addEventListener('blur',cancel);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cancel()});
  document.addEventListener('click',e=>{
    if(blocked&&e.detail&&performance.now()<blocked.until&&Math.hypot(e.clientX-blocked.x,e.clientY-blocked.y)<20){
      e.preventDefault();e.stopImmediatePropagation();blocked=null;
    }
  },true);
  schedule();
})();
