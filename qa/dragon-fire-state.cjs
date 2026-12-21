const assert=require('node:assert/strict');
const {createLookState,advanceLook}=require('../curious-portraits.js');
let seed=826123;function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const state=createLookState(0,7,true,rng);let previous='rest',episode=0;
const phases={},sides={'-1':0,'1':0},episodeSides={},intensity=[];
for(let t=0;t<600000;t+=10){
 const r=advanceLook(state,t,rng);
 assert(Number.isFinite(r.pose)&&r.pose>=0&&r.pose<=6);
 phases[r.phase]=(phases[r.phase]||0)+1;
 if(r.phase!==previous){
   assert(({rest:['turn'],turn:['rest','prepare'],prepare:['open'],open:['flame'],flame:['close'],close:['rest']})[previous].includes(r.phase),previous+' -> '+r.phase);
   if(r.phase==='open'){episode++;episodeSides[r.side]=(episodeSides[r.side]||0)+1;}
   previous=r.phase;
 }
 if(r.intensity>0){assert.equal(r.phase,'flame');assert.equal(r.pose,r.side<0?0:6);assert.equal(r.frame,r.side<0?0:6);sides[r.side]++;intensity.push(r.intensity);}
}
assert(sides[-1]>0&&sides[1]>0);
console.log(JSON.stringify({durationSimulatedMs:600000,seedInitial:826123,flameEpisodes:episode,episodeSides,flamePositiveSamples:sides,phases,peakIntensity:Math.max(...intensity)}));
console.log('PASS procedural state order, open-jaw match and both fire directions; this is not pixel or browser flame QA.');
