// Keep one physical, face-up discard pile and the existing public draw area.
(()=>{
 function arrangeGolf(){
  const screen=document.getElementById('screen-game');
  if(screen?.dataset.pieceType!=='golf')return;
  const panel=screen.querySelector('#castle-table > .castle-panel');
  const pair=panel?.querySelector('.castle-pile-pair');
  if(!pair)return;
  const discard=pair.querySelector('.counted-deck[aria-label^="Discards:"]');
  const discardRow=[...panel.querySelectorAll(':scope > .labeled-hand')].find(e=>e.querySelector('strong')?.textContent.trim()==='Discard');
  const face=discardRow?.querySelector('.castle-card:not(.back)');
  if(discard&&face){
   const count=discard.getAttribute('aria-label').match(/\d+/)?.[0];
   const pile=discard.closest('.counted-pile');
   const label=pile?.querySelector(':scope > span');
   if(label&&count)label.textContent='Discard · '+count;
   face.classList.add('golf-discard-face');
   if(Number(count)>1)face.dataset.golfStacked='';
   discard.replaceWith(face);discardRow.remove();
  }
  let supply=panel.querySelector(':scope > .golf-supply');
  if(!supply){supply=document.createElement('div');supply.className='golf-supply';panel.insertBefore(supply,pair);supply.append(pair);}
  for(const shown of panel.querySelectorAll(':scope > .labeled-hand'))supply.append(shown);
  // Preserve the existing node and drag handler. Only the card already
  // visible to this local player is moved; no opponent information is read.
  const drawn=screen.querySelector('#card-hand-dock .dock-cards>.castle-card');
  if(drawn){
   let station=supply.querySelector('.golf-drawn');
   if(!station){station=document.createElement('div');station.className='golf-drawn';
    const label=document.createElement('span');label.textContent='Your draw';station.append(label);supply.append(station);}
   station.append(drawn);
  }
  // Put each action alongside its actual tableau position. Retain the
  // original buttons and their click listeners, and their full accessible names.
  const actions=screen.querySelector('#card-hand-dock .dock-controls>.castle-row');
  const buttons=actions?[...actions.querySelectorAll(':scope>button')]:[];
  if(buttons.some(b=>b.textContent.trim().startsWith('Replace '))){
   const positions=['Top left','Top middle','Top right','Bottom left','Bottom middle','Bottom right'];
   const grid=document.createElement('div');grid.className='golf-action-grid';grid.setAttribute('aria-label','Choose a tableau position');
   for(const position of positions){
    const cell=document.createElement('div');cell.className='golf-action-slot';
    const label=document.createElement('span');label.textContent=position.replace('middle','mid');cell.append(label);
    for(const button of buttons.filter(b=>b.textContent.trim().endsWith(position))){
     const name=button.textContent.trim();
     button.setAttribute('aria-label',name);button.title=name;
     button.textContent=name.startsWith('Replace ')?'Swap':'Reveal';
     cell.append(button);
    }
    grid.append(cell);
   }
   actions.replaceWith(grid);
  }
  for(const button of screen.querySelectorAll('#card-hand-dock .dock-controls button')){
   const original=button.textContent.trim();
   if(original.startsWith('Discard draw & reveal ')){
    button.setAttribute('aria-label',original);
    button.textContent=original.replace('Discard draw & reveal ','Discard + reveal ');
   }
  }
 }
 const previous=renderGameTable;
 renderGameTable=function(...args){const result=previous.apply(this,args);arrangeGolf();return result;};
})();
