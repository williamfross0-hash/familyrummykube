// Add an effect with mascotPokes.register(id, {label, caption, play(scene)}).
// Use scene.after() for timers and attach visuals to scene.layer for cleanup.
// Call scene.holdAndRecover() when the impact motion finishes.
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
  label: 'Squish', order: 3, caption: 'Squished by',
  play(scene) {
    const {visitor, x, y, visitorsize, targets, after} = scene;
    const landing = y - visitorsize * .25;
    scene.move(visitor, x, landing);
    visitor.animate([
      {transform:scene.pose(x, -visitorsize)},
      {transform:scene.pose(x, landing)}
    ], {duration:420, easing:'cubic-bezier(.55,.02,.85,.45)'});
    after(420, () => {
      scene.impact();
      for (const {sprite,cx,cy,size} of targets) {
        sprite.animate([
          {transform:scene.pose(cx,cy)},
          {transform:scene.pose(cx,cy+size*.33)+' scale(1.25,.34)'}
        ], {duration:110, fill:'forwards', easing:'ease-out'});
      }
      after(110, () => scene.holdAndRecover({squished:true}));
    });
  }
});

mascotPokes.register('cannon', {
  label: 'Beep', order: 2, caption: 'Beeped by',
  play(scene) {
    const {x,y,width,height,visitor,targets,after} = scene;
    const direction = x < width/2 ? -1 : 1;
    const cannonX = direction > 0 ? 46 : width-46;
    const cannonY = Math.min(height-40, Math.max(72,y+90));
    const gun = document.createElement('div');
    gun.className = 'poke-cannon';
    gun.innerHTML = '<i class="poke-carriage"></i><i class="poke-barrel"></i><i class="poke-wheel"></i><i class="poke-flash"></i>';
    gun.style.left=cannonX+'px';
    gun.style.top=cannonY+'px';
    gun.style.setProperty('--face',direction);
    scene.layer.prepend(gun);
    visitor.hidden=true;
    after(380, () => {
      gun.classList.add('fired');
      visitor.hidden=false;
      const fromX=cannonX+direction*27, fromY=cannonY-19;
      const arc=Math.min(height*.27,Math.max(52,Math.abs(x-fromX)*.27));
      const frames=Array.from({length:33},(_,i)=>{
        const t=i/32;
        return {offset:t, transform:scene.pose(fromX+(x-fromX)*t,
          fromY+(y-fromY)*t-4*arc*t*(1-t), direction*360*t)};
      });
      scene.move(visitor,x,y);
      visitor.animate(frames,{duration:740});
      after(740, () => {
        gun.remove();
        scene.impact();
        for (const [i,{sprite,cx,cy,size}] of targets.entries()) {
          const exit=direction>0 ? width+size : -size;
          sprite.animate([
            {transform:scene.pose(cx,cy)},
            {offset:.45,transform:scene.pose(cx+(exit-cx)*.5,cy-42-i*12,direction*145)},
            {transform:scene.pose(exit,cy+30+i*12,direction*360)}
          ],{duration:350,fill:'forwards',easing:'ease-out'});
        }
        after(350,scene.holdAndRecover);
      });
    });
  }
});

mascotPokes.register('bump', {
  label:'Boop', order:1, caption:'Booped by',
  stillDuration:4000,
  play(scene) {
    const {visitor,balloon,targets,x,y,width,height,after}=scene;
    const horizontal=Math.max(x,width-x)>=Math.max(y,height-y);
    const limit=horizontal?width:height,center=horizontal?x:y;
    const sign=center<limit/2?1:-1;
    const runUp=Math.min(128,Math.max(48,(sign>0?center:limit-center)-32));
    const offset=distance=>scene.pose(x-(horizontal?sign*distance:0),y-(horizontal?0:sign*distance));
    balloon.hidden=false;
    visitor.animate([{transform:offset(runUp)},{offset:520/850,transform:offset(runUp),easing:'ease-in'},
      {transform:offset(0)}],{duration:850});
    after(850,()=>{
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
    after(4000,scene.stop);
  }
});

// A short visit hides the hosts, keeps the visitor in their seat for five
// seconds, then restores the live badges. Coordinates come from each host.
function registerShortVisit(id,label,caption,choreograph){
  mascotPokes.register(id,{
    label,caption,captionDuration:3000,stillDuration:5000,
    play(scene){
      scene.layer.classList.add('poke-trick-'+id);
      scene.impact();
      choreograph(scene);
      scene.after(3000,()=>scene.balloon.remove());
      scene.after(5000,scene.stop);
    }
  });
}

registerShortVisit('bubble','Bubble','Bubbled away by',scene=>{
  for(const [i,{sprite,cx,cy}] of scene.targets.entries()){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.55,transform:scene.pose(cx+(i%2?20:-20),cy-35,12)},
      {transform:scene.pose(cx,cy-82,-12)+' scale(.1)',opacity:0}
    ],{duration:700,fill:'forwards',easing:'ease-in'});
  }
  scene.visitor.animate([
    {transform:scene.pose(scene.x,scene.y+24)+' scale(.12)'},
    {offset:.7,transform:scene.pose(scene.x,scene.y-5)+' scale(1.08)'},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:480,easing:'ease-out'});
});

