const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({Math:Object.create(Math)});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../mascot-pokes.js'),'utf8'),context);
const {mascotPokes:effects,mascotPeeks:peeks,mascotFlight:flight}=vm.runInContext('({mascotPokes,mascotPeeks,mascotFlight})',context);
assert.deepEqual(Array.from(effects.ids().slice(0,3),id=>effects.get(id).label),['Boop','Beep','Squish']);
assert.equal(effects.get('cannon').caption,'Beeped by');assert.strictEqual(effects.get('unrecognized'),effects.get('bump'));
assert.equal(effects.ids().length,12);assert.equal(peeks.ids().length,13);
for(const registry of [effects,peeks])for(const id of registry.ids()){
 const e=registry.get(id);assert.equal(e.flightMs,5000,id);assert.ok(e.actionMs>0);assert.equal(e.stillDuration-e.flightMs-e.actionMs,2000,id);
 for(const [w,h] of [[1920,1080],[390,844],[568,320]])for(const [x,y] of [[w/2,h/2],[32,32],[w-32,h-32]]){
  const a=flight(w,h,x,y,40,e.above,()=>.25),b=flight(w,h,x,y,40,e.above,()=>.8);
  assert.equal(a[0].offset,0);assert.equal(a.at(-1).offset,1);assert.notDeepEqual(a[Math.floor(a.length/2)],b[Math.floor(b.length/2)]); const corners=[[-40,-40],[w+40,-40],[-40,h+40],[w+40,h+40]],max=Math.max(...corners.map(([cx,cy])=>Math.hypot(cx-x,cy-y)));for(const path of [a,b]){assert.ok(Math.abs(Math.hypot(path[0].x-x,path[0].y-y)-max)<1e-8);assert.ok((path[20].x===0||path[20].x===w)&&(path[20].y===0||path[20].y===h),'enters at exact corner');}
  for(let n=1;n<a.length;n++)assert.ok(a[n].offset>=a[n-1].offset);
  if(e.above){assert.equal(a.at(-1).x,x);assert.equal(a.at(-1).y,y-40);assert.ok(a.at(-2).y<a.at(-1).y);}
  else {assert.equal(a.at(-1).y,y);assert.ok(Math.abs(a.at(-1).x-x)>40);}
 }
}
effects.register('visit',{label:'Visit',caption:'Visited by',play(){}});assert.ok(effects.ids().includes('visit'));assert.throws(()=>effects.register('visit',{label:'Visit',caption:'Visited by',play(){}}));
console.log('25 visits: 5-second randomized paths, action and 2-second hold; approach direction across three viewports passed');

const element=()=>({style:{},classList:{add(){},remove(){}},append(){},prepend(){},remove(){},querySelector(){return null;},animate(frames,opts){assert.ok(opts.duration>0);assert.ok(frames.length>=2);return {cancel(){}};}});
context.document={createElement:element};
for(const registry of [effects,peeks])for(const id of registry.ids().filter(x=>x!=='visit')){
 const effect=registry.get(id),scheduled=[];
 effect.play({layer:element(),visitor:element(),target:element(),x:130,y:110,vx:185,vy:110,side:1,size:50,actionMs:effect.actionMs,after(ms,fn){assert.ok(ms>=0&&ms<=effect.actionMs);scheduled.push(fn);}});
 for(const fn of scheduled)fn();
}
const ledger=vm.createContext({saveWallet(){},GAME_MODES:{},gameState:null});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../coin-statement.js'),'utf8'),ledger);
let state={ftr_wallet_v1:JSON.stringify({coins:500000,statement:[]})};
ledger.window={familyProfile:{read:k=>state[k],writeFields:changes=>Object.assign(state,changes),flush:async()=>{}}};
ledger.loadWallet=()=>JSON.parse(state.ftr_wallet_v1);ledger.updateWalletDisplays=()=>{};ledger.showToast=()=>{};
assert.equal(ledger.claimNameBonus('rumpelstiltskin'),false);
assert.equal(ledger.claimNameBonus('Rumpelstiltskin'),true);
assert.equal(ledger.loadWallet().coins,1500000);
assert.equal(ledger.loadWallet().statement.at(-1).delta,1000000);
assert.equal(ledger.claimNameBonus('Rumpelstiltskin'),false);
assert.equal(ledger.loadWallet().coins,1500000);
const creature=fs.readFileSync(path.resolve(__dirname,'../royal-decks.js'),'utf8').split('const animateCardPath=')[0];
vm.runInContext(creature,context);
for(const kind of ['bird','butterfly','flying-insect','crawl'])for(let i=0;i<52;i++){
 const points=vm.runInContext('creatureLoop('+i+','+JSON.stringify(kind)+')',context);
 assert.ok(Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<1e-8);
 for(let k=1;k<points.length;k++){assert.ok(Math.abs(points[k][2]-points[k-1][2])<25);assert.ok(Math.abs(points[k][0])<=28);assert.ok(Math.abs(points[k][1])<=30);}
}
console.log('All action callbacks, one-time coin receipt, and continuous creature loops passed');

