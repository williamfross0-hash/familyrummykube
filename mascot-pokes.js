// Shared mascot visit choreography. All Pokes and Peeks use the same timing.
// Flight: 5 seconds. Perform the action, then show the speech bubble for 2 seconds.
const pokeImpactMs=5000, peekHoldMs=2000, pokeEndMs=8200;
const mascotPokes=makeVisitRegistry(),mascotPeeks=makeVisitRegistry();
function makeVisitRegistry(){
  const entries=new Map();
  return {register(id,e){if(entries.has(id)||!e.label||!e.caption||typeof e.play!=='function')throw Error('Invalid or duplicate visit '+id);
    entries.set(id,{id,...e,flightMs:pokeImpactMs,actionMs:e.actionMs||1200,stillDuration:pokeImpactMs+(e.actionMs||1200)+peekHoldMs});},
    get(id){return entries.get(id)||entries.values().next().value;},ids(){return [...entries.keys()];}};
}
// A tied farthest corner is chosen at random. Other corners are never used
// for entry; the rest of the five-second flight remains randomized.
function farthestVisitCorner(w,h,x,y,inset=0,random=Math.random){
  const points=[{x:inset,y:inset,corner:'top-left'},{x:w-inset,y:inset,corner:'top-right'},
    {x:inset,y:h-inset,corner:'bottom-left'},{x:w-inset,y:h-inset,corner:'bottom-right'}];
  const ranked=points.map(p=>({...p,d:Math.hypot(p.x-x,p.y-y)})),max=Math.max(...ranked.map(p=>p.d));
  const tied=ranked.filter(p=>Math.abs(p.d-max)<1e-7);
  return tied[Math.min(tied.length-1,Math.floor(random()*tied.length))];
}
function pickVisitTarget(items,random=Math.random){return items.length?items[Math.min(items.length-1,Math.floor(random()*items.length))]:null;}
// The final Bezier tangent points toward the target from the chosen approach.
function mascotFlight(w,h,x,y,size,above,random=Math.random,route={}){
  const side=x<w/2?1:-1;
  const ex=route.end?.x??(above?x:x+side*size*1.1),ey=route.end?.y??(above?y-size:y);
  const corner=farthestVisitCorner(w,h,x,y,0,random);
  const ix=corner.x===0?1:-1,iy=corner.y===0?1:-1;
  const sx=route.start?.x??corner.x,sy=route.start?.y??corner.y;
  // Enter diagonally through the actual farthest corner; the random interior
  // route has the same initial tangent, preventing a jerk at the boundary.
  const reach=Math.min(w,h)*(.12+.40*random());
  const c1x=route.control?.x??sx+ix*reach,c1y=route.control?.y??sy+iy*reach;
  const distance=Math.max(size*1.8,Math.min(w,h)*(.16+.20*random()));
  const c2x=ex+(above?0:side*distance),c2y=ey-(above?distance:0);
  const frames=[];let length=0,px=route.start?sx:sx-ix*size,py=route.start?sy:sy-iy*size;
  function append(a,b){length+=Math.hypot(a-px,b-py);frames.push({x:a,y:b,offset:length});px=a;py=b;}
  if(!route.start){for(let j=0;j<20;j++)append(sx-ix*size*(1-j/20),sy-iy*size*(1-j/20));}
  for(let j=0;j<=320;j++){
    const t=j/320,u=1-t;
    const a=u*u*u*sx+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*ex;
    const b=u*u*u*sy+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*ey;append(a,b);
  }
  return frames.map(f=>({...f,offset:length?f.offset/length:0}));
}
function flightPoint(path,progress){
  const t=flightProgress(progress),j=path.findIndex(f=>f.offset>=t),i=Math.max(1,j<0?path.length-1:j);
  const a=path[i-1],b=path[i],f=(t-a.offset)/Math.max(.00001,b.offset-a.offset);
  return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
}
function visitPose(x,y,angle=0,scale=1){return 'translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+angle+'deg) scale('+scale+')';}
function visitElement(layer,cls,txt=''){const el=document.createElement('span');el.className=cls;el.textContent=txt;layer.append(el);return el;}
function animateVisit(el,frames,duration){return el.animate(frames,{duration,easing:'linear',fill:'both'});}
function visitBody(el,frames,duration){return animateVisit(el.querySelector('img')||el,frames.map(transform=>({transform})),duration);}
function visitProp(s,cls,txt,atX=s.vx,atY=s.vy){
  const el=visitElement(s.layer,'fg-visit-prop '+cls,txt);
  el.style.width=el.style.height=s.size+'px';el.style.fontSize=s.size*.54+'px';
  el.style.transform=visitPose(atX,atY);return el;
}
function visitBurst(s,icons,count=14,delay=0){
  s.after(delay,()=>{for(let i=0;i<count;i++){
    const p=visitProp(s,'fg-visit-particle',icons[i%icons.length],s.x,s.y);
    const a=(i/count)*Math.PI*2,rad=s.size*(1.1+Math.random()*1.8);
    p.style.fontSize=s.size*(.24+Math.random()*.2)+'px';
    const endX=s.x+Math.cos(a)*rad,endY=s.y+Math.sin(a)*rad;
    animateVisit(p,[{transform:visitPose(s.x,s.y,0,.3),opacity:1},
      {transform:visitPose((s.x+endX)/2, (s.y+endY)/2-s.size*.5,90,.9),opacity:1},
      {transform:visitPose(endX,endY,180,1),opacity:0}],Math.max(150,s.actionMs-delay));
  }});
}
function visitorMotion(s,frames){visitBody(s.visitor,frames,s.actionMs);}
function targetMotion(s,frames){if(s.target)visitBody(s.target,frames,s.actionMs);}
function toss(s,cls,txt,lob=false,retain=false){
  const p=visitProp(s,cls,txt);const d=s.actionMs*.56;
  const points=distanceFrames(t=>({x:s.vx+(s.x-s.vx)*t,y:s.vy+(s.y-s.vy)*t-(lob?4*s.size*1.2*t*(1-t):0)}),60);
  const frames=points.map(p=>({transform:visitPose(p.x,p.y,lob?360*p.t:0,.65),offset:p.offset}));
  animateVisit(p,frames,d);s.after(d,()=>{if(!retain)p.remove();});
}
const neutral='translate(0,0) rotate(0deg) scale(1)';
const lean='translate(5%,0) rotate(18deg) scale(1.03)';
const squish='translateY(15%) scale(1.24,.58)';
const jump='translateY(-30%) scale(.96,1.08)';
const shake=[neutral,'rotate(-15deg)','rotate(15deg)','rotate(-12deg)','rotate(12deg)',neutral];
const bounce=[neutral,squish,jump,neutral,squish,jump,neutral];
function poke(id,label,caption,above,play,actionMs=1400){mascotPokes.register(id,{kind:'poke',label,caption,above,play,actionMs});}
// Each large stunt owns the entire mounted approach and contact animation.
const mountedPokes=new Set(['twirl','tada','ufo','photo','popcorn']);
const physicalPokes=new Set(['bump','cannon','drop','bubble','twirl','tada','ufo','photo','popcorn','yoyo']);
poke('bump','Boop','Booped by',true,s=>visitBurst(s,['💫','⭐'],7,340),1500);
poke('cannon','Beep','Beeped by',true,s=>visitBurst(s,['💥','✨'],10,0),1750);
poke('drop','Squish','Squished by',true,s=>visitBurst(s,['🌸','✨'],10,340),1500);
poke('bubble','Bubble','Bubbled away by',true,s=>visitBurst(s,['🫧','✨'],7,200),2200);
poke('twirl','Twirl','Spun silly by',true,s=>visitBurst(s,['🎵','✨'],8,350),2000);
poke('tada','Ta-da','Upstaged by',true,s=>visitBurst(s,['🎊','🎉','⭐'],16,350),1650);
poke('ufo','UFO','Beamed up by',true,s=>visitBurst(s,['✨','⭐'],10,350),1650);
poke('photo','Photo Bomb','Photobombed by',true,s=>visitBurst(s,['📸','✨'],10,350),1650);
poke('popcorn','Popcorn','Outpopped by',true,s=>visitBurst(s,['🍿','✨'],18,350),1650);
poke('yoyo','Yo-yo','Taken for a spin by',true,s=>visitBurst(s,['💧','💫'],9,650),2200);
poke('lightning','Lightning Bolt','Zapped by',false,s=>{visitorMotion(s,[neutral,'rotate(20deg)',lean,neutral]);toss(s,'fg-visit-bolt','⚡');targetMotion(s,[neutral,neutral,...shake]);visitBurst(s,['⚡','✨'],12,s.actionMs*.55);});
poke('gem-grenade','Gem Grenade','Bedazzled by',false,s=>{visitorMotion(s,[neutral,'rotate(25deg)','rotate(-25deg)',neutral]);toss(s,'poke-grenade','',true);targetMotion(s,[neutral,neutral,squish,jump,neutral]);visitBurst(s,['💎','✨','💠'],24,s.actionMs*.55);},1700);
const peekSpecs=[
 ['Nice play!',['⭐','✨'],[neutral,jump,lean,neutral]],
 ['So close!',['🤏','💫'],[neutral,'scale(.83) rotate(-18deg)',lean,neutral]],
 ['👏 Applause',['👏','🎉'],bounce],
 ['Good game!',['🏆','🎊'],[neutral,jump,'rotate(360deg)',neutral]],
 ['I’m thrilled!',['🎉','✨'],bounce],
 ['What a relief!',['💨','😅'],[neutral,'scale(1.15)','scale(.85)',neutral]],
 ['Oh no!',['😱','❗'],shake],
 ['Plot twist!',['❔','💫'],[neutral,'rotate(360deg)','rotate(-360deg)',neutral]],
 ['I’m on the edge of my seat!',['👀','❕'],[neutral,'translateY(-20%) rotate(20deg)',squish,neutral]],
 ['You got me laughing!',['😂','🤣'],shake],
 ['That made my day!',['🌞','💛'],[neutral,jump,'scale(1.2)',neutral]]];
