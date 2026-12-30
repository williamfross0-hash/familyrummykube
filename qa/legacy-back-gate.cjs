// The actual shop + table wrappers and exact shared gate in a small DOM model.
// Verify existing poster/animated source selection; no browser pixel or SVG fps claim.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),baseline=process.argv.includes('--baseline');
let io,ro,modal=null;
const listeners={},mediaListeners=[];
const reduced={matches:false,addEventListener(n,fn){mediaListeners.push(fn)}};
const reduce=v=>{reduced.matches=v;mediaListeners.forEach(fn=>fn())};
class El {
 constructor(tag,id=''){this.tagName=tag.toUpperCase();this.id=id;this.parentNode=null;this.children=[];this.dataset={};this.attrs={};this.style={setProperty(n,v){this[n]=v}};this.className='';this.classList={toggle(){}};this.width=40;this.height=60;this.events={}}
 get isConnected(){return this===body||!!this.parentNode?.isConnected}
 get lastElementChild(){return this.children.at(-1)||null}
 append(...nodes){for(const n of nodes){n.remove();this.children.push(n);n.parentNode=this}}
 after(n){this.parentNode?.append(n)}
 remove(){const p=this.parentNode;if(p)p.children.splice(p.children.indexOf(this),1);this.parentNode=null}
 replaceChildren(){for(const n of this.children)n.parentNode=null;this.children=[]}
 set innerHTML(_){for(const k of ['section','footer','h2','[role=status]','[data-prev]','[data-next]','[data-flip]','[data-close]']){const n=new El('div');n.selector=k;this.append(n)}}
 setAttribute(n,v){this.attrs[n]=String(v)}
 querySelector(s){const direct=s.startsWith(':scope > '),selector=s.replace(':scope > ','');const match=n=>n.selector===selector||(selector[0]==='.'&&n.className.split(' ').includes(selector.slice(1)));for(const n of this.children){if(match(n))return n;if(!direct){const r=n.querySelector(s);if(r)return r}}return null}
 querySelectorAll(){return this.tableCards||[]}
 closest(s){for(let n=this;n;n=n.parentNode){if(s==='[hidden],[inert]'&&(n.hidden||n.inert))return n;if(s==='#shop-cardbacks-grid'&&n.id==='shop-cardbacks-grid')return n}return null}
 contains(e){for(let n=e;n;n=n.parentNode)if(n===this)return true;return false}
 addEventListener(n,v){this.events[n]=v}
 getBoundingClientRect(){return {width:this.width,height:this.height}}
 showModal(){modal=this;this.open=true}
 close(){this.open=false;modal=null;this.events.close?.()}
}
const body=new El('body'),grids={};for(const id of ['shop-themes-grid','shop-tiles-grid','shop-cardbacks-grid','shop-cardfaces-grid']){grids[id]=new El('div',id);body.append(grids[id])}
const holidays=['new-year','valentine','st-patrick','easter','memorial','independence','labor','thanksgiving'];
const hitem=id=>({id:id+'-scenes',name:id,sceneCount:13,sunrises:Array.from({length:13},(_,i)=>'deck-art/holidays/'+id+'/scenes.svg#'+(id==='halloween'?'still':'r')+(i+1))});
const cabins={id:'christmas-cabins',name:'Cabins',sceneCount:13,sunrises:Array.from({length:13},(_,i)=>'deck-art/christmas/cabins/'+(i+1)+'.svg')};
const saints={id:'catholic-saints',name:'Saints',sceneCount:13,paintScene(card,i){card.style.setProperty('--card-back','var(--fg-catholic-saints-back-'+(i+1)+')')}};
const sunrise={id:'bubble-sub',name:'Sunrise',sceneCount:52,paintScene(card,i){card.style.setProperty('--card-back','var(--glowing-sunrise-'+i+')')}};
const unsupported={id:'ordinary',name:'Other',sceneCount:1,picture:'other.webp'};
const halloween=hitem('halloween'),ownedArt={id:'owner-custom',name:'owner',ownerArt(){return 'owner-art'}};
const scenicItem=(id,theme,query)=>({id,name:theme,sceneCount:13,sunrises:Array.from({length:13},(_,i)=>'deck-art/collections/'+theme+'.svg?v='+query+'#r'+(i+1))});
const lighthouse=scenicItem('rocky-coast-light','lighthouses','beam2'),fireworks=scenicItem('midnight-fireworks','fireworks','clear');
const backs=[...holidays.map(hitem),halloween,cabins,saints,sunrise,lighthouse,fireworks,unsupported,ownedArt];
const css=u=>'url("'+u+'")';
const coldArt='linear-gradient(#342417, #342417)';
const cardBackArt=item=>item===saints?'var(--fg-catholic-saints-back-1)':item===sunrise?'var(--glowing-sunrise-0)':css(item.sunrises?.[0]||item.picture||'other.webp');
const swatches=new Map(),rows=new Map();function previous(){const grid=grids['shop-cardbacks-grid'];grid.replaceChildren();for(const item of backs){const row=new El('div'),swatch=new El('span'),buy=new El('button');swatch.className='card-back-swatch';swatch.style.backgroundImage=cardBackArt(item);row.append(swatch,buy);grid.append(row);swatches.set(item.id,swatch);rows.set(item.id,row)}}
class IO{constructor(cb){this.cb=cb;this.targets=new Set();io=this}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
class RO{constructor(cb){this.cb=cb;this.targets=new Set();ro=this}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
const window={},document={body,hidden:false,documentElement:{style:{setProperty(){}}},querySelectorAll:s=>s.startsWith('dialog')&&modal?[modal]:[],createElement:t=>new El(t),addEventListener:(k,v)=>listeners[k]=v,getElementById:id=>grids[id]};
const host={id:'host',isHost:true};const wallet={ownedCardBacks:backs.map(v=>v.id),equippedCardBack:'memorial-scenes'};
const gameState={players:[host],code:'public-room',roundNumber:2};
const context=vm.createContext({window,document,SHOP_CARD_BACKS:backs,SHOP_CARD_FACES:[],SHOP_THEMES:[],SHOP_TILES:[],wallet,gameState,myPlayerId:'host',collectionBackAliases:new Map(),equippedFace:()=>({}),cardBackArt,renderShopModal:previous,$:id=>grids[id],cardElement:(parent,tag)=>{const e=new El(tag);parent.append(e);return e},Image:class{constructor(){this.naturalWidth=112;this.naturalHeight=112}set src(v){this.url=v;this.onload?.()}removeAttribute(){this.url=null}},IntersectionObserver:IO,ResizeObserver:RO,matchMedia:()=>reduced,console,performance:{now:()=>0},requestAnimationFrame(){return 1},cancelAnimationFrame(){}});
function load(name,dir=root){vm.runInContext(fs.readFileSync(path.join(dir,name),'utf8'),context)}
load('living-set-motion.js');
if(!baseline)load('legacy-back-gate.js');
load('player-backs.js',baseline?path.join(root,'base'):root);
load('shop-preview.js',baseline?path.join(root,'base'):root);
const vis=(el,v)=>io.cb([{target:el,isIntersecting:v,intersectionRatio:v?1:0}]);
const refresh=()=>window.FGFrameMotion.refreshVisibility();
const posterURL=(family,n)=>['memorial','independence','labor','st-patrick','valentine','easter','new-year','thanksgiving'].includes(family)?'deck-art/holidays/'+family+'/poster-'+n+'.webp?v=rig129-exact-poster':'deck-art/holidays/'+family+'/scenes.svg#still'+n;
const expectedHoliday=(id,n,moving)=>moving&&id==='thanksgiving'&&(n===4||n===11)
  ?css('deck-art/holidays/thanksgiving/'+n+'-game.webp?v=rig63-holiday-flame')+', '+css(posterURL('thanksgiving',n))
  :moving&&id==='thanksgiving'&&(n===9||n===10)
    ?css('deck-art/holidays/thanksgiving/'+n+'-game.webp?v=rig64-holiday')+', '+css(posterURL('thanksgiving',n))
    :moving&&id==='thanksgiving'&&[1,2,3,5,6,7,8,12,13].includes(n)
      ?css('deck-art/holidays/thanksgiving/'+n+'-game.webp?v=rig95-thanksgiving-back')+', '+css(posterURL('thanksgiving',n))
      :moving&&({"independence":[10],"labor":[11],"memorial":[3],"st-patrick":[9]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig121-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"independence":[2],"labor":[2],"memorial":[1],"st-patrick":[11]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig120-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"valentine":[6]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig122-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"labor":[3],"memorial":[2]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig119-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"independence":[7],"labor":[4],"memorial":[11],"st-patrick":[6],"valentine":[1]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig118-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"labor":[9],"memorial":[8,13],"st-patrick":[8],"valentine":[3]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig117-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"independence":[8,11],"labor":[1],"st-patrick":[12],"valentine":[2]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig116-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"easter":[7],"independence":[1],"labor":[10],"valentine":[5]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig115-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"easter":[5],"independence":[5],"valentine":[11]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig114-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"easter":[8],"independence":[3,6],"valentine":[9]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig113-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"independence":[4],"labor":[13],"st-patrick":[7],"valentine":[8]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig112-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"easter":[9],"independence":[13],"labor":[12]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig111-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"independence":[9],"labor":[5],"valentine":[7]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig110-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"easter":[11],"memorial":[9]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig109-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"memorial":[4],"valentine":[13]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig108-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"easter":[3],"st-patrick":[13],"labor":[7]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig107-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"easter":[2],"valentine":[4],"labor":[8]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig106-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"easter":[10],"st-patrick":[4],"memorial":[7],"independence":[12]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig105-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"labor":[6],"st-patrick":[10],"easter":[13]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig104-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"valentine":[10,12],"memorial":[6]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig103-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"memorial":[5,10,12],"independence":[]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig101-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"easter":[6,12],"independence":[],"labor":[]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig99-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"valentine":[],"st-patrick":[1,2,3,5],"easter":[1,4]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig98-holiday-back')+', '+css(posterURL(id,n))
      :moving&&({"new-year":[1,2,3,4,5,6,7,8,9,10,11,12,13],"valentine":[]})[id]?.includes(n)
        ?css('deck-art/holidays/'+id+'/'+n+'-game.webp?v=rig97-holiday-back')+', '+css(posterURL(id,n))
      :css(moving?'deck-art/holidays/'+id+'/scenes.svg#r'+n:posterURL(id,n));
context.renderShopModal();
const sr=swatches.get('bubble-sub'), srStill=css('deck-art/sunrises/glow.svg#s1')+', '+css('deck-art/sunrises/01.svg?v=water#still'), srMotion=css('deck-art/sunrises/sunrise-1-thumb.webp?v=rig76-scenes')+', '+srStill;
assert.equal(sr.style.backgroundImage,coldArt);vis(sr,true);assert.equal(sr.style.backgroundImage,srMotion);reduce(true);assert.equal(sr.style.backgroundImage,srStill);reduce(false);assert.equal(sr.style.backgroundImage,srMotion);vis(sr,false);assert.equal(sr.style.backgroundImage,srStill);
const initialHoliday=(id,n)=>expectedHoliday(id,n,true).includes(', '+expectedHoliday(id,n,false))?coldArt:expectedHoliday(id,n,false);
const compactHoliday=(id,n)=>expectedHoliday(id,n,true).replace('-game.webp','-thumb.webp');
const a=swatches.get('memorial-scenes');
assert.equal(a.style.backgroundImage,initialHoliday('memorial',1),'baseline exposed animated art before actual visibility');
assert(io.targets.has(a)&&ro.targets.has(a));
assert.equal(a.dataset.motionVisible,'false');
vis(a,true);assert.equal(a.style.backgroundImage,compactHoliday('memorial',1));
assert.equal(swatches.get('halloween-scenes').style.backgroundImage,expectedHoliday('halloween',1,false));
assert(!io.targets.has(swatches.get('halloween-scenes')));
assert.equal(swatches.get('ordinary').style.backgroundImage,css('other.webp'));
assert(!io.targets.has(swatches.get('ordinary')));
document.hidden=true;listeners.visibilitychange();assert.equal(a.style.backgroundImage,expectedHoliday('memorial',1,false));document.hidden=false;listeners.visibilitychange();assert.equal(a.style.backgroundImage,compactHoliday('memorial',1));
reduce(true);assert.equal(a.style.backgroundImage,expectedHoliday('memorial',1,false));reduce(false);assert.equal(a.style.backgroundImage,compactHoliday('memorial',1));
a.width=0;ro.cb();assert.equal(a.style.backgroundImage,expectedHoliday('memorial',1,false));a.width=40;ro.cb();assert.equal(a.style.backgroundImage,compactHoliday('memorial',1));
// Open through the actual shop wrapper; verify modal and next scene identifier.
const actions=rows.get('memorial-scenes').lastElementChild;
actions.lastElementChild.onclick();refresh();
const dialog=modal,felt=dialog.querySelector('section'),first=felt.children[0];
assert.equal(first.style['--card-back'],initialHoliday('memorial',1));
assert.equal(a.style.backgroundImage,expectedHoliday('memorial',1,false));
vis(first,true);assert.equal(first.style['--card-back'],expectedHoliday('memorial',1,true));
dialog.querySelector('[data-next]').onclick();refresh();assert(!io.targets.has(first)&&!ro.targets.has(first));
const second=felt.children[0];vis(second,true);assert.equal(second.style['--card-back'],expectedHoliday('memorial',2,true));
dialog.close();refresh();assert.equal(a.style.backgroundImage,compactHoliday('memorial',1));assert(!io.targets.has(second));assert.equal(felt.children.length,0);
// Equipped real shared wrapper: scene ID follows public room/round/seat, not hidden ranks.
const screen=new El('div');body.append(screen);
const card=new El('span');card.dataset.rank='K';card.dataset.suit='♠';screen.append(card);screen.tableCards=[card];
context.paintTableBacks(screen);const n=Number(card.dataset.backScene)+1;
assert.equal(card.style['--card-back'],initialHoliday('memorial',n));vis(card,true);assert.equal(card.style['--card-back'],expectedHoliday('memorial',n,true));
context.paintTableBacks(screen);assert.equal(card.style['--card-back'],expectedHoliday('memorial',n,true),'same scene should not remount');
wallet.equippedCardBack='ordinary';context.paintTableBacks(screen);assert(!io.targets.has(card));assert(!ro.targets.has(card));assert.equal(card.style['--card-back'],'var(--catalog-back-ordinary)');
wallet.equippedCardBack='memorial-scenes';context.paintTableBacks(screen);vis(card,true);
wallet.equippedCardBack='owner-custom';context.paintTableBacks(screen);assert(!io.targets.has(card));assert.equal(card.style['--card-back'],'owner-art');
screen.remove();refresh();
// Exhaust exact pair count and per-source variant strings.
const helper=window.FGLegacyBackMotion,movingPhotos=new Set([1,2,6,10,12,14,18,21,22,26,30,31,34,38,40,42,44,46,50,51,52]);
const scenicNative={"cabins":[1,2,3,4,5,6,7,8,9,10,11,12,13],"saints":[1,2,3,4,5,6,7,8,9,10,11,12,13],"sunrise":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52],"lighthouses":[1,2,3,4,5,6,7,8,9,10,11,12],"fireworks":[1,2,3,4,5,6,7,8,9,10,11,12,13]};
const scenicNativeURL=(theme,n,mode)=>css(({cabins:'deck-art/christmas/cabins/',saints:'deck-art/featured/catholic-saints/',sunrise:'deck-art/sunrises/'}[theme]||'deck-art/collections/')+theme+'-'+n+'-'+mode+'.webp?v='+(theme==='sunrise'&&[12,18,22,26,31,34,40,42,44,46].includes(n)?'rig94-sunrise-water-final':theme==='sunrise'&&(n===7||n===33)?'rig93-sunrise7-33':theme==='sunrise'&&n===11?'rig92-sunrise11':theme==='sunrise'&&n>=28?'rig78-sunrise':theme==='sunrise'&&n>=16?'rig77-sunrise':(theme==='cabins'&&n>6)||theme==='saints'||theme==='sunrise'?'rig76-scenes':'rig75-scenic'));
// Browser paints the first CSS image above the remaining layers. Preserve
// exact static fallback beneath the native asset even during visible loading.
const scenicPoster=(theme,n)=>{
 if(theme==='sunrise')return css('deck-art/sunrises/glow.svg#s'+n)+', '+css('deck-art/sunrises/'+String(n).padStart(2,'0')+'.svg?v=water'+(movingPhotos.has(n)?'#still':''));
 if(theme==='cabins')return css('deck-art/christmas/cabins/'+n+'.webp');
 if(theme==='saints')return css('deck-art/featured/catholic-saints/back-stills.svg?v=halo#r'+n);
 return css('deck-art/collections/'+theme+'-still.svg#r'+n);
};
const scenicURL=(theme,n,mode)=>scenicNativeURL(theme,n,mode)+', '+scenicPoster(theme,n);
const specs=[...holidays.map(id=>({id:id+'-scenes',n:13,still:n=>expectedHoliday(id,n,false),moving:n=>expectedHoliday(id,n,true)})),
{id:'rocky-coast-light',n:13,still:n=>css('deck-art/collections/lighthouses-still.svg#r'+n),moving:n=>scenicNative.lighthouses?.includes(n)?scenicURL('lighthouses',n,'game'):css('deck-art/collections/lighthouses.svg?v=beam2#r'+n)},
{id:'midnight-fireworks',n:13,still:n=>css('deck-art/collections/fireworks-still.svg#r'+n),moving:n=>scenicNative.fireworks?.includes(n)?scenicURL('fireworks',n,'game'):css('deck-art/collections/fireworks.svg?v=clear#r'+n)},
{id:'christmas-cabins',n:13,still:n=>css('deck-art/christmas/cabins/'+n+'.webp'),moving:n=>scenicNative.cabins?.includes(n)?scenicURL('cabins',n,'game'):css('deck-art/christmas/cabins/'+n+'.svg')},
{id:'catholic-saints',n:13,still:n=>css('deck-art/featured/catholic-saints/back-stills.svg?v=halo#r'+n),moving:n=>scenicNative.saints.includes(n)?scenicURL('saints',n,'game'):css('deck-art/featured/catholic-saints/back-stills.svg?v=halo#lit'+n)},
{id:'bubble-sub',n:52,still:n=>css('deck-art/sunrises/glow.svg#s'+n)+', '+css('deck-art/sunrises/'+String(n).padStart(2,'0')+'.svg?v=water'+(movingPhotos.has(n)?'#still':'')),moving:n=>scenicNative.sunrise.includes(n)?scenicURL('sunrise',n,'game'):css('deck-art/sunrises/glow.svg#a'+n)+', '+css('deck-art/sunrises/'+String(n).padStart(2,'0')+'.svg?v=water')}];
let tested=0;
for(const spec of specs)for(let n=1;n<=spec.n;n++){
 const el=new El('span');body.append(el);
 assert(helper.mount(el,spec.id,n-1));assert.equal(el.style['--card-back'],spec.moving(n).includes(', '+spec.still(n))?coldArt:spec.still(n));
 vis(el,true);assert.equal(el.style['--card-back'],spec.moving(n));reduce(true);assert.equal(el.style['--card-back'],spec.still(n));reduce(false);assert.equal(el.style['--card-back'],spec.moving(n));vis(el,false);assert.equal(el.style['--card-back'],spec.still(n));
 el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));tested++;
}
assert.equal(tested,208);const invalid=new El('span');body.append(invalid);
assert(!helper.mount(invalid,'halloween-scenes',0));assert(!helper.mount(invalid,'rocky-coast-light',13));assert(!helper.mount(invalid,'bubble-sub',52));assert(!helper.mount(invalid,'new-year-scenes',-1));
for(const [id,theme] of [['rocky-coast-light','lighthouses'],['midnight-fireworks','fireworks']]){
 const element=new El('div');body.append(element);
 assert(helper.mount(element,id,0,true));assert.equal(element.style.backgroundImage,coldArt);
 vis(element,true);assert.equal(element.style.backgroundImage,(scenicNative[theme]?.includes(1)?scenicURL(theme,1,'thumb'):css('deck-art/collections/'+theme+'-thumb.svg#r1')));
 reduce(true);assert.equal(element.style.backgroundImage,css('deck-art/collections/'+theme+'-still.svg#r1'));reduce(false);
 assert.equal(element.style.backgroundImage,(scenicNative[theme]?.includes(1)?scenicURL(theme,1,'thumb'):css('deck-art/collections/'+theme+'-thumb.svg#r1')));
 element.remove();refresh();assert(!io.targets.has(element)&&!ro.targets.has(element));
}
for(const n of [4,11]){
 const element=new El('div');body.append(element);
 const still=expectedHoliday('thanksgiving',n,false),thumb=css('deck-art/holidays/thanksgiving/'+n+'-thumb.webp?v=rig63-holiday-flame')+', '+still;
 assert(helper.mount(element,'thanksgiving-scenes',n-1,true));assert.equal(element.style.backgroundImage,coldArt);
 vis(element,true);assert.equal(element.style.backgroundImage,thumb);
 reduce(true);assert.equal(element.style.backgroundImage,still);reduce(false);assert.equal(element.style.backgroundImage,thumb);
 vis(element,false);assert.equal(element.style.backgroundImage,still);element.remove();refresh();assert(!io.targets.has(element)&&!ro.targets.has(element));
}
for(const n of [9,10]){
 const element=new El('div');body.append(element);
 const still=expectedHoliday('thanksgiving',n,false),thumb=css('deck-art/holidays/thanksgiving/'+n+'-thumb.webp?v=rig64-holiday')+', '+still;
 assert(helper.mount(element,'thanksgiving-scenes',n-1,true));assert.equal(element.style.backgroundImage,coldArt);
 vis(element,true);assert.equal(element.style.backgroundImage,thumb);
 reduce(true);assert.equal(element.style.backgroundImage,still);reduce(false);assert.equal(element.style.backgroundImage,thumb);
 vis(element,false);assert.equal(element.style.backgroundImage,still);element.remove();refresh();assert(!io.targets.has(element)&&!ro.targets.has(element));
}

// New Thanksgiving BACK assets: exact rank-specific static underlay and native variant timing.
const thanksgivingCases=[{"rank":1,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/thanksgiving/1-game.webp"},{"rank":1,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/thanksgiving/1-thumb.webp"},{"rank":2,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/thanksgiving/2-game.webp"},{"rank":2,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/thanksgiving/2-thumb.webp"},{"rank":3,"mode":"game","frames":96,"cycle":5000,"path":"deck-art/holidays/thanksgiving/3-game.webp"},{"rank":3,"mode":"thumb","frames":96,"cycle":8250,"path":"deck-art/holidays/thanksgiving/3-thumb.webp"},{"rank":5,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/thanksgiving/5-game.webp"},{"rank":5,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/thanksgiving/5-thumb.webp"},{"rank":6,"mode":"game","frames":48,"cycle":3600,"path":"deck-art/holidays/thanksgiving/6-game.webp"},{"rank":6,"mode":"thumb","frames":48,"cycle":5940,"path":"deck-art/holidays/thanksgiving/6-thumb.webp"},{"rank":7,"mode":"game","frames":96,"cycle":5000,"path":"deck-art/holidays/thanksgiving/7-game.webp"},{"rank":7,"mode":"thumb","frames":96,"cycle":8250,"path":"deck-art/holidays/thanksgiving/7-thumb.webp"},{"rank":8,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/thanksgiving/8-game.webp"},{"rank":8,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/thanksgiving/8-thumb.webp"},{"rank":12,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/thanksgiving/12-game.webp"},{"rank":12,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/thanksgiving/12-thumb.webp"},{"rank":13,"mode":"game","frames":96,"cycle":5000,"path":"deck-art/holidays/thanksgiving/13-game.webp"},{"rank":13,"mode":"thumb","frames":96,"cycle":8250,"path":"deck-art/holidays/thanksgiving/13-thumb.webp"}];
for(const row of thanksgivingCases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday('thanksgiving',row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig95-thanksgiving-back')+', '+still;
 assert(helper.mount(el,'thanksgiving-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+thanksgivingCases.length+' Thanksgiving BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

// New holiday BACK native ranks, exact source poster and timing.
const holiday97Cases=[{"family":"new-year","rank":1,"mode":"game","frames":96,"cycle":5200,"path":"deck-art/holidays/new-year/1-game.webp"},{"family":"new-year","rank":1,"mode":"thumb","frames":96,"cycle":8580,"path":"deck-art/holidays/new-year/1-thumb.webp"},{"family":"new-year","rank":2,"mode":"game","frames":96,"cycle":5200,"path":"deck-art/holidays/new-year/2-game.webp"},{"family":"new-year","rank":2,"mode":"thumb","frames":96,"cycle":8580,"path":"deck-art/holidays/new-year/2-thumb.webp"},{"family":"new-year","rank":3,"mode":"game","frames":96,"cycle":5200,"path":"deck-art/holidays/new-year/3-game.webp"},{"family":"new-year","rank":3,"mode":"thumb","frames":96,"cycle":8580,"path":"deck-art/holidays/new-year/3-thumb.webp"},{"family":"new-year","rank":4,"mode":"game","frames":96,"cycle":5200,"path":"deck-art/holidays/new-year/4-game.webp"},{"family":"new-year","rank":4,"mode":"thumb","frames":96,"cycle":8580,"path":"deck-art/holidays/new-year/4-thumb.webp"},{"family":"new-year","rank":5,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/new-year/5-game.webp"},{"family":"new-year","rank":5,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/new-year/5-thumb.webp"},{"family":"new-year","rank":6,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/new-year/6-game.webp"},{"family":"new-year","rank":6,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/new-year/6-thumb.webp"},{"family":"new-year","rank":7,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/new-year/7-game.webp"},{"family":"new-year","rank":7,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/new-year/7-thumb.webp"},{"family":"new-year","rank":8,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/new-year/8-game.webp"},{"family":"new-year","rank":8,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/new-year/8-thumb.webp"},{"family":"new-year","rank":9,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/new-year/9-game.webp"},{"family":"new-year","rank":9,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/new-year/9-thumb.webp"},{"family":"new-year","rank":10,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/new-year/10-game.webp"},{"family":"new-year","rank":10,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/new-year/10-thumb.webp"},{"family":"new-year","rank":11,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/new-year/11-game.webp"},{"family":"new-year","rank":11,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/new-year/11-thumb.webp"},{"family":"new-year","rank":12,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/new-year/12-game.webp"},{"family":"new-year","rank":12,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/new-year/12-thumb.webp"},{"family":"new-year","rank":13,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/new-year/13-game.webp"},{"family":"new-year","rank":13,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/new-year/13-thumb.webp"}];
for(const row of holiday97Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig97-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday97Cases.length+' Rig97 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

// New holiday BACK native ranks, exact source poster and timing.
const holiday98Cases=[{"family":"easter","rank":1,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/easter/1-game.webp"},{"family":"easter","rank":1,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/easter/1-thumb.webp"},{"family":"easter","rank":4,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/easter/4-game.webp"},{"family":"easter","rank":4,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/easter/4-thumb.webp"},{"family":"st-patrick","rank":1,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/st-patrick/1-game.webp"},{"family":"st-patrick","rank":1,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/st-patrick/1-thumb.webp"},{"family":"st-patrick","rank":2,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/st-patrick/2-game.webp"},{"family":"st-patrick","rank":2,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/st-patrick/2-thumb.webp"},{"family":"st-patrick","rank":3,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/st-patrick/3-game.webp"},{"family":"st-patrick","rank":3,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/st-patrick/3-thumb.webp"},{"family":"st-patrick","rank":5,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/st-patrick/5-game.webp"},{"family":"st-patrick","rank":5,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/st-patrick/5-thumb.webp"}];
for(const row of holiday98Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig98-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday98Cases.length+' Rig98 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday99Cases=[{"family":"easter","rank":12,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/easter/12-game.webp"},{"family":"easter","rank":12,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/easter/12-thumb.webp"},{"family":"easter","rank":6,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/easter/6-game.webp"},{"family":"easter","rank":6,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/easter/6-thumb.webp"}];
for(const row of holiday99Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig99-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday99Cases.length+' Rig99 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday101Cases=[{"family":"memorial","rank":5,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/memorial/5-game.webp"},{"family":"memorial","rank":5,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/memorial/5-thumb.webp"},{"family":"memorial","rank":12,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/memorial/12-game.webp"},{"family":"memorial","rank":12,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/memorial/12-thumb.webp"},{"family":"memorial","rank":10,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/memorial/10-game.webp"},{"family":"memorial","rank":10,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/memorial/10-thumb.webp"}];
for(const row of holiday101Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig101-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday101Cases.length+' Rig101 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday103Cases=[{"family":"memorial","rank":6,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/memorial/6-game.webp"},{"family":"memorial","rank":6,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/memorial/6-thumb.webp"},{"family":"valentine","rank":10,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/valentine/10-game.webp"},{"family":"valentine","rank":10,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/valentine/10-thumb.webp"},{"family":"valentine","rank":12,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/12-game.webp"},{"family":"valentine","rank":12,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/12-thumb.webp"}];
for(const row of holiday103Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig103-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday103Cases.length+' Rig103 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday104Cases=[{"family":"easter","rank":13,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/easter/13-game.webp"},{"family":"easter","rank":13,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/easter/13-thumb.webp"},{"family":"labor","rank":6,"mode":"game","frames":216,"cycle":18000,"path":"deck-art/holidays/labor/6-game.webp"},{"family":"labor","rank":6,"mode":"thumb","frames":216,"cycle":29700,"path":"deck-art/holidays/labor/6-thumb.webp"},{"family":"st-patrick","rank":10,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/st-patrick/10-game.webp"},{"family":"st-patrick","rank":10,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/st-patrick/10-thumb.webp"}];
for(const row of holiday104Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig104-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday104Cases.length+' Rig104 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday105Cases=[{"family":"easter","rank":10,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/easter/10-game.webp"},{"family":"easter","rank":10,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/easter/10-thumb.webp"},{"family":"st-patrick","rank":4,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/st-patrick/4-game.webp"},{"family":"st-patrick","rank":4,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/st-patrick/4-thumb.webp"},{"family":"independence","rank":12,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/independence/12-game.webp"},{"family":"independence","rank":12,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/independence/12-thumb.webp"},{"family":"memorial","rank":7,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/memorial/7-game.webp"},{"family":"memorial","rank":7,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/memorial/7-thumb.webp"}];
for(const row of holiday105Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig105-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday105Cases.length+' Rig105 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday106Cases=[{"family":"easter","rank":2,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/easter/2-game.webp"},{"family":"easter","rank":2,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/easter/2-thumb.webp"},{"family":"labor","rank":8,"mode":"game","frames":96,"cycle":6400,"path":"deck-art/holidays/labor/8-game.webp"},{"family":"labor","rank":8,"mode":"thumb","frames":96,"cycle":10560,"path":"deck-art/holidays/labor/8-thumb.webp"},{"family":"valentine","rank":4,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/4-game.webp"},{"family":"valentine","rank":4,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/4-thumb.webp"}];
for(const row of holiday106Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig106-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday106Cases.length+' Rig106 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday107Cases=[{"family":"easter","rank":3,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/easter/3-game.webp"},{"family":"easter","rank":3,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/easter/3-thumb.webp"},{"family":"st-patrick","rank":13,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/st-patrick/13-game.webp"},{"family":"st-patrick","rank":13,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/st-patrick/13-thumb.webp"},{"family":"labor","rank":7,"mode":"game","frames":96,"cycle":6400,"path":"deck-art/holidays/labor/7-game.webp"},{"family":"labor","rank":7,"mode":"thumb","frames":96,"cycle":10560,"path":"deck-art/holidays/labor/7-thumb.webp"}];
for(const row of holiday107Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig107-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday107Cases.length+' Rig107 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday108Cases=[{"family":"memorial","rank":4,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/memorial/4-game.webp"},{"family":"memorial","rank":4,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/memorial/4-thumb.webp"},{"family":"valentine","rank":13,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/13-game.webp"},{"family":"valentine","rank":13,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/13-thumb.webp"}];
for(const row of holiday108Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig108-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday108Cases.length+' Rig108 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday109Cases=[{"family":"easter","rank":11,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/easter/11-game.webp"},{"family":"easter","rank":11,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/easter/11-thumb.webp"},{"family":"memorial","rank":9,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/memorial/9-game.webp"},{"family":"memorial","rank":9,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/memorial/9-thumb.webp"}];
for(const row of holiday109Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig109-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday109Cases.length+' Rig109 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday110Cases=[{"family":"independence","rank":9,"mode":"game","frames":216,"cycle":18000,"path":"deck-art/holidays/independence/9-game.webp"},{"family":"independence","rank":9,"mode":"thumb","frames":216,"cycle":29700,"path":"deck-art/holidays/independence/9-thumb.webp"},{"family":"labor","rank":5,"mode":"game","frames":94,"cycle":6400,"path":"deck-art/holidays/labor/5-game.webp"},{"family":"labor","rank":5,"mode":"thumb","frames":94,"cycle":10560,"path":"deck-art/holidays/labor/5-thumb.webp"},{"family":"valentine","rank":7,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/7-game.webp"},{"family":"valentine","rank":7,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/7-thumb.webp"}];
for(const row of holiday110Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig110-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday110Cases.length+' Rig110 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday111Cases=[{"family":"easter","rank":9,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/easter/9-game.webp"},{"family":"easter","rank":9,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/easter/9-thumb.webp"},{"family":"independence","rank":13,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/independence/13-game.webp"},{"family":"independence","rank":13,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/independence/13-thumb.webp"},{"family":"labor","rank":12,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/labor/12-game.webp"},{"family":"labor","rank":12,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/labor/12-thumb.webp"}];
for(const row of holiday111Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig111-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday111Cases.length+' Rig111 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday112Cases=[{"family":"independence","rank":4,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/independence/4-game.webp"},{"family":"independence","rank":4,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/independence/4-thumb.webp"},{"family":"labor","rank":13,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/labor/13-game.webp"},{"family":"labor","rank":13,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/labor/13-thumb.webp"},{"family":"st-patrick","rank":7,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/st-patrick/7-game.webp"},{"family":"st-patrick","rank":7,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/st-patrick/7-thumb.webp"},{"family":"valentine","rank":8,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/8-game.webp"},{"family":"valentine","rank":8,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/8-thumb.webp"}];
for(const row of holiday112Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig112-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday112Cases.length+' Rig112 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday113Cases=[{"family":"easter","rank":8,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/easter/8-game.webp"},{"family":"easter","rank":8,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/easter/8-thumb.webp"},{"family":"independence","rank":3,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/independence/3-game.webp"},{"family":"independence","rank":3,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/independence/3-thumb.webp"},{"family":"independence","rank":6,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/independence/6-game.webp"},{"family":"independence","rank":6,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/independence/6-thumb.webp"},{"family":"valentine","rank":9,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/9-game.webp"},{"family":"valentine","rank":9,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/9-thumb.webp"}];
for(const row of holiday113Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig113-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday113Cases.length+' Rig113 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday114Cases=[{"family":"easter","rank":5,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/easter/5-game.webp"},{"family":"easter","rank":5,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/easter/5-thumb.webp"},{"family":"independence","rank":5,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/independence/5-game.webp"},{"family":"independence","rank":5,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/independence/5-thumb.webp"},{"family":"valentine","rank":11,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/11-game.webp"},{"family":"valentine","rank":11,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/11-thumb.webp"}];
for(const row of holiday114Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig114-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday114Cases.length+' Rig114 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday115Cases=[{"family":"easter","rank":7,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/easter/7-game.webp"},{"family":"easter","rank":7,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/easter/7-thumb.webp"},{"family":"independence","rank":1,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/independence/1-game.webp"},{"family":"independence","rank":1,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/independence/1-thumb.webp"},{"family":"labor","rank":10,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/labor/10-game.webp"},{"family":"labor","rank":10,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/labor/10-thumb.webp"},{"family":"valentine","rank":5,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/5-game.webp"},{"family":"valentine","rank":5,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/5-thumb.webp"}];
for(const row of holiday115Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig115-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday115Cases.length+' Rig115 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday116Cases=[{"family":"independence","rank":8,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/independence/8-game.webp"},{"family":"independence","rank":8,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/independence/8-thumb.webp"},{"family":"independence","rank":11,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/independence/11-game.webp"},{"family":"independence","rank":11,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/independence/11-thumb.webp"},{"family":"labor","rank":1,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/labor/1-game.webp"},{"family":"labor","rank":1,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/labor/1-thumb.webp"},{"family":"st-patrick","rank":12,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/st-patrick/12-game.webp"},{"family":"st-patrick","rank":12,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/st-patrick/12-thumb.webp"},{"family":"valentine","rank":2,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/2-game.webp"},{"family":"valentine","rank":2,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/2-thumb.webp"}];
for(const row of holiday116Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig116-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday116Cases.length+' Rig116 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday117Cases=[{"family":"labor","rank":9,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/labor/9-game.webp"},{"family":"labor","rank":9,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/labor/9-thumb.webp"},{"family":"memorial","rank":8,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/memorial/8-game.webp"},{"family":"memorial","rank":8,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/memorial/8-thumb.webp"},{"family":"memorial","rank":13,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/memorial/13-game.webp"},{"family":"memorial","rank":13,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/memorial/13-thumb.webp"},{"family":"st-patrick","rank":8,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/st-patrick/8-game.webp"},{"family":"st-patrick","rank":8,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/st-patrick/8-thumb.webp"},{"family":"valentine","rank":3,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/3-game.webp"},{"family":"valentine","rank":3,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/3-thumb.webp"}];
for(const row of holiday117Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig117-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday117Cases.length+' Rig117 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday118Cases=[{"family":"independence","rank":7,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/independence/7-game.webp"},{"family":"independence","rank":7,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/independence/7-thumb.webp"},{"family":"labor","rank":4,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/labor/4-game.webp"},{"family":"labor","rank":4,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/labor/4-thumb.webp"},{"family":"memorial","rank":11,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/memorial/11-game.webp"},{"family":"memorial","rank":11,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/memorial/11-thumb.webp"},{"family":"st-patrick","rank":6,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/st-patrick/6-game.webp"},{"family":"st-patrick","rank":6,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/st-patrick/6-thumb.webp"},{"family":"valentine","rank":1,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/1-game.webp"},{"family":"valentine","rank":1,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/1-thumb.webp"}];
for(const row of holiday118Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig118-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday118Cases.length+' Rig118 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday119Cases=[{"family":"labor","rank":3,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/labor/3-game.webp"},{"family":"labor","rank":3,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/labor/3-thumb.webp"},{"family":"memorial","rank":2,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/memorial/2-game.webp"},{"family":"memorial","rank":2,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/memorial/2-thumb.webp"}];
for(const row of holiday119Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig119-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday119Cases.length+' Rig119 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday122Cases=[{"family":"valentine","rank":6,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/valentine/6-game.webp"},{"family":"valentine","rank":6,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/valentine/6-thumb.webp"}];
for(const row of holiday122Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig122-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday122Cases.length+' Rig122 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday120Cases=[{"family":"independence","rank":2,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/independence/2-game.webp"},{"family":"independence","rank":2,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/independence/2-thumb.webp"},{"family":"labor","rank":2,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/labor/2-game.webp"},{"family":"labor","rank":2,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/labor/2-thumb.webp"},{"family":"memorial","rank":1,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/memorial/1-game.webp"},{"family":"memorial","rank":1,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/memorial/1-thumb.webp"},{"family":"st-patrick","rank":11,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/st-patrick/11-game.webp"},{"family":"st-patrick","rank":11,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/st-patrick/11-thumb.webp"}];
for(const row of holiday120Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig120-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday120Cases.length+' Rig120 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

const holiday121Cases=[{"family":"independence","rank":10,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/independence/10-game.webp"},{"family":"independence","rank":10,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/independence/10-thumb.webp"},{"family":"labor","rank":11,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/labor/11-game.webp"},{"family":"labor","rank":11,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/labor/11-thumb.webp"},{"family":"memorial","rank":3,"mode":"game","frames":72,"cycle":4800,"path":"deck-art/holidays/memorial/3-game.webp"},{"family":"memorial","rank":3,"mode":"thumb","frames":72,"cycle":7920,"path":"deck-art/holidays/memorial/3-thumb.webp"},{"family":"st-patrick","rank":9,"mode":"game","frames":96,"cycle":4800,"path":"deck-art/holidays/st-patrick/9-game.webp"},{"family":"st-patrick","rank":9,"mode":"thumb","frames":96,"cycle":7920,"path":"deck-art/holidays/st-patrick/9-thumb.webp"}];
for(const row of holiday121Cases){
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=expectedHoliday(row.family,row.rank,false),get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=css(row.path+'?v=rig121-holiday-back')+', '+still;
 assert(helper.mount(el,row.family+'-scenes',row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+holiday121Cases.length+' Rig121 holiday BACK native rank/variant mappings, encoded timing, visibility/reduced/cleanup');

// All newly authored scenic back variants: original still, exact native media URL, visible-only and reduced motion transitions, encoded durations.
const nativeScenicCases=[{"family":"lighthouses","rank":1,"mode":"game","frames":72,"cycle":5710,"path":"deck-art/collections/lighthouses-1-game.webp"},{"family":"lighthouses","rank":1,"mode":"thumb","frames":72,"cycle":9422,"path":"deck-art/collections/lighthouses-1-thumb.webp"},{"family":"lighthouses","rank":10,"mode":"game","frames":72,"cycle":7600,"path":"deck-art/collections/lighthouses-10-game.webp"},{"family":"lighthouses","rank":10,"mode":"thumb","frames":72,"cycle":12540,"path":"deck-art/collections/lighthouses-10-thumb.webp"},{"family":"lighthouses","rank":11,"mode":"game","frames":72,"cycle":7810,"path":"deck-art/collections/lighthouses-11-game.webp"},{"family":"lighthouses","rank":11,"mode":"thumb","frames":72,"cycle":12886,"path":"deck-art/collections/lighthouses-11-thumb.webp"},{"family":"lighthouses","rank":12,"mode":"game","frames":72,"cycle":8020,"path":"deck-art/collections/lighthouses-12-game.webp"},{"family":"lighthouses","rank":12,"mode":"thumb","frames":72,"cycle":13233,"path":"deck-art/collections/lighthouses-12-thumb.webp"},{"family":"lighthouses","rank":2,"mode":"game","frames":72,"cycle":5920,"path":"deck-art/collections/lighthouses-2-game.webp"},{"family":"lighthouses","rank":2,"mode":"thumb","frames":72,"cycle":9768,"path":"deck-art/collections/lighthouses-2-thumb.webp"},{"family":"lighthouses","rank":3,"mode":"game","frames":72,"cycle":6130,"path":"deck-art/collections/lighthouses-3-game.webp"},{"family":"lighthouses","rank":3,"mode":"thumb","frames":72,"cycle":10114,"path":"deck-art/collections/lighthouses-3-thumb.webp"},{"family":"lighthouses","rank":4,"mode":"game","frames":72,"cycle":6340,"path":"deck-art/collections/lighthouses-4-game.webp"},{"family":"lighthouses","rank":4,"mode":"thumb","frames":72,"cycle":10461,"path":"deck-art/collections/lighthouses-4-thumb.webp"},{"family":"lighthouses","rank":5,"mode":"game","frames":72,"cycle":6550,"path":"deck-art/collections/lighthouses-5-game.webp"},{"family":"lighthouses","rank":5,"mode":"thumb","frames":72,"cycle":10808,"path":"deck-art/collections/lighthouses-5-thumb.webp"},{"family":"lighthouses","rank":6,"mode":"game","frames":72,"cycle":6760,"path":"deck-art/collections/lighthouses-6-game.webp"},{"family":"lighthouses","rank":6,"mode":"thumb","frames":72,"cycle":11154,"path":"deck-art/collections/lighthouses-6-thumb.webp"},{"family":"lighthouses","rank":7,"mode":"game","frames":72,"cycle":6970,"path":"deck-art/collections/lighthouses-7-game.webp"},{"family":"lighthouses","rank":7,"mode":"thumb","frames":72,"cycle":11500,"path":"deck-art/collections/lighthouses-7-thumb.webp"},{"family":"lighthouses","rank":8,"mode":"game","frames":72,"cycle":7180,"path":"deck-art/collections/lighthouses-8-game.webp"},{"family":"lighthouses","rank":8,"mode":"thumb","frames":72,"cycle":11847,"path":"deck-art/collections/lighthouses-8-thumb.webp"},{"family":"lighthouses","rank":9,"mode":"game","frames":72,"cycle":7390,"path":"deck-art/collections/lighthouses-9-game.webp"},{"family":"lighthouses","rank":9,"mode":"thumb","frames":72,"cycle":12194,"path":"deck-art/collections/lighthouses-9-thumb.webp"},{"family":"fireworks","rank":1,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-1-game.webp"},{"family":"fireworks","rank":1,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-1-thumb.webp"},{"family":"fireworks","rank":2,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-2-game.webp"},{"family":"fireworks","rank":2,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-2-thumb.webp"},{"family":"fireworks","rank":3,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-3-game.webp"},{"family":"fireworks","rank":3,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-3-thumb.webp"},{"family":"fireworks","rank":4,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-4-game.webp"},{"family":"fireworks","rank":4,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-4-thumb.webp"},{"family":"fireworks","rank":5,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-5-game.webp"},{"family":"fireworks","rank":5,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-5-thumb.webp"},{"family":"fireworks","rank":6,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-6-game.webp"},{"family":"fireworks","rank":6,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-6-thumb.webp"},{"family":"fireworks","rank":10,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-10-game.webp"},{"family":"fireworks","rank":10,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-10-thumb.webp"},{"family":"fireworks","rank":11,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-11-game.webp"},{"family":"fireworks","rank":11,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-11-thumb.webp"},{"family":"fireworks","rank":12,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-12-game.webp"},{"family":"fireworks","rank":12,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-12-thumb.webp"},{"family":"fireworks","rank":13,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-13-game.webp"},{"family":"fireworks","rank":13,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-13-thumb.webp"},{"family":"fireworks","rank":7,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-7-game.webp"},{"family":"fireworks","rank":7,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-7-thumb.webp"},{"family":"fireworks","rank":8,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-8-game.webp"},{"family":"fireworks","rank":8,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-8-thumb.webp"},{"family":"fireworks","rank":9,"mode":"game","frames":48,"cycle":2700,"path":"deck-art/collections/fireworks-9-game.webp"},{"family":"fireworks","rank":9,"mode":"thumb","frames":48,"cycle":4461,"path":"deck-art/collections/fireworks-9-thumb.webp"},{"family":"cabins","rank":1,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-1-game.webp"},{"family":"cabins","rank":1,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-1-thumb.webp"},{"family":"cabins","rank":2,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-2-game.webp"},{"family":"cabins","rank":2,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-2-thumb.webp"},{"family":"cabins","rank":3,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-3-game.webp"},{"family":"cabins","rank":3,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-3-thumb.webp"},{"family":"cabins","rank":4,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-4-game.webp"},{"family":"cabins","rank":4,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-4-thumb.webp"},{"family":"cabins","rank":5,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-5-game.webp"},{"family":"cabins","rank":5,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-5-thumb.webp"},{"family":"cabins","rank":6,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-6-game.webp"},{"family":"cabins","rank":6,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-6-thumb.webp"},{"family":"cabins","rank":10,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-10-game.webp"},{"family":"cabins","rank":10,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-10-thumb.webp"},{"family":"cabins","rank":11,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-11-game.webp"},{"family":"cabins","rank":11,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-11-thumb.webp"},{"family":"cabins","rank":12,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-12-game.webp"},{"family":"cabins","rank":12,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-12-thumb.webp"},{"family":"cabins","rank":13,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-13-game.webp"},{"family":"cabins","rank":13,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-13-thumb.webp"},{"family":"cabins","rank":7,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-7-game.webp"},{"family":"cabins","rank":7,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-7-thumb.webp"},{"family":"cabins","rank":8,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-8-game.webp"},{"family":"cabins","rank":8,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-8-thumb.webp"},{"family":"cabins","rank":9,"mode":"game","frames":48,"cycle":3840,"path":"deck-art/christmas/cabins/cabins-9-game.webp"},{"family":"cabins","rank":9,"mode":"thumb","frames":48,"cycle":6336,"path":"deck-art/christmas/cabins/cabins-9-thumb.webp"},{"family":"saints","rank":1,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-1-game.webp"},{"family":"saints","rank":1,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-1-thumb.webp"},{"family":"saints","rank":2,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-2-game.webp"},{"family":"saints","rank":2,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-2-thumb.webp"},{"family":"saints","rank":3,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-3-game.webp"},{"family":"saints","rank":3,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-3-thumb.webp"},{"family":"saints","rank":4,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-4-game.webp"},{"family":"saints","rank":4,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-4-thumb.webp"},{"family":"saints","rank":5,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-5-game.webp"},{"family":"saints","rank":5,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-5-thumb.webp"},{"family":"saints","rank":6,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-6-game.webp"},{"family":"saints","rank":6,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-6-thumb.webp"},{"family":"saints","rank":10,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-10-game.webp"},{"family":"saints","rank":10,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-10-thumb.webp"},{"family":"saints","rank":11,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-11-game.webp"},{"family":"saints","rank":11,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-11-thumb.webp"},{"family":"saints","rank":12,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-12-game.webp"},{"family":"saints","rank":12,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-12-thumb.webp"},{"family":"saints","rank":13,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-13-game.webp"},{"family":"saints","rank":13,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-13-thumb.webp"},{"family":"saints","rank":7,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-7-game.webp"},{"family":"saints","rank":7,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-7-thumb.webp"},{"family":"saints","rank":8,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-8-game.webp"},{"family":"saints","rank":8,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-8-thumb.webp"},{"family":"saints","rank":9,"mode":"game","frames":48,"cycle":8000,"path":"deck-art/featured/catholic-saints/saints-9-game.webp"},{"family":"saints","rank":9,"mode":"thumb","frames":48,"cycle":13200,"path":"deck-art/featured/catholic-saints/saints-9-thumb.webp"},{"family":"sunrise","rank":1,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-1-game.webp"},{"family":"sunrise","rank":1,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-1-thumb.webp"},{"family":"sunrise","rank":2,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-2-game.webp"},{"family":"sunrise","rank":2,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-2-thumb.webp"},{"family":"sunrise","rank":3,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-3-game.webp"},{"family":"sunrise","rank":3,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-3-thumb.webp"},{"family":"sunrise","rank":4,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-4-game.webp"},{"family":"sunrise","rank":4,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-4-thumb.webp"},{"family":"sunrise","rank":5,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-5-game.webp"},{"family":"sunrise","rank":5,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-5-thumb.webp"},{"family":"sunrise","rank":6,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-6-game.webp"},{"family":"sunrise","rank":6,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-6-thumb.webp"},{"family":"sunrise","rank":7,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-7-game.webp"},{"family":"sunrise","rank":7,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-7-thumb.webp"},{"family":"sunrise","rank":10,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-10-game.webp"},{"family":"sunrise","rank":10,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-10-thumb.webp"},{"family":"sunrise","rank":8,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-8-game.webp"},{"family":"sunrise","rank":8,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-8-thumb.webp"},{"family":"sunrise","rank":9,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-9-game.webp"},{"family":"sunrise","rank":9,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-9-thumb.webp"},{"family":"sunrise","rank":11,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-11-game.webp"},{"family":"sunrise","rank":11,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-11-thumb.webp"},{"family":"sunrise","rank":12,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-12-game.webp"},{"family":"sunrise","rank":12,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-12-thumb.webp"},{"family":"sunrise","rank":13,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-13-game.webp"},{"family":"sunrise","rank":13,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-13-thumb.webp"},{"family":"sunrise","rank":14,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-14-game.webp"},{"family":"sunrise","rank":14,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-14-thumb.webp"},{"family":"sunrise","rank":15,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-15-game.webp"},{"family":"sunrise","rank":15,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-15-thumb.webp"},{"family":"sunrise","rank":16,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-16-game.webp"},{"family":"sunrise","rank":16,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-16-thumb.webp"},{"family":"sunrise","rank":17,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-17-game.webp"},{"family":"sunrise","rank":17,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-17-thumb.webp"},{"family":"sunrise","rank":18,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-18-game.webp"},{"family":"sunrise","rank":18,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-18-thumb.webp"},{"family":"sunrise","rank":19,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-19-game.webp"},{"family":"sunrise","rank":19,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-19-thumb.webp"},{"family":"sunrise","rank":20,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-20-game.webp"},{"family":"sunrise","rank":20,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-20-thumb.webp"},{"family":"sunrise","rank":21,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-21-game.webp"},{"family":"sunrise","rank":21,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-21-thumb.webp"},{"family":"sunrise","rank":23,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-23-game.webp"},{"family":"sunrise","rank":23,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-23-thumb.webp"},{"family":"sunrise","rank":24,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-24-game.webp"},{"family":"sunrise","rank":24,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-24-thumb.webp"},{"family":"sunrise","rank":25,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-25-game.webp"},{"family":"sunrise","rank":25,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-25-thumb.webp"},{"family":"sunrise","rank":27,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-27-game.webp"},{"family":"sunrise","rank":27,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-27-thumb.webp"},{"family":"sunrise","rank":28,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-28-game.webp"},{"family":"sunrise","rank":28,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-28-thumb.webp"},{"family":"sunrise","rank":29,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-29-game.webp"},{"family":"sunrise","rank":29,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-29-thumb.webp"},{"family":"sunrise","rank":30,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-30-game.webp"},{"family":"sunrise","rank":30,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-30-thumb.webp"},{"family":"sunrise","rank":32,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-32-game.webp"},{"family":"sunrise","rank":32,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-32-thumb.webp"},{"family":"sunrise","rank":33,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-33-game.webp"},{"family":"sunrise","rank":33,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-33-thumb.webp"},{"family":"sunrise","rank":35,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-35-game.webp"},{"family":"sunrise","rank":35,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-35-thumb.webp"},{"family":"sunrise","rank":36,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-36-game.webp"},{"family":"sunrise","rank":36,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-36-thumb.webp"},{"family":"sunrise","rank":37,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-37-game.webp"},{"family":"sunrise","rank":37,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-37-thumb.webp"},{"family":"sunrise","rank":38,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-38-game.webp"},{"family":"sunrise","rank":38,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-38-thumb.webp"},{"family":"sunrise","rank":39,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-39-game.webp"},{"family":"sunrise","rank":39,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-39-thumb.webp"},{"family":"sunrise","rank":41,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-41-game.webp"},{"family":"sunrise","rank":41,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-41-thumb.webp"},{"family":"sunrise","rank":43,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-43-game.webp"},{"family":"sunrise","rank":43,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-43-thumb.webp"},{"family":"sunrise","rank":45,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-45-game.webp"},{"family":"sunrise","rank":45,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-45-thumb.webp"},{"family":"sunrise","rank":47,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-47-game.webp"},{"family":"sunrise","rank":47,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-47-thumb.webp"},{"family":"sunrise","rank":48,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-48-game.webp"},{"family":"sunrise","rank":48,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-48-thumb.webp"},{"family":"sunrise","rank":49,"mode":"game","frames":96,"cycle":10000,"path":"deck-art/sunrises/sunrise-49-game.webp"},{"family":"sunrise","rank":49,"mode":"thumb","frames":96,"cycle":16500,"path":"deck-art/sunrises/sunrise-49-thumb.webp"},{"family":"sunrise","rank":50,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-50-game.webp"},{"family":"sunrise","rank":50,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-50-thumb.webp"},{"family":"sunrise","rank":51,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-51-game.webp"},{"family":"sunrise","rank":51,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-51-thumb.webp"},{"family":"sunrise","rank":52,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-52-game.webp"},{"family":"sunrise","rank":52,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-52-thumb.webp"},{"family":"sunrise","rank":22,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-22-game.webp"},{"family":"sunrise","rank":22,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-22-thumb.webp"},{"family":"sunrise","rank":26,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-26-game.webp"},{"family":"sunrise","rank":26,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-26-thumb.webp"},{"family":"sunrise","rank":31,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-31-game.webp"},{"family":"sunrise","rank":31,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-31-thumb.webp"},{"family":"sunrise","rank":34,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-34-game.webp"},{"family":"sunrise","rank":34,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-34-thumb.webp"},{"family":"sunrise","rank":40,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-40-game.webp"},{"family":"sunrise","rank":40,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-40-thumb.webp"},{"family":"sunrise","rank":42,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-42-game.webp"},{"family":"sunrise","rank":42,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-42-thumb.webp"},{"family":"sunrise","rank":44,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-44-game.webp"},{"family":"sunrise","rank":44,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-44-thumb.webp"},{"family":"sunrise","rank":46,"mode":"game","frames":96,"cycle":7200,"path":"deck-art/sunrises/sunrise-46-game.webp"},{"family":"sunrise","rank":46,"mode":"thumb","frames":96,"cycle":11880,"path":"deck-art/sunrises/sunrise-46-thumb.webp"}];
for(const row of nativeScenicCases){
 const id={lighthouses:'rocky-coast-light',fireworks:'midnight-fireworks',cabins:'christmas-cabins',saints:'catholic-saints',sunrise:'bubble-sub'}[row.family];
 const el=new El('span');body.append(el);const compact=row.mode==='thumb';
 const still=specs.find(v=>v.id===id).still(row.rank);
 const get=()=>compact?el.style.backgroundImage:el.style['--card-back'];
 const native=scenicURL(row.family,row.rank,row.mode);
 assert(helper.mount(el,id,row.rank-1,compact));assert.equal(get(),coldArt);
 vis(el,true);assert.equal(get(),native);assert.equal(get(),scenicNativeURL(row.family,row.rank,row.mode)+', '+still,'visible native must continuously retain exact static underlay');reduce(true);assert.equal(get(),still);reduce(false);assert.equal(get(),native);
 document.hidden=true;listeners.visibilitychange();assert.equal(get(),still);document.hidden=false;listeners.visibilitychange();assert.equal(get(),native);
 vis(el,false);assert.equal(get(),still);el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));
 const b=fs.readFileSync(path.join(root,row.path)),ds=[];let loop=null;
 for(let i=12;i+8<=b.length;){let l=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));if(tag==='ANIM')loop=b.readUInt16LE(i+12);i+=8+l+(l&1)}
 assert.equal(ds.length,row.frames);assert.equal(ds.reduce((a,b)=>a+b,0),row.cycle);assert.equal(loop,0);
}
console.log('PASS '+nativeScenicCases.length+' scenic + Saints/Sunrise native exact game/thumb bindings, encoded timing, visibility/reduced-motion/cleanup; no live full loop claim');

// Actual selected scenic Shop swatch/preview wrappers and equipped public scene index independent of hidden K♠.
for(const [id,family] of [['rocky-coast-light','lighthouses'],['midnight-fireworks','fireworks'],['christmas-cabins','cabins'],['catholic-saints','saints'],['bubble-sub','sunrise']]){
 const spec=specs.find(v=>v.id===id),sw=swatches.get(id);vis(sw,false);
 assert.equal(sw.style.backgroundImage,family==='sunrise'?spec.still(1):coldArt);vis(sw,true);assert.equal(sw.style.backgroundImage,scenicURL(family,1,'thumb'));
 rows.get(id).lastElementChild.lastElementChild.onclick();refresh();
 const d=modal,stage=d.querySelector('section'),c=stage.children[0];
 assert.equal(c.style['--card-back'],coldArt);vis(c,true);assert.equal(c.style['--card-back'],scenicURL(family,1,'game'));
 assert.equal(sw.style.backgroundImage,spec.still(1));d.close();refresh();assert(!io.targets.has(c));
 const equipScreen=new El('div'),pc=new El('span');body.append(equipScreen);equipScreen.append(pc);pc.dataset.rank='K';pc.dataset.suit='♠';equipScreen.tableCards=[pc];wallet.equippedCardBack=id;
 context.paintTableBacks(equipScreen);const n=Number(pc.dataset.backScene)+1;
 assert.equal(pc.style['--card-back'],spec.moving(n).includes(', '+spec.still(n))?coldArt:spec.still(n));vis(pc,true);assert.equal(pc.style['--card-back'],spec.moving(n));
 equipScreen.remove();refresh();assert(!io.targets.has(pc));wallet.equippedCardBack='owner-custom';
}
console.log('PASS 5 scenic actual wrapper fixture paths: Shop swatch, normal preview, equipped public scene binding; not live visual');
// Reproduce ordinary Sunrise preview navigation through R21 and R28 without
// preloading: each freshly mounted card must keep its own exact original
// poster underneath the native URL; stale old-rank observers must unregister.
rows.get('bubble-sub').lastElementChild.lastElementChild.onclick();refresh();
const coldDialog=modal,coldFelt=coldDialog.querySelector('section');
for(let rank=1;rank<=28;rank++){
 const previousCard=coldFelt.children[0];
 if(rank>1){
  coldDialog.querySelector('[data-next]').onclick();refresh();
  assert(!io.targets.has(previousCard)&&!ro.targets.has(previousCard),'prior card observer retained');
 }
 const current=coldFelt.children[0],spec=specs.find(v=>v.id==='bubble-sub');
 assert.equal(current.style['--card-back'],spec.moving(rank).includes(', '+spec.still(rank))?coldArt:spec.still(rank));
 vis(current,true);
 assert.equal(current.style['--card-back'],spec.moving(rank));
 if(rank===21||rank===28){
  assert.equal(current.style['--card-back'],scenicNativeURL('sunrise',rank,'game')+', '+spec.still(rank));
  document.hidden=true;listeners.visibilitychange();
  assert.equal(current.style['--card-back'],spec.still(rank));
  document.hidden=false;listeners.visibilitychange();
  assert.equal(current.style['--card-back'],scenicURL('sunrise',rank,'game'));
 }
}
coldDialog.close();refresh();
console.log('PASS cold-navigation Sunrise preview layer retention R21/R28 and observer cleanup; CSS fixture, not decoded pixel/first-poster readiness proof');

context.renderShopModal();refresh();assert(!io.targets.has(a),'recreated shop swatch must unregister');
assert.equal(wallet.equippedCardBack,'owner-custom');
console.log(JSON.stringify({pairs:tested,lighthouses:13,fireworks:13,holiday:104,cabins:13,saints:13,sunrise:52,sunriseMovingBase:21,sunriseStaticBase:31,actualShop:true,actualPreview:true,actualEquipped:true,visibility:true,reducedMotion:true,unmount:true,halloweenStatic:true,contentChange:'Thanksgiving retained; New Year and Valentine native ranks added, prior scenic preserved',compactCadence:'new scoped scenic variants slowed with exact authored timing; prior Thanksgiving and other source mappings preserved',visual:'not claimed'}));
console.log('PASS exact shared gate, real shop/preview/equipped code in deterministic DOM; no live browser visual PASS');

require("./scenic-readiness.cjs");
