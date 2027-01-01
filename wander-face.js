/* Viewer-local animation only. This code only accepts already painted faces. */
(function(root){
  'use strict';
  const speeds={walk:.12,swim:.19,fly:.28,hop:.16,float:.12,glide:.22,roll:.15};
  const lanes=[.24,.5,.76];
  const rim=.30;
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const blend=(x)=>x*x*(3-2*x);
  const keyOf=card=>card.deck??card.art?.deck;
  function handoffWidth(from,to,progress,radius){
    if(!from||!to)return from||to||0;
    const t=blend(clamp(.5+progress/(2*radius),0,1));
    return from+(to-from)*t;
  }

  function hash(key) {
    let h=2166136261;
    for(const ch of key) h=Math.imul(h^ch.charCodeAt(0),16777619);
    return h>>>0;
  }
  // Wheel radii were measured in the authoring tile. Match wheel spin
  // to its actual travel scale instead of the former fixed render size.
  function portraitScale(art,width,height,cardWidth,fit){
    if(!art.reference||!width||!height||!cardWidth)return art.scale;
    const [coverageX,coverageY,aspect,tileCoverage]=art.reference;
    if(fit==='contain'){
      width=Math.min(width,height*aspect);
      height=width/aspect;
    }
    return Math.max(width*coverageX,height*coverageY)/(tileCoverage*cardWidth);
  }
  function rollingFrame(distance,art,scale=art.scale??.42){
    const circumference=2*Math.PI*(art.wheelRadius/256)*scale;
    const cycles=distance/circumference;
    return Math.floor((cycles-Math.floor(cycles))*art.durations.length);
  }
  function newWorld(seed){
    let randomState=seed>>>0;
    const cards=new Map(),actors=new Map();
    function random(){
      randomState=(Math.imul(randomState,1664525)+1013904223)>>>0;
      return randomState/4294967296;
    }
    function choose(list){return list[Math.floor(random()*list.length)];}
    function occupancy(id,lane,except){
      let count=cards.get(id)?.resident&&lane===.5?1:0;
      for(const actor of actors.values()){
        if(actor===except)continue;
        if((actor.card===id&&actor.lane===lane)||(actor.next===id&&actor.nextLane===lane))count++;
      }
      return count;
    }
    function plan(a){
      const options=[...cards.values()].filter(c=>c.id!==a.card&&keyOf(c)===a.deck).map(c=>c.id);
      if(!options.length){a.next=null;return;}
      const room=options.filter(id=>lanes.some(y=>!occupancy(id,y,a)));
      const straight=a.art.mode==='roll'?options.filter(id=>!occupancy(id,a.lane,a)):[];
      if(straight.length){a.next=choose(straight);a.nextLane=a.lane;return;}
      a.next=choose(room.length?room:options);
      a.nextLane=choose(lanes.filter(y=>occupancy(a.next,y,a)===Math.min(...lanes.map(z=>occupancy(a.next,z,a)))));
    }
    function setCards(list,now){
      cards.clear();
      for(const item of list)cards.set(item.id,item);
      for(const [key,a] of actors){
        if(cards.get(key)?.art?.asset!==a.art.asset){actors.delete(key);continue;}
        if(!cards.has(a.card)){a.card=key;a.previous=null;a.lane=choose(lanes);a.started=now;plan(a);}
        if(a.next&&!cards.has(a.next))plan(a);
        if(a.previous&&!cards.has(a.previous))a.previous=null;
      }
      for(const [id,card] of cards){
        const {art}=card;
        if(!art||actors.has(id))continue;
        const duration=1000/(speeds[art.mode]||speeds.glide)*(.92+.16*random());
        const a={id,art,deck:keyOf(card),card:id,previous:null,next:null,dir:random()<.5?-1:1,
          lane:choose(lanes),distance:0,duration,started:now-duration*(.13+.63*random()),born:now,phase:random()*1790};
        actors.set(id,a);
        plan(a);
      }
      for(const a of actors.values())if(!a.next&&cards.size>1)plan(a);
    }
    function frame(now,sizes=new Map()){
      const output=[];
      if(cards.size<2)return output;
      for(const a of actors.values()){
        if(!a.next)continue;
        let skipped=0;
        while(a.next&&now-a.started>=a.duration&&skipped++<64){
          a.started+=a.duration;
          a.distance+=1;
          a.previous=a.card;
          a.card=a.next;
          a.lane=a.nextLane;
          plan(a);
        }
        if(skipped>64)a.started=now-(now-a.started)%a.duration;
        const p=Math.max(0,Math.min(1,(now-a.started)/a.duration));
        if(!a.next)continue;
        const u=blend(clamp((p-.34)/.53,0,1));
        const y=a.lane+((a.nextLane??a.lane)-a.lane)*u;
        const bob=p<rim||p>1-rim?0:Math.sin((p-rim)*Math.PI/(1-2*rim))*Math.sin((now+a.phase)/420);
        const height=a.art.mode==='float'?.031:a.art.mode==='fly'||a.art.mode==='swim'?.019:.007;
        const x=a.dir>0?p:1-p;
        const time=Math.max(0,now-a.born)+a.phase;
        // Keep the planted preparation and compressed landing at ground level.
        // Only the authored airborne poses travel along the flight arc.
        const spring=Math.max(0,Math.min(1,(time%580-135)/325));
        const uplift=a.art.mode==='hop'?.055*4*spring*(1-spring):0;
        const current=sizes.get(a.card),previous=sizes.get(a.previous),next=sizes.get(a.next);
        const scale=sizes.get(a.id)?.scale??a.art.scale;
        const multiplier=scale/a.art.scale||1;
        const span=(a.art.span??.4)*multiplier;
        // The wider edge can still show a clip when the narrower edge no
        // longer does. Both poses use one interpolated physical scale.
        const radius=(other)=>a.art.span?Math.min(.499,Math.max(rim,
          span/2*Math.max(1,(other?.width||1)/(current?.width||1),(current?.width||1)/(other?.width||1)))):rim;
        const exit=radius(next),enter=radius(previous);
        let width=current?.width||0,other=null;
        if(p>1-exit){width=handoffWidth(width,next?.width,p-1,exit);other=next;}
        else if(p<enter&&a.previous){width=handoffWidth(previous?.width,width,p,enter);other=previous;}
        const margin=a.art.height?Math.min(.49,width*a.art.height*multiplier/(2*Math.min(current?.height||Infinity,other?.height||Infinity))):0;
        const mid=clamp(y+bob*height-uplift,margin,1-margin);
        const bridging=p>1-exit||(p<enter&&Boolean(a.previous));
        const add=(id,gx)=>{if(id)output.push({id,key:a.id,x:gx,y:mid,dir:a.dir,time,distance:a.distance+p,art:a.art,width,scale,span,margin,bridging});};
        add(a.card,x);
        if(p>1-exit)add(a.next,x-a.dir);
        if(p<enter)add(a.previous,x+a.dir);
      }
      const separation=new Map(),byCard=new Map();
      for(const actor of output){
        if(!byCard.has(actor.id))byCard.set(actor.id,[]);
        byCard.get(actor.id).push(actor);
      }
      for(const occupants of byCard.values())for(let i=0;i<occupants.length;i++)for(let j=i+1;j<occupants.length;j++){
        const a=occupants[i],b=occupants[j];
        if(a.key===b.key||a.bridging||b.bridging)continue;
        // Yield gradually in the interior. During a transfer, both clipped
        // copies keep one matching vertical position.
        const seam=Math.max(rim,a.span/2,b.span/2);
        const away=Math.max(0,Math.min(1,(Math.min(a.x,b.x,1-a.x,1-b.x)-seam)/.13));
        const across=Math.max(0,1-Math.abs(a.x-b.x)/((a.span+b.span)/2));
        const beside=Math.max(0,1-Math.abs(a.y-b.y)/Math.max(.20,a.margin+b.margin));
        const d=away*across*beside*.126;
        const side=a.y===b.y?a.key<b.key?-1:1:Math.sign(a.y-b.y);
        separation.set(a,(separation.get(a)||0)+d*side);
        separation.set(b,(separation.get(b)||0)-d*side);
      }
      for(const [a,offset] of separation)a.y=clamp(a.y+offset,Math.max(.17,a.margin),Math.min(.83,1-a.margin));
      return output;
    }
    return {setCards,frame};
  }
  if(typeof module==='object'&&module.exports){module.exports={newWorld,hash,rollingFrame,handoffWidth,portraitScale};return;}

  const library=new Map(root.FGWanderFaceArt.map(a=>[a.deck+'/'+a.rank,a]));
  const decks=new Set(root.FGWanderFaceArt.map(a=>a.deck));
  const sourceOf=card=>card.querySelector('.fg-koi-actor,.insect-track,.bird-flight,img.rank-creature,canvas.rank-creature');
  const physicalBack='.back,.face-down,.card-back,.table-seat-card,.table-pile-back,[data-table-back],[data-face-down=true],[data-revealed=false]';
  const allowedRoot='#screen-game,#screen-solitaire,#design-preview';
  const reduced=root.matchMedia('(prefers-reduced-motion: reduce)');
  const records=new Map(),atlasCache=new Map(),observed=new WeakSet();
  const world=newWorld(hash(String(Date.now())));
  let stateDirty=true,frameId=0,scope='',hasActors=false;
  const previousPaint=paintFace;
  paintFace=function(card,item){
    // A freshly faced card is the only source of rank-art identity.
    const old=records.get(card);
    if(old)remove(old);
    const result=previousPaint.apply(this,arguments);
    const deck=item?.id,{rank,suit}=card.dataset;
    if(decks.has(deck)&&/^(A|[2-9]|10|J|Q|K)$/.test(rank)&&'♣♦♥♠'.includes(suit||'!')&&!card.matches(physicalBack)){
      const source=sourceOf(card);
      const art=source?library.get(deck+'/'+rank):null;
      records.set(card,{card,source,deck,art,rank,suit,visible:false});
      stateDirty=true;wake();
    }
    return result;
  };

  function clearPaint(r){
    if(!r.canvas)return;
    r.canvas.remove();r.canvas=null;
    if(r.art)r.source?.classList.remove('fg-wander-muted');
    r.card.classList.remove('fg-wander-card','fg-wander-anchor');
    root.FGFrameMotion?.refreshVisibility();
  }
  function remove(r){
    clearPaint(r);
    records.delete(r.card);
    if(observed.has(r.card)){io?.unobserve(r.card);resize?.unobserve(r.card);observed.delete(r.card);}
    stateDirty=true;
  }
  function valid(r){
    const {card,rank}=r;
    if(!card.isConnected||card.matches(physicalBack))return null;
    const table=card.closest(allowedRoot);
    if(!table||card.closest('[hidden],[aria-hidden=true],[inert],.hidden')||rank!==card.dataset.rank||r.suit!==card.dataset.suit)return null;
    const c=root.getComputedStyle(card);
    if(c.visibility!=='visible'||c.display==='none'||!card.offsetWidth||!card.offsetHeight)return null;
    return table;
  }
  const topModal=()=>[...document.querySelectorAll('dialog:modal')].at(-1);
  function visibleCards(cards){
    if(cards.length<2||document.hidden||reduced.matches)return [];
    const visible=cards.filter(r=>r.visible&&r.table&&!r.card.matches(physicalBack));
    if(!visible.length)return visible;
    // The same overlays apply to the whole synchronous paint pass.
    const modal=topModal();
    if(modal)return visible.filter(r=>modal.contains(r.card));
    const shop=document.getElementById('modal-shop');
    return !shop||shop.hidden||shop.classList.contains('hidden')||!shop.offsetWidth?visible:[];
  }
  function keepAtlas(art){
    let item=atlasCache.get(art.asset);
    if(item){item.touched=performance.now();return item;}
    const img=new Image();
    const frames=art.durations.reduce((times,ms)=>[...times,times.at(-1)+ms],[0]);
    item={img,frames,touched:performance.now(),ready:false,failed:false};
    atlasCache.set(art.asset,item);
    img.onload=()=>{item.ready=img.naturalWidth===576&&img.naturalHeight===96*Math.ceil(art.durations.length/6);wake();};
    img.onerror=()=>{item.failed=true;};
    img.src='wander-art/'+art.asset+'.webp?v=1';
    if(art.stationary){
      const still=new Image();
      item.still=still;
      still.onload=wake;
      still.src='wander-art/'+art.stationary+'.webp?v=1';
    }
    return item;
  }
  function draw(r,items,now){
    const origin=r.activeSource?keepAtlas(r.art):null;
    if(origin&&!origin.ready){clearPaint(r);return;}
    if(!origin&&!items.some(a=>keepAtlas(a.art).ready)){clearPaint(r);return;}
    if(!r.canvas){
      r.canvas=document.createElement('canvas');r.canvas.className='fg-wander-surface';
      r.canvas.setAttribute('aria-hidden','true');
      r.card.classList.add('fg-wander-card');
      if(root.getComputedStyle(r.card).position==='static')r.card.classList.add('fg-wander-anchor');
      r.card.append(r.canvas);
      if(origin)r.source.classList.add('fg-wander-muted');
      root.FGFrameMotion?.refreshVisibility();
    }
    const c=r.canvas,scale=Math.min(2,root.devicePixelRatio||1);
    const w=Math.max(1,Math.round(c.clientWidth*scale)),h=Math.max(1,Math.round(c.clientHeight*scale));
    if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
    const context=c.getContext('2d');if(!context)return;
    context.clearRect(0,0,w,h);
    const canvasWidth=c.getBoundingClientRect().width;
    if(!canvasWidth)return;
    if(origin?.still?.naturalWidth){
      const size=Math.min(w*.82,h*.65);
      context.drawImage(origin.still,(w-size)/2,h*.81-size,size,size);
    }
    for(const a of items){
      const atlas=keepAtlas(a.art);
      if(!atlas.ready)continue;
      const t=(a.time*(r.table.id==='design-preview'&&a.art.mode!=='hop'?.72:1))%atlas.frames.at(-1);
      let i=0;
      const rolling=a.art.mode==='roll';
      if(rolling)i=rollingFrame(a.distance,a.art,a.scale);
      else while(atlas.frames[i+1]<=t)i++;
      const drawSize=a.width*a.scale*w/canvasWidth;
      context.save();
      context.translate(a.x*w,a.y*h);
      if(a.dir<0)context.scale(-1,1);
      context.drawImage(atlas.img,(i%6)*96,Math.floor(i/6)*96,96,96,-drawSize/2,-drawSize/2,drawSize,drawSize);
      context.restore();
    }
  }
  const io=typeof IntersectionObserver==='function'?new IntersectionObserver(rows=>{
    for(const e of rows){
      const r=records.get(e.target);
      if(r){r.visible=e.isIntersecting&&e.intersectionRatio>0;if(!r.visible)clearPaint(r);}
    }
    wake();
  }):null;
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(markDirty):null;
  function refresh(now){
    const groups=new Map(),order=new Map();
    for(const [card,r] of records){
      r.table=valid(r);
      if(!r.table){
        clearPaint(r);
        if(!card.isConnected||card.matches(physicalBack)||r.rank!==card.dataset.rank||r.suit!==card.dataset.suit)remove(r);
        continue;
      }
      if(!observed.has(card)){
        observed.add(card);
        if(io)io.observe(card);else r.visible=true;
        resize?.observe(card);
      }
      const zone=card.closest('[data-back-owner],.card-hand,.card-hand-dock,.preview-felt,.sol-lane')?.getAttribute('data-back-owner')||'face';
      if(r.art&&(!r.source?.isConnected||!card.contains(r.source))){
        clearPaint(r);r.source=sourceOf(card);
      }
      const key=[r.table.id,r.deck,zone,r.rank,r.suit].join('/');
      const ordinal=order.get(key)||0;
      order.set(key,ordinal+1);r.id=key+'/'+ordinal;
      if(!groups.has(r.table.id))groups.set(r.table.id,[]);
      groups.get(r.table.id).push(r);
    }
    const modal=topModal();
    const active=modal?.id==='design-preview'?'design-preview':groups.has('screen-solitaire')?'screen-solitaire':'screen-game';
    if(scope!==active){scope=active;world.setCards([],now);}
    const list=groups.get(active)||[];
    for(const r of records.values())if(!list.includes(r))clearPaint(r);
    const counts=new Map();
    for(const r of list)counts.set(r.deck,(counts.get(r.deck)||0)+1);
    for(const r of list){
      r.activeSource=Boolean(r.art&&r.source&&counts.get(r.deck)>1);
      if(r.art&&!r.activeSource)clearPaint(r);
    }
    world.setCards(list.map(r=>({id:r.id,deck:r.deck,art:r.activeSource?r.art:null,resident:!r.art&&!!r.source})),now);
    return list;
  }
  let current=[],sizes=new Map();
  let lastDraw=0;
  function tick(now){
    frameId=0;
    if(stateDirty){
      stateDirty=false;current=refresh(now);
      // Some face-up combinations have only native/local artwork. Keep
      // their registration, but never run a wandering world with no source.
      hasActors=current.some(r=>r.activeSource);
      if(!hasActors){
        sizes.clear();
        for(const r of current)clearPaint(r);
        return;
      }
      sizes=new Map(current.map(r=>{
        const rect=r.card.getBoundingClientRect();
        // Measure the source card in its actual layout. Shop uses a larger
        // portrait box than the hand at the same face width.
        const portrait=r.art&&(r.source?.matches('img,canvas')?r.source:r.source?.querySelector('img,canvas'));
        const box=portrait&&root.getComputedStyle(portrait);
        const scale=box?portraitScale(r.art,parseFloat(box.width),parseFloat(box.height),r.card.offsetWidth,box.objectFit):r.art?.scale;
        return [r.id,{width:rect.width,height:rect.height*.72,scale}];
      }));
    }
    const visible=visibleCards(current);
    if(!visible.length){
      for(const r of current)clearPaint(r);
      return;
    }
    if(now-lastDraw>=30){
      lastDraw=now;
      const snapshots=new Map();
      for(const a of world.frame(now,sizes)){
        if(!snapshots.has(a.id))snapshots.set(a.id,[]);
        snapshots.get(a.id).push(a);
      }
      for(const r of visible)draw(r,snapshots.get(r.id)||[],now);
      for(const [id,a] of atlasCache)if(now-a.touched>25000)atlasCache.delete(id);
    }
    wake();
  }
  function wake(){if(!frameId&&!document.hidden&&(stateDirty||hasActors))frameId=requestAnimationFrame(tick);}
  let scheduled=false;
  new MutationObserver(rows=>{
    if(rows.some(row=>row.target.nodeName!=='CANVAS'&&
        (row.type!=='childList'||[...row.addedNodes,...row.removedNodes].some(n=>n.nodeName!=='CANVAS'))))markDirty();
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','inert','open','data-rank','data-suit','data-face-down','data-revealed','data-table-back']});
  function markDirty(){
    if(scheduled)return;
    scheduled=true;
    queueMicrotask(()=>{scheduled=false;stateDirty=true;wake();});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frameId);frameId=0;for(const r of records.values())clearPaint(r);}markDirty();});
  root.addEventListener('resize',markDirty);
  reduced.addEventListener('change',markDirty);
  root.FGWanderFaces={inventory:()=>library.size};
})(globalThis);
