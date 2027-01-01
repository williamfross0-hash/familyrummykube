const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const source=read('shop-studio.js');
const original=source.slice(source.indexOf('  function displayCheer(event){'),source.indexOf("  if(reviewMode==='eight'){"));
assert(original.includes('function displayCheer'));
const portraits=[],timers=[],speakers=[];
let current=null;
const context=vm.createContext({
 incomingMode:'all',defaultPet:'poke-smiley',wallet:{stillMascot:false},popup:null,endCheer:null,
 node(tag,text,cls){return {tag,text,cls,dataset:{},children:[],attrs:{},setAttribute(k,v){this.attrs[k]=v},append(...kids){this.children.push(...kids)}}},
 paintMascot(pet,id){portraits.push(id);pet.firstElementChild={src:id+'.webp'}},
 mascotName(id){assert.equal(id,'poke-smiley');return 'Smiley'},
 cheerLine(event){return event==='invalid'?undefined:event?'Achievement!':'You can do it!'},
 document:{body:{append(p){current=p}}},
 dismiss(){current=null},positionCheer(){},
 setTimeout(fn,ms){timers.push(ms);return 1},
 onePet(){throw Error('Encouragement must not select equipped mascots')},
 myPets(){throw Error('Encouragement must not inspect equipped mascots')}
});
vm.runInContext(original,context);
// The extracted helper normally closes over the live compact-screen policy.
context.compactMascotsOff=true;
assert.equal(context.displayCheer('win'),undefined);
assert.equal(current,null);
assert.equal(timers.length,0);
assert.equal(portraits.length,0);
context.compactMascotsOff=false;
for(const incomingMode of ['visits','none']){
 context.incomingMode=incomingMode;
 assert.equal(context.displayCheer(),undefined);
 assert.equal(context.displayCheer('win'),undefined);
 assert.equal(current,null);
}
context.incomingMode='all';
for(const event of [undefined,'uno','tiles','win','emptyRack','qwirkle','ticket','carcassonne']){
 context.wallet.stillMascot=event==='tiles';
 const result=context.displayCheer(event);
 assert.equal(current,result);
 assert.equal(result.dataset.trigger,event||'timed');
 assert.equal(result.dataset.still,String(context.wallet.stillMascot));
 assert.equal(result.attrs.role,'status');
 assert.equal(result.children[1].firstElementChild.alt,'Smiley');
 assert.equal(result.children[1].firstElementChild.src,'poke-smiley.webp');
 assert.match(result.children[0].attrs['aria-label'],/^Smiley says /);
}
assert.equal(context.displayCheer('invalid'),undefined);
assert.equal(portraits.length,8);assert.ok(portraits.every(x=>x==='poke-smiley'));
assert.ok(timers.every(n=>n===7000));
assert.doesNotMatch(read('shop-studio.css'),/\.mascot-cheer\[data-still=false\] img/);
assert.match(read('unlock.js'),/shop-studio\.js\?v=distance-gaits8/);
console.log('Smiley always speaks for timed and achievement encouragements; duration and accessibility preserved');
