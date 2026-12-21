/* Portraits stay seated: only the articulated head poses and dragon jaw change.
   One scheduler, independently randomized gaze/dwell, no whole-card transforms. */
(function(root){
  'use strict';
  const ranks='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const sets={woodland:'woodland',safari:'safari',dragons:'dragon','golden-sunflower':'horse'};
  const mouths={"2":[[0.204,0.563,0.05],[0.823,0.528,0.03]],"3":[[0.204,0.557,-0.17],[0.841,0.572,-0.17]],"4":[[0.179,0.561,-0.1],[0.87,0.571,-0.09]],"5":[[0.196,0.544,-0.2],[0.833,0.575,-0.16]],"6":[[0.154,0.586,-0.12],[0.862,0.554,-0.12]],"7":[[0.164,0.581,-0.13],[0.8,0.571,-0.14]],"8":[[0.207,0.559,-0.16],[0.791,0.566,-0.15]],"9":[[0.218,0.593,0.05],[0.771,0.593,0.04]],"10":[[0.206,0.535,-0.2],[0.81,0.535,-0.19]],"A":[[0.196,0.517,-0.1],[0.891,0.491,-0.1]],"J":[[0.217,0.535,-0.12],[0.824,0.57,-0.12]],"Q":[[0.183,0.544,-0.13],[0.835,0.578,-0.15]],"K":[[0.218,0.564,-0.12],[0.814,0.532,-0.13]]};
  const mirrorLeft=new Set(["A","2","3","4","5"]);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  const range=(rng,a,b)=>lerp(a,b,rng());
  function createLookState(now,frames,dragon,rng=Math.random){
    const lo=dragon?1:0,hi=dragon?frames-2:frames-1,mid=(lo+hi)/2;
    return {frames,dragon,lo,hi,mid,frame:mid,from:mid,to:mid,phase:'rest',start:now,until:now+range(rng,400,3500),fire:false,side:0};
  }
  function advanceLook(s,now,rng=Math.random){
    for(let guard=0;now>=s.until&&guard<12;guard++){
      const at=s.until;
      if(s.phase==='rest'){
        s.fire=s.dragon&&rng()<.38;
        let to;
        if(s.fire){s.side=rng()<.5?-1:1;to=s.side<0?s.lo:s.hi;}
        else{
          // Unequal, independently chosen glances: avoid mechanical left/right oscillation.
          const pick=rng();to=pick<.24?s.mid:Math.round(range(rng,s.lo,s.hi));
          if(to===Math.round(s.frame))to=to<=s.mid?Math.min(s.hi,to+1):Math.max(s.lo,to-1);
          s.side=0;
        }
        s.from=s.frame;s.to=to;s.start=at;s.until=at+range(rng,180,290)+Math.abs(to-s.frame)*range(rng,88,142);s.phase='turn';
      }else if(s.phase==='turn'){
        s.frame=s.to;s.start=at;s.phase=s.fire?'prepare':'rest';s.until=at+(s.fire?range(rng,350,950):range(rng,950,4200));
      }else if(s.phase==='prepare'){
        s.phase='open';s.start=at;s.until=at+120;
      }else if(s.phase==='open'){
        s.phase='flame';s.start=at;s.until=at+range(rng,780,1390);
      }else if(s.phase==='flame'){
        s.phase='close';s.start=at;s.until=at+150;
      }else if(s.phase==='close'){
        s.frame=s.side<0?s.lo:s.hi;s.fire=false;s.side=0;s.phase='rest';s.start=at;s.until=at+range(rng,1800,4900);
      }
    }
    if(s.phase==='turn')s.frame=lerp(s.from,s.to,smooth(Math.max(0,Math.min(1,(now-s.start)/(s.until-s.start)))));
    const open=s.phase==='open'||s.phase==='flame'||s.phase==='close';
    const frame=open?(s.side<0?0:s.frames-1):Math.round(s.frame);
    let pose=s.frame;
    if(open){const jaw=s.side<0?0:s.frames-1,closed=s.side<0?s.lo:s.hi;
      const progress=Math.max(0,Math.min(1,(now-s.start)/(s.until-s.start)));
      pose=s.phase==='open'?lerp(closed,jaw,smooth(progress)):s.phase==='close'?lerp(jaw,closed,smooth(progress)):jaw;
    }
    const elapsed=Math.max(0,now-s.start);
    let intensity=0;if(s.phase==='flame'){const length=s.until-s.start;intensity=Math.max(0,Math.min(1,elapsed/135)*Math.min(1,(length-elapsed)/240));}
    return {frame,pose,side:s.side,intensity,elapsed,phase:s.phase};
  }
  // Pure helpers can be regression-tested without a browser.
  if(typeof module!=='undefined'&&module.exports){module.exports={createLookState,advanceLook};return;}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const tracks=new Map(),images=new Map();let raf=0;
  function asset(url){if(!images.has(url)){const im=new Image();im.src=url;images.set(url,im);}return images.get(url);}
  function schedule(){if(!raf&&!reduced.matches&&!document.hidden&&[...tracks.values()].some(t=>t.visible))raf=requestAnimationFrame(tick);}
  const inShop=el=>!!(el.closest('#shop-cardfaces-grid')||el.closest('#shop-cardbacks-grid'));
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){const t=tracks.get(entry.target);if(!t)continue;if(!entry.target.isConnected){observer.unobserve(entry.target);tracks.delete(entry.target);}else {t.visible=entry.isIntersecting;if(t.visible)t.shop=inShop(entry.target);}}schedule();});
  function tick(now){
    raf=0;
    for(const [el,t] of tracks){
      if(!el.isConnected){if(!window.FGFrameMotion){observer.unobserve(el);tracks.delete(el);}continue;}
      if(!t.visible||document.hidden)continue;
      const time=t.shop? t.origin+(now-t.origin)/1.65:now;
      const result=advanceLook(t.state,time,t.rng);
      if(Math.abs(result.pose-t.lastPose)>.001||result.intensity>0||t.flame){t.draw(result,now);t.lastPose=result.pose;t.flame=result.intensity>0;}
    }
    schedule();
  }
  function track(el,frames,dragon,draw){
    const rng=Math.random,now=performance.now(),state=createLookState(now,frames,dragon,rng);
    tracks.set(el,{state,draw,rng,visible:false,lastPose:state.mid,flame:false,shop:inShop(el),origin:now});
    draw({frame:Math.round(state.mid),pose:state.mid,side:0,intensity:0,elapsed:0,phase:'rest'},now);
    if(window.FGFrameMotion)window.FGFrameMotion.observeVisibility(el,(visible,removed)=>{
      const t=tracks.get(el);if(!t)return;
      if(removed){tracks.delete(el);return;}
      // Cached portraits may be painted while their card is detached. The
      // first false notification is not a removal; wait for actual insertion.
      if(!el.isConnected)return;
      t.visible=visible;
      if(visible){t.shop=inShop(el);t.origin=performance.now();t.state=createLookState(t.origin,t.state.frames,t.state.dragon,t.rng);schedule();}
    });else observer.observe(el);schedule();
  }
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',()=>{
    if(reduced.matches){cancelAnimationFrame(raf);raf=0;for(const [el,t] of tracks){if(!el.isConnected){if(!window.FGFrameMotion){observer.unobserve(el);tracks.delete(el);}continue;}t.draw({frame:Math.round(t.state.mid),pose:t.state.mid,side:0,intensity:0,elapsed:0,phase:'rest'},performance.now());}}
    else{for(const t of tracks.values()){t.origin=performance.now();t.state=createLookState(t.origin,t.state.frames,t.state.dragon,t.rng);t.lastPose=-1;}schedule();}
  });
  // Turbulent, directional combustion jet: hot core, cooler outer flame,
  // individually advected embers. Flame is anchored to the open jaw.
  function fire(ctx,x,y,side,strength,ms,w,slope=-.13){
    if(!strength)return;
    const avail=side<0?x:w-x,reach=Math.min(w*.40,avail*.93)*strength;
    if(reach<1)return;
    const age=ms*.006,spread=Math.max(1,w*.050);
    ctx.save();
    // Irregular hot-gas tongues give the jet a visible silhouette, not just glow.
    for(let j=0;j<5;j++){
      const extent=reach*(.66+.28*Math.sin(age*1.7+j*1.33)**2),thickness=spread*(.85-j*.1)*strength;
      const center=q=>y+slope*extent*q+Math.sin(age*3.1+j*1.7-q*11)*q*spread*.48;
      const grad=ctx.createLinearGradient(x,y,x+side*extent,y+slope*extent);
      grad.addColorStop(0,j>2?'rgba(255,251,199,.94)':'rgba(255,180,40,.86)');
      grad.addColorStop(.40,j>2?'rgba(255,218,99,.88)':'rgba(255,106,17,.77)');
      grad.addColorStop(.83,'rgba(236,52,6,.55)');grad.addColorStop(1,'rgba(208,29,0,0)');
      ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(x,y);
      for(let k=1;k<=16;k++){const q=k/16,v=thickness*(Math.sin(Math.PI*q)**.75)*(.7+.30*Math.sin(q*16+j+age));ctx.lineTo(x+side*extent*q,center(q)-v);}
      for(let k=15;k>=0;k--){const q=k/16,v=thickness*(Math.sin(Math.PI*q)**.75)*(.7+.28*Math.cos(q*12+j+age));ctx.lineTo(x+side*extent*q,center(q)+v);}
      ctx.closePath();ctx.fill();
    }
    ctx.globalCompositeOperation='lighter';
    for(let i=34;i>=0;i--){
      const q=i/34,travel=reach*q,xx=x+side*travel;
      const turbulence=(Math.sin(age*2.7-q*11)+.55*Math.sin(age*3.5+q*18))*q;
      const yy=y+spread*turbulence*.7+travel*slope*q;
      const radius=Math.max(1.2,spread*(.22+Math.sin(q*Math.PI)*.87)*(1-q*.48)*strength);
      const g=ctx.createRadialGradient(xx,yy,0,xx,yy,radius);
      g.addColorStop(0,q<.34?'rgba(255,255,215,.85)':'rgba(255,193,74,.65)');
      g.addColorStop(.30,'rgba(255,157,32,.53)');g.addColorStop(.64,'rgba(224,51,4,.20)');g.addColorStop(1,'rgba(220,25,0,0)');
      ctx.fillStyle=g;ctx.fillRect(xx-radius,yy-radius,radius*2,radius*2);
    }
    for(let i=0;i<13;i++){
      const q=((ms/1100+i*.183)%1),j=Math.sin(i*39.91+age*.5);
      const d=reach*(.40+.66*q),xx=x+side*d,yy=y-spread*(.5+q*2.1)+j*spread*q;
      ctx.globalAlpha=(1-q)*strength*.85;ctx.fillStyle=i%3?'#ffae36':'#fff3b6';
      ctx.beginPath();ctx.ellipse(xx,yy,1.2+(.8*(1-q)),.55,side*.2,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  // Stationary engraving behind the complete transparent horse silhouette.
  // No animated masks, clipping paths, or interpolated image deformation.
  function drawHorseFrame(ctx,w){
    const x=w/2,y=w/2,rx=w*.414,ry=w*.437;
    const inset=ctx.createRadialGradient(x-w*.05,y-w*.10,4,x,y,ry);
    inset.addColorStop(0,'#79806a');inset.addColorStop(.77,'#465040');inset.addColorStop(1,'#252b23');
    ctx.save();ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=inset;ctx.fill();
    const gold=ctx.createLinearGradient(x-rx,y-ry,x+rx,y+ry);
    gold.addColorStop(0,'#78502c');gold.addColorStop(.24,'#efd49a');gold.addColorStop(.48,'#a8793c');gold.addColorStop(.72,'#f4dc9d');gold.addColorStop(1,'#80512b');
    ctx.strokeStyle='#674524';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle=gold;ctx.lineWidth=2.8;ctx.stroke();
    ctx.beginPath();ctx.ellipse(x,y,rx-4,ry-4,0,0,Math.PI*2);ctx.strokeStyle='#ae834e';ctx.lineWidth=.9;ctx.stroke();ctx.restore();
  }
  function mount(placeholder,kind,rank,options={}){
    const dragon=kind==='dragon',horse=kind==='horse',frames=horse||dragon?7:5;
    const url='deck-art/curious/'+kind+'-'+rank+'.webp?v='+(horse?'horse-real2':'curious2');
    const im=asset(url);
    const ready=()=>{
      if(!placeholder.parentNode||!im.naturalWidth||im.naturalWidth%frames)return;
      const canvas=document.createElement('canvas');canvas.width=canvas.height=240;
      canvas.className=placeholder.getAttribute('class')||'rank-creature';
      canvas.classList.add('fg-curious-portrait');canvas.dataset.motion='curious';
      canvas.setAttribute('role','img');canvas.setAttribute('aria-label',placeholder.getAttribute('alt')||kind+' '+rank);
      if(placeholder.getAttribute('style'))canvas.setAttribute('style',placeholder.getAttribute('style'));
      placeholder.replaceWith(canvas);options.onReady?.(canvas);
      const ctx=canvas.getContext('2d');if(!ctx)return;
      
      const cell=im.naturalWidth/frames,h=im.naturalHeight,W=240;
      const scale=(dragon?.82:horse?.94:1)*W/Math.max(cell,h),dw=cell*scale,dh=h*scale,left=(W-dw)/2,top=(W-dh)/2;
      track(canvas,frames,dragon,result=>{
        canvas.dataset.lookFrame=String(result.frame);canvas.dataset.lookPose=result.pose.toFixed(3);canvas.dataset.lookPhase=result.phase;canvas.dataset.fireDirection=result.intensity>0?String(result.side):"";
        ctx.clearRect(0,0,W,W);
        if(horse)drawHorseFrame(ctx,W);
        // Draw exactly one independently authored pose. Never blend two
        // portraits: crossfading makes eyes, muzzle and features ghost.
        const frame=Math.max(0,Math.min(frames-1,Math.round(result.pose)));
        const index=dragon&&rank==="J"?frames-1-frame:frame;
        ctx.save();
        if(dragon&&mirrorLeft.has(rank)&&frame<3){ctx.translate(W,0);ctx.scale(-1,1);}
        ctx.drawImage(im,index*cell,0,cell,h,left,top,dw,dh);ctx.restore();
        if(dragon&&result.intensity>0){const p=mouths[rank]?.[result.side<0?0:1]|| (result.side<0?[.16,.56]:[.84,.56]);fire(ctx,left+dw*p[0],top+dh*p[1],result.side,result.intensity,result.elapsed,W,p[2]);}
      });
    };
    if(im.complete&&im.naturalWidth)ready();else im.addEventListener('load',ready,{once:true});
  }
  root.FGCurious={mount,track,createLookState,advanceLook};
  // Back cards use the same live head and fire renderer as face cards.
  if(typeof SHOP_CARD_BACKS!=='undefined'){
    const dragon=SHOP_CARD_BACKS.find(item=>item.id==='mythic-dragon');
    if(dragon){
      const previous=dragon.paintScene;
      dragon.paintScene=function(card,index){
        previous?.(card,index);
        card.querySelector(':scope > .fg-curious-back')?.remove();
        const rank=ranks[index%ranks.length],slot=document.createElement('span');
        slot.className='fg-curious-back';slot.setAttribute('aria-label','Mythic Dragons '+rank);
        if(getComputedStyle(card).position==='static')card.style.position='relative';
        card.append(slot);
        mount(slot,'dragon',rank,{onReady:canvas=>{
          if(canvas.parentNode===card)card.style.setProperty('--card-back','radial-gradient(ellipse,#604630,#281c14)');
        }});
      };
    }
  }
  if(typeof paintFace==='function'){
    const prior=paintFace;
    paintFace=function(card,item){
      prior(card,item);
      const kind=sets[item.id];if(!kind)return;
      const portrait=card.querySelector('img.rank-creature');const rank=card.dataset.rank;
      if(portrait&&ranks.includes(rank))mount(portrait,kind,rank);
    };
  }
})(typeof window!=='undefined'?window:globalThis);
