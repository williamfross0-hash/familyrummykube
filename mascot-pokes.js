// Shared mascot visit choreography. All Pokes and Peeks use the same timing.
// Flight: 5 seconds. Perform the action, then show the speech bubble for 2 seconds.
const pokeImpactMs=5000, peekHoldMs=2000, pokeEndMs=8200;
const mascotPokes=makeVisitRegistry(),mascotPeeks=makeVisitRegistry();
// One shuffled deck of friendly, game-only Poke speech lines per page session.
// Each mounted visit keeps its one line for its whole display; Peeks are untouched.
const pokeBanterLines=Object.freeze([
  "That strategy needs a snack break.",
  "Your dice are asking for directions.",
  "Big plans, little results!",
  "Did your game plan take a nap?",
  "Nice try, champion of almost!",
  "Your comeback is buffering.",
  "That move came with training wheels.",
  "Oops! The board disagreed.",
  "Your game plan is on vacation.",
  "Even the pieces looked surprised.",
  "That was beautifully questionable.",
  "Your plan has plot holes.",
  "Bold move. Wrong universe!",
  "The board called. It wants a rematch.",
  "Your strategy is a work in progress.",
  "Oops, that square was a trap!",
  "Your next move owes you an apology.",
  "Not your finest game-board thought.",
  "That move needs a second opinion.",
  "Someone tickle those lucky dice!",
  "Your cards are filing a complaint.",
  "That was a very scenic detour.",
  "Great confidence. Interesting outcome.",
  "Your move took the long way home.",
  "Even my mascot saw that coming.",
  "Your luck is doing cartwheels.",
  "Your plan rolled a natural oops.",
  "Oops! Strategy has left the chat.",
  "Your game face deserves a trophy.",
  "Did your pieces switch teams?",
  "That was a legendary almost.",
  "The scoreboard is feeling spicy.",
  "Nice bluff, suspiciously obvious!",
  "Your tactics need a software update.",
  "The dice said not today!",
  "Your pieces need a motivational talk.",
  "Your plan is wonderfully wobbly.",
  "That move belongs in the blooper reel.",
  "Your luck went sightseeing.",
  "That was a high-quality oops!",
  "Board games: one. Your plan: zero.",
  "Your shortcut was a scenic route.",
  "Your cards are playing hard to get.",
  "That move needs a tiny helmet.",
  "Your strategy is making jazz hands.",
  "Guess the board has other ideas!",
  "Your lucky charm needs batteries.",
  "Your tactics are still warming up.",
  "That was a spectacular detour.",
  "Your plan has a surprise ending.",
  "Nice try, fearless button presser!",
  "Your victory speech might have to wait.",
  "The dice are being dramatic again.",
  "Your move just invented a new sport.",
  "Your plan tripped over its shoelaces.",
  "Oops! The board has receipts.",
  "Your strategy is currently loading.",
  "Your cards forgot their lines.",
  "That move did not read the manual.",
  "Your lucky streak took a coffee break.",
  "Your game plan needs a compass.",
  "Your tactics are a little too creative.",
  "That move gets points for style!",
  "Your grand plan has gone rogue.",
  "Your dice are in their rebellious era.",
  "Almost brilliant, almost!",
  "Your board is practicing mischief.",
  "That was a daring little disaster.",
  "Your luck needs a tune-up.",
  "Your victory parade missed a turn.",
  "Your mascot is trying not to giggle.",
  "That plan had excellent enthusiasm.",
  "Someone teach those pieces teamwork!",
  "Your cards are keeping big secrets.",
  "Your strategy took a wrong exit.",
  "That move needs a map.",
  "Your game plan went off-script.",
  "Your dice just pulled a prank.",
  "That was a masterclass in almost.",
  "Your comeback is stuck in traffic.",
  "Your lucky socks need recharging.",
  "The board says try again, superstar!",
  "Your next move better wear a cape.",
  "Your plan has a hilarious twist.",
  "Your tactics need a pep talk.",
  "Those pieces are having a party.",
  "That move had very big feelings.",
  "Your score needs some cheering up.",
  "That was a sneaky little stumble!",
  "Your strategy has sprouted wheels.",
  "Your cards chose comedy today.",
  "The board is roasting your plan.",
  "Your move almost fooled my mascot.",
  "Your next trick better be good!",
  "Fortune has a wicked sense of humor.",
  "Now that was a creative misfire.",
  "Your game plan needs a reboot.",
  "Your lucky dice are on a break.",
  "That was impressive in reverse!",
  "The dice deserve their own sitcom.",
  "Your strategy went into airplane mode.",
  "Your pieces need a team meeting.",
  "Your opening move had star energy.",
  "Your victory lap hit a speed bump.",
  "That move was all sparkle, no magic.",
  "Your comeback has stage fright.",
  "The board keeps stealing your thunder.",
  "Your tactics just missed the bus.",
  "Your plans are playing hide-and-seek.",
  "Tell the score it is your turn!",
  "Your game plan needs a GPS.",
  "Nice try, grandmaster of maybes!",
  "Your lucky turn is fashionably late.",
  "Your cards are keeping the suspense alive.",
  "The dice just auditioned for a sitcom.",
  "That move just took a comedy bow.",
  "Your pieces have a flair for the dramatic.",
  "That was a triumph of confidence!",
  "Your plan got booped by the board.",
  "Your tactics have wandered off."
]);
let pokeBanterBag=[],lastPokeBanter=null;
let pokeBanterSeed=(Date.now()^Math.floor((globalThis.performance?.now?.()||0)*1000))>>>0;
function pokeBanterRandom(){
  // Independent randomness: never consume the movement/entry Math.random stream.
  if(typeof globalThis.crypto?.getRandomValues==='function')return globalThis.crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
  pokeBanterSeed=(Math.imul(pokeBanterSeed,1664525)+1013904223)>>>0;
  return pokeBanterSeed/4294967296;
}
function nextPokeBanter(random=pokeBanterRandom){
  if(!pokeBanterBag.length){
    pokeBanterBag=[...pokeBanterLines];
    for(let i=pokeBanterBag.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [pokeBanterBag[i],pokeBanterBag[j]]=[pokeBanterBag[j],pokeBanterBag[i]];
    }
    // Avoid an immediate repetition even across two fully consumed decks.
    const n=pokeBanterBag.length-1;
    if(n>0&&pokeBanterBag[n]===lastPokeBanter)[pokeBanterBag[0],pokeBanterBag[n]]=[pokeBanterBag[n],pokeBanterBag[0]];
  }
  lastPokeBanter=pokeBanterBag.pop();return lastPokeBanter;
}
// Separate encouragement deck for Peeks. Never consume or reset the Poke deck.
const peekEncouragementLines=Object.freeze([
  "You've got this!",
  "Keep going, superstar!",
  "Every move is a fresh chance.",
  "Great effort, keep it up!",
  "Believe in your next move!",
  "Look at you go!",
  "One step closer!",
  "You're finding your rhythm.",
  "Keep shining!",
  "Your turn to sparkle!",
  "Wonderful teamwork!",
  "Trust your game plan.",
  "Play on, champion!",
  "You're getting better every turn.",
  "What a fantastic try!",
  "Keep that brave game face!",
  "Small steps, big progress!",
  "You're building momentum.",
  "Good thinking!",
  "Your hard work shows.",
  "Keep reaching for that win!",
  "Way to stay curious!",
  "Keep the good vibes going!",
  "You're a joy to play with.",
  "Bring on the next challenge!",
  "Stay positive, play proud!",
  "You're making magic happen.",
  "Your focus is impressive.",
  "Go for it, game buddy!",
  "Make that next move count!",
  "You can bounce back!",
  "Enjoy every turn.",
  "Keep those ideas coming!",
  "Your determination inspires.",
  "That was a clever idea!",
  "You've got great game spirit.",
  "Take it one turn at a time.",
  "Your best is worth celebrating.",
  "Well done, keep exploring!",
  "Keep trying new strategies.",
  "You're on the right track.",
  "A little progress is still progress.",
  "I'm cheering you on!",
  "You've got plenty of possibilities.",
  "Keep believing in yourself.",
  "Nice thinking ahead!",
  "Wonderful sportsmanship!",
  "Way to roll with it!",
  "You're a wonderfully creative player.",
  "Your courage is showing.",
  "Keep that friendly spirit!",
  "Every try teaches something.",
  "You've got more moves in you.",
  "Go, go, game hero!",
  "That was a spirited effort!",
  "Keep your head high.",
  "Your next chance awaits!",
  "A fresh turn, a fresh smile.",
  "The fun is just beginning.",
  "Keep up the great energy!",
  "You've made this game brighter.",
  "Your patience is paying off.",
  "You're playing with heart.",
  "Keep aiming high!",
  "Great ideas are brewing.",
  "Your effort deserves applause.",
  "You're growing stronger.",
  "Keep making your own path.",
  "You're part of the fun!",
  "Be proud of how you play.",
  "That was a brave choice.",
  "Keep the momentum!",
  "You're ready for another round.",
  "Every player has their moment.",
  "You've got a brilliant opportunity.",
  "Keep exploring your options.",
  "Your creativity is showing.",
  "That's the spirit!",
  "Stay focused, have fun!",
  "You're making this memorable.",
  "Keep enjoying the challenge.",
  "You bring such good energy.",
  "Every game is a new adventure.",
  "Keep giving it your all.",
  "You've got a winning attitude.",
  "You're a terrific teammate!",
  "What a fun move!",
  "Keep carrying that confidence.",
  "You're doing wonderfully.",
  "Your persistence is admirable.",
  "You've got the spirit of a champion.",
  "Keep your smile and play on!",
  "You're learning with every move.",
  "Trust your instincts.",
  "Keep that spark alive!",
  "I'm rooting for you!",
  "Your cleverness is growing.",
  "That was a lovely effort.",
  "You're ready to shine.",
  "Keep the adventure rolling!",
  "Your ideas make a difference.",
  "Every turn brings possibility.",
  "You're making great strides.",
  "Keep moving forward!",
  "Nice move, game friend!",
  "You can turn things around.",
  "Your effort is something to celebrate.",
  "Let's keep the fun rolling!",
  "Your kindness makes the game better.",
  "You're a star at the table.",
  "Keep discovering new tricks.",
  "Look how far you've come!",
  "You've got amazing potential.",
  "What a positive player!",
  "Celebrate your progress!",
  "Keep playing with joy.",
  "You've got a bright game ahead.",
  "Your resilience is awesome.",
  "Make this turn yours!",
  "Keep being your awesome self!"
]);
let peekEncouragementBag=[],lastPeekEncouragement=null;
let peekEncouragementSeed=(Date.now()^Math.floor((globalThis.performance?.now?.()||0)*1000)^0x9e3779b9)>>>0;
function peekEncouragementRandom(){
  // Keep the Poke and movement random streams independent.
  if(typeof globalThis.crypto?.getRandomValues==='function')return globalThis.crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
  peekEncouragementSeed=(Math.imul(peekEncouragementSeed,1664525)+1013904223)>>>0;
  return peekEncouragementSeed/4294967296;
}
function nextPeekEncouragement(random=peekEncouragementRandom){
  if(!peekEncouragementBag.length){
    peekEncouragementBag=[...peekEncouragementLines];
    for(let i=peekEncouragementBag.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [peekEncouragementBag[i],peekEncouragementBag[j]]=[peekEncouragementBag[j],peekEncouragementBag[i]];
    }
    const n=peekEncouragementBag.length-1;
    if(n>0&&peekEncouragementBag[n]===lastPeekEncouragement)[peekEncouragementBag[0],peekEncouragementBag[n]]=[peekEncouragementBag[n],peekEncouragementBag[0]];
  }
  lastPeekEncouragement=peekEncouragementBag.pop();return lastPeekEncouragement;
}
function visitSpeechCaption(effect){return effect.kind==='poke'?nextPokeBanter():effect.kind==='peek'?nextPeekEncouragement():effect.caption;}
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
// Crisp contact effects, using the existing actual prop artwork rather than emoji.
function visitPop(s,corn){
  const ring=visitProp(s,'fg-pop-ring','',s.x,s.y);
  animateVisit(ring,[{transform:visitPose(s.x,s.y,0,.7),opacity:1},{transform:visitPose(s.x,s.y,0,2.7),opacity:0}],520);
  for(let i=0;i<14;i++){
    const p=visitProp(s,corn?'fg-pop-kernel':'fg-pop-fragment','',s.x,s.y);
    const a=i*Math.PI*2/14,rad=s.size*(1.1+Math.random()*1.35);
    p.style.width=p.style.height=s.size*(corn?.36:.16)+'px';
    animateVisit(p,[{transform:visitPose(s.x,s.y,0,.45),opacity:1},{transform:visitPose(s.x+Math.cos(a)*rad,s.y+Math.sin(a)*rad,150,1),opacity:.95},{transform:visitPose(s.x+Math.cos(a)*rad*1.3,s.y+Math.sin(a)*rad*1.3+s.size*.35,240,.6),opacity:0}],Math.min(650,s.actionMs*.43));
  }
}
function visitImplosion(s){
  for(let i=0;i<3;i++){
    const p=visitProp(s,'fg-implosion-ring','',s.x,s.y);
    animateVisit(p,[{transform:visitPose(s.x,s.y,i*40,2.6+i*.35),opacity:.7},{transform:visitPose(s.x,s.y,240+i*40,.18),opacity:0}],s.actionMs*.58);
  }
}
function visitPhoto(s){
  const flash=visitProp(s,'fg-camera-flash','',s.x,s.y);
  animateVisit(flash,[{opacity:0,transform:visitPose(s.x,s.y,0,.35)},{opacity:.95,transform:visitPose(s.x,s.y,0,1.6),offset:.26},{opacity:0,transform:visitPose(s.x,s.y,0,2.1)}],290);
  const photo=visitProp(s,'fg-floating-photo','',s.x,s.y),portrait=visitElement(photo,'fg-photo-portrait');
  if(s.paint&&s.targetPet)s.paint(portrait,s.targetPet);
  photo.style.width=s.size*1.02+'px';photo.style.height=s.size*1.28+'px';
  const endY=-s.size*1.5,points=distanceFrames(t=>({x:s.x+Math.sin(t*Math.PI)*s.size*.6,y:mix(s.y,endY,t)}),90);
  animateVisit(photo,points.map(p=>({offset:p.offset,transform:visitPose(p.x,p.y,Math.sin(p.t*Math.PI*2)*12,1),opacity:1})),s.actionMs*.77);
}
function drawVisitLightning(s){
  const canvas=document.createElement('canvas');canvas.className='fg-lightning-zap';s.layer.append(canvas);
  const direction=s.vx>s.x?-1:1,from=s.vx+direction*s.size*.40,to=s.x-direction*s.size*.40;
  const width=Math.max(6,Math.abs(to-from)),height=s.size*.8,dpr=Math.min(2,typeof devicePixelRatio==='number'?devicePixelRatio:1);
  canvas.style.left=Math.min(from,to)+'px';canvas.style.top=(s.y-height/2)+'px';canvas.style.width=width+'px';canvas.style.height=height+'px';
  canvas.width=Math.ceil(width*dpr);canvas.height=Math.ceil(height*dpr);
  const ctx=canvas.getContext?.('2d');if(!ctx)return;
  function bolt(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    const n=Math.max(6,Math.ceil(width/10)),points=Array.from({length:n+1},(_,i)=>({x:i/n*width,y:height/2+(i===0||i===n?0:(Math.random()-.5)*height*.55)}));
    function stroke(points,color,line,glow){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=line;ctx.shadowColor='#75cbff';ctx.shadowBlur=glow;ctx.stroke();}
    stroke(points,'rgba(65,148,255,.55)',7,10);stroke(points,'#80dfff',3.8,4);stroke(points,'#f8ffff',1.5,1);
    for(let i=2;i<n;i+=3){const p=points[i],q={x:Math.min(width,p.x+width*.15),y:p.y+(i%2?1:-1)*height*.34};stroke([p,{x:(p.x+q.x)/2,y:q.y*.75+p.y*.25},q],'#93dcff',1.2,3);}
  }
  bolt();for(const ms of [105,210,315,420])s.after(ms,bolt);
  s.after(510,()=>animateVisit(canvas,[{opacity:1},{opacity:0}],150));s.after(680,()=>canvas.remove());
}
function positionUfoBeam(beam,x,y,tx,ty,size,intensity){
  if(!beam)return;const dx=tx-x,dy=ty-y,len=Math.max(0,Math.hypot(dx,dy));
  beam.style.left=x+'px';beam.style.top=y+'px';beam.style.width=size*(.65+1.05*intensity)+'px';beam.style.height=len+'px';
  beam.style.transform='translateX(-50%) rotate('+(-Math.atan2(dx,dy)*180/Math.PI)+'deg)';beam.style.opacity=String(intensity);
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
poke('bump','Boop','Booped by',false,s=>{s.after(s.actionMs*.53,()=>visitPop(s,false));},1750);
poke('cannon','Beep','Beeped by',true,s=>visitBurst(s,['💥','✨'],10,0),1750);
poke('drop','Squish','Squished by',true,s=>visitBurst(s,['🌸','✨'],10,340),1500);
poke('bubble','Bubble','Bubbled away by',true,s=>visitBurst(s,['🫧','✨'],7,200),2200);
poke('twirl','Twirl','Spun silly by',true,s=>visitBurst(s,['🎵','✨'],8,350),2000);
poke('tada','Ta-da','Upstaged by',true,s=>{s.after(s.actionMs*.17,()=>visitImplosion(s));},1900);
poke('ufo','UFO','Beamed up by',true,s=>{},2050);
poke('photo','Photo Bomb','Photobombed by',true,s=>s.after(s.actionMs*.20,()=>visitPhoto(s)),2100);
poke('popcorn','Popcorn','Outpopped by',true,s=>s.after(s.actionMs*.48,()=>visitPop(s,true)),1800);
poke('yoyo','Yo-yo','Taken for a spin by',true,s=>visitBurst(s,['💧','💫'],9,650),2200);
poke('lightning','Lightning Bolt','Zapped by',false,s=>{visitorMotion(s,[neutral,'rotate(8deg)',neutral]);targetMotion(s,[neutral,...shake]);drawVisitLightning(s);},1500);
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
// Original art and locomotion strips have different transparent margins.
// Calibrated from the longest visible alpha>32 span divided by the fitted
// canvas side, using every frame of the 28 shipped gaits and 13 motion clips.
// Normalize each variant to the largest span for that pet, never shrink the
// larger artwork. One fixed multiplier per variant preserves natural pose
// changes; no per-frame rescaling or receiver/seat changes. CSS scale is
// independent of the transforms used for banking, mirroring and stunts.
const visitPortraitScales={
  "fox":[1.0,1.0827,1.1707],
  "dragon":[1.0,1.0213,1.036],
  "cat":[1.0,1.0909,1.1707],
  "penguin":[1.0,1.1901,1.2],
  "bee":[1.0,1.2522,1.1613],
  "octopus":[1.0,1.1163,1.1429],
  "rabbit":[1.0,1.125,1.2],
  "turtle":[1.0,1.1163,1.2101],
  "bat":[1.0,1.0435,1.0588],
  "kangaroo":[1.0,1.0511,1.1901],
  "crab":[1.0,1.0667,1.1803],
  "dolphin":[1.0,1.0286,1.2101],
  "butterfly":[1.0,1.0992,1.0827],
  "troll-daisy":[1.0,1.0748,1.0],
  "troll-orion":[1.0,1.007,1.0],
  "troll-riff":[1.0,1.0,1.0],
  "troll-maple":[1.0345,1.0,1.0345],
  "troll-coral":[1.0,1.0746,1.0],
  "troll-clover":[1.0,1.036,1.0],
  "troll-frost":[1.0,1.0,1.0],
  "troll-copper":[1.0345,1.0,1.0345],
  "troll-prism":[1.0,1.0,1.0],
  "troll-cinder":[1.0,1.0412,1.0],
  "cartoon-orbit":[1.0,1.0575,1.0],
  "cartoon-reef":[1.0305,1.0,1.0305],
  "cartoon-cloud":[1.0638,1.0,1.0638],
  "cartoon-dino":[1.0638,1.0,1.0638],
  "cartoon-moth":[1.0121,1.0,1.0121],
};
function visitArtScale(pet,variant=0){return visitPortraitScales[pet]?.[variant]??1;}
function motionPortrait(el,pet,enabled){
  const img=el.querySelector('img');
  if(!img||!visitAnimals.has(pet))return;
  const original=img.getAttribute('src');
  if(!enabled)return;
  const moving=new Image();moving.src='mascot-art/motion/'+pet+'.webp';
  const use=()=>{if(el.isConnected&&el.dataset.visitMotion==='active'){img.src=moving.src;img.style.scale=String(visitArtScale(pet,2));}};
  el.dataset.visitMotion='active';
  if(moving.complete&&moving.naturalWidth)use();else moving.addEventListener('load',use,{once:true});
  return ()=>{el.dataset.visitMotion='still';if(original)img.src=original;img.style.scale=String(visitArtScale(pet));};
}
// Dedicated locomotion strips: six articulated full-body poses facing right.
const travelGaits={
  fox:{stride:1.18},cat:{stride:1.08},rabbit:{stride:1.28},turtle:{stride:.76},
  dragon:{stride:1.12},penguin:{stride:.78},kangaroo:{stride:1.52},crab:{stride:.95},
  bee:{stride:.52},octopus:{stride:1.1},bat:{stride:.70},dolphin:{stride:1.44},butterfly:{stride:.64},
  'troll-daisy':{stride:.78},'troll-orion':{stride:.82},'troll-riff':{stride:.83},'troll-maple':{stride:.81},
  'troll-coral':{stride:.91},'troll-clover':{stride:.78},'troll-frost':{stride:1.37},'troll-copper':{stride:.83},
  'troll-prism':{stride:1.35},'troll-cinder':{stride:.88},
  'cartoon-orbit':{stride:.9},'cartoon-reef':{stride:1.2},'cartoon-cloud':{stride:1.4},'cartoon-dino':{stride:1.05},'cartoon-moth':{stride:.65}
};
function selfPropelledVisit(effect){return !mountedPokes.has(effect.id)&&effect.id!=='yoyo'&&effect.id!=='cannon';}
function pathLength(path){return path.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-path[i].x,p.y-path[i].y),0);}
function gaitPhase(pet,distance,size){
  const spec=travelGaits[pet]||{stride:1},cycles=distance/Math.max(1,size*spec.stride),phase=cycles-Math.floor(cycles);
  return {phase,frame:Math.min(5,Math.floor(phase*6)),cycles};
}
function attachLocomotion(visitor,pet,effect,reduced){
  if(reduced||!selfPropelledVisit(effect))return null;
  const body=visitor.querySelector('img');if(!body)return null;
  const spec=travelGaits[pet],rolling=pet==='poke-smiley';
  let pending=null,sprite=null,ready=false,ended=false,face=1,lastDistance=0,roll=0,normalizedDistance=0;
  if(spec){
    sprite=visitElement(visitor,'fg-locomotion-sprite');
    sprite.style.scale=String(visitArtScale(pet,1));
    const image=new Image(),url='mascot-art/gait/'+pet+'.webp';
    image.src=url;const show=()=>{if(ended||!sprite.isConnected)return;sprite.style.backgroundImage='url("'+url+'")';sprite.style.opacity='1';body.style.visibility='hidden';ready=true;};
    if(image.decode)pending=image.decode().then(()=>{show();return ready;},()=>false);
    else if(image.complete&&image.naturalWidth)show();
    else pending=new Promise(resolve=>{
      image.addEventListener('load',()=>{show();resolve(ready);},{once:true});
      image.addEventListener('error',()=>resolve(false),{once:true});
    });
  }
  return {
    pending,
    step(distance,size,dx,dy){
      // The phase advances by path distance, preserving the gait even when
      // device scale or the randomized curve changes. Turning mirrors the art.
      if(Math.abs(dx)>.08)face=dx>0?1:-1;
      const delta=Math.max(0,distance-lastDistance);lastDistance=distance;
      if(rolling){roll+=delta/Math.max(1,size*.49)*180/Math.PI*face;body.style.transform='rotate('+roll+'deg)';return;}
      normalizedDistance+=delta*64/Math.max(1,size);
      const p=gaitPhase(pet,normalizedDistance,64);
      if(sprite){sprite.style.backgroundPosition=(p.frame*20)+'% 50%';sprite.style.transform='scaleX('+face+')';}
      if(!ready){
        // An undecoded asset may briefly show the original portrait moving
        // with the correct distance-based gait cadence; no frozen first frame.
        const wave=Math.sin(p.phase*Math.PI*2),lift=Math.abs(Math.sin(p.phase*Math.PI))*3;
        body.style.transform='translateY('+(-lift)+'%) rotate('+(wave*5*face)+'deg) scaleX('+face+')';
      }
    },
    restore(){ended=true;sprite?.remove();body.style.visibility='';body.style.transform='';}
  };
}
function attachFlightRig(visitor,effect){
  const r=flightRig[effect.id];if(!r?.sprite)return null;
  const prop=visitElement(visitor,'fg-flight-attachment flight-'+effect.id.replace(/[^a-z0-9-]/gi,'-'));
  prop.style.backgroundPosition=(r.sprite[0]*100/3)+'% '+(r.sprite[1]*100/3)+'%';
  return prop;
}
// Prop contact is computed in screen coordinates rather than by fading a stationary target.
function visitDestination(effect,b,w,h,side){
  if(effect.id==='bump')return {side,vx:b.x+side*b.size*.84,vy:b.y};
  if(effect.id==='yoyo')return {side,vx:b.x,vy:b.size*.53};
  if(mountedPokes.has(effect.id))return {side,vx:b.x,vy:b.y-b.size*1.45};
  if(effect.id==='lightning'||effect.id==='gem-grenade'){
    const room=side>0?w-b.x-b.size*.55:b.x-b.size*.55;
    return {side,vx:b.x+side*Math.max(0,Math.min(b.size*2.5,room)),vy:b.y};
  }
  return {side,vx:effect.above?b.x:b.x+side*b.size*1.1,vy:effect.above?b.y-b.size:b.y};
}
function cannonObstacles(layer,w,h){
  if(!document.querySelectorAll)return [];
  const selector='header,button,input,select,textarea,canvas,svg,img,video,label,[role="status"],[role="button"],[role="dialog"],.rummy-tile,.castle-card,.uno-card,.skipbo-card,.word-tile,.num-card,.special-face,.domino-piece,.counted-deck,.sol-lane,.table-stack,.card,.hint,.opponent,.fg-local-mascot,.demo-resident,.table-seat,.studio-pet,.seat-portrait,.estate-board,.game-board,.board-grid,[class$="-board"],[class$="-rack"],[class*="turn-status"],[class*="control-panel"],[class*="public-pile"],[class*="card-pile"],[class*="money-stack"]';
  const seen=new Set(),rects=[];
  const items=new Set(document.querySelectorAll(selector));
  for(const el of document.querySelectorAll('div,span,p,small,strong,h1,h2,h3,h4'))if(!el.childElementCount&&el.textContent?.trim())items.add(el);
  for(const el of items){
    if(layer.contains?.(el))continue;
    const r=el.getBoundingClientRect(),style=getComputedStyle(el);
    if(!r.width||!r.height||style.visibility==='hidden'||style.display==='none'||Number(style.opacity)===0||r.right<=0||r.bottom<=0||r.left>=w||r.top>=h)continue;
    if(r.width*r.height>w*h*.94)continue; // whole scene/background, not a screen item
    const key=[r.left,r.top,r.right,r.bottom].map(Math.round).join(':');if(seen.has(key))continue;seen.add(key);
    rects.push({left:Math.max(0,r.left),top:Math.max(0,r.top),right:Math.min(w,r.right),bottom:Math.min(h,r.bottom)});
  }
  return rects;
}
function cannonOrigin(w,h,b,obstacles=[]){
  const base=b.size*1.65,px=Math.min(w/2,b.size*1.22),py=Math.min(h/2,b.size*1.22);
  if(!obstacles.length){return {...farthestVisitCorner(w,h,b.x,b.y,Math.min(px,py),()=>0),width:base,clear:true};}
  // Full rotated square plus recoil clearance must fit inside a free gap.
  // Test widest artwork first, then progressively smaller complete cannons.
  for(let width=base;width>=10;width*=.82){
    const pad=width*Math.SQRT1_2+b.size*.18+2;
    if(2*pad>w||2*pad>h)continue;
    // The maximum-distance point of a free axis-aligned region is a corner.
    // Candidate x coordinates are viewport/expanded-obstacle boundaries;
    // find the lowest and highest available y at each x without a grid.
    const xs=new Set([pad,w-pad]);
    for(const r of obstacles)for(const x of [r.left-pad,r.right+pad])if(x>=pad&&x<=w-pad)xs.add(x);
    let best=null;
    for(const x of xs){
      const occupied=obstacles.filter(r=>x+pad>r.left+1e-7&&x-pad<r.right-1e-7)
        .map(r=>[r.top-pad,r.bottom+pad]).sort((a,b)=>a[0]-b[0]);
      let top=pad,bottom=h-pad;
      for(const [lo,hi] of occupied)if(top>lo+1e-7&&top<hi-1e-7)top=hi;
      for(const [lo,hi] of [...occupied].reverse())if(bottom>lo+1e-7&&bottom<hi-1e-7)bottom=lo;
      for(const y of [top,bottom]){
        if(y<pad||y>h-pad)continue;
        if(occupied.some(([lo,hi])=>y>lo+1e-7&&y<hi-1e-7))continue;
        const d=Math.hypot(x-b.x,y-b.y);if(!best||d>best.d)best={x,y,d,width,clear:true};
      }
    }
    if(best)return best;
  }
  // On completely occupied layouts never cover a screen item with the cannon.
  return {...farthestVisitCorner(w,h,b.x,b.y,Math.min(px,py),()=>0),width:base,clear:false};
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
function shotRoute(w,h,b,dest,random=Math.random,obstacles=[]){
  const c=cannonOrigin(w,h,b,obstacles),direction=b.x>=c.x?1:-1,impact=cannonImpact(b,direction);
  const end={x:impact.vx,y:impact.vy},desiredClearance=Math.max(b.size*.65,Math.min(h*.24,Math.abs(end.x-c.x)*(.15+.05*random())));
  const clearanceAt=start=>Math.max(b.size*.12,Math.min(desiredClearance,Math.min(start.y,end.y)-b.size*.55));
  const flip=direction,scale=c.width,baseHeading=flip>0?-27:-153;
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
  if(id==='bump'){
    const swell=phase(t,.09,.52),pop=phase(t,.52,.59);tsx=tsy=(1+.58*swell)*(1-.30*pop);opacity=1-pop;
    const crash=phase(t,0,.29),push=phase(t,.08,.53);
    vx=mix(dest.vx,x,crash);vy=y;va=-dest.side*360*crash;
    tx=x-dest.side*size*.65*push;ty=y-size*.15*Math.sin(push*Math.PI);ta=-dest.side*80*push;
  }else if(id==='ufo'){
    const lift=phase(t,.08,.72);tx=x;ty=mix(y,dest.vy+size*.58,lift);tsx=tsy=Math.max(.025,1-.975*lift);opacity=1-phase(t,.66,.76);
    vx=x;vy=mix(dest.vy,y,phase(t,.75,1));prop=1-phase(t,.73,.93);
  }else if(id==='tada'){
    const spin=phase(t,.13,.79),radius=size*.34*Math.sin(Math.PI*spin),angle=spin*Math.PI*6;
    tx=x+Math.cos(angle)*radius;ty=y+Math.sin(angle)*radius;ta=spin*1080;tsx=tsy=Math.max(.02,1-.98*phase(t,.28,.79));opacity=1-phase(t,.75,.85);
    vx=x;vy=mix(dest.vy,y,phase(t,.76,1));prop=1-phase(t,.76,.96);
  }else if(id==='photo'){
    opacity=1-phase(t,.20,.33);vx=x;vy=mix(dest.vy,y,phase(t,.70,1));prop=1-phase(t,.63,.88);
  }else if(id==='popcorn'){
    const inflate=phase(t,.14,.48),pop=phase(t,.48,.56);tsx=tsy=(1+.39*inflate)*(1-.26*pop);ty=y-size*.30*Math.sin(Math.PI*inflate);opacity=1-pop;
    vx=x;vy=mix(dest.vy,y-size*.7,phase(t,0,.30));vy=mix(vy,y,phase(t,.60,1));prop=1-phase(t,.61,.87);
  }else if(id==='bubble'){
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
function peekHoldPortraitSize(receiverSize,senderSize,isPoke){
  return !isPoke&&[40,42,80,84].includes(senderSize)?Math.max(receiverSize,senderSize):receiverSize;
}
// Larger Peek hold stays adjacent to its visible resident, unlike a replacing Poke.
// Preserve the authored side if it fits, the original 0.1 receiver-width gap,
// and clamp vertical center using the enlarged portrait half-height.
function peekHoldCenter(b,dest,holdSize,width,height,isPoke){
  if(isPoke)return {x:b.x,y:b.y};
  if(holdSize<=b.size)return {x:dest.vx,y:dest.vy};
  const half=holdSize/2,offset=(b.size+holdSize)/2+b.size*.1;
  const side=dest.vx>=b.x?1:-1,preferred=b.x+side*offset,opposite=b.x-side*offset;
  const fits=x=>x>=half&&x<=width-half;
  // Supported viewport widths always have room for one of these two adjacent poses.
  // For an impossibly narrow viewport, preserve bounded visibility, not a false no-overlap claim.
  const x=fits(preferred)?preferred:fits(opposite)?opposite:width>=holdSize?Math.max(half,Math.min(width-half,preferred)):width/2;
  const y=height>=holdSize?Math.max(half,Math.min(height-half,dest.vy)):height/2;
  return {x,y};
}
function pokeHoldPortraitSize(receiverSize,senderSize,isPoke){
  return isPoke&&[40,42,80,84].includes(senderSize)?Math.max(receiverSize,senderSize):receiverSize;
}
// Only a hold enlarged by the negotiated Poke size needs a shifted center.
// Keep the full portrait, its caption, and every equal/legacy path unchanged.
function pokeHoldCenter(x,y,receiverSize,holdSize,width,height,isPoke){
  if(!isPoke||holdSize<=receiverSize)return {x,y};
  const half=holdSize/2;
  return {x:width>=holdSize?Math.max(half,Math.min(width-half,x)):width/2,
          y:height>=holdSize?Math.max(half,Math.min(height-half,y)):height/2};
}
function startMascotVisit({name,pet,effect,anchor,paint,still=false,senderSize=null,onDone=()=>{}}){
  const layer=document.createElement('div');layer.className='poke-layer fg-mascot-visit';
  const visitor=visitElement(layer,'poke-visitor');paint(visitor,pet);
  const balloon=document.createElement('div');balloon.className='poke-balloon';balloon.hidden=true;balloon.setAttribute('role','status');balloon.textContent=visitSpeechCaption(effect);
  const who=document.createElement('strong');who.textContent=name;balloon.append(who);layer.append(balloon);document.body.append(layer);
  const timers=[],hiddenTargets=new Set();let stopped=false,frame,target=null;
  const after=(ms,fn)=>timers.push(setTimeout(()=>{if(!stopped)fn();},ms));
  const hide=el=>{if(el){hiddenTargets.add(el);el.classList.add('fg-visit-hidden');}};
  const stop=()=>{if(stopped)return;stopped=true;timers.forEach(clearTimeout);cancelAnimationFrame(frame);hiddenTargets.forEach(el=>el.classList.remove('fg-visit-hidden'));layer.remove();onDone();};
  const bounds=()=>{const el=anchor?.(),r=el?.getBoundingClientRect();return r?.width?{el,x:r.left+r.width/2,y:r.top+r.height/2,size:r.width}:{el:null,x:innerWidth/2,y:innerHeight*.5,size:52};};
  const setVisitorSize=size=>{visitor.style.width=visitor.style.height=size+'px';};
  const isPoke=effect.kind==='poke',physical=physicalPokes.has(effect.id);
  const visitSize=b=>Math.min(innerWidth,innerHeight,isPoke?pokeHoldPortraitSize(b.size,senderSize,true):peekHoldPortraitSize(b.size,senderSize,false));
  const initial=bounds(),size=visitSize(initial);setVisitorSize(size);
  let lastX=initial.x,lastY=initial.y,side=initial.x<innerWidth/2?1:-1;
  const shot=effect.id==='cannon'?shotRoute(innerWidth,innerHeight,initial,null,Math.random,cannonObstacles(layer,innerWidth,innerHeight)):null;
  const location=b=>{
    const dest=shot?cannonImpact(b,shot.direction):visitDestination(effect,b,innerWidth,innerHeight,side);
    if(isPoke||visitSize(b)<=b.size)return dest;
    const point=peekHoldCenter(b,dest,visitSize(b),innerWidth,innerHeight,false);
    return {...dest,vx:point.x,vy:point.y};
  };
  const first=location(initial);
  const path=mascotFlight(innerWidth,innerHeight,initial.x,initial.y,size,effect.above,Math.random,
    {end:{x:first.vx,y:first.vy},start:shot?.start,control:shot?.control});
  const end=path.at(-1);let walkingX=path[0].x,walkingY=path[0].y,walkingDistance=0;
  let reduced=still||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body=visitor.querySelector('img');
  if(body)body.style.scale=String(visitArtScale(pet));
  const restoreArt=motionPortrait(visitor,pet,!reduced&&!selfPropelledVisit(effect));
  const locomotion=effect.id==='bump'?null:attachLocomotion(visitor,pet,effect,reduced);
  const rollTurns=Math.max(1,Math.round(pathLength(path)/Math.max(1,Math.PI*size)));
  const rollDirection=first.vx>=path[0].x?1:-1;
  const rig=reduced?null:attachFlightRig(visitor,effect);
  if(mountedPokes.has(effect.id))rig?.classList.add('fg-mounted-prop');
  const cannon=!reduced&&shot?.cannon.clear?visitElement(layer,'fg-launch-cannon'):null;
  const beam=!reduced&&effect.id==='ufo'?visitElement(layer,'fg-ufo-beam'):null;
  if(shot)visitor.style.opacity='0';
  if(cannon){cannon.style.width=cannon.style.height=shot.cannon.width+'px';cannon.style.transform=cannonPose(shot);}
  let string=null;
  function fly(now){
    if(stopped)return;
    const t=Math.min(1,(now-start)/pokeImpactMs),launch=shot ? .13 : 0,travel=Math.max(0,(t-launch)/(1-launch)),p=flightProgress(travel),pointOnPath=flightPoint(path,p);
    const anchorNow=bounds(),follow=.24+.76*t**12;
    setVisitorSize(visitSize(anchorNow));lastX+=(anchorNow.x-lastX)*follow;lastY+=(anchorNow.y-lastY)*follow;
    const dest=location({x:lastX,y:lastY,size:anchorNow.size}),weight=p*p*p,pose=flightBody(effect,t);
    if(shot){
      const point=ballisticPoint(shot.arc,distanceTime(shot.distance,travel)),track=travel*travel*travel;
      // Drag tracking is a smooth late correction; ordinary flights retain
      // the exact solved parabola from the visible cannon muzzle.
      const x=point.x+(dest.vx-shot.impact.vx)*track,y=point.y+(dest.vy-shot.impact.vy)*track;
      visitor.style.transform=visitPose(x,y,shotBank(point,shot.direction));
      visitor.style.opacity=t<launch?'0':'1';
      const kick=Math.sin(Math.PI*phase(t,launch,launch+.12))*size*.18;
      if(cannon){cannon.style.transform=cannonPose(shot,kick);cannon.style.opacity='1';}
    }else{
      const x=pointOnPath.x+(dest.vx-end.x)*weight,y=pointOnPath.y+(dest.vy-end.y)*weight;
      visitor.style.transform=visitPose(x,y,effect.id==='bump'?rollDirection*360*rollTurns*p:locomotion?0:pose.angle);
      if(locomotion){const dx=x-walkingX,dy=y-walkingY;walkingDistance+=Math.hypot(dx,dy);walkingX=x;walkingY=y;
        // Roll the free Smiley with travel. Side-view actors look at the live recipient.
        locomotion.step(walkingDistance,visitSize(anchorNow),travelGaits[pet]?anchorNow.x-x:dx,dy);}
      if(beam){const intensity=phase(t,.73,1);positionUfoBeam(beam,x,y+size*.66,anchorNow.x,anchorNow.y+size*.5,size,intensity);}
    }
    if(body&&!locomotion)body.style.transform=shot||effect.id==='bump'?'':'rotate('+pose.lean+'deg)';
    if(t<1)frame=requestAnimationFrame(fly);
  }
  function settleHold(){
    target?.remove();rig?.remove();string?.remove();beam?.remove();locomotion?.restore();restoreArt?.();visitor.classList.remove('poke-prop');
    visitor.style.opacity='1';body?.getAnimations?.().forEach(a=>a.cancel());if(body)body.style.transform='';
    // Clear effect-only decorations, so the replacement pose remains crisp and still.
    layer.className='poke-layer fg-mascot-visit fg-visit-hold';
    if(isPoke)for(const prop of layer.querySelectorAll('.fg-visit-prop'))prop.remove();
    if(isPoke)layer.dataset.pokeHold='1';
    balloon.hidden=false;
    const holdFrame=()=>{if(stopped)return;const b=bounds(),dest=location(b);
      if(isPoke)hide(b.el);
      const holdSize=visitSize(b);
      const {x,y}=isPoke?pokeHoldCenter(b.x,b.y,b.size,holdSize,innerWidth,innerHeight,isPoke):peekHoldCenter(b,dest,holdSize,innerWidth,innerHeight,isPoke);
      setVisitorSize(holdSize);visitor.style.transform=visitPose(x,y);
      const bw=balloon.offsetWidth,bh=balloon.offsetHeight,up=y-holdSize*.6-bh;
      balloon.style.left=Math.max(4,Math.min(innerWidth-bw-4,x-bw/2))+'px';
      balloon.style.top=Math.max(4,Math.min(innerHeight-bh-4,up>=4?up:y+holdSize*.6))+'px';
      if(!isPoke){
        const other=document.body.querySelector('.fg-visit-hold[data-poke-hold] .poke-balloon');
        if(other){
          const a=other.getBoundingClientRect(),r=balloon.getBoundingClientRect();
          if(r.left<a.right&&r.right>a.left&&r.top<a.bottom&&r.bottom>a.top){
            const low=Math.max(a.bottom+6,y+holdSize*.6,b.y+b.size*.6);
            const high=Math.min(a.top-6,y-holdSize*.6,b.y-b.size*.6)-bh;
            if(low+bh<=innerHeight-4)balloon.style.top=low+'px';
            else if(high>=4)balloon.style.top=high+'px';
          }
        }
      }
      frame=requestAnimationFrame(holdFrame);
    };
    holdFrame();after(peekHoldMs,stop);
  }
  // Establish the native pose before first paint, including a cached strip.
  if(locomotion&&travelGaits[pet]){
    visitor.style.transform=visitPose(walkingX,walkingY);
    locomotion.step(0,size,initial.x-walkingX,0);
  }
  let start;
  function begin(){
    if(stopped)return;
    start=performance.now();
    visitor.hidden=reduced;
    if(!reduced)frame=requestAnimationFrame(fly);
    after(pokeImpactMs,impact);
  }
  function impact(){
    cancelAnimationFrame(frame);locomotion?.restore();if(!physical)rig?.remove();if(cannon)cannon.style.transform=cannonPose(shot);if(body)body.style.transform='';visitor.hidden=false;visitor.style.opacity='1';
    const b=bounds(),{vx,vy}=location(b);setVisitorSize(visitSize(b));visitor.style.transform=visitPose(vx,vy,shot?shotBank(ballisticPoint(shot.arc,1),shot.direction):0);
    if(isPoke&&b.el){
      hide(b.el);
      if(!reduced){target=visitElement(layer,'poke-roller');layer.prepend(target);paint(target,b.el.dataset.pet);target.style.width=target.style.height=b.size+'px';target.style.transform=visitPose(b.x,b.y);}
    }
    const scene={layer,visitor,target,x:b.x,y:b.y,vx,vy,side,size:b.size,actionMs:effect.actionMs,after,paint,targetPet:b.el?.dataset.pet};
    if(!reduced){
      effect.play(scene);
      if(isPoke&&physical){
        const bubble=effect.id==='bubble'&&target?visitElement(target,'fg-target-bubble'):null;
        if(effect.id==='yoyo')string=visitElement(layer,'fg-yoyo-string');
        const actionStart=performance.now();
        const perform=now=>{if(stopped)return;const t=Math.min(1,(now-actionStart)/effect.actionMs),live=bounds(),dest=location(live);hide(live.el);
          const q=stuntFrame(effect,live,dest,t,innerWidth,innerHeight,shot);
          setVisitorSize(visitSize(live));visitor.style.transform=visitPose(q.vx,q.vy,q.va,q.vs);
          if(rig)rig.style.opacity=String(q.prop);
          if(beam)positionUfoBeam(beam,q.vx,q.vy+live.size*.66,q.tx,q.ty+live.size*.5,live.size,q.prop);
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
          setVisitorSize(visitSize(live));
          if(t<1)frame=requestAnimationFrame(moveIntoSeat);
        };frame=requestAnimationFrame(moveIntoSeat);
      }else{
        const followPeek=()=>{if(stopped)return;const live=bounds(),dest=location(live);
          setVisitorSize(visitSize(live));visitor.style.transform=visitPose(dest.vx,dest.vy);
          frame=requestAnimationFrame(followPeek);
        };frame=requestAnimationFrame(followPeek);
      }
    }
    after(effect.actionMs,()=>{cancelAnimationFrame(frame);settleHold();});
  }
  if(locomotion?.pending){
    // Keep the first pose offstage until decoded. Never shorten the five-second approach.
    visitor.hidden=true;
    let begun=false;
    const launch=ok=>{
      if(stopped||begun)return;
      begun=true;
      if(!ok){locomotion.restore();reduced=true;}
      else locomotion.step(0,size,bounds().x-walkingX,0);
      begin();
    };
    locomotion.pending.then(launch);
    after(1800,()=>launch(false));
  }else begin();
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
