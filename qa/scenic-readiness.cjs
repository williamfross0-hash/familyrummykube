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
const posterURL=(family,n)=>['memorial','independence','labor','st-patrick','valentine','easter','new-year','thanksgiving'].includes(family)?'deck-art/holidays/'+family+'/poster-'+n+'.webp?v=rig129-exact-poster':'deck-art/holidays/'+family+'/scenes.svg#still'+n;
async function test(){
 const expectedOldNative={"deck-art/holidays/thanksgiving/11-game.webp": "3cd99923b0ca33bc9499f13f1fbccd143edcf809d5453e7b35f48944f572200a", "deck-art/holidays/thanksgiving/11-thumb.webp": "0eebba7f45ac566532d6716943e69dc3410faa55ffb1304a3a81ddade8175e75", "deck-art/holidays/thanksgiving/10-game.webp": "a95ccc01396c3c92d010c69b00ff47e1c508ff4872e82b9c31621929b0094b5a", "deck-art/holidays/thanksgiving/4-thumb.webp": "c1cc21b6ba446ef9c8682bf1915708f6d2219be2939bfc04808bf0b793ab1a5b", "deck-art/holidays/thanksgiving/10-thumb.webp": "bcd093a3f425ef67b546d70ca5d4145d41a2a0a8904195c391150b4764502467", "deck-art/holidays/thanksgiving/9-game.webp": "0cdfcaca41d62c59a0d36781e87f2a6dfaa0892e3ef5f91e5b80d5d91e126e50", "deck-art/holidays/thanksgiving/9-thumb.webp": "56e66b31d949d41d7998f92a0c32804bf50c57d75aaffc86e8fa5fa70d05afad", "deck-art/holidays/thanksgiving/4-game.webp": "529a014ae334c55fa4ca29dc00d9319b25db148f8040c11c6b11bb524ea135c7"};
 for(const [file,sha] of Object.entries(expectedOldNative))assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'..',file))).digest('hex'),sha);
 // Exact single-image source fragments and new static copies must agree byte-for-byte.
 for(const family of ['memorial','independence','labor','st-patrick','valentine','easter','new-year','thanksgiving']){
  const dir=path.resolve(__dirname,'../deck-art/holidays',family),svg=fs.readFileSync(path.join(dir,'scenes.svg'),'utf8');
  for(let n=1;n<=13;n++){
   const pid=family==='new-year'?n:n-1;
   assert(svg.includes('<g class="scene" id="still'+n+'"><use href="#p'+pid+'"/></g>'));
   const fragment=family==='new-year'?'<image id="p'+pid+'" href="data:image/webp;base64,':'<g id="p'+pid+'"><image width="256" height="256" href="data:image/webp;base64,';
   const start=svg.indexOf(fragment);assert(start>=0);
   const bytes=Buffer.from(svg.slice(start+fragment.length).split('"',1)[0],'base64');
   assert.deepEqual(fs.readFileSync(path.join(dir,'poster-'+n+'.webp')),bytes);
  }
 }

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
 // R7 and R33 keep their original non-moving opaque photo, and each variant must await decoding.
 for(const rank of [7,33])for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo='deck-art/sunrises/'+String(rank).padStart(2,'0')+'.svg?v=water';
  const poster=css('deck-art/sunrises/glow.svg#s'+rank)+', '+css(photo);
  gate.mount(card,'bubble-sub',rank-1,compact);assert.equal(art(),neutral);visible(card,true);
  const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();
  assert.equal(art(),poster);const native=last(),url='deck-art/sunrises/sunrise-'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig93-sunrise7-33';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // All newly authored water-scene ranks retain original procedural photo #still; each variant must await decoding.
 for(const rank of [12,18,22,26,31,34,40,42,44,46])for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo='deck-art/sunrises/'+String(rank).padStart(2,'0')+'.svg?v=water#still';
  const poster=css('deck-art/sunrises/glow.svg#s'+rank)+', '+css(photo);
  gate.mount(card,'bubble-sub',rank-1,compact);assert.equal(art(),neutral);visible(card,true);
  const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();
  assert.equal(art(),poster);const native=last(),url='deck-art/sunrises/sunrise-'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig94-sunrise-water-final';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Newly authored Thanksgiving BACK must wait exact existing rank's static poster before requesting native.
 for(const rank of [1,2,3,5,6,7,8,12,13])for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL('thanksgiving',rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,'thanksgiving-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/thanksgiving/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig95-thanksgiving-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"new-year":[1,2,3,4,5,6,7,8,9,10,11,12,13],"valentine":[]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig97-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"valentine":[],"st-patrick":[1,2,3,5],"easter":[1,4]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig98-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"easter":[6,12],"independence":[],"labor":[]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig99-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"memorial":[5,10,12],"independence":[]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig101-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"valentine":[10,12],"memorial":[6]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig103-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"labor":[6],"st-patrick":[10],"easter":[13]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig104-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"easter":[10],"st-patrick":[4],"memorial":[7],"independence":[12]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig105-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"easter":[2],"valentine":[4],"labor":[8]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig106-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"easter":[3],"st-patrick":[13],"labor":[7]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig107-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"memorial":[4],"valentine":[13]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig108-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"easter":[11],"memorial":[9]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig109-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"independence":[9],"labor":[5],"valentine":[7]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig110-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"easter":[9],"independence":[13],"labor":[12]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig111-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"independence":[4],"labor":[13],"st-patrick":[7],"valentine":[8]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig112-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"easter":[8],"independence":[3,6],"valentine":[9]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig113-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"easter":[5],"independence":[5],"valentine":[11]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig114-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"easter":[7],"independence":[1],"labor":[10],"valentine":[5]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig115-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"independence":[8,11],"labor":[1],"st-patrick":[12],"valentine":[2]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig116-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"labor":[9],"memorial":[8,13],"st-patrick":[8],"valentine":[3]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig117-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"independence":[7],"labor":[4],"memorial":[11],"st-patrick":[6],"valentine":[1]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig118-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"labor":[3],"memorial":[2]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig119-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"valentine":[6]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig122-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"independence":[2],"labor":[2],"memorial":[1],"st-patrick":[11]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig120-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // Actual new native holiday pair readiness, pending original poster first.
 for(const [family,ranks] of Object.entries({"independence":[10],"labor":[11],"memorial":[3],"st-patrick":[9]}))for(const rank of ranks)for(const compact of [false,true]){
  const card=node(),art=()=>compact?card.style.backgroundImage:card.style['--card-back'];
  const photo=posterURL(family,rank),poster=css(photo);
  const before=requests.length;
  gate.mount(card,family+'-scenes',rank-1,compact);assert.equal(art(),compact?poster:neutral);assert.equal(requests.length,before);
  visible(card,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);base.resolve();await flush();}else assert.equal(requests.length,before+1);
  assert.equal(art(),poster);const native=last(),url='deck-art/holidays/'+family+'/'+rank+'-'+(compact?'thumb':'game')+'.webp?v=rig121-holiday-back';assert.equal(native.url,url);
  native.loaded();assert.equal(art(),poster);native.resolve();await flush();assert.equal(art(),css(url)+', '+poster);
  reduce(true);assert.equal(art(),poster);reduce(false);assert.equal(art(),css(url)+', '+poster);visible(card,false);assert.equal(art(),poster);gate.unmount(card);
 }
 // A truly warm exact rank/mode remount immediately retains the decoded poster,
 // with no hidden native request. Native data is never shared across remounts.
 const warmFamily='new-year-scenes',warmRank=12,warmStill=css(posterURL('new-year',13));
 const warm=node(),a0=requests.length;
 gate.mount(warm,warmFamily,warmRank);
 assert.equal(warm.style['--card-back'],neutral);visible(warm,true);await resolve(last());
 const anim0=last();await resolve(anim0);gate.unmount(warm);
 const warm2=node(),a1=requests.length;assert.equal(a1,a0+2);
 gate.mount(warm2,warmFamily,warmRank);
 assert.equal(warm2.style['--card-back'],warmStill);assert.equal(requests.length,a1);
 visible(warm2,true);assert.equal(requests.length,a1+1);assert.notEqual(last(),anim0);assert.equal(last().url,anim0.url);
 gate.unmount(warm2);
 // An exact direct file shares decoded still across sizes, wrong rank remains cold.
 for(const [rank,compact] of [[warmRank,true],[warmRank-1,false]]){
  const c=node(),before=requests.length;gate.mount(c,warmFamily,rank,compact);
  assert.equal(compact?c.style.backgroundImage:c.style['--card-back'],compact?warmStill:neutral);
  assert.equal(requests.length,before);gate.unmount(c);
 }
 // Failed/cancelled base decode does not seed cache.
 const failure=node();gate.mount(failure,'st-patrick-scenes',0,true);visible(failure,true);await reject(last());assert.equal(last().url,'deck-art/holidays/st-patrick/scenes.svg#still1');last().errored();gate.unmount(failure);
 const retry=node(),beforeRetry=requests.length;gate.mount(retry,'st-patrick-scenes',0,true);assert.equal(retry.style.backgroundImage,neutral);assert.equal(requests.length,beforeRetry);visible(retry,true);
 const cancelPoster=last();cancelPoster.loaded();gate.unmount(retry);cancelPoster.resolve();await flush();
 const retry2=node();gate.mount(retry2,'st-patrick-scenes',0,true);assert.equal(retry2.style.backgroundImage,neutral);gate.unmount(retry2);
 // Twelve distinct decoded posters evict the older entry (bounded LRU).
 reduce(true);
 for(let n=0;n<12;n++){const c=node();gate.mount(c,'new-year-scenes',n,true);visible(c,true);
  const poster=last();await resolve(poster);assert.equal(c.style.backgroundImage,css(posterURL('new-year',n+1)));gate.unmount(c);}
 const evicted=node();gate.mount(evicted,warmFamily,warmRank);assert.equal(evicted.style['--card-back'],neutral);gate.unmount(evicted);
 const hot=node(),beforeHot=requests.length;gate.mount(hot,warmFamily,11,true);assert.equal(hot.style.backgroundImage,css(posterURL('new-year',12)));visible(hot,true);assert.equal(requests.length,beforeHot);gate.unmount(hot);reduce(false);
 console.log('PASS bounded exact decoded static poster warm-remount reuse; native remains visible-only and uncached, failure/cancel and wrong rank stay cold; direct exact poster cross-mode warm, LRU eviction');
 // Exact poster failure must load the original static source before native.
 const directCard=node();gate.mount(directCard,'memorial-scenes',1);visible(directCard,true);
 const direct=last();assert.equal(direct.url,posterURL('memorial',2));direct.errored();
 const original=last();assert.equal(original.url,'deck-art/holidays/memorial/scenes.svg#still2');assert.equal(directCard.style['--card-back'],neutral);
 await resolve(original);const loaded=last();assert(loaded.url.includes('2-game.webp'));assert.equal(directCard.style['--card-back'],css(original.url));
 await resolve(loaded);assert.equal(directCard.style['--card-back'],css(loaded.url)+', '+css(original.url));gate.unmount(directCard);
 // Failed direct source may not share a successful fallback SVG across modes.
 const fallbackCompact=node(),fallbackStart=requests.length;gate.mount(fallbackCompact,'memorial-scenes',1,true);
 assert.equal(fallbackCompact.style.backgroundImage,neutral);assert.equal(requests.length,fallbackStart);
 visible(fallbackCompact,true);assert.equal(last().url,posterURL('memorial',2));last().errored();
 assert.equal(last().url,original.url);assert.equal(fallbackCompact.style.backgroundImage,neutral);
 await resolve(last());assert(last().url.includes('2-thumb.webp'));assert.equal(fallbackCompact.style.backgroundImage,css(original.url));
 gate.unmount(fallbackCompact);

 const doubleFail=node();gate.mount(doubleFail,'labor-scenes',1);visible(doubleFail,true);last().errored();const originalFail=last();originalFail.errored();assert.equal(doubleFail.style['--card-back'],neutral);assert.equal(last(),originalFail);gate.unmount(doubleFail);
 // New Year uses one-based direct image IDs, not the other holiday group shape.
 const newYearFail=node();gate.mount(newYearFail,'new-year-scenes',0,false);visible(newYearFail,true);
 const newYearDirect=last();assert.equal(newYearDirect.url,posterURL('new-year',1));
 await reject(newYearDirect);const yearOriginal=last();assert.equal(yearOriginal.url,'deck-art/holidays/new-year/scenes.svg#still1');
 await resolve(yearOriginal);const yearMotion=last();assert(yearMotion.url.includes('1-game.webp'));assert.equal(newYearFail.style['--card-back'],css(yearOriginal.url));
 await resolve(yearMotion);assert.equal(newYearFail.style['--card-back'],css(yearMotion.url)+', '+css(yearOriginal.url));gate.unmount(newYearFail);
 // Untouched procedural Lighthouse rank and legacy holiday mappings stay unchanged/no preload; Sunrise is now all-native.
 const old=node(),beforeOld=requests.length;gate.mount(old,'rocky-coast-light',12,true);assert.equal(old.style.backgroundImage,css('deck-art/collections/lighthouses-still.svg#r13'));visible(old,true);assert.equal(old.style.backgroundImage,css('deck-art/collections/lighthouses.svg?v=beam2#r13'));assert.equal(requests.length,beforeOld);const outOfRange=node();assert.equal(gate.mount(outOfRange,'bubble-sub',52,true),false);assert.equal(requests.length,beforeOld);
 // The older four localized native pairs now use the same exact decoded poster readiness.
 for(const rank of [4,9,10,11])for(const compact of [false,true]){
  const c=node(),before=requests.length,art=()=>compact?c.style.backgroundImage:c.style['--card-back'];
  const photo=posterURL('thanksgiving',rank),still=css(photo);
  gate.mount(c,'thanksgiving-scenes',rank-1,compact);assert.equal(art(),compact?still:neutral);assert.equal(requests.length,before);
  visible(c,true);if(!compact){const base=last();assert.equal(base.url,photo);base.loaded();assert.equal(art(),neutral);assert.equal(requests.length,before+1);base.resolve();await flush();}else assert.equal(requests.length,before+1);assert.equal(art(),still);
  const media=last(),url='deck-art/holidays/thanksgiving/'+rank+'-'+(compact?'thumb':'game')+'.webp?v='+([4,11].includes(rank)?'rig63-holiday-flame':'rig64-holiday');
  assert.equal(media.url,url);media.loaded();assert.equal(art(),still);media.resolve();await flush();assert.equal(art(),css(url)+', '+still);
  reduce(true);assert.equal(art(),still);reduce(false);assert.equal(art(),css(url)+', '+still);
  visible(c,false);assert.equal(art(),still);gate.unmount(c);
 }

 console.log('PASS scenic readiness: delayed base and native load/decode, exact static photo and tokens, opaque neutral, hide/reduce/error/remount/remove, untouched procedural mapping');
}
// Independent cold-compact -> warm game direction, one fresh gate per rank.
// No hidden native requests; exact direct source and size-specific moving URL.
async function reverseMatrix(){
 for(const family of ['memorial','independence','labor','st-patrick','valentine','easter','new-year','thanksgiving'])for(let rank=1;rank<=13;rank++){
  const rq=[],tr=new Map(),listeners=[],r={matches:false,addEventListener(_,fn){listeners.push(fn)}};
  class ProbeImage extends ControlledImage{constructor(){super();requests.pop();rq.push(this)}}
  const w={FGFrameMotion:{observeVisibility(el,cb){tr.set(el,cb);cb(false);return ()=>tr.delete(el)}}};
  vm.runInNewContext(fs.readFileSync(source,'utf8'),{window:w,document:{hidden:false},Image:ProbeImage,matchMedia:()=>r,Promise});
  const g=w.FGLegacyBackMotion,c=node(),d=node(),poster=posterURL(family,rank),still=css(poster);
  assert(g.mount(c,family+'-scenes',rank-1,true));assert.equal(c.style.backgroundImage,neutral);assert.equal(rq.length,0);
  tr.get(c)(true);const base=rq.at(-1);assert.equal(base.url,poster);base.loaded();assert.equal(c.style.backgroundImage,neutral);
  base.resolve();await flush();assert.equal(c.style.backgroundImage,still);const thumb=rq.at(-1);
  assert(thumb.url.includes('/'+rank+'-thumb.webp'));await resolve(thumb);assert.equal(c.style.backgroundImage,css(thumb.url)+', '+still);g.unmount(c);
  const before=rq.length;assert(g.mount(d,family+'-scenes',rank-1,false));assert.equal(d.style['--card-back'],still);assert.equal(rq.length,before);
  tr.get(d)(true);assert.equal(rq.length,before+1);const game=rq.at(-1);assert(game.url.includes('/'+rank+'-game.webp'));assert.equal(d.style['--card-back'],still);
  await resolve(game);assert.equal(d.style['--card-back'],css(game.url)+', '+still);
  r.matches=true;listeners.forEach(fn=>fn());assert.equal(d.style['--card-back'],still);g.unmount(d);
 }
 console.log('PASS all104 cold compact -> warm game exact direct-only poster reuse, independent native decode, visibility and reduced motion');
}
test().then(reverseMatrix).catch(error=>{console.error(error);process.exitCode=1});