const {flightProgress,flightBody,startMascotVisit}=vm.runInContext('({flightProgress,flightBody,startMascotVisit})',context);
for(const registry of [effects,peeks])for(const id of registry.ids().filter(x=>x!=='visit')){
 const effect=registry.get(id);
 assert.equal(flightProgress(0),0);assert.equal(flightProgress(1),1);
 let previous=flightBody(effect,0);
 for(let i=1;i<=300;i++){const t=i/300,next=flightBody(effect,t);assert.ok(Math.abs(next.angle-previous.angle)<3,id);assert.ok(Math.abs(next.bob-previous.bob)<3,id);previous=next;}
 assert.ok(Math.abs(previous.angle)<1e-8&&Math.abs(previous.bob)<1e-8,id);
}
function lifecycle(effect,still,cancel=false){
 let clock=0,seq=0;const jobs=new Map(),frames=new Map();
 const queue=(fn,ms)=>{jobs.set(++seq,{fn,at:clock+ms});return seq;};
 const advance=ms=>{const until=clock+ms;while(clock<until){const next=[...jobs].sort((a,b)=>a[1].at-b[1].at)[0];clock=Math.min(until,clock+16,next?.[1].at??Infinity);if(next&&next[1].at===clock){jobs.delete(next[0]);next[1].fn();}const pending=[...frames];frames.clear();for(const [,fn] of pending)fn(clock);}};
 const make=()=>{const el={style:{},dataset:{},children:[],hidden:false,offsetWidth:100,offsetHeight:40,classes:new Set(),
  get classList(){return {add:(...names)=>names.forEach(n=>this.classes.add(n)),remove:(...names)=>names.forEach(n=>this.classes.delete(n)),contains:n=>this.classes.has(n)}},
  append(...items){this.children.push(...items);items.forEach(i=>i.parent=this);},prepend(item){this.children.unshift(item);item.parent=this;},
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(i=>i!==this);},querySelector(){return null;},
  querySelectorAll(sel){return this.children.filter(i=>i.className?.split(' ').includes(sel.slice(1)));},setAttribute(){},animate(){return {cancel(){}};}};return el;};
 const resident=make();resident.dataset.pet='poke-smiley';let x=170,y=220;
 resident.getBoundingClientRect=()=>({left:x-25,top:y-25,width:50,height:50});
 const body=make();Object.assign(context,{document:{createElement:make,body},innerWidth:400,innerHeight:800,performance:{now:()=>clock},matchMedia:()=>({matches:still}),setTimeout:queue,clearTimeout:id=>jobs.delete(id),requestAnimationFrame:fn=>{frames.set(++seq,fn);return seq;},cancelAnimationFrame:id=>frames.delete(id)});
 let done=0;const v=startMascotVisit({name:'Visitor',pet:'poke-smiley',effect,anchor:()=>resident,paint:(e,p)=>e.dataset.pet=p,still,onDone:()=>done++});
 assert.equal(resident.classList.contains('fg-visit-hidden'),false);
 advance(5000+effect.actionMs);
 const visitor=v.layer.children.find(e=>e.className==='poke-visitor'),balloon=v.layer.children.find(e=>e.className==='poke-balloon');
 assert.equal(balloon.hidden,false);if(effect.id==='cannon'&&!still)assert.ok(v.layer.children.some(e=>e.className==='fg-launch-cannon'),'cannon stays through final hold');assert.equal(resident.classList.contains('fg-visit-hidden'),effect.kind==='poke');
 if(effect.kind==='poke'){assert.equal(visitor.style.transform,'translate(170px,220px) translate(-50%,-50%) rotate(0deg) scale(1)');assert.equal(v.layer.children.some(e=>e.className==='poke-roller'),false);x=190;y=260;advance(16);assert.ok(visitor.style.transform.startsWith('translate(190px,260px)'));}
 if(cancel)v.stop();else{advance(effect.kind==='poke'?1983:1999);assert.equal(done,0);advance(1);}
 assert.equal(done,1);assert.equal(resident.classList.contains('fg-visit-hidden'),false);assert.equal(body.children.length,0);
}
for(const id of effects.ids().filter(x=>x!=='visit'))for(const still of [false,true]){lifecycle(effects.get(id),still);lifecycle(effects.get(id),still,true);}
for(const id of peeks.ids())for(const still of [false,true])lifecycle(peeks.get(id),still);
console.log('All visit lifecycles: destination, exact two-second hold, target visibility, drag tracking, reduced motion, cancellation and restoration passed');

