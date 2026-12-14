const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const context=vm.createContext({Math:Object.create(Math)});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../mascot-pokes.js'),'utf8'),context);
const effects=vm.runInContext('mascotPokes',context);
const ids=effects.ids();
assert.deepEqual(Array.from(ids.slice(0,3),id=>effects.get(id).label),['Boop','Beep','Squish']);
assert.equal(effects.get('cannon').caption,'Beeped by');
assert.strictEqual(effects.get('unrecognized'),effects.get('bump'));
for(const id of ['bubble','twirl','tada','ufo','photo','popcorn','yoyo']){
  const effect=effects.get(id);
  const timers=[];
  const scene={layer:{classList:{add(){}}},targets:[],visitor:{animate(){}},pose(){return '';},
    impact(){},after(ms){timers.push(ms);},stop(){}};
  effect.play(scene);
  assert.deepEqual(timers,[3000,5000]);
}
const extra={label:'Visit',caption:'Visited by',play(){}};
effects.register('visit',extra);
assert(effects.ids().includes('visit'));
assert.strictEqual(effects.get('visit'),extra);
assert.throws(()=>effects.register('visit',extra));
console.log('Selector order and cannon caption, compatibility fallback and new-effect registration passed');
