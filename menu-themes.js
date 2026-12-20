/* Separate profile-owned themes for menus, not the game table. */
(()=>{
 const themes=[
  {id:'club',name:'Club Emerald',field:'#132d25',panel:'#15372d',accent:'#f6ce78',ink:'#fff8e9',button:'#282017'},
  {id:'leather',name:'Florentine Leather',field:'#2c1a15',panel:'#38241e',accent:'#e5ad65',ink:'#fff2df',button:'#382016'},
  {id:'malachite',name:'Malachite Pavilion',field:'#08352a',panel:'#103d2d',accent:'#c9e8a8',ink:'#f5fff2',button:'#173525'},
  {id:'lapis',name:'Lapis Gallery',field:'#10253f',panel:'#1b304c',accent:'#e9cc85',ink:'#f1f6ff',button:'#20233a'},
  {id:'kyoto',name:'Kyoto Lantern',field:'#2b1b29',panel:'#472b3c',accent:'#f7ccaf',ink:'#fff6f0',button:'#3c1c2a'},
  {id:'celestial',name:'Celestial Observatory',field:'#1c223e',panel:'#252b47',accent:'#d7c0ff',ink:'#faf6ff',button:'#24223e'},
  {id:'watercolor',name:'Watercolor Garden',field:'#264846',panel:'#385b53',accent:'#f3d7a9',ink:'#fffef5',button:'#243a32'},
  {id:'oak',name:'Golden Oak Grain',field:'#38261a',panel:'#513b25',accent:'#f7cf91',ink:'#fff8e8',button:'#2d1d10'},
  {id:'cartoon',name:'Cartoon Carnival',field:'#293b74',panel:'#523a81',accent:'#ffe36e',ink:'#fff9fb',button:'#342256'},
  {id:'delft',name:'Delft Porcelain',field:'#1d385e',panel:'#294c75',accent:'#dbf1ff',ink:'#f8fcff',button:'#143353'},
 ];
 const key='menu-themes';
 const owned=(w,id)=>id==='club'||Array.isArray(w.ownedMenuThemes)&&w.ownedMenuThemes.includes(id);
 const selected=w=>themes.find(t=>t.id===w.equippedMenuTheme&&owned(w,t.id))||themes[0];
 function equip(w,id){
  if(!themes.some(t=>t.id===id))return false;
  if(!owned(w,id)){
   if(!Array.isArray(w.ownedMenuThemes))w.ownedMenuThemes=[];
   w.ownedMenuThemes.push(id);
  }
  w.equippedMenuTheme=id;return true;
 }
 const apply=()=>{document.body.dataset.fgMenuTheme=selected(wallet).id;};
 const make=(tag,cls,text)=>{const element=document.createElement(tag);if(cls)element.className=cls;if(text!==undefined)element.textContent=text;return element;};
 const modal=$('modal-shop'),tabs=$('desktop-shop-tabs'),content=$('shop-content'),picker=$('phone-shop-section');
 if(!modal||!tabs||!content)return;
 const tab=make('button','','Menu themes');tab.type='button';tab.dataset.shopTab=key;tab.setAttribute('aria-pressed','false');
 const tableTab=tabs.querySelector('[data-shop-tab="themes"]');if(tableTab)tableTab.after(tab);else tabs.append(tab);
 const section=make('section');section.dataset.shopSection=key;
 section.append(make('h4','text-sm font-bold text-amber-200 mb-2','Menu themes'),
  make('p','text-xs mb-3','Choose a free theme for your main menu, lobby, shop and help screens. Your playing table and pieces stay unchanged.'));
 const grid=make('div','grid grid-cols-1 gap-3');section.append(grid);content.append(section);
 const art={leather:'table-art/florentine-leather.webp',malachite:'table-art/malachite.webp',lapis:'table-art/lapis-mosaic.webp',kyoto:'life-art/kyoto.webp',celestial:'table-art/celestial-chart.webp',watercolor:'life-art/painted.webp',oak:'atelier-art/oak.webp',cartoon:'cartoon-art/cloud/board.webp',delft:'life-art/delft.webp'};
 function swatch(theme,large=false){
  const box=make('div','fg-menu-swatch');box.style.setProperty('--swatch-field',theme.field);
  box.style.setProperty('--swatch-panel',theme.panel);box.style.setProperty('--swatch-accent',theme.accent);
  box.style.setProperty('--swatch-ink',theme.ink);box.style.setProperty('--swatch-button-ink',theme.button);
  if(art[theme.id])box.style.setProperty('--swatch-art','url("'+art[theme.id]+'")');
  const panel=make('div','','Family Games');
  if(large){
   const rooms=make('div','fg-preview-room-grid');
   const create=make('div','','Start Game');create.append(make('small','','Game Mode'),make('span','','Play solo'));
   const join=make('div','','Join a Family Room');join.append(make('small','','Room Code'),make('span','','Join room'));
   rooms.append(create,join);panel.append(rooms);
  }else panel.append(make('span','','Start Game'));
  box.append(panel);return box;
 }
 function preview(theme){
  const dlg=make('dialog','fg-menu-preview');dlg.setAttribute('aria-label',theme.name+' menu theme preview');
  const header=make('header');header.append(make('h2','',theme.name));const close=make('button','castle-action','Close');close.type='button';close.onclick=()=>dlg.close();header.append(close);
  dlg.append(header,swatch(theme,true));dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
 }
 function paint(){
  const chosen=selected(wallet).id;grid.replaceChildren();
  const order=[...themes].sort((a,b)=>Number(owned(wallet,b.id))-Number(owned(wallet,a.id)));
  for(const t of order){
   const active=t.id===chosen,has=owned(wallet,t.id);
   const row=make('div','fg-menu-offer');row.append(swatch(t));const info=make('div');info.append(make('strong','',t.name),make('small','',active?'Equipped':has?'Owned':'Free'));
   const actions=make('div','shop-design-actions');const buy=make('button','castle-action',active?'Active ✓':has?'Apply':'Unlock');buy.type='button';buy.disabled=active;
   buy.onclick=()=>{wallet=loadWallet();if(!equip(wallet,t.id)){paint();return;}saveWallet();updateWalletDisplays();apply();paint();};
   const test=make('button','preview-button','Preview');test.type='button';test.setAttribute('aria-label','Preview '+t.name);test.onclick=()=>preview(t);actions.append(buy,test);info.append(actions);row.append(info);grid.append(row);
  }
 }
 function addPicker(){if(picker&&!Array.from(picker.options).some(o=>o.value===key)){const option=new Option('Menu themes',key);const target=Array.from(picker.options).find(o=>o.value==='themes');if(target)target.after(option);else picker.add(option);}}
 function show(){modal.dataset.section=key;for(const b of tabs.querySelectorAll('button[data-shop-tab]'))b.setAttribute('aria-pressed',String(b===tab));addPicker();if(picker)picker.value=key;paint();}
 tab.addEventListener('click',show);picker?.addEventListener('change',()=>{if(picker.value===key)show();});
 const previousRender=renderShopModal;renderShopModal=function(...args){const result=previousRender.apply(this,args);addPicker();if(modal.dataset.section===key)paint();apply();return result;};
 const previousCosmetics=applyCosmetics;applyCosmetics=function(...args){const result=previousCosmetics.apply(this,args);apply();return result;};
 new MutationObserver(()=>{if(modal.dataset.section===key)paint();}).observe(modal,{attributes:true,attributeFilter:['data-section']});
 addPicker();apply();
})();
