// Direct gestures are presentation only. Every completed drop uses the existing
// game action (including its turn token and host-side rule checks).
const FGDrag=(()=>{
  const sources=new WeakMap();let gesture=null,block=null;
  const style=document.createElement('style');
  style.textContent=`
  [data-fg-drag]{touch-action:none;cursor:grab;user-select:none}
  [data-fg-drag]:active{cursor:grabbing}
  .fg-drop-ready{outline:2px solid #ffdc78!important;outline-offset:-2px}
  .fg-drag-ghost{position:fixed;z-index:10000;pointer-events:none!important;display:flex;gap:3px;opacity:.9;transform:translate(-50%,-50%);filter:drop-shadow(0 4px 5px #0009)}
  .fg-drag-ghost *{pointer-events:none!important;animation:none!important}
  [data-fg-selected]{outline:2px solid #ffdc78!important;outline-offset:-2px}
  `;document.head.append(style);
  function bind(el,resolve,commit,group=()=>[el]){
    if(!el)return;el.dataset.fgDrag='';el.draggable=false;sources.set(el,{resolve,commit,group});
  }
  function clear(){if(!gesture)return;gesture.ghost?.remove();gesture.target?.classList.remove('fg-drop-ready');gesture=null;}
  function live(){return (gameState?.status==='playing'||gameState?.mode==='solitaire')&&!isHostDisconnected&&!gameState.tableWait;}
  const source=e=>e?.closest('[data-fg-drag]');
  function targetAt(x,y){return document.elementFromPoint(x,y);}
  document.addEventListener('pointerdown',e=>{
    const el=source(e.target),config=sources.get(el);
    if(!config||!live()||!e.isPrimary||e.button!==0||el.disabled)return;
    clear();gesture={el,config,id:e.pointerId,x:e.clientX,y:e.clientY,mode:gameState.mode,code:gameState.code};
  },true);
  function valid(g){return live()&&g.el.isConnected&&g.mode===gameState.mode&&g.code===gameState.code;}
  document.addEventListener('pointermove',e=>{
    const g=gesture;if(!g||g.id!==e.pointerId)return;
    if(!valid(g)){clear();return;}
    if(!g.ghost&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<8)return;
    if(!g.ghost){
      const ghost=document.createElement('div');ghost.className='fg-drag-ghost';ghost.setAttribute('aria-hidden','true');
      for(const node of g.config.group()){
        const clone=node.cloneNode(true),r=node.getBoundingClientRect();clone.removeAttribute('id');clone.removeAttribute('data-incoming');
        clone.style.cssText+=';width:'+r.width+'px;height:'+r.height+'px;flex:none;';ghost.append(clone);
      }
      document.body.append(ghost);g.ghost=ghost;
      try{g.el.setPointerCapture(e.pointerId)}catch{}
    }
    e.preventDefault();g.ghost.style.left=e.clientX+'px';g.ghost.style.top=e.clientY+'px';
    const t=g.config.resolve(targetAt(e.clientX,e.clientY));if(t!==g.target){g.target?.classList.remove('fg-drop-ready');g.target=t;t?.classList.add('fg-drop-ready');}
  },{capture:true,passive:false});
  document.addEventListener('pointerup',e=>{
    const g=gesture;if(!g||g.id!==e.pointerId)return;
    const moved=!!g.ghost,t=moved&&valid(g)?g.config.resolve(targetAt(e.clientX,e.clientY)):null;
    clear();if(!moved)return;e.preventDefault();block={until:performance.now()+400,x:e.clientX,y:e.clientY};
    if(t)g.config.commit(t);
  },true);
  document.addEventListener('pointercancel',clear,true);
  document.addEventListener('dragstart',e=>{if(source(e.target))e.preventDefault();},true);
  document.addEventListener('click',e=>{if(block&&e.detail&&performance.now()<block.until&&Math.hypot(e.clientX-block.x,e.clientY-block.y)<20){e.preventDefault();e.stopImmediatePropagation();block=null;}},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')clear();},true);
  const within=(el,region)=>el&&region?.contains(el)?region:null;
  return {bind,within};
})();
