// Source-derived legacy seat layout + actual status-drag.js in a deterministic
// DOM/geometry fixture. No real-browser acceptance implied.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=n=>fs.readFileSync(path.resolve(__dirname,'..',n),'utf8');
const matchesSimple=(n,s)=>{
  if(s==='.fg-table-seat:not(:has(> .at-seat-status))')return n.classes.has('fg-table-seat')&&!n.children.some(x=>x.classes.has('at-seat-status'));
  if(s.includes(' > ')){const [parent,child]=s.split(' > ');return !!n.parentElement&&matchesSimple(n,child)&&matchesSimple(n.parentElement,parent)}
  if(/^[.#]?[\w-]+ [.#]?[\w-]+$/.test(s)){const [parent,child]=s.split(' ');if(!matchesSimple(n,child))return false;for(let a=n.parentElement;a;a=a.parentElement)if(matchesSimple(a,parent))return true;return false}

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
// New cases are source-derived from Gin's player-status-header/status-deck,
// UNO's documented core roster, tile-placement's standard .table-seat slots,
// and Skip-Bo card-drag's playable .skipbo-discard > .skipbo-pile descendants.
// The encrypted core game's full renderer is NOT run by this fixture.
function fixture(mode,kind){
 const screen=new Node('main');screen.id='screen-game';screen.rect={left:0,top:0,width:1920,height:975};
 const table=new Node('div');table.id='table-seats';screen.append(table);
 const listeners=new Map(),frames=[];let onMutation,desktop=true;
 const document={head:new Node('head'),createElement:t=>new Node(t),getElementById:k=>k==='screen-game'?screen:null,addEventListener:(k,f)=>listeners.set(k,f)};
 const state={players:[{id:'local',name:'Player'},{id:'opp',name:'Opponent'}],turnIndex:1,status:'playing',mode,code:'local'};
 const ctx=vm.createContext({document,gameState:state,innerWidth:1920,innerHeight:975,matchMedia:()=>({matches:desktop}),
  requestAnimationFrame:f=>{frames.push(f);return frames.length},MutationObserver:class{constructor(f){onMutation=f}observe(){}},
  performance:{now:()=>1000},addEventListener:(k,f)=>listeners.set(k,f)});
 ctx.window=ctx;
 function node(parent,tag,cls,text,left,top,width,height){const n=new Node(tag);n.className=cls;n.textContent=text;n.rect={left,top,width,height};parent.append(n);return n}
 function render(){
  table.children=[];
  return state.players.map((p,i)=>{
   const x=80+i*260,y=100;
   const seat=node(table,'div',kind==='skipbo'?'skipbo-seat':kind==='unoSeat'?'uno-seat':kind==='poker'?'poker-seat':'table-seat','',x,y,240,250);
   seat.dataset.backOwner=p.id;seat.setAttribute('aria-current',String(i===1));
   const header=kind==='skipbo'||kind==='unoSeat'||kind==='poker'?seat:node(seat,'div','player-status-header','',x+10,y+10,180,180);
   const name=kind==='skipbo'||kind==='unoSeat'||kind==='poker'?node(header,'strong','',p.name,x+20,y+15,90,22):node(header,'span','table-seat-name',p.name,x+20,y+15,90,22);
   const stats=node(header,'small',kind==='gin'?'gin-seat-score':'','5 pts',x+20,y+41,90,20);
   let physical=[],card;
   if(kind==='skipbo'){
    const discards=node(seat,'div','skipbo-discards','',x+115,y+50,100,130);
    const pile=node(discards,'div','skipbo-pile','',x+115,y+50,100,80);
    const count=node(pile,'small','','3',x+115,y+52,22,18);
    card=node(pile,'button','skipbo-card','4',x+115,y+65,70,80);
    const stk=node(seat,'div','skipbo-stock-stack','',x+115,y+150,100,70);
    node(stk,'span','skipbo-card','',x+115,y+150,55,70);
    physical=[discards,pile,count,card,stk,...stk.children];
   }else if(kind==='tile'){
    const deck=node(header,'div','tile-deck','',x+115,y+44,100,80);
    card=node(deck,'span','table-seat-card tile','',x+115,y+44,26,36);card.setAttribute('role','img');
    physical=[deck,card];
   }else{
    const deck=node(header,'div','status-deck','',x+115,y+44,100,144);deck.dataset.backOwner=p.id;
    const counted=node(deck,'div','counted-pile','',x+115,y+44,100,144);
    card=node(counted,'span','counted-deck','',x+115,y+44,100,144);card.setAttribute('role','img');
    const count=node(counted,'small','deck-count','5',x+115,y+50,20,15);
    physical=[deck,counted,card,count];
   }
   const mascot=node(seat,'span','studio-pet','Mascot',x+160,y+5,30,30);
   const ctl=node(seat,'button','takeover','Take over',x+160,y+215,55,20);
   return {seat,header,name,stats,physical,card,mascot,ctl};
  });
 }
 const flush=()=>{while(frames.length)frames.shift()()};
 const seats=render();vm.runInContext(read('status-drag.js'),ctx);flush();
 return{seats,state,render,listeners,compact(value){desktop=!value;listeners.get('resize')();flush()},restore(){onMutation();flush()}};
}
const rect=n=>n.getBoundingClientRect();
const event=(target,x,y)=>({target,isPrimary:true,button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true}});
for(const [mode,kind] of [['classic','tile'],['wrap160','tile'],['gin','gin'],['cribbage','cribbage'],['uno','unoCore'],['uno','unoSeat'],['skipbo','skipbo'],['poker','poker']]){
 const {seats,state,render,listeners,restore,compact}=fixture(mode,kind);
 const [local,opp]=seats, fixed=[opp.seat,local.seat,opp.mascot,opp.ctl,...opp.physical];
 if(opp.header!==opp.seat)fixed.push(opp.header);
 const initial=fixed.map(rect), name=rect(opp.name),stats=rect(opp.stats);
 for(const p of opp.physical){
  assert.equal(p.getAttribute('data-fg-status-handle'),null,mode+' physical asset not handle');
  const q=event(p,rect(p).left+2,rect(p).top+2);listeners.get('pointerdown')(q);assert.equal(q.stopped,undefined,mode+' physical asset cannot start status drag');
 }
 const q=event(opp.name,name.left+5,name.top+5);listeners.get('pointerdown')(q);assert.equal(q.stopped,true,mode+' name is draggable');
 listeners.get('pointermove')(event(opp.name,1760,750));listeners.get('pointerup')(event(opp.name,1760,750));
 const nameMoved=rect(opp.name),statsMoved=rect(opp.stats);
 assert(nameMoved.left>1600&&nameMoved.top>650,mode+' name reachable far right');
 assert.equal(nameMoved.left-name.left,statsMoved.left-stats.left,mode+' status parts move coherently');
 assert.equal(nameMoved.top-name.top,statsMoved.top-stats.top,mode);
 assert.deepEqual(fixed.map(rect),initial,mode+' outer seat, physical piles, mascot and controls stationary');
 assert.equal(state.turnIndex,1,mode+' no rule changes');
 const [,fresh]=render();restore();assert.deepEqual(rect(fresh.name),nameMoved);assert.deepEqual(rect(fresh.stats),statsMoved);
 assert.deepEqual(fresh.physical.map(rect),opp.physical.map(rect));
 compact(true);assert.deepEqual(rect(fresh.name),name,mode+' compact view unchanged');
 compact(false);assert.deepEqual(rect(fresh.name),nameMoved,mode+' desktop position restored');
 state.code='new-game';restore();assert.deepEqual(rect(fresh.name),name,mode+' room reset');
}
console.log('PASS 8 source-derived core seat layouts: status moves independently; physical tiles/cards/Skip-Bo piles and controls/mascot stay fixed; compact, redraw and room reset; simulated geometry only.');
