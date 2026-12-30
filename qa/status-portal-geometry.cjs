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
  get attributes(){return Object.entries(this.attrs).map(([name,value])=>({name,value}))}
  cloneNode(deep){const n=new Node(this.tagName);n.className=this.className;n.text=this.text;n.attrs={...this.attrs};n.dataset={...this.dataset};n.rect={...this.rect};if(deep)n.append(...this.children.map(x=>x.cloneNode(true)));return n;}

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
  getBoundingClientRect(){let {left,top,width,height}=this.rect;
    if(this.getAttribute('data-fg-status-ghost')!==null){const transform=this.parentElement.style.transform.match(/translate\(([-.\d]+)px,([-.\d]+)px\)/);left=parseFloat(this.style.left)+Number(transform[1]);top=parseFloat(this.style.top)+Number(transform[2]);width=parseFloat(this.style.width);height=parseFloat(this.style.height);}
for(let n=this;n;n=n.parentElement){left+=parseFloat(n.css['--fg-status-x'])||0;top+=parseFloat(n.css['--fg-status-y'])||0;}return {left,top,width,height,right:left+width,bottom:top+height}}
}
function fixture(mode,kind){
  const screen=new Node('main');screen.id='screen-game';screen.rect={left:0,top:0,width:1920,height:975};
  const body=new Node('body');body.append(screen);const table=new Node('div');table.id='castle-table';if(kind==='board')table.className='fg-board-table';screen.append(table);
  const stock=new Node('span');stock.className='domino-piece';stock.rect={left:610,top:360,width:90,height:45};screen.append(stock);
  const listeners=new Map(),frames=[];let onMutation,desktop=true;
  const document={body,head:new Node('head'),createElement:t=>new Node(t),getElementById:k=>k==='screen-game'?screen:null,addEventListener:(k,f)=>listeners.set(k,f)};
  const state={players:[{id:'local',name:'Player'},{id:'opp',name:'Opponent'}],turnIndex:1,status:'playing',mode,code:'local'};
  const computed=[];computed.getPropertyValue=()=>'';computed.padding='0';const ctx=vm.createContext({document,getComputedStyle:()=>computed,gameState:state,innerWidth:1920,innerHeight:975,matchMedia:()=>({matches:desktop}),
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
      if(kind==='sequence'||kind==='board')seat=node(table,'section','fg-table-seat','',{left:x,top:y,width:240,height:250});
      if(kind==='board'){
        seat.dataset.backOwner=p.id;
        const heading=node(seat,'div','fg-seat-name','',{left:x+5,top:y+5,width:100,height:40});
        const token=node(heading,'span','estate-token','token',{left:x+5,top:y+5,width:30,height:30});
        token.setAttribute('role','img');
        const name=node(heading,'strong','',p.name,{left:x+40,top:y+5,width:64,height:35});
        const control=node(heading,'button','takeover','Take over',{left:x+60,top:y+50,width:55,height:20});
        const stats=node(seat,'strong','fg-cash-total','$1,500',{left:x+120,top:y+5,width:85,height:20});
        const detail=node(seat,'small','fg-seat-detail','GO',{left:x+5,top:y+90,width:80,height:20});
        const physical=node(seat,'div','fg-bill-tray','',{left:x+130,top:y+80,width:70,height:75});
        return {seat,row:seat,name,stats,physical,token,control,detail};
      }
      if(kind==='uno'||kind==='hearts'||kind==='disc'){
        const row=node(table,'div',kind==='uno'?'table-seat':kind==='hearts'?'hearts-seat':'disc-player','',{left:x+2,top:y+2,width:230,height:210});
        row.dataset.backOwner=p.id;
        let header=row,physical,token;
        if(kind==='disc'){
          token=node(row,'span','strategy-artwork fg-cutout','',{left:x+5,top:y+8,width:40,height:40});token.setAttribute('aria-hidden','true');physical=token;
        }else{
          header=node(row,'div','player-status-header','',{left:x+2,top:y+2,width:200,height:100});
          const hand=node(header,'div','status-deck','',{left:x+115,top:y+5,width:100,height:80});physical=node(hand,'span','counted-deck','5',{left:x+115,top:y+5,width:100,height:80});physical.setAttribute('role','img');
        }
        const name=node(header,'strong',kind==='disc'?'':'table-seat-name',p.name,{left:x+20,top:y+15,width:90,height:22});
        const stats=node(row,kind==='disc'?'span':'small','',kind==='disc'?'Turn':'5 pts',{left:x+20,top:y+100,width:80,height:20});
        const detail=kind==='hearts'?node(row,'span','live-play','Waiting',{left:x+20,top:y+80,width:80,height:20}):null;
        const control=node(row,'button','takeover','Take over',{left:x+160,top:y+180,width:55,height:20});
        return {seat:row,row,name,stats,physical,token,control,detail};
      }
      const row=node(seat||table,'div',kind==='hearts'?'hearts-seat':kind==='craps'?'cp-seat':'extra-seat','',{left:x+2,top:y+2,width:230,height:210});
      row.dataset.backOwner=p.id;if(seat)seat.dataset.backOwner=p.id;
      (seat||row).setAttribute('aria-current',String(i===1));
      const name=node(row,'strong',kind==='card'?'nn-name':'',p.name,{left:x+20,top:y+15,width:90,height:22});
      const stats=node(row,kind==='card'?'div':'small',kind==='card'?'nn-stats':kind==='domino'?'domino-score':'','Cards: 5',{left:x+20,top:y+kindHeight(kind),width:90,height:20});
      let physical=null;
      if(kind==='domino')physical=node(row,'span','domino-count','5',{left:x+30,top:y+44,width:60,height:95});
      else if(kind!=='craps'){
        const hand=node(row,'div',kind==='hearts'?'status-deck':kind==='card'?'nn-hand':'counted-pile','',{left:x+115,top:y+44,width:100,height:144});
        physical=node(hand,'span','counted-deck','5',{left:x+115,top:y+44,width:100,height:144});
        physical.setAttribute('role','img');
      }
      const mascot=node(row,'span','studio-pet','Mascot',{left:x+160,top:y+5,width:30,height:30});
      const control=node(row,'button','takeover','Take over',{left:x+160,top:y+180,width:55,height:20});
      return {seat:seat||row,row,name,stats,physical,mascot,control};
    });
  }
  function kindHeight(kind){return kind==='domino'?145:40}
  const flush=()=>{while(frames.length)frames.shift()()};
  const seats=render();vm.runInContext(read('status-drag.js'),ctx);flush();
  return {body,screen,stock,state,seats,render,listeners,compact(value){desktop=!value;listeners.get('resize')();flush()},restore(){onMutation();flush()}};
}