const {visitDestination,cannonOrigin,shotRoute,ballisticPoint,cannonImpact,stuntFrame,mountedPokes,physicalPokes}=vm.runInContext('({visitDestination,cannonOrigin,shotRoute,ballisticPoint,cannonImpact,stuntFrame,mountedPokes,physicalPokes})',context);
for(const [w,h] of [[1920,1080],[390,844],[568,320]])for(const b of [{x:w*.5,y:h*.5,size:50},{x:28,y:28,size:40},{x:w-28,y:h-28,size:40}]){
 for(const id of physicalPokes){
   const e=effects.get(id),d=visitDestination(e,b,w,h,b.x<w/2?1:-1),first=stuntFrame(e,b,d,0,w,h),end=stuntFrame(e,b,d,1,w,h);
   assert.ok(Math.abs(first.vx-d.vx)<1e-8&&Math.abs(first.vy-d.vy)<1e-8,id+' starts at flight end');
   assert.ok(Math.abs(end.vx-b.x)<1e-8&&Math.abs(end.vy-b.y)<1e-8,id+' ends at exact seat');
   if(mountedPokes.has(id))assert.equal(d.vy,b.y-b.size*1.45);
   if(id==='yoyo'){assert.equal(d.vx,b.x);assert.equal(d.vy,b.size*.53);assert.ok(Math.abs(stuntFrame(e,b,d,.31,w,h).vy-b.y)<1e-8);assert.ok(Math.abs(stuntFrame(e,b,d,.54,w,h).vy-d.vy)<1e-8);}
   if(id==='bubble')assert.ok(end.ty+b.size*.7<0,id);
   else if(id==='twirl'||id==='cannon'){assert.ok(end.tx+b.size/2<0||end.tx-b.size/2>w,id);assert.ok(Math.abs(end.ta)>=360);}
   else if(['ufo','tada','drop','yoyo'].includes(id)){assert.ok(end.tsy<.05&&end.opacity===0,id);}
   else{assert.equal(end.opacity,0,id);}
   let prev=first;for(let k=1;k<=600;k++){const q=stuntFrame(e,b,d,k/600,w,h);assert.ok(Math.hypot(q.vx-prev.vx,q.vy-prev.vy)<Math.max(w,h)/40,id+' continuous visitor');assert.ok(Math.hypot(q.tx-prev.tx,q.ty-prev.ty)<Math.max(w,h)/40,id+' continuous target');prev=q;}
 }
 const c=cannonOrigin(w,h,b);const padX=Math.min(w/2,b.size*1.22),padY=Math.min(h/2,b.size*1.22),corners=[[padX,padY],[w-padX,padY],[padX,h-padY],[w-padX,h-padY]];
 assert.ok(Math.abs(c.d-Math.max(...corners.map(([x,y])=>Math.hypot(x-b.x,y-b.y))))<1e-8,'cannon at farthest visible corner'); assert.ok(corners.some(([x,y])=>x===c.x&&y===c.y));
 const d=visitDestination(effects.get('cannon'),b,w,h,1),shot=shotRoute(w,h,b,d);
 const start=ballisticPoint(shot.arc,0),end=ballisticPoint(shot.arc,1);
 assert.ok(Math.hypot(start.x-shot.start.x,start.y-shot.start.y)<1e-8);
 assert.ok(Math.hypot(end.x-shot.impact.vx,end.y-shot.impact.vy)<1e-8);
 assert.ok(start.dy<0&&end.dy>0&&shot.arc.gravity>0);
 assert.ok(Math.abs(Math.atan2(start.dy,start.dx)-shot.aim)<1e-8);
 const apex=ballisticPoint(shot.arc,-shot.arc.vy/shot.arc.gravity);
 assert.ok(apex.y<Math.min(start.y,end.y));
 assert.ok(Math.abs(Math.hypot(end.x-b.x,end.y-b.y)-b.size*.84)<b.size*.02);
 const endFrame=stuntFrame(effects.get('cannon'),b,shot.impact,1,w,h,shot);
 assert.ok(shot.direction<0?endFrame.tx+b.size<0:endFrame.tx-b.size>w);
 const early=stuntFrame(effects.get('cannon'),b,shot.impact,.1,w,h,shot);
 assert.ok((early.tx-b.x)*shot.direction>0);
 assert.ok(Math.abs(shot.aim*180/Math.PI-(shot.angle+(shot.flip>0?-27:-153)))<1e-6);
 const rad=shot.angle*Math.PI/180,mx=b.size*1.65*.42*shot.flip,my=-b.size*1.65*.22;
 assert.ok(Math.hypot(start.x-(c.x+mx*Math.cos(rad)-my*Math.sin(rad)),start.y-(c.y+mx*Math.sin(rad)+my*Math.cos(rad)))<b.size*.01,'muzzle matches trajectory');
}
console.log('Mounted prop approaches, cannon at farthest corner, bubble above-screen exit, spinning knockoff, yo-yo overhead and physical seat replacement passed');

