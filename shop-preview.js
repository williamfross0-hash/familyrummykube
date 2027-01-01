// Render a temporary table using the same art painters as the game.
(() => {
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const suits = ['♣','♦','♥','♠'];
  const dialog = document.createElement('dialog');
  dialog.id = 'design-preview';
  dialog.setAttribute('aria-labelledby','preview-title');
  dialog.innerHTML = '<header><h2 id="preview-title"></h2><button type="button" data-close>Close</button></header><section class="preview-felt" aria-label="Sample table"></section><footer><button type="button" data-prev aria-label="Previous design">←</button><span role="status"></span><button type="button" data-next aria-label="Next design">→</button><button type="button" data-flip>Flip cards</button></footer>';
  document.body.append(dialog);
  const felt = dialog.querySelector('section');
  const caption = document.createElement('p');
  caption.className = 'galaxy-caption';
  felt.after(caption);
  const footer = dialog.querySelector('footer');
  const title = dialog.querySelector('h2');
  const status = dialog.querySelector('[role=status]');
  const prev = dialog.querySelector('[data-prev]');
  const next = dialog.querySelector('[data-next]');
  const flip = dialog.querySelector('[data-flip]');
  let kind, item, position, showBack, count;
  function render() {
    felt.replaceChildren();
    caption.hidden = true;
    const showingTheme = kind === 'themes';
    const theme = showingTheme ? SHOP_THEMES[position] : SHOP_THEMES.find(t => t.id === wallet.equippedTheme);
    felt.style.background = theme?.preview || '#124536';
    felt.classList.toggle('theme-sample',showingTheme);
    flip.hidden = showingTheme;
    if (showingTheme) {
      count = SHOP_THEMES.length;
      footer.hidden = false;
      title.textContent = theme.name;
      status.textContent = 'Table theme · '+(position+1)+' / '+count;
      prev.disabled = next.disabled = count < 2;
      for (const card of ['A♠','Q♥','7♣']) cardElement(felt,'span',card,'castle-card');
      const mode=gameState?.mode;const samples=window.FGBoardShopSamples;
      (samples?.get(mode)||samples?.get('monopoly'))?.(felt);
      return;
    }
    const tiles = kind === 'tiles';
    footer.hidden = tiles;
    if (tiles) {
      const rack = document.createElement('div');
      rack.className = 'tile-theme-rack-preview';
      rack.setAttribute('aria-label',item.name + ' matching tile rack');
      window.paintTileRackDesign?.(rack,item);
      felt.append(rack);
      [1,8,13].forEach((number,i) => {
        const tile = createTileElement({number,color:['red','blue','orange'][i]});
        tile.dataset.tilePreview = item.tileMotion || '';
        tile.style.background = item.preview;
        rack.append(tile);
      });
      return;
    }
    const activeFace = equippedFace();
    const back = kind === 'backs' ? item : SHOP_CARD_BACKS.find(b => b.id === equippedBackId()) || SHOP_CARD_BACKS[0];
    const scenes = back.sceneCount || back.sunrises?.length || 1;
    count = showBack ? scenes : 52;
    position %= count;
    if (showBack && back.id === 'crosshatch') {
      const [mission,subject,credit,url] = galaxyPhotos[position];
      const source = document.createElement('a');
      source.href=url; source.target='_blank'; source.rel='noopener noreferrer';
      source.textContent='NASA image record';
      caption.replaceChildren(mission+' · '+subject,document.createElement('br'),credit+' · ',source);
      caption.hidden=false;
    }
    // The responsive preview shows up to three cards.
    for (let i=0; i<3; i++) {
      const index = (position+i)%52;
      if (showBack) {
        const card = cardElement(felt,'span','','castle-card back');
        const scene = (position+i)%scenes;
        card.dataset.tableBack = back.id;
        const legacyMounted = window.FGLegacyBackMotion?.mount(card,back.id,scene);
        if (!legacyMounted && back.paintScene) back.paintScene(card,scene);
        else if (!legacyMounted) card.style.setProperty('--card-back',back.sunrises ? 'url("'+back.sunrises[scene]+'")' : cardBackArt(back));
        card.setAttribute('aria-label',back.id==='crosshatch' ? galaxyPhotos[scene].slice(0,2).join(' · ') : back.name+' · back '+(scene+1));
      } else {
        const suit=suits[Math.floor(index/13)], card=cardElement(felt,'span',ranks[index%13]+suit,'castle-card');
        card.classList.toggle('red',suit==='♥'||suit==='♦');
        if (kind === 'faces' && item !== activeFace) paintFace(card,item);
      }
    }
    status.textContent = (showBack ? 'Backs' : 'Faces')+' · '+(position+1)+' / '+count;
    prev.disabled=next.disabled=count===1;
  }
  function open(group, choice) {
    kind=group;item=choice;position=group==='themes' ? SHOP_THEMES.indexOf(choice) : 0;showBack=group==='backs';
    title.textContent=item.name;
    render();dialog.showModal();
  }
  prev.onclick=()=>{position=(position+count-1)%count;render()};
  next.onclick=()=>{position=(position+1)%count;render()};
  flip.onclick=()=>{showBack=!showBack;render()};
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{if (!dialog.open) felt.replaceChildren()});
  const previous=renderShopModal;
  renderShopModal=function(){
    previous();
    for(const img of document.querySelectorAll('#shop-cardfaces-grid img[data-native-url]'))window.FGFrameMotion?.setTempo(img,'thumb');
    for(const source of document.querySelectorAll('#shop-cardfaces-grid source[data-insect-rank]'))source.srcset='living-actions/native/insect-'+source.dataset.insectRank+'-thumb.webp';
    for (const [group,grid,items] of [
      ['themes','shop-themes-grid',SHOP_THEMES],['tiles','shop-tiles-grid',SHOP_TILES],
      ['backs','shop-cardbacks-grid',SHOP_CARD_BACKS.filter(b=>!b.retired||wallet.ownedCardBacks.includes(b.id))],
      ['faces','shop-cardfaces-grid',SHOP_CARD_FACES]
    ]) {
      Array.from($(grid).children).forEach((row,i)=>{
        row.dataset.menuLabel=items[i].name;
        const buy=row.lastElementChild, actions=document.createElement('div');
        actions.className='shop-design-actions';row.append(actions);actions.append(buy);
        const button=cardElement(actions,'button','Try on table','preview-button');
        button.type='button';button.setAttribute('aria-label','Try '+items[i].name+' on table');
        button.onclick=()=>open(group,items[i]);
        // Card backs use a public scene index (first artwork here), not any hidden rank/suit.
        if(group==='backs'){
          const item=items[i], kind=item.id.match(/^studio-(frog|toast|post)$/)?.[1];
          const name=kind&&kind+'-back-1', swatch=row.querySelector('.card-back-swatch');
          if(swatch)window.FGLegacyBackMotion?.mount(swatch,item.id,0,true);
          if(swatch&&item.id==='mythic-dragon'&&window.FGCurious&&!swatch.querySelector(':scope > .fg-curious-back')){
            // Public scene zero (A), never a hidden card value. Keep the existing
            // swatch image as a fallback until the portrait atlas is ready.
            swatch.style.position='relative';swatch.style.overflow='hidden';swatch.style.isolation='isolate';
            const slot=document.createElement('span');slot.className='fg-curious-back';
            swatch.append(slot);
            window.FGCurious.mount(slot,'dragon','A',{onReady:canvas=>{
              if(canvas.parentNode!==swatch||!canvas.getContext('2d'))return;
              canvas.setAttribute('aria-label',item.name+' card back');
              swatch.style.backgroundImage='radial-gradient(ellipse,#604630,#281c14)';
            }});
          }
          if(swatch&&window.FGFrameMotion?.nativeInfo[name]){
            swatch.style.position='relative';swatch.style.overflow='hidden';swatch.style.isolation='isolate';
            swatch.style.backgroundImage='url("deck-art/studio/'+kind+'/b1.webp")';
            const im=document.createElement('img');im.className='fg-living-back';
            im.alt=item.name+' card back';im.src='deck-art/studio/'+kind+'/b1.webp';
            im.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;border-radius:inherit';
            swatch.append(im);window.FGFrameMotion.mount(im,name,'authored back scene',{back:true});
          }
        }
      });
    }
  };
})();
