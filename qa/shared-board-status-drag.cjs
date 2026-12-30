// Actual shared-board renderer + local drag event logic in a small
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
function fixture(mode,count,viewer){
  const screen=new Node('main');screen.id='screen-game';screen.rect={left:0,top:0,width:1920,height:975};
  const stage=new Node('div');screen.append(stage);
  const listeners=new Map(),frames=[];let onMutation;
  const document={head:new Node('head'),createElement:t=>new Node(t),getElementById:id=>id===screen.id?screen:null,addEventListener:(k,f)=>listeners.set(k,f)};
  const state={players:Array.from({length:count},(_,i)=>({id:'p'+i,name:'Player '+i})),turnIndex:0,status:'playing',mode,code:'local'};
  const ctx=vm.createContext({document,gameState:state,isHost:false,innerWidth:1920,innerHeight:975,matchMedia:()=>({matches:true}),requestAnimationFrame:f=>{frames.push(f);return frames.length},
    MutationObserver:class{constructor(f){onMutation=f}observe(){}},performance:{now:()=>1000},addEventListener:()=>{}});
  ctx.window=ctx; vm.runInContext(read('shared-board.js'),ctx);
  const node=(parent,tag,c,text='')=>{const n=new Node(tag);n.className=c;n.textContent=text;parent?.append(n);return n};
  const place=(n,left,top,width,height)=>{n.rect={left,top,width,height};return n};
  function render(){
    for(const n of [...stage.children])n.remove();
    const board=place(node(null,'div','actual-board'),410,60,890,890),word=mode==='scrabble',sequence=mode==='sequence',disc=['checkers','go','chess'].includes(mode);
    const rows=(word||disc||sequence)?state.players.map((p,i)=>{
      const row=node(null,'div',word?'word-seat-summary':sequence?'extra-seat':'disc-player');row.dataset.backOwner=p.id;
      if(disc){const indicator=node(row,'span',mode==='go'?'disc-piece':'strategy-artwork fg-cutout','');indicator.setAttribute('aria-hidden','true');}
      node(row,'strong','',p.name);
      if(word){node(row,'small','','10 pts');node(row,'small','','Rack · 7');
        if(i!==viewer){const backs=node(row,'div','word-rack-backs');for(let j=0;j<7;j++)node(backs,'span','word-tile-back');}
      }else if(sequence)node(row,'div','counted-deck','Hand');else node(row,'span','','Turn');
      return row;
    }):null;
    const money=mode==='monopoly'||mode==='life';
    ctx.FGBoardTable.surround(stage,board,state.players,viewer,0,null,money?state.players.map(()=>1500):null,money?[500,100,50,20,10,5,1]:null,
      rows?{rows}:{detail:()=> 'Board status detail'});
    const seats=screen.querySelectorAll('.fg-table-seat'),h=860/count;
    for(const [i,s] of seats.entries()){
      const y=60+i*h;
      place(s,8,y,396,h);
      const label=s.querySelector('.fg-seat-name,.word-seat-summary,.disc-player,.extra-seat');place(label,20,y+2,140,Math.min(75,h*.6));
      place(label.querySelector('strong'),24,y+5,100,18);
      if(word){
        label.querySelectorAll('small').forEach((n,j)=>place(n,24,y+23+j*15,100,14));
        const backs=label.querySelector('.word-rack-backs');if(backs){place(backs,175,y+6,160,38);[...backs.children].forEach((n,j)=>place(n,175+20*j,y+6,18,30));}
      }else if(sequence){place(label.querySelector('.counted-deck'),180,y+6,100,35);}
      else if(disc){place(label.querySelector('.disc-piece,.strategy-artwork'),12,y+5,36,36);place(label.children.at(-1),24,y+26,70,16);}
      else if(!disc){
        const detail=s.querySelector('.fg-seat-detail');place(detail,20,y+35,130,18);
        const cash=s.querySelector('.fg-cash-total');if(cash)place(cash,170,y+6,90,22);
        const tray=s.querySelector('.fg-bill-tray');if(tray){place(tray,170,y+35,160,50);
          tray.children.forEach((stack,j)=>{place(stack,170+20*j,y+35,17,35);place(stack.querySelector('small'),170+20*j,y+50,16,8);});
        }
      }
      const pet=node(s,'span','studio-pet');place(pet,350,y+2,42,42);place(node(pet,'span','seat-portrait'),350,y+2,42,42);
    }
    return {seats,board};
  }
  const flush=()=>{while(frames.length)frames.shift()()};
  const out=render();vm.runInContext(read('status-drag.js'),ctx);flush();
  return {...out,screen,state,render,listeners,restore:()=>{onMutation();flush()}};
}
for(const mode of ['monopoly','life','scrabble','checkers','chess','go','sequence','chutes']){
  for(const count of [2,4,8]){
    const viewer=count-1,{board,seats,state,render,listeners,restore}=fixture(mode,count,viewer);
    const target=seats.find(s=>s.dataset.backOwner==='p0'),local=seats.at(-1);
    const name=target.querySelector('strong'),nameBefore=name.getBoundingClientRect();
    const word=mode==='scrabble',sequence=mode==='sequence',disc=['checkers','chess','go'].includes(mode),money=['monopoly','life'].includes(mode);
    const moving=(word||sequence)?[...target.querySelector('.word-seat-summary,.extra-seat').children].filter(n=>n.matches('strong,small')):
      disc?[...target.querySelector('.disc-player').children].filter(n=>n.matches('strong,span')&&!n.matches('.strategy-artwork,.disc-piece,.fg-cutout')):[...target.children].filter(n=>n.matches('.fg-seat-name,.fg-seat-detail,.fg-cash-total'));
    const fixed=[target,board,...seats.filter(s=>s!==target),...target.querySelectorAll('.fg-bill-tray,.fg-bill-stack,.word-rack-backs,.word-tile-back,.counted-deck,.studio-pet,.seat-portrait,.disc-piece,.strategy-artwork')];
    const originalFixed=fixed.map(n=>n.getBoundingClientRect()),originalMoving=moving.map(n=>n.getBoundingClientRect());
    const event=(t,x,y)=>({target:t,isPrimary:true,button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){},stopPropagation(){this.stopped=true}});
    for(const physical of target.querySelectorAll('.fg-bill-stack,.fg-bill-tray small,.word-tile-back,.counted-deck,.seat-portrait,.disc-piece,.strategy-artwork')){
      assert.equal(physical.getAttribute('data-fg-status-handle'),null);
      const e=event(physical,100,100);listeners.get('pointerdown')(e);assert(!e.stopped,'physical art must not start status drag');
    }
    if(money)for(const qty of target.querySelector('.fg-bill-tray').querySelectorAll('small'))assert.equal(qty.getAttribute('data-fg-status-handle'),null,'bill quantity is not status handle');
    if(disc)assert.equal(moving[1].getAttribute('data-fg-status-handle'),'','plain turn/count span is draggable');
    const e=event(name,nameBefore.left+5,nameBefore.top+5);listeners.get('pointerdown')(e);assert(e.stopped);
    listeners.get('pointermove')(event(name,1750,900));listeners.get('pointerup')(event(name,1750,900));
    assert(name.getBoundingClientRect().left>1500&&name.getBoundingClientRect().top>800);
    const moved=moving.map(n=>n.getBoundingClientRect());
    const dx=moved[0].left-originalMoving[0].left,dy=moved[0].top-originalMoving[0].top;
    assert(dx>1000&&dy>500);
    moving.forEach((n,i)=>{assert(Math.abs(moved[i].left-originalMoving[i].left-dx)<.001);assert(Math.abs(moved[i].top-originalMoving[i].top-dy)<.001);assert.equal(n.getAttribute('data-fg-status-free'),'');});
    assert.deepEqual(fixed.map(n=>n.getBoundingClientRect()),originalFixed);
    assert.equal(target.getAttribute('data-fg-status-free'),null);
    assert.equal(state.turnIndex,0);
    const renewed=render();restore();
    const again=renewed.seats.find(s=>s.dataset.backOwner==='p0');
    assert.deepEqual(again.querySelector('strong').getBoundingClientRect(),name.getBoundingClientRect());
    state.code='new-room';restore();
    assert.deepEqual(again.querySelector('strong').getBoundingClientRect(),nameBefore);
    assert.equal(again.querySelectorAll('[data-fg-status-free]').length,0);
  }
}
console.log('PASS 24 modeled shared-board cases: physical money, Sequence deck, Scrabble backs, seat slots, board, other seats and mascots remain fixed; status parts move together, persist across redraw, and reset by room. Actual browser/layout verification required.');
const transparency=read('table-transparency.css');
const rails=transparency.slice(transparency.indexOf('/* The edition and Candy Land side rails'));
assert.match(rails,/#screen-game#screen-game \.fg-board-table \.fg-rail-tools:is\(\.classic-rail-controls,\.candy-side\)\s*\{[^}]*background:transparent!important/);
assert.doesNotMatch(rails,/\.candy-card|\.estate-deed|\.estate-event|\.estate-board|\.classic-grid|\.classic-space|\.candy-board|\.candy-pawn|\.candy-pile/);
