// Exact shop wrapper + real FGCurious mount + real FGFrameMotion gate;
// deterministic lightweight DOM and atlas decode, no browser pixel claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),shop=process.argv[2]||path.join(root,'shop-preview.js');
let io,now=0,next=1;const raf=new Map(),images=[],calls=[];
class El{
  constructor(tag,id=''){this.tagName=tag.toUpperCase();this.id=id;this.children=[];this.parentNode=null;this.attrs={};this.dataset={};this.style={setProperty(n,v){this[n]=v}};this.className='';this.classList={add:n=>{if(!this.className.split(' ').includes(n))this.className+=' '+n;},toggle(){}}}
  get isConnected(){return this===body||!!this.parentNode?.isConnected}
  get lastElementChild(){return this.children.at(-1)||null}
  append(...nodes){for(const n of nodes){n.remove();this.children.push(n);n.parentNode=this}}
  after(n){this.parentNode?.append(n)}
  remove(){const p=this.parentNode;if(p)p.children.splice(p.children.indexOf(this),1);this.parentNode=null}
  replaceWith(n){const p=this.parentNode;if(!p)return;const index=p.children.indexOf(this);p.children[index]=n;n.parentNode=p;this.parentNode=null}
  replaceChildren(){for(const n of this.children)n.parentNode=null;this.children=[]}
  set innerHTML(_){for(const k of ['section','footer','h2','[role=status]','[data-prev]','[data-next]','[data-flip]','[data-close]']){const n=new El('div');n.selector=k;this.append(n)}}
  setAttribute(n,v){this.attrs[n]=String(v)}getAttribute(n){return n==='class'?this.className:n==='style'?null:(this.attrs[n]??null)}
  querySelector(s){const direct=s.startsWith(':scope > ');const selector=s.replace(':scope > ','');const match=n=>n.selector===selector||(selector[0]==='.'&&n.className.split(' ').includes(selector.slice(1)));for(const n of this.children){if(match(n))return n;if(!direct){const r=n.querySelector(s);if(r)return r}}return null}
  closest(s){if(s[0]!=='#')return null;for(let n=this;n;n=n.parentNode)if('#'+n.id===s)return n;return null}
  addEventListener(){}
  getBoundingClientRect(){return {width:100,height:140}}
  getContext(kind){if(kind!=='2d')return null;return {clearRect(){},save(){},restore(){},translate(){},scale(){},drawImage(...a){calls.push(a)}}}
}
const body=new El('body');const grids={};for(const id of ['shop-themes-grid','shop-tiles-grid','shop-cardbacks-grid','shop-cardfaces-grid']){grids[id]=new El('div',id);body.append(grids[id])}
const backs=[{id:'mythic-dragon',name:'Mythic Dragons',paintScene(){}},{id:'ordinary',name:'Other'}];
let swatch,ordinary;
function previous(){const grid=grids['shop-cardbacks-grid'];grid.replaceChildren();for(const item of backs){const row=new El('div'),s=new El('span'),buy=new El('button');s.className='card-back-swatch';s.style.backgroundImage=item.id==='mythic-dragon'?'url("deck-art/dragons/A-fire.svg")':'url("other.webp")';row.append(s,buy);grid.append(row);if(item.id==='mythic-dragon'){swatch=s;row.dataset.rank='K';row.dataset.suit='♠'}else ordinary=s}}
const wallet=Object.freeze({ownedCardBacks:Object.freeze([])});
class IO{constructor(cb){this.cb=cb;this.targets=new Set();io=this;}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
class Atlas{
  constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;images.push(this);this.events={}}
  set src(v){this.url=v}get src(){return this.url}
  addEventListener(n,f){this.events[n]=f}
  decode(){this.complete=true;this.naturalWidth=1344;this.naturalHeight=192;this.events.load?.()}
}
const window={},document={body,hidden:false,querySelectorAll:()=>[],createElement:t=>new El(t),addEventListener(){}};
const M=Object.create(Math);M.random=()=>.9;
const context=vm.createContext({window,document,SHOP_CARD_BACKS:backs,SHOP_CARD_FACES:[],SHOP_THEMES:[],SHOP_TILES:[],wallet,renderShopModal:previous,$:id=>grids[id],cardElement:(parent,tag)=>{const e=new El(tag);parent.append(e);return e},Image:Atlas,IntersectionObserver:IO,matchMedia:()=>({matches:false,addEventListener(){}}),console,Math:M,performance:{now:()=>now},requestAnimationFrame:f=>{const i=next++;raf.set(i,f);return i},cancelAnimationFrame:i=>raf.delete(i)});
for(const file of ['curious-portraits.js','living-set-motion.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context);
vm.runInContext(fs.readFileSync(shop,'utf8'),context);
context.renderShopModal();
assert.equal(images.length,1,'actual wrapper must request a dragon atlas for compact swatch');
assert.equal(images[0].src,'deck-art/curious/dragon-A.webp?v=curious2','must use public A scene, not hidden card rank/suit');
assert.equal(swatch.style.backgroundImage,'url("deck-art/dragons/A-fire.svg")','keep original fallback before successful atlas decode');
assert.equal(swatch.querySelector('.fg-curious-back').tagName,'SPAN');
assert.equal(ordinary.style.backgroundImage,'url("other.webp")');assert.equal(ordinary.children.length,0);
images[0].decode();const canvas=swatch.querySelector('.fg-curious-back');assert.equal(canvas.tagName,'CANVAS');
assert.equal(canvas.attrs['aria-label'],'Mythic Dragons card back');assert.equal(canvas.dataset.motion,'curious');
assert.equal(swatch.style.backgroundImage,'radial-gradient(ellipse,#604630,#281c14)');
assert.equal(canvas.dataset.lookFrame,'3');assert.equal(canvas.dataset.motionVisible,'false');assert.equal(calls.length,1);
function intersect(el,value){io.cb([{target:el,isIntersecting:value,intersectionRatio:value?1:0}])}
function frame(t){now=t;const work=[...raf.values()];raf.clear();for(const f of work)f(t)}
intersect(canvas,true);let firstTurn=null,firstChange=null;
for(let t=10;t<=6500;t+=10){frame(t);if(canvas.dataset.lookPhase==='turn'&&firstTurn===null)firstTurn=t;if(canvas.dataset.lookFrame!=='3'&&firstChange===null)firstChange=t}
assert(Math.abs(firstTurn-5280)<60,'compact back must use 1.65x slower deterministic tempo');assert(Math.abs(firstChange-5570)<60);
assert.equal(canvas.dataset.motionVisible,'true');
intersect(canvas,false);const count=calls.length;for(let t=6510;t<=6700;t+=10)frame(t);assert.equal(calls.length,count);
intersect(canvas,true);assert.equal(canvas.dataset.motionVisible,'true');swatch.remove();window.FGFrameMotion.refreshVisibility();assert(!io.targets.has(canvas));assert.equal(canvas.dataset.motionVisible,'false');
assert.deepEqual(wallet.ownedCardBacks,[]);
console.log(JSON.stringify({atlas:images[0].src,firstTurn,firstChange,visibleFrames:count,publicScene:'A',fallbackKeptUntilDecode:true,offscreenPause:true,cleanup:true}));
console.log('PASS exact shop wrapper, actual curious mount/shared gate, public A, delayed fallback, compact tempo, offscreen and removal, no owned/equip changes');
