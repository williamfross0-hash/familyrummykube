// Exercise the real specialty roster renderers and the Rat opening-peek sequence.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.argv[2]||path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(fs.existsSync(path.join(root,name))?path.join(root,name):path.join(root,'js',name),'utf8');
const matchesSimple=(n,s)=>{
  if(s==='.special-seat:not(:has(> .special-seat-status))')return n.classes.has('special-seat')&&!n.children.some(x=>x.classes.has('special-seat-status'));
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
function fixture(mode,players=3){
  const state={mode,status:'playing',turnIndex:1,players:Array.from({length:players},(_,i)=>({id:'p'+i,name:'Player '+i,connected:true,rack:[],rackCount:0}))};
  const screen=new Node('main');screen.id='screen-game';screen.rect={left:0,top:0,width:1920,height:975};
  const regs=new Map(),ids=new Map([['screen-game',screen]]),listeners=new Map(),frames=[];let onMutation;
  const cardElement=(p,t,v='',c='')=>{const node=new Node(t);node.textContent=v;node.className=c;p.append(node);return node};
  const document={head:new Node('head'),createElement:t=>new Node(t),getElementById:k=>ids.get(k),addEventListener:(k,f)=>listeners.set(k,f)};

  const ctx=vm.createContext({document,innerWidth:1920,innerHeight:975,matchMedia:()=>({matches:true}),requestAnimationFrame:f=>{frames.push(f);return frames.length},MutationObserver:class{constructor(f){onMutation=f}observe(){}},performance:{now:()=>1000},addEventListener(){},gameState:state,registerTable:(id,r)=>regs.set(id,r),cardElement,cardPanel:(p,t)=>cardElement(p,'section',t),
    tableGames:regs,applyFamilyAction(){},fgBot(){},isHost:true,isHostDisconnected:false,sendAction(){},FGDrag:{bind(){}},
    $:id=>{if(!ids.has(id))ids.set(id,new Node('span'));return ids.get(id);},
    shuffleDeck(){},fgZeros:()=>state.players.map(()=>0),fgNext:(s,n=1)=>(s+n)%players,
    tableNext:s=>{state.turnIndex=(s+1)%players},tableDeal:(g,n)=>state.players.forEach(p=>p.rack=g.stock.splice(0,n))});
  ctx.window=ctx;
  vm.runInContext(read(mode==='ratatatcat'||mode==='takefive'?'number-games.js':'specialty-cards.js'),ctx);
  const rules=regs.get(mode),g={public:{},score:state.players.map(()=>0),dealer:0,turn:1,id:1};
  rules.start(g);
  function moves(seat){
    const out=[];
    if(state.status==='playing' && (rules.canAct?.(g,seat)??seat===state.turnIndex))rules.moves(g,seat,state.players[seat].rack,(label,act,weight,card,target)=>out.push({label,act,card:card?.id,target}));
    return out;
  }
  function render(seat){
    screen.children=[];const me=state.players[seat],choices=moves(seat);
    const v={id:g.id,turn:g.turn,phase:rules.prompt?.(g,seat)??g.phase,table:g.public,score:g.score,choices,
      hand:1,stockCount:g.stock.length,discard:g.discard?.slice(-1)||[],...rules.privateView?.(g,seat)};
    rules.render(screen,me,v);
    const roster=screen.children[0].children[0];
    assert.equal(roster.className,'special-seats');
    const seats=roster.children;
    seats.forEach((n,i)=>{n.rect={left:20+i*500,top:60,width:480,height:350};const status=n.children[0];
      assert.equal(status.className,'special-seat-status');status.rect={left:30+i*500,top:70,width:150,height:55};
      status.children[0].rect={left:35+i*500,top:74,width:130,height:20};status.children[1].rect={left:35+i*500,top:100,width:130,height:20};
      for(const el of n.children.slice(1)){el.rect={left:30+i*500,top:140,width:100,height:80};if(el.children[0])el.children[0].rect={left:35+i*500,top:145,width:80,height:60}}
    });
    assert.equal(seats.length,players);
    assert.deepEqual(seats.map(n=>n.dataset.backOwner),state.players.map(p=>p.id));
    return {seats,
      active:seats.flatMap((n,i)=>n.children[0].children[0].getAttribute('aria-current')==='true'?[i]:[]),
      labels:seats.map(n=>n.children[0].children[0].textContent),
      seatClasses:seats.map(n=>n.className),
      counts:seats.map(n=>n.children[0].children[1].textContent)
    };
  }
  function expectActive(expected){for(let s=0;s<players;s++){const r=render(s);assert.deepEqual(r.active,expected,mode+' from seat '+s);assert(r.seatClasses.every(c=>c==='special-seat'));assert(r.labels.every((l,i)=>l.startsWith('Player '+i+' · ')));}}
  const flush=()=>{while(frames.length)frames.shift()()};
  const setupDrag=()=>{vm.runInContext(read('status-drag.js'),ctx);flush()};
  return {state,rules,g,render,moves,expectActive,setupDrag,listeners,restore:()=>{onMutation();flush()}};

}
{
  const {state,g,expectActive,moves}=fixture('ratatatcat');
  assert.equal(g.phase,'Opening peek');expectActive([]);
  moves(0).find(m=>m.label==='Hide my cards').act();expectActive([]);
  moves(2).find(m=>m.label==='Hide my cards').act();expectActive([]);
  moves(1).find(m=>m.label==='Hide my cards').act();assert.equal(g.phase,'Draw');expectActive([1]);
  moves(1).find(m=>m.label==='Draw from deck').act();assert.equal(g.phase,'Use drawn card');expectActive([1]);
  moves(1).find(m=>m.label==='Replace card 1').act();assert.equal(g.phase,'End turn');expectActive([1]);
  moves(1).find(m=>m.label==='End turn').act();expectActive([2]);
  state.status='round_end';expectActive([]);
}
{
  const {state,g,expectActive}=fixture('sleepingqueens');
  expectActive([1]);state.turnIndex=2;g.phase='Defend or allow the knight';expectActive([2]);
  state.turnIndex=0;g.phase='Choose a sleeping queen';expectActive([0]);
  state.status='round_end';expectActive([]);
}
{
  const {state,g,expectActive,moves}=fixture('sushigo');
  expectActive([]);moves(0)[0].act();expectActive([]);moves(1)[0].act();expectActive([]);
}
{
  const {g,expectActive,moves}=fixture('takefive');
  expectActive([]);moves(0)[0].act();expectActive([]);moves(1)[0].act();expectActive([]);
}
console.log('PASS specialty active status: actual Rat-a-Tat Cat opening/turn actions, Sleeping Queens turn and defense, unchanged Sushi Go!/Take 5 simultaneous picks, all observer seats, round end.');

for(const mode of ['sleepingqueens','sushigo','ratatatcat','takefive']){
  const f=fixture(mode);const {state,g,render,setupDrag,listeners,restore}=f;
  let observer=0;
  if(mode==='sleepingqueens')g.public.won[1]=[0];
  if(mode==='sushigo')g.public.plates[1]=[{kind:0}];
  if(mode==='ratatatcat'){g.public.ready.fill(true);g.phase='Choose their card';state.turnIndex=0;g.swap=0;}
  const {seats}=render(observer);setupDrag();
  const seat=seats[1],status=seat.children[0],name=status.children[0],count=status.children[1];
  assert.equal(name.getAttribute('data-fg-status-handle'),'');
  assert.equal(count.getAttribute('data-fg-status-handle'),'');
  assert.equal(seat.getAttribute('data-fg-status-free'),null);
  const physical=seat.children.slice(1);
  const before=physical.map(n=>n.getBoundingClientRect()),origSeat=seat.getBoundingClientRect(),origOther=seats[0].children[0].getBoundingClientRect();
  const origName=name.getBoundingClientRect();
  const event=(target,x,y)=>({target,isPrimary:true,button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true}});
  for(const n of physical){const targets=[n,...n.querySelectorAll('strong,small,button')];for(const t of targets){assert.equal(t.getAttribute('data-fg-status-handle'),null,mode+' physical card action');const e=event(t,600,150);listeners.get('pointerdown')(e);assert.equal(e.stopped,undefined);}}
  let e=event(name,origName.left+5,origName.top+5);listeners.get('pointerdown')(e);assert.equal(e.stopped,true);
  listeners.get('pointermove')(event(name,1600,900));listeners.get('pointerup')(event(name,1600,900));
  assert.equal(status.getAttribute('data-fg-status-free'),'');
  assert(status.getBoundingClientRect().left>1450&&status.getBoundingClientRect().top>800);
  assert.deepEqual(physical.map(n=>n.getBoundingClientRect()),before,mode+' physical collection/swap controls stay put');
  assert.deepEqual(seat.getBoundingClientRect(),origSeat);assert.deepEqual(seats[0].children[0].getBoundingClientRect(),origOther);
  const moved=status.getBoundingClientRect(),renewed=render(observer).seats;restore();
  assert.deepEqual(renewed[1].children[0].getBoundingClientRect(),moved,mode+' persists');
  assert.deepEqual(renewed[1].children.slice(1).map(n=>n.getBoundingClientRect()),before);
  state.code='new-room';restore();assert.equal(renewed[1].children[0].getAttribute('data-fg-status-free'),null);
  if(mode==='ratatatcat')assert(physical.some(n=>n.tagName==='BUTTON'&&typeof n.onclick==='function'),'actual swap target remains actionable');
}
console.log('PASS specialty drag: actual status wrappers alone move, card labels and swap buttons do not initiate drag, other seat/physical geometry unchanged, render persistence and new room reset.')
