// Add an effect with mascotPokes.register(id, {label, caption, play(scene)}).
// Use scene.after() for timers and attach visuals to scene.layer for cleanup.
// Call scene.holdAndRecover() when the impact motion finishes.
const pokeImpactMs=3000;
const pokeEndMs=pokeImpactMs+2000;
const mascotPokes = (() => {
  const effects = new Map();
  function register(id, effect) {
    if (effects.has(id) || !effect.label || typeof effect.play !== 'function' || !effect.caption) {
      throw new Error('Invalid or duplicate mascot poke: ' + id);
    }
    effects.set(id, effect);
  }
  return {
    register,
    ids: () => [...effects.keys()].sort((a,b)=>(effects.get(a).order??100)-(effects.get(b).order??100)),
    get(id) { return effects.get(id) || effects.get('bump'); }
  };
})();

mascotPokes.register('cannon', {
  label: 'Beep', order: 2, caption: 'Beeped by', flightMs:pokeImpactMs, stillDuration:pokeImpactMs+5000,
  play(scene) {
    const {visitor, x, y, visitorsize, targets, after} = scene;
    const landing = y - visitorsize * .25;
    scene.move(visitor, x, landing);
    const direction=x<scene.width/2?-1:1;
    const gunX=direction>0?46:scene.width-46;
    const gunY=Math.min(scene.height-38,Math.max(65,y+60));
    const gun=document.createElement('div');
    gun.className='poke-cannon';
    gun.innerHTML='<i class="poke-carriage"></i><i class="poke-barrel"></i><i class="poke-wheel"></i><i class="poke-flash"></i>';
    gun.style.left=gunX+'px';gun.style.top=gunY+'px';gun.style.setProperty('--face',direction);
    scene.layer.prepend(gun);
    gun.animate([{translate:(-direction*110)+'px 0'},{translate:'0 0'}],{duration:700,easing:'ease-out'});
    gun.querySelector('.poke-wheel').animate([{rotate:(-direction*300)+'deg'},{rotate:'0deg'}],{duration:700,easing:'ease-out'});
    visitor.hidden=true;
    after(700,()=>{
      visitor.hidden=false;gun.classList.add('fired');
      screenBurst(scene,gunX+direction*27,gunY-19,'confetti');
      visitor.animate(Array.from({length:41},(_,i)=>{
        const t=i/40;
        const fromX=gunX+direction*27,fromY=gunY-19;
        return {transform:scene.pose(fromX+(x-fromX)*Math.sin(t*Math.PI/2),
          fromY+(landing-fromY)*t-Math.min(scene.height*.35,220)*4*t*(1-t))};
      }),{duration:pokeImpactMs-700});
    });
    after(pokeImpactMs, () => {
      gun.remove();
      scene.impact();
      for (const [i,{sprite,cx,cy,size}] of targets.entries()) {
        const edges=[[-size,cy],[scene.width+size,cy],[cx,-size],[cx,scene.height+size]];
        const away=direction>0?[1,2,3,0]:[0,3,2,1];
        const [ex,ey]=edges[away[i%4]];
        sprite.animate([{transform:scene.pose(cx,cy)},{transform:scene.pose(ex,ey,direction*(720+i*90))}],
          {duration:750,fill:'forwards',easing:'ease-in'});
      }
      scene.holdAndRecover();
    });
  }
});

const quickApproachMs=2000, quickEndMs=quickApproachMs+2000;

mascotPokes.register('drop', {
  label: 'Squish', order: 3, caption: 'Squished by', flightMs:quickApproachMs, stillDuration:quickEndMs,
  play(scene) {
    const target=scene.targets[0];
    const x=target?.cx??scene.x, y=target?.cy??scene.y;
    const size=target?.size??scene.visitorsize;
    const contact=y-(scene.visitorsize+size)/2;
    scene.move(scene.visitor,x,contact);
    scene.visitor.animate([
      {transform:scene.pose(x,scene.visitorsize/2)},
      {transform:scene.pose(x,contact)}
    ],{duration:quickApproachMs,easing:'linear'});
    scene.after(quickApproachMs,()=>{
      scene.impact();
      scene.move(scene.visitor,x,y);
      scene.visitor.animate([{transform:scene.pose(x,contact)},{transform:scene.pose(x,y)}],
        {duration:240,easing:'ease-out'});
      for(const {sprite,cx,cy} of scene.targets){
        sprite.style.transformOrigin='center bottom';
        sprite.animate([{transform:scene.pose(cx,cy)},
          {transform:scene.pose(cx,cy)+' scale(1.3,.2)'}],{duration:240,fill:'forwards'});
      }
      screenBurst(scene,x,y,'petals');
    });
    scene.after(quickEndMs,scene.stop);
  }
});

