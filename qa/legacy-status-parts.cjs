// Source-derived legacy seat layout + actual status-drag.js in a deterministic
// DOM/geometry fixture. No real-browser acceptance implied.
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
function fixture(mode,kind){
  const screen=new Node('main');screen.id='screen-game';screen.rect={left:0,top:0,width:1920,height:975};
  const table=new Node('div');table.id='castle-table';screen.append(table);
  const stock=new Node('span');stock.className='domino-piece';stock.rect={left:610,top:360,width:90,height:45};screen.append(stock);
  const listeners=new Map(),frames=[];let onMutation,desktop=true;
  const document={head:new Node('head'),createElement:t=>new Node(t),getElementById:k=>k==='screen-game'?screen:null,addEventListener:(k,f)=>listeners.set(k,f)};
  const state={players:[{id:'local',name:'Player'},{id:'opp',name:'Opponent'}],turnIndex:1,status:'playing',mode,code:'local'};
  const ctx=vm.createContext({document,gameState:state,innerWidth:1920,innerHeight:975,matchMedia:()=>({matches:desktop}),
    requestAnimationFrame:f=>{frames.push(f);return frames.length},MutationObserver:class{constructor(f){onMutation=f}observe(){}},
    performance:{now:()=>1000},addEventListener:(k,f)=>listeners.set(k,f)});
  ctx.window=ctx;
  function node(parent,tag,cls,text,rect){
    const n=new Node(tag);n.className=cls;n.textContent=text;n.rect=rect;parent.append(n);return n;
  }
  function render(){
    table.children=[];
    return state.players.map((p,i)=>{
      const x=80+i*260, y=100;
      let seat;
      if(kind==='sequence')seat=node(table,'section','fg-table-seat','',{left:x,top:y,width:240,height:250});
      const row=node(seat||table,'div',kind==='hearts'?'hearts-seat':kind==='craps'?'cp-seat':'extra-seat','',{left:x+2,top:y+2,width:230,height:210});
      row.dataset.backOwner=p.id;if(seat)seat.dataset.backOwner=p.id;
      (seat||row).setAttribute('aria-current',String(i===1));
      // Actual public Hearts DOM: header contains status-deck and strong
      // table-seat-name; live-play phase and score are separate direct siblings.
      const header=kind==='hearts'?node(row,'div','player-status-header','',{left:x+10,top:y+10,width:215,height:35}):row;
      const name=node(header,'strong',kind==='card'?'nn-name':kind==='hearts'?'table-seat-name':'',p.name,{left:x+20,top:y+15,width:90,height:22});
      const phase=kind==='hearts'?node(row,'div','live-play','Choosing',{left:x+20,top:y+40,width:90,height:14}):null;
      const stats=node(row,kind==='card'?'div':'small',kind==='card'?'nn-stats':kind==='domino'?'domino-score':'','Cards: 5',{left:x+20,top:y+(phase?58:kindHeight(kind)),width:90,height:20});
      let physical=null;
      if(kind==='domino')physical=node(row,'span','domino-count','5',{left:x+30,top:y+44,width:60,height:95});
      else if(kind!=='craps'){
        const hand=node(header,'div',kind==='hearts'?'status-deck':kind==='card'?'nn-hand':'counted-pile','',{left:x+115,top:y+44,width:100,height:144});
        const pile=kind==='hearts'?node(hand,'div','counted-pile','',{left:x+115,top:y+44,width:100,height:144}):hand;
        physical=node(pile,'span','counted-deck','5',{left:x+115,top:y+44,width:100,height:144});
        physical.setAttribute('role','img');
      }
      const mascot=node(row,'span','studio-pet','Mascot',{left:x+160,top:y+5,width:30,height:30});
      const control=node(row,'button','takeover','Take over',{left:x+160,top:y+180,width:55,height:20});
      return {seat:seat||row,row,header,name,phase,stats,physical,mascot,control};
    });
  }
  function kindHeight(kind){return kind==='domino'?145:40}
  const flush=()=>{while(frames.length)frames.shift()()};
  const seats=render();vm.runInContext(read('status-drag.js'),ctx);flush();
  return {screen,stock,state,seats,render,listeners,compact(value){desktop=!value;listeners.get('resize')();flush()},restore(){onMutation();flush()}};
}
const rect=n=>n.getBoundingClientRect();
const event=(target,x,y)=>({target,isPrimary:true,button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true}});
for(const [mode,kind] of [['thirtyone','card'],['ninetynine','card'],['germanwhist','card'],['sevens','card'],['knockoutwhist','card'],['idoubtit','card'],['kingscorners','card'],['drawdominoes','domino'],['bergen','domino'],['chickenfoot','domino'],['mexicantrain','domino'],['sequence','sequence'],['hearts','hearts'],['spades','hearts'],['euchre','hearts'],['durak','hearts'],['craps','craps']]){
  const {seats,stock,state,render,listeners,restore,compact}=fixture(mode,kind);
  const [local,opp]=seats;
  const original={name:rect(opp.name),stats:rect(opp.stats),phase:opp.phase&&rect(opp.phase),header:rect(opp.header),seat:rect(opp.seat),stock:rect(stock),local:rect(local.seat),mascot:rect(opp.mascot),control:rect(opp.control),physical:opp.physical&&rect(opp.physical)};
  if(opp.physical){
    const p=event(opp.physical,original.physical.left+5,original.physical.top+5);listeners.get('pointerdown')(p);assert.equal(p.stopped,undefined,mode+' physical piece must not activate status drag');
  }
  const start=event(opp.name,original.name.left+5,original.name.top+5);listeners.get('pointerdown')(start);assert.equal(start.stopped,true,mode);
  listeners.get('pointermove')(event(opp.name,1760,750));listeners.get('pointerup')(event(opp.name,1760,750));
  const nameMoved=rect(opp.name), statsMoved=rect(opp.stats);
  assert(nameMoved.left>1600&&nameMoved.top>650,mode+' name reachable far right');
  assert.equal(nameMoved.left-original.name.left,statsMoved.left-original.stats.left,mode+' status parts move coherently');
  assert.equal(nameMoved.top-original.name.top,statsMoved.top-original.stats.top,mode);
  if(opp.phase){
    assert.equal(rect(opp.phase).left-original.phase.left,nameMoved.left-original.name.left,mode+' phase moves with name');
    assert.equal(rect(opp.phase).top-original.phase.top,nameMoved.top-original.name.top,mode+' phase moves with name');
    assert.deepEqual(rect(opp.header),original.header,mode+' physical header fixed');
    const phaseStart=event(opp.phase,rect(opp.phase).left+5,rect(opp.phase).top+5);
    listeners.get('pointerdown')(phaseStart);assert.equal(phaseStart.stopped,true,mode+' phase drag handle');
    listeners.get('pointerup')(phaseStart);
  }
  assert.deepEqual(rect(stock),original.stock,mode);assert.deepEqual(rect(local.seat),original.local,mode);
  assert.equal(state.turnIndex,1,mode+' no game-state changes');
  if(kind!=='craps'){
    assert.deepEqual(rect(opp.seat),original.seat,mode+' outer layout unchanged');
    assert.deepEqual(rect(opp.physical),original.physical,mode+' physical back/pile stationary');
    assert.deepEqual(rect(opp.mascot),original.mascot,mode+' mascot independent');
    assert.deepEqual(rect(opp.control),original.control,mode+' control independent');
  }
  const [,fresh]=render();restore();
  assert.deepEqual(rect(fresh.name),nameMoved,mode+' survives redraw');
  assert.deepEqual(rect(fresh.stats),statsMoved,mode+' stats survive redraw');
  if(fresh.physical)assert.deepEqual(rect(fresh.physical),original.physical,mode);
  if(fresh.phase){
    assert.deepEqual(rect(fresh.phase),rect(opp.phase),mode+' phase survives redraw');
    const art=new Node('span');art.className='castle-card';art.rect={...fresh.phase.rect};fresh.phase.append(art);restore();
    assert.equal(fresh.phase.getAttribute('data-fg-status-handle'),null);
    assert.equal(fresh.phase.getAttribute('data-fg-status-free'),null);
    assert.deepEqual(rect(art),rect(fresh.phase),mode+' physical replacement not displaced');
    art.remove();restore();
    assert.equal(fresh.phase.getAttribute('data-fg-status-handle'),'');
  }
  compact(true);assert.deepEqual(rect(fresh.name),original.name,mode+' compact view unchanged');
  compact(false);assert.deepEqual(rect(fresh.name),nameMoved,mode+' desktop placement restored');
  state.code='new-game';restore();assert.deepEqual(rect(fresh.name),original.name,mode+' room reset');
}
console.log('PASS 17 legacy layout scenarios: actual status-drag logic, independent text/physical stacks, coherent name & score, far-right drag, rerender, compact view and room reset; simulated geometry only.');