console.log('Ballistic Beep: cannon muzzle aim, upward launch, apex, downward collision and directional knockoff passed');

const {distanceFrames,distanceTime,flightPoint}=vm.runInContext('({distanceFrames,distanceTime,flightPoint})',context);
for(let i=0;i<=10;i++)assert.equal(flightProgress(i/10),i/10);
for(const [w,h] of [[1920,1080],[390,844],[568,320]])for(const b of [{x:w*.5,y:h*.5,size:50},{x:28,y:28,size:40},{x:w-28,y:h-28,size:40}]){
 const shot=shotRoute(w,h,b,null,()=>.5),points=Array.from({length:121},(_,i)=>ballisticPoint(shot.arc,distanceTime(shot.distance,i/120)));
 const steps=points.slice(1).map((p,i)=>Math.hypot(p.x-points[i].x,p.y-points[i].y)),mean=steps.reduce((a,b)=>a+b,0)/steps.length;
 assert.ok(steps.every(x=>Math.abs(x-mean)<mean*.035),'Beep consistent distance per frame');
 assert.ok(Math.abs(steps.at(-1)-mean)<mean*.02,'no Beep approach slowdown');
 for(const registry of [effects,peeks])for(const id of registry.ids().filter(x=>x!=='visit')){
  const e=registry.get(id),path=flight(w,h,b.x,b.y,b.size,e.above,()=>.45);
  const pts=Array.from({length:121},(_,i)=>flightPoint(path,i/120));
  const travel=pts.slice(1).map((p,i)=>Math.hypot(p.x-pts[i].x,p.y-pts[i].y)),average=travel.reduce((a,b)=>a+b,0)/travel.length;
  assert.ok(Math.abs(travel.at(-1)-average)<average*.04,id+' no final slowdown');
 }
}
console.log('All visit travel uses linear distance timing; ballistic curve moves at steady frame distance through impact');

