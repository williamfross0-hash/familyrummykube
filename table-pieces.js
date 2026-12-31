window.FGDice=(()=>{
 const patterns=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
 const rot=(a,b,c)=>([x,y,z])=>{
   const C=Math.cos,S=Math.sin;
   [y,z]=[y*C(a)-z*S(a),z*C(a)+y*S(a)];
   [x,z]=[x*C(b)+z*S(b),z*C(b)-x*S(b)];
   return [x*C(c)-y*S(c),x*S(c)+y*C(c),z];
 };
 function cube(ctx,x,y,size,n,spin,yaw,color,ink){
   const q=Math.PI/2,base=[null,[0,0],[0,-q],[q,0],[-q,0],[0,q],[0,2*q]][n];
   const align=rot(...base,0), tumble=rot(spin,spin*.63,yaw+spin*.31),camera=rot(.32,.08,0);
   const axes=[[1,0,0],[0,1,0],[0,0,1]].map(v=>camera(tumble(align(v))));
   ctx.save();ctx.translate(x,y);ctx.scale(size,size);
   for(let i=0;i<3;i++){
     let [a,b,d]=axes[i],s=Math.sign(d),u=axes[(i+1)%3],v=axes[(i+2)%3];
     if(Math.abs(d)<.001)continue;
     const val=[2,3,1][i];
     ctx.save();ctx.transform(u[0],u[1],v[0],v[1],s*a/2,s*b/2);
     ctx.beginPath();ctx.roundRect(-.505,-.505,1.01,1.01,.076);
     ctx.fillStyle=color;ctx.fill();ctx.fillStyle='rgba(0,0,0,'+(.49-.43*Math.abs(d)+.05*s*b)+')';ctx.fill();
     let gl=ctx.createLinearGradient(-.5,-.5,.4,.5);
     gl.addColorStop(0,'#ffffff66');gl.addColorStop(.45,'#ffffff03');gl.addColorStop(1,'#0002');
     ctx.fillStyle=gl;ctx.fill();ctx.lineWidth=.017;ctx.strokeStyle='#ffffff78';ctx.stroke();
     for(let p of patterns[s>0?val:7-val]){
       ctx.beginPath();ctx.arc((p%3-1)*.298,(Math.floor(p/3)-1)*.298,.094,0,7);
       ctx.fillStyle=ink;ctx.fill();ctx.strokeStyle='#0006';ctx.stroke();
     }
     ctx.restore();
   }ctx.restore();
 }
 function draw(canvas,values,time,color='#b31632',ink='#fff9e9',seed=0,held=[]){
   const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height,L=values.length;
   c.clearRect(0,0,W,H);
   const r=Math.min(H*.185,W/(L*1.85),W*.086,L>2?H*.116:Infinity);
   values.forEach((n,i)=>{
     if(!n||held[i])return;
     let t=Math.min(1,Math.max(0,(time-.042*i)/1.75)),j=Math.sin(seed*4+i*7.7);
     const end=W*(L===2?.44+i*.17+.04*Math.sin(seed):.17+i*.66/(L-1));
     let x=t<.51?W*(1.07-t*1.87):W*.1163+(end-W*.1163)*(1-((1-t)/.49)**2);
     let y=H*(.77-.35*Math.min(1,t/.51)+.13*Math.max(0,(t-.51)/.49)+.018*j+(i-(L-1)/2)*(L===2?.29:.139)*(1-.72*Math.max(0,(t-.56)/.44)));
     let h=0;
     for(const [start,dur,height] of [[0,.39,1.22],[.39,.25,.74],[.64,.17,.32],[.81,.11,.13],[.92,.08,.05]]){
       let p=(t-start)/dur;if(p>=0&&p<=1)h=height*4*p*(1-p);
     }
     const spin=(i%2?-1:1)*(25+j*3)*(1-t)**1.55;
     c.save();c.translate(x+r*(.08+.23*h),y+r*.23);c.scale(r*(1+h*.32),r*(.7+h*.17));
     let g=c.createRadialGradient(0,0,.04,0,0,.93);g.addColorStop(0,'#000d');g.addColorStop(1,'#0000');c.globalAlpha=1/(1+h);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
     // Keep the entire tumbling die within its visible tabletop canvas.
     const pad=r*1.08;
     cube(c,Math.max(pad,Math.min(W-pad,x)),Math.max(pad,Math.min(H-pad,y-h*r*.76)),r*(1+h*.1),n,spin,.35*j+.12,color,ink);
   });
 }
 // Live physical dice: one persistent canvas per real die, one serial per actual throw.
 const modes=new Set(['monopoly','yahtzee','catan']);
 const display=new Map();
 const ROLL_MS=2000, REST_MS=4000, HOST_MS=6200;
 function renderDie(d,elapsed,moving){
   const c=d.node.getContext('2d'),W=d.node.width;
   c.clearRect(0,0,W,W);
   const t=moving?Math.min(1,Math.max(0,(elapsed-42*d.index)/1750)):1;
   const hop=(1-t)*Math.abs(Math.sin(5*Math.PI*t));
   const yaw=d.yaw,spin=(d.index%2?-1:1)*(25+d.jitter*3)*(1-t)**1.55;
   cube(c,W*(.5-.09*hop),W*(.50-.10*hop),W*.61,d.value,spin,yaw,d.color,d.ink);
 }
 function stopFrame(state){if(state.frame){cancelAnimationFrame(state.frame);state.frame=0;}}
 function active(state){return gameState?.mode===state.mode&&gameState.family?.id===state.round&&gameState.status==='playing';}
 function restTimer(state){
   state.timer=setTimeout(()=>{
     if(display.get(state.mode)!==state)return;
     if(!active(state)){clear(state.mode);return;}
     const remaining=REST_MS-(performance.now()-state.settled);
     if(remaining>0){restTimer(state);return;}
     renderGameTable();
   },Math.max(1,Math.ceil(REST_MS-(performance.now()-state.settled))));
 }
 function frame(state,now){
   if(display.get(state.mode)!==state)return;
   if(!active(state)){clear(state.mode);return;}
   if(!state.dice.some(d=>d.node.isConnected)){state.frame=requestAnimationFrame(n=>frame(state,n));return;}
   if(state.started==null)state.started=now;
   const elapsed=now-state.started;
   for(const d of state.dice)if(d.rolling)renderDie(d,elapsed,true);
   if(elapsed>=ROLL_MS){
     for(const d of state.dice)if(d.rolling){renderDie(d,ROLL_MS,false);d.rolling=false;d.node.dataset.fgRolling='false';}
     state.settled=now;state.frame=0;
     restTimer(state);
   }else state.frame=requestAnimationFrame(n=>frame(state,n));
 }
 function clear(mode){const state=display.get(mode);if(state){stopFrame(state);clearTimeout(state.timer);for(const d of state.dice)d.node.remove();display.delete(mode);}}
 function mount(mode,round,serial,slots,values,held,color,ink){
   if(!modes.has(mode))throw Error('Unregistered physical dice mode '+mode);
   let state=display.get(mode);
   if(state&&state.round!==round){clear(mode);state=null;}
   // No result on the opening table: never fabricate an unrolled die.
   if(!serial||!values.length||values.some(v=>!Number.isInteger(v)||v<1||v>6)){
     return false;
   }
   const key=round+'/'+serial;
   // A late remote delivery must not erase a just-settled physical die. Keep
   // that serial painted until its own local presentation minimum elapses.
   if(state&&state.key!==key&&locked(mode,round)){
     state.dice.forEach((d,i)=>slots[i]?.append(d.node));return true;
   }
   if(!state||state.key!==key){
     const previous=state;stopFrame(previous||{});clearTimeout(previous?.timer);
     const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
     state={mode,round,key,started:null,settled:null,dice:[],frame:0,timer:0};
     state.dice=values.map((value,i)=>{
       const existing=previous?.dice[i];
       // Held faces preserve the identical node, face, and pixels.
       if(held[i]&&existing&&existing.value===value){existing.rolling=false;existing.node.dataset.fgRolling='false';return existing;}
       const node=existing?.node||document.createElement('canvas');
       node.width=node.height=256;node.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
       node.dataset.fgPhysicalDie=String(i);node.setAttribute('aria-hidden','true');
       const d={node,index:i,value,color,ink,jitter:Math.sin(serial*4+i*7.7),yaw:.12+.35*Math.sin(serial*4+i*7.7),rolling:!held[i]&&!reduced};
       node.dataset.fgRolling=String(d.rolling);node.dataset.fgDieValue=String(value);renderDie(d,0,d.rolling);return d;
     });
     display.set(mode,state);
     if(state.dice.some(d=>d.rolling))state.frame=requestAnimationFrame(n=>frame(state,n));
     else {state.settled=performance.now();restTimer(state);}
   }
   state.dice.forEach((d,i)=>slots[i]?.append(d.node));
   return locked(mode,round);
 }
 function locked(mode,round){const state=display.get(mode);return !!state&&state.round===round&&(state.settled==null||performance.now()-state.settled<REST_MS);}
 // Roll lock is host-authoritative, independent of the animation clock and
 // does not change legal choice indices or scores. No spinner/Craps changes.
 function stamp(t){t.diceRestUntil=Date.now()+HOST_MS;}
 function hostWait(){
   const g=gameState;if(g?.status!=='playing'||!modes.has(g.mode))return 0;
   return Math.max(locked(g.mode,g.family?.id)?100:0,(g.family?.public?.diceRestUntil||0)-Date.now());
 }
 const baseSchedule=scheduleBotIfNeeded, baseAction=applyFamilyAction;
 let scheduled=0,scheduledGame=null;
 scheduleBotIfNeeded=function(){
   const wait=hostWait();
   if(isHost&&wait){
     if(!scheduled||scheduledGame!==gameState.family){clearTimeout(scheduled);scheduledGame=gameState.family;scheduled=setTimeout(()=>{scheduled=0;if(isHost&&gameState?.family===scheduledGame)scheduleBotIfNeeded();},wait+10);}
     return;
   }
   clearTimeout(scheduled);scheduled=0;scheduledGame=null;return baseSchedule.apply(this,arguments);
 };
 applyFamilyAction=function(pid,a){
   if(isHost&&hostWait()&&['familyMove','yahtzeeHold'].includes(a?.type))return;
   return baseAction.apply(this,arguments);
 };
 return {draw,mount,clear,locked,stamp,hostWait,duration:2250,rollMs:ROLL_MS,restMs:REST_MS};
})();
window.FGSpinner=(()=>{
 const tau=Math.PI*2,states=new Map();
 function mount(el,count,result,key,animate=true,accent){
  const dark=accent||getComputedStyle(el).getPropertyValue('--estate-dark').trim()||'#0d5353';
  let angle=(result?result-1:0)*360/count,prev=states.get(count);
  if(!prev||prev.key!==key){
    const start=prev?.angle||0;
    prev={key,angle,start,end:start+1080+(angle-start+360)%360,at:performance.now()};states.set(count,prev);
  }
  const base=document.createElement('canvas'),arm=document.createElement('canvas');
  el.replaceChildren(base,arm);
  Object.assign(el.style,{position:'relative',overflow:'hidden',border:'none',background:'none',borderRadius:'50%',boxShadow:'0 4px 9px #0008'});
  el.setAttribute('role','img');el.setAttribute('aria-label',result?'Spin result '+result:'Spinner with '+count+' numbers');
  for(const [i,c] of [base,arm].entries()){
   c.width=c.height=800;Object.assign(c.style,{position:'absolute',inset:'0',width:'100%',height:'100%',zIndex:String(i+2),borderRadius:'50%'});
   c.getContext('2d').translate(400,400)
  }
  let g=base.getContext('2d');
  function grad(x,y,X,Y,colors){let z=g.createLinearGradient(x,y,X,Y);colors.forEach((s,i)=>z.addColorStop(i/(colors.length-1),s));return z}
  function disk(r,fill){g.beginPath();g.arc(0,0,r,0,tau);g.fillStyle=fill;g.fill()}
  function ring(r,w,stroke){g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
  const metal=['#69370f','#f2c46c','#fffad3','#b77924','#fff2b1','#7c4014','#dca451','#fff5c0','#744316'];
  const gold=grad(-345,-210,320,300,metal);
  disk(400,'#331906');disk(395,gold);ring(387,3,'#fff8c9');ring(379,5,'#5c3516');disk(372,'#1c1009');
  for(let i=0;i<120;i++){g.rotate(tau/120);g.fillStyle=i%2?'#ffeaac':'#855328';g.fillRect(-2,-375,4,10)}
  const step=tau/count;
  for(let i=0;i<count;i++){
   g.save();g.rotate(i*step);
   g.beginPath();g.moveTo(0,0);g.arc(0,0,359,-Math.PI/2-step/2,-Math.PI/2+step/2);g.closePath();
   g.fillStyle=i%2?grad(0,-359,0,-76,['#bc874b','#fff6d1','#e5c69a','#a9793d']):grad(0,-359,0,-76,['#071719',dark,'#102024']);g.fill();
   g.strokeStyle='#dca951';g.lineWidth=4;g.stroke();
   g.translate(0,-270);g.rotate(-i*step);
   g.fillStyle=i%2?'#241911':'#fff3d6';g.font='bold 101px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,0,6);g.restore()
  }
  ring(356,6,gold);ring(191,5,gold);disk(184,grad(-100,-140,90,166,[dark,'#061114',dark]));
  for(let i=0;i<60;i++){g.rotate(tau/60);g.fillStyle='#efc87c';g.fillRect(-2,-179,4,i%3?7:16)}
  ring(151,2,gold);ring(123,3,gold);
  g=arm.getContext('2d');g.shadowColor='#000b';g.shadowBlur=13;g.shadowOffsetY=10;
  g.beginPath();g.moveTo(0,-229);for(let p of [[40,-136],[19,-148],[16,83],[32,125],[0,158],[-32,125],[-16,83],[-19,-148],[-40,-136]])g.lineTo(...p);g.closePath();
  g.fillStyle=grad(-40,0,40,0,metal);g.fill();g.shadowColor='transparent';g.strokeStyle='#613310';g.lineWidth=3;g.stroke();
  g.beginPath();g.moveTo(0,-210);g.lineTo(18,-160);g.lineTo(-18,-160);g.fillStyle='#cf1f21';g.fill();
  disk(70,grad(-55,-55,55,55,metal));disk(52,'#552206');disk(46,grad(-30,-35,40,35,['#ffbbb0','#df1e21','#64040c','#ff5950']));ring(44,3,'#ffdc91');
  arm.style.transform='rotate('+angle+'deg)';
  const elapsed=performance.now()-prev.at;
  if(animate&&result&&elapsed<1550&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
   const motion=arm.animate([{transform:'rotate('+prev.start+'deg)'},{transform:'rotate('+prev.end+'deg)'}],{duration:1550,easing:'cubic-bezier(.17,.55,.22,1)'});
   motion.currentTime=elapsed;
  }
 }
 return {mount,duration:1550}
})();

// Keep the board at its pre-roll position until the local animation finishes
// plus one full second. Public rollFrom is sent to every seat by the host.
// A repeated render cannot start a new timer or reveal the destination early.
window.FGBoardRoll=(()=>{
  const states=new Map();
  function view(mode,v,duration){
    const t=v.table,key=v.id+'/'+t.serial;
    let state=states.get(mode);
    if(!t.serial||!Array.isArray(t.rollFrom)){
      states.delete(mode);
      return {pos:t.pos,actor:gameState.turnIndex,phase:v.phase,pending:false,arm(){}};
    }
    if(!state||state.key!==key){
      state={key,pending:true,armed:false,actor:Number.isInteger(t.rollActor)?t.rollActor:gameState.turnIndex,phase:t.rollPhase||v.phase};
      states.set(mode,state);
    }
    const pending=state.pending;
    return {pos:pending?t.rollFrom:t.pos,actor:pending?state.actor:gameState.turnIndex,phase:pending?state.phase:v.phase,pending,arm(){
      if(!state.pending||state.armed)return;
      state.armed=true;
      // Dice overlay begins on the next frame. Start the wait on that frame
      // too, rather than counting DOM construction as animation time.
      requestAnimationFrame(()=>{
        const wait=(matchMedia('(prefers-reduced-motion:reduce)').matches?0:duration)+1000;
        setTimeout(()=>{
          if(states.get(mode)!==state)return;
          state.pending=false;
          if(gameState?.mode===mode&&gameState.family?.id===v.id)renderGameTable();
        },wait);
      });
    }};
  }
  const pending=(mode,id)=>{const state=states.get(mode);return !!state?.pending&&state.key.startsWith(id+'/');};
  return {view,pending};
})();
