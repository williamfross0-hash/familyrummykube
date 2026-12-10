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
  let kind, item, position, showBack, count;
  function render() {
    felt.replaceChildren();
    const showingTheme = kind === 'themes';
    const theme = showingTheme ? SHOP_THEMES[position] : SHOP_THEMES.find(t => t.id === wallet.equippedTheme);
    felt.style.background = theme?.preview || '#124536';
    felt.classList.toggle('theme-sample',showingTheme);
    dialog.querySelector('[data-flip]').hidden = showingTheme;
    if (showingTheme) {
      count = SHOP_THEMES.length;
      dialog.querySelector('footer').hidden = false;
      dialog.querySelector('h2').textContent = theme.name;
      dialog.querySelector('[role=status]').textContent = 'Table theme · '+(position+1)+' / '+count;
      for (const control of dialog.querySelectorAll('[data-prev],[data-next]')) control.disabled = count < 2;
      for (const card of ['A♠','Q♥','7♣']) cardElement(felt,'span',card,'castle-card');
      return;
    }
    const tiles = kind === 'tiles';
    dialog.querySelector('footer').hidden = tiles;
    if (tiles) {
      [1,8,13].forEach((number,i) => {
        const tile = createTileElement({number,color:['red','blue','orange'][i]});
        tile.dataset.tilePreview = item.tileMotion || '';
        tile.style.background = item.preview;
        felt.append(tile);
      });
      return;
    }
    const face = kind === 'faces' ? item : equippedFace();
    const back = kind === 'backs' ? item : SHOP_CARD_BACKS.find(b => b.id === equippedBackId()) || SHOP_CARD_BACKS[0];
    const scenes = back.sceneCount || back.sunrises?.length || 1;
    count = showBack ? scenes : 52;
    position %= count;
    for (let i=0; i<5; i++) {
      const index = (position+i)%52;
      if (showBack) {
        const card = cardElement(felt,'span','','castle-card back');
        const scene = (position+i)%scenes;
        card.dataset.tableBack = back.id;
        if (back.paintScene) back.paintScene(card,scene);
        else card.style.setProperty('--card-back',back.sunrises ? 'url("'+back.sunrises[scene]+'")' : cardBackArt(back));
        card.setAttribute('aria-label',back.name+' · back '+(scene+1));
      } else {
        const suit=suits[Math.floor(index/13)], card=cardElement(felt,'span',ranks[index%13]+suit,'castle-card');
        card.classList.toggle('red',suit==='♥'||suit==='♦');
        paintFace(card,face);
      }
    }
    dialog.querySelector('[role=status]').textContent = (showBack ? 'Backs' : 'Faces')+' · '+(position+1)+' / '+count;
    dialog.querySelector('[data-prev]').disabled=dialog.querySelector('[data-next]').disabled=count===1;
  }
  function open(group, choice) {
    kind=group;item=choice;position=group==='themes' ? SHOP_THEMES.indexOf(choice) : 0;showBack=group==='backs';
    dialog.querySelector('h2').textContent=item.name;
    render();dialog.showModal();
  }
  dialog.querySelector('[data-prev]').onclick=()=>{position=(position+count-1)%count;render()};
  dialog.querySelector('[data-next]').onclick=()=>{position=(position+1)%count;render()};
  dialog.querySelector('[data-flip]').onclick=()=>{showBack=!showBack;render()};
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{if (!dialog.open) felt.replaceChildren()});
  const previous=renderShopModal;
  renderShopModal=function(){
    previous();
    for (const [group,grid,items] of [
      ['themes','shop-themes-grid',SHOP_THEMES],['tiles','shop-tiles-grid',SHOP_TILES],
      ['backs','shop-cardbacks-grid',SHOP_CARD_BACKS.filter(b=>!b.retired||wallet.ownedCardBacks.includes(b.id))],
      ['faces','shop-cardfaces-grid',SHOP_CARD_FACES]
    ]) {
      Array.from($(grid).children).forEach((row,i)=>{
        const buy=row.lastElementChild, actions=document.createElement('div');
        actions.className='shop-design-actions';row.append(actions);actions.append(buy);
        const button=cardElement(actions,'button','Try on table','preview-button');
        button.type='button';button.setAttribute('aria-label','Try '+items[i].name+' on table');
        button.onclick=()=>open(group,items[i]);
      });
    }
  };
})();
