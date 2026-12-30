/* Compact estate multi-choice action sheet. All original rule buttons and
   handlers are retained; pages navigate them without vertical gameplay scroll.
   No change for single-action, paid mascot or roomy layouts. */
(()=>{
  const media=matchMedia('(max-width:359px) and (orientation:portrait), (max-width:700px) and (max-height:350px) and (orientation:landscape)');
  const grouped=new Map();
  function scope(row,alreadyGrouped=false){
    const root=document.querySelector('#screen-game');
    const table=root?.querySelector('.fg-board-table');
    if(!media.matches||!root||!table||!['life','monopoly'].includes(root.dataset.pieceType)||root.hasAttribute('data-wide-mascots'))return false;
    const count=Number(table.dataset.seatCount),min=innerWidth<=359&&innerHeight>=innerWidth?5:7;
    return count>=min&&count<=8&&!table.querySelector('.studio-pet:not([data-local-pet][data-team="poke-smiley"])')&&(alreadyGrouped||row.children.length>1);
  }
  function create(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
  function ungroup(row){
    const g=grouped.get(row);if(!g)return;
    if(g.dialog.open)g.dialog.close();
    g.dialog.remove();
    if(g.side){
      const {side,rail,note,original}=g.side;note.textContent=original;side.classList.remove('fg-cash-sheet-side');
      if(rail.isConnected)rail.append(side);
    }
    if(g.heading&&g.panel.isConnected)g.panel.prepend(g.heading);
    if(row.isConnected)row.replaceChildren(...g.buttons);
    row.classList.remove('fg-cash-sheet-trigger-row');
    grouped.delete(row);
  }
  // Dialog lives directly under the game screen, not the compact dock's
  // additional zoom context. Clean it when a normal game render removes its row.
  function prune(){
    for(const [old,g]of grouped)if(!old.isConnected){g.dialog.remove();grouped.delete(old);}
  }
  new MutationObserver(prune).observe(document.body,{childList:true,subtree:true});
  function attachSide(row,side){
    const g=grouped.get(row);
    if(!g||g.side||!side?.parentElement||!side.classList.contains('fg-rail-tools')||side.childElementCount!==1)return;
    const note=side.firstElementChild;
    if(!note.dataset.cashCompactSummary)return;
    g.side={side,rail:side.parentElement,note,original:note.textContent};
    // The actor/phase already appears in #turn-status-text. Keep all unique
    // transaction information while removing only the repeated phase label.
    note.textContent=note.dataset.cashCompactSummary;
    side.classList.add('fg-cash-sheet-side');g.panel.append(side);
  }
  function group(row,panel){
    prune();
    if(grouped.has(row))return;
    if(!scope(row))return;
    const buttons=[...row.children];
    if(!buttons.every(b=>b instanceof HTMLButtonElement))return;
    const heading=panel.querySelector(':scope>h3');
    const dialog=create('dialog','fg-cash-action-sheet');
    const title=create('h3','',heading?.textContent||'Choose action');
    title.id='fg-cash-sheet-title';dialog.setAttribute('aria-labelledby',title.id);
    dialog.append(title);
    const actionList=create('div','fg-cash-action-sheet-list');
    dialog.append(actionList);
    const controls=create('div','fg-cash-action-sheet-nav');
    const previous=create('button','','Previous'),next=create('button','','Next'),position=create('span','',''),cancel=create('button','','Cancel');
    controls.append(previous,position,next,cancel);dialog.append(controls);
    let current=0, opener=create('button','castle-action fg-cash-action-open','Choose action ('+buttons.length+')');
    opener.disabled=buttons.every(b=>b.disabled);opener.setAttribute('aria-haspopup','dialog');
    opener.type=previous.type=next.type=cancel.type='button';
    const pages=()=>Math.ceil(buttons.length/(innerHeight<=350?2:4));
    function paint(){
      const per=innerHeight<=350?2:4;
      current=Math.min(current,pages()-1);
      actionList.replaceChildren(...buttons.slice(current*per,(current+1)*per));
      position.textContent=(current+1)+' / '+pages();
      previous.disabled=current===0;next.disabled=current===pages()-1;
    }
    previous.addEventListener('click',()=>{if(current>0){current--;paint()}});
    next.addEventListener('click',()=>{if(current+1<pages()){current++;paint()}});
    cancel.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{if(row.isConnected&&opener.isConnected)opener.focus()});
    actionList.addEventListener('click',e=>{
      // Only the real original game button can commit. Close top layer before
      // its unchanged normal onclick runs; no synthetic invocation or rule rewrite.
      if(buttons.includes(e.target.closest('button'))&&!e.target.closest('button').disabled)dialog.close();
    },true);
    function fitOpener(){
      let z=opener.currentCSSZoom;
      if(!(z>0)&&opener.offsetWidth)z=opener.getBoundingClientRect().width/opener.offsetWidth;
      if(z>0)opener.style.setProperty('--fg-cash-opener-target',(44/z)+'px');
    }
    function fitPhysicalTargets(){
      // The global display-fit may still zoom the whole screen. Resolve the
      // actual CSS zoom (not hardware DPR or an assumed media scale).
      let z=dialog.currentCSSZoom;
      if(!(z>0)&&dialog.offsetWidth)z=dialog.getBoundingClientRect().width/dialog.offsetWidth;
      if(z>0)dialog.style.setProperty('--fg-cash-target',(44/z)+'px');
    }
    opener.addEventListener('click',()=>{if(dialog.open)return;current=0;paint();dialog.showModal();fitPhysicalTargets()});
    if(heading)heading.remove(); // Exact same phase/actor remains in #turn-status-text and here.
    row.classList.add('fg-cash-sheet-trigger-row');
    row.replaceChildren(opener);document.querySelector('#screen-game').append(dialog);
    grouped.set(row,{dialog,heading,panel,buttons,paint,fitPhysicalTargets,fitOpener});
    attachSide(row,document.querySelector('#screen-game .fg-rail-tools.estate-side'));
    requestAnimationFrame(()=>{if(grouped.has(row)){if(!scope(row,true))ungroup(row);else fitOpener()}});
  }
  function refresh(){
    for(const [row,g]of grouped){
      if(!row.isConnected){g.dialog.remove();grouped.delete(row);continue;}
      // Rebuild after viewport scope exits; never lose original buttons.
      if(!scope(row,true)){ungroup(row);continue;}
      g.fitOpener();if(g.dialog.open){g.paint();g.fitPhysicalTargets()}
    }
    document.querySelectorAll('#screen-game .estate-actions').forEach(row=>{
      if(!grouped.has(row)&&row.parentElement)group(row,row.parentElement);
    });
  }
  window.addEventListener('resize',refresh);
  window.FGCashActions={group,attachSide};
})()