mascotPokes.register('bump', {
  label:'Boop', order:1, caption:'Booped by',
  flightMs:quickApproachMs, stillDuration:quickEndMs,
  play(scene) {
    const {visitor,width,after}=scene;
    const target=scene.targets[0];
    const x=target?.cx??scene.x, y=target?.cy??scene.y;
    const fromLeft=x<=width/2;
    const direction=fromLeft?1:-1;
    const edge=fromLeft?0:width;
    const pose=(cx,angle=0)=>scene.pose(cx,y,angle);
    scene.move(visitor,x,y);
    visitor.animate([{transform:pose(edge)},{transform:pose(x)}],{duration:quickApproachMs});
    after(quickApproachMs,()=>{
      scene.impact();
      if(!target)return;
      const exit=fromLeft?width+target.size:-target.size;
      target.sprite.animate([{transform:pose(x)},{transform:pose(exit,direction*720)}],
        {duration:1000,fill:'forwards'});
    });
    after(quickApproachMs+1000,()=>{

      if(target){
        const entry=fromLeft?-target.size:width+target.size;
        target.sprite.animate([{transform:pose(entry,-direction*360)},{transform:pose(x)}],
          {duration:1000,fill:'forwards',easing:'ease-out'});
      }
      visitor.animate([{opacity:1},{offset:.72,opacity:1},{opacity:0}],
        {duration:1000,fill:'forwards'});
    });
    after(quickEndMs,scene.stop);
  }
});

// Sample a curved flight, then time each segment by its length so the
// visitor keeps an even pace through the bends on either screen shape.
function approach(scene, x, y, seatY, waves, bend, twirl) {
  const {width:w,height:h,visitorsize:size}=scene;
  const distances=[x,w-x,seatY,h-seatY];
  const edge=distances.indexOf(Math.max(...distances));
  const startX=[0,w,w*.5,w*.5][edge], startY=[h*.5,h*.5,0,h][edge];
  const above=Math.max(size*.5,y-Math.min(h*.21,120));
  const inset=v=>Math.max(.12,Math.min(.88,v));
  const controlX=w*inset(.5+bend*.28), controlY=h*inset(.48-bend*.28);
  const frames=[];
  let length=0, lastX=startX,lastY=startY;
  for(let i=0;i<=120;i++){
    const t=i/120, u=1-t;
    const sweep=Math.sin(Math.PI*t)**2*Math.sin(waves*Math.PI*t)*bend;
    const px=u**3*startX+3*u*u*t*controlX+3*u*t*t*x+t**3*x+
      sweep*Math.min(w*.12,82)*(edge<2?.25:1);
    const py=u**3*startY+3*u*u*t*controlY+3*u*t*t*above+t**3*y+
      sweep*Math.min(h*.12,78)*(edge<2?1:.25);
    length+=Math.hypot(px-lastX,py-lastY);
    frames.push({offset:length,transform:scene.pose(px,py,12*sweep)});
    lastX=px;lastY=py;
  }
  for(const frame of frames){
    frame.offset/=length;
    if(twirl)frame.transform+=' rotate('+(720*frame.offset)+'deg)';
  }
  return frames;
}

