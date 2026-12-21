const assert=require('node:assert/strict');
const {decide}=require('../display-fit.js');
const desktop={fine:true,touch:false,pinch:false,sw:1920,sh:1080,width:1920,height:990,dpr:1};
assert.equal(decide(desktop),1);
for(const [dpr,sw,sh,expected] of [[1.25,1536,864,.8],[1.5,1280,720,.667],[1.75,1097,617,.571],[2,960,540,.5]]){
  const m={...desktop,dpr,sw,sh,width:sw,height:sh-60};
  assert.equal(decide(m),expected);
  assert.equal(decide(m,false),1);
  assert.equal(decide({...m,pinch:true}),1);
  assert.equal(decide({...m,touch:true}),1);
  assert.equal(decide({...m,fine:false}),1);
}
assert.equal(decide({...desktop,sw:1366,sh:768,width:1366,height:690}),1);
assert.equal(decide({...desktop,dpr:1.25}),1); // page zoom alone, unchanged logical HD screen
assert.equal(decide({...desktop,dpr:2,sw:1440,sh:900,width:900,height:600}),1); // narrow window
assert.equal(decide({...desktop,dpr:2,sw:390,sh:844,width:390,height:760,fine:false,touch:true}),1);
assert.equal(decide({...desktop,dpr:1.5,sw:2560,sh:1440,width:2560,height:1350}),1); // ample 4K
assert.equal(decide({...desktop,dpr:1.5,sw:1707,sh:960,width:1707,height:885}),.889);
assert.equal(decide({...desktop,dpr:NaN}),1);
console.log('Desktop fit detection, override, HD 125/150/175/200%, 1440p, 4K, narrow window and touch: PASS');
