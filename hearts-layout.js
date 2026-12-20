// Use only the rank and suit already displayed publicly in each Hearts seat.
(()=>{
 function arrangeHearts(){
  const screen=document.getElementById('screen-game');
  if(screen?.dataset.pieceType!=='hearts')return;
  const panel=screen.querySelector('#castle-table > .castle-panel');
  const roster=panel?.querySelector(':scope > .hearts-seats');
  if(!roster||!panel.querySelector(':scope > h3')?.textContent.includes('Trick'))return;
  const existing=panel.querySelector(':scope > .hearts-trick');
  if(existing)return;
  const trick=document.createElement('div');trick.className='hearts-trick';
  trick.setAttribute('aria-label','Current trick');
  const plays=[];
  const rankValue=rank=>'23456789TJQKA'.indexOf(rank==='10'?'T':rank)+2;
  for(const seat of roster.querySelectorAll(':scope > .hearts-seat')){
   const slot=document.createElement('div');slot.className='hearts-trick-play';
   const shown=seat.querySelector(':scope > .live-play');
   const label=shown?.textContent.trim().replace(/\s/g,'')||'';
   const face=window.FGPublicCardFace?.(label,'hearts-trick-face');
   if(face){
    const name=document.createElement('small');
    name.textContent=seat.querySelector('.table-seat-name')?.textContent.trim().replace(/^▸\s*/,'')||'Player';
    face.dataset.zone='hearts-'+seat.dataset.backOwner;
    slot.append(face,name);
    plays.push({slot,value:rankValue(face.dataset.rank)});
   }
   if(shown&&(face||label==='—'||!label)){shown.replaceChildren();shown.dataset.heartsMoved='';}
  }
  // Rank order is presentation only; the original turn and trick order stays intact.
  plays.sort((a,b)=>a.value-b.value);
  for(const {slot} of plays)trick.append(slot);
  trick.style.setProperty('--hearts-trick-count',String(Math.max(1,plays.length)));
  panel.append(trick);
 }
 const original=renderGameTable;
 renderGameTable=function(...args){const result=original.apply(this,args);arrangeHearts();return result;};
})();