for(const [phrase,icons,frames] of peekSpecs)mascotPeeks.register(phrase,{kind:'peek',label:phrase,caption:phrase,actionMs:1400,play(s){visitorMotion(s,frames);visitBurst(s,icons,9,250);}});
for(const [phrase,cls] of [['For You!!!','gift-cocktail'],['HUG','gift-roses']])mascotPeeks.register(phrase,{kind:'peek',label:phrase,caption:phrase,actionMs:1600,play(s){visitorMotion(s,[neutral,lean,'translateX('+(-s.side*12)+'%) rotate('+(-s.side*12)+'deg)',neutral]);toss(s,cls,'',false,true);visitBurst(s,['💗','✨'],12,s.actionMs*.55);}});
// The flight rig has independent body and prop tracks. The body is never blurred
// or resampled into a low-resolution screenshot. Animal art uses its native animated WebP.
const visitAnimals=new Set(['fox','dragon','cat','penguin','bee','octopus','rabbit','turtle','bat','kangaroo','crab','dolphin','butterfly']);
const flightRig={
  bump:{bank:17,bob:7,cycle:2},cannon:{bank:6,bob:3,cycle:2},
  drop:{bank:7,bob:5,cycle:2},bubble:{bank:8,bob:12,cycle:3},
  twirl:{bank:18,bob:5,cycle:3,sprite:[2,2]},tada:{bank:10,bob:8,cycle:2,sprite:[3,2]},
  ufo:{bank:6,bob:4,cycle:2,sprite:[1,3]},photo:{bank:5,bob:4,cycle:2,sprite:[0,3]},
  popcorn:{bank:10,bob:10,cycle:4,sprite:[2,3]},yoyo:{bank:12,bob:14,cycle:3,sprite:[1,2]},
  lightning:{bank:13,bob:5,cycle:3},'gem-grenade':{bank:11,bob:6,cycle:2,sprite:[3,0]},
  'For You!!!':{bank:5,bob:4,cycle:2,sprite:[0,0]},HUG:{bank:7,bob:5,cycle:2,sprite:[1,0]}
};
// Travel is by distance, never ease-out as the visitor approaches its recipient.
function flightProgress(t){return Math.max(0,Math.min(1,t));}
function distanceFrames(fn,steps=240){
  const frames=[];let length=0,last;
  for(let i=0;i<=steps;i++){const t=i/steps,p=fn(t);if(last)length+=Math.hypot(p.x-last.x,p.y-last.y);frames.push({...p,t,offset:length});last=p;}
  return frames.map(p=>({...p,offset:length?p.offset/length:p.t}));
}
function distanceTime(frames,progress){
  const p=flightProgress(progress);let lo=0,hi=frames.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(frames[mid].offset<p)lo=mid;else hi=mid;}
  const a=frames[lo],b=frames[hi],q=(p-a.offset)/Math.max(1e-9,b.offset-a.offset);
  return a.t+(b.t-a.t)*q;
}
function flightBody(effect,t){
  const r=flightRig[effect.id]||{bank:10,bob:7,cycle:2};
  // The envelope controls body banking only, not travel speed.
  const e=Math.sin(Math.PI*t)**2,w=t*Math.PI*2*r.cycle;
  return {angle:r.bank*Math.sin(w)*e,bob:r.bob*Math.cos(w)*e,
    lean:effect.id==='drop'?10*e:effect.id==='twirl'?14*Math.sin(w)*e:0};
}
function motionPortrait(el,pet,enabled){
  const img=el.querySelector('img');
  if(!img||!visitAnimals.has(pet))return;
  const original=img.getAttribute('src');
  if(!enabled)return;
  const moving=new Image();moving.src='mascot-art/motion/'+pet+'.webp';
  const use=()=>{if(el.isConnected&&el.dataset.visitMotion==='active')img.src=moving.src;};
  el.dataset.visitMotion='active';
  if(moving.complete&&moving.naturalWidth)use();else moving.addEventListener('load',use,{once:true});
  return ()=>{el.dataset.visitMotion='still';if(original)img.src=original;};
}
function attachFlightRig(visitor,effect){
  const r=flightRig[effect.id];if(!r?.sprite)return null;
  const prop=visitElement(visitor,'fg-flight-attachment flight-'+effect.id.replace(/[^a-z0-9-]/gi,'-'));
  prop.style.backgroundPosition=(r.sprite[0]*100/3)+'% '+(r.sprite[1]*100/3)+'%';
  return prop;
}
// Prop contact is computed in screen coordinates rather than by fading a stationary target.
function visitDestination(effect,b,w,h,side){
  if(effect.id==='yoyo')return {side,vx:b.x,vy:b.size*.53};
  if(mountedPokes.has(effect.id))return {side,vx:b.x,vy:b.y-b.size*1.45};
  return {side,vx:effect.above?b.x:b.x+side*b.size*1.1,vy:effect.above?b.y-b.size:b.y};
}
function cannonOrigin(w,h,b){
  // All four fully-visible corner centers are candidates. The maximum
  // Euclidean distance is the farthest point in the inset screen rectangle.
  const px=Math.min(w/2,b.size*1.22),py=Math.min(h/2,b.size*1.22);
  return farthestVisitCorner(w,h,b.x,b.y,Math.min(px,py),()=>0);
}
function cannonImpact(b,direction){
  // Contact the upper incoming-facing quarter of the recipient's footprint.
  // Transparent portrait margins mean visible bodies make contact within their boxes.
  const contact=b.size*.84,drop=Math.min(contact*.72,Math.max(b.size*.12,b.y-b.size*.5));
  const reach=Math.sqrt(Math.max(0,contact*contact-drop*drop));
  return {side:-direction,vx:b.x-direction*reach,vy:b.y-drop};
}
function ballisticArc(start,end,clearance){
  // Solve for a physical parabola with an upward launch and downward arrival.
  // The animation traverses its arc length at constant screen speed.
  const apex=Math.min(start.y,end.y)-clearance;
  const rise=Math.sqrt(Math.max(0,start.y-apex)),fall=Math.sqrt(Math.max(0,end.y-apex));
  const gravity=2*(rise+fall)**2,vy=-Math.sqrt(2*gravity*(start.y-apex)),vx=end.x-start.x;
  return {start,end,apex,gravity,vx,vy};
}
function ballisticPoint(arc,t){
  t=Math.max(0,Math.min(1,t));
  return {x:arc.start.x+arc.vx*t,y:arc.start.y+arc.vy*t+arc.gravity*t*t/2,
    dx:arc.vx,dy:arc.vy+arc.gravity*t};
}
function shotRoute(w,h,b,dest,random=Math.random){
  const c=cannonOrigin(w,h,b),direction=b.x>=c.x?1:-1,impact=cannonImpact(b,direction);
  const end={x:impact.vx,y:impact.vy},desiredClearance=Math.max(b.size*.65,Math.min(h*.24,Math.abs(end.x-c.x)*(.15+.05*random())));
  const clearanceAt=start=>Math.max(b.size*.12,Math.min(desiredClearance,Math.min(start.y,end.y)-b.size*.55));
  const flip=direction,scale=b.size*1.65,baseHeading=flip>0?-27:-153;
  const muzzle={x:scale*.42*flip,y:-scale*.22};
  let start={x:c.x+muzzle.x,y:c.y+muzzle.y},arc,aim,angle;
  // Align the muzzle with the initial velocity, including left-facing mirroring.
  for(let i=0;i<80;i++){
    arc=ballisticArc(start,end,clearanceAt(start));aim=Math.atan2(arc.vy,arc.vx);angle=aim*180/Math.PI-baseHeading;
    const r=angle*Math.PI/180;
    const nx=c.x+muzzle.x*Math.cos(r)-muzzle.y*Math.sin(r),ny=c.y+muzzle.x*Math.sin(r)+muzzle.y*Math.cos(r);
    start={x:mix(start.x,nx,.35),y:mix(start.y,ny,.35)};
  }
  arc=ballisticArc(start,end,clearanceAt(start));aim=Math.atan2(arc.vy,arc.vx);angle=aim*180/Math.PI-baseHeading;
  return {cannon:c,start,impact,direction,flip,arc,aim,angle,clearance:clearanceAt(start),distance:distanceFrames(t=>ballisticPoint(arc,t),480)};
}
function cannonPose(shot,recoil=0){
  return visitPose(shot.cannon.x-Math.cos(shot.aim)*recoil,shot.cannon.y-Math.sin(shot.aim)*recoil,shot.angle)+' scaleX('+shot.flip+')';
}
function shotBank(point,direction){return Math.atan2(point.dy,Math.abs(point.dx))*180/Math.PI*.32*direction;}
function mix(a,b,t){return a+(b-a)*t;}
function phase(t,a,b){return flightProgress((t-a)/(b-a));}
function stuntFrame(effect,b,dest,t,w,h,shot){
  const id=effect.id,size=b.size,x=b.x,y=b.y,ride=mountedPokes.has(id);
  const hit=id==='yoyo'?.31:.29,impact=phase(t,0,hit);
  let vx=mix(dest.vx,x,impact),vy=mix(dest.vy,y-(ride?size*.70:0),impact),va=0,vs=1,prop=1;
  let tx=x,ty=y,ta=0,tsx=1,tsy=1,opacity=1,bubble=false;
  if(id==='bubble'){
    // Enclose the resident in the transparent bubble first; drift entirely beyond the top edge.
    vx=x;vy=mix(dest.vy,y,phase(t,.65,1));
    const rise=phase(t,.18,.89);ty=mix(y,-size*1.2,rise);
    tx=x+Math.sin(rise*Math.PI*2)*size*.23;ta=Math.sin(rise*Math.PI*2)*10;bubble=true;
    prop=phase(t,0,.17);
  }else if(id==='cannon'){
    // The impact occurs at the end of the arc, with an immediate impulse in
    // the shot's horizontal direction. No pause or reversal before knock-off.
    const direction=shot?.direction??(x<w/2?-1:1),u=Math.max(0,Math.min(1,t/.84));
    const exit=direction<0?-size*1.5:w+size*1.5;
    tx=mix(x,exit,u);ty=y-size*.85*4*u*(1-u)+size*.55*u*u;
    ta=direction*540*u;tsx=1+.18*Math.sin(Math.PI*Math.min(1,t/.16));tsy=1-.32*Math.sin(Math.PI*Math.min(1,t/.16));
    const settle=phase(t,0,.52);vx=mix(dest.vx,x,settle);vy=mix(dest.vy,y,settle);
    va=shot?shotBank(ballisticPoint(shot.arc,1),direction)*(1-settle):0;
  }else if(id==='twirl'){
    const spin=true;
    const push=phase(t,hit,.88),direction=x<w/2?-1:1;
    tx=mix(x,direction<0?-size*1.5:w+size*1.5,push);
    ty=y-Math.sin(push*Math.PI)*size*1.6;ta=direction*(spin?1080:540)*push;
    const crush=phase(t,hit-.08,hit);tsx=1+.20*crush*(1-push);tsy=1-.38*crush*(1-push);
    vy=mix(vy,y,phase(t,.63,1));va=spin?360*phase(t,hit,.65):0;prop=1-phase(t,.60,.82);
  }else if(id==='yoyo'){
    const down=t<=hit?impact:t<.54?1-phase(t,hit,.54):phase(t,.54,.88);
    vx=x;vy=mix(dest.vy,y,down);va=Math.sin(down*Math.PI)*24;prop=1-phase(t,.84,1);
    const compress=phase(t,hit-.08,hit+.09);tsx=1+.26*compress;tsy=1-.96*compress;ty=y+size*.46*compress;opacity=1-phase(t,.43,.56);
  }else{
    const compress=phase(t,hit-.1,.58);
    tsx=1+.28*compress;tsy=Math.max(.035,1-.965*compress);ty=y+size*.47*compress;
    opacity=1-phase(t,.58,.69);
    vy=mix(vy,y,phase(t,.62,1));
    if(!ride)vs=1-.10*Math.sin(phase(t,hit,.7)*Math.PI);
    prop=1-phase(t,.60,.84);
  }
  return {vx,vy,va,vs,prop,tx,ty,ta,tsx,tsy,opacity,bubble};
}
// The anchor is a function so a redraw or drag during flight resolves to the current mascot.
function startMascotVisit({name,pet,effect,anchor,paint,still=false,onDone=()=>{}}){
  const layer=document.createElement('div');layer.className='poke-layer fg-mascot-visit';
  const visitor=visitElement(layer,'poke-visitor');paint(visitor,pet);
  const balloon=document.createElement('div');balloon.className='poke-balloon';balloon.hidden=true;balloon.setAttribute('role','status');balloon.textContent=effect.caption;
  const who=document.createElement('strong');who.textContent=name;balloon.append(who);layer.append(balloon);document.body.append(layer);
  const timers=[],hiddenTargets=new Set();let stopped=false,frame,target=null;
  const after=(ms,fn)=>timers.push(setTimeout(()=>{if(!stopped)fn();},ms));
  const hide=el=>{if(el){hiddenTargets.add(el);el.classList.add('fg-visit-hidden');}};
  const stop=()=>{if(stopped)return;stopped=true;timers.forEach(clearTimeout);cancelAnimationFrame(frame);hiddenTargets.forEach(el=>el.classList.remove('fg-visit-hidden'));layer.remove();onDone();};
  const bounds=()=>{const el=anchor?.(),r=el?.getBoundingClientRect();return r?.width?{el,x:r.left+r.width/2,y:r.top+r.height/2,size:r.width}:{el:null,x:innerWidth/2,y:innerHeight*.5,size:52};};
  const initial=bounds(),size=initial.size;visitor.style.width=visitor.style.height=size+'px';
  const isPoke=effect.kind==='poke',physical=physicalPokes.has(effect.id);
  let lastX=initial.x,lastY=initial.y,side=initial.x<innerWidth/2?1:-1;
  const shot=effect.id==='cannon'?shotRoute(innerWidth,innerHeight,initial):null;
  const location=b=>shot?cannonImpact(b,shot.direction):visitDestination(effect,b,innerWidth,innerHeight,side);
  const first=location(initial);
  const path=mascotFlight(innerWidth,innerHeight,initial.x,initial.y,size,effect.above,Math.random,
    {end:{x:first.vx,y:first.vy},start:shot?.start,control:shot?.control});
  const end=path.at(-1);
  const reduced=still||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body=visitor.querySelector('img'),restoreArt=motionPortrait(visitor,pet,!reduced);
  const rig=reduced?null:attachFlightRig(visitor,effect);
  if(mountedPokes.has(effect.id))rig?.classList.add('fg-mounted-prop');
  const cannon=!reduced&&shot?visitElement(layer,'fg-launch-cannon'):null;
  if(cannon){visitor.style.opacity='0';cannon.style.width=cannon.style.height=size*1.65+'px';cannon.style.transform=cannonPose(shot);}
  let string=null;
  function fly(now){
    if(stopped)return;
    const t=Math.min(1,(now-start)/pokeImpactMs),launch=shot ? .13 : 0,travel=Math.max(0,(t-launch)/(1-launch)),p=flightProgress(travel),pointOnPath=flightPoint(path,p);
    const anchorNow=bounds(),follow=.24+.76*t**12;lastX+=(anchorNow.x-lastX)*follow;lastY+=(anchorNow.y-lastY)*follow;
    const dest=location({x:lastX,y:lastY,size:anchorNow.size}),weight=p*p*p,pose=flightBody(effect,t);
    if(shot){
      const point=ballisticPoint(shot.arc,distanceTime(shot.distance,travel)),track=travel*travel*travel;
      // Drag tracking is a smooth late correction; ordinary flights retain
      // the exact solved parabola from the visible cannon muzzle.
      const x=point.x+(dest.vx-shot.impact.vx)*track,y=point.y+(dest.vy-shot.impact.vy)*track;
      visitor.style.transform=visitPose(x,y,shotBank(point,shot.direction));
      visitor.style.opacity=t<launch?'0':'1';
      const kick=Math.sin(Math.PI*phase(t,launch,launch+.12))*size*.18;
      cannon.style.transform=cannonPose(shot,kick);cannon.style.opacity=String(1-phase(t,.68,.96));
    }else{
      const x=pointOnPath.x+(dest.vx-end.x)*weight,y=pointOnPath.y+(dest.vy-end.y)*weight;
      visitor.style.transform=visitPose(x,y,pose.angle);
    }
    if(body)body.style.transform=shot?'':'rotate('+pose.lean+'deg)';
    if(t<1)frame=requestAnimationFrame(fly);
  }
  function settleHold(){
    target?.remove();rig?.remove();string?.remove();cannon?.remove();restoreArt?.();visitor.classList.remove('poke-prop');
    visitor.style.opacity='1';body?.getAnimations?.().forEach(a=>a.cancel());if(body)body.style.transform='';
    // Clear effect-only decorations, so the replacement pose remains crisp and still.
    layer.className='poke-layer fg-mascot-visit fg-visit-hold';
    if(isPoke)for(const prop of layer.querySelectorAll('.fg-visit-prop'))prop.remove();
    balloon.hidden=false;
    const holdFrame=()=>{if(stopped)return;const b=bounds(),dest=location(b);
      if(isPoke)hide(b.el);
      const x=isPoke?b.x:dest.vx,y=isPoke?b.y:dest.vy;
      visitor.style.width=visitor.style.height=b.size+'px';visitor.style.transform=visitPose(x,y);
      const bw=balloon.offsetWidth,bh=balloon.offsetHeight,up=y-b.size*.6-bh;
      balloon.style.left=Math.max(4,Math.min(innerWidth-bw-4,x-bw/2))+'px';
      balloon.style.top=Math.max(4,Math.min(innerHeight-bh-4,up>=4?up:y+b.size*.6))+'px';
      frame=requestAnimationFrame(holdFrame);
    };
    holdFrame();after(peekHoldMs,stop);
  }
  const start=performance.now();
  if(reduced)visitor.hidden=true;else frame=requestAnimationFrame(fly);
  after(pokeImpactMs,()=>{
    cancelAnimationFrame(frame);if(!physical)rig?.remove();cannon?.remove();if(body)body.style.transform='';visitor.hidden=false;visitor.style.opacity='1';
    const b=bounds(),{vx,vy}=location(b);visitor.style.transform=visitPose(vx,vy,shot?shotBank(ballisticPoint(shot.arc,1),shot.direction):0);
    if(isPoke&&b.el){
      hide(b.el);
      if(!reduced){target=visitElement(layer,'poke-roller');layer.prepend(target);paint(target,b.el.dataset.pet);target.style.width=target.style.height=b.size+'px';target.style.transform=visitPose(b.x,b.y);}
    }
    const scene={layer,visitor,target,x:b.x,y:b.y,vx,vy,side,size:b.size,actionMs:effect.actionMs,after};
    if(!reduced){
      effect.play(scene);
      if(isPoke&&physical){
        const bubble=effect.id==='bubble'&&target?visitElement(target,'fg-target-bubble'):null;
        if(effect.id==='yoyo')string=visitElement(layer,'fg-yoyo-string');
        const actionStart=performance.now();
        const perform=now=>{if(stopped)return;const t=Math.min(1,(now-actionStart)/effect.actionMs),live=bounds(),dest=location(live);hide(live.el);
          const q=stuntFrame(effect,live,dest,t,innerWidth,innerHeight,shot);
          visitor.style.width=visitor.style.height=live.size+'px';visitor.style.transform=visitPose(q.vx,q.vy,q.va,q.vs);
          if(rig)rig.style.opacity=String(q.prop);
          if(target){target.style.width=target.style.height=live.size+'px';target.style.transform=visitPose(q.tx,q.ty,q.ta)+' scale('+q.tsx+','+q.tsy+')';target.style.opacity=String(q.opacity);}
          if(bubble){bubble.style.opacity=String(q.prop);bubble.style.transform='scale('+(.75+.25*q.prop)+')';}
          if(string){string.style.left=live.x+'px';string.style.top='0';string.style.height=Math.max(0,q.vy+live.size*.4)+'px';string.style.opacity=String(q.prop);}
          if(t<1)frame=requestAnimationFrame(perform);
        };frame=requestAnimationFrame(perform);
      }else if(isPoke){
        // Let the trick finish before the displaced mascot exits and the visitor takes its place.
        if(target)target.animate([{opacity:1,offset:0},{opacity:1,offset:.57},{opacity:0,offset:.82},{opacity:0,offset:1}],{duration:effect.actionMs,fill:'both',easing:'linear'});
        const actionStart=performance.now();
        const moveIntoSeat=now=>{if(stopped)return;const t=Math.min(1,(now-actionStart)/effect.actionMs),live=bounds(),dest=location(live);hide(live.el);
          const q=flightProgress((t-.62)/.38);
          visitor.style.transform=visitPose(dest.vx+(live.x-dest.vx)*q,dest.vy+(live.y-dest.vy)*q);
          visitor.style.width=visitor.style.height=live.size+'px';
          if(t<1)frame=requestAnimationFrame(moveIntoSeat);
        };frame=requestAnimationFrame(moveIntoSeat);
      }
    }
    after(effect.actionMs,()=>{cancelAnimationFrame(frame);settleHold();});
  });
  return {stop,layer};
}
// Position persistence is device local. Each mascot holds its own screen-relative point.
function bindMascotDrag(el,onMove){
  let drag=null;el.style.touchAction='none';
  el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();const r=el.getBoundingClientRect();drag={id:e.pointerId,dx:e.clientX-r.left-r.width/2,dy:e.clientY-r.top-r.height/2};el.setPointerCapture(e.pointerId);});
  el.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const r=el.getBoundingClientRect(),half=r.width/2;
    const x=Math.max(half,Math.min(innerWidth-half,e.clientX-drag.dx)),y=Math.max(half,Math.min(innerHeight-half,e.clientY-drag.dy));onMove(x,y);});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>{drag=null;});
}
