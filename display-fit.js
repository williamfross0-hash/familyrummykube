/* Local game-screen fit. Never changes OS scaling, browser zoom or profile data. */
(function(root){
  'use strict';
  const key='fg-display-fit-v1';
  // DPR is not OS magnification: browser page zoom and high-DPI panels also
  // affect it. Only infer a shortage of logical HD workspace on a desktop.
  function decide(m, enabled=true){
    if(!enabled || !m.fine || m.touch || m.pinch ||
       ![m.sw,m.sh,m.width,m.height,m.dpr].every(Number.isFinite) ||
       m.sw<900 || m.sh<500 || m.width<800 || m.height<400 ||
       m.width/m.height<1.1 || m.dpr<=1.05 ||
       m.sw*m.dpr<1910 || m.sh*m.dpr<1070 ||
       m.width<m.sw*.70 || m.height<m.sh*.65 ||
       (m.sw>=1910 && m.sh>=1070)) return 1;
    // Recover up to an HD layout, not an assumed hardware native resolution.
    // Never reduce below the reciprocal DPR or 50% (readable physical type).
    const target=Math.max(.5,1/m.dpr,Math.min(m.sw/1920,m.sh/1080));
    return Math.min(1,Math.round(target*1000)/1000);
  }
  if(typeof module==='object' && module.exports){module.exports={decide};return;}
  if(!root.document || !root.CSS?.supports('zoom','0.8')) return;
  const doc=root.document, el=doc.documentElement;
  const mq=root.matchMedia('(hover:hover) and (pointer:fine)');
  let enabled=true,frame=0, resolution;
  try{enabled=root.localStorage.getItem(key)!=='off';}catch(_){}
  const buttons=[];
  function mount(){
  for(const [selector,host] of [['#screen-game','#screen-game > header > div:last-child'],['#screen-solitaire','#screen-solitaire .sol-actions']]){
    const screen=doc.querySelector(selector), parent=doc.querySelector(host);
    if(!screen||!parent||buttons.some(item=>item.screen===screen)) continue;
    const b=doc.createElement('button');
    b.type='button';b.className='fg-display-fit-toggle';b.hidden=true;
    b.title='Fit the game to a magnified desktop. Turn off to keep your normal display sizing.';
    b.addEventListener('click',()=>{
      enabled=!enabled;
      try{root.localStorage.setItem(key,enabled?'auto':'off');}catch(_){}
      update();
    });
    parent.append(b);buttons.push({screen,b});
  }
  }
  function update(){
    frame=0;
    const dpr=root.devicePixelRatio||1;
    const vv=root.visualViewport;
    const m={sw:root.screen.width,sh:root.screen.height,width:root.innerWidth,height:root.innerHeight,dpr,
      fine:mq.matches,touch:root.matchMedia('(pointer:coarse)').matches,
      pinch:!!vv&&Math.abs(vv.scale-1)>.02};
    const possible=decide(m),fit=enabled?possible:1;
    // The existing HD fit scales the game itself. Use the smaller of its
    // current scale and ours; do not multiply the two compensation factors.
    // Read the unmodified inherited root value, never the overridden screen.
    const legacy=parseFloat(root.getComputedStyle(el).getPropertyValue('--desktop-scale'));
    const legacyActive=m.width>=1024&&m.height>=768;
    const effective=Math.min(fit,legacyActive&&legacy>0?legacy:1);
    for(const {screen,b} of buttons){
      const active=fit<1;
      if(active){
        screen.style.setProperty('--fg-display-scale',String(effective));
        screen.style.setProperty('--desktop-scale',String(effective));
        screen.setAttribute('data-fg-display-fit','');
      }else if(screen.hasAttribute('data-fg-display-fit')){
        screen.removeAttribute('data-fg-display-fit');
        screen.style.removeProperty('--fg-display-scale');
        screen.style.removeProperty('--desktop-scale');
      }
      b.hidden=possible>=1;
      b.textContent=enabled?'Fit display: Auto':'Fit display: Off';
      b.setAttribute('aria-pressed',String(enabled));
    }
    // A page zoom or monitor move changes DPR without always firing resize.
    if(resolution?.media!==`(resolution: ${dpr}dppx)`){
      resolution?.removeEventListener('change',schedule);
      resolution=root.matchMedia(`(resolution: ${dpr}dppx)`);
      resolution.addEventListener('change',schedule);
    }
  }
  function schedule(){if(!frame)frame=root.requestAnimationFrame(update);}
  root.addEventListener('resize',schedule,{passive:true});
  root.addEventListener('focus',schedule);
  root.visualViewport?.addEventListener('resize',schedule,{passive:true});
  mq.addEventListener('change',schedule);
  doc.addEventListener('visibilitychange',schedule);
  // A later original resize handler may update --desktop-scale on the root.
  new MutationObserver(schedule).observe(el,{attributes:true,attributeFilter:['style']});
  mount();update();
  // Solitaire appends its screen directly to body in a window-level
  // DOMContentLoaded handler. Observe the actual insertion, regardless of
  // document event order. Do not watch the high-frequency game subtree.
  const late=new MutationObserver(records=>{
    if(records.some(r=>[...r.addedNodes].some(n=>n.id==='screen-solitaire'))){mount();update();late.disconnect();}
  });
  if(!doc.querySelector('#screen-solitaire'))late.observe(doc.body,{childList:true});
})(typeof window==='undefined'?globalThis:window);