registerShortVisit('twirl','Twirl','Spun silly by',scene=>{
  for(const {sprite,cx,cy} of scene.targets){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.5,transform:scene.pose(scene.x,scene.y,210)+' scale(.7)'},
      {transform:scene.pose(scene.x,scene.y,540)+' scale(.03)',opacity:0}
    ],{duration:570,fill:'forwards',easing:'ease-in'});
  }
  scene.visitor.animate([
    {transform:scene.pose(scene.x,scene.y, -280)+' scale(.1)'},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:560,easing:'ease-out'});
});

registerShortVisit('tada','Ta-da','Upstaged by',scene=>{
  for(const {sprite,cx,cy} of scene.targets){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.32,transform:scene.pose(cx,cy-14,-10)},
      {transform:scene.pose(scene.x,scene.y+15,24)+' scale(.04)',opacity:0}
    ],{duration:510,fill:'forwards',easing:'ease-in'});
  }
  scene.visitor.animate([
    {transform:scene.pose(scene.x,scene.y+18)+' scale(.03)',opacity:0},
    {offset:.4,transform:scene.pose(scene.x,scene.y+16)+' scale(.07)',opacity:0},
    {offset:.78,transform:scene.pose(scene.x,scene.y-15,-8)+' scale(1.08)',opacity:1},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:800,easing:'ease-out'});
});

registerShortVisit('ufo','UFO','Beamed up by',scene=>{
  for(const {sprite,cx,cy} of scene.targets){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.35,transform:scene.pose(cx,cy-8,-9)},
      {transform:scene.pose(scene.x,scene.y-25)+' scale(.05)',opacity:0}
    ],{duration:680,fill:'forwards',easing:'ease-in'});
  }
  scene.visitor.animate([
    {transform:scene.pose(scene.x+72,scene.y-32,15),opacity:0},
    {offset:.6,transform:scene.pose(scene.x-6,scene.y-12,-9),opacity:1},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:680,easing:'ease-out'});
});

registerShortVisit('photo','Photo Bomb','Photobombed by',scene=>{
  for(const {sprite,cx,cy} of scene.targets){
    sprite.animate([
      {transform:scene.pose(cx,cy),filter:'grayscale(0)'},
      {offset:.3,transform:scene.pose(cx,cy,-6),filter:'grayscale(1)'},
      {transform:scene.pose(scene.x+45,scene.y+32,25)+' scale(.13)',opacity:0}
    ],{duration:520,fill:'forwards'});
  }
  scene.visitor.animate([
    {transform:scene.pose(scene.x-60,scene.y+40,-22)+' scale(.7)',opacity:0},
    {offset:.75,transform:scene.pose(scene.x+3,scene.y-3,8),opacity:1},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:550,easing:'ease-out'});
});

registerShortVisit('popcorn','Popcorn','Outpopped by',scene=>{
  for(const [i,{sprite,cx,cy}] of scene.targets.entries()){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.4,transform:scene.pose(cx+(i%2?12:-12),cy-26,(i%2?1:-1)*36)},
      {transform:scene.pose(scene.x,scene.y+10)+' scale(.08)',opacity:0}
    ],{duration:630,fill:'forwards'});
  }
  scene.visitor.animate([
    {transform:scene.pose(scene.x,scene.y+12)+' scale(.2)'},
    {offset:.58,transform:scene.pose(scene.x,scene.y-15)+' scale(1.12)'},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:610,easing:'ease-out'});
});

registerShortVisit('yoyo','Yo-yo','Taken for a spin by',scene=>{
  for(const {sprite,cx,cy} of scene.targets){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.48,transform:scene.pose(cx,cy+16,95)+' scale(.8)'},
      {transform:scene.pose(scene.x,scene.y-40,350)+' scale(.1)',opacity:0}
    ],{duration:650,fill:'forwards',easing:'ease-in'});
  }
  scene.visitor.animate([
    {transform:scene.pose(scene.x,scene.y-50, -100),opacity:0},
    {offset:.72,transform:scene.pose(scene.x,scene.y+8,18),opacity:1},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:620,easing:'ease-out'});
});
