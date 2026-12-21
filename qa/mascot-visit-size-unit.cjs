// Deterministic isolated choreography/size regression. Browser visual tests
// remain a separate acceptance step.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const script=fs.readFileSync(path.resolve(__dirname,'../mascot-pokes.js'),'utf8');
function harness(){
  let now=0,n=0;const timers=new Map(),rafs=new Map();
  class Element{
    constructor(tag='span'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={};this.className='';this.parent=null;this.hidden=false;this.attrs={};this._text='';this.animations=[];}
    get isConnected(){return !!this.parent||this===doc.body;}
    get classList(){const el=this;return {add(...cs){el.className=[...new Set([...el.className.split(/\s+/),...cs])].filter(Boolean).join(' ');},remove(...cs){el.className=el.className.split(/\s+/).filter(c=>!cs.includes(c)).join(' ');},contains(c){return el.className.split(/\s+/).includes(c);}};}
    append(...els){for(const el of els){el.parent=this;this.children.push(el);}}
    prepend(el){el.parent=this;this.children.unshift(el);}
    remove(){if(this.parent){this.parent.children=this.parent.children.filter(e=>e!==this);this.parent=null;}}
    replaceChildren(...els){for(const el of this.children)el.parent=null;this.children=[];this.append(...els);}
    get childElementCount(){return this.children.length;}
    set textContent(s){this._text=s;}get textContent(){return this._text;}
    setAttribute(k,v){this.attrs[k]=v;}getAttribute(k){return k==='src'?this.src:this.attrs[k]??null;}
    contains(el){return el===this||this.children.some(e=>e.contains(el));}
    querySelectorAll(sel){const hits=[];const pred=sel.startsWith('.')?el=>el.classList.contains(sel.slice(1)):el=>el.tagName===sel.toUpperCase();for(const el of this.children){if(pred(el))hits.push(el);hits.push(...el.querySelectorAll(sel));}return hits;}
    querySelector(sel){return this.querySelectorAll(sel)[0]||null;}
    get offsetWidth(){return parseFloat(this.style.width)||80;}get offsetHeight(){return parseFloat(this.style.height)||40;}
    getBoundingClientRect(){const width=this.offsetWidth,height=this.offsetHeight;return {left:600-width/2,top:480-height/2,width,height,right:600+width/2,bottom:480+height/2};}
    animate(frames,opts){const a={frames,opts,cancel(){}};this.animations.push(a);return a;}getAnimations(){return this.animations;}
    getContext(){return {setTransform(){},clearRect(){},beginPath(){},lineTo(){},moveTo(){},stroke(){}};}
  }
  const doc={createElement:tag=>new Element(tag),body:new Element('body'),querySelectorAll:()=>[]};
  const receiver=new Element();receiver.dataset.pet='poke-smiley';receiver.style.width=receiver.style.height='64px';doc.body.append(receiver);
  const mockImage=class{constructor(){this.complete=true;this.naturalWidth=144;}addEventListener(){}};
  const c=vm.createContext({document:doc,innerWidth:1000,innerHeight:760,devicePixelRatio:1,Image:mockImage,Math,performance:{now:()=>now},matchMedia:()=>({matches:false}),setTimeout:(fn,ms)=>{const id=++n;timers.set(id,{at:now+ms,fn});return id;},clearTimeout:id=>timers.delete(id),requestAnimationFrame:fn=>{const id=++n;rafs.set(id,fn);return id;},cancelAnimationFrame:id=>rafs.delete(id)});
  vm.runInContext(script,c);
  const evalJS=s=>vm.runInContext(s,c);
  const paint=(el,pet)=>{el.dataset.pet=pet;const img=new Element('img');img.src='still/'+pet;el.replaceChildren(img);};
  c.receiver=receiver;c.paint=paint;
  function tick(delta){
    const end=now+delta;
    while(now<end){
      now=Math.min(now+16,end);
      const due=[...timers].filter(([,v])=>v.at<=now);
      for(const [id,t] of due){if(timers.delete(id))t.fn();}
      const current=[...rafs];rafs.clear();for(const [,fn] of current)fn(now);
    }
  }
  function start(kind,id,pet,still=false){c.params={kind,id,pet,still};return evalJS("startMascotVisit({name:'Sender',pet:params.pet,effect:(params.kind==='peek'?mascotPeeks:mascotPokes).get(params.id),anchor:()=>receiver,paint,still:params.still})");}
  return {receiver,evalJS,tick,start,doc};
}
const h=harness(),ids=h.evalJS("({pokes:mascotPokes.ids(),peeks:mascotPeeks.ids(),gaits:Object.keys(travelGaits)})");
assert.equal(ids.pokes.length,12);assert.equal(ids.peeks.length,13);assert.equal(ids.gaits.length,28);
for(const pet of ids.gaits){for(const variant of [0,1,2])assert.ok(h.evalJS(`visitArtScale(${JSON.stringify(pet)},${variant})`)>=1);}
assert.equal(h.evalJS("visitArtScale('poke-smiley')"),1);
let checked=0;
for(const [kind,variants] of [['poke',ids.pokes],['peek',ids.peeks]])for(const id of variants){
  for(const [pet,still] of [['fox',false],['troll-daisy',false],['cartoon-cloud',false],['poke-smiley',false],['fox',true]]){
    const h=harness(),{receiver,tick,evalJS}=h;const visit=h.start(kind,id,pet,still);
    const visitor=visit.layer.querySelector('.poke-visitor'),image=visitor.querySelector('img');
    const gait=visitor.querySelector('.fg-locomotion-sprite');
    const factor=(v)=>evalJS(`visitArtScale(${JSON.stringify(pet)},${v})`);
    if(gait)assert.equal(Number(gait.style.scale),factor(1));
    else assert.equal(Number(image.style.scale),image.src.includes('/motion/')?factor(2):factor(0));
    tick(2400);assert.equal(visitor.offsetWidth,64);assert.equal(receiver.offsetWidth,64);assert.equal(receiver.classList.contains('fg-visit-hidden'),false);
    receiver.style.width=receiver.style.height='80px';tick(320);
    if(!still)assert.equal(visitor.offsetWidth,80);
    tick(2400);assert.equal(visitor.offsetWidth,80);
    if(kind==='poke'&&!still)assert.equal(visit.layer.querySelector('.poke-roller').offsetWidth,80);
    const action=evalJS(`(${kind==='poke'?'mascotPokes':'mascotPeeks'}).get(${JSON.stringify(id)}).actionMs`);
    tick(action);
    assert.ok(visit.layer.classList.contains('fg-visit-hold'));assert.equal(visitor.offsetWidth,80);assert.equal(visitor.querySelector('.fg-locomotion-sprite'),null);assert.equal(Number(image.style.scale),factor(0));assert.equal(image.src,'still/'+pet);
    assert.equal(receiver.classList.contains('fg-visit-hidden'),kind==='poke');
    receiver.style.width=receiver.style.height='92px';tick(100);assert.equal(visitor.offsetWidth,92);
    tick(2100);assert.equal(visit.layer.isConnected,false);assert.equal(receiver.classList.contains('fg-visit-hidden'),false);checked++;
  }
}
console.log('PASS '+checked+' deterministic sender size, receiver restoration, registry, reduced-motion and resize phase cases; 28 scale calibrations.');
