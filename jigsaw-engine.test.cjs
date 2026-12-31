const assert = require('node:assert/strict');
const E = require('./jigsaw-engine.js');
const drop = (state, scene, group, dx, dy) =>
  E.applyDrop(state, scene, {type:'drop',id:group.id,revision:group.revision,dx,dy});
const pair = (x,y)=>[x,y];
function items(edge){
  return edge.map(x=>x.line || [...x.controls,x.end]);
}
function reversed(start, edge) {
  let anchor=start;
  const output=[];
  for (const x of edge) {
    output.push(x.line?anchor:[...x.controls].reverse().concat([anchor]));
    anchor=x.line||x.end;
  }
  return output.reverse();
}
for (const [width,height] of [[1920,1279],[1920,900],[1937,1440]]) {
  for (const seed of [0,1,723,2147483647]) {
    const g=E.geometry(width,height,seed);
    const s=E.create('test',width,height,seed);
    assert.equal(s.groups.length,250);
    assert.deepEqual(s,E.create('test',width,height,seed));
    assert.notDeepEqual(s.groups,E.create('test',width,height,seed+2).groups);
    for (const p of g.pieces) {
      const column=p.id%E.COLUMNS,row=Math.floor(p.id/E.COLUMNS);
      if (column<E.COLUMNS-1) {
        const right=g.pieces[p.id+1];
        assert.deepEqual(items(right.edges[3]),reversed(right.start,p.edges[1]));
      }
      if (row<E.ROWS-1) {
        const below=g.pieces[p.id+E.COLUMNS];
        assert.deepEqual(items(p.edges[2]),reversed(below.start,below.edges[0]));
      }
    }
  }
}
const shape=E.geometry(1920,1280,72);
const initial=E.create('nature',1920,1280,72);
assert.equal(drop(initial,shape,initial.groups[0],NaN,15).ok,false);
const safe=[Math.ceil(shape.pad+30),Math.ceil(shape.pad+40)];
const placed=initial.groups.map(group=>group.pieces[0]===0 ?
  {...group,dx:safe[0],dy:safe[1]}:group);
let state={...initial,groups:placed};
const nonNeighbor=state.groups.find(group=>group.pieces.includes(26));
const wrong=drop(state,shape,nonNeighbor,...safe);
assert.equal(wrong.joined,0);
assert.equal(wrong.state.groups.length,250);
for (let i=1;i<250;i++) {
  const group=state.groups.find(g=>g.pieces.includes(i));
  const result=drop(state,shape,group,...safe);
  assert.equal(result.ok,true);
  assert.equal(result.joined,1);
  assert.equal(E.applyDrop(result.state,shape,{type:'drop',id:group.id,revision:group.revision,dx:safe[0],dy:safe[1]}).ok,false);
  state=JSON.parse(JSON.stringify(result.state));
  assert.equal(state.groups.flatMap(g=>g.pieces).length,250);
  assert.equal(new Set(state.groups.flatMap(g=>g.pieces)).size,250);
}
assert.equal(state.finished,true);
assert.deepEqual(pair(state.groups[0].dx,state.groups[0].dy),safe);
assert.equal(state.groups.length,1);
assert.equal(drop(state,shape,state.groups[0],100,100).ok,false);
console.log('PASS exact complementary edges, distinct deterministic shuffles, wrong-neighbor rejection, stale drag rejection, serialized state, and 249 merges to 250 pieces.');

const photos=Array.from({length:50},(_,i)=>'photo-'+i);
let cycle, preceding;
for(let pass=0;pass<3;pass++){
  const used=new Set();
  for(let t=0;t<50;t++){
    const result=E.nextPhoto(photos,cycle,9321+(pass*50+t)*193);
    assert.notEqual(result.photo,preceding);
    assert(!used.has(result.photo));
    used.add(result.photo);
    preceding=result.photo;
    cycle=JSON.parse(JSON.stringify(result.cycle));
  }
  assert.equal(used.size,50);
}
console.log('PASS three serialized random photo cycles with 50 unique photos each, and no repeat across cycle boundaries.');
