/* The connected Chicken Foot tree, all racks, concealed counts and boneyard
   share a visual tile unit. Presentation only; no rules or ownership changes. */
(() => {
  const physicalUnit=(width,height,extentW,extentH,base,zoom,prior=Infinity)=>{
    const values=[width,height,extentW,extentH,base,zoom];
    if(!values.every(x=>Number.isFinite(x)&&x>0)||width<=12||height<=12)return null;
    return Math.min((width-12)/extentW,(height-12)/extentH,base,prior/zoom)*zoom;
  };
  const localUnit=(physical,ancestorZoom)=>physical/ancestorZoom;
  const screen=document.getElementById('screen-game');
  if(!screen)return;
  const style=document.createElement('style');
  style.textContent=`
  #screen-game[data-piece-type="chickenfoot"] .chicken-branches[data-chicken-fit-branch]{--foot-unit:var(--chicken-fit-unit)!important}
  #screen-game[data-piece-type="chickenfoot"] :is(.domino-piece,.domino-count)[data-chicken-fit-piece]{
    box-sizing:border-box;zoom:1!important;width:calc(2 * var(--chicken-fit-unit))!important;height:var(--chicken-fit-unit)!important;
    min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;flex:none;
    border-radius:calc(var(--chicken-fit-unit) * .10);
    font-size:calc(var(--chicken-fit-unit) * .34);
  }
  #screen-game[data-piece-type="chickenfoot"] .domino-piece[data-chicken-fit-piece] .pip-half{padding:calc(var(--chicken-fit-unit) * .075)}
  #screen-game[data-piece-type="chickenfoot"] .domino-piece[data-chicken-fit-piece] .domino-pip{
    width:calc(var(--chicken-fit-unit) * .16);height:calc(var(--chicken-fit-unit) * .16);
    box-shadow:0 0 0 calc(var(--chicken-fit-unit) * .026) #fff,0 0 calc(var(--chicken-fit-unit) * .038) calc(var(--chicken-fit-unit) * .032) #241c1570;
  }`;
  document.head.append(style);
  const area=document.getElementById('castle-table'),dock=document.getElementById('card-hand-dock');
  const selectors='#card-hand-dock .domino-piece,#castle-table .domino-seats .domino-count,#castle-table .chicken-boneyard .domino-count';
  let frame=0,observed=null,scope='',previous=Infinity;
  function zoom(element){
    if(!element)return 1;
    const actual=element.currentCSSZoom;
    if(Number.isFinite(actual)&&actual>0)return actual;
    // Older Chromium does not expose currentCSSZoom. Walk the actual
    // computed zoom chain instead of dividing a rounded offsetWidth.
    // This is essential for narrow nested status slots.
    let total=1;
    for(let node=element;node;node=node.parentElement){
      const raw=getComputedStyle(node).zoom;
      const value=parseFloat(raw);
      if(Number.isFinite(value)&&value>0)total*=String(raw).endsWith('%')?value/100:value;
    }
    return Number.isFinite(total)&&total>0?total:1;
  }
  function apply(el,attribute,n){
    const target=(Math.round(n*1000)/1000)+'px';
    if(el.style.getPropertyValue('--chicken-fit-unit')!==target)el.style.setProperty('--chicken-fit-unit',target);
    if(!el.hasAttribute(attribute))el.setAttribute(attribute,'');
  }
  function cleanup(){
    for(const node of screen.querySelectorAll('[data-chicken-fit-branch],[data-chicken-fit-piece]')){
      node.removeAttribute('data-chicken-fit-branch');node.removeAttribute('data-chicken-fit-piece');
      node.style.removeProperty('--chicken-fit-unit');
    }
  }
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
  observer?.observe(screen);
  function update(){
    frame=0;
    const chain=area?.querySelector('.chicken-branches');
    if(chain!==observed){
      if(observed)observer?.unobserve(observed);
      observed=chain;if(chain)observer?.observe(chain);
    }
    if(screen.hidden||screen.classList.contains('hidden')||screen.dataset.pieceType!=='chickenfoot'||!chain){
      cleanup();previous=Infinity;scope='';return;
    }
    // The hand identity and viewport are sufficient reset boundaries; within
    // a stable hand and viewport do not grow the fit in response to roster
    // reflow, which could otherwise oscillate against the board allocation.
    const g=typeof gameState!=='undefined'?gameState:null;
    const key=[g?.code,g?.roundNumber,g?.family?.id,g?.family?.hand,innerWidth,innerHeight,devicePixelRatio,zoom(screen)].join('/');
    if(key!==scope){scope=key;previous=Infinity;}
    const z=zoom(chain),cw=parseFloat(chain.style.getPropertyValue('--foot-width')),ch=parseFloat(chain.style.getPropertyValue('--foot-height')),
          cs=getComputedStyle(chain),rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16,
          scale=parseFloat(cs.getPropertyValue('--domino-fit'))||1;
    // Every full-size tile must also fit one real seat/dock track. Measure
    // the stable outer slots, never an intrinsically tile-sized child.
    const slots=[dock,...screen.querySelectorAll('#castle-table .domino-seats>.extra-seat')].filter(Boolean);
    const slotCaps=slots.map(el=>{
      const st=getComputedStyle(el),pad=(parseFloat(st.paddingLeft)||0)+(parseFloat(st.paddingRight)||0);
      return (el.clientWidth-pad-4)*zoom(el)/2;
    }).filter(n=>Number.isFinite(n)&&n>0);
    const next=physicalUnit(chain.clientWidth,chain.clientHeight,cw,ch,3.5*rem*scale,z,Math.min(previous,...slotCaps));
    if(next===null)return;
    previous=next;
    apply(chain,'data-chicken-fit-branch',localUnit(next,z));
    for(const el of screen.querySelectorAll(selectors)){
      // A counted pile may have a compact-status ancestor; use that exact
      // cumulative parent zoom rather than dividing by a nominal constant.
      apply(el,'data-chicken-fit-piece',localUnit(next,zoom(el.parentElement)));
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  if(typeof MutationObserver==='function'){
    const content=new MutationObserver(schedule);
    if(area)content.observe(area,{childList:true,subtree:true});
    if(dock)content.observe(dock,{childList:true,subtree:true});
    new MutationObserver(schedule).observe(screen,{attributes:true,attributeFilter:['hidden','class','data-piece-type']});
  }
  window.addEventListener('resize',schedule);
  schedule();
})();
