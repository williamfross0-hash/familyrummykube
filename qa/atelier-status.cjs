// Actual Atelier renderer + shared board + local drag event logic in a small
// deterministic DOM/geometry fixture (no browser dependency in CI).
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
function fixture(mode,players,active){
  const screen=new Node('main');screen.id='screen-game';screen.rect={left:0,top:0,width:1920,height:975};
  const dock=new Node('div');dock.id='card-hand-dock';screen.append(dock);
  const ids={'screen-game':screen,'turn-status-text':new Node('span')},listeners=new Map(),frames=[];let onMutation;
  const document={head:new Node('head'),createElement:t=>new Node(t),getElementById:k=>ids[k],addEventListener:(k,f)=>listeners.set(k,f)};
  const cardElement=(p,t,v,c)=>{const n=new Node(t);n.textContent=v??'';n.className=c||'';p.append(n);return n};
  const regs=new Map(),state={players,turnIndex:active,status:'playing',mode,code:'local'};
  const ctx=vm.createContext({document,cardElement,gameState:state,registerTable:(m,c)=>regs.set(m,c),
    registerBoardShop:config=>()=>config.themes[0],familyTurnGuides:{},paintCartoonBoard:()=>false,isHost:false,isHostDisconnected:false,
    $:id=>ids[id],innerWidth:1920,innerHeight:975,matchMedia:()=>({matches:true}),requestAnimationFrame:f=>{frames.push(f);return frames.length},
    FGBoardRoll:{view:()=>({actor:active,phase:'Roll',pending:false,arm(){}})},FGDice:{duration:100},
    MutationObserver:class{constructor(f){onMutation=f}observe(){}},performance:{now:()=>1000},addEventListener:()=>{}});
  ctx.window=ctx;ctx.familyStrategySets=[['basic','','','#fff','#fff','#000']];
  vm.runInContext(read('shared-board.js'),ctx);
  // shared-board.js assigns window.FGBoardTable, visible as VM global.
  vm.runInContext(read('atelier.js'),ctx);
  vm.runInContext(`atelier.register(${JSON.stringify(mode)},{
    name:'Fixture',set:'Fixture',min:2,max:8,help:[['Play','Fixture']],sample:()=>({}),
    board(stage,side,v,positions,pick){const b=cardElement(stage,'div','','fixture-physical-board');b.rect={left:410,top:60,width:890,height:890};const cell=cardElement(b,'button','Tile','at-cell');cell.onpointerdown=()=>{};cell.onclick=()=>{};}
  })`,ctx);
  const render=()=>{
    dock.children=[];regs.get(mode).render(dock,players[0],{id:1,turn:1,phase:'Play',table:{totals:players.map((_,i)=>i*3)},choices:[]});
    const seats=screen.querySelectorAll('.fg-table-seat');
    for(const [i,s] of seats.entries()){
      s.rect={left:8,top:60+i*(880/seats.length),width:400,height:870/seats.length};
      const row=s.querySelector('.at-seat-status');row.rect={left:30,top:s.rect.top+30,width:140,height:36};
      row.querySelector('.at-seat-name').rect={left:34,top:s.rect.top+32,width:90,height:20};
    }
    return seats;
  };
  const flush=()=>{while(frames.length)frames.shift()()};
  const seats=render();vm.runInContext(read('status-drag.js'),ctx);flush();
  return {screen,dock,state,seats,render,listeners,restore:()=>{onMutation();flush()}};
}
for(const mode of ['qwirkle','codenames','ticket','blokus','carcassonne','clue','azul','labyrinth','sorry','catan']){
  const players=[{id:'me',name:'Player'},{id:'opp',name:'Opponent'},...(mode==='codenames'?[{id:'third',name:'Third'},{id:'fourth',name:'Fourth'}]:[])];
  const {screen,seats,state,render,listeners,restore}=fixture(mode,players,1);
  assert.equal(seats.length,players.length,mode);
  assert.equal(seats.filter(s=>s.getAttribute('aria-current')==='true').length,1);
  const opp=seats.find(s=>s.dataset.backOwner==='opp'),me=seats.find(s=>s.dataset.backOwner==='me');
  for(const s of seats){const row=s.querySelector('.at-seat-status'),n=row.querySelector('.at-seat-name');assert.equal(row.dataset.backOwner,s.dataset.backOwner);assert.equal(n.getAttribute('data-fg-status-handle'),'');assert.equal(row.querySelector('.at-seat-score').getAttribute('data-fg-status-handle'),null);assert.equal(s.getAttribute('data-fg-status-handle'),null);if(mode==='codenames'){assert(row.querySelector('.at-team-role'));assert.equal(row.querySelector('.at-team-role').getAttribute('data-fg-status-handle'),null);}}
  const row=opp.querySelector('.at-seat-status'),name=row.querySelector('.at-seat-name'),board=screen.querySelector('.fixture-physical-board'),cell=board.firstElementChild;
  const origBoard=board.getBoundingClientRect(),origSeat=opp.getBoundingClientRect(),origMe=me.querySelector('.at-seat-status').getBoundingClientRect(),origName=name.getBoundingClientRect();
  const event=(target,x,y)=>({target,isPrimary:true,button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true}});
  // Actual board actions and score text do not start status dragging.
  let e=event(cell,510,250);listeners.get('pointerdown')(e);assert.equal(e.stopped,undefined);
  e=event(row.querySelector('.at-seat-score'),54,80);listeners.get('pointerdown')(e);assert.equal(e.stopped,undefined);
  e=event(name,origName.left+5,origName.top+5);listeners.get('pointerdown')(e);assert.equal(e.stopped,true);
  listeners.get('pointermove')(event(name,1750,900));listeners.get('pointerup')(event(name,1750,900));
  assert.equal(row.getAttribute('data-fg-status-free'),'');assert.equal(opp.getAttribute('data-fg-status-free'),null);
  assert(row.getBoundingClientRect().left>1600&&row.getBoundingClientRect().top>800,'compact label reaches far tabletop position');
  assert.deepEqual(opp.getBoundingClientRect(),origSeat);assert.deepEqual(board.getBoundingClientRect(),origBoard);assert.deepEqual(me.querySelector('.at-seat-status').getBoundingClientRect(),origMe);
  assert.equal(state.turnIndex,1,'presentation cannot change turn');
  const movedRow=row.getBoundingClientRect(),renewed=render();restore();
  assert.deepEqual(renewed.find(s=>s.dataset.backOwner==='opp').querySelector('.at-seat-status').getBoundingClientRect(),movedRow,'position persists across render');
  assert.deepEqual(renewed.find(s=>s.dataset.backOwner==='me').querySelector('.at-seat-status').getBoundingClientRect(),origMe);
  state.code='new-room';restore();assert.equal(renewed.find(s=>s.dataset.backOwner==='opp').querySelector('.at-seat-status').getAttribute('data-fg-status-free'),null,'new table clears old position');
}
const css=read('table-transparency.css');
assert.match(css,/#screen-game#screen-game :is\(\.fg-board-table,\.fg-board-field,\.fg-seat-list,\s*\.fg-table-seats,\.fg-board-table \.fg-table-seat\)/);
assert.match(css,/\.fg-table-seat\[aria-current="true"\] >\s*:is\(\.at-seat-status,\.disc-player,\.word-seat-summary/);
assert.doesNotMatch(css.slice(css.indexOf('/* Shared-board status seats')),/\.at-cell|\.at-word\b|\.at-map\b/);
assert.match(css,/#screen-game#screen-game \.fg-board-table \.fg-rail-tools\.word-side\s*\{[^}]*background:transparent!important/);
const wordRule=css.slice(css.indexOf('/* Scrabble adopts'));
assert.doesNotMatch(wordRule,/\.word-rack\b|\.word-tile\b|\.word-board\b|\.word-bag-art\b/);
console.log('PASS 10 Atelier registrations: name-only compact dragging across tabletop, owner/team/score preservation, fixed board/seat/opponent geometry, action isolation; shared-seat CSS scope and current-name emphasis. Simulated DOM only, real browser visual QA required.');