for(const [w,h,size] of [[1920,1080,64],[1024,768,52],[390,844,40],[568,320,40],[1363,936,82]])for(let i=0;i<=12;i++)for(let j=0;j<=12;j++){
 const b={x:size/2+(w-size)*i/12,y:size/2+(h-size)*j/12,size},c=cannonOrigin(w,h,b),px=Math.min(w/2,size*1.22),py=Math.min(h/2,size*1.22);
 assert.ok(Math.abs(c.d-Math.max(...[[px,py],[w-px,py],[px,h-py],[w-px,h-py]].map(([x,y])=>Math.hypot(x-b.x,y-b.y))))<1e-8);
 const shot=shotRoute(w,h,b,null,()=>.5),start=ballisticPoint(shot.arc,0),end=ballisticPoint(shot.arc,1);
 assert.ok(start.dy<0&&end.dy>0&&Math.hypot(end.x-shot.impact.vx,end.y-shot.impact.vy)<1e-7);
}
console.log('Farthest cannon corner verified at all 845 sampled receiver positions across five device viewports');

const {pickVisitTarget,farthestVisitCorner}=vm.runInContext('({pickVisitTarget,farthestVisitCorner})',context);
for(const n of [1,2,3,4]){const items=Array.from({length:n},(_,i)=>'mascot'+i);for(let i=0;i<n;i++)assert.equal(pickVisitTarget(items,()=>((i+.5)/n)),items[i]);}
assert.equal(pickVisitTarget([],()=>.1),null);
const shopSrc=fs.readFileSync(path.resolve(__dirname,'../shop-studio.js'),'utf8');
assert.ok(shopSrc.includes('const target=onePet(myPets())')&&shopSrc.includes('target:onePet(myPets())')&&shopSrc.includes('const onePet=pets=>pickVisitTarget(pets)'));
assert.ok(shopSrc.includes('function displayedPets(pets,playerId){return pets;}'));
console.log('All 25 visit origins are farthest corners; 1–4 receiver mascots selected uniformly with stable placement');

const bb={x:650,y:600,size:52},W=1000,H=760; 
const obstacles=[{left:0,top:0,right:1000,bottom:135},{left:0,top:135,right:260,bottom:760},{left:720,top:135,right:1000,bottom:600},{left:410,top:300,right:690,bottom:660}];
const free=cannonOrigin(W,H,bb,obstacles),pad=free.width*Math.SQRT1_2+bb.size*.18+2;
assert.ok(free.clear&&free.x-pad>=0&&free.y-pad>=0&&free.x+pad<=W&&free.y+pad<=H);
assert.ok(!obstacles.some(r=>free.x+pad>r.left&&free.x-pad<r.right&&free.y+pad>r.top&&free.y-pad<r.bottom));
assert.equal(cannonOrigin(W,H,bb,[{left:0,top:0,right:W,bottom:H}]).clear,false);
const aimed=shotRoute(W,H,bb,null,()=>.5,obstacles);assert.ok(aimed.cannon.clear&&aimed.arc.vy<0&&ballisticPoint(aimed.arc,1).dy>0);
const near=visitDestination(peeks.get('For You!!!'),bb,W,H,-1),zap=visitDestination(effects.get('lightning'),bb,W,H,-1),lob=visitDestination(effects.get('gem-grenade'),bb,W,H,-1);
assert.equal(zap.vy,bb.y);assert.equal(lob.vy,bb.y);assert.ok(Math.abs(zap.vx-bb.x)>Math.abs(near.vx-bb.x)*2);assert.ok(Math.abs(lob.vx-bb.x)>Math.abs(near.vx-bb.x)*2);
function at(id,t){const e=effects.get(id);return stuntFrame(e,bb,visitDestination(e,bb,W,H,-1),t,W,H);}
assert.ok(at('bump',.51).tsx>1.5&&at('bump',.65).opacity===0);assert.ok(Math.abs(at('bump',.15).va)>0&&at('bump',.3).tx!==bb.x,'rolling impact displaces recipient');
assert.ok(at('ufo',.6).ty<bb.y-bb.size*.55&&at('ufo',.6).tsx<.5);
assert.ok(at('tada',.68).ta>720&&at('tada',.79).tsx<.05);
assert.equal(at('photo',.4).opacity,0);assert.ok(at('popcorn',.47).tsx>1.3&&at('popcorn',.57).opacity===0);
console.log('Distinct inflation/pop, UFO lift, spin/implosion, photo capture, kernel pop, zap/throw spacing and clear cannon placement passed');