function screenBurst(scene, x, y, material) {
  const petals=material==='petals';
  // Spread the burst across the viewport even when the seat is near a corner.
  const columns=8, rows=6;
  const batch=document.createDocumentFragment();
  for(let i=0;i<columns*rows;i++){
    const kernel=document.createElement('i');
    kernel.className=({petals:'burst-petal',confetti:'burst-confetti',balls:'burst-ball',water:'burst-water',popcorn:'burst-kernel'})[material];
    if(material==='balls')kernel.style.setProperty('--hue',String(i*137.5%360));
    if(material==='confetti')kernel.style.filter='hue-rotate('+(i*47%360)+'deg)';
    kernel.setAttribute('aria-hidden','true');
    kernel.style.left=x+'px';
    kernel.style.top=y+'px';
    kernel.style.width=(material==='balls'?5+Math.random()*7:10+Math.random()*12)+'px';
    const dx=(i%columns+.15+.7*Math.random())*scene.width/columns-x;
    const dy=(Math.floor(i/columns)+.15+.7*Math.random())*scene.height/rows-y;
    const loft=scene.height*(.08+.2*Math.random());
    const spin=(Math.random()-.5)*600;
    const frames=Array.from({length:25},(_,j)=>{
      const t=j/24;
      const drift=petals?20*Math.sin(3*Math.PI*t+i)*Math.sin(Math.PI*t):0;
      return {transform:'translate('+(dx*t+drift)+'px,'+(dy*t-4*loft*t*(1-t))+'px) rotate('+(material==='balls'?0:spin*t)+'deg)',
        opacity:Math.min(1,(1-t)*8)};
    });
    batch.append(kernel);
    kernel.animate(frames,{duration:1400+Math.random()*240,delay:Math.random()*70,fill:'both'});
  }
  scene.layer.prepend(batch);
}

function themedVisit(id,label,caption,waves,bend) {
  const flightMs=pokeImpactMs, totalMs=pokeEndMs;
  mascotPokes.register(id,{label,caption,stillDuration:totalMs,flightMs,
    play(scene){
      const target=scene.targets[0];
      const x=target?.cx??scene.x, y=target?.cy??scene.y;
      const size=target?.size??scene.visitorsize;
      const contact=y-(size+scene.visitorsize)/2;
      scene.layer.classList.add('poke-trick-'+id);
      scene.visitor.classList.add('poke-prop');
      scene.move(scene.visitor,x,contact);
      scene.visitor.animate(approach(scene,x,contact,y,waves,bend,id==='twirl'),{duration:flightMs});
      scene.after(flightMs,()=>{
        scene.impact();
        scene.visitor.classList.remove('poke-prop');
        scene.move(scene.visitor,x,y);
        scene.visitor.animate([{transform:scene.pose(x,contact)},{transform:scene.pose(x,y)}],
          {duration:240,easing:'ease-out'});
        if(!target)return;
        const {sprite}=target;
        if(id==='tada')screenBurst(scene,x,y,'balls');
        if(id==='popcorn'){
          sprite.style.transformOrigin='center bottom';
          sprite.animate([{transform:scene.pose(x,y)},
            {transform:scene.pose(x,y)+' scale(1.35,.18)'}],{duration:240,fill:'forwards'});
          scene.after(240,()=>{sprite.hidden=true;screenBurst(scene,x,y,'popcorn');});
          return;
        }
        sprite.classList.add('poke-prop','trapped');
        sprite.style.transformOrigin='center bottom';
        const side=x<scene.width/2?1:-1;
        sprite.animate([
          {transform:scene.pose(x,y)},
          {offset:.12,transform:scene.pose(x,y)+' scale(1.25,.28)'},
          {offset:.3,transform:scene.pose(x+side*size,y-size*.8)+' scale(1,1)'},
          {offset:.68,transform:scene.pose(x+side*scene.width*.20,y*.50,10*bend)},
          {transform:scene.pose(x+side*scene.width*.32,-size*2,16*bend)}
        ],{duration:1900,fill:'forwards',easing:'linear'});
      });
      scene.after(totalMs,scene.stop);
    }
  });
}
themedVisit('bubble','Bubble','Bubbled away by',1,.9);
themedVisit('twirl','Twirl','Spun silly by',2,-.9);
themedVisit('tada','Ta-da','Upstaged by',1,-.65);
themedVisit('ufo','UFO','Flattened by',2,.85);
themedVisit('photo','Photo Bomb','Photobombed by',1.5,.55);
themedVisit('popcorn','Popcorn','Outpopped by',3,.7);
const yoYoDropMs=2500;
mascotPokes.register('yoyo',{
  label:'Yo-yo',caption:'Taken for a spin by',flightMs:yoYoDropMs,stillDuration:yoYoDropMs+2000,
  play(scene){
    const target=scene.targets[0];
    const x=target?.cx??scene.x, y=target?.cy??scene.y;
    const contact=y-((target?.size??scene.visitorsize)+scene.visitorsize)/2;
    scene.layer.classList.add('poke-trick-yoyo');
    scene.visitor.classList.add('poke-prop');
    scene.move(scene.visitor,x,contact);
    scene.visitor.animate([
      {transform:scene.pose(x,-scene.visitorsize/2)},
      {transform:scene.pose(x,contact)}
    ],{duration:yoYoDropMs,easing:'cubic-bezier(.3,.22,.7,.64)'});
    scene.after(yoYoDropMs,()=>{
      scene.impact();
      if(target)target.sprite.hidden=true;
      scene.visitor.classList.remove('poke-prop');
      scene.move(scene.visitor,x,y);
      screenBurst(scene,x,y,'water');
    });
    scene.after(yoYoDropMs+2000,scene.stop);
  }
});

