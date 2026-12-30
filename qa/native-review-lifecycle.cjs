'use strict';
// Independent contract fixture. Fake DOM and manually settled native/image events;
// not browser pixels or transport/decode verification. No profile, storage or network.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=process.argv[2]||path.join(__dirname,'..','native-motion-review.html');
const runtime=process.argv[3]||path.join(__dirname,'..','living-set-motion.js');
const html=fs.readFileSync(source,'utf8');const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(s=>s.trim());
let body,io;const listeners={},mediaListeners=new Set(),ros=[],mos=[],imageRequests=[],failures=[];
const media={matches:false,addEventListener(k,cb){mediaListeners.add(cb)},removeEventListener(k,cb){mediaListeners.delete(cb)}};
const run=(name,fn)=>{try{fn();console.log('PASS',name)}catch(e){failures.push(name);console.log('FAIL',name,':',e.message)}};
class El{
 constructor(tag,id=''){this.tagName=tag.toUpperCase();this.id=id;this.parentNode=null;this.children=[];this.dataset={};this.attrs={};this.className='';this.classList={add(){}};this.textContent='';this.hidden=false;this.inert=false;this.checked=false;this.value='';this.listeners={};this.style={setProperty(k,v){this[k]=String(v)},getPropertyValue(k){return this[k]||''}};this.complete=false;this.naturalWidth=0;this.naturalHeight=0;}
 get isConnected(){return this===body||!!this.parentNode?.isConnected}
 get options(){return this.children}
 get firstElementChild(){return this.children[0]||null}
 append(...nodes){for(const n of nodes){n.remove();this.children.push(n);n.parentNode=this}}
 appendChild(n){this.append(n);return n}
 remove(){if(this.parentNode){const p=this.parentNode;p.children.splice(p.children.indexOf(this),1);this.parentNode=null}}
 replaceChildren(...nodes){for(const n of this.children)n.parentNode=null;this.children=[];if(this.tagName==='SELECT')this.value='';this.append(...nodes);if(this.tagName==='SELECT'&&nodes.length)this.value=nodes[0].value}
 replaceChild(n,o){const i=this.children.indexOf(o);if(i<0)throw Error('not child');n.remove();o.parentNode=null;n.parentNode=this;this.children.splice(i,1,n);return o;}
 replaceWith(n){this.parentNode?.replaceChild(n,this)}
 add(n){this.append(n);if(this.children.length===1)this.value=n.value;}
 setAttribute(n,v){if(n==='src'){this.src=v;return}this.attrs[n]=String(v)}
 getAttribute(n){return this.attrs[n]??null}
 hasAttribute(n){return n in this.attrs}
 removeAttribute(n){delete this.attrs[n]}
 get src(){return this.attrs.src||''}
 get currentSrc(){return this.attrs.src?new URL(this.attrs.src,'https://example.test/familygamesadv/').href:''}
 set src(v){this.attrs.src=String(v);this.complete=false;this.naturalWidth=0;if(v)imageRequests.push({el:this,src:String(v)})}
 addEventListener(k,cb,options){(this.listeners[k]||=[]).push({cb,once:!!options?.once})}
 removeEventListener(k,cb){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x.cb!==cb)}
 fire(k){if(k==='load'){this.complete=true;this.naturalWidth=112;this.naturalHeight=112}else if(k==='error'){this.complete=true;this.naturalWidth=0}this['on'+k]?.({type:k,target:this});for(const x of [...(this.listeners[k]||[])]){x.cb({type:k,target:this});if(x.once)this.removeEventListener(k,x.cb)}}
 decode(){return this.complete&&this.naturalWidth?Promise.resolve():new Promise((resolve,reject)=>{this.addEventListener('load',resolve,{once:true});this.addEventListener('error',reject,{once:true})});}
 matches(s){
  if(s.includes(','))return s.split(',').some(x=>this.matches(x));
  if(s.startsWith('#'))return this.id===s.slice(1);
  if(s.startsWith('.'))return s.slice(1).split('.').every(c=>this.className.split(/\s+/).includes(c));
  if(s==='[hidden]')return this.hidden;if(s==='[inert]')return this.inert;
  if(s==='dialog:modal'||s==='dialog[open]')return this.tagName==='DIALOG'&&this.open;
  if(s==='img[data-native-url]')return this.tagName==='IMG'&&this.dataset.nativeUrl!==undefined;
  if(s==='img')return this.tagName==='IMG';return false;
 }
 closest(s){for(let n=this;n;n=n.parentNode)if(n.matches(s))return n;return null}
 contains(el){for(let n=el;n;n=n.parentNode)if(n===this)return true;return false}
 querySelectorAll(s){const out=[];const visit=n=>{for(const c of n.children){if(c.matches(s))out.push(c);visit(c)}};visit(this);return out;}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 getBoundingClientRect(){const hidden=!!this.closest('[hidden],[inert]');return {width:hidden?0:75,height:hidden?0:75}}
 animate(){return {currentTime:0,paused:true,play(){this.paused=false},pause(){this.paused=true},cancel(){this.cancelled=true}}}
}
class Option extends El{constructor(text,value){super('option');this.textContent=text;this.value=value}}
class IO{constructor(cb){this.cb=cb;this.targets=new Set();io=this}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
class RO{constructor(cb){this.cb=cb;this.targets=new Set();ros.push(this)}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}disconnect(){this.targets.clear()}}
class MO{constructor(cb){this.cb=cb;mos.push(this)}observe(target,options){this.target=target;this.options=options}disconnect(){this.disconnected=true}}
body=new El('body');const els={};for(const id of ['set','asset','compact','gallery']){const el=new El(['set','asset'].includes(id)?'select':'div',id);els[id]=el;body.append(el)}
const document={body,baseURI:'https://example.test/familygamesadv/',hidden:false,documentElement:body,querySelector:s=>body.querySelector(s),querySelectorAll:s=>body.querySelectorAll(s),createElement:t=>new El(t),addEventListener:(k,v)=>(listeners[k]||=[]).push(v),getElementById:id=>body.querySelector('#'+id)};
const window={addEventListener(){}};
const context=vm.createContext({document,window,Option,URL,URLSearchParams,location:{search:'?set=opal&asset=opal-3&compact&size=75'},innerWidth:1024,innerHeight:768,matchMedia:()=>media,IntersectionObserver:IO,ResizeObserver:RO,MutationObserver:MO,Image:class extends El{constructor(){super('img')}},console,performance:{now:()=>0},requestAnimationFrame(){return 1},cancelAnimationFrame(){},queueMicrotask,setTimeout,clearTimeout});
const evaluate=src=>vm.runInContext(src,context);evaluate(fs.readFileSync(runtime,'utf8'));context.FGFrameMotion=window.FGFrameMotion;for(const s of inline)evaluate(s);
const image=()=>els.gallery.querySelectorAll('img').find(x=>x.dataset.frameAsset)||els.gallery.querySelector('img');
const visibility=on=>io.cb([...io.targets].map(target=>({target,isIntersecting:on,intersectionRatio:on?1:0})));
const refresh=()=>window.FGFrameMotion.refreshVisibility();
const still=(n)=>'living-actions/stills/opal-'+n+'.webp';
const native=(n,tempo='thumb')=>'living-actions/native/opal-'+n+'-'+tempo+'.webp?v=rig49';
const rank=n=>{els.asset.value='opal-'+n;els.asset.onchange();refresh()};
const src=()=>image()?.getAttribute('src');
const setReduce=v=>{media.matches=v;for(const cb of [...mediaListeners])cb({matches:v})};
const settle=async()=>{for(let i=0;i<5;i++){const requests=imageRequests.splice(0);for(const r of requests){if(r.el.src===r.src&&!r.el.complete)r.el.fire('load')}await Promise.resolve();}};
(async()=>{
 run('initial intersection pending has exact authoritative poster',()=>assert.equal(src(),still(3)));
 run('initial pending IO does not request moving native',()=>assert(!imageRequests.some(r=>r.src.includes('/native/'))));
 await settle();visibility(true);await settle();run('visible compact uses exact native mapping and timing',()=>{assert.equal(src(),native(3));assert.equal(image().dataset.frameCount,'16');assert.equal(image().dataset.cycleMs,'2912')});
 visibility(false);await settle();run('offscreen restored exact poster (not empty/alt)',()=>assert.equal(src(),still(3)));
 visibility(true);await settle();document.hidden=true;refresh();await settle();run('hidden document uses exact poster',()=>assert.equal(src(),still(3)));document.hidden=false;refresh();await settle();
 setReduce(true);await settle();run('reduced motion uses exact poster',()=>assert.equal(src(),still(3)));setReduce(false);await settle();
 let previous=image(),previousPoster=previous.parentNode.children[1],previousObserver=mos.find(m=>m.target===previous);rank(8);const next=image();await settle();run('rapid rank remount removes old node, retains new poster before IO',()=>{assert(!previous.isConnected);assert.notEqual(previous,next);assert.equal(src(),still(8))});
 run('old detached element removed from shared IO',()=>assert(!io.targets.has(previous)));
 run('diagnostic redraw explicitly cleans prior observer and image handlers',()=>{assert(previousObserver?.disconnected);assert.equal(previous.onload,null);assert.equal(previous.onerror,null);assert.equal(previousPoster.onload,null);assert.equal(previousPoster.onerror,null);assert.equal(mos.filter(m=>m.options?.attributeOldValue&&!m.disconnected).length,1)});previous.fire('error');await settle();run('detached stale event does not corrupt replacement poster',()=>assert.equal(src(),still(8)));
 visibility(true);await settle();run('replacement visible native rank 8',()=>assert.equal(src(),native(8)));image().fire('error');await settle();run('native error restores same rank exact poster',()=>assert.equal(src(),still(8)));
 els.compact.checked=false;els.compact.onchange();refresh();await settle();run('game tempo switch begins with same exact poster',()=>assert.equal(src(),still(8)));visibility(true);await settle();run('game tempo switch selects native game and exact timing',()=>{assert.equal(src(),native(8,'game'));assert.equal(image().dataset.cycleMs,'1520')});
 const selectRank=(group,rank)=>{els.set.value=group;els.set.onchange();els.asset.value=rank;els.asset.onchange();refresh()};
 els.compact.checked=true;selectRank('frog-back','frog-back-9');await settle();
 run('back rank9 exact revised poster and portrait fit',()=>{assert.equal(src(),'living-actions/stills/frog-back-9.webp?v=rig64-repairs');assert.equal(image().style.objectFit,'cover')});
 visibility(true);await settle();run('back rank9 exact revised compact sequence',()=>{assert.equal(src(),'living-actions/native/frog-back-9-thumb.webp?v=rig64-repairs');assert.equal(image().dataset.cycleMs,'3345')});
 visibility(false);await settle();run('back rank9 hidden exact revised still',()=>assert.equal(src(),'living-actions/stills/frog-back-9.webp?v=rig64-repairs'));
 selectRank('toast-back','toast-back-5');await settle();
 run('Toast5 exact original poster and portrait fit',()=>{assert.equal(src(),'deck-art/studio/toast/b5.webp');assert.equal(image().style.objectFit,'cover')});
 visibility(true);await settle();run('Toast5 exact scoped compact gaze native',()=>{assert.equal(src(),'living-actions/native/toast-back-5-thumb.webp?v=rig123-toast-gaze');assert.equal(image().dataset.frameCount,'48');assert.equal(image().dataset.cycleMs,'7920')});
 visibility(false);await settle();run('Toast5 hidden exact original still',()=>assert.equal(src(),'deck-art/studio/toast/b5.webp'));
 selectRank('toast-back','toast-back-13');await settle();
 run('Toast13 exact original poster and portrait fit',()=>{assert.equal(src(),'deck-art/studio/toast/b13.webp');assert.equal(image().style.objectFit,'cover')});
 visibility(true);await settle();run('Toast13 exact scoped compact gaze native',()=>{assert.equal(src(),'living-actions/native/toast-back-13-thumb.webp?v=rig125-toast13-gaze');assert.equal(image().dataset.frameCount,'48');assert.equal(image().dataset.cycleMs,'7920')});
 visibility(false);await settle();run('Toast13 hidden exact original still',()=>assert.equal(src(),'deck-art/studio/toast/b13.webp'));
 visibility(true);await settle();image().fire('error');await settle();run('Toast13 failure exact original still',()=>assert.equal(src(),'deck-art/studio/toast/b13.webp'));
 selectRank('holiday-labor-clubs','holiday-labor-clubs-3');await settle();
 run('Labor C3 exact original SVG poster',()=>assert.equal(src(),'deck-art/holidays/labor/clubs.svg#r3'));
 visibility(true);await settle();run('Labor C3 exact scoped outer digit native',()=>{assert.equal(src(),'living-actions/native/holiday-labor-clubs-3-thumb.webp?v=rig123-labor-glove');assert.equal(image().dataset.cycleMs,'4176')});
 image().fire('error');await settle();run('Labor C3 failure uses exact original SVG',()=>assert.equal(src(),'deck-art/holidays/labor/clubs.svg#r3'));
 selectRank('holiday-thanksgiving-diamonds','holiday-thanksgiving-diamonds-1');await settle();
 run('holiday D1 exact SVG rank fragment retained before IO',()=>assert.equal(src(),'deck-art/holidays/thanksgiving/diamonds.svg#r1'));
 visibility(true);await settle();run('holiday D1 exact scoped compact revision/timing',()=>{assert.equal(src(),'living-actions/native/holiday-thanksgiving-diamonds-1-thumb.webp?v=rig74-holiday');assert.equal(image().dataset.cycleMs,'4176')});
 image().fire('error');await settle();run('holiday D1 native error restores same holiday/suit/rank',()=>assert.equal(src(),'deck-art/holidays/thanksgiving/diamonds.svg#r1'));
 selectRank('koi','koi-4');await settle();
 run('Koi4 preserves isolated scene and exact actor/lotus posters',()=>{const box=els.gallery.querySelector('.fg-koi-scene');assert(box);assert.equal(src(),'living-actions/stills/koi-4.webp?v=rig60-koi');assert.equal(box.querySelector('.fg-koi-lotus').src,'living-actions/stills/koi-4-lotus.webp?v=rig60-koi')});
 visibility(true);await settle();run('Koi4 exact compact pose tempo and independent route',()=>{assert.equal(src(),'living-actions/native/koi-4-thumb.webp?v=rig60-koi');assert.equal(image().dataset.cycleMs,'1875');assert.equal(image().dataset.routeDuration,'5643')});
 const koiBox=els.gallery.querySelector('.fg-koi-scene');const koiActor=image();const mediaBefore=mediaListeners.size;selectRank('opal','opal-3');await settle();
 run('Koi remount cleans box and actor visibility tracks',()=>{assert(!io.targets.has(koiBox));assert(!io.targets.has(koiActor));assert(mediaListeners.size<mediaBefore)});
 console.log(`${failures.length} failures; fake DOM contract fixture only; ${path.basename(source)}`);if(failures.length)process.exitCode=1;
 const child=require('node:child_process').spawnSync(process.execPath,[path.join(__dirname,'native-review-readiness.cjs'),source],{stdio:'inherit'});
 if(child.error||child.status!==0)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=2});
