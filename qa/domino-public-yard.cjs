// Actual table-games renderer with deterministic DOM and public snapshots.
// Only registration UI and card drawing helpers are stubbed.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=n=>fs.readFileSync(path.resolve(__dirname,'..',n),'utf8');
const matchesSimple=(n,s)=>{
  if(s==='.fg-table-seat:not(:has(> .at-seat-status))')return n.classes.has('fg-table-seat')&&!n.children.some(x=>x.classes.has('at-seat-status'));
  if(s.includes(' > ')){const [parent,child]=s.split(' > ');return !!n.parentElement&&matchesSimple(n,child)&&matchesSimple(n.parentElement,parent)}
  const attr=s.match(/\[([^\]=]+)(?:="([^"]+)")?\]/g)||[];
  for(const a of attr){const [,k,v]=a.match(/\[([^\]=]+)(?:="([^"]+)")?\]/);const val=n.getAttribute(k);if(val===null||(v!==undefined&&val!==v))return false;}
  const rest=s.replace(/\[[^\]]+\]/g,'');
  const id=rest.match(/#([\w-]+)/);if(id&&n.id!==id[1])return false;
  const cls=[...rest.matchAll(/\.([\w-]+)/g)];if(cls.some(c=>!n.classes.has(c[1])))return false;
  const tag=rest.match(/^[a-z][\w-]*/i);return !tag||n.tagName.toLowerCase()===tag[0].toLowerCase();
};
class Node {
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attrs={};this.classes=new Set();this.text='';this.css={};this.style={setProperty:(k,v)=>this.css[k]=String(v),removeProperty:k=>delete this.css[k]};this.rect={left:0,top:0,width:0,height:0};this.currentCSSZoom=1;
    this.classList={add:(...c)=>c.forEach(x=>this.classes.add(x)),contains:c=>this.classes.has(c),remove:c=>this.classes.delete(c)};}
  set className(s){this.classes=new Set(s.split(/\s+/).filter(Boolean))}
  get className(){return [...this.classes].join(' ')}
  set textContent(x){this.text=String(x);this.children=[]}
  get textContent(){return this.text+this.children.map(x=>x.textContent).join('')}
  get childElementCount(){return this.children.length}
  get firstElementChild(){return this.children[0]}
  get offsetWidth(){return this.rect.width}
  append(...ns){for(const n of ns){n.remove();n.parentElement=this;this.children.push(n)}}
  prepend(n){n.remove();n.parentElement=this;this.children.unshift(n)}
  replaceChildren(...ns){this.children=[];this.text='';this.append(...ns)}
  before(n){const p=this.parentElement,i=p.children.indexOf(this);n.remove();p.children.splice(i,0,n);n.parentElement=p;}
  addEventListener(){}
  remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.parentElement=null}
  setAttribute(k,v){this.attrs[k]=String(v)}
  getAttribute(k){if(k.startsWith('data-')){const q=k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return this.dataset[q]!==undefined?String(this.dataset[q]):this.attrs[k]??null}return this.attrs[k]??null}
  removeAttribute(k){delete this.attrs[k]}
  matches(s){return s.split(',').some(q=>matchesSimple(this,q.trim()))}
  closest(s){return this.matches(s)?this:this.parentElement?.closest(s)||null}
  contains(n){return n===this||this.children.some(x=>x.contains(n))}
  querySelectorAll(s){return this.children.flatMap(x=>[...(x.matches(s)?[x]:[]),...x.querySelectorAll(s)])}
  querySelector(s){return this.querySelectorAll(s)[0]||null}
  getBoundingClientRect(){let {left,top,width,height}=this.rect;for(let n=this;n;n=n.parentElement){left+=parseFloat(n.css['--fg-status-x'])||0;top+=parseFloat(n.css['--fg-status-y'])||0;}return {left,top,width,height,right:left+width,bottom:top+height}}
}
const source=read('table-games.js');
function fixture(mode,stockCount,discard,host=false){
  const root=new Node('div'),status=new Node('span');
  const cardElement=(p,t,v,c)=>{const n=new Node(t);n.textContent=v??'';n.className=c||'';p.append(n);return n};
  const players=[{id:'me',name:'Player',connected:true,rack:[{rank:2,suit:0,id:'card'}]},{id:'opp',name:'Opponent',connected:true,rackCount:3,rack:[{rank:3,suit:0,id:'opp-3'},{rank:5,suit:1,id:'opp-5'},{rank:7,suit:2,id:'opp-7'}]}];
  players[0].rack=[{a:1,b:2,id:'local-tile'}];
  players[1].rack=[{a:1,b:3,id:'op-tile'}];
  const view={id:1,hand:1,turn:1,choices:[],phase:'Play',stockCount,discard,table:{total:19,lives:[3,3],piles:Array.from({length:8},()=>[])},score:[0,0]};
  view.table.chain=[{a:5,b:5,seat:0}];
  view.table.earned=[0,0];
  const model={id:1,hand:1,turn:1,phase:mode==='thirtyone'?'Draw or knock':mode==='ninetynine'?'Keep the total at or below 99':'Choose a card or pile',stock:Array.from({length:stockCount},(_,i)=>({a:4,b:i%4,id:'hidden-'+i})),discard:[...discard],score:[0,0],public:view.table,knocker:null,selected:null,passes:0};
  const gameState={mode,status:'playing',players,turnIndex:1,family:host?model:view};
  const fmt=c=>String(({14:'A',13:'K',12:'Q',11:'J'})[c.rank]||c.rank)+['♣','♦','♥','♠'][c.suit];
  const renderCountedDeck=(parent,label,count)=>{
    const wrapper=cardElement(parent,'div','','counted-pile');cardElement(wrapper,'span',label);
    const back=cardElement(wrapper,'span','','counted-deck'+(!count?' empty':''));back.setAttribute('role','img');
    back.setAttribute('aria-label',label+': '+count+' face-down cards');cardElement(back,'span',count,'deck-count');return wrapper;
  };
  const FGPublicCardFace=(label,cls)=>{const n=new Node('span');n.className='castle-card '+cls;n.setAttribute('aria-label',label);n.dataset.card=label;return n};
  const ctx=vm.createContext({gameState,isHost:host,isHostDisconnected:false,cardElement,renderCountedDeck,FGPublicCardFace,fgName:fmt,fgNames:r=>r.map(fmt).join(' '),
    cardPanel:(parent,label)=>{const p=cardElement(parent,'section','','castle-panel');cardElement(p,'h3',label);return p},
    $:id=>id==='castle-table'?root:status,
    familyGames:{},GAME_MODES:{},startKids(){},fgMoves(){},fgView(){},renderFamily(){},
    myPlayerId:'me',wallet:{equippedTiles:'classic'},SHOP_TILES:[{id:'classic',preview:'ivory'}],
    fgNext:s=>(s+1)%players.length,fgLow:c=>c.rank===14?1:c.rank,fgRemove(r,cards){for(const c of cards)r.splice(r.indexOf(c),1)},castleSuits:['♣','♦','♥','♠']});
  // Registration builds menu/help UI, not the tabletop. Replace just this UI
  // function; run the unmodified actual rules registration and renderFamily.
  const start=source.indexOf('function registerTable('),end=source.indexOf('// Public tabletop inventory',start);
  const fallback=source.indexOf('function tableDeal(',start);
  vm.runInContext(source.slice(0,start)+'function registerTable(id,config){tableGames.set(id,config)}\n'+source.slice(end<0?fallback:end),ctx);
  vm.runInContext('renderFamily(gameState.players[0])',ctx);
  return {root,view,gameState,ctx,model};
}
for(const mode of ['drawdominoes','muggins','fivesandthrees','bergen','blockdominoes']){
  for(const count of [4,3,2,1,0]){
    const {root}=fixture(mode,count,[]);
    const yard=root.querySelector('.domino-yard-stack');
    if(mode==='blockdominoes'){assert.equal(yard,null,'blocked game never offers a drawable yard');continue}
    assert(yard,mode+' boneyard');
    const available=mode==='bergen'?Math.max(0,count-2):count;
    assert.equal(yard.textContent,String(available));
    assert.equal(yard.dataset.stack,available===0?'empty':available===1?'single':'many');
    assert.equal(yard.getAttribute('aria-label'),available+' face-down dominoes available');
    assert.equal(yard.dataset.backOwner,undefined);
    assert.equal(root.querySelector('.domino-chain').querySelector('.pip-face').querySelectorAll('.pip-half').length,2);
  }
}
console.log('PASS 25 existing domino guest renderer inventory scenarios: 5 modes x 5 stock states; count-only boneyard, Bergen reserve 2/cap 0, Block no drawable pile, physical chain face. No live geometry.');