mascotPokes.register('lightning', {
  label:'Lightning Bolt', caption:'Zapped by', flightMs:pokeImpactMs, stillDuration:pokeEndMs,
  play(scene) {
    const {visitor,visitorsize,layer,after}=scene;
    const target=scene.targets[0];
    const x=target?.cx??scene.x, y=target?.cy??scene.y, size=target?.size??visitorsize;
    const side=x<scene.width/2?1:-1;
    const from=Math.max(visitorsize/2,Math.min(scene.width-visitorsize/2,
      x+side*(size/2+visitorsize*.95)));
    const launch=from-side*visitorsize*.30;
    const boltY=y-visitorsize*.10;
    const castMs=500;
    scene.move(visitor,from,y);
    visitor.animate([
      {transform:scene.pose(from,y)+' scale(.72)',opacity:0},
      {offset:.24,transform:scene.pose(from,y),opacity:1},
      {offset:.77,transform:scene.pose(from,y)},
      {offset:.91,transform:scene.pose(from+side*visitorsize*.1,y,side*12)},
      {transform:scene.pose(from-side*visitorsize*.12,y,-side*14)}
    ],{duration:pokeImpactMs-castMs,fill:'backwards'});

    function graphic(left,top,width,height,viewBox,art) {
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox',viewBox);
      svg.setAttribute('preserveAspectRatio','none');
      svg.setAttribute('aria-hidden','true');
      Object.assign(svg.style,{position:'absolute',left:left+'px',top:top+'px',
        width:width+'px',height:height+'px',overflow:'visible',pointerEvents:'none',zIndex:'2'});
      svg.innerHTML=art;
      layer.append(svg);
      return svg;
    }
    after(pokeImpactMs-castMs,()=>{
      const h=Math.max(12,size*.47);
      const bolt=graphic(Math.min(launch,x),boltY-h/2,Math.max(1,Math.abs(launch-x)),h,'0 0 100 30',
        '<g fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 2px #62aaff)"><path stroke="#e8faff" stroke-width="1.8" d="M0 16 10 12 17 15 24 9 31 13 44 7 40 14 54 12 60 17 66 12 76 16 82 12 90 15 100 14"/><path stroke="#b9d9ff" stroke-width=".75" d="m17 15 7 5 7-1 9 6m14-13 5-6 5 1 7-5m5 14 5 4 5-1 6 4"/></g>');
      bolt.style.transformOrigin=launch<x?'left center':'right center';
      bolt.firstElementChild.setAttribute('transform',launch<x?'translate(0)':'translate(100 0) scale(-1 1)');
      bolt.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
        {duration:castMs,easing:'ease-in',fill:'both'});
      after(castMs+90,()=>bolt.remove());
    });
    after(pokeImpactMs,()=>{
      scene.impact();
      const w=Math.max(26,size*1.25),h=w*1.18;
      const flames=document.createElement('i');
      flames.className='poke-fire';
      Object.assign(flames.style,{left:(x-w/2)+'px',top:(y+size*.50-h)+'px',width:w+'px',height:h+'px'});
      layer.append(flames);
      flames.style.transformOrigin='center bottom';
      flames.animate([{opacity:0,transform:'scale(.55,.35)'},{offset:.28,opacity:1,transform:'scale(1,1.05)'},
        {offset:.52,opacity:1,transform:'scale(.9,1.12) skewX(-5deg)'},
        {offset:.76,opacity:.85,transform:'scale(.82,.84) skewX(5deg)'},
        {opacity:0,transform:'translateY(-18%) scale(.5,.6)'}],{duration:520,fill:'both'});
      target?.sprite.animate([{opacity:1},{offset:.45,opacity:1},{opacity:0}],
        {duration:240,fill:'forwards'});
      after(240,()=>{
        if(target)target.sprite.hidden=true;
        scene.move(visitor,x,y);
        visitor.animate([{transform:scene.pose(from,y)},{transform:scene.pose(x,y)}],
          {duration:280,easing:'ease-out'});
      });
      after(520,()=>flames.remove());
    });
    after(pokeEndMs,scene.stop);
  }
});

