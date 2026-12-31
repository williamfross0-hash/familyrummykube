const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const root=path.resolve(__dirname,'..');
require('../jigsaw-engine.test.cjs');
const E=require('../jigsaw-engine.js');
const photos=JSON.parse(fs.readFileSync(path.join(root,'photo-sources.json'),'utf8'));
assert.equal(photos.length,50);
assert.equal(new Set(photos.map(photo=>photo.id)).size,50);
assert.equal(new Set(photos.map(photo=>photo.sha256)).size,50);
const {createHash}=require('node:crypto');
for(const photo of photos) {
  assert(new URL(photo.sourceUrl).hostname==='commons.wikimedia.org');
  assert(new URL(photo.licenseUrl).hostname==='creativecommons.org');
  assert(photo.author && photo.changes);
  assert(photo.dimensions[0]>=1900 && photo.dimensions[1]>=900);
  const local=fs.readFileSync(path.join(root,photo.file));
  assert.equal(local.subarray(0,4).toString(),'RIFF');
  assert.equal(local.subarray(8,12).toString(),'WEBP');
  assert.equal(createHash('sha256').update(local).digest('hex'),photo.sha256);
}
let rule,deliveries=[],awardCount=0,existing=0;
const family={id:'test-round',public:{}};
const players=[{id:'host',connected:true},{id:'guest',connected:true},{id:'other',connected:true}];
const guest={_playerId:'guest'},other={_playerId:'other'},fake={_playerId:'guest'};
const context={
  window:{FGJigsawEngine:E,FGJigsawPhotos:photos},
  gameState:{mode:'jigsaw',status:'playing',family,players},
  isHost:true,isOfflineMode:false,crypto:webcrypto,guestConns:{guest,other},
  getPlayerById:id=>players.find(p=>p.id===id),
  registerTable:(id,value)=>{assert.equal(id,'jigsaw');rule=value;},
  renderFamily:()=>{},
  handleGuestMessage:()=>{existing++;},
  broadcastState:()=>deliveries.push(JSON.parse(JSON.stringify(family.public))),
  fgFinish:()=>awardCount++,
  localStorage:{ getItem:()=>null,setItem(){} }
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'jigsaw-family.js'),'utf8'),context);
rule.start(family);
const state=family.public.jigsaw;
const [first,second]=state.groups;
function packet(group,dx=150,dy=150) {
  return {type:'fg_jigsaw_drop',round:family.id,photo:state.photo,seed:state.seed,
    action:{type:'drop',id:group.id,revision:group.revision,dx,dy}};
}
context.handleGuestMessage(guest,{type:'room_react'});
assert.equal(existing,1);
context.handleGuestMessage(fake,packet(first));
assert.equal(deliveries.length,0);
context.handleGuestMessage(guest,packet(first));
assert.equal(deliveries.length,1);
context.handleGuestMessage(other,packet(second,200,200));
assert.equal(deliveries.length,2);
assert.equal(family.public.jigsaw.groups.length,250);
assert.deepEqual(deliveries.at(-1).jigsaw,JSON.parse(JSON.stringify(family.public.jigsaw)));
const stale=packet(first);
stale.photo='another-photo';
context.handleGuestMessage(other,stale);
assert.equal(deliveries.length,2);
context.handleGuestMessage(other,packet(first));
assert.equal(deliveries.length,2);
assert.equal(awardCount,0);
console.log('PASS 50 local file hashes and original license links, authenticated room drop dispatch, independent concurrent groups, duplicated/stale rejection, and serialized shared snapshot.');
