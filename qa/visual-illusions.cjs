// Isolated test using the actual catalog, shop, table, and visibility wrappers.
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
for (const id of ['rivet-the-robot','woodland-fox','midnight-express','glass-tide',
  'abyssal-bloom','mythic-dragon','aurora','crosshatch']) backs.push({id,name:id});
const faces = ['woodland','wonderland','ocean','safari','garden','cosmos','blush-peony',
  'blue-iris','scarlet-poppy','violet-orchid'].map(id=>({id,name:id}));
const context=vm.createContext({window,document,galaxyPhotos:[],migrateCreatureFaces:x=>x,paintFace(){},SHOP_CARD_BACKS:backs,SHOP_CARD_FACES:faces,SHOP_THEMES:[],SHOP_TILES:[],wallet,gameState,myPlayerId:'host',equippedFace:()=>({}),cardBackArt,renderShopModal:previous,$:id=>grids[id],cardElement:(parent,tag)=>{const e=new El(tag);parent.append(e);return e},Image:class{constructor(){this.naturalWidth=112;this.naturalHeight=112}set src(v){this.url=v;this.onload?.()}removeAttribute(){this.url=null}},IntersectionObserver:IO,ResizeObserver:RO,matchMedia:()=>reduced,console,performance:{now:()=>0},requestAnimationFrame(){return 1},cancelAnimationFrame(){}});
function load(name,dir=root){vm.runInContext(fs.readFileSync(path.join(dir,name),'utf8'),context)}

load('deck-collections.js');
load('living-set-motion.js');
load('legacy-back-gate.js');
load('player-backs.js');
load('shop-preview.js');

const id='visual-illusions';
const visual=backs.find(item=>item.id===id);
const vis=(el,v)=>io.cb([{target:el,isIntersecting:v,intersectionRatio:v?1:0}]);
const refresh=()=>window.FGFrameMotion.refreshVisibility();
const still=i=>css(visual.sunrises[i]);
const moves=(i,small)=>css(visual.sunrises[i].replace('-still.webp',small?'-thumb.webp':'-game.webp'))+', '+still(i);
assert.equal(visual.cost,500);
assert.equal(visual.sceneCount,13);
assert.deepEqual(Array.from(visual.sunrises,url=>url.split('/').at(-1).split('-still.webp')[0]),[
  'guilloche','ripple-interference','cafe-wall','reversible-cubes','twisted-corridor',
  'false-spiral','twin-moons','glass-lens','moire-silk','bending-rails','drift-wheels',
  'faces-and-vase','perspective-steps'
]);
context.renderShopModal();
const thumb=swatches.get(id);
assert.equal(thumb.style.backgroundImage,coldArt);
vis(thumb,true);
assert.equal(thumb.style.backgroundImage,moves(0,true));
rows.get(id).lastElementChild.lastElementChild.onclick();
refresh();
const dialog=modal,felt=dialog.querySelector('section');
assert.equal(thumb.style.backgroundImage,still(0));
for(let i=0;i<visual.sceneCount;i++){
  const card=felt.children[0];
  vis(card,true);
  assert.equal(card.style['--card-back'],moves(i,false));
  reduce(true);
  assert.equal(card.style['--card-back'],still(i));
  reduce(false);
  assert.equal(card.style['--card-back'],moves(i,false));
  dialog.querySelector('[data-next]').onclick();
  refresh();
  assert(!io.targets.has(card));
}
dialog.close();
refresh();
assert.equal(thumb.style.backgroundImage,moves(0,true));
wallet.ownedCardBacks.push(id);
wallet.equippedCardBack=id;
const screen=new El('div');body.append(screen);
const cards=Array.from({length:13},()=>new El('span'));screen.append(...cards);screen.tableCards=cards;
context.paintTableBacks(screen);
assert.equal(new Set(cards.map(card=>card.dataset.backScene)).size,13);
for(const card of cards){
  assert.equal(card.dataset.tableBack,id);
  const rank=Number(card.dataset.backScene);
  vis(card,true);
  assert.equal(card.style['--card-back'],moves(rank,false));
  vis(card,false);
  assert.equal(card.style['--card-back'],still(rank));
  vis(card,true);
}
document.hidden=true;
listeners.visibilitychange();
for(const card of cards) assert.equal(card.style['--card-back'],still(Number(card.dataset.backScene)));
document.hidden=false;
listeners.visibilitychange();
const card=cards[0];
const scene=card.dataset.backScene;
card.dataset.rank='A';
card.dataset.suit='♥';
context.paintTableBacks(screen);
assert.equal(card.dataset.backScene,scene);
wallet.equippedCardBack='ordinary';
context.paintTableBacks(screen);
assert(cards.every(card=>card.dataset.tableBack==='ordinary'&&!io.targets.has(card)));
console.log('PASS 13 preview and equipped scenes, first Shop swatch, stable catalog identity, reduced motion, offscreen/hidden fallback and cleanup.');