mascotPokes.register('gem-grenade', {
  label:'Gem Grenade', caption:'Bedazzled by', flightMs:pokeImpactMs, stillDuration:pokeEndMs,
  play(scene) {
    const {visitor,visitorsize,layer,after}=scene;
    const target=scene.targets[0];
    const x=target?.cx??scene.x, y=target?.cy??scene.y, size=target?.size??visitorsize;
    const side=x<scene.width/2?1:-1;
    const from=Math.max(visitorsize/2,Math.min(scene.width-visitorsize/2,x+side*(size*.6+visitorsize)));
    const flight=700, throwAt=pokeImpactMs-flight;
    const arc=Math.max(0,Math.min(76,y-visitorsize*.35-8));
    const grenade=document.createElement('span');
    grenade.className='poke-grenade';
    grenade.setAttribute('aria-hidden','true');
    const diameter=Math.max(22,Math.min(42,visitorsize*.5));
    Object.assign(grenade.style,{position:'absolute',left:'0',top:'0',width:diameter+'px',height:diameter+'px',zIndex:'2',pointerEvents:'none',display:'none'});
    layer.append(grenade);

    const shards=[];
    for(let i=0;i<24;i++){
      const gem=document.createElement('i');
      const edge=Math.max(13,Math.min(35,size*(.31+.25*Math.random())));
      gem.setAttribute('aria-hidden','true');
      Object.assign(gem.style,{position:'absolute',left:x+'px',top:y+'px',width:edge+'px',height:edge+'px',
        opacity:0,pointerEvents:'none',zIndex:'2',backgroundImage:'url("mascot-art/poke-gemstones.webp")',
        backgroundSize:'800% 100%',backgroundPosition:(i%8)*100/7+'% center',backgroundRepeat:'no-repeat',
        filter:'drop-shadow(0 2px 2px rgba(0,0,0,.42))'});
      shards.push({gem,edge});layer.append(gem);
    }
    scene.move(visitor,from,y);
    visitor.animate([{opacity:0,transform:scene.pose(from,y)+' scale(.8)'},
      {offset:.22,opacity:1,transform:scene.pose(from,y)},
      {offset:.76,transform:scene.pose(from,y)},
      {offset:.91,transform:scene.pose(from+side*visitorsize*.10,y,side*13)},
      {transform:scene.pose(from-side*visitorsize*.13,y,-side*16)}],{duration:throwAt});
    after(throwAt,()=>{
      grenade.style.display='block';
      const hand=from-side*visitorsize*.3;
      const frames=Array.from({length:31},(_,i)=>{
        const t=i/30;
        return {transform:scene.pose(hand+(x-hand)*t,y-visitorsize*.2*(1-t)-4*arc*t*(1-t),side*330*t)};
      });
      grenade.animate(frames,{duration:flight,fill:'both'});
    });
    after(pokeImpactMs,()=>{
      scene.impact();grenade.remove();
      if(target)target.sprite.hidden=true;
      for(const [i,{gem,edge}] of shards.entries()){
        const angle=(i+Math.random()*.6)*Math.PI*2/shards.length;
        const radius=Math.min(scene.width*.32,scene.height*.29)*( .42+.58*Math.random());
        const dx=Math.max(edge/2-x,Math.min(scene.width-edge/2-x,Math.cos(angle)*radius));
        const dy=Math.max(edge/2-y,Math.min(scene.height-edge/2-y,Math.sin(angle)*radius+radius*.29));
        const loft=Math.min(Math.max(0,y-edge/2),radius*(.35+Math.random()*.45));
        const spin=(Math.random()-.5)*380;
        const frames=Array.from({length:25},(_,j)=>{
          const t=j/24;
          return {opacity:Math.min(1,(1-t)*5),transform:scene.pose(dx*t,dy*t-4*loft*t*(1-t),spin*t)+' scale('+(.42+.58*Math.min(1,t*5))+')'};
        });
        gem.animate(frames,{duration:1000+Math.random()*500,fill:'both'});
      }
      after(180,()=>{
        scene.move(visitor,x,y);
        visitor.animate([{transform:scene.pose(from,y)},{transform:scene.pose(x,y)}],{duration:300,easing:'ease-out'});
      });
    });
    after(pokeEndMs,scene.stop);
  }
});
