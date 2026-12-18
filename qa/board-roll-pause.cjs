const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const source=read('table-pieces.js');
for(const reduced of [false,true])for(const [mode,duration] of [['monopoly',2250],['life',1550],['chutes',1550],['catan',2250],['yahtzee',2250]]){
  let now=0,frames=[],timers=[],renders=0;
  const state={mode,family:{id:'a'},turnIndex:0};
  const ctx=vm.createContext({window:{},gameState:state,renderGameTable(){renders++;},
    requestAnimationFrame(fn){frames.push(fn);},setTimeout(fn,ms){timers.push({fn,at:now+ms});},
    matchMedia:()=>({matches:reduced})});
  vm.runInContext(source,ctx);
  const view=v=>ctx.window.FGBoardRoll.view(mode,v,duration);
  function frame(){const pending=frames;frames=[];pending.forEach(fn=>fn(now));}
  function advance(ms){now+=ms;const due=timers.filter(t=>t.at<=now);timers=timers.filter(t=>t.at>now);due.forEach(t=>t.fn());}
  const v={id:'a',phase:'Roll',table:{serial:0,pos:[0,2]}};
  assert.equal(view(v).pending,false);
  state.turnIndex=1;v.phase='Next phase';v.table={serial:1,pos:[8,2],rollFrom:[0,2],rollActor:0,rollPhase:'Roll'};
  const first=view(v);assert.equal(first.pending,true);assert.deepEqual(first.pos,[0,2]);assert.equal(first.actor,0);assert.equal(first.phase,'Roll');assert.equal(ctx.window.FGBoardRoll.pending(mode,v.id),true);
  first.arm();view(v).arm();assert.equal(frames.length,1);
  frame();assert.equal(timers.length,1);
  advance((reduced?0:duration)+999);
  assert.equal(view(v).pending,true);assert.deepEqual(view(v).pos,[0,2]);assert.equal(renders,0);assert.equal(view(v).actor,0);assert.equal(view(v).phase,'Roll');
  advance(1);
  assert.equal(view(v).pending,false);assert.deepEqual(view(v).pos,[8,2]);assert.equal(renders,1);assert.equal(view(v).actor,1);assert.equal(view(v).phase,'Next phase');assert.equal(ctx.window.FGBoardRoll.pending(mode,v.id),false);
  view(v).arm();assert.equal(frames.length,0);
  const next={id:'a',table:{serial:2,pos:[8,5],rollFrom:[8,2]}};
  const second=view(next);assert.deepEqual(second.pos,[8,2]);second.arm();frame();
  state.family.id='b';
  const fresh={id:'b',table:{serial:0,pos:[0,0]}};assert.equal(view(fresh).pending,false);
  advance(duration+1000);assert.equal(renders,1);
  console.log(mode,reduced?'reduced motion':'animated','roll pause passed');
}
for(const mode of ['monopoly','life','chutes']){
  const s=read(mode+'.js');
  assert.match(s,/t\.rollFrom=t\.pos\.slice\(\);t\.rollActor=s;t\.rollPhase=g\.phase/);
  assert.match(s,new RegExp("FGBoardRoll\\.view\\('"+mode+"'"));
  assert.match(s,/motion\.arm\(\)/);
  assert.match(s,/motion\.pending/);
  assert.match(s,/actor=motion\.actor,phase=motion\.phase/);
  assert.match(s,/FGBoardTable\.surround\([^\n]+(?:\?-1:actor)/);
  assert.match(s,/turn-status-text'\)\.textContent=[^\n]+actor[^\n]+phase/);
}

assert.match(read('edition-rules/catan.js'),/t\.rollActor = s;\s*t\.rollPhase = g\.phase;/);
assert.match(read('classics.js'),/edition-rules\/catan\.js'\?'\?v=turn-handoff1'/);
assert.match(read('turn-results.js'),/FGBoardRoll\?\.pending\(mode,gameState\.family\?\.id\)\) return status/);
assert.match(read('yahtzee.js'),/motion\.pending\?\[\]:v\.choices/);
assert.match(read('craps.js'),/\},3250\);/);
