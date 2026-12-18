const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
let now=0,serial=0,currentTimers=new Map(),calls=[];
const state={mode:'classic',status:'playing',turnTimer:60,turnSecondsLeft:60,players:[],tilePlacementToken:'round1'};
const math=Object.create(Math);math.random=()=>.5;
const ctx=vm.createContext({Math:math,performance:{now:()=>now},gameState:state,isHost:true,validateSet:()=>({valid:true}),
  scheduleBotIfNeeded(){if(state.mode==='gin')ctx.scheduleTimedGinBots();},
  fillHeartsBotPasses(){throw Error('instant pass used')},heartsPenalty:()=>0,confirmHeartsPass(i,ids){calls.push(['pass',i,now,ids]);state.hearts.confirmed[i]=true;if(state.hearts.confirmed.every(Boolean))state.hearts.passing=false;return true;},
  broadcastState(){},setTimeout(fn,delay){const id=++serial;currentTimers.set(id,{fn,due:now+delay});return id;},clearTimeout(id){currentTimers.delete(id);},
  ginBotAction(){return {type:'test'}},applyGinAction(id,a){calls.push(['gin',id,now,a]);let t=state.gin.tables[a.table];t.turn++;t.phase=t.phase==='draw'?'discard':'done';ctx.scheduleBotIfNeeded();},botTimeout:null});
ctx.window=ctx;
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../tile-turns.js'),'utf8'),ctx);
const advance=ms=>{const end=now+ms;while(true){const next=[...currentTimers.entries()].filter(([,t])=>t.due<=end).sort((a,b)=>a[1].due-b[1].due)[0];if(!next)break;now=next[1].due;currentTimers.delete(next[0]);next[1].fn();}now=end;};
const between=(n,lo,hi,msg)=>assert(n>=lo&&n<=hi,msg+' '+n);
for(const mode of ['classic','twist','tournament','megawrap']){state.mode=mode;between(ctx.botPlayDelay(),7500,9500,mode);}
state.turnSecondsLeft=5;between(ctx.botPlayDelay(),250,2000,'short timer');state.turnSecondsLeft=60;
const strategy=['chess','checkers','go','reversi','scrabble','blokus','carcassonne','catan','clue','labyrinth','tickettoride','qwirkle','azul','codenames'];
for(const mode of strategy){state.mode=mode;between(ctx.botPlayDelay(),8000,12000,mode);}
for(const mode of ['monopoly','life','yahtzee','craps','castle','hearts','spades','cribbage','skipbo','uno','drawdominoes','blockdominoes','bergen','chickenfoot','mexicantrain','fivesandthrees','muggins','sequence','bridge','blackjack','holdem','poker','canasta','euchre','pinochle','rummy500','golf','yaniv','durak','president','ohhell','kingscorners','sevens','ninetynine','idoubtit','takefive','ratatatcat','sushigo','sleepingqueens','germanwhist','knockoutwhist','sorry','battleship','connectfour']){state.mode=mode;between(ctx.botPlayDelay(),6500,10500,mode);}
state.mode='slapjack';state.family={phase:'Slap the Jack'};between(ctx.botPlayDelay(),700,1500,'slap race');
state.mode='monopoly';state.family={phase:'Buy or auction'};between(ctx.botPlayDelay(),3000,5500,'purchase follow-up');
state.mode='gin';state.family=null;state.players=[{id:'bot1',isBot:true,connected:true,rack:[]},{id:'bot2',isBot:true,connected:true,rack:[]}];state.gin={id:'g',tables:[{actor:0,phase:'draw',turn:0},{actor:1,phase:'draw',turn:0}]};
ctx.scheduleBotIfNeeded();advance(5000);assert.equal(calls.length,0);advance(500);assert.equal(calls.length,2);assert(calls.every(x=>x[2]===5500));advance(4499);assert.equal(calls.length,2);advance(1);assert.equal(calls.length,4);assert(calls.slice(2).every(x=>x[2]===10000));assert.equal(state.gin.tables.filter(t=>t.phase==='done').length,2);
currentTimers.clear();calls=[];state.mode='hearts';state.gin=null;state.players=Array.from({length:4},(_,i)=>({isBot:i!==0,connected:true,rack:[{rank:14,id:1},{rank:10,id:2},{rank:5,id:3}]}));state.hearts={passing:true,confirmed:[false,false,false,false]};
ctx.fillHeartsBotPasses();ctx.scheduleBotIfNeeded();advance(8499);assert.equal(calls.length,0);advance(1);assert.equal(calls.length,3);assert.deepEqual(calls.map(x=>x[1]),[1,2,3]);assert(state.hearts.passing);assert.equal(state.hearts.confirmed[0],false);
console.log('Bot pacing: mode ranges, short timers, independent Gin draw/discard clocks, and simultaneous Hearts passing passed.');
