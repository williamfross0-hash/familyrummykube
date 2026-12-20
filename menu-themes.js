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
 section.append(make('h4','text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2','Menu themes'));
 const grid=make('div','grid grid-cols-1 sm:grid-cols-2 gap-2.5');section.append(grid);content.append(section);
 const art={leather:'table-art/florentine-leather.webp',malachite:'table-art/malachite.webp',lapis:'table-art/lapis-mosaic.webp',kyoto:'life-art/kyoto.webp',celestial:'table-art/celestial-chart.webp',watercolor:'life-art/painted.webp',oak:'atelier-art/oak.webp',cartoon:'cartoon-art/cloud/board.webp',delft:'life-art/delft.webp'};
 function swatch(theme,large=false){
  const box=make('div','fg-menu-swatch'+(large?' fg-menu-swatch-large':''));
  box.style.setProperty('--swatch-field',theme.field);
  box.style.setProperty('--swatch-panel',theme.panel);
  box.style.setProperty('--swatch-accent',theme.accent);
  if(art[theme.id])box.style.setProperty('--swatch-art','url("'+art[theme.id]+'")');
  box.setAttribute('role','img');box.setAttribute('aria-label',theme.name+' theme artwork');
  return box;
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
   const test=make('button','preview-button','Preview');test.type='button';test.setAttribute('aria-label','Preview '+t.name);test.onclick=()=>preview(t);actions.append(buy,test);row.append(info,actions);grid.append(row);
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

/* The original catalogs and all registered board sets share item controls.
   Decoration is idempotent and does not change a button's existing handler,
   the price, inventory, ownership or disabled state. */
(()=>{
 const shop=document.getElementById('modal-shop'),content=document.getElementById('shop-content');
 if(!shop||!content)return;
 const roles=[[/^active\b/i,'active'],[/^(equip|apply)$/i,'equip'],[/^unlock\b/i,'unlock'],[/^(try on table|preview)$/i,'preview'],[/^done$/i,'done'],[/^reset purchases and scrapbooks$/i,'reset']];
 let frame=0;
 function update(){
  frame=0;
  for(const b of shop.querySelectorAll('button')){
   const role=roles.find(([re])=>re.test(b.textContent.trim()))?.[1];
   if(role)b.dataset.fgAction=role;
   else if(b.hasAttribute('data-fg-action'))delete b.dataset.fgAction;
  }
  if(shop.dataset.section!=='profile'||shop.classList.contains('hidden'))return;
  const profile=content.querySelector('[data-shop-section="profile"]');
  if(!profile||!content.clientHeight)return;
  // Normal layout is readable at full scale. Only exceptionally short
  // viewports need proportional fitting; keep every warning and action.
  profile.style.zoom='1';
  const cs=getComputedStyle(content);
  const room=content.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-2;
  let scale=1;
  for(let i=0;i<4&&room>0;i++){
   const used=profile.offsetHeight*scale;
   if(used<=room+1)break;
   scale*=room/used;profile.style.zoom=String(scale);
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 new MutationObserver(schedule).observe(content,{childList:true,subtree:true,characterData:true});
 new MutationObserver(schedule).observe(shop,{attributes:true,attributeFilter:['class','data-section']});
 new ResizeObserver(schedule).observe(content);
 window.addEventListener('resize',schedule);
 schedule();
})();


/* Preserve every reward fact, with less redundant wording only on the two
   extremely small Coins layouts. Restore the original text at every other size. */
(() => {
 const list=document.querySelector('#shop-content > section[data-shop-section="overview"] ul');
 if(!list||list.children.length!==10)return;
 const rows=[...list.children],original=rows.map(li=>li.innerHTML);
 const compact=[
  ['500,000',' starting coins per new profile.'],
  ['+200,000',' daily bonus once per local calendar day.'],
  ['+40,000',' per eligible completed non-casino hand/round.'],
  ['+150,000',' extra for a standard win (190,000 total).'],
  ['500,000 total',' including completion reward for wins in Monopoly, Life, Chutes and Ladders, Connect Four, Reversi, Chess, Checkers, Battleship, Yahtzee, Scrabble, Candy Land or Go.'],
  ['+500,000',' birthday gift: first win earning a winner celebration on your birthday or first visit within the next seven days each year. Birthdate: Shop → Backup.'],
  ['+300,000',' every third consecutive completed non-casino game win. A completed loss resets streak.'],
  ['Poker and Texas Hold’em:',' win pot or a share.'],
  ['Craps:',' winning line bets pay even money. Field, Any Seven, Any Craps and odds payouts: Help → Craps. Ten optional sets cost 300,000 coins each.'],
  ['Blackjack:',' regular win pays 1:1 profit, natural 3:2, plus returned stake. Push returns stake only.']
 ];
 const mq=matchMedia('(max-width:340px) and (orientation:portrait), (max-height:335px) and (orientation:landscape)');
 function update(){
  rows.forEach((li,i)=>{
   if(!mq.matches){li.innerHTML=original[i];return;}
   const strong=document.createElement('strong');strong.textContent=compact[i][0];li.replaceChildren(strong,document.createTextNode(compact[i][1]));
  });
 }
 mq.addEventListener('change',update);update();
})();
