const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createLookState,advanceLook}=require('../curious-portraits.js');
let seed=47491;const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
for(const [kind,frames,dragon] of [['woodland',5,false],['safari',5,false],['dragon',7,true],['horse',7,false]]){
 const s=createLookState(0,frames,dragon,rng),seen=new Set(),sides=new Set(),phases=new Set();
 let last,previous,previousPose;let fractional=0;
 for(let time=0;time<600000;time+=16){
  const v=advanceLook(s,time,rng);
  assert.ok(v.frame>=0&&v.frame<frames&&Number.isInteger(v.frame),kind);
  assert.ok(v.intensity>=0&&v.intensity<=1,kind);
  assert.ok(Number.isFinite(v.pose)&&v.pose>=0&&v.pose<=frames-1,kind+' continuous pose');
  if(previousPose!=null)assert.ok(Math.abs(v.pose-previousPose)<.5,kind+' bounded per-frame transition');
  if(v.pose%1!==0)fractional++;previousPose=v.pose;
  if(last!=null)assert.ok(Math.abs(v.frame-last)<=1,kind+' sequential head motion');
  if(v.intensity>0){
   assert.ok(dragon);assert.equal(v.phase,'flame');assert.ok(v.side===1||v.side===-1);
   assert.equal(v.frame,v.side===1?frames-1:0);sides.add(v.side);
  }
  if(v.phase==='open')assert.ok(previous==='prepare'||previous==='open');
  seen.add(v.frame);phases.add(v.phase);last=v.frame;previous=v.phase;
 }
 assert.equal(seen.size,frames,kind);assert.ok(fractional>100,kind+' has continuous intermediate display values');
 if(dragon){assert.deepEqual([...sides].sort(),[-1,1]);assert.ok(phases.has('prepare')&&phases.has('open')&&phases.has('flame')&&phases.has('close'));}
}
const ranks='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
for(const kind of ['woodland','safari','dragon','horse'])for(const rank of ranks){
 const data=fs.readFileSync(path.resolve(__dirname,'../deck-art/curious',kind+'-'+rank+'.webp'));
 assert.equal(data.toString('ascii',0,4),'RIFF');
 assert.equal(data.toString('ascii',8,16),'WEBPVP8X');
 assert.ok(data[20]&16,'transparent');
 assert.equal(data.readUIntLE(24,3)+1,(kind==='dragon'||kind==='horse'?7:5)*192);
 assert.equal(data.readUIntLE(27,3)+1,192);
}
console.log('Living portraits: all gaze frames, both breath directions, independent timing, jaw sequence and 52 transparent pose strips passed');
