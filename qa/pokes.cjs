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
for(const id of ['bubble','twirl','tada','ufo','photo','popcorn']){
  const timers=[],classList={add(){}};
  const scene={width:900,height:600,x:125,y:350,visitorsize:60,layer:{classList},targets:[],
    move(){},pose(x,y){return 'translate('+x+'px,'+y+'px)'},visitor:{classList,animate(frames,options){
      assert.equal(options.duration,3000);
      assert.match(frames[0].transform,/^translate\(900px,/);
      if(id==='twirl')assert.match(frames.at(-1).transform,/rotate\(720deg\)$/);
      assert.equal(frames.at(-1).offset,1);
    }},after(ms){timers.push(ms)},stop(){}};
  effects.get(id).play(scene);assert.deepEqual(timers,[3000,5000]);
}
const yoYo=effects.get('yoyo');
assert.equal(yoYo.flightMs,2500);
assert.equal(yoYo.stillDuration-yoYo.flightMs,2000);
const extra={label:'Visit',caption:'Visited by',play(){}};
effects.register('visit',extra);
assert(effects.ids().includes('visit'));
assert.strictEqual(effects.get('visit'),extra);
assert.throws(()=>effects.register('visit',extra));
console.log('Selector order and cannon caption, compatibility fallback and new-effect registration passed');