const {gaitPhase,pathLength,selfPropelledVisit,travelGaits}=vm.runInContext('({gaitPhase,pathLength,selfPropelledVisit,travelGaits})',context);
assert.equal(Object.keys(travelGaits).length,28);
for(const [pet,spec] of Object.entries(travelGaits)){
 const size=64,cycle=spec.stride*size;for(let frame=0;frame<6;frame++){const a=gaitPhase(pet,cycle*(frame+.5)/6,size),b=gaitPhase(pet,cycle*(frame+.5)/6*2,size*2);assert.equal(a.frame,frame,pet);assert.equal(a.frame,b.frame,pet);}
 const a=gaitPhase(pet,cycle*.36,size),b=gaitPhase(pet,cycle*1.36,size);assert.equal(a.frame,b.frame,pet+' repeat');
}
for(const id of effects.ids().filter(x=>x!=='visit'))assert.equal(selfPropelledVisit(effects.get(id)),!['ufo','twirl','tada','photo','popcorn','yoyo','cannon'].includes(id));
for(const id of peeks.ids())assert.equal(selfPropelledVisit(peeks.get(id)),true);
console.log('Locomotion cadence follows path distance and mascot stride; prop riders excluded');

for(const pet of Object.keys(travelGaits)){
 const asset=fs.readFileSync(path.resolve(__dirname,'../mascot-art/gait/',pet+'.webp'));
 assert.equal(asset.toString('ascii',0,4),'RIFF',pet);assert.equal(asset.toString('ascii',8,16),'WEBPVP8X',pet);
 assert.equal(asset.readUIntLE(24,3)+1,864,pet);assert.equal(asset.readUIntLE(27,3)+1,144,pet);
}
console.log('28 transparent six-pose locomotion strips present at 864 x 144');

const attach=vm.runInContext('attachLocomotion',context),stand={style:{}},sprite={style:{},isConnected:true,remove(){this.isConnected=false;}};
context.Image=class {constructor(){this.complete=true;this.naturalWidth=864;}};
context.document={createElement:()=>sprite};
const walk=attach({querySelector:()=>stand,append(){}},'fox',peeks.get(peeks.ids()[0]),false);
const stride=travelGaits.fox.stride*64;
walk.step(stride*.26,64,8,4);assert.equal(sprite.style.backgroundPosition,'20% 50%');assert.equal(sprite.style.transform,'scaleX(1)');
walk.step(stride*.56,64,-8,4);assert.equal(sprite.style.backgroundPosition,'60% 50%');assert.equal(sprite.style.transform,'scaleX(-1)');
walk.step(stride*.56,128,-8,4);assert.equal(sprite.style.backgroundPosition,'60% 50%','resize alone does not reset phase');
walk.restore();assert.equal(stand.style.visibility,'');assert.equal(stand.style.transform,'');assert.equal(sprite.isConnected,false);
console.log('Actual sprite pose advances with distance, mirrors on direction change and restores on arrival');

require('./curious-portraits.cjs');
