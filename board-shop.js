// All game-set sections use the same desktop tabs and phone picker as the original shop.
function registerBoardShop({mode,title,themes,ownedKey,selectedKey,cost,skin,token,preview,previewToken,previewCount,includeCartoons=true,decorateSwatch,applyOnUnlock=true}){
  if(includeCartoons&&!['craps','clue','catan','sorry','azul','labyrinth'].includes(mode))for (const {id,name,light,dark} of cartoonCollections) themes.push([id,name,light,dark,name+' board and pieces.']);
  const currentTheme=()=>themes.find(t=>t[0]===wallet[selectedKey]&&(wallet[ownedKey]||[]).includes(t[0]))||themes[0];
  if(token){(window.FGBoardShopSamples ||= new Map()).set(mode,(parent)=>{
    const sample=cardElement(parent,'div','','board-piece-samples');const t=currentTheme();skin(sample,t);
    for(let i=0;i<3;i++)token(sample,t,i);if(!sample.childElementCount)sample.remove();
  });}
  const sampleCount=previewCount||({monopoly:8,life:8,chutes:8,candyland:4,chess:12,checkers:4,battleship:5,connectfour:2,reversi:2,go:2,scrabble:8,yahtzee:5,clue:1,sorry:1,labyrinth:1,catan:1,azul:1}[mode]||3);
  const key='sets-'+mode;
  const tabs=$('desktop-shop-tabs');
  const tab=document.createElement('button');tab.textContent=title;
  tabs.insertBefore(tab,tabs.querySelector('[data-shop-tab="profile"]'));
  tab.type='button';tab.dataset.shopTab=key;tab.setAttribute('aria-pressed','false');
  const template=document.querySelector('#shop-content > [data-shop-section="themes"]');
  const section=template.cloneNode(false);section.dataset.shopSection=key;$('shop-content').append(section);
  const heading=template.querySelector('h4').cloneNode(false);heading.textContent=title;section.append(heading);
  const grid=cardElement(section,'div','',template.querySelector('.grid').className);
  const style=document.createElement('style');style.textContent='#modal-shop[data-section="'+key+'"] #shop-content > [data-shop-section="'+key+'"]{display:block}';document.head.append(style);
  function showPreview(index){
    const dialog=document.createElement('dialog');dialog.className='board-look';dialog.setAttribute('aria-label',title+' preview');
    const header=cardElement(dialog,'header'),name=cardElement(header,'h2');
    cardElement(header,'button','Close').onclick=()=>dialog.close();
    const stage=cardElement(dialog,'div','','board-look-stage');
    const footer=cardElement(dialog,'footer');
    function switchSet(step){index=(index+step+themes.length)%themes.length;draw();}
    cardElement(footer,'button','← Previous').onclick=()=>switchSet(-1);
    const status=cardElement(footer,'span');status.setAttribute('aria-live','polite');
    cardElement(footer,'button','Next →').onclick=()=>switchSet(1);
    function draw(){
      const theme=themes[index];stage.replaceChildren();skin(stage,theme);
      name.textContent=theme[1];status.textContent=title+' · '+(index+1)+' / '+themes.length;
      preview(stage,theme);
      if(token||previewToken){
        const board=stage.querySelector('.estate-board,.classic-display,.at-stage,.cp-mat,.y-layout')||stage.firstElementChild;
        if(board){
          board.classList.add('fg-preview-board');
          const sample=cardElement(['life','reversi'].includes(mode)?stage:board,'div','','fg-preview-piece-row');
          sample.setAttribute('aria-label','Matching playing pieces for '+theme[1]);
          sample.style.setProperty('--preview-columns',sampleCount>8?Math.ceil(sampleCount/2):sampleCount);
          for(let i=0;i<sampleCount;i++)(previewToken||token)(sample,theme,i);
          if(!sample.childElementCount)sample.remove();
        }
      }
    }
    dialog.onclose=()=>dialog.remove();document.body.append(dialog);draw();dialog.showModal();
  }
  function swatch(row,name){
    const box=cardElement(row,'div','','estate-swatch');
    const scene=row.style.getPropertyValue('--estate-scene');
    const src=scene.match(/^url\(["']?([^"')]+)["']?\)$/)?.[1];
    if(!src)return box; // CSS gradients and the default scene variable already paint directly.
    box.style.background='linear-gradient(145deg,var(--estate-light),var(--estate-dark))';
    box.style.overflow='hidden';
    const img=new Image();
    img.alt='';
    img.style.cssText='width:100%;height:100%;object-fit:cover;display:block';
    img.onerror=()=>{
      if(!box.isConnected)return;
      if(!img.dataset.retried){
        img.dataset.retried='1';
        const retry=new URL(src,document.baseURI);retry.searchParams.set('thumbnail','retry');
        img.src=retry.href;
      }else{
        box.textContent=name[0];box.title='Image unavailable · '+name;
        box.style.cssText+=';display:grid;place-items:center;color:white;text-shadow:0 1px 3px #000;font:bold 1.2rem Georgia';
      }
    };
    box.append(img);img.src=src;return box;
  }
  function paint(){
    grid.replaceChildren();
    themes.forEach((theme,index)=>{
      const [id,name]=theme,active=currentTheme()[0]===id,owned=id==='basic'||(wallet[ownedKey]||[]).includes(id);
      const row=cardElement(grid,'div','','board-offer');skin(row,theme);
      const thumbnail=swatch(row,name);if(decorateSwatch)decorateSwatch(thumbnail,theme);const info=cardElement(row,'div');cardElement(info,'strong',name);
      cardElement(info,'small',active?'Equipped':owned?'Owned':cost.toLocaleString('en-US')+' coins');
      const actions=cardElement(row,'div','','shop-design-actions');
      const buy=cardElement(actions,'button',active?'Active ✓':owned?'Equip':'Unlock','castle-action');buy.disabled=active||(!owned&&wallet.coins<cost);
      buy.onclick=()=>{wallet=loadWallet();const unlocking=id!=='basic'&&!(wallet[ownedKey]||[]).includes(id);if(unlocking){
        if(wallet.coins<cost)return paint();wallet.coins-=cost;(wallet[ownedKey]||=[]).push(id);}
        if(!unlocking||applyOnUnlock)wallet[selectedKey]=id;saveWallet();updateWalletDisplays();paint();if(gameState?.mode===mode)renderCurrentScreen();};
      const tryOn=cardElement(actions,'button','Try on table','preview-button');tryOn.setAttribute('aria-label','Try '+name+' on table');tryOn.onclick=()=>showPreview(index);
    });
  }
  tab.addEventListener('click',paint);
  const render=renderShopModal;renderShopModal=function(){render();if($('modal-shop').dataset.section===key)paint();};
  return currentTheme;
}

