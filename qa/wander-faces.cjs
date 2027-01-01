const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const {newWorld}=require('../wander-face.js');
const env={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'wander-face-art.js'),'utf8'),env);
const manifest=env.window.FGWanderFaceArt;
assert(manifest.length>=40);
assert.equal(new Set(manifest.map(a=>a.deck+'/'+a.rank)).size,manifest.length);
for(const art of manifest){
  assert(art.durations.length>=8&&art.durations.every(t=>Number.isFinite(t)&&t>0));
  assert.equal(fs.readFileSync(path.join(root,'wander-art',art.asset+'.webp')).subarray(8,12).toString(),'WEBP');
}
const modes=['walk','swim','fly','hop','float','glide'];
const cards=modes.map((mode,index)=>({id:String(index),art:{mode,asset:mode}}));
const world=newWorld(33323);
world.setCards(cards,0);
let transfers=0,stacks=0,empty=0;
for(let ms=0;ms<240000;ms+=38){
  const calls=world.frame(ms),members=new Map(),occupancy=new Map();
  for(const a of calls){
    assert(cards.some(c=>c.id===a.id));
    assert(a.x>=-.30001&&a.x<=1.30001);
    assert(a.y>=.16&&a.y<=.84);
    assert(a.time>=0);
    if(!members.has(a.key))members.set(a.key,[]);
    members.get(a.key).push(a);
    occupancy.set(a.id,(occupancy.get(a.id)||0)+1);
  }
  for(const list of members.values()){
    assert(list.length<=2);
    if(list.length===2){
      const [a,b]=list;
      assert.notEqual(a.id,b.id);
      assert(Math.abs(Math.abs(a.x-b.x)-1)<1e-8);
      assert.equal(a.art,b.art);
      assert.equal(a.dir,b.dir);
      assert.equal(a.time,b.time);
      assert.equal(a.y,b.y);
      transfers++;
    }
  }
  empty+=occupancy.size<cards.length;
  stacks+=[...occupancy.values()].some(n=>n>=2);
}
assert(transfers>120&&stacks>100&&empty>100);
world.setCards(cards.slice(0,3),241000);
for(const p of world.frame(248000))assert(['0','1','2'].includes(p.id)&&['0','1','2'].includes(p.key));
world.setCards(cards.slice(0,1),249000);
assert.equal(world.frame(251000).length,0);
world.setCards([],252000);
assert.equal(world.frame(252000).length,0);
console.log('Wandering faces: paired clipping, identity, pose phase, multiple occupants, empty faces, removal, and single-card fallback passed.');

const {handoffWidth,rollingFrame}=require('../wander-face.js');
const decks=new Set(manifest.map(a=>a.deck));
assert.equal(manifest.length,103);
assert.equal(decks.size,13);
assert(new Set(manifest.map(a=>a.scale)).size>80);
for(const a of manifest){
  assert(a.scale>.2&&a.scale<1.15);
  assert(a.span>0&&a.span<=a.scale);
  assert(a.height>0&&a.height<=a.scale);
  if(a.mode==='roll')assert(rollingFrame(.5,a)<a.durations.length);
}
for(const deck of decks){
  const art=manifest.find(a=>a.deck===deck);
  const faces=[{id:'home',deck,art},{id:'still',deck,resident:true},
    {id:'other',deck:'unrelated'},{id:'empty',deck:'unrelated'}];
  const sizes=new Map([['home',{width:48,height:44}],['still',{width:62,height:57}]]);
  const scene=newWorld(41894);scene.setCards(faces,0);
  let landed=false,paired=false;
  for(let time=0;time<35000;time+=43){
    const frames=scene.frame(time,sizes);
    assert(frames.every(f=>['home','still'].includes(f.id)&&f.key==='home'));
    landed ||= frames.some(f=>f.id==='still'&&f.x>.35&&f.x<.65&&Math.abs(f.width-62)<1);
    if(frames.length===2){
      paired=true;
      const [departure,entry]=frames;
      assert.equal(departure.width,entry.width);
      assert.equal(departure.y,entry.y);
      assert.equal(departure.time,entry.time);
      assert(Math.abs(Math.abs(entry.x-departure.x)-1)<1e-8);
    }
  }
  assert(landed&&paired,deck);
  scene.setCards(faces.filter(f=>f.id!=='still'),35000);
  assert.deepEqual(scene.frame(36000,sizes),[]);
}
assert.equal(handoffWidth(48,62,0,.3),55);
assert.equal(handoffWidth(48,62,-.3,.3),48);
assert.equal(handoffWidth(48,62,.3,.3),62);
assert(Math.abs(handoffWidth(48,62,-.00001,.3)-handoffWidth(48,62,.00001,.3))<.01);
console.log('Wandering scale: 103 source mappings, 13 same-deck stationary destination models, different-sized seam continuity and other-deck exclusion passed.');

const {portraitScale}=require('../wander-face.js');
const example={scale:.6,reference:[.75,.5,2,.8]};
assert(Math.abs(portraitScale(example,60,48,100,'contain')-.5625)<1e-9);
assert(Math.abs(portraitScale(example,90,60,100,'contain')-.84375)<1e-9);
assert.equal(portraitScale(example,0,0,100,'contain'),.6);
