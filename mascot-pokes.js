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
function visitSpeechCaption(effect,scene){if(scene){const lines=effect.kind==='poke'?pokeBanterLines:peekEncouragementLines;return lines[Math.floor(scene.random()*lines.length)];}return effect.kind==='poke'?nextPokeBanter():effect.kind==='peek'?nextPeekEncouragement():effect.caption;}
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
    const a=(i/count)*Math.PI*2,rad=s.size*(1.1+(s.random??Math.random)()*1.8);
    p.style.fontSize=s.size*(.24+(s.random??Math.random)()*.2)+'px';
    const endX=s.x+Math.cos(a)*rad,endY=s.y+Math.sin(a)*rad;
    animateVisit(p,[{transform:visitPose(s.x,s.y,0,.3),opacity:1},
      {transform:visitPose((s.x+endX)/2, (s.y+endY)/2-s.size*.5,90,.9),opacity:1},
      {transform:visitPose(endX,endY,180,1),opacity:0}],Math.max(150,s.actionMs-delay));
  }});
}
function visitorMotion(s,frames){
  if(s.sidePose&&s.gesture)s.gesture(frames);
  else if(!s.sidePose)visitBody(s.visitor,frames,s.actionMs);
}
// Ordinary reaction steps only. The original twist and gift actions keep their own timing and poses.
const peekStepGain=Object.freeze({
  'Nice play!':.30,'So close!':.24,'👏 Applause':.34,'Good game!':.36,'I’m thrilled!':.35,
  'What a relief!':.24,'Oh no!':.28,'I’m on the edge of my seat!':.26,'You got me laughing!':.32,'That made my day!':.34
});
function peekStepPoint(b,dest,size,gain,t,width,artScale){
  const sign=dest.vx>=b.x?1:-1;
  const room=Math.max(0,(sign>0?width-dest.vx:dest.vx)-size*artScale/2);
  const back=Math.min(gain*size,room)*Math.sin(Math.PI*phase(t,0,1))**2;
  return {x:dest.vx+sign*back,y:dest.vy,back};
}
function targetMotion(s,frames){if(s.target)visitBody(s.target,frames,s.actionMs);}
function toss(s,cls,txt,lob=false,retain=false){
  const p=visitProp(s,cls,txt);const d=s.actionMs*.56;
  if(cls==='poke-grenade'){
    s.trackGem=(b,dest,t)=>{
      const dx=b.x-dest.vx,dy=b.y-dest.vy;
      const offset=s.penguin?s.actorSize*.34/Math.max(1,Math.hypot(dx,dy)):0;
      const x=dest.vx+offset*dx,y=dest.vy+offset*dy;
      const rise=Math.min(1.2*b.size,Math.max(0,Math.min(y,b.y)-b.size*.4));
      const arc=distanceFrames(u=>({x:(b.x-x)*u,y:(b.y-y)*u-4*rise*u*(1-u)}),60);
      const f=distanceTime(arc,t/.56);
      p.style.transform=visitPose(x+(b.x-x)*f,y+(b.y-y)*f-4*rise*f*(1-f),360*f,.65);
    };
    s.trackGem(s,s,0);s.after(d,()=>p.remove());return;
  }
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
    const a=i*Math.PI*2/14,rad=s.size*(1.1+(s.random??Math.random)()*1.35);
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
    const n=Math.max(6,Math.ceil(width/10)),points=Array.from({length:n+1},(_,i)=>({x:i/n*width,y:height/2+(i===0||i===n?0:((s.random??Math.random)()-.5)*height*.55)}));
    function stroke(points,color,line,glow){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=line;ctx.shadowColor='#75cbff';ctx.shadowBlur=glow;ctx.stroke();}
    stroke(points,'rgba(65,148,255,.55)',7,10);stroke(points,'#80dfff',3.8,4);stroke(points,'#f8ffff',1.5,1);
    for(let i=2;i<n;i+=3){const p=points[i],q={x:Math.min(width,p.x+width*.15),y:p.y+(i%2?1:-1)*height*.34};stroke([p,{x:(p.x+q.x)/2,y:q.y*.75+p.y*.25},q],'#93dcff',1.2,3);}
  }
  // Keep the original painted bolt and flicker clock, tracking the two live endpoints.
  s.trackBolt=(b,dest)=>{
    if(!canvas.isConnected)return;
    const dx=b.x-dest.vx,dy=b.y-dest.vy,len=Math.hypot(dx,dy)||1;
    const start=s.actorSize*(s.penguin ? .27 : .40),end=b.size*(s.targetPet==='penguin' ? .21 : .40);
    canvas.style.transformOrigin='0 50%';
    canvas.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
    canvas.style.left=(dest.vx+start*dx/len)+'px';
    canvas.style.width=Math.max(6,len-start-end)+'px';
    canvas.style.top=(dest.vy+start*dy/len-b.size*.4)+'px';
    canvas.style.height=b.size*.8+'px';
  };
  s.trackBolt(s,s);bolt();for(const ms of [105,210,315,420])s.after(ms,bolt);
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
    sidePose(dx,retreat=0,size=1){
      if(Math.abs(dx)>.08)face=dx>0?1:-1;
      const stride=size*spec.stride;
      const cell=(3-Math.round(retreat*6/Math.max(1,stride))%6+6)%6;
      sprite.style.backgroundPosition=(cell*20)+'% 50%';
      sprite.style.transform='scaleX('+face+')';
    },
    stillPose(){
      // Drop the moving sprite. Keep only the standing cel of the same decoded strip.
      const still=visitElement(visitor,'fg-peek-standing');
      Object.assign(still.style,{position:'absolute',inset:'0',backgroundImage:sprite.style.backgroundImage,
        backgroundSize:'600% 100%',backgroundPosition:'60% 50%',backgroundRepeat:'no-repeat',scale:sprite.style.scale});
      body.style.visibility='hidden';
      return dx=>{
        if(Math.abs(dx)>.08)face=dx>0?1:-1;
        still.style.transform='scaleX('+face+')';
      };
    },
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
// Mounted props use an original square atlas cell. Match its height (.94
// portrait sizes) without changing its existing vertical footprint or center.
function fitMountedProp(rig){
  if(!rig)return;
  rig.classList.add('fg-mounted-prop');
  rig.style.left=rig.style.right='3%';
}
function attachFlightRig(visitor,effect){
  const r=flightRig[effect.id];if(!r?.sprite)return null;
  const prop=visitElement(visitor,'fg-flight-attachment flight-'+effect.id.replace(/[^a-z0-9-]/gi,'-'));
  prop.style.backgroundPosition=(r.sprite[0]*100/3)+'% '+(r.sprite[1]*100/3)+'%';
  return prop;
}
// Prop contact is computed in screen coordinates rather than by fading a stationary target.
// Follow a continuous route around the receiver when the original side runs out of room.
function trickStation(b,w,h,side,size,route){
  const pad=size/2+3, clear=pad+b.size/2+4;
  const room=(side>0?w-b.x:b.x)-pad;
  const reach=Math.min(Math.max(clear+10,b.size*2.5),(w-2*pad)/2);
  const corridor=Math.min(reach+clear,w/2-pad);
  let u=Math.max(0,Math.min(1,(corridor-room)/corridor));
  // Choose the clear half only on the flat, never midway around a recipient.
  if(!route.vertical||!u)route.vertical=b.y<h/2?1:-1;
  const vertical=route.vertical;
  const spare=(vertical>0?h-b.y:b.y)-pad-clear;
  if(u>0){
    u=Math.max(u,Math.min(1,1-spare/Math.max(1,Math.min(2*reach,h/2-pad-clear))));
    if(u===1)route.side=-side;
  }
  const dx=reach*(1-2*u);
  const lift=clear*Math.min(1,Math.max(0,(reach-Math.abs(dx))/Math.max(1,reach-clear)));
  return {side,vx:Math.min(w-pad,Math.max(pad,b.x+side*dx)),
    vy:Math.min(h-pad,Math.max(pad,b.y+vertical*lift))};
}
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
    ta=direction*540*u;
    const settle=phase(t,0,.52);vx=mix(dest.vx,x,settle);vy=mix(dest.vy,y,settle);
    va=shot?shotBank(ballisticPoint(shot.arc,1),direction)*(1-settle):0;
  }else if(id==='twirl'){
    const spin=true;
    const push=phase(t,hit,.88),direction=x<w/2?-1:1;
    tx=mix(x,direction<0?-size*1.5:w+size*1.5,push);
    ty=y-Math.sin(push*Math.PI)*size*1.6;ta=direction*(spin?1080:540)*push;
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
// Separate short choreography from the standard five-second flight registry.
const rocketVisit={id:'rocket-launcher',kind:'poke',label:'Rocket Launcher',caption:'Rocket Launcher',above:false,flightMs:1350,actionMs:1000,stillDuration:4350};
// The live selector uses the shorter choreography. Legacy registry clients retain their timing.
const wheelVisit={...mascotPokes.get('yoyo'),flightMs:1100,actionMs:900,stillDuration:4000,play:s=>visitBurst(s,['💧','💫'],9,300)};
// Boop exception: two seconds of approach/contact/knock-out, then exactly
// two seconds upright in the recipient's original spot. Keep the real
// recipient node unchanged; only an articulated-art or round-pet sender
// rolls. A rigid offscreen clone is the displaced recipient.
const boopCoinTiming=Object.freeze({roll:1600,contact:70,arrival:2000,hold:2000,coins:850,count:18});
const turtleBoopHull=Object.freeze([[-102,17],[-101,14],[-97,4],[-93,-4],[-89,-11],[-86,-16],[-84,-19],[-80,-24],[-73,-32],[-65,-40],[-60,-44],[-56,-47],[-53,-49],[-46,-53],[-38,-57],[-33,-59],[-27,-61],[-15,-64],[-9,-65],[10,-65],[17,-64],[22,-63],[32,-60],[38,-58],[42,-56],[53,-50],[65,-41],[82,-24],[86,-19],[95,-7],[101,2],[102,4],[102,12],[94,31],[92,34],[88,39],[85,42],[78,47],[73,50],[71,51],[64,54],[52,58],[48,59],[39,61],[33,62],[19,64],[-21,64],[-35,63],[-46,62],[-60,59],[-68,57],[-78,52],[-81,50],[-89,42],[-99,31],[-101,28],[-102,25]]);
function turtleBoopSupport(a){
  const sn=Math.sin(a),cs=Math.cos(a);let h=-Infinity,x=0,n=0;
  for(const [px,py] of turtleBoopHull){
    const v=(sn*px+cs*py)/224,u=(cs*px-sn*py)/224;
    if(v>h+1e-10){h=v;x=u;n=1;}else if(Math.abs(v-h)<=1e-10){x+=u;n++;}
  }
  return {h,x:x/n};
}
// Projected ground travel uses d(distance)/d(angle)=support height.
// Integrate the measured directional support with a half-degree table;
// piecewise-linear integration and inversion retain arc length in both
// directions. No fixed-radius approximation, no sprite warping.
const turtleBoopArc=(()=>{
  const n=720,step=2*Math.PI/n,h=new Float64Array(n+1),sum=new Float64Array(n+1);
  for(let i=0;i<=n;i++){h[i]=turtleBoopSupport(i*step).h;if(i)sum[i]=sum[i-1]+step*(h[i-1]+h[i])/2;}
  return {n,step,h,sum,period:sum[n]};
})();
function turtleBoopAngle(distance){
  const {n,step,h,sum,period}=turtleBoopArc,k=Math.floor(distance/period),r=distance-k*period;
  let lo=0,hi=n;while(hi-lo>1){const m=(lo+hi)>>1;if(sum[m]<=r)lo=m;else hi=m;}
  const wanted=(r-sum[lo])/step,delta=h[lo+1]-h[lo];
  let a=0,b=1;for(let i=0;i<20;i++){const m=(a+b)/2;if(h[lo]*m+delta*m*m/2<wanted)a=m;else b=m;}
  return distance===0?0:k*2*Math.PI+(lo+(a+b)/2)*step;
}
function turtleBoopRoll(d,total,side,size,base){
  const a=turtleBoopAngle(-side*(d-total)/size),s=turtleBoopSupport(a),h0=turtleBoopSupport(0).h;
  // Shift the rigid center only as much as the changing support height;
  // the contact shadow tracks the actual bottom point, and at collision
  // the original center and unrotated alpha-ink contact are exact.
  return {x:base.x,y:base.y+(h0-s.h)*size,angle:a*180/Math.PI,support:s.h,contactX:s.x};
}
const boopTuckArt=Object.freeze({cat:{"ball":"mascot-art/boop-tuck/cat-ball.webp","uncurl":"mascot-art/boop-tuck/cat-uncurl.webp","rise":"mascot-art/boop-tuck/cat-rise.webp","ballDims":[224,224],"uncurlDims":[224,224],"riseDims":[224,224],"ratio":0.88571,"radius":0.43916},turtle:{"ball":"mascot-art/boop-tuck/turtle-ball.webp","uncurl":"mascot-art/boop-tuck/turtle-uncurl.webp","rise":"mascot-art/boop-tuck/turtle-rise.webp","ballDims":[224,224],"uncurlDims":[224,224],"riseDims":[224,224],"ratio":0.91123,"variableSupport":true},penguin:{ball:'mascot-art/boop-tuck/penguin-ball.webp',rise:'mascot-art/boop-tuck/penguin-rise.webp',ballDims:[288,288],riseDims:[340,270],ratio:.78,radius:.46}});
// Measure still portraits' actual decoded silhouettes at a common physical
// raster, matching object-fit:contain and the image's CSS uniform scale.
function boopInkRows(img,size){
  if(!img?.naturalWidth||!img?.naturalHeight)return null;
  const ratio=4,span=Math.ceil(size*1.55*ratio),c=document.createElement('canvas');
  c.width=c.height=span;const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
  const scale=parseFloat(getComputedStyle(img).scale)||1,fit=size*ratio*scale/Math.max(img.naturalWidth,img.naturalHeight);
  const dw=img.naturalWidth*fit,dh=img.naturalHeight*fit;
  ctx.drawImage(img,(span-dw)/2,(span-dh)/2+(1-scale)*size*ratio*.08,dw,dh);
  const data=ctx.getImageData(0,0,span,span).data,rows=new Map();
  for(let y=0;y<span;y++){let lo=span,hi=-1;for(let x=0;x<span;x++)if(data[(y*span+x)*4+3]>=128){lo=Math.min(lo,x);hi=x;}
    if(hi>=0)rows.set(y-Math.floor(span/2),[(lo-span/2)/ratio,(hi+1-span/2)/ratio]);}
  return rows.size?rows:null;
}
function boopContactDistance(visitor,receiver,vs,rs,side,dy){
  try{
    const a=boopInkRows(visitor,vs),b=boopInkRows(receiver,rs);if(a&&b){let distance=0,shared=0;
      for(const [row,[al,ar]] of a){const r=b.get(row+Math.round(dy*4));if(!r)continue;shared++;distance=Math.max(distance,side>0?r[1]-al:ar-r[0]);}
      if(shared&&distance>0)return {distance:distance+.5,ink:true};
    }
  }catch(e){} // Unreadable or unavailable art: do not claim alpha contact.
  return {distance:(vs+rs)/2,ink:false};
}
function startBoopCoinPoke({name,pet,effect,anchor,paint,still=false,senderSize=null,mirror=null,onDone=()=>{}}){
  const view=mirror??globalThis;
  const random=mirror?.random??Math.random;
  const reducedMotion=mirror?mirror.still:matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layer=document.createElement('div');layer.className='poke-layer fg-mascot-visit fg-boop-coins';layer.dataset.phase='loading';
  const visitor=visitElement(layer,'poke-visitor');paint(visitor,pet);
  const body=visitor.querySelector('img');if(body)body.style.scale=String(visitArtScale(pet));
  const shadow=visitElement(layer,'fg-boop-ground-shadow');Object.assign(shadow.style,{position:'absolute',left:'0',top:'0',zIndex:'1',pointerEvents:'none',borderRadius:'50%',background:'radial-gradient(ellipse,#0007 0%,#0000 72%)',display:'none'});
  visitor.hidden=true;visitor.style.left=visitor.style.top='0';
  const balloon=visitElement(layer,'poke-balloon',visitSpeechCaption(effect,mirror));balloon.hidden=true;balloon.style.display='none';balloon.setAttribute('role','status');
  const who=document.createElement('strong');who.textContent=name;balloon.append(who);if(mirror)mirror.mount(layer);else document.body.append(layer);
  let stopped=false,frame=0,timer=0,start=null,setupDone=false,route=null,clone=null,hiddenTarget=null,coins=[],impactStarted=false,artReady=false;
  const reduced=still||reducedMotion,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),ease=t=>1-(1-t)*(1-t);
  const art=Object.hasOwn(boopTuckArt,pet)&&!reduced?boopTuckArt[pet]:null;
  function part(src,kind){const im=new Image();im.alt='';im.className='fg-boop-'+kind;im.src=src;Object.assign(im.style,{display:'none',scale:'1',transform:'none',animation:'none'});visitor.append(im);return im;}
  const ball=art?part(art.ball,'tuck'):null,rise=art?part(art.rise,'rise'):null,uncurl=art?.uncurl?part(art.uncurl,'uncurl'):null;
  function restore(){if(hiddenTarget){hiddenTarget.classList.remove('fg-visit-hidden');hiddenTarget=null;}clone?.remove();clone=null;}
  function clearCoins(){coins.forEach(({e})=>e.remove());coins=[];}
  function stop(){if(stopped)return;stopped=true;clearTimeout(timer);cancelAnimationFrame(frame);window.removeEventListener('resize',onResize,true);window.visualViewport?.removeEventListener('resize',onResize,true);restore();clearCoins();layer.remove();onDone();}
  function bounds(){const el=anchor?.(),r=el?.getBoundingClientRect();return el?.isConnected&&r?.width&&r?.height?{el,x:r.x+r.width/2,y:r.y+r.height/2,size:r.width}:null;}
  function pose(el,x,y,size,angle=0){el.style.width=el.style.height=size+'px';el.style.transform=visitPose(x,y,angle);}
  function show(kind,x,y,size,angle=0){
    const im=kind==='tuck'?ball:kind==='rise'?rise:kind==='uncurl'?uncurl:body;
    for(const p of [body,ball,rise,uncurl])if(p)p.style.display=p===im?'block':'none';
    // Turtle alpha support on 224px cells and contained 210x135 portrait.
    const shell=art?.variableSupport&&artReady&&pet==='turtle';
    const foot=shell?({tuck:64/224,uncurl:67/224,rise:83/224,upright:67.5/210}[kind]??.46):.46;
    visitor.dataset.boopPose=kind;visitor.hidden=false;pose(visitor,x,y,size,angle);
    const factor=kind==='tuck'?.74:.64;
    shadow.style.display='block';shadow.style.width=(size*factor)+'px';shadow.style.height=(size*.17)+'px';shadow.style.transform=visitPose(x,y+size*foot,0);
  }
  function hideVisitor(){visitor.hidden=true;shadow.style.display='none';}
  function makeRoute(b,corner){
    if(!body?.naturalWidth||b.el.classList.contains('fg-visit-hidden'))return null;
    const size=specialVisitPortraitSize(b.size,senderSize,view.innerWidth,view.innerHeight,true);
    const mode=artReady?'tucked':pet==='poke-smiley'?'round':'upright-fallback';
    const movingSize=size,half=movingSize/2,prefer=corner.x>view.innerWidth/2?1:-1;
    const moving=mode==='tucked'?ball:body,rs=b.el.querySelector('img');let best=null;
    for(const side of [prefer,-prefer]){
      const edge=mode==='tucked'&&uncurl ? (art.variableSupport ? .629813 : .509)*size+1 : half;
      const y=clamp(b.y,edge,view.innerHeight-(art?.variableSupport ? half : edge));
      const contact=boopContactDistance(moving,rs,movingSize,b.size,side,y-b.y),end={x:b.x+side*contact.distance,y};
      const required=Math.max(contact.distance,(movingSize+b.size)*Math.SQRT2/2)+2;
      if(end.x<half||end.x>view.innerWidth-half)continue;
      const outer={x:clamp(b.x+side*required,half,view.innerWidth-half),y};
      if(side*(outer.x-end.x)<0)continue;
      best={size,movingSize,mode,side,end,outer,ink:contact.ink,el:b.el,receiverX:b.x,receiverY:b.y,receiverSize:b.size,w:view.innerWidth,h:view.innerHeight};break;
    }
    if(!best)return null;
    const {side,outer}=best,ix=corner.x===0?1:-1,iy=corner.y===0?1:-1;
    const path=mascotFlight(view.innerWidth,view.innerHeight,b.x,b.y,movingSize,false,()=>.42,{start:{x:corner.x-ix*movingSize,y:corner.y-iy*movingSize},control:{x:corner.x+ix*Math.min(view.innerWidth,view.innerHeight)*.35,y:corner.y+iy*Math.min(view.innerWidth,view.innerHeight)*.35},end:outer,endControl:{x:outer.x+side*movingSize*.62,y:outer.y}});
    const len=pathLength(path),total=len+Math.abs(outer.x-best.end.x),radius=movingSize*(mode==='tucked'&&!art.variableSupport?art.radius:.46);
    const exitX=side>0?-b.size*Math.SQRT2/2-8:view.innerWidth+b.size*Math.SQRT2/2+8;
    return {...best,path,len,total,radius,corner:corner.corner,exitX};
  }
  function setup(){
    if(stopped||setupDone)return;setupDone=true;clearTimeout(timer);const b=bounds();if(!b){stop();return;}
    const chosen=farthestVisitCorner(view.innerWidth,view.innerHeight,b.x,b.y,0,random);
    route=reduced?null:makeRoute(b,chosen);layer.dataset.corner=chosen.corner;layer.dataset.inkContact=String(!!route?.ink);
    layer.dataset.boopMode=reduced?'reduced':route?.mode||'no-room';
    frame=requestAnimationFrame(tick);
  }
  function caption(b){
    balloon.hidden=false;balloon.style.display='';const g={width:balloon.offsetWidth,height:balloon.offsetHeight},up=b.y-b.size/2-g.height-6;
    balloon.style.left=clamp(b.x-g.width/2,4,Math.max(4,view.innerWidth-g.width-4))+'px';balloon.style.top=clamp(up>=4?up:b.y+b.size/2+6,4,Math.max(4,view.innerHeight-g.height-4))+'px';
  }
  function beginImpact(b){
    if(b.el.classList.contains('fg-visit-hidden')){hideVisitor();route=null;return;}
    clone=visitElement(layer,'poke-roller fg-boop-recoil');clone.style.left=clone.style.top='0';clone.style.zIndex='1';
    const img=b.el.querySelector('img');if(img){const copy=img.cloneNode(true);copy.style.transform='none';copy.style.animation='none';copy.style.scale=getComputedStyle(img).scale;clone.append(copy);}else paint(clone,b.el.dataset.pet);
    pose(clone,b.x,b.y,b.size);hiddenTarget=b.el;b.el.classList.add('fg-visit-hidden');impactStarted=true;
    const coinSize=clamp(route.size*.24,12,23);
    if((pet==='turtle'||pet==='cat')&&route.mode==='tucked'&&Math.min(b.x,view.innerWidth-b.x)<route.size&&Math.min(b.y,view.innerHeight-b.y)<route.size)visitor.style.zIndex='4';
    coins=Array.from({length:boopCoinTiming.count},(_,i)=>{
      const e=visitElement(layer,'fg-visit-prop fg-boop-coin','✦');e.setAttribute('aria-hidden','true');
      Object.assign(e.style,{position:'absolute',left:'0',top:'0',display:'grid',placeItems:'center',boxSizing:'border-box',width:coinSize+'px',height:coinSize+'px',border:'2px solid #e8a31a',borderRadius:'50%',background:'radial-gradient(circle at 33% 28%,#fff7ae 0%,#ffe26b 24%,#eeb536 56%,#d58b11 100%)',boxShadow:'inset 0 0 0 1px #fff2a1,0 2px 3px #5a390d80',color:'#ab7417',fontSize:(coinSize*.59)+'px',lineHeight:'1',textShadow:'0 1px #fff0a0',zIndex:'3',pointerEvents:'none'});
      const angle=2*Math.PI*i/boopCoinTiming.count,rad=route.size*(.85+(i%5)*.19);
      return {e,angle,rad,size:coinSize};
    });
  }
  function exitReceiver(b,u){
    if(!clone)return;
    const v=ease(u),x=mix(b.x,route.exitX,v),y=b.y-Math.sin(Math.PI*v)*Math.min(18,b.size*.16);
    pose(clone,x,y,b.size,-route.side*24*v);
  }
  function moveCoins(b,age){
    if(!coins.length||!route)return;
    const u=phase(age,boopCoinTiming.roll+boopCoinTiming.contact,boopCoinTiming.roll+boopCoinTiming.contact+boopCoinTiming.coins);
    if(u>=1){clearCoins();return;}
    const atX=mix(route.end.x,b.x,.52),atY=b.y,spread=ease(u);
    for(const {e,angle,rad,size} of coins){
      const px=atX+Math.cos(angle)*rad*spread,py=atY+Math.sin(angle)*rad*spread-route.size*.9*u*(1-u)+route.size*.35*u*u;
      const x=clamp(px,size/2,Math.max(size/2,view.innerWidth-size/2)),y=clamp(py,size/2,Math.max(size/2,view.innerHeight-size/2));
      e.style.transform=visitPose(x,y,(angle*180/Math.PI+250)*u,.38+.62*Math.min(1,u*5))+' scaleX('+(.3+.7*Math.abs(Math.cos(angle+u*Math.PI*5)))+')';
      e.style.opacity=String(1-phase(u,.55,.98));
    }
  }
  function rollingPose(d){
    const p=d<route.len?flightPoint(route.path,d/route.len):{x:mix(route.outer.x,route.end.x,phase(d,route.len,route.total)),y:route.end.y};
    // No arbitrary upright-pet rotation. Rotation of a true curled cell (or
    // naturally round Smile) is derived from arc length/radius and ends at
    // zero angle before unrolling, so no final snap or fake stretching.
    if(route.mode==='tucked'&&art?.variableSupport){
      const r=turtleBoopRoll(d,route.total,route.side,route.movingSize,p);
      show('tuck',r.x,r.y,route.movingSize,r.angle);
      shadow.style.transform=visitPose(r.x+r.contactX*route.movingSize,r.y+r.support*route.movingSize,0);
      return;
    }
    const a=route.mode==='upright-fallback'?0:-route.side*(d-route.total)/route.radius*180/Math.PI;
    show(route.mode==='tucked'?'tuck':route.mode==='round'?'round':'upright-fallback',p.x,p.y,route.movingSize,a);
  }
  function invalidateRoute(b){
    // Resize events run before the next animation frame. Restore the actual
    // recipient immediately, including when the clone would re-enter a widened
    // viewport; do not wait for this animation's RAF to run after another
    // consumer has already sampled or painted the new viewport.
    if(!route)return;
    restore();hideVisitor();clearCoins();route=null;layer.dataset.boopMode='invalidated';layer.dataset.inkContact='false';
    if(layer.dataset.phase==='hold'&&b)caption(b);
  }
  function onResize(){
    if(stopped||!route)return;
    if(!mirror&&window.innerWidth===route.w&&window.innerHeight===route.h)return;
    const b=bounds();if(!b){stop();return;}invalidateRoute(b);
  }
  function tick(now){
    if(stopped)return;if(mirror&&now<mirror.start){frame=requestAnimationFrame(tick);return;}if(start===null)start=mirror?.start??now;const b=bounds();if(!b){stop();return;}
    const age=now-start,impact=boopCoinTiming.roll+boopCoinTiming.contact,arrival=boopCoinTiming.arrival;
    if(age>=arrival+boopCoinTiming.hold){stop();return;}
    if(route&&(b.el!==route.el||Math.abs(b.x-route.receiverX)>1||Math.abs(b.y-route.receiverY)>1||Math.abs(b.size-route.receiverSize)>1||view.innerWidth!==route.w||view.innerHeight!==route.h)){
      invalidateRoute(b);
    }
    if(age<boopCoinTiming.roll){
      layer.dataset.phase='roll';if(route)rollingPose(route.total*flightProgress(age/boopCoinTiming.roll));
    }else if(age<arrival){
      layer.dataset.phase='impact';
      if(route&&age<impact)rollingPose(route.total);
      else if(route){
        if(!impactStarted)beginImpact(b);
        if(route){
          const u=phase(age,impact,arrival);exitReceiver(b,u);
          const size=route.size,hold=pokeHoldCenter(b.x,b.y,b.size,size,view.innerWidth,view.innerHeight,true);
          const x=mix(route.end.x,hold.x,ease(u)),y=mix(route.end.y,hold.y,ease(u));
          if(route.mode==='tucked'&&art?.variableSupport&&pet==='turtle'){
            const kind=u<.32?'tuck':u<.55?'uncurl':u<.78?'rise':'upright';
            const foot={tuck:64/224,uncurl:67/224,rise:83/224,upright:67.5/210}[kind];
            const support=mix(64/224,67.5/210,ease(u));
            show(kind,x,y+size*(support-foot),size,0);
          }else if(route.mode==='tucked'&&u<.32)show('tuck',x,y,size,0);
          else if(route.mode==='tucked'&&uncurl&&u<.78){
            const lift=size*.06*Math.sin(Math.PI*phase(u,.32,.78))**2;
            show(u<.55?'uncurl':'rise',x,clamp(y+lift,size/2,view.innerHeight-size/2),size,0);
          }
          else if(route.mode==='tucked'&&u<.78)show('rise',x,clamp(y+size*.06*(1-phase(u,.32,.78)),size/2,view.innerHeight-size/2),size,0);
          else show('upright',x,y,mix(route.movingSize,size,ease(u)),0);
        }
      }
    }else{
      layer.dataset.phase='hold';
      // A suspended/throttled tab can miss the collision frame; never
      // fabricate a knock-out after the approach has already been skipped.
      if(route&&impactStarted&&clone&&hiddenTarget){
        const size=route.size,hold=pokeHoldCenter(b.x,b.y,b.size,size,view.innerWidth,view.innerHeight,true);
        exitReceiver(b,1);show('upright',hold.x,hold.y,size,0);
        caption(size>b.size?{x:hold.x,y:hold.y,size}:b);
      }else{hideVisitor();caption(b);}
    }
    moveCoins(b,age);frame=requestAnimationFrame(tick);
  }
  window.addEventListener('resize',onResize,{capture:true,passive:true});
  window.visualViewport?.addEventListener('resize',onResize,{capture:true,passive:true});
  timer=setTimeout(setup,450);
  const decode=im=>im?.decode?.().then(()=>true,()=>false)||Promise.resolve(false),targetImg=anchor?.()?.querySelector('img');
  Promise.all([decode(body),decode(targetImg),decode(ball),decode(rise),...(uncurl?[decode(uncurl)]:[])]).then(([, ,a,b,c])=>{
    if(!setupDone&&art&&a&&b&&ball.naturalWidth===art.ballDims[0]&&ball.naturalHeight===art.ballDims[1]&&rise.naturalWidth===art.riseDims[0]&&rise.naturalHeight===art.riseDims[1]&&(!uncurl||(c&&uncurl.naturalWidth===art.uncurlDims[0]&&uncurl.naturalHeight===art.uncurlDims[1])))artReady=true;
    setup();
  });
  return {stop,layer};
}

