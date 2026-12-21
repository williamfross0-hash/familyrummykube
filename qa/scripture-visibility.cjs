'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),script=process.argv[2]||path.join(root,'scripture-deck.js'),css=process.argv[3]||path.join(root,'scripture-deck.css');
let io,resize,modal=null;
const listeners={};
class Node {
 constructor(tag,parent=null){this.tagName=tag.toUpperCase();this.parentNode=parent;this.children=[];this.dataset={};this.attrs={};this.className='';this.textContent='';this.width=40;this.height=57;this.style={setProperty(k,v){this[k]=v}};this.classList={add:(v)=>{this.className=(this.className+' '+v).trim()}}}
 get isConnected(){for(let n=this;n;n=n.parentNode)if(n===body)return true;return false}
 append(n){n.parentNode=this;this.children.push(n)}
 prepend(n){n.parentNode=this;this.children.unshift(n)}
 remove(){this.parentNode.children.splice(this.parentNode.children.indexOf(this),1);this.parentNode=null}
 setAttribute(k,v){this.attrs[k]=v}
 querySelector(s){for(const child of this.children){if(child.className.split(' ').includes(s.slice(1)))return child;const r=child.querySelector(s);if(r)return r}return null}
 closest(s){for(let p=this;p;p=p.parentNode){if(s==='#shop-cardbacks-grid'&&p.id==='shop-cardbacks-grid')return p;if(s==='[hidden],[inert]'&&(p.hidden||p.inert))return p}return null}
 contains(target){for(let p=target;p;p=p.parentNode)if(p===this)return true;return false}
 getBoundingClientRect(){return {width:this.width,height:this.height}}
}
const body=new Node('body'),grid=new Node('div');grid.id='shop-cardbacks-grid';body.append(grid);
const shopRow=new Node('div'),name=new Node('span');name.className='font-bold';name.textContent='Biblical Scenes';const swatch=new Node('div');swatch.className='card-back-swatch';shopRow.append(name);shopRow.append(swatch);grid.append(shopRow);
class IO{constructor(cb){this.cb=cb;this.targets=new Set();io=this}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
class RO{constructor(cb){this.cb=cb;this.targets=new Set();resize=this}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
const document={body,hidden:false,getElementById:id=>id===grid.id?grid:null,querySelectorAll:s=>s.startsWith('dialog')&&modal?[modal]:[],createElement:t=>new Node(t),addEventListener:(k,v)=>listeners[k]=v};
const window={},decks=[];
const context=vm.createContext({document,window,console,SHOP_CARD_BACKS:decks,renderShopModal(){},Image:class extends Node{constructor(){super('img')}},matchMedia:()=>({matches:false,addEventListener(){}}),IntersectionObserver:IO,ResizeObserver:RO,performance:{now:()=>0},requestAnimationFrame(){return 1},cancelAnimationFrame(){}});
// Actual app loads scripture before the common gate. Its painters execute later.
vm.runInContext(fs.readFileSync(script,'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'living-set-motion.js'),'utf8'),context);
context.renderShopModal();
const painting=swatch.querySelector('.scripture-painting');assert(painting);assert.equal(painting.style['--light-origin'],'62% 31%');
assert(io.targets.has(painting),'shop Biblical light must register with common visibility gate');
assert.equal(painting.dataset.motionVisible,'false');
function intersect(el,v){io.cb([{target:el,isIntersecting:v,intersectionRatio:v?1:0}])}
intersect(painting,true);assert.equal(painting.dataset.motionVisible,'true');
const preview=new Node('dialog');body.append(preview);modal=preview;window.FGFrameMotion.refreshVisibility();assert.equal(painting.dataset.motionVisible,'false');
const card=new Node('span');preview.append(card);decks[0].paintScene(card,0);const tablePainting=card.querySelector('.scripture-painting');assert(io.targets.has(tablePainting));intersect(tablePainting,true);assert.equal(tablePainting.dataset.motionVisible,'true');assert.equal(tablePainting.closest('#shop-cardbacks-grid'),null);
document.hidden=true;listeners.visibilitychange();assert.equal(tablePainting.dataset.motionVisible,'false');document.hidden=false;listeners.visibilitychange();assert.equal(tablePainting.dataset.motionVisible,'true');
tablePainting.width=0;resize.cb();assert.equal(tablePainting.dataset.motionVisible,'false');tablePainting.width=100;resize.cb();assert.equal(tablePainting.dataset.motionVisible,'true');
card.remove();window.FGFrameMotion.refreshVisibility();assert(!io.targets.has(tablePainting));assert(!resize.targets.has(tablePainting));
modal=null;window.FGFrameMotion.refreshVisibility();assert.equal(painting.dataset.motionVisible,'true');intersect(painting,false);assert.equal(painting.dataset.motionVisible,'false');
let lightCount=0;for(let i=0;i<decks[0].sceneCount;i++){const el=new Node('span');body.append(el);decks[0].paintScene(el,i);const p=el.querySelector('.scripture-painting');const lit=p.className.includes('has-light');assert.equal(io.targets.has(p),lit);if(lit)lightCount++;el.remove();window.FGFrameMotion.refreshVisibility()}
assert.equal(decks[0].sceneCount,13);assert.equal(lightCount,9);
const styles=fs.readFileSync(css,'utf8');assert.match(styles,/prefers-reduced-motion:no-preference/);assert.match(styles,/animation:scripture-light 5s/);assert.match(styles,/#shop-cardbacks-grid\s+\.scripture-painting\.has-light::after\s*\{\s*animation-duration:8\.25s/);assert.match(styles,/data-motion-visible="false"\]::after\s*\{\s*animation-play-state:paused/);
console.log(JSON.stringify({sceneCount:13,lightCount,staticCount:4,gameSeconds:5,thumbSeconds:8.25,thumbRatio:1.65,offscreen:true,modal:true,hiddenDocument:true,zeroArea:true,resume:true,removedCleanup:true}));
console.log('PASS exact scripture painter + shop wrapper + shared observer; compact CSS duration and visibility rules statically matched; no browser or visual PASS');
