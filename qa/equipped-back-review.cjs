'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'equipped-back-review.html'),'utf8');
const sourceURLs=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(sourceURLs,['living-set-motion.js?v=rig92-holiday-repairs','legacy-back-gate.js?v=rig92-sunrise-ready','player-backs.js?v=rig57-legacy-poster']);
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
 matches(s){
  const cls=this.className.split(/\s+/);
  if(s==='[hidden],[inert]')return this.hidden||this.inert;
  if(s==='[data-back-owner]')return this.dataset.backOwner!==undefined;
  if(s==='.table-seat-card:not(.tile)')return cls.includes('table-seat-card')&&!cls.includes('tile');
  if(s==='.counted-deck:not(.empty)')return cls.includes('counted-deck')&&!cls.includes('empty');
  if(s==='dialog:modal'||s==='dialog[open]'||s==='img[data-native-url]')return false;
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
const context=vm.createContext({document,window,Option,URLSearchParams,location:{search:'?set=sunrise-final&rank=28&zone=local&count=3'},innerWidth:1024,innerHeight:768,matchMedia:()=>reduced,IntersectionObserver:IO,ResizeObserver:RO,MutationObserver:MO,Image:class{constructor(){this.naturalWidth=112;this.naturalHeight=112}set src(v){this.url=v;this.onload?.()}removeAttribute(){this.url=null}},console,performance:{now:()=>0},requestAnimationFrame(){return 1},cancelAnimationFrame(){},queueMicrotask});
const evaluate=src=>vm.runInContext(src,context);
evaluate(inline[0]);for(const url of sourceURLs)evaluate(fs.readFileSync(path.join(root,url.split('?')[0]),'utf8'));evaluate(inline[1]);
const groups=JSON.parse(evaluate('JSON.stringify(groups)'));
const final=[28,29,30,32,35,36,37,38,39,41,43,45,47,48,49,50,51,52];
assert.deepEqual(groups['sunrise-final'].ranks,final);
assert.equal(groups.sunrise.ranks.length,40);assert(groups.sunrise.ranks.includes(11));
assert.equal(groups.sunrise.ranks.filter(n=>n>=28).join(','),final.join(','));
const cards=()=>els['fixture-table'].querySelectorAll('.fixture-card');
const visibility=on=>io.cb(cards().map(target=>({target,isIntersecting:on,intersectionRatio:on?1:0})));
const refresh=()=>window.FGFrameMotion.refreshVisibility();
const emitDocument=()=>listeners.visibilitychange.forEach(cb=>cb());
const css=u=>'url("'+u+'")';
const movingPhotos=new Set([1,2,6,10,12,14,18,21,22,26,30,31,34,38,40,42,44,46,50,51,52]);
function expected(group,n){
 let still,media;
 if(group.id==='bubble-sub'){
  still=css('deck-art/sunrises/glow.svg#s'+n)+', '+css('deck-art/sunrises/'+String(n).padStart(2,'0')+'.svg?v=water'+(movingPhotos.has(n)?'#still':''));
  media='deck-art/sunrises/sunrise-'+n+'-game.webp?v='+(n===11?'rig92-sunrise11':n>=28?'rig78-sunrise':n>=16?'rig77-sunrise':'rig76-scenes');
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
for(const key of ['sunrise','cabins','saints','lighthouse','fireworks','sunrise-final']){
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
assert.equal(cases,654);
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
