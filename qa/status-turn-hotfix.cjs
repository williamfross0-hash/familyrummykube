'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.env.FG_STATUS_FIXTURE_ROOT||path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const loader=read('unlock.js'),index=read('index.html');
assert.match(loader,/<link rel="stylesheet" href="status-turn-hotfix\.css\?v=1-seat-turn2"><script src="status-turn-hotfix\.js\?v=3-active-visible1-heading1-seat-turn5"><\/script><\/body>/);
assert.match(index,/unlock\.js\?v=[^"]*-status-content-center1-status-turn-hotfix1-status-active-visible1-status-board-group1-turn-heading1-status-board-compact1-status-cash-compact1-status-uno-portrait1-status-native-zoom1-cash-status-compact9-sheet5"/);
const source=read('status-turn-hotfix.js'),css=read('status-turn-hotfix.css');
const {actorFor,localText,opponentText,begins}=require(path.join(root,'status-turn-hotfix.js'));
assert.match(css,/fg-turn-name-glow 1\.6s ease-in-out infinite!important/);
assert.match(css,/@media\(prefers-reduced-motion:reduce\),\(forced-colors:active\)/);
assert.match(css,/animation:none!important/);
assert.doesNotMatch(css,/\b(?:opacity|transform|scale|visibility|display|width|height|position|pointer-events)\s*:/);
assert.match(css,/\[data-fg-hotfix-active-name\]/);
assert.doesNotMatch(source,/sendAction\s*\(|setTimeout\s*\(|setInterval\s*\(|gameState\.turnIndex\s*=/);
assert.match(source,/\.special-seat:has\(\.special-seat-status>strong\[aria-current="true"\]\)/);
assert.match(source,/\.fg-board-table \.fg-table-seat\[aria-current="true"\]/);
assert.match(source,/\.tile-turn-label:not\(\[hidden\]\)/);
assert.match(source,/\.y-seat\[aria-current="true"\]/);
assert.match(source,/\.cp-seat\.cp-current/);
assert.match(source,/\.table-seat\.active/);
assert.match(source,/\.skipbo-seat\.active/);
assert.match(source,/\.at-seat-status\[data-fg-status-current\]/);
assert.match(source,/data-fg-status-overlay/);
assert.match(source,/el\.childElementCount/);
assert.match(source,/getClientRects\(\)\.length/);
assert.match(source,/screen\.querySelectorAll\(ACTIVE\)\]\.filter\(visible\)/);
assert.match(css,/50% \{filter:drop-shadow/);
assert.match(source,/#card-hand-dock \.action-prompt/);
assert.match(source,/const slot=statusSlot\(heading,true\)/);
assert.match(read('play-design.css'),/#screen-game\[data-piece-type\]:not\(\[data-piece-type=tile\]\):has\(\.action-prompt\) #meld-status-banner\{display:none\}/);
assert.match(source,/actorFor\(state,owners,disconnected\)/);
assert.match(read('shared-board.js'),/if\(s===active\)seat\.setAttribute\('aria-current','true'\)/);
assert.match(read('specialty-cards.js'),/if\(!sushi && gameState\.status==='playing' && i===gameState\.turnIndex\) label\.setAttribute\('aria-current','true'\)/);
assert.match(read('number-games.js'),/v\.table\.ready\.every\(Boolean\) && i===gameState\.turnIndex/);
assert.match(read('number-games.js'),/g\.phase='Choose a row';g\.public\.low=n;gameState\.turnIndex=seat/);
assert.match(read('number-games.js'),/g\.phase==='Pick a card'\?'pick'/);
assert.match(read('public-piles.js'),/h\.passing/);
assert.match(read('yahtzee.js'),/if\(i===turn\)seat\.setAttribute\('aria-current','true'\)/);
assert.match(read('craps.js'),/seat\.dataset\.fgSeatOwner=String\(gameState\.players\[j\]\.id\)/);
assert.match(read('atelier.js'),/activeSeat=roll\?\.actor\?\?gameState\.turnIndex/);
assert.match(read('ed'+'ition-render.js'),/gameState\.players\[active\]\.name \+ " · " \+ v\.phase/);
assert.match(read('life.js'),/mine,picking\?-1:actor/);
assert.match(read('monopoly.js'),/mine,v\.phase==='Choose your piece'\?-1:actor/);
assert.match(read('chutes.js'),/mine,picking\?-1:actor/);
assert.match(read('candyland.js'),/picking\?-1:gameState\.turnIndex/);
assert.match(read('tile-placement.js'),/const mine=!!active\(\);\s*turnLabel\.hidden=!tileGame\(\);\s*turnLabel\.style\.visibility=mine\?'':'hidden';\s*if\(tileGame\(\)\)turnLabel\.textContent='It’s your turn!'/);
assert.match(read('tile-placement.js'),/status\.lastChild\?\.nodeType===Node\.TEXT_NODE/);

const me={id:'me',name:'Nora'},bot={id:'bot',name:'Fin'},third={id:'3',name:'Lee'};
const players=[me,bot,third],state=(mode,extra={})=>({mode,status:'playing',players,turnIndex:0,...extra});
let cases=0;
const modes=['classic','twist','tournament','megawrap','uno','skipbo','castle','gin','hearts','whist','spades','cribbage','golf','euchre','durak','rummy500','chickenfoot','drawdominoes','blockdominoes','monopoly','life','chutes','candyland','yahtzee','craps','scrabble','go','chess','checkers','reversi','connect4','battleship','sequence','catan','qwirkle','ticket','blokus','carcassonne','codenames','sleepingqueens','ratatatcat','azul','labyrinth','sorry','clue','poker','blackjack','ninetynine','thirtyone','sevens','gofish','crazyeights','concentration'];
for(const mode of modes){
 assert.equal(actorFor(state(mode),['me']),me);
 const moving=['life','monopoly','chutes','catan','bridge'].includes(mode);
 assert.equal(actorFor(state(mode),['bot']),moving?bot:me,'prefer the actual actor source for this renderer');
 assert.equal(actorFor(state(mode),['bot','bot']),moving?bot:me);
 assert.equal(actorFor(state(mode),[]),me,'missing marker cannot hide the canonical actor');
 assert.equal(actorFor(state(mode),['me','bot']),moving?null:me);
 assert.equal(actorFor(state(mode),['unknown']),moving?null:me);
 assert.equal(actorFor(state(mode),['me'],true),null,'disconnected');
 assert.equal(actorFor(state(mode,{status:'round_end'}),['me']),null);
 cases+=8;
}
assert.equal(actorFor(state('hearts',{hearts:{passing:true}}),['me']),null);
assert.equal(actorFor(state('hearts',{hearts:{passing:false},turnIndex:1}),['bot']),bot);
assert.equal(actorFor(state('sushigo'),['me']),null);
assert.equal(actorFor(state('takefive',{family:{phase:'Pick a card'}}),['me']),null);
assert.equal(actorFor(state('takefive',{turnIndex:1,family:{phase:'Choose a row'}}),[]),bot);
assert.equal(actorFor(state('takefive',{turnIndex:0,family:{phase:'Choose a row for 27'}}),[]),me);
assert.equal(actorFor(state('ratatatcat',{family:{phase:'Opening peek'}}),['me']),null);
assert.equal(actorFor(state('ratatatcat',{family:{phase:'Remember your outside cards'}}),['me']),null);
assert.equal(actorFor(state('ratatatcat',{family:{phase:'Waiting for peeks'}}),['me']),null);
assert.equal(actorFor(state('ratatatcat',{family:{phase:'Draw'}}),['me']),me);
assert.equal(actorFor(state('life',{family:{phase:'Choose a vehicle'}}),[]),null);
assert.equal(actorFor(state('lanternchronicles'),['me']),null);
assert.equal(actorFor(state('Lantern Chronicles'),['me']),null);
assert.equal(localText('Nora · Buy or auction','Nora'),'Your turn · Buy or auction');
assert.equal(localText('Nora','Nora'),'Your turn');
assert.equal(localText('Nora (You) · Buy deed','Nora'),'Your turn · Buy deed');
assert.equal(localText('Buy deed · Nora','Nora'),'Your turn · Buy deed');
assert.equal(localText('Waiting for Nora','Nora'),'Waiting for Nora');
assert.equal(localText('Roll or score','Nora'),'Your turn · Roll or score');
assert.equal(localText('Your turn · Pick a tile','Nora'),'Your turn · Pick a tile');
assert.equal(localText('It’s your turn!','Nora'),'Your turn');
assert.equal(localText("It's your turn!",'Nora'),'Your turn');
assert.equal(localText('','Nora'),'Your turn');
assert.equal(localText('Your turn!','Nora'),'Your turn');
assert.equal(opponentText('Fin · Choose a marked square','Fin'),'Fin · Choose a marked square');
assert.equal(opponentText('Your turn · Draw','Fin'),'Fin · Draw');
assert.equal(opponentText('Your turn!','Fin'),'Fin');
assert(begins('▸ Nora · 0 pts','Nora'));
assert(!begins('Fin','Nora'));

// VM render wrapper and actual markup lifecycle in a deliberately minimal DOM
// stub. Selectors are routed by exact expected branches; not a CSS engine.
let context, activeSeats=[], overlays=[], observed=[], basePrompt='Nora · Buy deed',tileMode=false;
class El{
 getClientRects(){return this.hidden?[]:[{width:100,height:30}];}
 constructor(text='',data={},kind=''){this._text=text;this.dataset=data;this.kind=kind;this.attrs=new Map();this.hidden=false;this.classList={contains:()=>false};this.children=[];this.childNodes=text?[{nodeType:3,textContent:text}]:[];this.firstChild=this.childNodes[0];}
 get textContent(){return this.children.length?this.childNodes.map(n=>n.textContent??n.data??'').join(''):this._text;}
 set textContent(x){this._text=x;this.children=[];this.childNodes=x?[{nodeType:3,textContent:x}]:[];this.firstChild=this.childNodes[0];}
 get childElementCount(){return this.children.length;} get firstElementChild(){return this.children[0]||this.visual;}
 replaceChildren(...nodes){this.childNodes=nodes;this.children=nodes.filter(n=>n instanceof El);this.firstChild=nodes[0];}
 toggleAttribute(k,v){if(v)this.attrs.set(k,'');else this.attrs.delete(k);}
 setAttribute(k,v){this.attrs.set(k,v);} getAttribute(k){return this.attrs.get(k)??null;} hasAttribute(k){return this.attrs.has(k);} removeAttribute(k){this.attrs.delete(k);}
 matches(s){return this.kind==='label'&&s.includes('.table-seat-name');}
 closest(s){if(s.includes('[data-back-owner]')&&this.kind==='seat')return this;if(s.includes('.fg-table-seat')&&this.kind==='seat')return this;return null;}
 querySelectorAll(s){if(this.kind==='seat'&&s.includes('.table-seat-name'))return [this.label];if(this.kind==='overlay'&&s.includes('data-fg-status-ghost'))return [this.ghost];if(s==='span')return this.children;return [];}
 querySelector(s){return null;}
}
function seat(p,text=p.name){const box=new El('',{backOwner:p.id},'seat');box.label=new El(text,{},'label');return box;}
const local=seat(me,'Nora · 9 pts'),remote=seat(bot),status=new El(''),tile=new El('It’s your turn!'),prompt=new El(''),heading=new El(''),screen=new El();
screen.dataset={pieceType:'life'};
screen.querySelectorAll=s=>s.includes('.fg-board-table .fg-table-seat')||s.startsWith('.fg-table-seat,.table-seat,')?activeSeats:s==='#card-hand-dock .action-prompt'?[prompt]:s.includes('.stable-card-panel>h3')?[heading]:[];
screen.querySelector=s=>s==='#turn-status-text'?status:s.includes('.tile-turn-label')&&!tile.hidden?tile:null;
prompt.hidden=true;heading.hidden=true;
const hostRender=()=>{status.textContent=basePrompt;prompt.textContent=basePrompt;if(tileMode){tile.hidden=activeSeats[0]!==local;tile.textContent=tile.hidden?'':'It’s your turn!';}};
const document={body:new El(),querySelector:s=>s==='#screen-game'?screen:null,querySelectorAll:s=>s.includes('data-fg-status-overlay')?overlays:[],createElement:()=>new El(),createTextNode:t=>({nodeType:3,textContent:t,data:t})};
context=vm.createContext({document,renderGameTable:hostRender,gameState:state('life'),myPlayerId:'me',isHostDisconnected:false,MutationObserver:class {constructor(cb){this.cb=cb;observed.push(cb);}observe(){}},queueMicrotask:fn=>fn(),getComputedStyle:()=>({visibility:'visible',display:'block'}),window:{addEventListener(){}}});
activeSeats=[local];vm.runInContext(source,context);
context.renderGameTable();
const mark='data-fg-hotfix-active-name';
assert.equal(status.textContent,'Your turn · Buy deed');
const namespan=local.label.children[0];assert(namespan.hasAttribute(mark));assert.equal(namespan.textContent,'Nora');assert.equal(local.label.textContent,'Nora · 9 pts');
assert(!remote.label.hasAttribute(mark));
basePrompt='Fin · Roll';activeSeats=[remote];context.renderGameTable();
assert.equal(status.textContent,'Fin · Roll');assert(!namespan.hasAttribute(mark));assert(remote.label.hasAttribute(mark));
basePrompt='Nora · Roll';activeSeats=[local];context.renderGameTable();
const overlay=new El('',{},'overlay');overlay.setAttribute('data-fg-status-overlay','.fg-table-seat/me');
overlay.ghost=new El();overlay.ghost.visual=new El('Nora',{},'label');overlays=[overlay];observed[0]();
assert(overlay.ghost.visual.hasAttribute(mark));
activeSeats=[remote];basePrompt='Fin · Roll';context.renderGameTable();assert(!overlay.ghost.visual.hasAttribute(mark));
status.hidden=true;prompt.hidden=false;context.gameState=state('uno');activeSeats=[local];basePrompt='Play a matching card or wild, or draw one.';context.renderGameTable();
assert.equal(status.textContent,basePrompt,'hidden global remains unchanged');
assert.equal(prompt.textContent,'Your turn · '+basePrompt,'visible UNO prompt retains exact action guidance');
activeSeats=[remote];context.gameState.turnIndex=1;basePrompt='Waiting for Fin.';context.renderGameTable();
assert.equal(prompt.textContent,'Waiting for Fin.','visible prompt resets on bot handoff');
// Prior UNO active marker remains in a hidden table-seats container while
// Checkers renders a visible board-seat. Simulate getClientRects() == []
// for a hidden ancestor although the stale element itself is not .hidden.
context.gameState=state('checkers');
const stale=seat(bot,'Fin');stale.getClientRects=()=>[];
activeSeats=[stale,local];status.hidden=true;prompt.hidden=false;basePrompt='Nora · Move';context.renderGameTable();
assert.equal(prompt.textContent,'Your turn · Move','hidden stale prior-mode owner must not make current visible actor ambiguous');
assert(local.label.children[0].hasAttribute(mark));assert(!stale.label.hasAttribute(mark));
activeSeats=[stale,remote];context.gameState.turnIndex=1;basePrompt='Fin · Move';context.renderGameTable();
assert.equal(prompt.textContent,'Fin · Move','visible opponent handoff survives hidden stale marker');
assert(remote.label.hasAttribute(mark));assert(!local.label.children[0].hasAttribute(mark));
// A duplicated active marker with CSS visibility:hidden is excluded too;
// zero-opacity portal originals are not hidden by this check.
const previousComputed=context.getComputedStyle;
context.getComputedStyle=el=>el===stale?{visibility:'hidden',display:'block'}:previousComputed(el);
stale.getClientRects=()=>[{width:99,height:20}];activeSeats=[stale,local];context.gameState.turnIndex=0;basePrompt='Nora · Move';context.renderGameTable();
assert.equal(prompt.textContent,'Your turn · Move');
context.getComputedStyle=previousComputed;
// Actual Yahtzee baseline visible H3 direct title already 'Your turn'
// and a separate action-prompt child 'Roll five dice'; hidden global
// 'Nora · Roll or score'. No second Your turn prefix may be added.
context.gameState=state('yahtzee');activeSeats=[local];status.hidden=true;prompt.hidden=false;
heading.hidden=false;const headText={nodeType:3,data:'Your turn',textContent:'Your turn'};
const childPrompt=new El('Roll five dice');heading.replaceChildren(headText,childPrompt);
basePrompt='Roll five dice';context.renderGameTable();
assert.equal(headText.data,'Your turn');assert.equal(prompt.textContent,'Roll five dice','existing explicit visible heading must not duplicate Your turn inside guidance');
assert.equal(childPrompt.textContent,'Roll five dice');
heading.hidden=true;status.hidden=false;prompt.hidden=true;
tileMode=true;screen.dataset.pieceType='tile';context.gameState=state('classic');activeSeats=[local];basePrompt='Live tile hint';context.renderGameTable();
assert.equal(tile.textContent,'Your turn');assert.equal(status.textContent,'Live tile hint');
activeSeats=[remote];context.gameState.turnIndex=1;basePrompt='Opponent tile hint';context.renderGameTable();
assert.equal(tile.textContent,'');assert.equal(status.textContent,'Opponent tile hint');assert(remote.label.hasAttribute(mark));
context.gameState=state('classic',{status:'round_end'});context.renderGameTable();assert(!remote.label.hasAttribute(mark));
assert(screen.hasAttribute('data-fg-turn-ready'),'legacy gold must stay suppressed after the current-turn mark clears');
console.log('PASS '+cases+' marker-resolution model checks; simultaneous/selection/Take5 row/Hearts pass guards; exact source contracts and VM turn render, text-only flash, portal handoff, tile hint, cleanup. Browser rendering is verified separately.');

// Canonical actor in each supported roster shape, from both local/remote perspectives.
for(const count of [2,4,8]){
 const roster=Array.from({length:count},(_,i)=>({id:'seat-'+i,name:'Same name',isBot:i%2===1,connected:true}));
 for(const mode of ["azul","battleship","bergen","blackjack","blockdominoes","blokus","bridge","canasta","candyland","carcassonne","castle","catan","checkers","chess","chickenfoot","chutes","classic","clue","codenames","concentration","connectfour","craps","crazyeights","cribbage","drawdominoes","durak","euchre","fivesandthrees","germanwhist","gin","go","gofish","golf","hearts","idoubtit","kingscorners","knockoutwhist","labyrinth","life","mahjong","megawrap","mexicantrain","monopoly","muggins","ninetynine","ohhell","oldmaid","spades","pinochle","poker","president","qwirkle","ratatatcat","reversi","rummy500","scrabble","sequence","sevens","skipbo","slapjack","sleepingqueens","sorry","takefive","holdem","thirtyone","ticket","tournament","twist","uno","war","yahtzee","yaniv"]){
  for(let i=0;i<count;i++){
   const ordinary={mode,status:'playing',players:roster,turnIndex:i};
   if(mode==='mahjong')ordinary.family={table:{actor:i,phase:'claim'}};
   if(mode==='takefive')ordinary.family={phase:'Choose a row for 6'};
   assert.equal(actorFor(ordinary,[]),roster[i],mode+' actor '+i+' across '+count+' seats');
   if(mode==='mahjong'){
    const host={...ordinary,turnIndex:(i+1)%count,family:{public:ordinary.family.table}};
    assert.equal(actorFor(host,[]),roster[i]);
   }
  }
 }
}
for(const [mode,phase] of [
 ['jigsaw','Assemble the picture together'],['solitaire','Draw'],
 ['life','Choose a vehicle'],['monopoly','Choose your piece'],['chutes','Choose a piece'],['candyland','Choose a pawn'],
 ['sushigo','Pick a dish'],['takefive','Pick locked'],['ratatatcat','Waiting for peeks'],
 ['lantern-chronicles','Your turn'],['wordverse-word-path','Play']
]){
 assert.equal(actorFor(state(mode,{family:{phase}}),['me']),null,mode+' has no unique turn');
}
assert.equal(actorFor(state('mahjong',{family:{public:{actor:0,result:{seat:0}}}}),['me']),null);
assert.equal(actorFor(state('uno',{players:[{...me,connected:false},bot,third]}),['me']),null);
assert.equal(actorFor(state('uno',{turnIndex:-1}),['me']),null);
assert.match(read('mahjong.js'),/player\.dataset\.fgSeatOwner=String\(p\.id\)/);
assert.match(read('mahjong.css'),/\.mj-seat\s*\{[^}]*border:1px solid transparent[^}]*background:transparent/);
assert.doesNotMatch(read('mahjong.css'),/\.mj-seat\[aria-current=true\]/);
console.log('PASS 2/4/8 owner mappings, host and guest Mahjong actor, no-turn modes, setup states and disconnected seats.');

context.gameState=state('skipbo');
tileMode=false;screen.dataset.pieceType='skipbo';
const skipbo=seat(me);
const playing=new El('Playing');
skipbo.label.replaceChildren(document.createTextNode(me.name),playing);
activeSeats=[skipbo,remote];
context.renderGameTable();
assert.equal(skipbo.label.textContent,'NoraPlaying');
assert.equal(skipbo.label.children[0].textContent,'Nora');
assert(skipbo.label.children[0].hasAttribute(mark));
assert.equal(skipbo.label.children[1],playing);
context.renderGameTable();
assert(skipbo.label.children[0].hasAttribute(mark),'observer/render repeats retain the exact name fragment');
assert(!playing.hasAttribute(mark));
context.gameState.turnIndex=1;
context.renderGameTable();
assert(!skipbo.label.children[0].hasAttribute(mark));
assert(remote.label.hasAttribute(mark));
console.log('PASS Skip-Bo adjoining name and status badge; preserve the badge and clear stale marks at handoff.');
