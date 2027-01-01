// Local presentation only. Drag the status display without sending a
// game action or change the seat/turn order. Positions survive ordinary renders.
(() => {
  const screen=document.getElementById('screen-game');
  if(!screen)return;
  const selector='.castle-seat-header,.table-seat,.fg-table-seat:not(:has(> .at-seat-status)),.at-seat-status,.skipbo-seat,.hearts-seat,.uno-seat,.special-seat:not(:has(> .special-seat-status)),.special-seat-status,.poker-seat,.extra-seat,.cp-seat,.disc-player,.candy-seat,.estate-player,.y-seat,.at-seats > [data-back-owner],.word-seat-summary,.castle-panel[data-back-owner] > h3';
  const nameSelector='.table-seat-name,.fg-seat-name,.castle-seat-header h3,.player-status-header strong,h3,strong,small,.fg-seat-detail,.fg-cash-total,.nn-stats';
  const inactiveSelector='button,input,select,textarea,a,summary,[role="button"],[role="img"],.counted-deck,.counted-pile,.studio-pet,.seat-portrait,[data-fg-drag],.castle-card,.rummy-tile,.fg-bill-tray,.word-rack-backs,.domino-count,.status-deck,.skipbo-pile,.skipbo-discards,.skipbo-stock-stack,.table-seat-card,.table-pile-back,.tile-deck,.skipbo-card,.uno-card';
  const positions=new Map(),floating=new Map();
  let scope='',gesture=null,frame=0,blocked=null;
  const desktop=()=>innerWidth>=1024&&matchMedia('(pointer:fine)').matches;
  const rummyModes=new Set(['classic','twist','tournament','megawrap']);
  const rummyView=()=>screen.dataset?.pieceType==='tile'&&rummyModes.has(gameState?.mode);
  const tileSeat=node=>node.matches('.table-seat')&&rummyView();
  const tileHeader=node=>tileSeat(node)?node.querySelector(':scope > .player-status-header:has(.table-seat-name):has(.status-deck.tile-deck)'):null;
  const canDrag=()=>desktop()||rummyView();
  const tileHandle=target=>rummyView()&&screen.contains(target)&&
    target.closest('[data-fg-rummy-status] :is(.table-seat-name,.status-deck.tile-deck)');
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
    #screen-game#screen-game:not([data-fg-turn-ready]) .at-seats > [data-fg-status-current]{
      color:#fff33c!important;font-weight:700!important;text-shadow:0 1px 2px #000,0 0 3px #000!important;
    }
    #screen-game [data-fg-rummy-status]>:is(.table-seat-name,.status-deck.tile-deck),
    #screen-game [data-fg-rummy-status] .status-deck.tile-deck *{
      cursor:grab;user-select:none;touch-action:none;pointer-events:auto;
    }
    #screen-game#screen-game [data-fg-rummy-status][data-fg-status-free]{
      position:relative!important;
      translate:var(--fg-status-x,0px) var(--fg-status-y,0px)!important;
      z-index:65;overflow:visible;pointer-events:none;
    }
    #screen-game#screen-game[data-piece-type="tile"] #table-seats[data-fg-status-path]{
      overflow:visible;
    }
    #screen-game #table-seats .table-seat:has([data-fg-rummy-status][data-fg-status-free]){
      z-index:65;
    }
    @media(min-width:1024px) and (pointer:fine) {
      #screen-game [data-fg-status-handle]{cursor:grab;user-select:none;touch-action:none}
      #screen-game [data-fg-status-handle]:active{cursor:grabbing}
      /* Cash and number-card seats use a visual-only portal. The source text
         retains its exact grid/flex intrinsic metrics; clipping, scrollbars
         and the physical board/card slots stay entirely untouched. */
      #screen-game [data-fg-status-source]{opacity:0!important;pointer-events:none!important}
      [data-fg-status-ghost]{cursor:grab;user-select:none;touch-action:none}
      [data-fg-status-ghost]:active{cursor:grabbing}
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
      /* A Skip-Bo seat name is ordinarily a full-width block. Restrict
         its actual drag surface to the text, not the transparent row. */
      #screen-game.skipbo-game .skipbo-seat > strong[data-fg-status-handle]{
        width:max-content;max-width:100%;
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
    const r=(rummyView()?screen.querySelector('#tabletop-area'):screen).getBoundingClientRect();
    return {left:Math.max(0,r.left),top:Math.max(0,r.top),right:Math.min(innerWidth,r.right),bottom:Math.min(innerHeight,r.bottom)};
  }
  function clamp(v,min,max){return Math.max(min,Math.min(Math.max(min,max),v))}
  // Hearts renders the name beside a physical status-deck, then separate
  // textual phase and score siblings. The live-play cell can also hold
  // physical card artwork before the trick layout moves it to the table.
  function heartsParts(row){
    const parts=[];
    for(const child of row.children){
      if(child.matches('.player-status-header')){
        for(const item of child.children)
          if(item.matches('strong,.table-seat-name')&&!item.querySelector(inactiveSelector))parts.push(item);
      }else if(child.matches('strong,small,.table-seat-name')&&!child.querySelector(inactiveSelector))parts.push(child);
      else if(child.matches('.live-play')&&!child.childElementCount)parts.push(child);
    }
    return parts;
  }
  // Strategy and disc-game rows include a physical piece/colour indicator.
  // Select only the name and plain textual turn/count span(s).
  function discParts(row){
    return [...row.children].filter(n=>n.matches('strong,span')&&
      !n.matches('.strategy-artwork,.disc-piece,.fg-cutout')&&
      !n.matches(inactiveSelector)&&!n.childElementCount&&n.getAttribute('aria-hidden')!=='true');
  }
  function portalParts(node){
    if(!document.body||typeof getComputedStyle!=='function')return null;
    let textParts=null;
    if(node.matches('.hearts-seat'))textParts=heartsParts(node);
    const disc=node.matches('.disc-player')?node:[...node.children].find(n=>n.matches('.disc-player'));
    if(disc)textParts=discParts(disc);
    if(gameState?.mode==='uno'&&node.matches('.table-seat,.uno-seat')){
      textParts=[];
      for(const child of node.children){
        if(child.matches('.player-status-header')) {
          for(const item of child.children)if(item.matches('strong,.table-seat-name,small')&&!item.querySelector(inactiveSelector))textParts.push(item);
        }else if(child.matches('strong,.table-seat-name,small')&&!child.querySelector(inactiveSelector))textParts.push(child);
      }
    }
    if(textParts?.length)return textParts;
    if(node.matches('.fg-table-seat')&&node.closest('.fg-board-table')&&node.querySelector('.fg-cash-total')){
      // The heading also holds the physical token and takeover button.
      return [node.querySelector('.fg-seat-name > strong'),node.querySelector('.fg-cash-total'),node.querySelector('.fg-seat-detail')].filter(Boolean);
    }
    const row=node.matches('.extra-seat')?node:node.matches('.fg-table-seat')?node.querySelector('.extra-seat'):null;
    if(row&&row.querySelector('.nn-hand')&&row.querySelector('.nn-name')&&row.querySelector('.nn-stats'))
      return [row.querySelector('.nn-name'),row.querySelector('.nn-stats')];
    return null;
  }
  function removeFloating(id){
    const entry=floating.get(id);if(!entry)return;
    for(const source of entry.parts)source.removeAttribute('data-fg-status-source');
    entry.layer.remove();floating.delete(id);
  }
  function cloneText(source,clone){
    // Computed appearance (including container-query typography) follows the
    // source outside its layout ancestry. No DOM IDs, actions or controls are copied.
    const computed=getComputedStyle(source);
    for(const property of Array.from(computed))clone.style.setProperty(property,computed.getPropertyValue(property));
    for(const attr of [...clone.attributes])if(attr.name!=='style'&&(attr.name==='id'||attr.name.startsWith('data-')||attr.name.startsWith('on')))clone.removeAttribute(attr.name);
    for(let i=0;i<source.children.length;i++)cloneText(source.children[i],clone.children[i]);
  }
  function placeFloating(node,parts,r,x,y){
    const id=key(node);
    let entry=floating.get(id);
    if(entry&&(!entry.parts.every((source,i)=>source===parts[i])))removeFloating(id),entry=null;
    if(!entry){
      const layer=document.createElement('div');
      layer.setAttribute('data-fg-status-overlay',id);layer.setAttribute('aria-hidden','true');
      layer.style.cssText='position:fixed;left:0;top:0;width:0;height:0;z-index:65;pointer-events:none;margin:0;padding:0;border:0;overflow:visible';
      for(const source of parts){
        const box=source.getBoundingClientRect();if(!box.width||!box.height)continue;
        const ghost=document.createElement('div');
        ghost.setAttribute('data-fg-status-ghost','');
        ghost.style.cssText='position:absolute;pointer-events:auto;cursor:grab;user-select:none;touch-action:none;margin:0;padding:0;border:0';
        ghost.style.left=(box.left-r.left)+'px';ghost.style.top=(box.top-r.top)+'px';
        ghost.style.width=box.width+'px';ghost.style.height=box.height+'px';
        const visual=source.cloneNode(true);cloneText(source,visual);
        // CSS zoom belongs to the original game screen; the body portal uses
        // viewport pixels. Apply it once so text and spacing retain visual size.
        const zoom=source.currentCSSZoom||box.width/Math.max(1,source.offsetWidth)||1;
        // Source CSS zoom is supplied natively once, not a transform after layout. Computed logical width and
        // height are copied by cloneText as well as physical size; reset both
        // sets explicitly so they cannot override the portal's content width.
        const rawWidth=box.width/zoom+'px',rawHeight=box.height/zoom+'px';
        Object.assign(visual.style,{position:'absolute',inset:'0 auto auto 0',margin:'0',padding:getComputedStyle(source).padding,
          width:rawWidth,inlineSize:rawWidth,height:rawHeight,blockSize:rawHeight,boxSizing:'border-box',
          minWidth:'0',minInlineSize:'0',minHeight:'0',minBlockSize:'0',maxWidth:'none',maxInlineSize:'none',maxHeight:'none',maxBlockSize:'none',
          zoom:String(zoom),transform:'none',transformOrigin:'top left',translate:'none',rotate:'none',scale:'none',transition:'none',animation:'none',opacity:'1',visibility:'visible',pointerEvents:'none'});
        ghost.append(visual);layer.append(ghost);source.setAttribute('data-fg-status-source','');
      }
      document.body.append(layer);entry={layer,parts};floating.set(id,entry);
    }
    entry.layer.style.transform='translate('+x+'px,'+y+'px)';
  }
  function movingParts(node){
    const header=tileHeader(node);if(header)return [header];
    const portal=portalParts(node);if(portal)return portal;
    if(node.matches('.hearts-seat'))return heartsParts(node);
    if(node.matches('.disc-player'))return discParts(node);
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
      if(child.matches('.fg-seat-name,.fg-seat-detail,.fg-cash-total,.candy-seat'))parts.push(child);
      else if(child.matches('.disc-player'))parts.push(...discParts(child));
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
    const parts=movingParts(node);
    // If a text phase was replaced in-place by rendered card art, discard
    // its old status coordinates on every refresh, including compact view.
    if(node.matches('.hearts-seat'))for(const child of node.children)
      if(child.matches('.live-play')&&child.childElementCount){
        child.removeAttribute('data-fg-status-handle');parts.push(child);
      }
    for(const part of parts){
      part.removeAttribute('data-fg-status-free');
      part.style.removeProperty('--fg-status-x');part.style.removeProperty('--fg-status-y');
    }
  }
  function refreshScope(){
    const next=alive()?[gameState.code,gameState.mode,gameState.family?.id].join('/'):'';
    if(next!==scope){for(const id of [...floating.keys()])removeFloating(id);positions.clear();scope=next;gesture=null;}
    return !!next;
  }
  function apply(node,point,b){
    clearPosition(node);
    const parts=movingParts(node),r=groupRect(parts);
    if(!r)return;
    const x=b.left+point.x*Math.max(0,b.right-b.left-r.width);
    const y=b.top+point.y*Math.max(0,b.bottom-b.top-r.height);
    if(!tileHeader(node)&&portalParts(node)){placeFloating(node,parts,r,x,y);return;}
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
    const header=tileHeader(node);
    if(header){header.setAttribute('data-fg-rummy-status','');return;}
    if(!desktop())return;
    // Atelier's renderer puts a compact label into a full-height shared board
    // slot. Move only the text/score/role row, not its invisible seat rectangle.
    if(node.matches('.at-seat-status')){
      const name=node.querySelector('.at-seat-name');
      if(name?.textContent.trim())name.setAttribute('data-fg-status-handle','');
      return;
    }
    if(node.matches('.at-seats > [data-back-owner],.castle-panel[data-back-owner] > h3')&&node.textContent.trim())node.setAttribute('data-fg-status-handle','');
    const directDisc=node.matches('.disc-player')?node:[...node.children].find(n=>n.matches('.disc-player'));
    // The standard name selector misses the plain phase and count spans.
    // Mark only these verified text-only subparts, not the physical wrappers.
    if(node.matches('.hearts-seat')){
      for(const phase of [...node.children].filter(n=>n.matches('.live-play'))){
        if(phase.childElementCount){
          phase.removeAttribute('data-fg-status-handle');
          phase.removeAttribute('data-fg-status-free');
          phase.style.removeProperty('--fg-status-x');phase.style.removeProperty('--fg-status-y');
        }
      }
      for(const part of heartsParts(node))if(part.textContent.trim())part.setAttribute('data-fg-status-handle','');
    }
    if(directDisc)for(const part of discParts(directDisc))if(part.textContent.trim())part.setAttribute('data-fg-status-handle','');
    for(const el of node.querySelectorAll(nameSelector)){
      if(el.closest(inactiveSelector)||el.closest(selector)!==node&&el.closest('.fg-table-seat')!==node)continue;
      if(!movingParts(node).some(part=>part.contains(el)))continue;
      // Mark actual text only; cards, decks and mascot gestures are independent.
      if(el.textContent.trim())el.setAttribute('data-fg-status-handle','');
    }
  }
  function restore(){
    frame=0;
    const inGame=refreshScope(),active=inGame&&canDrag(),b=bounds();
    for(const id of [...floating.keys()])removeFloating(id);
    for(const source of screen.querySelectorAll('[data-fg-status-source]'))source.removeAttribute('data-fg-status-source');
    for(const node of seats()){
      if(active)handle(node);
      if(node.matches('.at-seats > [data-back-owner]')&&alive()){
        const who=(gameState.players||[]).find(p=>String(p.id)===node.dataset.backOwner);
        const actor=node.closest('.at-side')?.querySelector(':scope > strong')?.textContent.trim();
        const current=who&&(actor?actor===who.name||actor.startsWith(who.name+' ·'):gameState.players[gameState.turnIndex]===who);
        if(current)node.setAttribute('data-fg-status-current','');else node.removeAttribute('data-fg-status-current');
      }
      const point=active&&(desktop()||tileHeader(node))?positions.get(key(node)):null;
      if(point)apply(node,point,b);else clearPosition(node);
    }
    paths();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(restore)}
  new MutationObserver(schedule).observe(screen,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','aria-current']});
  window.addEventListener('resize',schedule);
  screen.querySelector?.('#tabletop-area')?.addEventListener('scroll',()=>{if(rummyView())schedule();},{passive:true});
  if(typeof ResizeObserver!=='undefined'){
    const resize=new ResizeObserver(schedule);
    for(const node of [screen,document.getElementById('table-seats'),document.getElementById('rack-area'),document.getElementById('tabletop-area')])if(node)resize.observe(node);
  }
  document.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!canDrag()||!refreshScope())return;
    const tile=tileHandle(e.target);
    if(!tile&&(!desktop()||e.target.closest(inactiveSelector)))return;
    const ghost=e.target.closest('[data-fg-status-ghost]');
    const overlay=ghost?.closest('[data-fg-status-overlay]');
    const text=tile||e.target.closest('[data-fg-status-handle]');
    if(!text&&!overlay)return;
    const node=seats().find(n=>overlay?key(n)===overlay.getAttribute('data-fg-status-overlay'):n.contains(text));
    if(!node)return;
    const r=overlay?groupRect([...overlay.children]):groupRect(movingParts(node));if(!r)return;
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
  // Reset only the deliberately moved text group; do not move the seat,
  // mascot or physical artwork, or dispatch a gameplay action.
  document.addEventListener('dblclick',e=>{
    if(!e.isTrusted||!canDrag()||!refreshScope())return;
    const tile=tileHandle(e.target);
    if(!tile&&(!desktop()||e.target.closest(inactiveSelector)))return;
    const ghost=e.target.closest('[data-fg-status-ghost]');
    const overlay=ghost?.closest('[data-fg-status-overlay]');
    const text=tile||e.target.closest('[data-fg-status-handle]');
    if(!overlay&&!text)return;
    const node=seats().find(n=>overlay?key(n)===overlay.getAttribute('data-fg-status-overlay'):n.contains(text));
    if(!node||!positions.has(key(node)))return;
    positions.delete(key(node));gesture=null;blocked=null;
    e.preventDefault();e.stopImmediatePropagation();schedule();
  },true);
  document.addEventListener('click',e=>{
    if(blocked&&e.detail&&performance.now()<blocked.until&&Math.hypot(e.clientX-blocked.x,e.clientY-blocked.y)<20){
      e.preventDefault();e.stopImmediatePropagation();blocked=null;
      return;
    }
    // In Skip-Bo a deliberately moved text label may sit directly above a
    // playable stock/hand/build/discard face. A short, genuine pointer click
    // on that moved label must reach the original enabled button below it;
    // actual drags remain consumed by the guard above. Do not tunnel through
    // any other layered control, modal, disabled card or another game.
    if(!e.isTrusted||!e.detail||!desktop()||!alive()||gameState.mode!=='skipbo')return;
    const label=e.target.closest('.skipbo-seat > strong[data-fg-status-free][data-fg-status-handle]');
    if(!label||typeof document.elementsFromPoint!=='function')return;
    const underneath=document.elementsFromPoint(e.clientX,e.clientY).find(el=>!label.contains(el));
    const card=underneath?.closest('button.skipbo-card');
    if(!card||!screen.contains(card)||card.disabled||card.getAttribute('aria-disabled')==='true')return;
    e.preventDefault();e.stopImmediatePropagation();card.click();
  },true);
  schedule();
})();
