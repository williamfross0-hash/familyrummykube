// Deterministic delayed base/native load and decode tests of the exact gate.
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const source=process.argv[2]||path.resolve(__dirname,'../legacy-back-gate.js');
const requests=[], tracks=new Map(), media=[];
const reduced={matches:false,addEventListener(_,fn){media.push(fn)}};
const document={hidden:false};
class ControlledImage {
 constructor(){this.naturalWidth=0;this.naturalHeight=0;requests.push(this)}
 set src(url){this.url=url}
 removeAttribute(n){assert.equal(n,'src');this.cancelled=true}
 decode(){this.decodeCalled=true;return new Promise((resolve,reject)=>{this.resolve=resolve;this.reject=reject})}
 loaded(){this.naturalWidth=this.naturalHeight=112;this.onload?.()}
 errored(){this.onerror?.()}
}
const window={FGFrameMotion:{observeVisibility(el,callback){tracks.set(el,callback);callback(false);return ()=>tracks.delete(el)}}};
vm.runInNewContext(fs.readFileSync(source,'utf8'),{window,document,Image:ControlledImage,matchMedia:()=>reduced,Promise});
const gate=window.FGLegacyBackMotion,neutral='linear-gradient(#342417, #342417)',css=u=>'url("'+u+'")';
const node=()=>({isConnected:true,style:{setProperty(k,v){this[k]=v}}});
const visible=(el,v)=>tracks.get(el)?.(v);
const reduce=v=>{reduced.matches=v;media.forEach(fn=>fn())};
const flush=async()=>{await Promise.resolve();await Promise.resolve()};
const resolve=async image=>{image.loaded();assert(image.decodeCalled);image.resolve();await flush()};
const reject=async image=>{image.loaded();assert(image.decodeCalled);image.reject(new Error('delayed decode failed'));await flush()};
const last=()=>requests.at(-1);
const still28=css('deck-art/sunrises/glow.svg#s28')+', '+css('deck-art/sunrises/28.svg?v=water');
const still30=css('deck-art/sunrises/glow.svg#s30')+', '+css('deck-art/sunrises/30.svg?v=water#still');
const native28=css('deck-art/sunrises/sunrise-28-game.webp?v=rig78-sunrise')+', '+still28;
async function test(){
 const el=node();assert(gate.mount(el,'bubble-sub',27));assert.equal(el.style['--card-back'],neutral,'cold base pending must not expose glow/native');assert.equal(requests.length,0,'cold hidden mount must not preload');
 visible(el,true);const base=last();assert.equal(base.url,'deck-art/sunrises/28.svg?v=water');assert.equal(requests.length,1);assert.equal(el.style['--card-back'],neutral);
 base.loaded();assert(base.decodeCalled);assert.equal(el.style['--card-back'],neutral,'load event before decode must not reveal partial glow');assert.equal(requests.length,1,'native request must await base decode');
 base.resolve();await flush();const motion=last();assert.equal(motion.url,'deck-art/sunrises/sunrise-28-game.webp?v=rig78-sunrise');assert.equal(el.style['--card-back'],still28);assert.equal(requests.length,2);
 motion.loaded();assert.equal(el.style['--card-back'],still28,'native load before decode retains exact still');motion.resolve();await flush();assert.equal(el.style['--card-back'],native28);
 reduce(true);assert.equal(el.style['--card-back'],still28);reduce(false);assert.equal(el.style['--card-back'],native28);visible(el,false);assert.equal(el.style['--card-back'],still28);assert.equal(requests.length,2);
 // Remount exact moving-photo static fragment; canceled base decode must not paint old art.
 gate.mount(el,'bubble-sub',29,true);assert.equal(el.style.backgroundImage,neutral);visible(el,true);const staleBase=last();assert.equal(staleBase.url,'deck-art/sunrises/30.svg?v=water#still');staleBase.loaded();
 visible(el,false);assert(staleBase.cancelled);staleBase.resolve();await flush();assert.equal(el.style.backgroundImage,neutral);const before=requests.length;visible(el,true);assert.equal(requests.length,before+1);const nextBase=last();
 reduce(true);await resolve(nextBase);assert.equal(el.style.backgroundImage,still30);assert.equal(requests.at(-1),nextBase,'visible reduced motion must not start native');
 reduce(false);const staleMotion=last();assert.equal(staleMotion.url,'deck-art/sunrises/sunrise-30-thumb.webp?v=rig78-sunrise');staleMotion.loaded();reduce(true);assert(staleMotion.cancelled);staleMotion.resolve();await flush();assert.equal(el.style.backgroundImage,still30);
 reduce(false);const failedNative=last();await reject(failedNative);assert.equal(el.style.backgroundImage,still30);const count=requests.length;visible(el,false);visible(el,true);assert.equal(requests.length,count,'native failure is terminal for mount');
 // Remount different rank during async decode: earlier completion must not paint wrong scene.
 gate.mount(el,'christmas-cabins',7,true);visible(el,true);const wrong=last();assert.equal(wrong.url,'deck-art/christmas/cabins/8.webp');wrong.loaded();
 gate.mount(el,'catholic-saints',6,true);visible(el,true);const saint=last();assert(wrong.cancelled);wrong.resolve();await flush();assert.equal(el.style.backgroundImage,neutral);assert.equal(saint.url,'deck-art/featured/catholic-saints/back-stills.svg?v=halo#r7');
 saint.errored();assert.equal(el.style.backgroundImage,neutral,'base error stays opaque without native/glow');const errCount=requests.length;visible(el,false);visible(el,true);assert.equal(requests.length,errCount);
 // Detached gate cleanup, explicit unmount, and document visibility cancellation.
 gate.mount(el,'rocky-coast-light',3,true);visible(el,true);const light=last();assert.equal(light.url,'deck-art/collections/lighthouses-still.svg#r4');light.loaded();document.hidden=true;visible(el,false);assert(light.cancelled);light.resolve();await flush();assert.equal(el.style.backgroundImage,neutral);document.hidden=false;visible(el,true);await resolve(last());const late=last();late.loaded();el.isConnected=false;tracks.get(el)(false,true);assert(late.cancelled);late.resolve();await flush();assert.equal(el.style.backgroundImage,css('deck-art/collections/lighthouses-still.svg#r4'));
 const fire=node();gate.mount(fire,'midnight-fireworks',7);visible(fire,true);await resolve(last());const lateFire=last();lateFire.loaded();gate.unmount(fire);assert(lateFire.cancelled);lateFire.resolve();await flush();assert.equal(fire.style['--card-back'],css('deck-art/collections/fireworks-still.svg#r8'));
 // New Sunrise R11 specifically uses its original static opaque photo, not #still on a non-moving original.
 for(const compact of [false,true]){
  const dew=node(),art=()=>compact?dew.style.backgroundImage:dew.style['--card-back'];
  const poster=css('deck-art/sunrises/glow.svg#s11')+', '+css('deck-art/sunrises/11.svg?v=water');
  gate.mount(dew,'bubble-sub',10,compact);assert.equal(art(),neutral);visible(dew,true);
  const dewBase=last();assert.equal(dewBase.url,'deck-art/sunrises/11.svg?v=water');dewBase.loaded();assert.equal(art(),neutral);dewBase.resolve();await flush();
  assert.equal(art(),poster);const dewNative=last();const dewURL='deck-art/sunrises/sunrise-11-'+(compact?'thumb':'game')+'.webp?v=rig92-sunrise11';assert.equal(dewNative.url,dewURL);
  dewNative.loaded();assert.equal(art(),poster);dewNative.resolve();await flush();assert.equal(art(),css(dewURL)+', '+poster);visible(dew,false);assert.equal(art(),poster);gate.unmount(dew);
 }
 // Unauthored Sunrise rank and legacy holiday mappings stay unchanged/no preload.
 const old=node(),beforeOld=requests.length;gate.mount(old,'bubble-sub',6,true);assert.equal(old.style.backgroundImage,css('deck-art/sunrises/glow.svg#s7')+', '+css('deck-art/sunrises/07.svg?v=water'));visible(old,true);assert.equal(old.style.backgroundImage,css('deck-art/sunrises/glow.svg#a7')+', '+css('deck-art/sunrises/07.svg?v=water'));assert.equal(requests.length,beforeOld);
 const holiday=node();gate.mount(holiday,'thanksgiving-scenes',3,true);visible(holiday,true);assert.equal(holiday.style.backgroundImage,css('deck-art/holidays/thanksgiving/4-thumb.webp?v=rig63-holiday-flame'));assert.equal(requests.length,beforeOld);
 console.log('PASS scenic readiness: delayed base and native load/decode, exact static photo and tokens, opaque neutral, hide/reduce/error/remount/remove, untouched procedural mapping');
}
test().catch(error=>{console.error(error);process.exitCode=1});
