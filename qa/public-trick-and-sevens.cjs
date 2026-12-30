// Actual table-games renderer with deterministic DOM and public snapshots.
// Only registration UI, shared board shell, and card drawing helpers are stubbed.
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
  const view={id:1,hand:1,turn:1,choices:[],phase:'Play',stockCount,discard,table:{total:19,lives:[3,3],piles:Array.from({length:8},()=>[])},score:[0,0]};
  if(mode==='sevens')Object.assign(view.table,{rows:[[1,13],null,[7,7],[4,10]]});
  if(mode==='knockoutwhist')Object.assign(view.table,{
    alive:[true,true],dealPlayers:2,size:7,trump:1,wins:[2,0],trick:[{s:1,c:{rank:12,suit:0,id:'shown-q'}},{s:0,c:{rank:4,suit:0,id:'shown-4'}}]
  });
  if(mode==='sequence')Object.assign(view.table,{
    faces:Array.from({length:100},(_,i)=>[0,9,90,99].includes(i)?'★':i===1?'3♣':'8♦'),
    chips:Array(100).fill(null),locked:[],lines:[[],[],[]]
  });
  const model={id:1,hand:1,turn:1,phase:mode==='thirtyone'?'Draw or knock':mode==='ninetynine'?'Keep the total at or below 99':'Choose a card or pile',stock:Array.from({length:stockCount},(_,i)=>({rank:8+i%4,suit:i%4,id:'hidden-'+i})),discard:[...discard],score:[0,0],public:view.table,knocker:null,selected:null,passes:0};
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
    FGBoardTable:{
      surround(stage,board,players,local,turn,a,b,c,options){
        stage.append(board);
        const roster=cardElement(stage,'div','','fg-seats-left');
        roster.append(...options.rows);
      },
      tools(stage,side){stage.append(side)}
    },FGDrag:{bind(){}},
    fgZeros:()=>players.map(()=>0),fgFinish(g,scores,won,note){g.note=note;gameState.status='finished'},fgNext:s=>(s+1)%players.length,fgLow:c=>c.rank===14?1:c.rank,fgRemove(r,cards){for(const c of cards)r.splice(r.indexOf(c),1)},castleSuits:['♣','♦','♥','♠']});
  // Registration builds menu/help UI, not the tabletop. Replace just this UI
  // function; run the unmodified actual rules registration and renderFamily.
  const start=source.indexOf('function registerTable('),end=source.indexOf('// Public tabletop inventory',start);
  const fallback=source.indexOf('function tableDeal(',start);
  vm.runInContext(source.slice(0,start)+'function registerTable(id,config){tableGames.set(id,config)}\n'+source.slice(end<0?fallback:end),ctx);
  vm.runInContext('renderFamily(gameState.players[0])',ctx);
  return {root,view,gameState,ctx,model};
}