// Sort named offers within each grid and apply the current visibility filter.
(()=>{
 const shop=$('modal-shop'),content=$('shop-content');
 const guide=$('help-panel-howto');
 if(guide){const p=document.createElement('p');p.textContent='Family editions list their rule changes in the lobby. Choose Shop to visit the current game’s shop section. Shop items are listed by name. Use Owned for all your sets or Equipped for the set currently in use. Select Try on table to see full-size artwork.';guide.append(p);}
 const picker=document.createElement('select');picker.setAttribute('aria-label','Filter shop items');
 for(const [value,label] of [['all','All items'],['owned','Owned'],['equipped','Equipped']])picker.add(new Option(label,value));
 FGMenuOrder.select(picker);
 const label=document.createElement('label');label.className='family-tool-link';label.append('Show ',picker);content.before(label);
 const empty=document.createElement('p');empty.textContent='No matching items in this section.';content.after(empty);empty.hidden=true;
 function filter(){
  const section=shop.dataset.section,area=content.querySelector('[data-shop-section="'+CSS.escape(section||'')+'"]');
  const rows=area?[...area.querySelectorAll('.grid > div')]:[];
  label.hidden=!rows.length;let visible=0;
  const byGrid=new Map(), titles=new Map();
  for(const row of rows){
   const title=row.dataset.menuLabel||row.querySelector('strong,h3,h4,.font-semibold,.font-bold')?.textContent.trim();
   if(!title)continue;
   titles.set(row,title);
   const items=byGrid.get(row.parentElement)||[];
   items.push(row);byGrid.set(row.parentElement,items);
  }
  for(const [grid,items] of byGrid)FGMenuOrder.list(grid,items,
    row=>titles.get(row));
  for(const row of rows){
   const action=row.querySelector('.shop-design-actions button,button');const text=action?.textContent.trim()||'';
   const badges=Array.from(row.querySelectorAll('small,.text-xs,[class~="text-[11px]"]'),el=>el.textContent.trim());
   const equipped=/^(active|equipped)/i.test(text)||badges.includes('Equipped');
   const owned=equipped||/^equip$/i.test(text)||badges.includes('Owned');
   const show=picker.value==='all'||(picker.value==='owned'?owned:equipped);
   row.style.display=show?'':'none';if(show)visible++;
  }
  empty.hidden=!rows.length||visible>0;
 }
 picker.onchange=filter;new MutationObserver(filter).observe(content,{childList:true,subtree:true});
 new MutationObserver(filter).observe(shop,{attributes:true,attributeFilter:['data-section','class']});
 const shortcut=document.createElement('button');shortcut.type='button';shortcut.textContent='Shop';shortcut.className='castle-action';$('btn-open-shop-lobby').after(shortcut);
 const note=document.createElement('p');note.className='text-sm text-amber-100';$('lobby-mode-badge').parentElement.after(note);
 window.updateEditionLobby=mode=>{
  const tab=document.querySelector('[data-shop-tab="sets-'+CSS.escape(mode)+'"]');shortcut.hidden=!tab;
  note.textContent=window.familyEditionNote?.(mode)||'';note.hidden=!note.textContent;
  shortcut.onclick=()=>{openShopModal();tab?.click();const phone=$('phone-shop-section');if(phone)phone.value='sets-'+mode;filter()};
 };
})();
