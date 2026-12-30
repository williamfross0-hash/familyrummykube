'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const posterURL=(family,n)=>['memorial','independence','labor','st-patrick','valentine','easter','new-year','thanksgiving'].includes(family)?'deck-art/holidays/'+family+'/poster-'+n+'.webp?v=rig129-exact-poster':'deck-art/holidays/'+family+'/scenes.svg#still'+n;
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'equipped-back-review.html'),'utf8');
const sourceURLs=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(sourceURLs,['living-set-motion.js?v=rig125-toast13-native','legacy-back-gate.js?v=rig139-cross-mode-poster','player-backs.js?v=rig57-legacy-poster']);
const inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(inline.length,2);inline.forEach(src=>new vm.Script(src));
assert.doesNotMatch(inline.join('\n'),/\b(localStorage|sessionStorage|indexedDB|fetch|XMLHttpRequest|WebSocket|syncEquippedBack|sendPeerMessage|broadcastState|getPlayerById)\b/);
assert.match(inline[0],/synthetic-public-room/);
assert.match(inline[1],/sceneOffset\(\[gameState\.code,round,zoneKey\]/);
assert.match(inline[1],/paintTableBacks\(screen\)/);
assert.match(inline[1],/FGLegacyBackMotion\.unmount\(card\)/);
assert.match(inline[1],/setFictionalValues/);
assert.match(html,/representative, not an actual gameplay view/);

// Purpose-built small DOM model: executes both inline scripts AND the exact
// three shared source scripts. No browser pixel, network/decode or real game
// claim. Host callbacks, storage and network are deliberately unavailable.
let body,io;const ros=[],listeners={},mediaListeners=[];
const reduced={matches:false,addEventListener(_name,cb){mediaListeners.push(cb)}};
function reduce(value){reduced.matches=value;mediaListeners.forEach(cb=>cb())}
class El{
 constructor(tag,id=''){this.tagName=tag.toUpperCase();this.id=id;this.parentNode=null;this.children=[];this.dataset={};this.attrs={};this.className='';this.textContent='';this.hidden=false;this.inert=false;this.value='';this.style={setProperty(n,v){this[n]=String(v)},getPropertyValue(n){return this[n]||''}}}
 get isConnected(){return this===body||!!this.parentNode?.isConnected}
 get firstElementChild(){return this.children[0]||null}
 append(...nodes){for(const n of nodes){n.remove();this.children.push(n);n.parentNode=this}}
 remove(){if(this.parentNode){const p=this.parentNode;p.children.splice(p.children.indexOf(this),1);this.parentNode=null}}
 replaceChildren(){for(const n of this.children)n.parentNode=null;this.children=[];if(this.tagName==='SELECT')this.value=''}
 add(n){this.append(n);if(!this.value)this.value=n.value}
 setAttribute(n,v){this.attrs[n]=String(v)}
 getAttribute(n){return this.attrs[n]??null}
 get src(){return this.attrs.src||''}
 set src(v){this.attrs.src=String(v)}
 addEventListener(k,cb){(this.events??={})[k]=cb}
 fire(k){this.events?.[k]?.()}
 matches(s){
  const cls=this.className.split(/\s+/);
  if(s==='[hidden],[inert]')return this.hidden||this.inert;
  if(s==='[data-back-owner]')return this.dataset.backOwner!==undefined;
  if(s==='.table-seat-card:not(.tile)')return cls.includes('table-seat-card')&&!cls.includes('tile');
  if(s==='.counted-deck:not(.empty)')return cls.includes('counted-deck')&&!cls.includes('empty');
  if(s==='img[data-native-url]')return this.tagName==='IMG'&&this.dataset.nativeUrl!==undefined;
  if(s==='dialog:modal'||s==='dialog[open]')return false;
  if(s.startsWith('.'))return s.slice(1).split('.').every(c=>cls.includes(c));
  return false;
 }
 closest(s){for(let n=this;n;n=n.parentNode)if(n.matches(s))return n;return null}
 contains(el){for(let n=el;n;n=n.parentNode)if(n===this)return true;return false}
 querySelectorAll(s){
  const selectors=s.split(',');
  const direct=s.startsWith(':scope > ');
  if(direct)return this.children.filter(n=>n.matches(s.slice(9)));
  const out=[];const visit=n=>{for(const c of n.children){if(selectors.some(v=>c.matches(v)))out.push(c);visit(c)}};visit(this);return out;
 }
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 getBoundingClientRect(){const hidden=!!this.closest('[hidden],[inert]');return {width:hidden?0:144,height:hidden?0:202}}
}
class Option extends El{constructor(text,value){super('option');this.textContent=text;this.value=value}}
body=new El('body');const els={};
for(const id of ['collection','rank','zone','count','fixture-table','previous','next','metadata','hide','selection','metadata-result','error','readout','environment']){
 const el=new El(['collection','rank','zone','count'].includes(id)?'select':'div',id);els[id]=el;body.append(el);
}
for(const id of ['local','remote','bot','pile','deck','castle'])els.zone.add(new Option(id,id));
for(const n of ['1','2','3'])els.count.add(new Option(n,n));
class IO{constructor(cb){this.cb=cb;this.targets=new Set();io=this}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
class RO{constructor(cb){this.cb=cb;this.targets=new Set();ros.push(this)}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
class MO{constructor(cb){this.cb=cb}observe(){}}
const document={body,hidden:false,documentElement:body,querySelectorAll:s=>body.querySelectorAll(s),createElement:t=>new El(t),addEventListener:(k,v)=>(listeners[k]||=[]).push(v),getElementById:id=>els[id]};
const window={addEventListener(){}};
const context=vm.createContext({document,window,Option,URLSearchParams,location:{search:'?set=sunrise-final&rank=28&zone=local&count=3'},innerWidth:1024,innerHeight:768,getComputedStyle:()=>({position:'static'}),matchMedia:()=>reduced,IntersectionObserver:IO,ResizeObserver:RO,MutationObserver:MO,Image:class{constructor(){this.naturalWidth=112;this.naturalHeight=112}set src(v){this.url=v;this.onload?.()}removeAttribute(){this.url=null}},console,performance:{now:()=>0},requestAnimationFrame(){return 1},cancelAnimationFrame(){},queueMicrotask});
const evaluate=src=>vm.runInContext(src,context);
evaluate(inline[0]);for(const url of sourceURLs)evaluate(fs.readFileSync(path.join(root,url.split('?')[0]),'utf8'));evaluate(inline[1]);
const groups=JSON.parse(evaluate('JSON.stringify(groups)'));
const final=[28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52];
assert.deepEqual(groups['sunrise-final'].ranks,final);
assert.equal(groups.sunrise.ranks.length,52);assert.deepEqual(groups.sunrise.ranks,Array.from({length:52},(_,i)=>i+1));
assert.equal(groups.sunrise.ranks.filter(n=>n>=28).join(','),final.join(','));
assert.equal(groups.thanksgiving.id,'thanksgiving-scenes');assert.deepEqual(groups.thanksgiving.ranks,[1,2,3,4,5,6,7,8,9,10,11,12,13]);
assert.equal(groups['new-year'].id,'new-year-scenes');assert.deepEqual(groups['new-year'].ranks,[1,2,3,4,5,6,7,8,9,10,11,12,13]);
assert.equal(groups['valentine'].id,'valentine-scenes');assert.deepEqual(groups['valentine'].ranks,[1,2,3,4,5,6,7,8,9,10,11,12,13]);
assert.equal(groups['st-patrick'].id,'st-patrick-scenes');assert.deepEqual(groups['st-patrick'].ranks,[1,2,3,4,5,6,7,8,9,10,11,12,13]);
assert.equal(groups['easter'].id,'easter-scenes');assert.deepEqual(groups['easter'].ranks,[1,2,3,4,5,6,7,8,9,10,11,12,13]);
assert.equal(groups['independence'].id,'independence-scenes');assert.deepEqual(groups['independence'].ranks,[1,2,3,4,5,6,7,8,9,10,11,12,13]);
assert.equal(groups['memorial'].id,'memorial-scenes');assert.deepEqual(groups['memorial'].ranks,[1,2,3,4,5,6,7,8,9,10,11,12,13]);
assert.equal(groups['labor'].id,'labor-scenes');assert.deepEqual(groups['labor'].ranks,[1,2,3,4,5,6,7,8,9,10,11,12,13]);
const cards=()=>els['fixture-table'].querySelectorAll('.fixture-card');
const visibility=on=>io.cb(cards().map(c=>c.querySelector(':scope > .fg-living-back')||c).map(target=>({target,isIntersecting:on,intersectionRatio:on?1:0})));
const refresh=()=>window.FGFrameMotion.refreshVisibility();
const emitDocument=()=>listeners.visibilitychange.forEach(cb=>cb());
const css=u=>'url("'+u+'")';
const movingPhotos=new Set([1,2,6,10,12,14,18,21,22,26,30,31,34,38,40,42,44,46,50,51,52]);
function expected(group,n){
 let still,media;
 if(group.id==='bubble-sub'){
  still=css('deck-art/sunrises/glow.svg#s'+n)+', '+css('deck-art/sunrises/'+String(n).padStart(2,'0')+'.svg?v=water'+(movingPhotos.has(n)?'#still':''));
  media='deck-art/sunrises/sunrise-'+n+'-game.webp?v='+([12,18,22,26,31,34,40,42,44,46].includes(n)?'rig94-sunrise-water-final':(n===7||n===33)?'rig93-sunrise7-33':n===11?'rig92-sunrise11':n>=28?'rig78-sunrise':n>=16?'rig77-sunrise':'rig76-scenes');
 }else if(group.id==='thanksgiving-scenes'){
  still=css(posterURL('thanksgiving',n));
  media='deck-art/holidays/thanksgiving/'+n+'-game.webp?v='+([4,11].includes(n)?'rig63-holiday-flame':[9,10].includes(n)?'rig64-holiday':'rig95-thanksgiving-back');
 }else if(({"independence":[10],"labor":[11],"memorial":[3],"st-patrick":[9]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig121-holiday-back';
 }else if(({"independence":[2],"labor":[2],"memorial":[1],"st-patrick":[11]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig120-holiday-back';
 }else if(({"valentine":[6]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig122-holiday-back';
 }else if(({"labor":[3],"memorial":[2]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig119-holiday-back';
 }else if(({"independence":[7],"labor":[4],"memorial":[11],"st-patrick":[6],"valentine":[1]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig118-holiday-back';
 }else if(({"labor":[9],"memorial":[8,13],"st-patrick":[8],"valentine":[3]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig117-holiday-back';
 }else if(({"independence":[8,11],"labor":[1],"st-patrick":[12],"valentine":[2]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig116-holiday-back';
 }else if(({"easter":[7],"independence":[1],"labor":[10],"valentine":[5]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig115-holiday-back';
 }else if(({"easter":[5],"independence":[5],"valentine":[11]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig114-holiday-back';
 }else if(({"easter":[8],"independence":[3,6],"valentine":[9]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig113-holiday-back';
 }else if(({"independence":[4],"labor":[13],"st-patrick":[7],"valentine":[8]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig112-holiday-back';
 }else if(({"easter":[9],"independence":[13],"labor":[12]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig111-holiday-back';
 }else if(({"independence":[9],"labor":[5],"valentine":[7]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig110-holiday-back';
 }else if(({"easter":[11],"memorial":[9]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig109-holiday-back';
 }else if(({"memorial":[4],"valentine":[13]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig108-holiday-back';
 }else if(({"easter":[3],"st-patrick":[13],"labor":[7]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig107-holiday-back';
 }else if(({"easter":[2],"valentine":[4],"labor":[8]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig106-holiday-back';
 }else if(({"easter":[10],"st-patrick":[4],"memorial":[7],"independence":[12]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig105-holiday-back';
 }else if(({"labor":[6],"st-patrick":[10],"easter":[13]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig104-holiday-back';
 }else if(({"valentine":[10,12],"memorial":[6]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig103-holiday-back';
 }else if(({"memorial":[5,10,12],"independence":[]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig101-holiday-back';
 }else if(({"easter":[6,12],"independence":[],"labor":[]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig99-holiday-back';
 }else if(({"valentine":[],"st-patrick":[1,2,3,5],"easter":[1,4]})[group.id.slice(0,-7)]?.includes(n)){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig98-holiday-back';
 }else if((["new-year","valentine"]).some(id=>group.id===id+'-scenes')){
  const family=group.id.slice(0,-7);
  still=css(posterURL(family,n));media='deck-art/holidays/'+family+'/'+n+'-game.webp?v=rig97-holiday-back';
 }else if(group.id==='christmas-cabins'){
  still=css('deck-art/christmas/cabins/'+n+'.webp');media='deck-art/christmas/cabins/cabins-'+n+'-game.webp?v='+(n<=6?'rig75-scenic':'rig76-scenes');
 }else if(group.id==='catholic-saints'){
  still=css('deck-art/featured/catholic-saints/back-stills.svg?v=halo#r'+n);media='deck-art/featured/catholic-saints/saints-'+n+'-game.webp?v=rig76-scenes';
 }else{
  const theme=group.id==='rocky-coast-light'?'lighthouses':'fireworks';
  still=css('deck-art/collections/'+theme+'-still.svg#r'+n);media='deck-art/collections/'+theme+'-'+n+'-game.webp?v=rig75-scenic';
 }
 return {still,moving:css(media)+', '+still};
}
const art=c=>c.style.getPropertyValue('--card-back');
function scenes(){return cards().map(c=>Number(c.dataset.backScene)+1)}
function assertMapping(group,first,number){
 const want=[];for(let i=0;i<number;i++){const n=(first-1+i)%group.sceneCount+1;if(!group.ranks.includes(n))break;want.push(n)}
 assert.deepEqual(scenes(),want);assert(!els.error.textContent,els.error.textContent);
 for(let i=0;i<want.length;i++){const c=cards()[i];assert.equal(c.dataset.tableBack,group.id);assert.equal(c.dataset.motionVisible,'false');assert.equal(art(c),'linear-gradient(#342417, #342417)');assert(io.targets.has(c));assert(ros[0].targets.has(c));}
 visibility(true);
 for(let i=0;i<want.length;i++){const c=cards()[i];assert.equal(c.dataset.motionVisible,'true');assert.equal(art(c),expected(group,want[i]).moving);}
 const before=cards().map(c=>[c.dataset.rank,c.dataset.suit,art(c)]);els.metadata.onclick();
 assert.match(els['metadata-result'].textContent,/unchanged/);assert.equal(cards().length,want.length);
 cards().forEach((c,i)=>{assert.notDeepEqual([c.dataset.rank,c.dataset.suit],before[i].slice(0,2));assert.equal(art(c),before[i][2]);assert.equal(Number(c.dataset.backScene)+1,want[i]);});
 return want.length;
}
let cases=0,mounted=0;
for(const key of ['sunrise','cabins','saints','lighthouse','fireworks','sunrise-final','thanksgiving','new-year','valentine','st-patrick','easter','independence','labor','memorial']){
 els.collection.value=key;els.collection.onchange();const group=groups[key];
 for(const mode of ['local','remote','bot','pile','deck','castle']){
  els.zone.value=mode;
  for(const first of group.ranks){
   const previous=cards();
   els.rank.value=String(first);els.count.value='3';els.rank.onchange();
   previous.forEach(c=>{assert(!io.targets.has(c));assert(!ros[0].targets.has(c));});
   mounted+=assertMapping(group,first,3);cases++;
  }
 }
}
assert.equal(cases,1392);
// Same actual painter and studio native wrapper used by the ordinary runtime.
const studioRanks={toast:[1,2,5,6,8,9,10,11,13],post:[1,2,5,6,7,9,10,11,13]};
let studioCases=0,studioMounted=0;
for(const [family,ranks] of Object.entries(studioRanks)){
 assert.deepEqual(groups[family].ranks,ranks);assert.equal(groups[family].id,'studio-'+family);
 els.collection.value=family;els.collection.onchange();
 for(const mode of ['local','remote','bot','pile','deck','castle']){
  els.zone.value=mode;
  for(const first of ranks){
   const old=cards().map(c=>c.querySelector(':scope > .fg-living-back')).filter(Boolean);
   els.rank.value=String(first);els.count.value='3';els.rank.onchange();
   old.forEach(im=>{assert(!io.targets.has(im));assert(!ros[0].targets.has(im));});
   const want=[];for(let i=0;i<3;i++){const n=(first-1+i)%13+1;if(!ranks.includes(n))break;want.push(n)}
   assert.deepEqual(scenes(),want);assert(!els.error.textContent);
   const children=cards().map(c=>c.querySelector(':scope > .fg-living-back'));
   for(let i=0;i<want.length;i++){
    const n=want[i],im=children[i],still=n===5&&family==='toast'||n===13&&family==='toast'?'deck-art/studio/toast/b'+n+'.webp':'living-actions/stills/'+family+'-back-'+n+'.webp';
    assert.equal(art(cards()[i]),css('deck-art/studio/'+family+'/b'+n+'.webp'));
    assert.equal(im.dataset.frameAsset,family+'-back-'+n);assert.equal(im.src,still);assert.equal(im.dataset.motionVisible,'false');assert(io.targets.has(im));
   }
   visibility(true);
   for(let i=0;i<want.length;i++){
    const n=want[i],im=children[i],token=family==='toast'&&n===13?'rig125-toast13-gaze':family==='toast'&&n===5?'rig123-toast-gaze':'rig49';
    assert.equal(im.dataset.motionVisible,'true');assert.equal(im.src,'living-actions/native/'+family+'-back-'+n+'-game.webp?v='+token);
   }
   const before=children.map(im=>im.src);els.metadata.onclick();assert.match(els['metadata-result'].textContent,/unchanged/);assert.deepEqual(children.map(im=>im.src),before);
   els.hide.onchange({currentTarget:{checked:true}});refresh();children.forEach(im=>{assert.equal(im.dataset.motionVisible,'false');assert.equal(im.src,im.dataset.nativeStill)});
   els.hide.onchange({currentTarget:{checked:false}});refresh();assert.deepEqual(children.map(im=>im.src),before);
   reduce(true);children.forEach(im=>assert.equal(im.src,im.dataset.nativeStill));reduce(false);assert.deepEqual(children.map(im=>im.src),before);
   studioMounted+=want.length;studioCases++;
  }
 }
}
assert.equal(studioCases,108);console.log('PASS studio native wrapper '+studioCases+' rank/zone cases '+studioMounted+' mounts, exact art/src, metadata, visibility, reduced and observer cleanup');
// Actual shared child native error preserves rank-specific static fallback.
els.collection.value='toast';els.collection.onchange();els.zone.value='local';els.rank.value='13';els.count.value='1';els.rank.onchange();
visibility(true);const failedChild=cards()[0].querySelector(':scope > .fg-living-back');assert.equal(failedChild.src,'living-actions/native/toast-back-13-game.webp?v=rig125-toast13-gaze');
failedChild.fire('error');assert.equal(failedChild.src,'deck-art/studio/toast/b13.webp');assert.equal(failedChild.dataset.nativeFailed,'true');
els.hide.onchange({currentTarget:{checked:true}});refresh();els.hide.onchange({currentTarget:{checked:false}});refresh();
assert.equal(failedChild.src,'deck-art/studio/toast/b13.webp');
els.rank.onchange();visibility(true);assert(!io.targets.has(failedChild));assert.equal(cards()[0].querySelector(':scope > .fg-living-back').src,'living-actions/native/toast-back-13-game.webp?v=rig125-toast13-gaze');
// Distinguish the local/remote/host-fallback owner paths, not just same art.
els.collection.value='sunrise-final';els.collection.onchange();els.rank.value='28';els.count.value='1';
els.zone.value='remote';els.zone.onchange();assert.equal(cards()[0].dataset.tableBack,'bubble-sub');
evaluate("gameState.players[1].cardBackId='christmas-cabins'; paintTableBacks(screen)");
assert.equal(cards()[0].dataset.tableBack,'christmas-cabins');
els.zone.value='bot';els.zone.onchange();assert.equal(cards()[0].dataset.tableBack,'bubble-sub');
assert.equal(evaluate('gameState.players[2].cardBackId'),'crosshatch');
els.zone.value='local';els.zone.onchange();assert.equal(cards()[0].dataset.tableBack,'bubble-sub');
visibility(true);const card=cards()[0],spec=expected(groups['sunrise-final'],28);
assert.equal(art(card),spec.moving);
els.hide.onchange({currentTarget:{checked:true}});refresh();assert.equal(art(card),spec.still);assert.equal(card.dataset.motionVisible,'false');
els.hide.onchange({currentTarget:{checked:false}});refresh();assert.equal(art(card),spec.moving);
document.hidden=true;emitDocument();assert.equal(art(card),spec.still);document.hidden=false;emitDocument();assert.equal(art(card),spec.moving);
reduce(true);assert.equal(art(card),spec.still);reduce(false);assert.equal(art(card),spec.moving);
visibility(false);assert.equal(art(card),spec.still);visibility(true);assert.equal(art(card),spec.moving);
// Force remount with different fictional hidden values, preserving public seed.
const beforeRound=evaluate('gameState.roundNumber');const beforeCard=card;els.metadata.onclick();els.rank.onchange();
assert.equal(evaluate('gameState.roundNumber'),beforeRound);assert.deepEqual(scenes(),[28]);assert(!io.targets.has(beforeCard));
const finalCards=cards();evaluate('clear()');assert.equal(cards().length,0);assert.equal(io.targets.size,0);assert.equal(ros[0].targets.size,0);
for(const c of finalCards)assert(!io.targets.has(c));
// No host/network/stored-user credentials were given to the VM.
assert.equal(evaluate('typeof localStorage'),'undefined');assert.equal(evaluate('typeof sendPeerMessage'),'undefined');assert.equal(evaluate('typeof broadcastState'),'undefined');
console.log('PASS actual equipped fixture inline scripts + shared painter/gate in deterministic DOM: '+cases+' collection/eligible rank/zone cases, '+mounted+' mounted card mappings, fictional hidden metadata independence, owner selection/host bot fallback, visibility/reduced and observer cleanup. No live game or browser pixels claimed.');