{
 const {root,view}=fixture('sevens',0,[]);
 const rows=root.querySelectorAll('.fg-sevens-row');
 assert.equal(rows.length,4);
 assert.deepEqual(rows.map(row=>row.querySelectorAll('.fg-sevens-face').map(n=>n.dataset.card)),[
 ['A♣','2♣','3♣','4♣','5♣','6♣','7♣','8♣','9♣','10♣','J♣','Q♣','K♣'],[],['7♥'],['4♠','5♠','6♠','7♠','8♠','9♠','10♠']
 ]);
 assert.equal(rows[1].querySelector('.fg-sevens-empty').textContent,'Waiting for 7');
 assert.equal(root.querySelector('.extra-seat[data-back-owner="me"]').querySelector('.counted-deck'),null);
 assert(root.querySelector('.extra-seat[data-back-owner="opp"]').querySelector('.counted-deck'));
 assert(!root.querySelector('.fg-sevens-board').querySelector('[data-drop-target]'));
 assert.deepEqual(view.table.rows,[[1,13],null,[7,7],[4,10]]);
}
{
 const {root,ctx,model,gameState}=fixture('sevens',0,[],true);
 model.public.rows=[null,null,null,null];
 gameState.players[1].rack.push({rank:7,suit:1,id:'opening'});
 let moves=vm.runInContext('fgMoves(1)',ctx);
 assert.deepEqual(Array.from(moves,m=>m.card),['opening'],'diamond opens only');
 moves[0].run();
 assert.equal(gameState.turnIndex,0);
 assert.deepEqual(Array.from(model.public.rows[1]),[7,7]);
 vm.runInContext('renderFamily(gameState.players[0])',ctx);
 assert.equal(root.querySelector('.fg-sevens-face').dataset.card,'7♦');
 assert(!JSON.stringify(vm.runInContext('fgView(0)',ctx)).includes('opp-'));
 gameState.players[0].rack.push({rank:6,suit:1,id:'six'});
 moves=vm.runInContext('fgMoves(0)',ctx);
 assert.deepEqual(Array.from(moves,m=>m.card),['six']);
 moves[0].run();
 vm.runInContext('renderFamily(gameState.players[0])',ctx);
 assert.deepEqual(root.querySelectorAll('.fg-sevens-face').map(n=>n.dataset.card),['6♦','7♦']);
}
{
 const {root}=fixture('knockoutwhist',32,[]);
 const trick=root.querySelector('.fg-knockout-trick');
 assert.deepEqual(trick.querySelectorAll('.fg-knockout-face').map(n=>n.dataset.card),['4♣','Q♣']);
 assert.deepEqual(trick.querySelectorAll('.fg-knockout-play').map(n=>n.textContent),['Player','Opponent']);
 const seat=root.querySelector('.extra-seat[data-back-owner="me"]');
 assert.equal(seat.querySelector('.nn-hand'),null,'local concealed hand not duplicated');
 assert.equal(seat.querySelector('.fg-whist-taken').querySelector('.deck-count').textContent,'4');
 assert.equal(root.querySelector('.extra-seat[data-back-owner="opp"]').querySelector('.fg-whist-taken').querySelector('.deck-count').textContent,'0');
 assert(!trick.querySelector('[data-drop-target]'));
}
{
 const {root,ctx,model,gameState}=fixture('knockoutwhist',32,[],true);
 model.public.trick=[{s:0,c:{rank:2,suit:0,id:'shown'}}];
 gameState.players[1].rack=[{rank:3,suit:0,id:'winner'},{rank:13,suit:1,id:'not-legal'}];
 const moves=vm.runInContext('fgMoves(1)',ctx);
 assert.deepEqual(Array.from(moves,m=>m.card),['winner'],'must follow lead suit');
 moves[0].run();
 assert.equal(model.public.wins[1],1);
 assert.equal(model.public.trick.length,0);
 assert.equal(gameState.turnIndex,1);
 vm.runInContext('renderFamily(gameState.players[0])',ctx);
 assert.equal(root.querySelector('.fg-knockout-trick').querySelectorAll('.fg-knockout-face').length,0);
 assert.equal(root.querySelector('.extra-seat[data-back-owner="opp"]').querySelector('.fg-whist-taken').querySelector('.deck-count').textContent,'2');
 assert(!JSON.stringify(vm.runInContext('fgView(0)',ctx)).includes('hidden-'));
 model.public.alive=[false,true]; // finished deal preserves original capture count
 vm.runInContext('renderFamily(gameState.players[0])',ctx);
 assert.equal(root.querySelector('.extra-seat[data-back-owner="opp"]').querySelector('.fg-whist-taken').querySelector('.deck-count').textContent,'2');
}
console.log('PASS Sevens 4 public suit rows, real opening and extension; Knock-Out Whist rank ordering, follow-suit and trick capture, terminal capture count; no hidden stock exposure or fake drop targets. Source/DOM tests only; visual fit not verified.');
