// All game-set sections use the same desktop tabs and phone picker as the original shop.
function registerBoardShop({mode,title,themes,ownedKey,selectedKey,cost,skin,token,preview}){
  if(mode!=='craps')for (const {id,name,light,dark} of cartoonCollections) themes.push([id,name,light,dark,name+' board and pieces.']);
  const currentTheme=()=>themes.find(t=>t[0]===wallet[selectedKey]&&(wallet[ownedKey]||[]).includes(t[0]))||themes[0];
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
    }
    dialog.onclose=()=>dialog.remove();document.body.append(dialog);draw();dialog.showModal();
  }
  function swatch(row,name){
    const box=cardElement(row,'div','','estate-swatch');
    const scene=row.style.getPropertyValue('--estate-scene');
    const src=scene.match(/^url\(["']?([^"')]+)["']?\)$/)?.[1];
    if(!src)return; // CSS gradients and the default scene variable already paint directly.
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
    box.append(img);img.src=src;
    if(row.dataset.court){
      box.style.position='relative';
      const piece=cardElement(box,'span','','strategy-artwork');
      const column=mode==='chess'?2:7;
      piece.style.cssText='position:absolute;inset:2%;filter:drop-shadow(0 1px 2px #000);background:url("court-art/'+row.dataset.court+'.webp") '+(column*100/7)+'% 0 / 800% 200% no-repeat';
    }
  }
  function paint(){
    grid.replaceChildren();
    themes.forEach((theme,index)=>{
      const [id,name]=theme,active=currentTheme()[0]===id,owned=id==='basic'||(wallet[ownedKey]||[]).includes(id);
      const row=cardElement(grid,'div','','board-offer');skin(row,theme);
      swatch(row,name);const info=cardElement(row,'div');cardElement(info,'strong',name);
      cardElement(info,'small',active?'Equipped':owned?'Owned':cost.toLocaleString('en-US')+' coins');
      const actions=cardElement(row,'div','','shop-design-actions');
      const buy=cardElement(actions,'button',active?'Active ✓':owned?'Equip':'Unlock','castle-action');buy.disabled=active||(!owned&&wallet.coins<cost);
      buy.onclick=()=>{wallet=loadWallet();if(id!=='basic'&&!(wallet[ownedKey]||[]).includes(id)){
        if(wallet.coins<cost)return paint();wallet.coins-=cost;(wallet[ownedKey]||=[]).push(id);}
        wallet[selectedKey]=id;saveWallet();updateWalletDisplays();paint();if(gameState?.mode===mode)renderCurrentScreen();};
      const tryOn=cardElement(actions,'button','Try on table','preview-button');tryOn.setAttribute('aria-label','Try '+name+' on table');tryOn.onclick=()=>showPreview(index);
    });
  }
  tab.addEventListener('click',paint);
  const render=renderShopModal;renderShopModal=function(){render();if($('modal-shop').dataset.section===key)paint();};
  return currentTheme;
}