const boopVisit={...mascotPokes.get('bump'),flightMs:2000,actionMs:0,stillDuration:4000,play:()=>{}};
function pokeChoice(id){return id==='bump'?boopVisit:id==='yoyo'?wheelVisit:id===rocketVisit.id?rocketVisit:mascotPokes.get(id);}
// A full-size caller cannot fit above every resident. Keep one approach
// throughout the visit, coming in from the open side at a crowded top edge.
function dropStation(b,s,w,h,side,lateral){
  const half=s/2,space=(s+b.size)/2,run=b.size*.25;
  const seat=pokeHoldCenter(b.x,b.y,b.size,s,w,h,true);
  if(lateral){
    const x=b.x+side*(space+run);
    if(x<half||x>w-half)return null;
    return {side,vx:x,vy:Math.max(half,seat.y-run),seat};
  }
  if(b.y-space<half)return null;
  return {side,vx:seat.x,vy:Math.max(half,b.y-space-run),seat};
}
function dropInkGap(body,resident,b,s,station,lateral){
  const img=resident?.querySelector('img'),limit=(s+b.size)/2;
  if(lateral)return boopContactDistance(body,img,s,b.size,station.side,station.seat.y-b.y).distance;
  // Compare the lowest occupied visitor row with the highest resident
  // row at each shared horizontal coordinate, in quarter CSS pixels.
  try{
    const rows=boopInkRows(body,s),other=boopInkRows(img,b.size);
    if(!rows||!other)return limit;
    const dx=station.seat.x-b.x;
    let gap=0;
    for(const [i,[left,right]] of rows){
      for(const [j,[lo,hi]] of other){
        if(left+dx<hi&&right+dx>lo){gap=Math.max(gap,(i-j+1)/4);break;}
      }
    }
    if(gap>0)return Math.min(limit,gap+.5);
  }catch(e){} // Without readable art use conservative box contact.
  return limit;
}
function rigidDropPose(b,s,d,t,w,h,lateral,gap){
  const ease=u=>u*u*(3-2*u),arrival=phase(t,0,.29),release=ease(phase(t,.69,1));
  const k=lateral?d.side:0;
  const room=lateral?(k>0?b.x:w-b.x)-b.size/2:h-b.y-b.size/2;
  const kick=Math.min(b.size*.10,Math.max(0,room))*Math.sin(Math.PI*phase(t,.29,.58));
  const tx=b.x-k*kick,ty=b.y+(lateral?0:kick);
  const cx=lateral?tx+k*gap:d.seat.x,cy=lateral?d.seat.y:ty-gap;
  const x=mix(d.vx,cx,arrival*arrival),y=mix(d.vy,cy,arrival*arrival);
  return {vx:mix(x,d.seat.x,release),vy:mix(y,d.seat.y,release),va:0,vs:1,tx,ty,ta:0,tsx:1,tsy:1,opacity:1-phase(t,.58,.69),prop:1-phase(t,.60,.84)};
}
// Use the same emitter and receiver coordinates across flight and lift.
function saucerStation(b,s,w,h,side,across){
  const seat=pokeHoldCenter(b.x,b.y,b.size,s,w,h,true);
  const vx=across?b.x+side*(1.32*s+b.size/2):seat.x;
  const vy=across?Math.max(s/2,b.y-.94*s):(b.y-(1.82*s+b.size/2))+s/2;
  if(vx<s/2||vx>w-s/2||vy<s/2||vy>h-1.04*s)return null;
  return {vx,vy,seat,side};
}
function saucerLift(b,s,d,t){
  const lift=phase(t,.08,.72),slide=phase(t,.76,1);
  return {tx:mix(b.x,d.vx,lift),ty:mix(b.y,d.vy+.66*s,lift),
    vx:mix(d.vx,d.seat.x,slide),vy:mix(d.vy,d.seat.y,slide),
    vs:1,va:0,ta:0,tsx:1,tsy:1,opacity:1-phase(t,.66,.76),prop:1-phase(t,.73,.93)};
}
function saucerBeam(el,x,y,s,tx,ty,r,power){
  const origin=y+s*.66,dx=tx-x,dy=ty-origin,len=Math.hypot(dx,dy);
  const reach=r*.5/Math.max(len,r*.5);
  positionUfoBeam(el,x,origin,tx+dx*reach,ty+dy*reach,r,power*Math.min(1,len/(r*.5)));
}
// Reserve the turning portrait's diagonal and orbit, or the popcorn hop.
// Keep the original side throughout a visit, even during a drag.
function stageStation(b,s,w,h,side,across,spin){
  const seat=pokeHoldCenter(b.x,b.y,b.size,s,w,h,true);
  const extent=b.size*(spin?1.05:.8);
  const vx=across?b.x+side*(.56*s+extent):seat.x;
  const vy=across?Math.max(s/2,b.y-.65*s):s/2+(b.y-(1.6*s+extent));
  if(vx<s/2||vx>w-s/2||vy<s/2||vy>h-1.04*s)return null;
  return {vx,vy,seat};
}
function stagePose(effect,b,d,t,w,h){
  const q=stuntFrame(effect,b,d,t,w,h),spin=effect.id==='tada';
  const a=q.ta*Math.PI/180,r=b.size*(Math.abs(Math.sin(a))+Math.abs(Math.cos(a)))/2;
  const slide=phase(t,spin?.85:.60,1);
  q.tx=Math.min(w-r,Math.max(r,q.tx));
  q.ty=Math.min(h-r,Math.max(r,q.ty));
  q.tsx=q.tsy=1;
  q.vx=mix(d.vx,d.seat.x,slide);
  q.vy=mix(d.vy,d.seat.y,slide);
  return q;
}
function startMascotVisit({name,pet,effect,anchor,paint,still=false,senderSize=null,mirror=null,onDone=()=>{}}){
  const view=mirror??globalThis;
  const random=mirror?.random??Math.random;
  const reducedMotion=mirror?mirror.still:matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(effect===boopVisit)return startBoopCoinPoke({name,pet,effect,anchor,paint,still,senderSize,mirror,onDone});
  if(effect===winnerVisit)return startWinnerPeek({name,pet,effect,anchor,paint,still,senderSize,mirror,onDone});
  if(effect===rocketVisit)return startRocketPoke({name,pet,effect,anchor,paint,still,senderSize,mirror,onDone});
  const layer=document.createElement('div');layer.className='poke-layer fg-mascot-visit';
  const visitor=visitElement(layer,'poke-visitor');paint(visitor,pet);
  const balloon=document.createElement('div');balloon.className='poke-balloon';balloon.hidden=true;balloon.setAttribute('role','status');balloon.textContent=visitSpeechCaption(effect,mirror);
  const who=document.createElement('strong');who.textContent=name;balloon.append(who);layer.append(balloon);if(mirror)mirror.mount(layer);else document.body.append(layer);
  const timers=[],hiddenTargets=new Set();let stopped=false,frame,target=null;
  const after=(ms,fn)=>timers.push(setTimeout(()=>{if(!stopped)fn();},ms));
  const hide=el=>{if(el){hiddenTargets.add(el);el.classList.add('fg-visit-hidden');}};
  const stop=()=>{if(stopped)return;stopped=true;timers.forEach(clearTimeout);cancelAnimationFrame(frame);hiddenTargets.forEach(el=>el.classList.remove('fg-visit-hidden'));layer.remove();onDone();};
  const bounds=()=>{const el=anchor?.(),r=el?.getBoundingClientRect();return r?.width?{el,x:r.left+r.width/2,y:r.top+r.height/2,size:r.width}:{el:null,x:view.innerWidth/2,y:view.innerHeight*.5,size:52};};
  const setVisitorSize=size=>{visitor.style.width=visitor.style.height=size+'px';};
  const isPoke=effect.kind==='poke',physical=physicalPokes.has(effect.id);
  const visitSize=b=>Math.min(view.innerWidth,view.innerHeight,isPoke?pokeHoldPortraitSize(b.size,senderSize,true):peekHoldPortraitSize(b.size,senderSize,false));
  const initial=bounds(),size=visitSize(initial);setVisitorSize(size);
  let lastX=initial.x,lastY=initial.y,side=initial.x<view.innerWidth/2?1:-1;
  const shot=effect.id==='cannon'?shotRoute(view.innerWidth,view.innerHeight,initial,null,random,mirror?.obstacles??cannonObstacles(layer,view.innerWidth,view.innerHeight)):null;
  const ranged=isPoke&&(effect.id==='lightning'||effect.id==='gem-grenade');
  const route={side},movingTrick=ranged&&!still&&!reducedMotion;
  const movingBubble=effect.id==='bubble'&&!still&&!reducedMotion;
  let dropReady=false;
  const canDrop=b=>effect.id==='drop'&&pet==='penguin'&&b.el?.dataset.pet==='penguin'&&visitSize(b)===b.size&&b.y>=1.5*b.size;
  const rigidDrop=effect.id==='drop'&&!canDrop(initial)&&!still&&!reducedMotion;
  const lateralDrop=rigidDrop&&initial.y<size+initial.size/2;
  const saucer=effect.id==='ufo'&&!still&&!reducedMotion;
  const across=saucer&&initial.y<1.82*size+initial.size/2;
  const staged=(effect.id==='tada'||effect.id==='popcorn')&&!still&&!reducedMotion;
  const stageSide=staged&&initial.y<1.6*size+initial.size*(effect.id==='tada'?1.05:.8);
  let wheelLane=null;
  const wheel=effect===wheelVisit;
  const wheelBody=b=>({...b,resident:b.size,size:visitSize(b)});
  let photoGrip=null,photoActor=null;
  function photoStation(b){
    return penguinPhotoStation({...b,size:visitSize(b)},view.innerWidth,view.innerHeight,side);
  }
  const location=b=>{
    if(staged){
      const dest=stageStation(b,visitSize(b),view.innerWidth,view.innerHeight,side,stageSide,effect.id==='tada');
      if(dest)return dest;
      stop();return {vx:b.x,vy:b.y};
    }
    if(saucer){
      const dest=saucerStation(b,visitSize(b),view.innerWidth,view.innerHeight,side,across);
      if(dest)return dest;
      stop();return {vx:b.x,vy:b.y};
    }
    if(rigidDrop){
      const station=dropStation(b,visitSize(b),view.innerWidth,view.innerHeight,side,lateralDrop);
      if(station)return station;
      stop();return {vx:b.x,vy:b.y};
    }
    if(wheel){
      const station=wheelStation(wheelBody(b),view.innerWidth,view.innerHeight,side);
      if(wheelLane!==null&&wheelLane!==yoyoAngle(station))stop();
      return station;
    }
    if(photoGrip){
      const station=photoStation(b);
      if(station?.side===side)return station;
      // A drag can remove this lane. Never teleport across the recipient.
      stop();return {vx:b.x,vy:b.y};
    }
    if(movingBubble){
      // Leave room for the full drifting shell and the negotiated visitor.
      const sz=visitSize(b),vx=b.x+side*(sz*.56+b.size*1.04);
      if(vx<sz/2||vx>view.innerWidth-sz/2)stop();
      return {side,vx,vy:Math.max(sz/2,Math.min(b.y,view.innerHeight-sz/2))};
    }
    if(movingTrick)return trickStation(b,view.innerWidth,view.innerHeight,route.side,visitSize(b),route);
    const dest=shot?cannonImpact(b,shot.direction):visitDestination(effect,b,view.innerWidth,view.innerHeight,side);
    if(isPoke||visitSize(b)<=b.size)return dest;
    const point=peekHoldCenter(b,dest,visitSize(b),view.innerWidth,view.innerHeight,false);
    return {...dest,vx:point.x,vy:point.y};
  };
  const first=location(initial);
  let path=mascotFlight(view.innerWidth,view.innerHeight,initial.x,initial.y,size,effect.above,random,
    {end:{x:first.vx,y:first.vy},start:shot?.start,control:shot?.control});
  let end=path.at(-1);let walkingX=path[0].x,walkingY=path[0].y,walkingDistance=0;
  let reduced=still||reducedMotion;
  if(!reduced&&canDrop(initial))penguinReactionAssetReady().then(ok=>{if(!stopped)dropReady=ok;});
  const body=visitor.querySelector('img');
  if(body)body.style.scale=String(visitArtScale(pet));
  const restoreArt=motionPortrait(visitor,pet,!reduced&&!selfPropelledVisit(effect));
  const locomotion=effect.id==='bump'?null:attachLocomotion(visitor,pet,effect,reduced);
  const rollTurns=Math.max(1,Math.round(pathLength(path)/Math.max(1,Math.PI*size)));
  const rollDirection=first.vx>=path[0].x?1:-1;
  const rig=reduced?null:attachFlightRig(visitor,effect);
  if(mountedPokes.has(effect.id))fitMountedProp(rig);
  const cannon=!reduced&&shot?.cannon.clear?visitElement(layer,'fg-launch-cannon'):null;
  const beam=!reduced&&effect.id==='ufo'?visitElement(layer,'fg-ufo-beam'):null;
  if(shot)visitor.style.opacity='0';
  if(cannon){cannon.style.width=cannon.style.height=shot.cannon.width+'px';cannon.style.transform=cannonPose(shot);}
  const entry=wheel&&!reduced?Object.freeze(yoyoEntryAnchor(path[0],view.innerWidth,view.innerHeight)):null;
  const plan=entry?yoyoFlightPlan(view.innerWidth,view.innerHeight,size,entry,first):null;
  let string=plan?visitElement(layer,'fg-yoyo-string'):null,wheelActor=null;
  if(plan)wheelLane=yoyoAngle(first);
  function wheelPose(q,b){
    visitor.style.transform=visitPose(q.vx,q.vy,q.va,q.vs);
    wheelActor?.faceTarget(b.x-q.vx,q.va);
    if(!wheelActor&&body)body.style.transform='rotate('+(-q.va)+'deg)';
    positionYoyoString(string,q,wheelBody(b),entry);
  }
  function fly(now){
    if(stopped)return;
    const t=Math.min(1,(now-start)/(wheel?effect.flightMs:pokeImpactMs)),launch=shot ? .13 : 0,travel=Math.max(0,(t-launch)/(1-launch)),p=flightProgress(travel),pointOnPath=flightPoint(path,p);
    const anchorNow=bounds(),follow=.24+.76*t**12;
    setVisitorSize(visitSize(anchorNow));lastX+=(anchorNow.x-lastX)*follow;lastY+=(anchorNow.y-lastY)*follow;
    const dest=plan?first:location({x:lastX,y:lastY,size:anchorNow.size}),weight=p*p*p,pose=flightBody(effect,t);
    if(stopped)return;
    if(plan){
      const station=location(anchorNow);if(stopped)return;
      wheelPose(yoyoFlightAt(plan,t,wheelBody(anchorNow),station,view.innerWidth,view.innerHeight),anchorNow);
      if(t<1)frame=requestAnimationFrame(fly);
      return;
    }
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
      visitor.style.transform=visitPose(x,y,effect.id==='bump'?rollDirection*360*rollTurns*p:locomotion||photoActor?0:pose.angle);
      if(photoActor){
        walkingDistance+=Math.hypot(x-walkingX,y-walkingY);walkingX=x;walkingY=y;
        photoActor.faceTarget(anchorNow.x-x);
        photoGrip.show(Math.floor(walkingDistance/(visitSize(anchorNow)*.32))%2);
      }
      if(locomotion){const dx=x-walkingX,dy=y-walkingY;walkingDistance+=Math.hypot(dx,dy);walkingX=x;walkingY=y;
        // Roll the free Smiley with travel. Side-view actors look at the live recipient.
        locomotion.step(walkingDistance,visitSize(anchorNow),travelGaits[pet]?anchorNow.x-x:dx,dy);}
      if(beam){const intensity=phase(t,.73,1);saucerBeam(beam,x,y,visitSize(anchorNow),anchorNow.x,anchorNow.y,anchorNow.size,intensity);}
    }
    if(body&&!locomotion)body.style.transform=shot||effect.id==='bump'?'':'rotate('+pose.lean+'deg)';
    if(t<1)frame=requestAnimationFrame(fly);
  }
  let sidePose=false;
  function settleHold(){
    wheelLane=null;wheelActor?.restore();
    photoGrip?.restore();photoActor?.restore();photoGrip=photoActor=null;
    target?.remove();rig?.remove();string?.remove();beam?.remove();locomotion?.restore();restoreArt?.();visitor.classList.remove('poke-prop');
    const faceStill=sidePose&&!isPoke?locomotion.stillPose():null;
    visitor.style.opacity='1';body?.getAnimations?.().forEach(a=>a.cancel());if(body)body.style.transform='';
    // Clear effect-only decorations, so the replacement pose remains crisp and still.
    layer.className='poke-layer fg-mascot-visit fg-visit-hold';
    if(isPoke)for(const prop of layer.querySelectorAll('.fg-visit-prop'))prop.remove();
    if(isPoke)layer.dataset.pokeHold='1';
    balloon.hidden=false;
    const holdFrame=()=>{if(stopped)return;const b=bounds(),dest=location(b);
      if(isPoke)hide(b.el);
      const holdSize=visitSize(b);
      const {x,y}=isPoke?pokeHoldCenter(b.x,b.y,b.size,holdSize,view.innerWidth,view.innerHeight,isPoke):peekHoldCenter(b,dest,holdSize,view.innerWidth,view.innerHeight,isPoke);
      setVisitorSize(holdSize);visitor.style.transform=visitPose(x,y);faceStill?.(b.x-x);
      const bw=balloon.offsetWidth,bh=balloon.offsetHeight,up=y-holdSize*.6-bh;
      balloon.style.left=Math.max(4,Math.min(view.innerWidth-bw-4,x-bw/2))+'px';
      balloon.style.top=Math.max(4,Math.min(view.innerHeight-bh-4,up>=4?up:y+holdSize*.6))+'px';
      if(!isPoke){
        const other=document.body.querySelector('.fg-visit-hold[data-poke-hold] .poke-balloon');
        if(other){
          const a=other.getBoundingClientRect(),r=balloon.getBoundingClientRect();
          if(r.left<a.right&&r.right>a.left&&r.top<a.bottom&&r.bottom>a.top){
            const low=Math.max(a.bottom+6,y+holdSize*.6,b.y+b.size*.6);
            const high=Math.min(a.top-6,y-holdSize*.6,b.y-b.size*.6)-bh;
            if(low+bh<=view.innerHeight-4)balloon.style.top=low+'px';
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
    if(mirror&&performance.now()<mirror.start){visitor.hidden=true;after(mirror.start-performance.now(),begin);return;}
    start=mirror?.start??performance.now();
    visitor.hidden=reduced;
    if(plan&&!reduced)wheelPose(yoyoFlightAt(plan,0,wheelBody(initial),first,view.innerWidth,view.innerHeight),initial);
    if(!reduced)frame=requestAnimationFrame(fly);
    after(Math.max(0,start+(wheel?effect.flightMs:pokeImpactMs)-performance.now()),impact);
  }
  function impact(){
    sidePose=!!(!reduced&&locomotion&&travelGaits[pet]&&(movingBubble||(dropReady&&canDrop(bounds()))||movingTrick||(!isPoke&&peekStepGain[effect.id])));
    cancelAnimationFrame(frame);if(!sidePose)locomotion?.restore();if(!physical)rig?.remove();if(cannon)cannon.style.transform=cannonPose(shot);if(body)body.style.transform='';visitor.hidden=false;visitor.style.opacity='1';
    const b=bounds(),{vx,vy}=location(b);if(stopped)return;setVisitorSize(visitSize(b));visitor.style.transform=visitPose(vx,vy,shot?shotBank(ballisticPoint(shot.arc,1),shot.direction):0);
    if(plan&&!reduced)wheelPose(yoyoActionPose(wheelBody(b),location(b),0,view.innerWidth,view.innerHeight),b);
    if(isPoke&&b.el){
      hide(b.el);
      if(!reduced){target=visitElement(layer,'poke-roller');layer.prepend(target);paint(target,b.el.dataset.pet);target.style.width=target.style.height=b.size+'px';target.style.transform=visitPose(b.x,b.y);}
    }
    if(photoActor){photoActor.faceTarget(b.x-vx);photoGrip.show(0);}
    if(sidePose)locomotion.sidePose(b.x-vx);
    const scene={random,penguin:pet==="penguin",actorSize:visitSize(b),sidePose,layer,visitor,target,x:b.x,y:b.y,vx,vy,side,size:b.size,actionMs:effect.actionMs,after,paint,targetPet:b.el?.dataset.pet};
    if(!reduced){
      if(movingTrick&&sidePose)scene.gesture=frames=>{
        const strip=visitor.querySelector('.fg-locomotion-sprite');
        animateVisit(strip,frames.map(v=>({rotate:v.match(/rotate\(([-.0-9]+deg)\)/)?.[1]||'0deg'})),effect.actionMs);
      };
      effect.play(scene);
      if(isPoke&&physical){
        const squish=sidePose&&dropReady&&canDrop(b)&&target?attachPenguinReaction(target):null;
        const dropGap=rigidDrop?dropInkGap(body,b.el,b,visitSize(b),location(b),lateralDrop):0;
        const bubble=effect.id==='bubble'&&target?visitElement(target,'fg-target-bubble'):null;
        if(!wheel&&effect.id==='yoyo')string=visitElement(layer,'fg-yoyo-string');
        const actionStart=performance.now();
        const perform=now=>{if(stopped)return;const t=Math.min(1,(now-actionStart)/effect.actionMs),live=bounds(),dest=location(live);if(stopped)return;hide(live.el);
          if(rigidDrop&&(live.el!==b.el||Math.abs(live.size-b.size)>1))return stop();
          let q=staged?stagePose(effect,live,dest,t,view.innerWidth,view.innerHeight):saucer?saucerLift(live,visitSize(live),dest,t):rigidDrop?rigidDropPose(live,visitSize(live),dest,t,view.innerWidth,view.innerHeight,lateralDrop,dropGap):plan?yoyoActionPose(wheelBody(live),dest,t,view.innerWidth,view.innerHeight):stuntFrame(effect,live,dest,t,view.innerWidth,view.innerHeight,shot);
          if(bubble){
            const seat=pokeHoldCenter(live.x,live.y,live.size,visitSize(live),view.innerWidth,view.innerHeight,true);
            const slide=phase(t,.89,1);
            q.vx=mix(dest.vx,seat.x,slide);q.vy=mix(dest.vy,seat.y,slide);
            if(sidePose&&slide>0){
              const walked=Math.hypot(q.vx-dest.vx,q.vy-dest.vy);
              locomotion.step(walkingDistance+walked,visitSize(live),live.x-dest.vx,0);
            }else if(sidePose)locomotion.sidePose(live.x-dest.vx);
          }
          if(squish){
            if(!canDrop(live)||!penguinDropReactionEligible(live,dest))return stop();
            const cell=penguinReactionCel('drop',t);
            squish.show(cell);
            const {x,y,size}=live,h=view.innerHeight,hit=.29,impact=phase(t,0,hit);
            let {ty,vy,opacity,prop}=q;
            const contact=phase(t,hit-.1,.58);
            ty=y+Math.min(size*.10,Math.max(0,h-y-size/2))*Math.sin(Math.PI*contact);
            opacity=1-phase(t,.58,.69);
            // Keep the painted reaction at its original proportions and keep
            // bounds touching during recoil, then settle only after the original fade.
            if(y-size>=Math.max(size/2,dest.vy)&&dest.vy>=size/2){
              vy=mix(dest.vy,ty-size,impact);
              vy=mix(vy,y,phase(t,.69,1));
            }else vy=mix(vy,y,phase(t,.62,1));
            prop=1-phase(t,.60,.84);
            q=penguinDropContact({...q,ty,vy,opacity,prop,vs:1,tsx:1,tsy:1},live,t,cell,visitor.querySelector('.fg-locomotion-sprite').style.transform.includes('scaleX(-1)')?-1:1);
          }
          if(photoActor){
            scene.x=live.x;scene.y=live.y;scene.size=live.size;
            const seat=pokeHoldCenter(live.x,live.y,live.size,visitSize(live),view.innerWidth,view.innerHeight,true);
            q=penguinPhotoPose(q,seat,dest,t);
            photoActor.faceTarget(live.x-dest.vx);
            photoGrip.show(penguinPhotoCell(t));
          }
          setVisitorSize(visitSize(live));visitor.style.transform=visitPose(q.vx,q.vy,q.va,q.vs);
          if(rig)rig.style.opacity=String(q.prop);
          if(beam)saucerBeam(beam,q.vx,q.vy,visitSize(live),q.tx,q.ty,live.size,q.prop);
          if(target){target.style.width=target.style.height=live.size+'px';target.style.transform=visitPose(q.tx,q.ty,q.ta)+' scale('+q.tsx+','+q.tsy+')';target.style.opacity=String(q.opacity);}
          if(bubble){bubble.style.opacity=String(q.prop);bubble.style.transform='scale('+(.75+.25*q.prop)+')';}
          if(plan)wheelPose(q,live);
          else if(string){string.style.left=live.x+'px';string.style.top='0';string.style.height=Math.max(0,q.vy+live.size*.4)+'px';string.style.opacity=String(q.prop);}
          if(t<1)frame=requestAnimationFrame(perform);
        };frame=requestAnimationFrame(perform);
      }else if(isPoke){
        // Let the trick finish before the displaced mascot exits and the visitor takes its place.
        if(target)target.animate([{opacity:1,offset:0},{opacity:1,offset:.57},{opacity:0,offset:.82},{opacity:0,offset:1}],{duration:effect.actionMs,fill:'both',easing:'linear'});
        const actionStart=performance.now();
        const moveIntoSeat=now=>{if(stopped)return;const t=Math.min(1,(now-actionStart)/effect.actionMs),live=bounds(),dest=location(live);hide(live.el);
          if(ranged){
            Object.assign(scene,{x:live.x,y:live.y,size:live.size,actorSize:visitSize(live)});
            if(sidePose)locomotion.sidePose(live.x-dest.vx);
            scene.trackBolt?.(live,dest);
            scene.trackGem?.(live,dest,t);
            if(target){
              target.style.width=target.style.height=live.size+'px';
              target.style.transform=visitPose(live.x,live.y);
            }
          }
          const q=flightProgress((t-.62)/.38);
          const seat=ranged?pokeHoldCenter(live.x,live.y,live.size,visitSize(live),view.innerWidth,view.innerHeight,true):live;
          visitor.style.transform=visitPose(dest.vx+(seat.x-dest.vx)*q,dest.vy+(seat.y-dest.vy)*q);
          setVisitorSize(visitSize(live));
          if(t<1)frame=requestAnimationFrame(moveIntoSeat);
        };frame=requestAnimationFrame(moveIntoSeat);
      }else{
        const actionStart=performance.now();
        const followPeek=now=>{if(stopped)return;const live=bounds(),dest=location(live),sz=visitSize(live);
          setVisitorSize(sz);
          if(sidePose){
            const step=peekStepPoint(live,dest,sz,peekStepGain[effect.id],(now-actionStart)/effect.actionMs,view.innerWidth,visitArtScale(pet,1));
            visitor.style.transform=visitPose(step.x,step.y);
            locomotion.sidePose(live.x-step.x,step.back,sz);
          }else visitor.style.transform=visitPose(dest.vx,dest.vy);
          frame=requestAnimationFrame(followPeek);
        };frame=requestAnimationFrame(followPeek);
      }
    }
    after(effect.actionMs,()=>{cancelAnimationFrame(frame);settleHold();});
  }
  if(plan){
    visitor.hidden=true;
    let ready=false;
    const launch=ok=>{
      if(stopped||ready)return;
      ready=true;
      if(!ok){wheelLane=null;reduced=true;string.remove();rig?.remove();}
      else if(travelGaits[pet]){restoreArt?.();wheelActor=attachStrictVisitGait(visitor,pet);}
      begin();
    };
    Promise.all([winnerAssetReady('mascot-art/social-props.webp'),travelGaits[pet]?winnerAssetReady('mascot-art/gait/'+pet+'.webp'):Promise.resolve(true)]).then(v=>launch(v.every(Boolean)));
    after(1800,()=>launch(false));
  }else if(effect.id==='photo'&&pet==='penguin'&&!reduced&&body&&photoStation(initial)){
    visitor.hidden=true;
    penguinPhotoGripReady().then(ok=>{
      if(stopped)return;
      const station=photoStation(initial);
      if(ok&&station){
        restoreArt?.();
        photoActor=attachStrictVisitGait(visitor,pet);
        photoGrip=penguinPhotoGrip(visitor.querySelector('.fg-locomotion-sprite'));
        path=mascotFlight(view.innerWidth,view.innerHeight,initial.x,initial.y,size,false,random,{end:{x:station.vx,y:station.vy}});
        end=path.at(-1);walkingX=path[0].x;walkingY=path[0].y;
        rig?.remove();photoActor.faceTarget(initial.x-walkingX);photoGrip.show(0);
      }
      visitor.hidden=false;begin();
    });
  }else if(locomotion?.pending){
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

function specialVisitPortraitSize(receiverSize,senderSize,w,h,isPoke){
  const size=isPoke?pokeHoldPortraitSize(receiverSize,senderSize,true):peekHoldPortraitSize(receiverSize,senderSize,false);
  if(size<=receiverSize)return receiverSize;
  return Math.max(receiverSize,Math.min(size,w-8,h-8));
}
function winnerAssetReady(src){
  return new Promise(resolve=>{
    const im=new Image(),done=()=>{if(!im.naturalWidth)return resolve(false);
      if(im.decode)im.decode().then(()=>resolve(true),()=>resolve(false));else resolve(true);};
    im.addEventListener('load',done,{once:true});im.addEventListener('error',()=>resolve(false),{once:true});
    im.src=src;if(im.complete)done();
  });
}
function attachStrictVisitGait(visitor,pet){
  const body=visitor.querySelector('img');if(!body||!travelGaits[pet])return null;
  const sprite=visitElement(visitor,'fg-locomotion-sprite'),url='mascot-art/gait/'+pet+'.webp';
  sprite.style.backgroundImage='url("'+url+'")';sprite.style.scale=String(visitArtScale(pet,1));sprite.style.opacity='1';body.style.visibility='hidden';
  let face=1;
  const orient=(angle=0)=>(angle?'rotate('+(-angle)+'deg) ':'')+'scaleX('+face+')';
  return {step(distance,size,dx,angle=0){if(Math.abs(dx)>.08)face=dx>0?1:-1;const p=gaitPhase(pet,distance*64/Math.max(1,size),64);
    sprite.style.backgroundPosition=(p.frame*20)+'% 50%';sprite.style.transform=orient(angle);},
    faceTarget(dx,angle=0){if(Math.abs(dx)>.08)face=dx>0?1:-1;
      // Hold the original right-facing articulated still frame; mirror only to face the receiver.
      sprite.style.backgroundPosition='60% 50%';sprite.style.transform=orient(angle);},
    restore(){sprite.remove();body.style.visibility='';body.style.transform='';}};
}
const specialPenguinGripAtlas='mascot-art/penguin-action-atlas.png';
const specialGripArt=Object.freeze({
  width:1247,height:1261,columns:4,rows:3,
  // Read-only alpha-bound normalization to the existing 144px gait foot baseline.
  rowGeometry:[[146,-34.2],[144,-20.2],[136,-7.8]],
  // Orange/gold region measurements in original image cells (pixel coordinates).
  medal:[240.6,230.7],
  // Measured high-alpha gold connected-component widths in the authored
  // release cel and separate medal atlas (same segmentation thresholds).
  heldGoldWidth:35,awardGoldWidth:152,awardCellWidth:313.5,
  muzzleFrames:[{cell:9,px:285,py:55.5,heading:-24.2},{cell:10,px:274,py:90.4,heading:-6.8},{cell:11,px:278,py:105.5,heading:-2.6}]
});
function specialPenguinGripAssetReady(pet,reduced){
  if(pet!=='penguin'||reduced)return Promise.resolve(false);
  const img=new Image();img.src=specialPenguinGripAtlas;
  // Optional art may not delay or fail the ordinary visit; if late, fallback.
  return new Promise(resolve=>{
    let settled=false;
    const finish=ok=>{if(settled)return;settled=true;clearTimeout(timeout);resolve(ok);};
    const timeout=setTimeout(()=>finish(false),350);
    Promise.resolve().then(()=>img.decode()).then(()=>finish(img.naturalWidth===specialGripArt.width&&img.naturalHeight===specialGripArt.height),()=>finish(false));
  });
}
function specialGripPoint(p,size,face,row,px,py){
  const [height,top]=specialGripArt.rowGeometry[row],cw=specialGripArt.width/specialGripArt.columns,ch=specialGripArt.height/specialGripArt.rows;
  return {x:p.x+face*size*(px-cw/2)*height/100/ch,y:p.y+size*(top/100-.5+py*height/100/ch)};
}
function penguinRocketGripAim(p,b,size){
  if(Math.abs(b.x-p.x)<size*.5)return null;
  const face=b.x>p.x?1:-1;
  let best=null;
  for(const f of specialGripArt.muzzleFrames){
    const pos=specialGripPoint(p,size,face,2,f.px,f.py),dx=b.x-pos.x,dy=b.y-pos.y;
    if(dx*face<=0)continue;
    const heading=Math.atan2(dy,Math.abs(dx))*180/Math.PI,error=Math.abs(heading-f.heading);
    const angle=Math.atan2(dy,dx)*180/Math.PI;
    if(error<=12&&(!best||error<best.error))best={...pos,angle,cell:f.cell,error};
  }
  return best;
}
function attachSpecialPenguinGrip(sprite){
  if(!sprite)return null;
  const keys=['backgroundImage','backgroundSize','backgroundPosition','scale','inset','width','height','left','top','right','bottom'];
  const original=Object.fromEntries(keys.map(k=>[k,sprite.style[k]]));
  sprite.style.backgroundImage='url("'+specialPenguinGripAtlas+'")';sprite.style.backgroundSize='400% 300%';sprite.style.scale='1';sprite.style.inset='auto';
  return {
    show(cell){
      if(!Number.isInteger(cell)||cell<0||cell>=12)throw Error('Invalid penguin grip cell');
      const row=Math.floor(cell/4),[height,top]=specialGripArt.rowGeometry[row],width=height*specialGripArt.width*3/(specialGripArt.height*4);
      Object.assign(sprite.style,{width:width+'%',height:height+'%',left:(100-width)/2+'%',top:top+'%',right:'auto',bottom:'auto'});
      sprite.style.backgroundPosition=(cell%4*100/3)+'% '+(row*100/2)+'%';sprite.dataset.gripCell=String(cell);
    },
    restore(){Object.assign(sprite.style,original);delete sprite.dataset.gripCell;}
  };
}
const rocketAtlas='mascot-art/rocket-peek-props.webp';
const rocketTiming=Object.freeze({entry:1050,aim:300,flight:1000,hidden:2000});
function rocketStation(w,h,b,size,p){
  const inset=size>b.size?size*(.625*Math.SQRT2+.25+.09)+4:size/2+4;
  if(w<2*inset||h<2*inset)return null;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  return {x:clamp(p.x,inset,w-inset),y:clamp(p.y,inset,h-inset)};
}
function rocketEntry(w,h,b,random=Math.random,size=b.size){
  const corner=farthestVisitCorner(w,h,b.x,b.y,0,random),dx=b.x-corner.x,dy=b.y-corner.y,
    len=Math.max(1,Math.hypot(dx,dy));
  const distance=Math.max(size*.9,Math.min(size*2.25,Math.min(w,h)*.24));
  const end=rocketStation(w,h,b,size,{x:corner.x+dx/len*distance,y:corner.y+dy/len*distance});
  if(!end||Math.hypot(end.x-b.x,end.y-b.y)<size*1.5)return null;
  return {corner,start:{x:corner.x+(corner.x===0?-size:size),y:corner.y+(corner.y===0?-size:size)},end};
}
function rocketStage(age,impactAge=null){
  const t=rocketTiming,a=t.entry,b=a+t.aim,c=b+t.flight;
  return age<a?{phase:'entry',u:age/a}:age<b?{phase:'aim',u:(age-a)/t.aim}:age<c?{phase:'missile',u:(age-b)/t.flight}:
    impactAge===null||age-impactAge<t.hidden?{phase:'bubbles',u:impactAge===null?0:(age-impactAge)/t.hidden}:{phase:'done',u:1};
}
function rocketArtFrame(el,frame){
  if(frame!==2&&frame!==3)throw Error('Rocket prop frame');
  el.style.backgroundPosition=(frame%2*100)+'% '+(Math.floor(frame/2)*100)+'%';el.dataset.frame=String(frame);
}
const penguinRocketAtlas='mascot-art/penguin-rocket-atlas.webp';
const penguinRocketArt=Object.freeze({width:1774,height:887,columns:4,rows:2,cellHeight:114.5,rowTop:[-11.4,-13.2],
  // Measured blue tube principal axis and orange toy tip centroid from the actual exported atlas.
  // These are 45, 29 and 9 degree poses, not the nominal prompt angles.
  aim:[{cell:2,empty:3,px:328.63,py:65.13,heading:-45.27},{cell:4,empty:5,px:340.94,py:122.21,heading:-28.88},{cell:6,empty:7,px:349.23,py:181.14,heading:-8.92}]});
const penguinRocketSteepAtlas='mascot-art/penguin-rocket-steep.webp';
const penguinRocketSteepArt=Object.freeze({width:1774,height:887,cellHeight:105.5,top:-7.25,px:588.22068,py:61.45856,heading:-71.91077,cell:8,empty:9});
function penguinRocketAtlasReady(pet,reduced,url=penguinRocketAtlas,art=penguinRocketArt){
  if(pet!=='penguin'||reduced)return Promise.resolve(false);
  const img=new Image();img.src=url;
  return new Promise(resolve=>{
    let settled=false;
    const finish=ok=>{if(settled)return;settled=true;clearTimeout(timeout);resolve(ok);};
    const timeout=setTimeout(()=>finish(false),350);
    Promise.resolve().then(()=>img.decode()).then(()=>finish(img.naturalWidth===art.width&&img.naturalHeight===art.height),()=>finish(false));
  });
}
function supplementalRocketAim(p,b,size,steepReady=false){
  if(Math.abs(b.x-p.x)<size*.5)return null;
  const face=b.x>p.x?1:-1,a=penguinRocketArt,cw=a.width/a.columns,ch=a.height/a.rows;
  let best=null;
  for(const f of a.aim){
    const row=Math.floor(f.cell/4),pos={x:p.x+face*size*(f.px-cw/2)*a.cellHeight/100/ch,y:p.y+size*(a.rowTop[row]/100-.5+f.py*a.cellHeight/100/ch)};
    const dx=b.x-pos.x,dy=b.y-pos.y;
    if(dx*face<=0)continue;
    const heading=Math.atan2(dy,Math.abs(dx))*180/Math.PI,error=Math.abs(heading-f.heading);
    if(error<=12&&(!best||error<best.error))best={...pos,angle:Math.atan2(dy,dx)*180/Math.PI,cell:f.cell,empty:f.empty,error};
  }
  // Steep poses are only used where previous cels cannot fit the trajectory.
  if(!best&&steepReady){
    const f=penguinRocketSteepArt,ch=f.height,cw=f.width/2,
      pos={x:p.x+face*size*(f.px-cw/2)*f.cellHeight/100/ch,y:p.y+size*(f.top/100-.5+f.py*f.cellHeight/100/ch)};
    const dx=b.x-pos.x,dy=b.y-pos.y,heading=Math.atan2(dy,Math.abs(dx))*180/Math.PI,error=Math.abs(heading-f.heading);
    if(dx*face>0&&error<=12)best={...pos,angle:Math.atan2(dy,dx)*180/Math.PI,cell:f.cell,empty:f.empty,error,authoredAngle:face===1?f.heading:180-f.heading};
  }
  return best;
}
function attachSupplementalRocketGrip(sprite){
  if(!sprite)return null;
  const keys=['backgroundImage','backgroundSize','backgroundPosition','scale','inset','width','height','left','top','right','bottom'];
  const original=Object.fromEntries(keys.map(k=>[k,sprite.style[k]]));
  const a=penguinRocketArt,height=a.cellHeight,width=height*(a.width/a.columns)/(a.height/a.rows);
  sprite.style.backgroundImage='url("'+penguinRocketAtlas+'")';sprite.style.backgroundSize='400% 200%';sprite.style.scale='1';sprite.style.inset='auto';
  return {show(cell){
    if(!Number.isInteger(cell)||cell<0||cell>=10)throw Error('Invalid supplemental Rocket cell');
    if(cell>=8){
      const f=penguinRocketSteepArt,h=f.cellHeight,w=h*(f.width/2)/f.height;
      Object.assign(sprite.style,{backgroundImage:'url("'+penguinRocketSteepAtlas+'")',backgroundSize:'200% 100%',width:w+'%',height:h+'%',left:(100-w)/2+'%',top:f.top+'%',right:'auto',bottom:'auto',backgroundPosition:((cell-8)*100)+'% 0%'});
    }else{
      const row=Math.floor(cell/4);
      Object.assign(sprite.style,{backgroundImage:'url("'+penguinRocketAtlas+'")',backgroundSize:'400% 200%',width:width+'%',height:height+'%',left:(100-width)/2+'%',top:a.rowTop[row]+'%',right:'auto',bottom:'auto',backgroundPosition:(cell%4*100/3)+'% '+(row*100)+'%'});
    }
    sprite.dataset.rocketGripCell=String(cell);
  },restore(){Object.assign(sprite.style,original);delete sprite.dataset.rocketGripCell;}};
}
function rocketAimGripCell(aim,u){
  if(aim.cell!==8)return aim.cell;
  const aimMs=rocketTiming.aim;
  return u<55/aimMs?6:u<120/aimMs?4:u<195/aimMs?2:8;
}
function rocketMissilePose(m,b,u){
  if(m.cell!==8||!Number.isFinite(m.authoredAngle))return {x:m.x+(b.x-m.x)*u,y:m.y+(b.y-m.y)*u,angle:m.angle};
  const rad=m.authoredAngle*Math.PI/180,d=Math.hypot(b.x-m.x,b.y-m.y),span=d*.30;
  const c={x:m.x+Math.cos(rad)*span,y:m.y+Math.sin(rad)*span};
  const v=1-u,x=v*v*m.x+2*v*u*c.x+u*u*b.x,y=v*v*m.y+2*v*u*c.y+u*u*b.y;
  const dx=2*(v*(c.x-m.x)+u*(b.x-c.x)),dy=2*(v*(c.y-m.y)+u*(b.y-c.y));
  return {x,y,angle:Math.atan2(dy,dx)*180/Math.PI};
}
function rocketSteepRecoilPose(p,size,face,u){
  const ms=u*rocketTiming.flight;
  if(ms<=20||ms>=240)return null;
  const rise=ms<75?(.5-.5*Math.cos(Math.PI*(ms-20)/55)):(.5+.5*Math.cos(Math.PI*(ms-75)/165));
  const angle=-face*6*rise,rad=angle*Math.PI/180,a=penguinRocketSteepArt;
  const px=face*size*(350-a.width/4)*a.cellHeight/100/a.height;
  const py=size*(a.top/100-.5+855*a.cellHeight/100/a.height);
  // Compensate rotation about the visitor center to keep the sole contact fixed.
  return {x:p.x+px-(Math.cos(rad)*px-Math.sin(rad)*py),y:p.y+py-(Math.sin(rad)*px+Math.cos(rad)*py),angle};
}
function startRocketPoke({name,pet,effect,anchor,paint,still=false,senderSize=null,mirror=null,onDone=()=>{}}){
  const view=mirror??globalThis;
  const random=mirror?.random??Math.random;
  const reducedMotion=mirror?mirror.still:matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layer=document.createElement('div');layer.className='poke-layer fg-mascot-visit fg-rocket-poke';layer.dataset.phase='loading';
  const visitor=visitElement(layer,'poke-visitor');paint(visitor,pet);visitor.hidden=true;
  const body=visitor.querySelector('img');if(body)body.style.scale=String(visitArtScale(pet));
  const launcher=visitElement(layer,'fg-rocket-art fg-rocket-launcher');rocketArtFrame(launcher,2);launcher.hidden=true;
  const missile=visitElement(layer,'fg-rocket-art fg-rocket-missile');rocketArtFrame(missile,3);missile.hidden=true;
  const bubbles=Array.from({length:12},()=>{const e=visitElement(layer,'fg-rocket-bubble');e.hidden=true;return e;});
  const balloon=visitElement(layer,'poke-balloon',visitSpeechCaption(effect,mirror));balloon.hidden=true;balloon.setAttribute('role','status');visitElement(balloon,'fg-winner-name',name);
  if(mirror)mirror.mount(layer);else document.body.append(layer);
  const hiddenTargets=new Set();
  let stopped=false,frame=0,loadTimer=0,start=null,route=null,impactAge=null,impact=null,last=null,distance=0,roll=0,face=1,locomotion=null,
      reduced=still||reducedMotion,ready=false,gripReady=false,supplementReady=false,steepReady=false,grip=null,supplement=false;
  function stop(){
    if(stopped)return;stopped=true;clearTimeout(loadTimer);cancelAnimationFrame(frame);locomotion?.restore();
    layer.remove();for(const el of hiddenTargets)el.classList.remove('fg-visit-hidden');hiddenTargets.clear();onDone();
  }
  function bounds(){
    const el=anchor?.(),r=el?.getBoundingClientRect();
    return el?.isConnected&&r?.width&&r?.height?{el,x:r.x+r.width/2,y:r.y+r.height/2,size:r.width}:null;
  }
  function hide(el){if(!el.classList.contains('fg-visit-hidden')){hiddenTargets.add(el);el.classList.add('fg-visit-hidden');}}
  function pose(el,x,y,size,angle=0){el.style.width=el.style.height=size+'px';el.style.transform=visitPose(x,y,angle);}
  function clamp(n,a,b){return Math.max(a,Math.min(b,n));}
  function unit(a,b){const dx=b.x-a.x,dy=b.y-a.y,l=Math.max(1,Math.hypot(dx,dy));return {x:dx/l,y:dy/l,angle:Math.atan2(dy,dx)*180/Math.PI};}
  function showProp(p,b,size){
    const v=unit(p,b);
    // The separate toy rests on the near flipper, clear of the portrait.
    const prop=pet==='penguin'
      ?{x:p.x+(v.x<0?-1:1)*size*.38,y:p.y+size*.08}
      :{x:p.x+(v.x<0?-1:1)*size*.53,y:p.y+size*.13};
    launcher.hidden=!ready;pose(launcher,prop.x,prop.y,size*1.25,v.angle);return {x:prop.x+v.x*size*.35,y:prop.y+v.y*size*.35,angle:v.angle};
  }
  function setup(gait){
    if(stopped||route)return;const b=bounds();if(!b){stop();return;}
    route=rocketEntry(view.innerWidth,view.innerHeight,b,random,specialVisitPortraitSize(b.size,senderSize,view.innerWidth,view.innerHeight,true));if(!route){stop();return;}
    if(gait&&travelGaits[pet])locomotion=attachStrictVisitGait(visitor,pet);
    const size=specialVisitPortraitSize(b.size,senderSize,view.innerWidth,view.innerHeight,true);
    if(!reduced&&ready&&locomotion){
      const sprite=visitor.querySelector('.fg-locomotion-sprite');
      if(supplementReady&&supplementalRocketAim(route.end,b,size,steepReady)){grip=attachSupplementalRocketGrip(sprite);supplement=!!grip;}
      else if(gripReady&&penguinRocketGripAim(route.end,b,size))grip=attachSpecialPenguinGrip(sprite);
    }
    frame=requestAnimationFrame(tick);
  }
  function tick(now){
    if(stopped)return;if(mirror&&now<mirror.start){frame=requestAnimationFrame(tick);return;}if(start===null)start=mirror?.start??now;
    const b=bounds();if(!b){stop();return;}
    const age=now-start,s=rocketStage(age,impactAge);layer.dataset.phase=s.phase;
    if(s.phase==='done'){stop();return;}
    // Stable short entrance endpoint rather than crossing the board.
    const size=specialVisitPortraitSize(b.size,senderSize,view.innerWidth,view.innerHeight,true),p=rocketStation(view.innerWidth,view.innerHeight,b,size,route.end);
    if(!p){stop();return;}
    const u=s.u;
    // Art contains only three actual launcher angles. Never force an angled
    // body or point the baked launcher away from the receiver. A changed
    // target/viewport may disable this optional grip for the remainder.
    const gripAim=grip?(supplement?supplementalRocketAim(p,b,size,steepReady):penguinRocketGripAim(p,b,size)):null;
    if(grip&&!gripAim){grip.restore();grip=null;}
    if(s.phase==='entry'){
      if(!reduced&&ready){
        const v={x:route.start.x+(p.x-route.start.x)*u,y:route.start.y+(p.y-route.start.y)*u};
        if(last){const dx=v.x-last.x,dy=v.y-last.y,delta=Math.hypot(dx,dy);distance+=delta;if(Math.abs(dx)>.08)face=dx>0?1:-1;
          if(pet==='poke-smiley'&&body){roll+=delta/Math.max(1,size*.49)*180/Math.PI*face;body.style.transform='rotate('+roll+'deg)';}
          else locomotion?.step(distance,size,b.x-v.x);
        }
        if(!last)locomotion?.faceTarget(b.x-v.x);
        last=v;visitor.hidden=false;pose(visitor,v.x,v.y,size);
        if(grip){grip.show(supplement?Math.floor(distance/Math.max(1,size*.32))%2:8);launcher.hidden=true;}else showProp(v,b,size);
      }
    }else{
      // Retain the original side-facing gait art through aim, missile and bubble hold.
      // Never restore the front-facing portrait before the visitor disappears.
      if(locomotion)locomotion.faceTarget(b.x-p.x);else if(body)body.style.transform='';
      if(!reduced||s.phase==='bubbles'){visitor.hidden=false;pose(visitor,p.x,p.y,size);}
      let muzzle;
      if(grip){grip.show(supplement?(s.phase==='aim'?rocketAimGripCell(gripAim,u):gripAim.empty):gripAim.cell);launcher.hidden=true;muzzle=gripAim;}
      else muzzle=showProp(p,b,size);
      if(s.phase==='aim'){if(reduced)launcher.hidden=true;}
      if(s.phase==='missile'){
        launcher.hidden=reduced||!ready||!!grip;missile.hidden=reduced||!ready;
        // Pure screen-space visual trajectory: no weapon/fire simulation.
        const trajectory=rocketMissilePose(muzzle,b,u);
        pose(missile,trajectory.x,trajectory.y,size*.64,trajectory.angle);
        // Sole-anchored micro-recoil is only the post-release steep authored lane.
        // Other grip, reduced-motion, fallback, projectile and hold paths stay exact.
        if(supplement&&gripAim?.cell===8&&!reduced){
          const rock=rocketSteepRecoilPose(p,size,b.x>=p.x?1:-1,u);
          if(rock)pose(visitor,rock.x,rock.y,size,rock.angle);
        }
      }else if(s.phase==='bubbles'){
        if(impactAge===null){impactAge=age;impact={x:b.x,y:b.y};}
        const elapsed=age-impactAge,t=clamp(elapsed/rocketTiming.hidden,0,1);
        if(!ready){holdCaptionOnly(p,size);frame=requestAnimationFrame(tick);return;}
        hide(b.el);missile.hidden=true;launcher.hidden=!!grip;
        bubbles.forEach((el,i)=>{
          const a=i*Math.PI*2/bubbles.length,sz=b.size*(.27+(i%4)*.07),spread=reduced?.35:(.25+1.55*(1-(1-t)**2));
          const bx=clamp(impact.x+Math.cos(a)*b.size*spread,sz/2,view.innerWidth-sz/2),
            by=clamp(impact.y+Math.sin(a)*b.size*spread-b.size*(reduced?0:t)*.9,sz/2,view.innerHeight-sz/2);
          pose(el,bx,by,sz);el.hidden=false;el.style.opacity=String(reduced?1:1-Math.max(0,(t-.62)/.38));
        });
        holdCaptionOnly(p,size);
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function holdCaptionOnly(p,size){
    layer.classList.add('fg-visit-hold');layer.dataset.pokeHold='1';
    balloon.hidden=false;const w=balloon.offsetWidth,h=balloon.offsetHeight,up=p.y-size/2-h-5;
    balloon.style.left=clamp(p.x-w/2,4,Math.max(4,view.innerWidth-w-4))+'px';
    balloon.style.top=clamp(up>=4?up:p.y+size/2+5,4,Math.max(4,view.innerHeight-h-4))+'px';
  }
  loadTimer=setTimeout(()=>{if(!stopped&&!route){reduced=true;setup(false);}},2000);
  Promise.all([winnerAssetReady(rocketAtlas),winnerAssetReady('mascot-art/rocket-bubble-clean.png'),travelGaits[pet]?winnerAssetReady('mascot-art/gait/'+pet+'.webp'):Promise.resolve(pet==='poke-smiley'),specialPenguinGripAssetReady(pet,reduced),penguinRocketAtlasReady(pet,reduced),penguinRocketAtlasReady(pet,reduced,penguinRocketSteepAtlas,penguinRocketSteepArt)])
    .then(([a,b,g,c,d,e])=>{if(stopped||route)return;clearTimeout(loadTimer);ready=a&&b;gripReady=c;supplementReady=d;steepReady=e;if(!ready||!g)reduced=true;setup(g);});
  return {stop,layer};
}

// Original authored, held-camera penguin cels. Do not stretch body or props.
const penguinPhotoAtlas='mascot-art/penguin-photo-atlas.webp';
const penguinPhotoArt=Object.freeze({"width":1254,"height":1254,"bounds":[[167,34,491,563],[142,33,457,563],[177,45,499,575],[153,34,456,577]],"edgeAlphaMax":[1,1,1,1],"fitWidth":114.51699,"fitHeight":114.51699,"fitTop":-5.98913});
function penguinPhotoGripReady(){
  const img=new Image();if(!img.decode)return Promise.resolve(false);img.src=penguinPhotoAtlas;
  return new Promise(resolve=>{
    let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);resolve(ok);};
    const timer=setTimeout(()=>finish(false),350);
    img.decode().then(()=>finish(img.naturalWidth===penguinPhotoArt.width&&img.naturalHeight===penguinPhotoArt.height),()=>finish(false));
  });
}
function penguinPhotoStation(b,w,h,prefer){
  const size=b.size,margin=size*.72,offset=size*1.63;
  if(!(size>0)||w<margin*2||h<margin*2)return null;
  const y=b.y+size*.30;
  if(y<margin||y>h-margin)return null;
  for(const side of [prefer,-prefer]){
    const x=b.x+side*offset;
    if(x>=margin&&x<=w-margin)return {side,vx:x,vy:y,penguinPhoto:true};
  }
  return null;
}
function penguinPhotoGrip(sprite){
  if(!sprite)return null;
  const keys=['backgroundImage','backgroundSize','backgroundPosition','scale','inset','width','height','left','top','right','bottom'];
  const prev=Object.fromEntries(keys.map(k=>[k,sprite.style[k]]));
  const a=penguinPhotoArt;
  Object.assign(sprite.style,{backgroundImage:'url("'+penguinPhotoAtlas+'")',backgroundSize:'200% 200%',scale:'1',inset:'auto',width:a.fitWidth+'%',height:a.fitHeight+'%',left:(100-a.fitWidth)/2+'%',top:a.fitTop+'%',right:'auto',bottom:'auto'});
  return {show(i){if(i<0||i>3||!Number.isInteger(i))throw Error('Photo cel');sprite.style.backgroundPosition=(i%2*100)+'% '+Math.floor(i/2)*100+'%';sprite.dataset.photoCell=String(i);},restore(){Object.assign(sprite.style,prev);delete sprite.dataset.photoCell;}};
}
function penguinPhotoPose(q,b,dest,t){
  if(!dest?.penguinPhoto)return q;
  const slide=phase(t,.70,1);
  return {...q,vx:mix(dest.vx,b.x,slide),vy:mix(dest.vy,b.y,slide)};
}
function penguinPhotoCell(t){return t<.11?0:t<.40?2:3;}

const penguinReactionAtlas='mascot-art/penguin-reaction-atlas.webp';
const penguinReactionBounds=Object.freeze([
  [46,79,382,409],[46,152,390,408],[32,232,403,408],[43,119,395,409],
  [83,41,372,416],[60,34,383,416],[34,26,394,417],[17,16,422,416]
]);
function penguinReactionAssetReady(){
  const img=new Image();img.src=penguinReactionAtlas;
  return !img.decode?Promise.resolve(false):img.decode().then(()=>img.naturalWidth===1774&&img.naturalHeight===887,()=>false);
}
function penguinReactionCel(id,t){
  if(id==='drop')return t<.24?null:t<.31?0:t<.40?1:t<.60?2:3;

  return null;
}
function attachPenguinReaction(target){
  const portrait=target.querySelector('img');if(!portrait)return null;
  const sprite=visitElement(target,'fg-penguin-target-reaction');
  // Nominal square 443.5px source cells. One fixed isotropic pixel scale
  // across every cel; opaque feet aligned to the stationary portrait baseline.
  Object.assign(sprite.style,{position:'absolute',display:'block',width:(443.5/417*100)+'%',height:(443.5/417*100)+'%',
    backgroundImage:'url("'+penguinReactionAtlas+'")',backgroundSize:'400% 200%',backgroundRepeat:'no-repeat',
    pointerEvents:'none',visibility:'hidden'});
  return {show(cell){
    if(cell===null){portrait.style.visibility='';sprite.style.visibility='hidden';delete sprite.dataset.reactionCell;return;}
    const [l,t,r,b]=penguinReactionBounds[cell];
    portrait.style.visibility='hidden';sprite.style.visibility='visible';sprite.dataset.reactionCell=String(cell);
    sprite.style.left=(50-(l+r)/2/417*100)+'%';sprite.style.top=(99.5-b/417*100)+'%';
    sprite.style.backgroundPosition=(cell%4*100/3)+'% '+(Math.floor(cell/4)*100)+'%';
  }};
}
// When a penguin sender has ordinary top clearance, follow the painted
// recipient's measured top as it compresses. No art-specific correction is
// claimed for unsupported senders or constrained top-edge layouts.
function penguinDropReactionEligible(b,dest){
  return b.y-b.size>=Math.max(b.size/2,dest.vy)&&dest.vy>=b.size/2;
}
// Matched alpha>=128 ink-column silhouettes from the exact upright gait cel3
// and the original reaction cels. Normalized vertical gaps preserve rigid art.
const penguinDropInkSeparation=Object.freeze({"-1":[0.74267,0.55322,0.3755,0.64914],"1":[0.76325,0.58067,0.38762,0.6694]});
function penguinDropContact(q,b,t,cell,face=1){
  if(cell===null||t>=.87)return q;
  const sep=penguinDropInkSeparation[String(face<0?-1:1)][cell];
  if(!Number.isFinite(sep))return q;
  const contact=q.ty-b.size*sep;
  // Do not enter the recipient's visible ink during recoil or while it fades.
  // Return to the ordinary seat position only after full recipient fade.
  const vy=t<.69?Math.min(mix(q.vy,contact,phase(t,.24,.29)),contact):mix(contact,q.vy,phase(t,.69,.87));
  return {...q,vy};
}

function wheelStation(b,w,h,side){
  {
    // When there is no vertical contact corridor above a high-edge mascot,
    // swing the rigid wheel in from the wider side. The directional animal
    // cel stays upright through the parent's quarter turn; no pose stretching.
    const size=b.size,top=size*.53;
    if(b.y-size*1.47<Math.max(size/2,top)){
      const swingSide=b.x<=w/2?1:-1,room=(swingSide>0?w-b.x:b.x)-size*.5;
      if(room>=size*1.65){
        const reach=Math.min(size*2.35,room);
        return {side:swingSide,vx:b.x+swingSide*reach,vy:Math.max(b.y,size*.71),
          yoyoLateral:true,va:swingSide*90};
      }
      // A wide portrait at the high center can have neither side corridor.
      // Swing up from the free bottom with the same rigid wheel and upright body.
      const below=h-b.y-size*.5;
      if(below>=size*1.65&&b.x>=size*.6&&b.x<=w-size*.6){
        return {side,vx:b.x,vy:b.y+Math.min(size*2.35,below),
          yoyoBelow:true,va:180};
      }
    }
    return {side,vx:b.x,vy:top};
  }

}
function yoyoEntryAnchor(first,w,h){
  return {x:Math.max(0,Math.min(w,first.x)),y:Math.max(0,Math.min(h,first.y))};
}
// The original wheel atlas groove is (.65,.30) within its square cell.
// Apply the live wheel-parent rotation and uniform scale to that point.
function yoyoStringGeometry(q,live,entry){
  const size=live.size*(q.vs??1),r=q.va*Math.PI/180;
  const ox=size*(.05+.90*.65-.5),oy=size*(.57+.90*.30-.5);
  const gx=q.vx+ox*Math.cos(r)-oy*Math.sin(r),gy=q.vy+ox*Math.sin(r)+oy*Math.cos(r);
  const dx=gx-entry.x,dy=gy-entry.y,height=Math.hypot(dx,dy);
  return {x:entry.x,y:entry.y,height,angle:height>0?-Math.atan2(dx,dy)*180/Math.PI:0,opacity:height>0?q.prop:0,gx,gy};
}
function positionYoyoString(string,q,live,entry){
  const g=yoyoStringGeometry(q,live,entry);
  string.style.left=g.x+'px';string.style.top=g.y+'px';string.style.height=g.height+'px';
  string.style.transformOrigin='50% 0';
  string.style.transform='translateX(-50%) rotate('+g.angle+'deg)';
  string.style.opacity=String(g.opacity);
}
// Yo-Yo only: fast smooth corner entry, rigid wheel envelope, and a continuous
// eased action. No other visit route, duration, body or effect is changed.

function yoyoEase(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
function yoyoPhase(t,a,b){return yoyoEase((t-a)/(b-a));}
// Exact full-size body and square wheel cell; rotate all corners of the
// union. This is a CSS envelope, not an art-alpha/optical claim.
function yoyoEnvelope(size,angle,w,h,wheel=true){
  const r=angle*Math.PI/180,c=Math.cos(r),s=Math.sin(r),pts=[];
  const box=(x0,y0,x1,y1)=>{for(const x of [x0,x1])for(const y of [y0,y1])pts.push([size*(x*c-y*s),size*(x*s+y*c)]);};
  box(-.5,-.5,.5,.5);if(wheel)box(-.45,.07,.45,.97);
  const loX=-Math.min(...pts.map(p=>p[0])),hiX=w-Math.max(...pts.map(p=>p[0]));
  const loY=-Math.min(...pts.map(p=>p[1])),hiY=h-Math.max(...pts.map(p=>p[1]));
  return {loX,hiX,loY,hiY};
}
function yoyoBound(vx,vy,size,angle,w,h,wheel=true){
  const e=yoyoEnvelope(size,angle,w,h,wheel),clamp=(x,a,b)=>b>=a?Math.max(a,Math.min(b,x)):(a+b)/2;
  return {vx:clamp(vx,e.loX,e.hiX),vy:clamp(vy,e.loY,e.hiY)};
}
function yoyoAngle(dest){return dest.yoyoLateral||dest.yoyoBelow?dest.va:0;}
// The opening diagonal crosses the exact corner, and the interior cubic
// starts tangent to that diagonal. Use normalized coordinates inside the
// live angle's safe rectangle to avoid riding along/clipping a screen edge.
function yoyoFlightPlan(w,h,size,entry,dest){
  const ix=entry.x===0?1:-1,iy=entry.y===0?1:-1,a=yoyoAngle(dest);
  const e0=yoyoEnvelope(size,0,w,h),e1=yoyoEnvelope(size,a,w,h);
  const n=(x,lo,hi)=>hi>lo?Math.max(0,Math.min(1,(x-lo)/(hi-lo))):.5;
  const origin={x:entry.x-ix*size,y:entry.y-iy*size};
  const inset=Math.min(size*1.04,w/2,h/2),safe=yoyoBound(entry.x+ix*inset,entry.y+iy*inset,size,0,w,h);
  const P0=[n(safe.vx,e0.loX,e0.hiX),n(safe.vy,e0.loY,e0.hiY)];
  const Q=yoyoBound(dest.vx,dest.vy,size,a,w,h),P3=[n(Q.vx,e1.loX,e1.hiX),n(Q.vy,e1.loY,e1.hiY)];
  const roomX=ix>0?e0.hiX-safe.vx:safe.vx-e0.loX,roomY=iy>0?e0.hiY-safe.vy:safe.vy-e0.loY;
  const tangent=Math.max(0,Math.min(size*1.25,roomX,roomY));
  const P1=[n(safe.vx+ix*tangent,e0.loX,e0.hiX),n(safe.vy+iy*tangent,e0.loY,e0.hiY)];
  // Pull the last control a little toward the screen interior. The cubic
  // is convex in normalized space, so it remains inside at every angle.
  const P2=P3.map(v=>mix(v,.5,.30));
  const points=[];let offset=0,prev=null;
  const add=(x,y,va,inside)=>{if(prev)offset+=Math.hypot(x-prev.x,y-prev.y);prev={x,y,va,inside,offset};points.push(prev);};
  for(let j=0;j<=32;j++){const t=j/32;add(mix(origin.x,safe.vx,t),mix(origin.y,safe.vy,t),0,t===1);}
  for(let j=1;j<=160;j++){
    const t=j/160,u=1-t,angle=a*yoyoEase(t),e=yoyoEnvelope(size,angle,w,h);
    const v=P0.map((p,i)=>u*u*u*p+3*u*u*t*P1[i]+3*u*t*t*P2[i]+t*t*t*P3[i]);
    add(mix(e.loX,e.hiX,v[0]),mix(e.loY,e.hiY,v[1]),angle,true);
  }
  return {points:points.map(p=>({...p,offset:p.offset/Math.max(1e-9,offset)})),dest:{...dest},end:Q};
}
function yoyoFlightAt(plan,t,live,dest,w,h){
  const p=yoyoEase(t),ps=plan.points;let lo=0,hi=ps.length-1;
  while(hi-lo>1){const m=(hi+lo)>>1;if(ps[m].offset<p)lo=m;else hi=m;}
  const a=ps[lo],b=ps[hi],f=phase(p,a.offset,b.offset),angle=mix(a.va,b.va,f);
  const weight=yoyoEase(t)**3,station=yoyoBound(dest.vx,dest.vy,live.size,yoyoAngle(dest),w,h);
  let vx=mix(a.x,b.x,f)+(station.vx-plan.end.vx)*weight,vy=mix(a.y,b.y,f)+(station.vy-plan.end.vy)*weight;
  // Resize/drag correction preserves the fixed original entry; static paths
  // are sampled from the continuous curve. Clamp once the lead is inside.
  if(a.inside&&b.inside){const q=yoyoBound(vx,vy,live.size,angle,w,h);vx=q.vx;vy=q.vy;}
  return {vx,vy,va:angle,vs:1,prop:1};
}
function yoyoActionPose(b,dest,t,w,h){
  const size=b.size,x=b.x,y=b.y,a=yoyoAngle(dest),station=yoyoBound(dest.vx,dest.vy,size,a,w,h);
  const push=yoyoPhase(t,.25,.36)*(1-yoyoPhase(t,.39,.52));
  let tx=x,ty=y;
  if(dest.yoyoLateral)tx=x-dest.side*Math.min(size*.12,Math.max(0,dest.side>0?x-size*.5:w-x-size*.5))*push;
  else if(dest.yoyoBelow)ty=y-Math.min(size*.12,Math.max(0,y-size*.5))*push;
  else ty=y+Math.min(size*.12,Math.max(0,h-y-size*.5))*push;
  const down=t<=.37?yoyoPhase(t,0,.34):1-yoyoPhase(t,.40,.64);
  const contact=dest.yoyoLateral?{vx:tx+dest.side*(size*.97+b.resident*.5),vy:dest.vy}:
      dest.yoyoBelow?{vx:x,vy:ty+(size*.97+b.resident*.5)}:{vx:x,vy:ty-(size*.97+b.resident*.5)};
  const hit=yoyoBound(contact.vx,contact.vy,size,a,w,h);
  let va=a,vx=mix(station.vx,hit.vx,down),vy=mix(station.vy,hit.vy,down);
  let prop=1-yoyoPhase(t,.66,.84);
  const pre=yoyoBound(x,y,size,0,w,h),sweep=yoyoPhase(t,.64,.84);
  if(t>=.64&&t<.84){va=a*(1-sweep);vx=mix(station.vx,pre.vx,sweep);vy=mix(station.vy,pre.vy,sweep);}
  if(t<.84)({vx,vy}=yoyoBound(vx,vy,size,va,w,h));
  else{
    // Wheel has faded completely; the upright body can settle into the
    // receiver seat without forcing the invisible cell beyond the viewport.
    va=0;const settle=yoyoPhase(t,.84,1);
    ({vx,vy}=yoyoBound(mix(pre.vx,x,settle),mix(pre.vy,y,settle),size,0,w,h,false));
  }
  return {vx,vy,va,vs:1,prop,tx,ty,ta:0,tsx:1,tsy:1,opacity:1-yoyoPhase(t,.38,.60),bubble:false};
}


const winnerVisit={kind:"peek",id:"Winner",label:"Winner",caption:"Winner",actionMs:1400,flightMs:5000,exitMs:840,stillDuration:9240};
const winnerAtlas='mascot-art/winner-peek-atlas-clean.webp';
const winnerTiming=Object.freeze({walk:5000,handoff:1400,hold:2000,smoke:840});
function winnerPlacement(w,h,b,prefer=1,sender=b.size){
  const size=b.size,gap=Math.max(6,size*.08),half=sender/2,offset=(size+sender)/2+gap,m=4;
  if(!Number.isFinite(size)||size<=0||!Number.isFinite(sender)||sender<=0)return null;
  const fits=(x,y)=>x-half>=m&&y-half>=m&&x+half<=w-m&&y+half<=h-m;
  const x=Math.max(m+half,Math.min(w-m-half,b.x)),y=Math.max(m+half,Math.min(h-m-half,b.y));
  const choices=[{x:b.x+prefer*offset,y,face:-prefer},{x:b.x-prefer*offset,y,face:prefer},
    {x,y:b.y-offset,face:prefer},{x,y:b.y+offset,face:prefer}];
  return choices.find(q=>fits(q.x,q.y))||null;
}
function winnerAtlasFrame(el,frame){
  if(!Number.isInteger(frame)||frame<0||frame>=16)throw Error('Winner atlas frame');
  el.style.backgroundPosition=(frame%4*100/3)+'% '+(Math.floor(frame/4)*100/3)+'%';
  el.dataset.frame=String(frame);
}
function winnerStage(age){
  const t=winnerTiming,a=t.walk,b=a+t.handoff,c=b+t.hold,d=c+t.smoke;
  return age<a?{phase:'walk',u:age/a}:age<b?{phase:'handoff',u:(age-a)/t.handoff}:
    age<c?{phase:'hold',u:(age-b)/t.hold}:age<d?{phase:'smoke',u:(age-c)/t.smoke}:{phase:'done',u:1};
}
function winnerSmokeFrame(u){return 2+Math.min(13,Math.max(0,Math.floor(u*14)));}
function winnerGripMedalReleaseSize(sender){
  const [height]=specialGripArt.rowGeometry[1],ch=specialGripArt.height/specialGripArt.rows;
  return sender*height/100/ch*specialGripArt.heldGoldWidth*specialGripArt.awardCellWidth/specialGripArt.awardGoldWidth;
}
function penguinWinnerGripAllowed(p,b,size){return Math.abs(p.x-b.x)>=(b.size+size)*.48&&Math.abs(p.y-b.y)<=size*.35;}
const kangarooWinnerPaws=Object.freeze([[102,98],[101,85],[101,69],[110,67],[105,84],[105,98]]);
function kangarooWinnerCarrier(p,b,size){return Math.abs(p.x-b.x)>=(b.size+size)*.48&&Math.abs(p.y-b.y)<=size*.35;}
function kangarooWinnerCarry(p,size,dir,cell,medalSize){
  const [px,py]=kangarooWinnerPaws[cell],scale=visitArtScale('kangaroo',1);
  const x=p.x+dir*size*scale*(px/144-.5),y=p.y+size*scale*(py/144-.5);
  const draw=Math.min(medalSize,size*.34);
  return {x:x-draw*.068,y:y+draw*.373,size:draw,px:x,py:y};
}
// Original 864x144 fox gait: six measured visible lower muzzle points.
// Keep the ribbon at the actual mouth as the unwarped authored fox walks.
// A planted foreleg cel holds for the free medal handoff.
const foxWinnerMuzzle=Object.freeze([[129,68],[129,68],[129,68],[129,67],[127,65],[130,65]]);
const foxWinnerGroundCell=2;
function foxWinnerCarry(p,size,dir,cell,medalSize){
  const [px,py]=foxWinnerMuzzle[cell],scale=visitArtScale('fox',1);
  const x=p.x+dir*size*scale*(px/144-.5),y=p.y+size*scale*(py/144-.5);
  const draw=Math.min(medalSize,size*.34);
  return {x:x-draw*.068,y:y+draw*.373,size:draw,px:x,py:y};
}
// Matched, independently authored reach intermediates, rigidly registered on
// each species' original grounded gait coordinate frame. Reuse EXACT original
// gait raster for handoff entry/return; no redrawn endpoint or anatomy warp.
const winnerReachAtlas='mascot-art/winner-reach-';
const winnerReachArt=Object.freeze({
  fox:{ground:foxWinnerGroundCell,points:[[129,68],[132.902,64.205],[134.035,71.852],[132.336,65.338],[129,68]]},
  kangaroo:{ground:0,points:[[102,98],[102.432,101.761],[121.297,126.729],[99.658,102.039],[102,98]]},
});
// A single per-visit gait Image serves the legacy loaded-asset test, exact
// specialized carrier decode, and stable raster preparation. Keep the
// previous 350ms decode deadline and exact image dimensions; generic
// load-success fallback remains independent of the exact decode result.
function winnerSharedVisitAssets(pet,reduced){
  if(reduced||!winnerReachArt[pet])return null;
  const gait=new Image(),reach=new Image();


  const loaded=new Promise(resolve=>{
    let settled=false;
    const done=ok=>{if(settled)return;settled=true;resolve(ok);};
    gait.addEventListener('load',()=>done(!!gait.naturalWidth),{once:true});
    gait.addEventListener('error',()=>done(false),{once:true});
    gait.src='mascot-art/gait/'+pet+'.webp';
    if(gait.complete)done(!!gait.naturalWidth);
  });
  reach.src=winnerReachAtlas+pet+'498.webp';
  function exactDecode(im,w,h){

    return new Promise(resolve=>{
      let settled=false;
      const done=(status,reason=null)=>{


        if(settled)return;
        settled=true;clearTimeout(timer);resolve(status==='decoded');
      };
      const timer=setTimeout(()=>done('timeout'),350);

      Promise.resolve().then(()=>im.decode()).then(()=>done(im.naturalWidth===w&&im.naturalHeight===h?'decoded':'dimension-mismatch'),
        err=>done('decode-rejected',String(err?.name||'Error')));
    });
  }
  const gaitExact=exactDecode(gait,864,144),
    reachExact=exactDecode(reach,864,288);
  return {loaded,gaitExact,reachReady:Promise.all([gaitExact,reachExact]).then(([g,r])=>g&&r?{gait,reach}:null)};
}
function winnerReachGeometry(pet,size,dir,cell){
  const [x,y]=winnerReachArt[pet].points[cell],g=visitArtScale(pet,1)*size;
  return {left:-g/2,top:-g/2,w:g,h:g,x:dir*(x/144-.5)*g,y:(y/144-.5)*g};
}
function winnerReachPlan(w,h,b,d,size,dir,pet){
  if(!winnerReachArt[pet]||!kangarooWinnerCarrier(d,b,size))return null;
  // This is a near-edge award display, not a face-overlapping necklace.
  // Restrict to an ample horizontal unequal-size fixture. Edge fallback
  // retains the historical behavior rather than clipping a new award.
  if(size/b.size<1.8||size/b.size>2.2)return null;
  const rr=b.size*.62,p={x:b.x-dir*b.size*.30,y:b.y+b.size*.40},
    target={x:p.x-rr*.068,y:p.y+rr*.373},
    rel=winnerReachGeometry(pet,size,dir,2),
    station={x:p.x-rel.x,y:p.y-rel.y};
  const reach=winnerReachGeometry(pet,size,dir,0);
  const fits=q=>q.x-size/2>=4&&q.x+size/2<=w-4&&q.y+reach.top>=4&&q.y+reach.top+reach.h<=h-4;
  if(!fits(station)||!fits(d)||Math.abs(station.x-d.x)>size*.35||Math.abs(station.y-d.y)>size*.25||
    target.x-rr/2<4||target.x+rr/2>w-4||target.y-rr/2<4||target.y+rr/2>h-4)return null;
  return {p,target,station,rr};
}
// Optional stable raster renderer. Precompose all exact
// gait/reach cels into a common transparent coordinate system before the first
// visible frame. The live canvas never swaps CSS assets or changes its bounds;
// existing rigid actor geometry and registration remain unchanged. Not proof
// of paint continuity: capture and inspect the actual result.
function attachWinnerRenderer(sprite,pet,images){


  if(!sprite||!images||!winnerReachArt[pet]){return null;}

  const side=320,span=1.25,k=side/span,center=side/2,scale=visitArtScale(pet,1);
  const previousVisibility=sprite.style.visibility;
  const prepared={gait:[],reach:[]};
  const panel=document.createElement('canvas');panel.width=panel.height=side;
  panel.className='fg-winner-renderer';
  Object.assign(panel.style,{position:'absolute',display:'block',width:(span*100)+'%',height:(span*100)+'%',
    left:((1-span)*50)+'%',top:((1-span)*50)+'%',pointerEvents:'none',transformOrigin:'50% 50%',zIndex:'0'});
  const dst=panel.getContext('2d');if(!dst){return null;}
  function prepare(mode,cell){

    const raster=document.createElement('canvas');raster.width=raster.height=side;
    const ctx=raster.getContext('2d');if(!ctx)throw Error('no Winner raster context');
    const reach=mode==='reach',g=reach?winnerReachGeometry(pet,1,1,cell):{left:-scale/2,top:-scale/2,w:scale,h:scale},
      img=images[mode],cw=img.naturalWidth/(reach?3:6),ch=img.naturalHeight;
    ctx.drawImage(img,cw*(reach?cell-1:cell),0,cw,ch,center+g.left*k,center+g.top*k,g.w*k,g.h*k);
    // Each source cel must produce visible pixels in the common raster; never
    // switch a live actor to unchecked blank artwork.
    const pixels=ctx.getImageData(0,0,side,side).data;
    let occupied=false;for(let j=3;j<pixels.length;j+=4){if(pixels[j]>128){occupied=true;break;}}
    if(!occupied)throw Error('blank Winner source cel');
    prepared[mode][cell]=raster;
  }
  let current='',face=0;
  function draw(mode,cell,dir){
    const key=mode+':'+cell,art=prepared[mode]?.[cell];
    if(!art)throw Error('unprepared Winner cel');
    if(key!==current){
      // Replacing the entire canvas with the already composed raster is one
      // synchronous draw; there is no clear-before-source-change window.
      dst.globalCompositeOperation='copy';dst.drawImage(art,0,0);current=key;
      panel.dataset.winnerRendererMode=mode;panel.dataset.winnerRendererCell=String(cell);
    }
    if(dir!==face){panel.style.transform='scaleX('+dir+')';face=dir;}
  }
  try{
    for(let i=0;i<6;i++)prepare('gait',i);
    for(let i=1;i<=3;i++)prepare('reach',i);
    const ground=prepared.gait[winnerReachArt[pet].ground];
    prepared.reach[0]=prepared.reach[4]=ground;
    draw('gait',0,1);
  }catch(err){return null;}
  sprite.parentElement.append(panel);sprite.style.visibility='hidden';

  return {gait(cell,dir){draw('gait',cell,dir);},reach(cell,dir){draw('reach',cell,dir);},
    restore(){panel.remove();sprite.style.visibility=previousVisibility;}};
}
// Smoke must cover the visitor while being visually behind the real receiver.
// Subtract the existing, loaded transparent receiver image alpha from the
// smoke's full mask. This is silhouette compositing, not rectangle clipping,
// not cloning/reparenting the receiver, and not redrawing any smoke cel.
// Restrict this first correction to the exact known Smiley receiver under
// static simple image layout; all unsupported paths retain legacy smoke.
const winnerSmokeMaskKeys=['maskImage','maskComposite','maskSize','maskPosition','maskRepeat','maskMode','maskOrigin','maskClip'];
function clearWinnerSmokeReceiverMask(smoke){
  for(const k of winnerSmokeMaskKeys)smoke.style[k]='';
}
function winnerSmokeReceiverMask(smoke,receiver){
  const fail=reason=>({status:'fallback',reason});
  if(!receiver?.isConnected||receiver.dataset.pet!=='poke-smiley')return fail('unsupported-receiver');
  if(typeof CSS==='undefined'||!CSS.supports('mask-composite','subtract'))return fail('mask-unsupported');
  const im=receiver.querySelector('img');
  if(!im?.complete||im.naturalWidth!==256||im.naturalHeight!==256)return fail('receiver-image-not-exact-ready');
  const src=im.currentSrc||im.src;
  let url;try{url=new URL(src,location.href);}catch{return fail('image-url-invalid');}
  if(url.origin!==location.origin||!url.pathname.endsWith('/poke-smiley.webp'))return fail('unsupported-image');
  const css=getComputedStyle(im);
  if(css.visibility!=='visible'||Number(css.opacity)!==1||css.transform!=='none'||css.clipPath!=='none'||
    (css.scale&&css.scale!=='none')||(css.rotate&&css.rotate!=='none')||(css.translate&&css.translate!=='none')||
    !['contain','fill'].includes(css.objectFit)||css.objectPosition!=='50% 50%')return fail('unsupported-image-layout');
  const ib=im.getBoundingClientRect(),rb=receiver.getBoundingClientRect(),sb=smoke.getBoundingClientRect();
  if(!ib.width||!ib.height||!sb.width||!sb.height||Math.abs(ib.x-rb.x)>.5||Math.abs(ib.y-rb.y)>.5||
    Math.abs(ib.width-rb.width)>.5||Math.abs(ib.height-rb.height)>.5)return fail('unsupported-image-rect');
  const w=css.objectFit==='contain'?Math.min(ib.width,ib.height):ib.width,
    h=css.objectFit==='contain'?w:ib.height,x=ib.x+(ib.width-w)/2-sb.x,y=ib.y+(ib.height-h)/2-sb.y;
  Object.assign(smoke.style,{maskImage:'linear-gradient(#000,#000), url('+JSON.stringify(url.href)+')',
    maskComposite:'subtract',maskSize:'100% 100%, '+w+'px '+h+'px',maskPosition:'0px 0px, '+x+'px '+y+'px',
    maskRepeat:'no-repeat,no-repeat',maskMode:'alpha,alpha',maskOrigin:'border-box,border-box',maskClip:'border-box,border-box'});
  const applied=getComputedStyle(smoke);
  if(!applied.maskComposite.startsWith('subtract')||!applied.maskImage.includes('poke-smiley.webp')){
    clearWinnerSmokeReceiverMask(smoke);return fail('computed-mask-rejected');
  }
  return {status:'applied',composite:applied.maskComposite,receiver:[ib.x,ib.y,ib.width,ib.height],smoke:[sb.x,sb.y,sb.width,sb.height],
    imagePath:url.pathname,maskRect:[x,y,w,h],computedMaskPosition:applied.maskPosition,computedMaskSize:applied.maskSize};
}
// Narrow extension for the ordinary floating Smiley wait/breathe animation.
// Preserve the separate static504 path. Reject rotated/skewed, scaled parent,
// unsupported poses, changed image/URL/animation or ambiguous local geometry.
function winnerSmokeScaleMatrix(value){
  if(value==='none')return [1,0,0,1,0,0];
  const hit=/^matrix\(([^)]+)\)$/.exec(value);
  if(!hit)return null;
  const parts=hit[1].split(',').map(s=>s.trim());
  if(parts.length!==6||parts.some(s=>!s||!Number.isFinite(Number(s))))return null;
  return parts.map(Number);
}
function winnerSmokePureTranslation(css){
  const m=winnerSmokeScaleMatrix(css.transform);
  return !!m&&Math.abs(m[0]-1)<1e-6&&Math.abs(m[3]-1)<1e-6&&Math.abs(m[1])+Math.abs(m[2])<1e-6&&
    (!css.scale||css.scale==='none')&&(!css.rotate||css.rotate==='none')&&(!css.translate||css.translate==='none');
}
function winnerSmokeWaitCandidate(receiver){
  return receiver?.classList.contains('fg-local-mascot')&&receiver.dataset.motion==='wait';
}
function winnerSmokeWantsDynamic(receiver){
  if(!winnerSmokeWaitCandidate(receiver))return false;
  const im=receiver.querySelector('img');if(!im)return false;
  const css=getComputedStyle(im);
  return css.animationName==='studio-breathe'&&css.animationPlayState==='running';
}
function winnerSmokeDynamicScaleMask(smoke,receiver,state){
  const fail=reason=>{
    clearWinnerSmokeReceiverMask(smoke);
    return {status:state.samples?'invalidated':'fallback',mode:'dynamic-scale-only',reason,samples:state.samples,writes:state.writes};
  };
  const orbit=state.orbit===true,daisy=state.daisy===true;
  const side=orbit?300:daisy?180:256;
  if(!winnerSmokeWaitCandidate(receiver)||!receiver.isConnected||receiver.dataset.pet!==(orbit?'cartoon-orbit':daisy?'troll-daisy':'poke-smiley'))return fail('unsupported-dynamic-receiver');
  if(typeof CSS==='undefined'||!CSS.supports('mask-composite','subtract'))return fail('mask-unsupported');
  const holder=receiver.parentElement,im=receiver.querySelector('img');
  if(!holder?.classList.contains('fg-local-mascots')||holder.parentElement!==document.body||im?.parentElement!==receiver)return fail('unsupported-dynamic-hierarchy');
  if(!im.complete||im.naturalWidth!==side||im.naturalHeight!==side)return fail('receiver-image-not-exact-ready');
  let url;try{url=new URL(im.currentSrc||im.src,location.href);}catch{return fail('image-url-invalid');}
  if(url.origin!==location.origin||!url.pathname.endsWith(orbit?'/cartoon-art/orbit/face-1.webp':daisy?'/mascot-art/daisy.webp':'/poke-smiley.webp'))return fail('unsupported-image');
  const css=getComputedStyle(im),parent=getComputedStyle(receiver),sc=getComputedStyle(smoke);
  if(css.visibility!=='visible'||Number(css.opacity)!==1||css.clipPath!=='none'||
    (css.scale&&css.scale!=='none')||(css.rotate&&css.rotate!=='none')||(css.translate&&css.translate!=='none')||
    !['contain','fill'].includes(css.objectFit)||css.objectPosition!=='50% 50%'||
    css.animationName!=='studio-breathe'||css.animationPlayState!=='running')return fail('unsupported-dynamic-image-layout');
  if(!winnerSmokePureTranslation(parent)||!winnerSmokePureTranslation(getComputedStyle(holder))||
    !winnerSmokePureTranslation(getComputedStyle(document.body))||!winnerSmokePureTranslation(getComputedStyle(document.documentElement))||
    !winnerSmokePureTranslation(sc))return fail('unsupported-dynamic-ancestor-or-smoke');
  const animations=im.getAnimations(),animation=animations[0];
  if(animations.length!==1||animation?.animationName!=='studio-breathe'||animation.playState!=='running')return fail('unsupported-dynamic-animation');
  if(state.samples&&(receiver!==state.receiver||im!==state.image||url.href!==state.url||animation!==state.animation))return fail('dynamic-target-changed');
  const m=winnerSmokeScaleMatrix(css.transform);
  if(!m||css.transform==='none'||m[0]<.90||m[0]>1.001||Math.abs(m[0]-m[3])>1e-6||
    Math.abs(m[1])+Math.abs(m[2])+Math.abs(m[4])+Math.abs(m[5])>1e-6)return fail('unsupported-dynamic-transform');
  const ib=im.getBoundingClientRect(),rb=receiver.getBoundingClientRect(),sb=smoke.getBoundingClientRect(),s=m[0];
  const close=(a,b,t=.55)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t;
  const origin=css.transformOrigin.match(/^([0-9.]+)px ([0-9.]+)px(?: 0px)?$/);
  if(!origin||!ib.width||!ib.height||!rb.width||!rb.height||!sb.width||!sb.height||
    !close(+origin[1],rb.width/2)||!close(+origin[2],rb.height/2)||
    !close(im.offsetWidth,rb.width)||!close(im.offsetHeight,rb.height)||
    !close(sb.width,smoke.offsetWidth)||!close(sb.height,smoke.offsetHeight)||
    !close(ib.width,rb.width*s)||!close(ib.height,rb.height*s)||
    !close(ib.x+ib.width/2,rb.x+rb.width/2)||!close(ib.y+ib.height/2,rb.y+rb.height/2))return fail('unsupported-dynamic-image-rect');
  const w=css.objectFit==='contain'?Math.min(ib.width,ib.height):ib.width;
  const h=css.objectFit==='contain'?w:ib.height,x=ib.x+(ib.width-w)/2-sb.x,y=ib.y+(ib.height-h)/2-sb.y;
  const size='100% 100%, '+w+'px '+h+'px',position='0px 0px, '+x+'px '+y+'px';
  if(!state.samples){
    Object.assign(smoke.style,{maskImage:'linear-gradient(#000,#000), url('+JSON.stringify(url.href)+')',
      maskComposite:'subtract',maskRepeat:'no-repeat,no-repeat',maskMode:'alpha,alpha',maskOrigin:'border-box,border-box',maskClip:'border-box,border-box'});
    Object.assign(state,{receiver,image:im,url:url.href,animation});
  }
  if(!state.samples||state.size!==size||state.position!==position){
    Object.assign(smoke.style,{maskSize:size,maskPosition:position});
    Object.assign(state,{size,position});state.writes++;
  }
  const applied=getComputedStyle(smoke);
  if(!applied.maskComposite.startsWith('subtract')||!applied.maskImage.includes((orbit||daisy)?url.href:'poke-smiley.webp'))return fail('computed-mask-rejected');
  state.samples++;
  return {status:'applied',mode:'dynamic-scale-only',samples:state.samples,writes:state.writes,scale:s,composite:applied.maskComposite,
    receiver:[ib.x,ib.y,ib.width,ib.height],smoke:[sb.x,sb.y,sb.width,sb.height],imagePath:url.pathname,maskRect:[x,y,w,h],
    computedMaskPosition:applied.maskPosition,computedMaskSize:applied.maskSize};
}

// Exact existing ordinary active Smiley studio-nod rotation only. The original
// transparent image is a luminance knockout inside a local SVG mask; black
// filtered pixels preserve its exact alpha. Smoke art/geometry never changes.
let winnerNodMaskSerial=0;
function winnerSmokeWantsNod(receiver){
  const im=receiver?.querySelector('img');
  return receiver?.classList.contains('fg-local-mascot')&&receiver.dataset.motion==='active'&&receiver.dataset.pet==='poke-smiley'&&
    im&&getComputedStyle(im).animationName==='studio-nod'&&getComputedStyle(im).animationPlayState==='running';
}
// Same document timeline, exact source timing; no per-frame angle writes.
function winnerSmokeNodTimeline(image,group,state){
  const anim=image.getAnimations()[0];
  if(!anim||anim!==state.animation||anim.timeline!==document.timeline||anim.playbackRate!==1||anim.playState!=='running'||!Number.isFinite(anim.startTime)||!anim.effect?.getKeyframes||!group.animate)return false;
  const t=anim.effect.getTiming(),raw=anim.effect.getKeyframes();
  if(t.duration!==1800||t.delay!==0||t.endDelay!==0||t.iterations!==Infinity||t.iterationStart!==0||t.direction!=='normal'||!['none','auto'].includes(t.fill)||t.easing!=='linear'||raw.length!==3)return false;
  const frames=[0,.5,1].map((offset,i)=>{
    const k=raw[i],v=k.transform;
    const valid=i===1?v==='rotate(-14deg)':(v==='none'||v==='rotate(0deg)');
    return valid&&k.computedOffset===offset&&(k.easing==='ease-in-out'||(i===2&&k.easing==='linear'))&&Object.keys(k).every(key=>['offset','computedOffset','easing','composite','transform'].includes(key))&&['auto','replace'].includes(k.composite||'auto')?{offset,transform:v,easing:k.easing}:null;
  });
  if(frames.some(x=>!x))return false;
  Object.assign(group.style,{transformOrigin:'0px 0px',transformBox:'view-box'});
  const copy=group.animate(frames,{duration:1800,delay:0,endDelay:0,iterations:Infinity,iterationStart:0,direction:'normal',fill:'none',easing:'linear'});
  copy.startTime=anim.startTime;
  if(copy.timeline!==anim.timeline||copy.playbackRate!==1||copy.startTime!==anim.startTime){copy.cancel();return false;}
  state.maskAnimation=copy;state.startTime=anim.startTime;
  return true;
}
function winnerSmokePrepareNod(layer,receiver){
  if(!winnerSmokeWantsNod(receiver))return null;
  const im=receiver.querySelector('img');let url;
  try{url=new URL(im.currentSrc||im.src,location.href);}catch{return null;}
  if(!im.complete||im.naturalWidth!==256||im.naturalHeight!==256||url.origin!==location.origin||!url.pathname.endsWith('/poke-smiley.webp'))return null;
  const id='fg-winner-nod-mask-'+(++winnerNodMaskSerial);
  const create=(tag,attrs,parent)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(parent)parent.append(el);return el;};
  const svg=create('svg',{'aria-hidden':'true',class:'fg-winner-nod-mask-resource',width:'0',height:'0'},layer);
  Object.assign(svg.style,{position:'absolute',width:'0px',height:'0px',pointerEvents:'none'});
  const defs=create('defs',{},svg);
  const filter=create('filter',{id:id+'-black',x:'0%',y:'0%',width:'100%',height:'100%'},defs);
  create('feColorMatrix',{type:'matrix',values:'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'},filter);
  const mask=create('mask',{id,maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse','mask-type':'luminance',x:'0',y:'0'},defs);
  const rect=create('rect',{x:'0',y:'0',fill:'white'},mask);
  // Filter operates in unrotated image coordinates before the group transform.
  const group=create('g',{},mask);
  const turn=create('g',{},group);
  const img=create('image',{x:'0',y:'0',width:'256',height:'256',preserveAspectRatio:'xMidYMid meet',filter:'url(#'+id+'-black)'},turn);
  const state={id,svg,mask,rect,group,turn,img,receiver,image:im,url:url.href,samples:0,writes:0,ready:false,animation:im.getAnimations()[0]};
  img.addEventListener('load',()=>{state.ready=true;},{once:true});
  img.addEventListener('error',()=>{state.ready=false;},{once:true});
  img.setAttribute('href',url.href);
  if(!winnerSmokeNodTimeline(im,turn,state)){svg.remove();return null;}
  return state;
}
function winnerSmokeNodMask(smoke,receiver,state){
  const fail=reason=>{
    clearWinnerSmokeReceiverMask(smoke);state?.maskAnimation?.cancel();state?.svg.remove();
    return {status:state?.samples?'invalidated':'fallback',mode:'dynamic-nod-timeline',reason,samples:state?.samples||0,writes:state?.writes||0};
  };
  if(!winnerSmokeWantsNod(receiver)||!receiver.isConnected||!state||!state.ready||!state.svg.isConnected)return fail('unsupported-nod-or-unready-mask');
  const holder=receiver.parentElement,im=receiver.querySelector('img');
  if(receiver!==state.receiver||im!==state.image||!holder?.classList.contains('fg-local-mascots')||holder.parentElement!==document.body||im?.parentElement!==receiver)return fail('unsupported-nod-hierarchy');
  if(!im.complete||im.naturalWidth!==256||im.naturalHeight!==256)return fail('receiver-image-not-exact-ready');
  let url;try{url=new URL(im.currentSrc||im.src,location.href);}catch{return fail('image-url-invalid');}
  if(url.href!==state.url)return fail('nod-target-changed');
  const css=getComputedStyle(im),sc=getComputedStyle(smoke);
  if(css.visibility!=='visible'||Number(css.opacity)!==1||css.clipPath!=='none'||
     (css.scale&&css.scale!=='none')||(css.rotate&&css.rotate!=='none')||(css.translate&&css.translate!=='none')||
     !['contain','fill'].includes(css.objectFit)||css.objectPosition!=='50% 50%')return fail('unsupported-nod-image-layout');
  if(![receiver,holder,document.body,document.documentElement].every(e=>winnerSmokePureTranslation(getComputedStyle(e)))||
     !winnerSmokePureTranslation(sc))return fail('unsupported-nod-ancestor-or-smoke');
  const animations=im.getAnimations(),animation=animations[0];
  if(animations.length!==1||animation?.animationName!=='studio-nod'||animation.playState!=='running'||animation!==state.animation||animation.startTime!==state.startTime||animation.playbackRate!==1||state.maskAnimation?.startTime!==state.startTime||state.maskAnimation?.playState!=='running'||state.maskAnimation?.timeline!==animation.timeline||state.maskAnimation?.playbackRate!==1)return fail('unsupported-nod-animation');
  const m=winnerSmokeScaleMatrix(css.transform);
  if(!m||css.transform==='none'||Math.abs(m[0]-m[3])>2e-6||Math.abs(m[1]+m[2])>2e-6||
    Math.abs(m[0]*m[0]+m[1]*m[1]-1)>2e-6||Math.abs(m[4])+Math.abs(m[5])>1e-6)return fail('unsupported-nod-transform');
  const angle=Math.atan2(m[1],m[0])*180/Math.PI;
  if(angle< -14.001||angle>.001)return fail('unsupported-nod-angle');
  const ib=im.getBoundingClientRect(),rb=receiver.getBoundingClientRect(),sb=smoke.getBoundingClientRect();
  const close=(a,b,t=.55)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t;
  const origin=css.transformOrigin.match(/^([0-9.]+)px ([0-9.]+)px(?: 0px)?$/);
  if(!origin||!ib.width||!ib.height||!rb.width||!rb.height||!sb.width||!sb.height||
    !close(+origin[1],rb.width/2)||!close(+origin[2],rb.height/2)||!close(rb.width,rb.height,.1)||
    !close(im.offsetWidth,rb.width)||!close(im.offsetHeight,rb.height)||
    !close(sb.width,smoke.offsetWidth)||!close(sb.height,smoke.offsetHeight)||
    !close(ib.width,Math.abs(m[0])*rb.width+Math.abs(m[2])*rb.height)||
    !close(ib.height,Math.abs(m[1])*rb.width+Math.abs(m[3])*rb.height)||
    !close(ib.x+ib.width/2,rb.x+rb.width/2)||!close(ib.y+ib.height/2,rb.y+rb.height/2))return fail('unsupported-nod-image-rect');
  const w=rb.width,h=rb.height,cx=rb.x+w/2-sb.x,cy=rb.y+h/2-sb.y;
  const a=[m[0],m[1],m[2],m[3],cx-m[0]*w/2-m[2]*h/2,cy-m[1]*w/2-m[3]*h/2];
  const synced=winnerSmokeScaleMatrix(getComputedStyle(state.turn).transform);
  if(!synced||synced.some((v,i)=>Math.abs(v-m[i])>2e-6))return fail('unsupported-nod-timeline-alignment');
  const transform='translate('+cx+' '+cy+')',signature=[sb.width,sb.height,w,h,transform].join('|');
  if(!state.samples){
    Object.assign(smoke.style,{maskImage:'url("#'+state.id+'")',maskMode:'match-source'});
    state.animation=animation;
  }
  if(!state.samples||state.signature!==signature){
    for(const el of [state.mask,state.rect]){el.setAttribute('width',sb.width);el.setAttribute('height',sb.height);}
    state.img.setAttribute('x',-w/2);state.img.setAttribute('y',-h/2);state.img.setAttribute('width',w);state.img.setAttribute('height',h);state.group.setAttribute('transform',transform);
    state.signature=signature;state.writes++;
  }
  const applied=getComputedStyle(smoke);
  if(!applied.maskImage.includes('#'+state.id))return fail('computed-nod-mask-rejected');
  state.samples++;
  return {status:'applied',mode:'dynamic-nod-timeline',samples:state.samples,writes:state.writes,angle,matrix:a,timelineStart:state.startTime,
    receiver:[ib.x,ib.y,ib.width,ib.height],smoke:[sb.x,sb.y,sb.width,sb.height],imagePath:url.pathname};
}

// Fox-only award presentation. Keep the original released medal geometry and
// smoke untouched; a successful static Smiley mask may layer the award above
// smoke only when the entire medal box is below the calibrated face features.
// The source eye/smile mask's last occupied row is 188 of 256; 190/256 is
// conservative and the additional 3 CSS px is a safety margin, not a new pose.
function winnerFoxMedalLayer(medal,pet,groundedStatic,mask,target,size){
  const rr=mask?.receiver;
  const supported=pet==='fox'&&groundedStatic&&mask?.status==='applied'&&mask.mode===undefined&&
    typeof mask.imagePath==='string'&&mask.imagePath.endsWith('/poke-smiley.webp')&&
    Array.isArray(rr)&&rr.length===4&&rr.every(Number.isFinite)&&rr[2]>0&&rr[3]>0&&Math.abs(rr[2]-rr[3])<=.001&&
    Number.isFinite(target?.x)&&Number.isFinite(target?.y)&&Number.isFinite(size)&&size>0&&
    target.y-size/2-(rr[1]+rr[3]*190/256)>=3;
  const z=supported?'8':'';
  if(medal.style.zIndex!==z)medal.style.zIndex=z;
  return !!supported;
}
// Exact ordinary active Smiley40 full-range facial support. Bound 62.85/256
// covers all calibrated eye/smile source pixel corners at every allowed
// nod angle [-14.001,+.001], expanded by one source pixel radial margin.
// Reserve .01 CSS px for numerical geometry; retain >=3 CSS px whole
// medal-box separation. A whole-range envelope avoids angle-driven z flips.
function winnerFoxActiveMedalLayer(medal,pet,grounded,mask,receiver,target,size){
  const close=(a,b,t=.005)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t;
  const finiteArray=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
  const finish=supported=>{const z=supported?'8':'';if(medal.style.zIndex!==z)medal.style.zIndex=z;return supported;};
  if(pet!=='fox'||!grounded||mask?.status!=='applied'||mask.mode!=='dynamic-nod-timeline'||
     typeof mask.imagePath!=='string'||!mask.imagePath.endsWith('/poke-smiley.webp')||
     !finiteArray(mask.receiver,4)||!finiteArray(mask.matrix,6)||!Number.isFinite(mask.timelineStart)||
     !receiver?.isConnected||receiver.dataset.pet!=='poke-smiley'||receiver.dataset.motion!=='active'||
     !Number.isFinite(target?.x)||!Number.isFinite(target?.y)||!Number.isFinite(size)||size<=0)return finish(false);
  const im=receiver.querySelector('img');
  if(!im?.complete||im.naturalWidth!==256||im.naturalHeight!==256||im.offsetWidth!==40||im.offsetHeight!==40)return finish(false);
  const css=getComputedStyle(im),a=winnerSmokeScaleMatrix(css.transform);
  if(!a||css.transformOrigin!=='20px 20px'||css.objectFit!=='contain'||!a.every((v,i)=>i<4?Math.abs(v-mask.matrix[i])<=2e-6:Math.abs(v)<=1e-6))return finish(false);
  const rb=receiver.getBoundingClientRect(),ib=im.getBoundingClientRect(),mb=medal.getBoundingClientRect(),r=mask.receiver;
  if(!close(rb.width,40)||!close(rb.height,40)||!close(ib.x,r[0])||!close(ib.y,r[1])||!close(ib.width,r[2])||!close(ib.height,r[3])||
     !close(ib.x+ib.width/2,rb.x+20)||!close(ib.y+ib.height/2,rb.y+20)||
     !close(ib.width,40*(Math.abs(a[0])+Math.abs(a[2])))||!close(ib.height,40*(Math.abs(a[1])+Math.abs(a[3])))||
     !close(mb.width,size,.05)||!close(mb.height,size,.05)||!close(mb.x+mb.width/2,target.x,.05)||!close(mb.y+mb.height/2,target.y,.05))return finish(false);
  const angle=Math.atan2(a[1],a[0])*180/Math.PI;
  if(angle< -14.001||angle>.001||Math.abs(a[0]-a[3])>2e-6||Math.abs(a[1]+a[2])>2e-6||Math.abs(a[0]*a[0]+a[1]*a[1]-1)>2e-6)return finish(false);
  const animation=im.getAnimations()[0];
  if(!animation||animation.animationName!=='studio-nod'||animation.playState!=='running'||animation.startTime!==mask.timelineStart)return finish(false);
  const guardBottom=ib.y+ib.height/2+40*62.85/256+.01;
  return finish(Math.min(mb.y,target.y-size/2)-guardBottom>=3);
}
// Exact ordinary WAIT/breathe Smiley40 (same original static facial cutoff)
// full-scale envelope, including the existing mask's supported [0.90,1.001].
// No per-angle/scale z flip: full unscaled image support bounds the entire
// effect. Preserve >=3px whole medal-box clearance plus .01px reserve.
function winnerFoxBreatheMedalLayer(medal,pet,grounded,mask,receiver,state,target,size){
  const close=(a,b,t=.005)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t;
  const finiteArray=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
  const finish=supported=>{const z=supported?'8':'';if(medal.style.zIndex!==z)medal.style.zIndex=z;return supported;};
  if(pet!=='fox'||!grounded||mask?.status!=='applied'||mask.mode!=='dynamic-scale-only'||
     typeof mask.imagePath!=='string'||!mask.imagePath.endsWith('/poke-smiley.webp')||
     typeof mask.composite!=='string'||!mask.composite.startsWith('subtract')||
     !finiteArray(mask.receiver,4)||!Number.isFinite(mask.scale)||mask.scale<.90||mask.scale>1.001||
     !receiver?.isConnected||receiver.dataset.pet!=='poke-smiley'||receiver.dataset.motion!=='wait'||
     !state||state.receiver!==receiver||!Number.isFinite(state.samples)||state.samples<1||
     !Number.isFinite(target?.x)||!Number.isFinite(target?.y)||!Number.isFinite(size)||size<=0)return finish(false);
  const im=receiver.querySelector('img');
  if(!im?.complete||im!==state.image||im.naturalWidth!==256||im.naturalHeight!==256||im.offsetWidth!==40||im.offsetHeight!==40)return finish(false);
  const css=getComputedStyle(im),a=winnerSmokeScaleMatrix(css.transform);
  if(!a||css.transformOrigin!=='20px 20px'||css.objectFit!=='contain'||!close(a[0],mask.scale,2e-6)||
     !close(a[3],a[0],2e-6)||Math.abs(a[1])+Math.abs(a[2])+Math.abs(a[4])+Math.abs(a[5])>1e-6)return finish(false);
  const rb=receiver.getBoundingClientRect(),ib=im.getBoundingClientRect(),mb=medal.getBoundingClientRect(),r=mask.receiver;
  if(!close(rb.width,40)||!close(rb.height,40)||!close(ib.x,r[0])||!close(ib.y,r[1])||!close(ib.width,r[2])||!close(ib.height,r[3])||
     !close(ib.x+ib.width/2,rb.x+20)||!close(ib.y+ib.height/2,rb.y+20)||
     !close(ib.width,40*a[0])||!close(ib.height,40*a[0])||
     !close(mb.width,size,.05)||!close(mb.height,size,.05)||!close(mb.x+mb.width/2,target.x,.05)||!close(mb.y+mb.height/2,target.y,.05))return finish(false);
  const anim=im.getAnimations();
  if(anim.length!==1||anim[0]!==state.animation||anim[0]?.animationName!=='studio-breathe'||anim[0].playState!=='running'||anim[0].playbackRate!==1)return finish(false);
  const guardBottom=ib.y+ib.height/2+40*62*1.001/256+.01;
  return finish(Math.min(mb.y,target.y-size/2)-guardBottom>=3);
}
// Exact ordinary cheer/studio-jump Smiley40 only; synchronized transform
// includes the authored upward movement and positive rotation, no sampled writes.
function winnerSmokeJumpPoseMatrix(m){
  if(!m||Math.abs(m[0]-m[3])>2e-6||Math.abs(m[1]+m[2])>2e-6||
     Math.abs(m[0]*m[0]+m[1]*m[1]-1)>2e-6||Math.abs(m[4])>1e-6||m[5]< -5.001||m[5]>.001)return false;
  const angle=Math.atan2(m[1],m[0])*180/Math.PI;
  return angle>=-.001&&angle<=12.001&&Math.abs(m[5]+5*angle/12)<=.002;
}
let winnerJumpMaskSerial=0;
function winnerSmokeWantsJump(receiver){
  const im=receiver?.querySelector('img');
  return receiver?.classList.contains('fg-local-mascot')&&receiver.dataset.motion==='cheer'&&receiver.dataset.pet==='poke-smiley'&&
    im&&getComputedStyle(im).animationName==='studio-jump'&&getComputedStyle(im).animationPlayState==='running';
}
// Same document timeline, exact source timing; no per-frame angle writes.
function winnerSmokeJumpTimeline(image,group,state){
  const anim=image.getAnimations()[0];
  if(!anim||anim!==state.animation||anim.timeline!==document.timeline||anim.playbackRate!==1||anim.playState!=='running'||!Number.isFinite(anim.startTime)||!anim.effect?.getKeyframes||!group.animate)return false;
  const t=anim.effect.getTiming(),raw=anim.effect.getKeyframes();
  if(t.duration!==1500||t.delay!==0||t.endDelay!==0||t.iterations!==Infinity||t.iterationStart!==0||t.direction!=='normal'||!['none','auto'].includes(t.fill)||t.easing!=='linear'||raw.length!==3)return false;
  const frames=[0,.5,1].map((offset,i)=>{
    const k=raw[i],v=k.transform;
    const valid=i===1?['translateY(-5px) rotate(12deg)','translate(0px, -5px) rotate(12deg)'].includes(v):(v==='none'||v==='translateY(0px) rotate(0deg)');
    return valid&&k.computedOffset===offset&&(k.easing==='ease-in-out'||(i===2&&k.easing==='linear'))&&Object.keys(k).every(key=>['offset','computedOffset','easing','composite','transform'].includes(key))&&['auto','replace'].includes(k.composite||'auto')?{offset,transform:v,easing:k.easing}:null;
  });
  if(frames.some(x=>!x))return false;
  Object.assign(group.style,{transformOrigin:'0px 0px',transformBox:'view-box'});
  const copy=group.animate(frames,{duration:1500,delay:0,endDelay:0,iterations:Infinity,iterationStart:0,direction:'normal',fill:'none',easing:'linear'});
  copy.startTime=anim.startTime;
  if(copy.timeline!==anim.timeline||copy.playbackRate!==1||copy.startTime!==anim.startTime){copy.cancel();return false;}
  state.maskAnimation=copy;state.startTime=anim.startTime;
  return true;
}
function winnerSmokePrepareJump(layer,receiver){
  if(!winnerSmokeWantsJump(receiver))return null;
  const im=receiver.querySelector('img');let url;
  try{url=new URL(im.currentSrc||im.src,location.href);}catch{return null;}
  if(!im.complete||im.naturalWidth!==256||im.naturalHeight!==256||url.origin!==location.origin||!url.pathname.endsWith('/poke-smiley.webp'))return null;
  const id='fg-winner-jump-mask-'+(++winnerJumpMaskSerial);
  const create=(tag,attrs,parent)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(parent)parent.append(el);return el;};
  const svg=create('svg',{'aria-hidden':'true',class:'fg-winner-jump-mask-resource',width:'0',height:'0'},layer);
  Object.assign(svg.style,{position:'absolute',width:'0px',height:'0px',pointerEvents:'none'});
  const defs=create('defs',{},svg);
  const filter=create('filter',{id:id+'-black',x:'0%',y:'0%',width:'100%',height:'100%'},defs);
  create('feColorMatrix',{type:'matrix',values:'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'},filter);
  const mask=create('mask',{id,maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse','mask-type':'luminance',x:'0',y:'0'},defs);
  const rect=create('rect',{x:'0',y:'0',fill:'white'},mask);
  // Filter operates in unrotated image coordinates before the group transform.
  const group=create('g',{},mask);
  const turn=create('g',{},group);
  const img=create('image',{x:'0',y:'0',width:'256',height:'256',preserveAspectRatio:'xMidYMid meet',filter:'url(#'+id+'-black)'},turn);
  const state={id,svg,mask,rect,group,turn,img,receiver,image:im,url:url.href,samples:0,writes:0,ready:false,animation:im.getAnimations()[0]};
  img.addEventListener('load',()=>{state.ready=true;},{once:true});
  img.addEventListener('error',()=>{state.ready=false;},{once:true});
  img.setAttribute('href',url.href);
  if(!winnerSmokeJumpTimeline(im,turn,state)){svg.remove();return null;}
  return state;
}
function winnerSmokeJumpMask(smoke,receiver,state){
  const fail=reason=>{
    clearWinnerSmokeReceiverMask(smoke);state?.maskAnimation?.cancel();state?.svg.remove();
    return {status:state?.samples?'invalidated':'fallback',mode:'dynamic-jump-timeline',reason,samples:state?.samples||0,writes:state?.writes||0};
  };
  if(!winnerSmokeWantsJump(receiver)||!receiver.isConnected||!state||!state.ready||!state.svg.isConnected)return fail('unsupported-jump-or-unready-mask');
  const holder=receiver.parentElement,im=receiver.querySelector('img');
  if(receiver!==state.receiver||im!==state.image||!holder?.classList.contains('fg-local-mascots')||holder.parentElement!==document.body||im?.parentElement!==receiver)return fail('unsupported-jump-hierarchy');
  if(!im.complete||im.naturalWidth!==256||im.naturalHeight!==256)return fail('receiver-image-not-exact-ready');
  let url;try{url=new URL(im.currentSrc||im.src,location.href);}catch{return fail('image-url-invalid');}
  if(url.href!==state.url)return fail('jump-target-changed');
  const css=getComputedStyle(im),sc=getComputedStyle(smoke);
  if(css.visibility!=='visible'||Number(css.opacity)!==1||css.clipPath!=='none'||
     (css.scale&&css.scale!=='none')||(css.rotate&&css.rotate!=='none')||(css.translate&&css.translate!=='none')||
     !['contain','fill'].includes(css.objectFit)||css.objectPosition!=='50% 50%')return fail('unsupported-jump-image-layout');
  if(![receiver,holder,document.body,document.documentElement].every(e=>winnerSmokePureTranslation(getComputedStyle(e)))||
     !winnerSmokePureTranslation(sc))return fail('unsupported-jump-ancestor-or-smoke');
  const animations=im.getAnimations(),animation=animations[0];
  if(animations.length!==1||animation?.animationName!=='studio-jump'||animation.playState!=='running'||animation!==state.animation||animation.startTime!==state.startTime||animation.playbackRate!==1||state.maskAnimation?.startTime!==state.startTime||state.maskAnimation?.playState!=='running'||state.maskAnimation?.timeline!==animation.timeline||state.maskAnimation?.playbackRate!==1)return fail('unsupported-jump-animation');
  const m=winnerSmokeScaleMatrix(css.transform);
  if(!winnerSmokeJumpPoseMatrix(m)||css.transform==='none')return fail('unsupported-jump-transform');
  const angle=Math.atan2(m[1],m[0])*180/Math.PI;
  const ib=im.getBoundingClientRect(),rb=receiver.getBoundingClientRect(),sb=smoke.getBoundingClientRect();
  const close=(a,b,t=.005)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t;
  const origin=css.transformOrigin.match(/^([0-9.]+)px ([0-9.]+)px(?: 0px)?$/);
  if(!origin||!ib.width||!ib.height||!rb.width||!rb.height||!sb.width||!sb.height||
    !close(+origin[1],rb.width/2)||!close(+origin[2],rb.height/2)||!close(rb.width,40)||!close(rb.height,40)||
    !close(im.offsetWidth,rb.width)||!close(im.offsetHeight,rb.height)||
    !close(sb.width,smoke.offsetWidth,.55)||!close(sb.height,smoke.offsetHeight,.55)||
    !close(ib.width,Math.abs(m[0])*rb.width+Math.abs(m[2])*rb.height)||
    !close(ib.height,Math.abs(m[1])*rb.width+Math.abs(m[3])*rb.height)||
    !close(ib.x+ib.width/2,rb.x+rb.width/2+m[4])||!close(ib.y+ib.height/2,rb.y+rb.height/2+m[5]))return fail('unsupported-jump-image-rect');
  const w=rb.width,h=rb.height,cx=rb.x+w/2-sb.x,cy=rb.y+h/2-sb.y;
  const a=[m[0],m[1],m[2],m[3],cx+m[4]-m[0]*w/2-m[2]*h/2,cy+m[5]-m[1]*w/2-m[3]*h/2];
  const synced=winnerSmokeScaleMatrix(getComputedStyle(state.turn).transform);
  if(!synced||synced.some((v,i)=>Math.abs(v-m[i])>2e-6))return fail('unsupported-jump-timeline-alignment');
  const transform='translate('+cx+' '+cy+')',signature=[sb.width,sb.height,w,h,transform].join('|');
  if(!state.samples){
    Object.assign(smoke.style,{maskImage:'url("#'+state.id+'")',maskMode:'match-source'});
    state.animation=animation;
  }
  if(!state.samples||state.signature!==signature){
    for(const el of [state.mask,state.rect]){el.setAttribute('width',sb.width);el.setAttribute('height',sb.height);}
    state.img.setAttribute('x',-w/2);state.img.setAttribute('y',-h/2);state.img.setAttribute('width',w);state.img.setAttribute('height',h);state.group.setAttribute('transform',transform);
    state.signature=signature;state.writes++;
  }
  const applied=getComputedStyle(smoke);
  if(!applied.maskImage.includes('#'+state.id))return fail('computed-jump-mask-rejected');
  state.samples++;
  return {status:'applied',mode:'dynamic-jump-timeline',samples:state.samples,writes:state.writes,angle,matrix:a,localMatrix:m,timelineStart:state.startTime,
    receiver:[ib.x,ib.y,ib.width,ib.height],smoke:[sb.x,sb.y,sb.width,sb.height],imagePath:url.pathname};
}

// Full positive-angle face envelope, ignoring helpful upward translation.
// Rounded calibrated source support 62.73 + .01 CSS px reserve, unchanged >=3px.
function winnerFoxJumpMedalLayer(medal,pet,grounded,mask,receiver,target,size){
  const close=(a,b,t=.005)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t;
  const finiteArray=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
  const finish=supported=>{const z=supported?'8':'';if(medal.style.zIndex!==z)medal.style.zIndex=z;return supported;};
  if(pet!=='fox'||!grounded||mask?.status!=='applied'||mask.mode!=='dynamic-jump-timeline'||
     typeof mask.imagePath!=='string'||!mask.imagePath.endsWith('/poke-smiley.webp')||
     !finiteArray(mask.receiver,4)||!finiteArray(mask.localMatrix,6)||!Number.isFinite(mask.timelineStart)||
     !receiver?.isConnected||receiver.dataset.pet!=='poke-smiley'||receiver.dataset.motion!=='cheer'||
     !Number.isFinite(target?.x)||!Number.isFinite(target?.y)||!Number.isFinite(size)||size<=0)return finish(false);
  const im=receiver.querySelector('img');
  if(!im?.complete||im.naturalWidth!==256||im.naturalHeight!==256||im.offsetWidth!==40||im.offsetHeight!==40)return finish(false);
  const css=getComputedStyle(im),a=winnerSmokeScaleMatrix(css.transform);
  if(!a||css.transformOrigin!=='20px 20px'||css.objectFit!=='contain'||!a.every((v,i)=>Math.abs(v-mask.localMatrix[i])<=2e-6))return finish(false);
  const rb=receiver.getBoundingClientRect(),ib=im.getBoundingClientRect(),mb=medal.getBoundingClientRect(),r=mask.receiver;
  if(!close(rb.width,40)||!close(rb.height,40)||!close(ib.x,r[0])||!close(ib.y,r[1])||!close(ib.width,r[2])||!close(ib.height,r[3])||
     !close(ib.x+ib.width/2,rb.x+20+a[4])||!close(ib.y+ib.height/2,rb.y+20+a[5])||
     !close(ib.width,40*(Math.abs(a[0])+Math.abs(a[2])))||!close(ib.height,40*(Math.abs(a[1])+Math.abs(a[3])))||
     !close(mb.width,size,.05)||!close(mb.height,size,.05)||!close(mb.x+mb.width/2,target.x,.05)||!close(mb.y+mb.height/2,target.y,.05))return finish(false);
  if(!winnerSmokeJumpPoseMatrix(a))return finish(false);
  const animation=im.getAnimations()[0];
  if(!animation||animation.animationName!=='studio-jump'||animation.playState!=='running'||animation.startTime!==mask.timelineStart)return finish(false);
  const guardBottom=rb.y+20+40*62.73/256+.01;
  return finish(Math.min(mb.y,target.y-size/2)-guardBottom>=3);
}
// Exact original non-square Penguin portrait, static ordinary 40px receiver.
// Render actual contain aspect ratio centered; subtract original alpha from
// smoke only. Preserve all existing Smiley-specific mask paths.
function winnerSmokeWantsPenguinStatic(receiver){
  const im=receiver?.querySelector('img');
  return receiver?.classList.contains('fg-local-mascot')&&receiver.dataset.pet==='penguin'&&receiver.dataset.motion==='still'&&
    im&&getComputedStyle(im).animationName==='none'&&im.getAnimations().length===0;
}
function winnerSmokePenguinStaticMask(smoke,receiver,state,geometryOnly=false){
  const fail=reason=>{if(!geometryOnly)clearWinnerSmokeReceiverMask(smoke);return {status:state?.samples?'invalidated':'fallback',mode:'static-penguin-contain',reason,samples:state?.samples||0,writes:state?.writes||0};};
  if(!state||!winnerSmokeWantsPenguinStatic(receiver)||!receiver.isConnected||typeof CSS==='undefined'||!CSS.supports('mask-composite','subtract'))return fail('unsupported-penguin-receiver');
  const im=receiver.querySelector('img'),holder=receiver.parentElement;
  if(!im?.complete||im.naturalWidth!==150||im.naturalHeight!==210||im.parentElement!==receiver||!holder?.classList.contains('fg-local-mascots')||holder.parentElement!==document.body)return fail('unsupported-penguin-image-or-hierarchy');
  let url;try{url=new URL(im.currentSrc||im.src,location.href);}catch{return fail('image-url-invalid');}
  if(url.origin!==location.origin||!url.pathname.endsWith('/mascot-art/animals/penguin.webp'))return fail('unsupported-penguin-url');
  const css=getComputedStyle(im),sc=getComputedStyle(smoke);
  if(css.visibility!=='visible'||Number(css.opacity)!==1||css.transform!=='none'||css.clipPath!=='none'||
    (css.scale&&css.scale!=='none')||(css.rotate&&css.rotate!=='none')||(css.translate&&css.translate!=='none')||
    css.objectFit!=='contain'||css.objectPosition!=='50% 50%'||
    ![receiver,holder,document.body,document.documentElement].every(e=>winnerSmokePureTranslation(getComputedStyle(e)))||!winnerSmokePureTranslation(sc))return fail('unsupported-penguin-layout');
  if(state.samples&&(receiver!==state.receiver||im!==state.image||url.href!==state.url))return fail('penguin-target-changed');
  const ir=im.getBoundingClientRect(),rr=receiver.getBoundingClientRect(),sr=smoke.getBoundingClientRect(),close=(a,b,t=.01)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t;
  if(!close(rr.width,40)||!close(rr.height,40)||!close(im.offsetWidth,40)||!close(im.offsetHeight,40)||
    !close(ir.x,rr.x)||!close(ir.y,rr.y)||!close(ir.width,40)||!close(ir.height,40)||
    !sr.width||!sr.height||!close(sr.width,smoke.offsetWidth,.55)||!close(sr.height,smoke.offsetHeight,.55))return fail('unsupported-penguin-rect');
  const w=Math.min(ir.width,ir.height*150/210),h=w*210/150,cx=ir.x+(ir.width-w)/2,cy=ir.y+(ir.height-h)/2,x=cx-sr.x,y=cy-sr.y;
  const geometry=[rr.x,rr.y,rr.width,rr.height,sr.x,sr.y,sr.width,sr.height,cx,cy,w,h];
  if(state.samples&&!geometry.every((v,i)=>close(v,state.geometry[i])))return fail('penguin-static-geometry-changed');
  if(geometryOnly){
    if(!state.samples)Object.assign(state,{receiver,image:im,url:url.href,geometry});
    state.samples++;
    return {status:'applied',mode:'static-penguin-contain',imagePath:url.pathname,contentRect:[cx,cy,w,h]};
  }
  const size='100% 100%, '+w+'px '+h+'px',position='0px 0px, '+x+'px '+y+'px';
  if(!state.samples){
    Object.assign(smoke.style,{maskImage:'linear-gradient(#000,#000), url('+JSON.stringify(url.href)+')',maskComposite:'subtract',
      maskSize:size,maskPosition:position,maskRepeat:'no-repeat,no-repeat',maskMode:'alpha,alpha',maskOrigin:'border-box,border-box',maskClip:'border-box,border-box'});
    Object.assign(state,{receiver,image:im,url:url.href,geometry});state.writes++;
  }
  const applied=getComputedStyle(smoke);
  if(!applied.maskComposite.startsWith('subtract')||!applied.maskImage.includes('mascot-art/animals/penguin.webp'))return fail('computed-penguin-mask-rejected');
  state.samples++;
  return {status:'applied',mode:'static-penguin-contain',samples:state.samples,writes:state.writes,imagePath:url.pathname,
    receiver:[rr.x,rr.y,rr.width,rr.height],contentRect:[cx,cy,w,h],maskRect:[x,y,w,h],smoke:[sr.x,sr.y,sr.width,sr.height],
    computedMaskSize:applied.maskSize,computedMaskPosition:applied.maskPosition};
}
// The exact source head/beak/neck are wholly in its conservative upper half.
// Require the entire settled medal box below that full half + 3px margin;
// not a head attachment claim or a generalized different-species award rule.
function winnerFoxPenguinMedalLayer(medal,pet,grounded,mask,target,size){
  const finish=supported=>{const z=supported?'8':'';if(medal.style.zIndex!==z)medal.style.zIndex=z;return supported;};
  const b=mask?.contentRect;
  if(pet!=='fox'||!grounded||mask?.status!=='applied'||mask.mode!=='static-penguin-contain'||
    typeof mask.imagePath!=='string'||!mask.imagePath.endsWith('/mascot-art/animals/penguin.webp')||
    !Array.isArray(b)||b.length!==4||!b.every(Number.isFinite)||Math.abs(b[2]-40*150/210)>.01||Math.abs(b[3]-40)>.01||
    !Number.isFinite(target?.x)||!Number.isFinite(target?.y)||!Number.isFinite(size)||size<=0)return finish(false);
  const m=medal.getBoundingClientRect(),close=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=.05;
  if(!close(m.width,size)||!close(m.height,size)||!close(m.x+m.width/2,target.x)||!close(m.y+m.height/2,target.y))return finish(false);
  return finish(Math.min(m.y,target.y-size/2)-(b[1]+b[3]/2+.01)>=3);
}
// Detached Fox80 to static Penguin40, post-release through smoke.
function winnerPenguinLink(medal,mask,accepted){
  const old=medal._penguinLink;
  const clear=()=>{if(old){old.remove();delete medal._penguinLink;}return false;};
  if(!accepted||medal.hidden||!medal.isConnected||mask?.mode!=='static-penguin-contain'||mask.status!=='applied'||medal.style.zIndex!=='8')return clear();
  const [x,y,w,h]=mask.contentRect,m=medal.getBoundingClientRect();
  const ax=m.x+.568*m.width,ay=m.y+.127*m.height;
  if(![ax,ay,x,y,w,h,m.width,m.height].every(Number.isFinite)||
    Math.abs(m.width-24.8)>.05||Math.abs(m.height-24.8)>.05||
    Math.abs(ax-x-16/7)>.05||Math.abs(ay-y-36)>.05)return clear();
  const dx=x+w*54.5/150-ax,dy=y+h*150.5/210-ay;
  if(Math.min(ay,ay+dy)-1-y-h/2-.01<3)return clear();
  const value='position:absolute;left:0;top:0;pointer-events:none;z-index:8;height:2px;border-radius:1px;background:linear-gradient(#ffdc77,#b52724 45%,#761715);transform-origin:0 50%;width:'+Math.hypot(dx,dy)+'px;transform:translate('+ax+'px,'+(ay-1)+'px) rotate('+Math.atan2(dy,dx)+'rad)';
  if(old)return old._geometry===value||clear();
  const link=document.createElement('span');
  link.setAttribute('aria-hidden','true');link.style.cssText=value;link._geometry=value;
  medal.parentNode.insertBefore(link,medal);medal._penguinLink=link;return true;
}
function medalEyelet(m,a,returned,mask,now){
  const clear=()=>{a.eye?.remove();a.eye=null;};
  if(!returned||!a.invalidated||!a.planted||m._penguinLink||m.hidden||!m.isConnected||
     mask?.status!=='applied'||mask.mode!=='static-penguin-contain'||!mask.contentRect)return clear();
  const [x,y,w,h]=mask.contentRect,b=m.getBoundingClientRect(),ax=b.x+b.width*.568,ay=b.y+b.height*.127;
  if(![x,y,w,h,ax,ay].every(Number.isFinite)||Math.abs(w-200/7)>.01||Math.abs(h-40)>.01||
     Math.abs(b.width-24.8)>.05||Math.abs(b.height-24.8)>.05||
     Math.abs(ax-x-16/7)>.05||Math.abs(ay-y-36)>.05||ay-6<y+h/2+3.01)return clear();
  if(!a.eye){
    const e=document.createElement('span');e.setAttribute('aria-hidden','true');
    e.className='fg-award-eyelet';
    e.style.cssText='position:absolute;pointer-events:none;box-sizing:border-box;width:8px;height:4px;border:1.25px solid #edb447;border-bottom-color:#9b5821;border-radius:50%;z-index:8;transform-origin:1px 2px;transform:rotate(-25deg);left:'+(ax-1)+'px;top:'+(ay-2)+'px';
    m.parentNode.insertBefore(e,m);a.eye=e;a.eyeStart=now;
  }
  a.eye.style.opacity=String(Math.min(1,(now-a.eyeStart)/120));
}
function winnerFallbackStation(a,plan,lock,released,size,dir,d){
  if(plan){
    if(lock&&a.award&&!a.planted)a.planted={x:lock.station.x,y:lock.station.y,size,dir};
    return lock?.station||plan.station;
  }
  const p=a.planted;
  if(!released||!p||p.size!==size||p.dir!==dir){
    a.planted=null;
    return d;
  }
  return p;
}
function releasedPenguin(a,receiver,size,width=innerWidth,height=innerHeight){
  const t=a.award,g=a.geometry;
  if(!t||size!==t.size||width!==t.width||height!==t.height||
     !receiver?.isConnected||receiver!==a.receiver||!winnerSmokeWantsPenguinStatic(receiver)||
     receiver.querySelector('img')!==a.image)return null;
  try{if(new URL(a.image.currentSrc||a.image.src,location.href).href!==a.url)return null;}catch{return null;}
  const r=receiver.getBoundingClientRect();
  if(r.width!==g[2]||r.height!==g[3]||r.y!==g[1]||!(Math.abs(r.x-g[0])<=2))return null;
  return {award:t,returned:r.x===g[0]};
}
function startWinnerPeek({name,pet,effect,anchor,paint,still=false,senderSize=null,mirror=null,onDone=()=>{}}){
  const view=mirror??globalThis;
  const random=mirror?.random??Math.random;
  const reducedMotion=mirror?mirror.still:matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layer=document.createElement('div');layer.className='poke-layer fg-mascot-visit fg-winner-peek';
  layer.dataset.phase='loading';
  const readiness={smokeMask:null};
  let orbitHold=null,daisySmoke=null,smokeDynamicState=null,smokePenguinState=null;
  const attachment={samples:0};
  function attachAward(progress,pet,plan,foxCarry,target,medalSize){
    if(!plan||!foxCarry||pet!=='fox'||medal.hidden){
      if(medal._penguinLink){winnerPenguinLink(medal,null,false);medal.style.zIndex='';}
      return;
    }
    const receiver=anchor?.();
    if(attachment.invalidated||(!attachment.samples&&!winnerSmokeWantsPenguinStatic(receiver)))return;
    const layout=winnerSmokePenguinStaticMask(receiver,receiver,attachment,true);
    const ok=winnerFoxPenguinMedalLayer(medal,pet,true,layout,target,medalSize);
    if(!winnerPenguinLink(medal,layout,ok)){
      // A restored anchor cannot restart the reveal halfway through this visit.
      if(attachment.samples)attachment.invalidated=true;
      return;
    }
    attachment.award??={x:target.x,y:target.y,size:medalSize,width:view.innerWidth,height:view.innerHeight};
    const link=medal._penguinLink;
    if(link.hidden&&attachment.restart==null){winnerPenguinLink(medal,null,false);attachment.invalidated=true;return;}
    if(attachment.restart!=null){
      progress=progress===1?1:(progress-attachment.restart)/(1-attachment.restart);
      link.hidden=false;
    }
    const q=Math.min(1,Math.max(0,progress)),v=q*q*(3-2*q);
    if(link._fraction!==v){
      link.style.clipPath=v===1?'none':'inset(0 '+(100-100*v)+'% 0 0)';
      link._fraction=v;
    }
  }

  const visitor=visitElement(layer,'poke-visitor');paint(visitor,pet);visitor.hidden=true;
  const body=visitor.querySelector('img');if(body)body.style.scale=String(visitArtScale(pet));
  const medal=visitElement(layer,'fg-winner-art fg-winner-medal');winnerAtlasFrame(medal,0);medal.hidden=true;
  const smoke=visitElement(layer,'fg-winner-art fg-winner-smoke');smoke.hidden=true;
  const stars=Array.from({length:9},()=>{const a=visitElement(layer,'fg-winner-art fg-winner-star');winnerAtlasFrame(a,1);a.hidden=true;return a;});
  const balloon=visitElement(layer,'poke-balloon',visitSpeechCaption(effect,mirror));balloon.hidden=true;balloon.setAttribute('role','status');
  const who=visitElement(balloon,'fg-winner-name',name);who.className='fg-winner-name';
  if(mirror)mirror.mount(layer);else document.body.append(layer);
  const smokeNodState=winnerSmokePrepareNod(layer,anchor?.());
  const smokeJumpState=winnerSmokePrepareJump(layer,anchor?.());
  let frame=0,loadTimer=0,stopped=false,start=null,route=null,initial=null,initialDest=null,initialWalkDest=null,groundLock=null,preferred=1,last=null,walkDistance=0,roll=0,face=1,locomotion=null,
      reduced=still||reducedMotion,artReady=false,gaitReady=false,gripReady=false,grip=null,kangarooReady=false,kangarooCarry=false,foxReady=false,foxCarry=false,reachReady=null,reachRenderer=null;
  function stop(){
    if(stopped)return;stopped=true;clearTimeout(loadTimer);cancelAnimationFrame(frame);reachRenderer?.restore();locomotion?.restore();smokeJumpState?.maskAnimation?.cancel();layer.remove();onDone();
  }
  function getBounds(el){
    const r=el?.getBoundingClientRect();
    if(!el?.isConnected||!r||!r.width||!r.height||r.right<=0||r.bottom<=0||r.left>=view.innerWidth||r.top>=view.innerHeight)return null;
    return {x:r.left+r.width/2,y:r.top+r.height/2,size:r.width,daisy:pet==="kangaroo"&&el.dataset.pet==="troll-daisy"?el:null};
  }
  function sizeAt(el,size){el.style.width=el.style.height=size+'px';}
  function pose(el,x,y,size,angle=0){sizeAt(el,size);el.style.transform=visitPose(x,y,angle);}
  function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
  function ease(u){u=clamp(u,0,1);return u*u*(3-2*u);}
  function carry(p,size,dir){return {x:p.x+dir*size*.22,y:p.y+size*.11};}
  function award(b){return {x:b.x,y:b.y+b.size*.06};}
  function holdCaption(p,size){
    balloon.hidden=false;
    const bw=balloon.offsetWidth,bh=balloon.offsetHeight;
    const up=p.y-size/2-bh-5;
    balloon.style.left=clamp(p.x-bw/2,4,Math.max(4,view.innerWidth-bw-4))+'px';
    balloon.style.top=clamp(up>=4?up:p.y+size/2+5,4,Math.max(4,view.innerHeight-bh-4))+'px';
  }
  function setup(){
    if(stopped)return;
    initial=getBounds(anchor?.());
    if(!initial){stop();return;}
    preferred=initial.x<view.innerWidth/2?1:-1;
    const size=specialVisitPortraitSize(initial.size,senderSize,view.innerWidth,view.innerHeight,false);
    // A late gait must not discard a decoded award on this static fallback.
    if(reduced&&initial.daisy&&initial.size===size&&atlasDecoded)artReady=true;
    initialDest=winnerPlacement(view.innerWidth,view.innerHeight,initial,preferred,size);
    if(!initialDest){stop();return;}
    preferred=initialDest.x>=initial.x?1:-1;
    // Real 6-frame gait assets only for species with authored strips; no fallback portrait wobble.
    // The round default Smiley has no legs and rolls naturally instead.
    if(gaitReady&&travelGaits[pet])locomotion=attachStrictVisitGait(visitor,pet);
    if(!reduced&&artReady&&gripReady&&locomotion&&penguinWinnerGripAllowed(initialDest,initial,size))
      grip=attachSpecialPenguinGrip(visitor.querySelector('.fg-locomotion-sprite'));
    kangarooCarry=!reduced&&artReady&&kangarooReady&&!!locomotion&&kangarooWinnerCarrier(initialDest,initial,size);
    foxCarry=!reduced&&artReady&&foxReady&&!!locomotion&&kangarooWinnerCarrier(initialDest,initial,size);
    const dir=initialDest.x>initial.x?-1:initialDest.x<initial.x?1:initialDest.face;
    const firstPlan=(foxCarry||kangarooCarry)&&reachReady?winnerReachPlan(view.innerWidth,view.innerHeight,initial,initialDest,size,dir,pet):null;



    if(firstPlan)reachRenderer=attachWinnerRenderer(visitor.querySelector('.fg-locomotion-sprite'),pet,reachReady);

    // Reach the exact award station with the existing authored gait BEFORE
    // grounding. Never translate a fixed planted-paw reach raster toward a
    // recipient or away again. Keep non-reach routes exactly as previously.
    initialWalkDest=reachRenderer?firstPlan.station:initialDest;
    route=mascotFlight(view.innerWidth,view.innerHeight,initial.x,initial.y,size,false,random,{end:initialWalkDest});
    face=initialDest.face;
    frame=requestAnimationFrame(tick);
  }
  function tick(now){
    if(stopped)return;
    if(mirror&&now<mirror.start){frame=requestAnimationFrame(tick);return;}if(start===null)start=mirror?.start??now;
    const frameReceiver=anchor?.(),b=getBounds(frameReceiver),size=b&&specialVisitPortraitSize(b.size,senderSize,view.innerWidth,view.innerHeight,false),
      d=b&&winnerPlacement(view.innerWidth,view.innerHeight,b,preferred,size);
    if(!d){stop();return;}
    const age=now-start,stage=winnerStage(age);
    layer.dataset.phase=stage.phase;
    if(stage.phase==='done'||(reduced&&stage.phase==='smoke')){stop();return;}
    const u=stage.u,medalSize=b.size*.62;
    const reachDir=d.x>b.x?-1:d.x<b.x?1:d.face;
    let plan=reachRenderer&&(foxCarry||kangarooCarry)?winnerReachPlan(view.innerWidth,view.innerHeight,b,d,size,reachDir,pet):null;


    // A moving/resized recipient must not silently drag a planted sender.
    // Before the final settlement, recompute the walk destination as usual.
    // Afterward, invalidate the specialized reach and restore legacy fallback
    // if bounds, size, facing or receiver position no longer match the lock.
    const sameGround=plan&&groundLock&&groundLock.size===size&&groundLock.dir===reachDir&&
      Math.hypot(plan.station.x-groundLock.station.x,plan.station.y-groundLock.station.y)<.001;
    // After release only, suspend updates briefly during a small horizontal
    // shift. Never redraw the planted reach against an invalid ground lock.
    if(attachment.samples&&stage.phase==='handoff'&&u>=.44&&u<.62&&foxCarry&&plan&&groundLock&&
       groundLock.size===size&&groundLock.dir===reachDir&&medal._penguinLink){
      const receiver=anchor?.(),r=receiver?.getBoundingClientRect(),g=attachment.geometry;
      if(receiver===attachment.receiver&&receiver.isConnected&&winnerSmokeWantsPenguinStatic(receiver)&&
         receiver.querySelector('img')===attachment.image&&r.width===g[2]&&r.height===g[3]&&r.y===g[1]&&
         r.x!==g[0]&&Math.abs(r.x-g[0])<=2&&!sameGround){
        attachment.pause??=now;
        if(now-attachment.pause<80){
          medal._penguinLink.hidden=true;
          frame=requestAnimationFrame(tick);return;
        }
      }
      if(attachment.pause!=null&&sameGround&&r?.x===g[0]&&r.y===g[1]&&now-attachment.pause<=80){
        attachment.restart=(u-.44)/.24;attachment.pause=null;
      }
    }
    if(attachment.pause!=null){
      // This shift missed its own return window. Discard any earlier reveal.
      attachment.pause=null;attachment.restart=null;attachment.invalidated=true;
      winnerPenguinLink(medal,null,false);medal.style.zIndex='';
    }
    if(reachRenderer&&(!plan||(groundLock&&!sameGround)||(stage.phase!=='walk'&&!groundLock))){

      reachRenderer.restore();reachRenderer=null;plan=null;groundLock=null;
    }
    if(plan&&stage.phase==='walk'&&u>=.96&&!groundLock){
      groundLock={station:{...plan.station},size,dir:reachDir};

    }

    // An accepted, released medal is independent of the planted reach.
    const released=!plan&&foxCarry&&pet==='fox'&&attachment.award?
      releasedPenguin(attachment,anchor?.(),medalSize,view.innerWidth,view.innerHeight):null;
    // Retain only the planted coordinates, never the expired renderer.
    let station=winnerFallbackStation(attachment,plan,groundLock,released,size,reachDir,d);
    // Keep the final planted pose through small receiver drift at the placement cutoff.
    if(pet==='kangaroo'&&!plan&&frameReceiver.dataset.pet==='cartoon-orbit'&&(winnerSmokeWaitCandidate(frameReceiver)||orbitHold?.receiver===frameReceiver)){
      if(stage.phase==='hold')orbitHold={receiver:frameReceiver,station,size,width:b.size};
      if(stage.phase==='smoke'&&orbitHold){
        const h=orbitHold.station;
        if(orbitHold.receiver===frameReceiver&&size===orbitHold.size&&b.size===orbitHold.width&&
          h.x>=4+size/2&&h.x<=view.innerWidth-4-size/2&&h.y>=4+size/2&&h.y<=view.innerHeight-4-size/2&&
          Math.abs(h.y-b.y)<=6&&Math.abs(h.x-b.x)>=(b.size+size)/2&&Math.abs(h.x-b.x)<=(b.size+size)/2+14)station=h;
        else orbitHold=null;
      }
    }else orbitHold=null;
    const daisy=b.daisy&&!plan&&size===b.size;
    const worn=daisy?b.size*.45:medalSize;
    const target=plan?plan.target:released?.award||(daisy?{x:b.x,y:b.y+b.size*.23}:award(b));
    // If dragging removes a physically valid horizontal handoff, restore
    // the exact original gait/prop and stay on that fallback for this visit.
    if(grip&&!penguinWinnerGripAllowed(d,b,size)){grip.restore();grip=null;}
    if(kangarooCarry&&!kangarooWinnerCarrier(d,b,size))kangarooCarry=false;
    if(foxCarry&&!kangarooWinnerCarrier(d,b,size))foxCarry=false;
    if(stage.phase==='walk'){
      if(!reduced&&artReady){
        // End authored locomotion at the station by the last 4% of the
        // walk. The terminal 200ms are an exact still planted pose. At the
        // arrival use the exact station (avoid float/end-frame rounding).
        const progress=plan?Math.min(1,u/.96):u,base=flightPoint(route,progress),
          p=plan&&groundLock?groundLock.station:{x:base.x+(station.x-initialWalkDest.x)*progress**3,y:base.y+(station.y-initialWalkDest.y)*progress**3};
        if(last){const dx=p.x-last.x,dy=p.y-last.y,delta=Math.hypot(dx,dy);walkDistance+=delta;if(Math.abs(dx)>.08)face=dx>0?1:-1;
          if(pet==='poke-smiley'&&body){roll+=delta/Math.max(1,size*.49)*180/Math.PI*face;body.style.transform='rotate('+roll+'deg)';}
          else locomotion?.step(walkDistance,size,b.x-p.x);
        }
        if(!last)locomotion?.faceTarget(b.x-p.x);
        last=p;visitor.hidden=false;pose(visitor,p.x,p.y,size);
        if(reachRenderer){
          const spr=visitor.querySelector('.fg-locomotion-sprite');
          // End the last step on the same planted gait raster used at handoff.
          if(groundLock){locomotion.faceTarget(b.x-p.x);spr.style.backgroundPosition=(winnerReachArt[pet].ground*20)+'% 50%';}
          const cell=Math.round(parseFloat(spr.style.backgroundPosition)/20),dir=spr.style.transform.includes('scaleX(-1)')?-1:1;
          reachRenderer.gait(cell,dir);
        }
        if(grip){
          // Two genuinely authored carry poses, never duplicate a separate
          // medal while it is still painted into the penguin's flipper.
          grip.show(4+Math.floor(walkDistance/Math.max(1,size*.39))%2);medal.hidden=true;
        }else{
          medal.hidden=false;
          const carryDir=size>b.size&&Math.abs(b.x-p.x)>.08?Math.sign(b.x-p.x):face;
          if(kangarooCarry||foxCarry){
            const spr=visitor.querySelector('.fg-locomotion-sprite'),cell=Math.round(parseFloat(spr.style.backgroundPosition)/20),dir=spr.style.transform.includes('scaleX(-1)')?-1:1;
            const c=foxCarry?foxWinnerCarry(p,size,dir,cell,medalSize):kangarooWinnerCarry(p,size,dir,cell,medalSize);pose(medal,c.x,c.y,c.size);
          }else{const c=carry(p,size,carryDir);pose(medal,c.x,c.y,medalSize,Math.sin(walkDistance/Math.max(1,size)*Math.PI*2)*7);}
        }
      }
    }else{
      const dir=d.x>b.x?-1:d.x<b.x?1:d.face;
      if(locomotion)locomotion.faceTarget(b.x-d.x);else if(body)body.style.transform='';
      if(kangarooCarry)visitor.querySelector('.fg-locomotion-sprite').style.backgroundPosition='0% 50%';
      if(foxCarry)visitor.querySelector('.fg-locomotion-sprite').style.backgroundPosition=(foxWinnerGroundCell*20)+'% 50%';
      pose(visitor,station.x,station.y,size);visitor.hidden=false;
      if(reachRenderer&&!(stage.phase==='handoff'&&plan))reachRenderer.gait(winnerReachArt[pet].ground,dir);
      if(stage.phase==='handoff'){
        let c=carry(d,size,dir),transfer=reduced?1:ease(u/.56),drawSize=medalSize;
        if(plan&&!grip){
          // Independent localized head/forepaw articulation at the fixed
          // ground station. The load-bearing raster stays in world position;
          // only the authored muzzle/forepaw contact point moves.
          const release=.44,cell=u<.12?0:u<.30?1:u<.54?2:u<.74?3:4;
          reachRenderer.reach(cell,dir);
          const near=ease(Math.min(1,u/release));
          const rel=winnerReachGeometry(pet,size,dir,cell),held=u<release;
          drawSize=Math.min(medalSize,size*.34)+(medalSize-Math.min(medalSize,size*.34))*near;
          c=held?{x:station.x+rel.x-drawSize*.068,y:station.y+rel.y+drawSize*.373}:target;
          transfer=0;medal.hidden=!artReady;
          layer.dataset.winnerReach=held?'hold':'release';
        }else if(grip){
          const release=.18;
          c=specialGripPoint(d,size,dir,1,...specialGripArt.medal);
          // Align the existing receiver-sized award's measured gold region
          // rather than its transparent cell center to the release point.
          const releaseSize=winnerGripMedalReleaseSize(size);
          c={x:c.x-releaseSize*.041,y:c.y-releaseSize*.234};
          transfer=ease((u-release)/(.56-release));
          drawSize=releaseSize+(medalSize-releaseSize)*transfer;
          grip.show(u<release?6:7);medal.hidden=!artReady||u<release;
        }else{
          medal.hidden=!artReady;
          if(kangarooCarry){c=kangarooWinnerCarry(d,size,dir,0,medalSize);drawSize=c.size+(medalSize-c.size)*transfer;}
          if(foxCarry){c=foxWinnerCarry(d,size,dir,foxWinnerGroundCell,medalSize);drawSize=c.size+(medalSize-c.size)*transfer;}
        }
        if(released)pose(medal,target.x,target.y,medalSize);
        else pose(medal,c.x+(target.x-c.x)*transfer,c.y+(target.y-c.y)*transfer,drawSize+(worn-medalSize)*transfer);
        if(u>=.44&&!grip)attachAward((u-.44)/.24,pet,plan,foxCarry,target,medalSize);
        const starAge=(u-.46)/.54;
        stars.forEach((el,i)=>{
          el.hidden=reduced||!artReady||starAge<0||starAge>=1;
          if(el.hidden)return;
          const angle=i*Math.PI*2/stars.length,rad=b.size*(.28+1.03*starAge),ss=b.size*(.18+.06*(i%3));
          const sx=clamp(target.x+Math.cos(angle)*rad,ss/2,view.innerWidth-ss/2);
          const sy=clamp(target.y+Math.sin(angle)*rad+b.size*.22*starAge**2,ss/2,view.innerHeight-ss/2);
          pose(el,sx,sy,ss,i*40+starAge*72);el.style.opacity=String(1-ease(Math.max(0,(starAge-.50)/.50)));
        });
      }else if(stage.phase==='hold'){
        stars.forEach(el=>el.hidden=true);if(grip)grip.show(0);medal.hidden=!artReady;pose(medal,target.x,target.y,worn);holdCaption(station,size);
        if(!grip)attachAward(1,pet,plan,foxCarry,target,medalSize);
      }else{
        // Smoke is 14 independently authored cel images, never a scaled or stretched cloud.
        balloon.hidden=true;if(grip)grip.show(0);medal.hidden=!artReady;pose(medal,target.x,target.y,worn);
        if(!artReady){stop();return;}
        smoke.hidden=false;winnerAtlasFrame(smoke,winnerSmokeFrame(u));const ss=Math.min(size*1.55,view.innerWidth-8,view.innerHeight-8);pose(smoke,clamp(station.x,ss/2+4,view.innerWidth-ss/2-4),clamp(station.y,ss/2+4,view.innerHeight-ss/2-4),ss);
        // Preserve static504 once-only mask; ordinary wait/breathe scale-only
        // receiver uses live measured silhouette alignment on this same RAF.
        if(attachment.liveSmoke){
          clearWinnerSmokeReceiverMask(smoke);
          attachment.liveSmoke=false;
        }
        const orbitWait=pet==='kangaroo'&&!plan&&!released&&frameReceiver?.dataset.pet==='cartoon-orbit'&&winnerSmokeWaitCandidate(frameReceiver);
        const maskEligible=!!plan||!!released?.returned||orbitWait;
        // Only an observed displacement of this same released recipient can rearm.
        if(!released||!attachment.planted)attachment.maskPaused=false;
        if(!plan&&released?.returned&&attachment.maskPaused&&readiness.smokeMask?.status==='invalidated'){
          attachment.maskPaused=false;
          readiness.displacedMask=readiness.smokeMask;
          readiness.smokeMask=null;
        }
        if(orbitWait&&!readiness.smokeMask){
          smokeDynamicState={samples:0,writes:0,orbit:true};
          readiness.smokeMask=winnerSmokeDynamicScaleMask(smoke,frameReceiver,smokeDynamicState);
        }else if(!plan&&released?.returned&&!readiness.smokeMask){
          smokePenguinState={samples:0,writes:0};
          readiness.smokeMask=winnerSmokePenguinStaticMask(smoke,attachment.receiver,smokePenguinState);
        }else if(plan&&!readiness.smokeMask){
          const receiver=anchor?.();
          if(winnerSmokeWantsDynamic(receiver)){
            smokeDynamicState={samples:0,writes:0};
            readiness.smokeMask=winnerSmokeDynamicScaleMask(smoke,receiver,smokeDynamicState);
          }else if(winnerSmokeWantsNod(receiver)){
            readiness.smokeMask=winnerSmokeNodMask(smoke,receiver,smokeNodState);
          }else if(winnerSmokeWantsJump(receiver)){
            readiness.smokeMask=winnerSmokeJumpMask(smoke,receiver,smokeJumpState);
          }else if(winnerSmokeWantsPenguinStatic(receiver)){
            smokePenguinState={samples:0,writes:0};
            readiness.smokeMask=winnerSmokePenguinStaticMask(smoke,receiver,smokePenguinState);
          }else readiness.smokeMask=winnerSmokeReceiverMask(smoke,receiver);
        }else if((plan||smokeDynamicState?.orbit)&&smokeDynamicState&&readiness.smokeMask?.status==='applied'){
          readiness.smokeMask=winnerSmokeDynamicScaleMask(smoke,smokeDynamicState.orbit?frameReceiver:anchor?.(),smokeDynamicState);
        }
        if(plan&&smokeNodState&&readiness.smokeMask?.mode==='dynamic-nod-timeline'&&readiness.smokeMask.status==='applied'&&readiness.smokeMask.samples>0){
          // Initial sample is created above. Subsequent RAFs use exact current transform.
          if(smokeNodState.lastPlanSample===smokeNodState.samples)readiness.smokeMask=winnerSmokeNodMask(smoke,anchor?.(),smokeNodState);
          smokeNodState.lastPlanSample=smokeNodState.samples;
        }
        if(plan&&smokeJumpState&&readiness.smokeMask?.mode==='dynamic-jump-timeline'&&readiness.smokeMask.status==='applied'&&readiness.smokeMask.samples>0){
          if(smokeJumpState.lastPlanSample===smokeJumpState.samples)readiness.smokeMask=winnerSmokeJumpMask(smoke,anchor?.(),smokeJumpState);
          smokeJumpState.lastPlanSample=smokeJumpState.samples;
        }
        if(maskEligible&&smokePenguinState&&readiness.smokeMask?.mode==='static-penguin-contain'&&readiness.smokeMask.status==='applied'&&readiness.smokeMask.samples>0){
          if(smokePenguinState.lastPlanSample===smokePenguinState.samples)readiness.smokeMask=winnerSmokePenguinStaticMask(smoke,anchor?.(),smokePenguinState);
          smokePenguinState.lastPlanSample=smokePenguinState.samples;
        }
        if(!maskEligible&&readiness.smokeMask?.status==='applied'){
          attachment.maskPaused=!!released&&!!attachment.planted&&attachment.invalidated&&
            readiness.smokeMask.mode==='static-penguin-contain'&&smokePenguinState?.image===attachment.image&&
            smokePenguinState.receiver===attachment.receiver;
          clearWinnerSmokeReceiverMask(smoke);smokeNodState?.maskAnimation?.cancel();smokeNodState?.svg.remove();smokeJumpState?.maskAnimation?.cancel();smokeJumpState?.svg.remove();readiness.smokeMask.status='invalidated';
        }
        if(medal._penguinLink&&readiness.smokeMask?.mode!=='static-penguin-contain')winnerPenguinLink(medal,null,false);
        if(readiness.smokeMask?.mode==='static-penguin-contain'){
          const supported=winnerFoxPenguinMedalLayer(medal,pet,!!(maskEligible&&foxCarry&&smokePenguinState),readiness.smokeMask,target,medalSize);
          const same=attachment.samples&&attachment.receiver===smokePenguinState?.receiver&&attachment.image===smokePenguinState?.image;
          if(!same||!medal._penguinLink||medal._penguinLink._fraction!==1)winnerPenguinLink(medal,null,false);
          else winnerPenguinLink(medal,readiness.smokeMask,supported);
        }else if(readiness.smokeMask?.mode==='dynamic-jump-timeline'){
          winnerFoxJumpMedalLayer(medal,pet,!!(plan&&foxCarry&&!smokeDynamicState),readiness.smokeMask,anchor?.(),target,medalSize);
        }else if(readiness.smokeMask?.mode==='dynamic-nod-timeline'){
          winnerFoxActiveMedalLayer(medal,pet,!!(plan&&foxCarry&&!smokeDynamicState),readiness.smokeMask,anchor?.(),target,medalSize);
        }else if(readiness.smokeMask?.mode==='dynamic-scale-only'){
          winnerFoxBreatheMedalLayer(medal,pet,!!(plan&&foxCarry&&smokeDynamicState),readiness.smokeMask,smokeDynamicState?.orbit?frameReceiver:anchor?.(),smokeDynamicState,target,medalSize);
        }else{
        winnerFoxMedalLayer(medal,pet,!!(plan&&foxCarry&&!smokeDynamicState),readiness.smokeMask,target,medalSize);
        }
        // Separate current-frame alpha only. Keep static invalidation and connector suppression.
        if(attachment.maskPaused&&released&&!released.returned&&!plan&&attachment.planted&&
           attachment.invalidated&&foxCarry&&pet==='fox'&&readiness.smokeMask?.status==='invalidated'){
          const live=winnerSmokePenguinStaticMask(smoke,attachment.receiver,{samples:0,writes:0});
          const g=attachment.geometry,b=live.receiver;
          if(live.status==='applied'&&b&&b[1]===g[1]&&b[2]===g[2]&&b[3]===g[3]&&
             Math.abs(b[0]-g[0])<=2&&b[0]!==g[0]&&target===released.award&&
             winnerFoxPenguinMedalLayer(medal,pet,true,live,target,medalSize)){
            attachment.liveSmoke=true;

          }else clearWinnerSmokeReceiverMask(smoke);
        }
        // Reuse the exact body-scale checks only for the decoded local Daisy.
        if(daisy&&winnerSmokeWaitCandidate(b.daisy)){
          daisySmoke??={daisy:true,samples:0,writes:0};
          if(!daisySmoke.failed){
            const result=winnerSmokeDynamicScaleMask(smoke,b.daisy,daisySmoke);
            daisySmoke.failed=result.status!=='applied';
          }
        }else if(daisySmoke&&!daisySmoke.failed){
          clearWinnerSmokeReceiverMask(smoke);
          daisySmoke.failed=true;
        }
        // Cover the visitor before removal. Only the visitor disappears.
        visitor.hidden=u>=.42;
      }
    }
    if(attachment.eye||released?.returned){
      const mask=stage.phase==='smoke'?readiness.smokeMask:
        released?.returned?winnerSmokePenguinStaticMask(attachment.receiver,attachment.receiver,attachment,true):null;
      medalEyelet(medal,attachment,released?.returned,mask,now);
    }
    frame=requestAnimationFrame(tick);
  }
  // Abort cleanly on no decode rather than display fake or distorted movement.
  // The static accessibility path still provides the Winner caption if art is unavailable.
  loadTimer=setTimeout(()=>{if(!stopped&&start===null){reduced=true;setup();}},2000);
  const shared=winnerSharedVisitAssets(pet,reduced);
  const gaitLoad=shared?shared.loaded:(travelGaits[pet]?winnerAssetReady('mascot-art/gait/'+pet+'.webp'):Promise.resolve(pet==='poke-smiley'));
  let atlasDecoded=false;
  const atlasLoad=winnerAssetReady(winnerAtlas);
  atlasLoad.then(ready=>{atlasDecoded=ready;});
  Promise.all([atlasLoad,gaitLoad,specialPenguinGripAssetReady(pet,reduced),
    shared?shared.gaitExact:Promise.resolve(false),shared?shared.reachReady:Promise.resolve(null)])
    .then(([a,g,c,exact,r])=>{

      if(stopped||route)return;
      clearTimeout(loadTimer);artReady=a;gaitReady=g;gripReady=c;
      kangarooReady=pet==='kangaroo'&&exact;foxReady=pet==='fox'&&exact;reachReady=r;
      if(!a||!g)reduced=true;setup();
    });
  return {stop,layer};
}
