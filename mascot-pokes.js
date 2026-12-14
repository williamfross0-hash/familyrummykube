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

mascotPokes.register('drop', {
  label: 'Squish', order: 3, caption: 'Squished by', flightMs:pokeImpactMs, stillDuration:pokeEndMs,
  play(scene) {
    const {visitor, x, y, visitorsize, targets, after} = scene;
    after(pokeEndMs,scene.stop);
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
      for (const {sprite,cx,cy,size} of targets) {
        sprite.animate([
          {transform:scene.pose(cx,cy)},
          {transform:scene.pose(cx,cy+size*.33)+' scale(1.25,.34)'}
        ], {duration:110, fill:'forwards', easing:'ease-out'});
      }

    });
  }
});

mascotPokes.register('cannon', {
  label: 'Beep', order: 2, caption: 'Beeped by', flightMs:pokeImpactMs, stillDuration:pokeEndMs,
  play(scene) {
    const target=scene.targets[0];
    const x=target?.cx??scene.x, y=target?.cy??scene.y;
    const size=target?.size??scene.visitorsize;
    const contact=y-(scene.visitorsize+size)/2;
    scene.move(scene.visitor,x,contact);
    scene.visitor.animate([
      {transform:scene.pose(x,scene.visitorsize/2)},
      {transform:scene.pose(x,contact)}
    ],{duration:pokeImpactMs,easing:'linear'});
    scene.after(pokeImpactMs,()=>{
      scene.impact();
      scene.move(scene.visitor,x,y);
      scene.visitor.animate([{transform:scene.pose(x,contact)},{transform:scene.pose(x,y)}],
        {duration:240,easing:'ease-out'});
      if(target){
        target.sprite.style.transformOrigin='center bottom';
        target.sprite.animate([{transform:scene.pose(x,y)},
          {transform:scene.pose(x,y)+' scale(1.3,.2)'}],{duration:240,fill:'forwards'});
      }
      screenBurst(scene,x,y,'petals');
    });
    scene.after(pokeEndMs,scene.stop);
  }
});

mascotPokes.register('bump', {
  label:'Boop', order:1, caption:'Booped by',
  flightMs:pokeImpactMs, stillDuration:pokeEndMs,
  play(scene) {
    const {visitor,balloon,targets,x,y,width,height,after}=scene;
    const horizontal=Math.max(x,width-x)>=Math.max(y,height-y);
    const limit=horizontal?width:height,center=horizontal?x:y;
    const sign=center<limit/2?1:-1;
    const runUp=Math.min(128,Math.max(48,(sign>0?center:limit-center)-32));
    const offset=distance=>scene.pose(x+(horizontal?sign*distance:0),y+(horizontal?0:sign*distance));

    visitor.animate([{transform:offset(runUp)},
      {transform:offset(0)}],{duration:pokeImpactMs});
    after(pokeImpactMs,()=>{
      scene.impact();
      visitor.animate([{transform:offset(0),opacity:1},{transform:offset(40),opacity:0}],{duration:410,fill:'forwards'});
      const edges=['left','right','top','bottom'];
      for(const {sprite,cx,cy,size} of targets){
        const edge=targets.length===1?(horizontal?(sign>0?'right':'left'):(sign>0?'bottom':'top')):
          edges.splice(Math.floor(Math.random()*edges.length),1)[0];
        const across=edge==='left'||edge==='right',direction=edge==='left'||edge==='top'?-1:1;
        const span=(across?width:height)+size,origin=across?cx:cy;
        const first=(direction>0?span-size-origin:origin)+size/2;
        const bend=targets.length===1?0:(Math.random()-.5)*110;
        const points=[];
        function add(distance,travel){
          const fraction=distance/span,drift=bend*Math.sin(Math.PI*fraction);
          points.push({offset:fraction,transform:scene.pose(cx+(across?travel:drift),cy+(across?drift:travel),direction*1440*fraction)});
        }
        for(const [start,end,wrap] of [[0,first,0],[first,span,span]]){
          for(let i=0;i<=16;i++){const d=start+(end-start)*i/16;add(d,direction*(d-wrap));}
        }
        sprite.animate(points,{duration:1800,easing:'ease-out'});
      }
      after(1800,()=>{
        visitor.remove();for(const {sprite} of targets)sprite.remove();
        document.body.classList.remove('poke-rolling');
      });
    });
    after(pokeEndMs,scene.stop);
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
    kernel.className=({petals:'burst-petal',confetti:'burst-confetti',balls:'burst-ball',popcorn:'burst-kernel'})[material];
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
themedVisit('yoyo','Yo-yo','Taken for a spin by',3,-.85);
