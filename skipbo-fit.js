// Skip-Bo physical discard piles must fit the actual roster tracks. Reuse the
// game's existing card scale, applying one shared fit factor to all its cards.
(() => {
  const screen=document.getElementById('screen-game');
  if(!screen)return;
  const style=document.createElement('style');
  style.textContent=`
    @media(min-width:951px) and (min-height:750px){
      #screen-game#screen-game.skipbo-game .skipbo-players[data-fg-seat-anchor="horizontal"] > .skipbo-seat[data-fg-seat-order]{
        /* Do not retain an opponent offsetWidth captured before the opening
           table-fit zoom settles. The current physical roster and its actual
           column count/gap determine equal tracks from the first render. */
        --fg-seat-fit:calc((100% - 8px - (var(--fg-seat-columns,1) - 1) * var(--fg-seat-gap,0px)) / var(--fg-seat-columns,1));
        width:var(--fg-seat-fit)!important;flex-basis:var(--fg-seat-fit)!important;
      }
      /* A player/action caption changes on every move. Keep its face slot
         fixed horizontally so the actual Build pile tracks do not wander. */
      #screen-game#screen-game.skipbo-game .skipbo-table-head > .skipbo-last{
        --fg-skipbo-last-width:calc(var(--piece-width,48px) * var(--table-card-scale,1) * var(--fg-skipbo-fit,1));
        width:var(--fg-skipbo-last-width)!important;max-width:var(--fg-skipbo-last-width)!important;
      }
      #screen-game#screen-game.skipbo-game .skipbo-table-head > .skipbo-last > :is(strong,span){
        max-width:100%;white-space:normal;overflow-wrap:anywhere;text-align:center;
      }
    }
    #screen-game#screen-game.skipbo-game :is(.skipbo-card,.counted-deck){
      zoom:calc(var(--table-card-scale,1) * var(--fg-skipbo-fit,1))!important;
    }
    /* The draw pile, concealed hands and stock/discard/build/hand faces all
       use the same physical factor. The central last-played slot must also
       grow with its zoomed card (the core fixed 5.4rem basis can overlap draw). */
    #screen-game#screen-game.skipbo-game .skipbo-table-head > .skipbo-last{
      flex:0 0 auto!important;
      min-width:calc(var(--piece-width,48px) * var(--table-card-scale,1) * var(--fg-skipbo-fit,1))!important;
    }
    /* Core 360–600px uses fixed 3rem/3.5rem grid columns. At compact
       landscape the independently zoomed draw face can exceed its grid track,
       even though the last slot has a min-width. Keep both actual face slots
       within their tracks, reserving 2 logical px against rounding. */
    @media(min-width:360px) and (max-width:600px){
      #screen-game#screen-game.skipbo-game .skipbo-table-head:has(> .skipbo-last){
        --fg-skipbo-head-card:calc(var(--piece-width,48px) * var(--table-card-scale,1) * var(--fg-skipbo-fit,1) + 2px);
        grid-template-columns:max(3rem,var(--fg-skipbo-head-card)) max(3.5rem,var(--fg-skipbo-head-card)) minmax(0,1fr)!important;
      }
    }
    #screen-game#screen-game.skipbo-game .skipbo-discards > .skipbo-pile > span{
      max-width:100%;white-space:normal!important;overflow-wrap:anywhere;text-align:center;
    }
    /* The generic short-screen fitter can stop at zoom .4 even with
       clipped main content. Only compact landscape Skip-Bo gets a different
       physical layout: hand beside table, six card tracks per status seat,
       actual shared card dimensions, and unzoomed labels/hit targets. */
    @media(orientation:landscape) and (min-width:480px) and (max-width:950px) and (max-height:500px){
      #screen-game#screen-game.skipbo-game:not([hidden]):not(.hidden){
        display:grid!important;grid-template-columns:minmax(0,1fr) minmax(100px,25%);
        grid-template-rows:auto auto minmax(0,1fr);--fg-skipbo-card-w:20px;
        --fg-skipbo-card-h:27px;--table-card-scale:1!important;
        --pile-width:var(--fg-skipbo-landscape-width,var(--fg-skipbo-card-w));
        --pile-height:var(--fg-skipbo-landscape-height,var(--fg-skipbo-card-h));
        --pile-number:calc(var(--pile-width) * .56);
      }
      #screen-game#screen-game.skipbo-game > header{
        grid-column:1/-1;grid-row:1;padding:3px 5px!important;gap:2px 4px!important;flex-wrap:wrap;
      }
      #screen-game#screen-game.skipbo-game > header > div:last-child{
        flex:1 1 auto;flex-wrap:wrap!important;overflow:visible!important;gap:2px 4px!important;
      }
      #screen-game#screen-game.skipbo-game > header :is(button,select){
        min-height:24px!important;min-width:0!important;font-size:11px!important;
        line-height:1.15!important;padding:2px 4px!important;
      }
      #screen-game#screen-game.skipbo-game > #meld-status-banner{grid-column:1/-1;grid-row:2}
      #screen-game#screen-game.skipbo-game > #tabletop-area{
        grid-column:1;grid-row:3;min-width:0;min-height:0;padding:3px!important;gap:0;
      }
      #screen-game#screen-game.skipbo-game > #card-hand-dock{
        grid-column:2;grid-row:3;min-width:0;min-height:0!important;max-height:none!important;padding:3px!important;
      }
      #screen-game#screen-game.skipbo-game #castle-table,
      #screen-game#screen-game.skipbo-game #card-hand-dock > .castle-panel{
        zoom:1!important;min-width:0;min-height:0;
      }
      #screen-game#screen-game.skipbo-game #castle-table > .castle-panel{
        display:flex!important;flex-direction:column!important;min-width:0;min-height:0;padding:0!important;gap:4px!important;
      }
      #screen-game#screen-game.skipbo-game .skipbo-players{
        display:grid!important;grid-template-columns:repeat(var(--fg-skipbo-landscape-cols,2),minmax(0,1fr))!important;
        gap:3px!important;width:100%!important;margin:0!important;align-content:start;align-items:start!important;
      }
      #screen-game#screen-game.skipbo-game .skipbo-players > .skipbo-seat{
        display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;grid-template-rows:auto auto!important;
        gap:2px!important;align-items:start;width:100%!important;max-width:100%!important;
        min-width:0!important;min-inline-size:0!important;min-height:0!important;height:auto!important;
        margin:0!important;padding:2px!important;--seat-pet-size:12px!important;
      }
      #screen-game#screen-game.skipbo-game .skipbo-seat > .skipbo-seat-head{
        grid-column:1/3;grid-row:1;display:block!important;margin:0!important;padding:0;min-width:0;
      }
      #screen-game#screen-game.skipbo-game .skipbo-seat-decks{
        display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:2px!important;
        padding:0;min-width:0;justify-items:center;
      }
      #screen-game#screen-game.skipbo-game .skipbo-seat > .skipbo-discards{
        grid-column:3/-1;grid-row:1;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;
        gap:2px!important;min-width:0;
      }
      #screen-game#screen-game.skipbo-game .skipbo-seat > strong{
        grid-column:1/-1;grid-row:2;width:auto!important;min-height:11px;font-size:11px!important;line-height:11px;overflow-wrap:anywhere;
      }
      #screen-game#screen-game.skipbo-game .skipbo-seat.studio-seat > strong{grid-column:1/5}
      #screen-game#screen-game.skipbo-game .skipbo-seat > .studio-pet{
        position:static!important;grid-column:5/-1;grid-row:2;justify-self:end;align-self:start;
        max-width:100%;height:12px!important;width:max-content!important;right:auto;
      }
      #screen-game#screen-game.skipbo-game .skipbo-seat > .studio-pet > .seat-portrait{
        flex:0 1 12px;width:12px;height:auto;max-width:100%;min-width:0;
      }
      #screen-game#screen-game.skipbo-game :is(.skipbo-card,.counted-deck){
        box-sizing:border-box;zoom:1!important;width:var(--pile-width)!important;height:var(--pile-height)!important;
        min-width:var(--pile-width)!important;min-height:var(--pile-height)!important;
        max-width:var(--pile-width)!important;max-height:var(--pile-height)!important;
      }
      #screen-game#screen-game.skipbo-game .skipbo-card-corner{font-size:clamp(6px,calc(var(--pile-width) * .22),10px)!important}
      #screen-game#screen-game.skipbo-game .skipbo-card[data-value="wild"] .skipbo-card-main{font-size:clamp(6px,calc(var(--pile-width) * .17),9px)!important}
      #screen-game#screen-game.skipbo-game :is(.skipbo-seat-decks,.skipbo-table-head) .counted-pile{
        margin:0!important;gap:1px!important;min-width:0;line-height:10px;font-size:10px;
      }
      #screen-game#screen-game.skipbo-game .skipbo-discards > .skipbo-pile{
        gap:1px;min-width:0;
      }
      #screen-game#screen-game.skipbo-game .skipbo-discards > .skipbo-pile > span{
        font-size:9px!important;line-height:9px;min-height:18px;display:grid;align-content:end;
      }
      /* The table and dock instructions are distinct, including when a
         selected card cannot build. Keep both and budget for wrapped text. */
      #screen-game#screen-game.skipbo-game .skipbo-instructions{
        font-size:10px!important;line-height:11px!important;
        margin:0!important;padding:1px!important;white-space:normal!important;overflow-wrap:anywhere;
      }
      #screen-game#screen-game.skipbo-game .skipbo-table-head:has(> .skipbo-last){
        display:grid!important;grid-template-columns:repeat(2,minmax(42px,var(--pile-width))) minmax(0,1fr)!important;
        align-items:start;gap:3px;min-width:0;width:100%;
      }
      #screen-game#screen-game.skipbo-game .skipbo-table-head > .skipbo-last{
        min-width:0!important;max-width:100%!important;width:100%!important;gap:1px;
      }
      #screen-game#screen-game.skipbo-game .skipbo-table-head > .skipbo-last > :is(strong,span){
        font-size:10px;line-height:10px;white-space:normal;overflow-wrap:anywhere;max-width:100%;text-align:center;
      }
      #screen-game#screen-game.skipbo-game .skipbo-builds{
        display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:3px;min-width:0;width:100%;align-items:start;
      }
      #screen-game#screen-game.skipbo-game .skipbo-builds > .skipbo-pile{
        min-width:0!important;width:auto!important;gap:1px;
      }
      #screen-game#screen-game.skipbo-game .skipbo-builds > .skipbo-pile > span{
        font-size:9px;line-height:9px;white-space:normal;text-align:center;min-height:18px;
      }
      #screen-game#screen-game.skipbo-game #card-hand-dock > .castle-panel{
        display:flex!important;flex-direction:column;align-items:stretch;gap:3px;padding:0!important;
      }
      #screen-game#screen-game.skipbo-game #card-hand-dock h3{
        font-size:11px;line-height:12px;margin:0;min-height:0;
      }
      #screen-game#screen-game.skipbo-game #card-hand-dock h3 [role="status"]{
        display:block;font-size:10px;line-height:11px;white-space:normal;overflow-wrap:anywhere;
      }
      #screen-game#screen-game.skipbo-game #card-hand-dock .fg-hand-sorts{
        margin:0!important;gap:2px;
      }
      #screen-game#screen-game.skipbo-game #card-hand-dock .fg-hand-sorts button{
        font-size:10px;padding:2px 4px;min-height:22px;
      }
      #screen-game#screen-game.skipbo-game #card-hand-dock .castle-row.fitted-hand{
        display:grid!important;grid-template-columns:repeat(var(--fg-skipbo-landscape-dock-cols,2),var(--pile-width))!important;
        grid-auto-rows:var(--pile-height);width:100%!important;justify-items:start;justify-content:start;
        gap:3px!important;margin:0!important;padding:0!important;
      }
    }
  `;document.head.append(style);
  let factor=1,frame=0,observed=[],compactSignature='',compactBudgetKey='',instructionReserve=0,nameReserve=11;
  const landscape=()=>typeof matchMedia==='function'&&matchMedia('(orientation:landscape) and (min-width:480px) and (max-width:950px) and (max-height:500px)').matches;
  // Model six physical cards per seat (2 deck/stock, 4 discards), compact
  // name/mascot row and the central draw/last/four builds. Solve the number
  // of roster columns and shared card width against actual available area.
  // Keep a five-card dock capacity across a turn, not a changing hand count.
  function compactLayout(width,height,dockW,dockH,seats,instructionsHeight,nameHeight){
    const w=Math.max(0,width-10),h=Math.max(0,height-10-instructionsHeight-4),dw=Math.max(0,dockW-8),dh=Math.max(0,dockH-70);
    const ratio=1.35,seatGap=3,seatPadding=4,trackGap=2,seatLabels=27+Math.max(11,nameHeight),buildLabels=34;
    let dockBest=0,dockCols=1;
    for(let c=1;c<=5;c++){
      const rows=Math.ceil(5/c);
      const size=Math.min((dw-(c-1)*3)/c,(dh-(rows-1)*3)/(rows*ratio));
      if(size>dockBest){dockBest=size;dockCols=c;}
    }
    let best=0,columns=1;
    for(let c=1;c<=seats;c++){
      const rows=Math.ceil(seats/c);
      const seatLimit=(w-(c-1)*seatGap-c*(seatPadding+5*trackGap))/(6*c);
      const heightLimit=(h-rows*seatLabels-(rows-1)*seatGap-buildLabels-4)/((rows+1)*ratio);
      const buildLimit=(w-2*Math.max(42,Math.min(48,seatLimit))-15)/4;
      const size=Math.min(48,seatLimit,heightLimit,buildLimit,dockBest);
      if(size>best){best=size;columns=c;}
    }
    const cardWidth=Math.max(12,Math.floor(best));
    return {columns,dockCols,width:cardWidth,height:Math.round(cardWidth*ratio)};
  }
  function clearCompact(){
    compactBudgetKey='';instructionReserve=0;nameReserve=11;
    if(!compactSignature)return;
    compactSignature='';
    for(const key of ['--fg-skipbo-landscape-cols','--fg-skipbo-landscape-dock-cols','--fg-skipbo-landscape-width','--fg-skipbo-landscape-height'])screen.style.removeProperty(key);
  }
  const resize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule);
  function observe(nodes){
    if(nodes.length===observed.length&&nodes.every((n,i)=>n===observed[i]))return;
    if(resize){resize.disconnect();for(const n of nodes)resize.observe(n);}
    observed=nodes;
  }
  function apply(){
    frame=0;
    if(!screen.classList.contains('skipbo-game')||screen.hidden||!screen.getBoundingClientRect().width){
      clearCompact();factor=1;screen.style.removeProperty('--fg-skipbo-fit');observe([screen]);return;
    }
    const roster=screen.querySelector('.skipbo-players');
    if(landscape()&&roster){
      const area=screen.querySelector('#tabletop-area'),dock=screen.querySelector('#card-hand-dock');
      const seats=roster.querySelectorAll(':scope > .skipbo-seat').length;
      if(area?.clientWidth&&area.clientHeight&&dock?.clientWidth&&dock.clientHeight&&seats>=2&&seats<=6){
        const instructions=screen.querySelector('.skipbo-instructions');
        const names=[...roster.querySelectorAll(':scope > .skipbo-seat > strong')];
        observe([screen,roster,area,dock,...(instructions?[instructions]:[]),...names]);
        const budgetKey=[area.clientWidth,area.clientHeight,dock.clientWidth,dock.clientHeight,seats].join('/');
        if(budgetKey!==compactBudgetKey){
          compactBudgetKey=budgetKey;instructionReserve=0;nameReserve=11;
        }
        // A wrap may require more height, but short subsequent prompts must
        // not make cards jump larger again, or oscillate between seat columns.
        instructionReserve=Math.max(instructionReserve,instructions?.offsetHeight||22);
        nameReserve=Math.max(nameReserve,...names.map(el=>el.offsetHeight||11));
        const m=compactLayout(area.clientWidth,area.clientHeight,dock.clientWidth,dock.clientHeight,seats,instructionReserve,nameReserve);
        const key=[m.columns,m.dockCols,m.width,m.height].join('/');
        if(key!==compactSignature){
          compactSignature=key;
          screen.style.setProperty('--fg-skipbo-landscape-cols',String(m.columns));
          screen.style.setProperty('--fg-skipbo-landscape-dock-cols',String(m.dockCols));
          screen.style.setProperty('--fg-skipbo-landscape-width',m.width+'px');
          screen.style.setProperty('--fg-skipbo-landscape-height',m.height+'px');
        }
        if(factor!==1){factor=1;screen.style.removeProperty('--fg-skipbo-fit');}
        return;
      }
    }
    clearCompact();
    const cards=[...screen.querySelectorAll('.skipbo-discards .skipbo-pile .skipbo-card')];
    observe([screen,...(roster?[roster]:[]),...cards]);
    let limit=1,found=false;
    for(const card of cards){
      const pile=card.closest('.skipbo-pile');
      if(!pile)continue;
      const cardWidth=card.getBoundingClientRect().width,pileWidth=pile.getBoundingClientRect().width;
      if(cardWidth<=0||pileWidth<=0)continue;
      // The current measured card already includes the last fit factor.
      // Reserve a fractional CSS pixel to prevent touching/rounding overlap.
      const baseWidth=cardWidth/factor;
      limit=Math.min(limit,Math.max(.01,(pileWidth-.5)/baseWidth));found=true;
    }
    const next=found?Math.min(1,Math.floor(limit*1000)/1000):1;
    if(Math.abs(next-factor)<.001)return;
    factor=next;
    screen.style.setProperty('--fg-skipbo-fit',String(factor));
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(apply);}
  new MutationObserver(schedule).observe(screen,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
  window.addEventListener('resize',schedule);
  schedule();
})();
