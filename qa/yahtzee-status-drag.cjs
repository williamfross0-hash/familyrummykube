// Focused actual-renderer and status-drag integration fixture. No browser or
// network required; layout rects below are modelled, not viewport measurements.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const dataKey=name=>name.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
class Node {
  constructor(tag,text='',cls='') {
    this.tagName=tag.toUpperCase();this._text=String(text);this.className=cls;this.children=[];this.dataset={};this.attrs={};this.hidden=false;
    this.css={};this.style={setProperty:(k,v)=>this.css[k]=v,removeProperty:k=>delete this.css[k]};
    this.classList={contains:c=>this.className.split(/\s+/).includes(c),add:c=>{if(!this.classList.contains(c))this.className+=' '+c;},toggle:(c,on)=>{if(on)this.classList.add(c);else this.className=this.className.split(/\s+/).filter(x=>x!==c).join(' ');}};
    this.x=this.y=0;this.w=120;this.h=25;
  }
  append(...nodes){for(const n of nodes){n.parentElement=this;this.children.push(n);}}
  prepend(n){n.parentElement=this;this.children.unshift(n);}
  replaceChildren(...nodes){for(const n of this.children)n.parentElement=null;this.children=[];this.append(...nodes);}
  get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}
  set textContent(v){this._text=String(v);this.children=[];}
  get offsetWidth(){return this.w;}
  getBoundingClientRect(){const left=this.x+(parseFloat(this.css['--fg-status-x'])||0),top=this.y+(parseFloat(this.css['--fg-status-y'])||0);return {left,top,right:left+this.w,bottom:top+this.h,width:this.w,height:this.h};}
  setAttribute(k,v){if(k.startsWith('data-'))this.dataset[dataKey(k)]=String(v);else this.attrs[k]=String(v);}
  getAttribute(k){return k.startsWith('data-')?(this.dataset[dataKey(k)]??null):(this.attrs[k]??null);}
  removeAttribute(k){if(k.startsWith('data-'))delete this.dataset[dataKey(k)];else delete this.attrs[k];}
  hasAttribute(k){return this.getAttribute(k)!==null;}
  matches(sel){return sel.split(',').some(s=>{s=s.trim();if(!s||/[ >:]|\*/.test(s))return false;const m=s.match(/^(?:([\w-]+)|#([\w-]+)|\.([\w-]+))?(?:\[([\w-]+)(?:="([^"]*)")?\])?$/);if(!m)return false;
      return (!m[1]||this.tagName===m[1].toUpperCase())&&(!m[2]||this.id===m[2])&&(!m[3]||this.classList.contains(m[3]))&&(!m[4]||(this.hasAttribute(m[4])&&(m[5]===undefined||this.getAttribute(m[4])===m[5])));});}
  closest(sel){return this.matches(sel)?this:(this.parentElement?.closest(sel)||null);}
  querySelectorAll(sel){return this.children.flatMap(n=>[...(n.matches(sel)?[n]:[]),...n.querySelectorAll(sel)]);}
  querySelector(sel){return this.querySelectorAll(sel)[0]||null;}
  contains(n){return Boolean(n===this||this.children.some(c=>c.contains(n)));}
  insertRow(){return card(this,'tr');}
  insertCell(){return card(this,'td');}
  createTHead(){return card(this,'thead');}
  createTBody(){return card(this,'tbody');}
  get rows(){return this.querySelectorAll('tr');}
  get cells(){return this.children;}
  add(option){this.append(option);}
  get label(){return this.textContent;}
  get options(){return this.children.filter(child=>child.tagName==='OPTION');}
  get selectedOptions(){return this.options.filter(option=>option.value===this.value);}
  set selectedIndex(index){this.value=this.options[index]?.value||'';}
  insertBefore(child,reference){
    const index=this.children.indexOf(child);
    if(index>=0)this.children.splice(index,1);
    const position=this.children.indexOf(reference);
    if(position<0)this.append(child);
    else this.children.splice(position,0,child);
  }
}
function card(parent,tag,text='',cls=''){const n=new Node(tag,text,cls);parent.append(n);return n;}
const screen=new Node('section');screen.id='screen-game';screen.w=1280;screen.h=800;
const prompt=new Node('span');prompt.id='turn-status-text';
const head=new Node('head');const gameState={code:'SOLO',mode:'yahtzee',status:'playing',family:{id:'abc'}};
const listeners=new Map(),raf=[];
let rule, actions=[];
const env={gameState,registerBoardShop:({themes})=>()=>themes[0],registerTable:(id,r)=>{assert.equal(id,'yahtzee');rule=r;},
  applyFamilyAction(){},paintCartoonBoard(){return false;},cardElement:card,cardPanel:(root,title)=>{const panel=card(root,'section');card(panel,'h3',title);return panel;},
  document:{createElement:tag=>new Node(tag),getElementById:id=>({[screen.id]:screen,[prompt.id]:prompt}[id]||null),head,addEventListener:(type,fn)=>listeners.set(type,fn)},
  Option:function(label,val){const n=new Node('option',label);n.value=val;return n;},FGBoardRoll:{view:()=>({pending:false,arm(){}})},FGDice:{duration:2250,locked:()=>false,mount(mode,id,serial,slots,values){assert.equal(mode,"yahtzee");assert.equal(slots.length,values.length);return false}},FGDrag:{selection:()=>({all:()=>[],keys:()=>[],nodes:()=>[],clear(){}}),bind(){}},
  isHostDisconnected:false,sendAction:a=>actions.push(a),$:()=>prompt,console,innerWidth:1280,innerHeight:800,
  matchMedia:()=>({matches:true}),requestAnimationFrame:fn=>(raf.push(fn),raf.length),MutationObserver:class{observe(){}},performance:{now:()=>0},
};env.window={addEventListener(){}};
vm.createContext(env);
vm.runInContext(src('menu-order.js'),env);
env.FGMenuOrder=env.window.FGMenuOrder;
vm.runInContext(src('yahtzee.js'),env);
function build(n,viewer,turn,rolls=0,choices=[],lastDice,names){
  screen.replaceChildren();
  gameState.players=Array.from({length:n},(_,i)=>({id:'p'+i,name:names?.[i]||'Player '+i+' player',connected:true}));
  gameState.turnIndex=turn;
  const sheets=gameState.players.map((p,i)=>({boxes:[i+1,10,60,...Array(10).fill(null)],bonus:100*i}));
  const v={id:'abc',turn:12,table:{dice:rolls?[1,2,3,4,5]:Array(5).fill(0),throwId:rolls||Number(!!lastDice),lastDice,held:Array(5).fill(false),rolls,sheets},choices};
  rule.render(screen,gameState.players[viewer],v);
  return v;
}
for(let n=2;n<=8;n++)for(let viewer=0;viewer<n;viewer++)for(let turn=0;turn<n;turn++){
  build(n,viewer,turn);
  const roster=screen.querySelector('.y-seats'),seats=roster.children,sheet=screen.querySelector('.y-paper');
  assert.equal(seats.length,n);assert.equal(roster.getAttribute('aria-label'),'Players around the table');
  assert.equal(seats.filter(x=>x.hasAttribute('data-y-local')).length,1);
  assert.equal(seats.filter(x=>x.getAttribute('aria-current')==='true').length,1);
  assert.equal(seats[viewer].hasAttribute('data-y-local'),true);assert.equal(seats[turn].getAttribute('aria-current'),'true');
  seats.forEach((s,i)=>{assert.equal(s.dataset.backOwner,gameState.players[i].id);assert.equal(s.children[0].tagName,'STRONG');assert.equal(s.children[0].textContent,gameState.players[i].name);assert.equal(s.children[1].textContent,(106+101*i)+' pts');});
  assert(!sheet.contains(roster)&&!roster.contains(sheet));
  const rows=sheet.querySelector('table').rows;
  assert.equal(rows.length,17);assert.deepEqual(rows[0].cells.slice(1).map(n=>n.textContent),gameState.players.map(p=>p.name));
  assert.equal(rows[0].cells[turn+1].getAttribute('aria-current'),'true');
  rows[0].cells.forEach(n=>assert(!n.hasAttribute('data-back-owner')));
  assert.deepEqual(rows.at(-1).cells.slice(1).map(n=>Number(n.textContent)),gameState.players.map((_,i)=>106+101*i));
  assert.equal(screen.querySelectorAll('.y-die').length,0);
  build(n,viewer,turn,1);
  assert.equal(screen.querySelectorAll('.y-die').length,5);
  build(n,viewer,turn,0,[],[1,2,3,4,5]);
  assert.equal(screen.querySelectorAll('.y-die').length,5);
}
build(4,0,0,0,[],undefined,['Viewer','Zulu','Ada','Maple']);
const compare=screen.querySelector('select');
assert.deepEqual(compare.options.map(option=>[option.label,option.value]),[['Ada','p2'],['Maple','p3'],['Zulu','p1']]);
const kept=compare.value;
compare.value='p2';compare.onchange();
build(4,0,0,0,[],undefined,['Viewer','Zulu','Ada','Maple']);
assert.equal(screen.querySelector('select').value,'p2');
assert(['p1','p2','p3'].includes(kept));
console.log('PASS alphabetical scorecard comparisons retain player IDs and the selected player after redraw');
console.log('PASS 203 seat/viewer/turn combinations: independent name+score seats, correct active owner, fixed rule-index scorecard, exact totals, five dice');
build(2,0,0,0,[{target:'roll',label:'Roll five dice'}]);const roll=screen.querySelectorAll('button').find(n=>n.textContent==='Roll five dice');assert(!roll.disabled);roll.onclick();assert.equal(actions.at(-1).type,'familyMove');assert.equal(actions.at(-1).choice,0);
const seats=screen.querySelectorAll('.y-seat');seats[0].x=20;seats[0].y=70;seats[1].x=1100;seats[1].y=70;
const paper=screen.querySelector('.y-paper'),tray=screen.querySelector('.y-tray'),sheetBefore=paper.getBoundingClientRect(),trayBefore=tray.getBoundingClientRect();
vm.runInContext(src('status-drag.js'),env);while(raf.length)raf.shift()();
for(const s of seats){assert(s.children[0].hasAttribute('data-fg-status-handle'));assert(s.children[1].hasAttribute('data-fg-status-handle'));}
assert.equal(paper.querySelectorAll('[data-fg-status-handle]').length,0);assert.equal(tray.querySelectorAll('[data-fg-status-handle]').length,0);
function drag(s,x,y,id){
  const r=s.getBoundingClientRect(),event={isPrimary:true,button:0,target:s.children[0],pointerId:id,clientX:r.left+4,clientY:r.top+4,preventDefault(){},stopPropagation(){}};
  listeners.get('pointerdown')(event);listeners.get('pointermove')({...event,clientX:x+4,clientY:y+4});listeners.get('pointerup')({...event,clientX:x+4,clientY:y+4});
  assert(s.hasAttribute('data-fg-status-free'));assert.equal(s.getBoundingClientRect().left,x);assert.equal(s.getBoundingClientRect().top,y);
}
drag(seats[0],580,400,1);drag(seats[1],160,280,2);
assert.deepEqual(paper.getBoundingClientRect(),sheetBefore);assert.deepEqual(tray.getBoundingClientRect(),trayBefore);assert.equal(actions.length,1);assert.equal(gameState.turnIndex,0);
console.log('PASS actual status-drag module: independent modelled pointer drags from both names; scorecard, tray, turn and action dispatch unchanged');
const css=src('yahtzee.css');assert.match(css,/\.y-seat\s*\{[\s\S]*?background:transparent!important;box-shadow:none!important;border:0!important;outline:none!important/);assert.match(css,/\.y-title\s*\{[\s\S]*?background:transparent!important/);
assert.match(src('shop-studio.js'),/\.word-side > \[data-back-owner\],\.y-seat'/);
assert.doesNotMatch(src('shop-studio.js'),/\.y-paper th\[data-back-owner\]/);
console.log('PASS scoped CSS and mascot binding: seat/status frames transparent, printed scorecard retains its independent paper styling');
