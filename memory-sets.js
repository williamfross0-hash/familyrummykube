// Concentration uses its own equipable sets, sharing original family artwork.
// A single fixed back is used for every covered card: never derive a back from a hidden face.
const FGMemorySets=(()=>{
  const emblems=['anchor','bolt','compass','crown','diamond','flower','heart','leaf','moon','music','paw','rocket'];
  const studioKeys=['frog','lost','opal','toast','post'];
  const themes=[['basic','Heirloom Emblems','#f5e3bd','#602d31','Classic illustrated emblems']];
  for(const key of studioKeys){
    const id='studio-'+key, art=SHOP_CARD_FACES.find(x=>x.id===id);
    themes.push([id,art.name,'#f7e7c8','#304d54',art.name+' memory deck']);
  }
  // registerBoardShop adds the five matching cartoon collections.
  const ranks='2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  function directory(id){
    return id.startsWith('studio-')?'deck-art/studio/'+id.slice(7)+'/':cartoonById.get(id)?.dir;
  }
  function skin(node,t){
    const id=t[0],dir=directory(id);
    node.dataset.memoryTheme=id;
    node.style.setProperty('--estate-light',t[2]);node.style.setProperty('--estate-dark',t[3]);
    node.style.setProperty('--estate-scene',dir?'url("'+dir+'table.webp")':'linear-gradient(135deg,#81514a,#4b1828)');
  }
  function back(t){
    const id=t[0],dir=directory(id);
    if(!dir)return 'radial-gradient(ellipse at center,#d9ae68 0 3%,transparent 4% 15%,#d9ae68 16% 18%,transparent 19% 46%,#d9ae68 47% 49%,transparent 50%),repeating-linear-gradient(45deg,#692b32 0 6px,#a4544c 6px 7px,#692b32 7px 13px)';
    return 'url("'+dir+(id.startsWith('studio-')?'b1.webp':'back-1.webp')+'")';
  }
  function paintCard(node,state,t){
    node.dataset.memoryTheme=t[0];
    node.dataset.memoryState=state===0?'collected':state===null?'down':'up';
    if(state===0)return 'Collected';
    node.classList.add('memory-piece');
    if(state===null){node.style.setProperty('--memory-back',back(t));return 'Face-down card';}
    const index=state-2;
    const item=SHOP_CARD_FACES.find(x=>x.id===t[0])?.rankArt?.[ranks[index]];
    const caption=item?.name?.split(' · ')[0]||emblems[index];
    // The original 250×360 emblem artwork occupies an 84px-high region at
    // y=93. Use a centered 94px crop viewport, not a stretched full image.
    const parent=t[0]==='basic'?cardElement(node,'span','','memory-emblem-window'):node;
    const image=cardElement(parent,'img');image.src=item?.picture||'emblem-art/'+emblems[index]+'.webp';image.alt='';
    if(t[0]==='basic')cardElement(node,'small',caption,'memory-caption');
    return caption;
  }
  const current=registerBoardShop({mode:'concentration',title:'Concentration sets',themes,ownedKey:'concentrationSets',selectedKey:'concentrationTheme',cost:300000,skin,
    preview(stage,t){
      const grid=cardElement(stage,'div','','memory-shop-preview');grid.setAttribute('role','img');grid.setAttribute('aria-label',t[1]+' memory card back and twelve matching faces');
      for(const state of [null,...Array.from({length:12},(_,i)=>i+2)]){
        const card=cardElement(grid,'div','','memory-preview-card');const label=paintCard(card,state,t);
        card.title=label;card.setAttribute('aria-label',label);
      }
    }});
  return {current,skin,paintCard};
})();