const rect=n=>n.getBoundingClientRect();
const event=(target,x,y)=>({target,isPrimary:true,button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true}});
for(const [mode,kind] of [['monopoly','board'],['life','board'],['thirtyone','card'],['ninetynine','card'],['uno','uno'],['hearts','hearts'],['checkers','disc']]){
  const {body,screen,stock,seats,state,render,listeners,restore,compact}=fixture(mode,kind);
  const [local,opp]=seats;
  const fixed=[local.seat,local.physical,opp.seat,opp.physical,stock,opp.control,opp.mascot,opp.token].filter(Boolean);
  const initialFixed=fixed.map(rect),initialName=rect(opp.name),initialStats=rect(opp.stats);
  const overlay=()=>body.querySelector('[data-fg-status-overlay]');
  const testPhysical=()=>assert.deepEqual(fixed.map(rect),initialFixed,mode+' original physical geometry unchanged (modeled)');
  const press=event(opp.name,initialName.left+5,initialName.top+5);
  listeners.get('pointerdown')(press);assert.equal(press.stopped,true,mode+' text starts drag');
  listeners.get('pointermove')(event(opp.name,1600,720));listeners.get('pointerup')(event(opp.name,1600,720));
  assert.equal(screen.querySelectorAll('[data-fg-status-path]').length,0,mode+' never modifies ancestor overflow');
  assert.equal(screen.querySelectorAll('[data-fg-status-free]').length,0,mode+' source never changes translate/overflow');
  assert.equal(opp.name.getAttribute('data-fg-status-source'),'');
  assert.equal(opp.stats.getAttribute('data-fg-status-source'),'');
  assert.deepEqual(rect(opp.name),initialName);assert.deepEqual(rect(opp.stats),initialStats);testPhysical();
  assert(overlay(),mode+' ghost layer exists');assert.equal(overlay().getAttribute('aria-hidden'),'true');
  let ghost=overlay().children[0],position=rect(ghost);assert(position.left>1400,mode+' visible projection moves');
  assert.equal(position.width,initialName.width);assert.equal(position.height,initialName.height);
  const ghostStart=event(ghost,position.left+5,position.top+5);listeners.get('pointerdown')(ghostStart);assert.equal(ghostStart.stopped,true);
  listeners.get('pointermove')(event(ghost,1100,450));listeners.get('pointerup')(event(ghost,1100,450));
  position=rect(overlay().children[0]);assert(position.left<1250&&position.left>900,mode+' repeat drag from ghost');testPhysical();
  const [,fresh]=render();restore();
  assert.deepEqual(rect(overlay().children[0]),position,mode+' re-render preserves placement');
  assert.equal(fresh.name.getAttribute('data-fg-status-source'),'');
  compact(true);assert.equal(overlay(),null);assert.equal(fresh.name.getAttribute('data-fg-status-source'),null);
  compact(false);assert.deepEqual(rect(overlay().children[0]),position);
  state.code='new-room';restore();assert.equal(overlay(),null);assert.equal(fresh.name.getAttribute('data-fg-status-source'),null);
  console.log('PASS '+mode+': no source geometry styles/ancestor overflow, independent portal, persistent second drag/redraw, compact and room reset (modeled).');
}
