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
  function bind(el,resolve,commit,group=()=>[el],cancel=null){
    if(!el)return;el.dataset.fgDrag='';el.draggable=false;sources.set(el,{resolve,commit,group,cancel});
  }
  function clear(){if(!gesture)return;gesture.ghost?.remove();gesture.target?.classList.remove('fg-drop-ready');gesture=null;}
  function live(){return (gameState?.status==='playing'||gameState?.mode==='solitaire')&&!isHostDisconnected&&!gameState.tableWait;}
  const source=e=>e?.closest('[data-fg-drag]');
  function targetAt(x,y){return document.elementFromPoint(x,y);}
  document.addEventListener('pointerdown',e=>{
    const el=source(e.target),config=sources.get(el);
    if(!config||!live()||!e.isPrimary||e.button!==0||el.disabled)return;
    clear();block=null;gesture={started:performance.now(),el,config,id:e.pointerId,x:e.clientX,y:e.clientY,mode:gameState.mode,code:gameState.code};
  },true);
  function valid(g){return live()&&g.el.isConnected&&g.mode===gameState.mode&&g.code===gameState.code;}
  document.addEventListener('pointermove',e=>{
    const g=gesture;if(!g||g.id!==e.pointerId)return;
    if(!valid(g)){clear();return;}
    if(!g.ghost&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<8)return;
    if(!g.ghost){
      if(g.skipped)return;
      if(g.config.cancel&&g.config.group().length>1&&performance.now()-g.started<500){g.skipped=true;return;}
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
    const cancel=!moved&&!g.skipped&&g.config.cancel&&valid(g)&&performance.now()-g.started>=500;
    clear();if(!moved&&!cancel&&!g.skipped)return;e.preventDefault();block={until:performance.now()+400,x:e.clientX,y:e.clientY};
    if(cancel)g.config.cancel();else if(t)g.config.commit(t);
  },true);
  document.addEventListener('contextmenu',e=>{if(gesture?.config.cancel&&gesture.el.contains(e.target))e.preventDefault();},true);
  window.addEventListener('blur',clear);
  document.addEventListener('pointercancel',clear,true);
  document.addEventListener('dragstart',e=>{if(source(e.target))e.preventDefault();},true);
  document.addEventListener('click',e=>{if(block&&e.detail&&performance.now()<block.until&&Math.hypot(e.clientX-block.x,e.clientY-block.y)<20){e.preventDefault();e.stopImmediatePropagation();block=null;}},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')clear();},true);
  const within=(el,region)=>el&&region?.contains(el)?region:null;
  // Private draft selections. Keys are game-owned card IDs or board coordinates.
  function selection(limit=Infinity){
    const picked=new Map();
    function mark(node,on){node.toggleAttribute('data-fg-selected',on);node.setAttribute('aria-pressed',String(on));}
    function clear(){for(const n of picked.values())mark(n,false);picked.clear();}
    function toggle(key,node){
      if(picked.has(key)){picked.delete(key);mark(node,false);}
      else if(picked.size<limit){picked.set(key,node);mark(node,true);}
    }
    return {toggle,clear,keys:key=>picked.has(key)?[...picked.keys()]:[key],
      nodes:(key,node)=>picked.has(key)?[...picked.values()]:[node],all:()=>[...picked.keys()]};
  }
  return {bind,within,selection};
})();
