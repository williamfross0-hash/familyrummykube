// The profile owner checks the date. The room receives only the winning seat and candle state.
(() => {
  const profile=()=>window.familyProfile;
  const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const giftAmount=500;
  function validDate(s){
    if(typeof s!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
    const d=new Date(s+'T12:00:00');
    return Number.isFinite(d.getTime()) && localDate(d)===s && s<=localDate(new Date());
  }
  async function saveGift(db,year){
    if(db.read('birthdayGiftYear')===year)return;
    // Save the balance and both receipts in one revision-checked profile update.
    wallet=loadWallet();
    wallet.coins+=giftAmount;
    db.writeFields({birthdayGiftYear:year,birthdayAwardYear:year,ftr_wallet_v1:JSON.stringify(wallet)});
    await db.flush();
    updateWalletDisplays();
  }
  window.addEventListener('DOMContentLoaded',()=>{
    // Honor a cake already earned earlier today on a version without the coin gift.
    const db=profile(),today=localDate(new Date()),year=today.slice(0,4),dob=db?.read('birthdate');
    if(validDate(dob) && dob.slice(5)===today.slice(5) && db.read('birthdayAwardYear')===year && db.read('birthdayGiftYear')!==year)
      saveGift(db,year).then(()=>showToast('Birthday gift received · 500 Family Coins','info')).catch(()=>{});

    const panel=document.querySelector('[data-shop-section="profile"]');
    const form=document.createElement('form');form.className='birthday-profile';
    form.innerHTML='<label>Birthdate (optional) <input type="date" autocomplete="bday"></label><button type="submit">Save birthdate</button><small>Your first birthday win with a winner celebration earns 500 Family Coins and a cake for the table. Your birthdate stays in your profile. Clear the date and save to remove it.</small><p role="status"></p>';
    panel.append(form);
    const field=form.querySelector('input'),status=form.querySelector('p'),btn=form.querySelector('button');
    field.max=localDate(new Date());field.value=profile()?.read('birthdate')||'';
    form.onsubmit=async e=>{
      e.preventDefault();const value=field.value;
      if(value && !validDate(value)){status.textContent='Enter a valid birthdate.';return;}
      btn.disabled=true;
      try{
        profile().write('birthdate',value||null);await profile().flush();
        status.textContent=value?'Birthdate saved.':'Birthdate removed.';
      }catch{status.textContent='Could not save your birthdate.';}
      finally{btn.disabled=false;}
    };
  });

  const queue=[],accepted=new Set();
  let lastResult=null,hostTimer,claiming=false,view=null;
  const roundKey=g=>g.code+'/'+g.roundNumber;
  function rememberResult(){
    const g=gameState,s=g?.lastRoundSummary;
    if(g?.status==='round_end' && s?.winnerId && !s.casino){
      lastResult={key:roundKey(g),ids:new Set([s.winnerId,...(s.scores||[]).filter(x=>x.isWinner && x.eligible!==false).map(x=>x.id)])};
    }
  }
  function publish(){
    if(isOfflineMode)paint(gameState?.birthdayAward);
    else broadcastState();
  }
  function next(){
    clearTimeout(hostTimer);
    gameState.birthdayAward=queue.shift()||null;publish();
  }
  function accept(id,msg){
    if(!isHost || !gameState)return;
    const p=getPlayerById(id);if(!p || p.isBot || !p.connected)return;
    if(msg.type==='birthday_wish'){
      const award=gameState.birthdayAward;
      if(!award || award.player!==id || award.token!==msg.token || award.blown)return;
      award.blown=true;
      hostTimer=setTimeout(()=>{if(gameState?.birthdayAward===award)next();},5000);
      publish();return;
    }
    rememberResult();
    const solo=isOfflineMode && gameState.mode==='solitaire' && id===myPlayerId;
    if(!solo && (lastResult?.key!==msg.round || !lastResult.ids.has(id)))return;
    const key=JSON.stringify([msg.round,id]);if(accepted.has(key))return;
    accepted.add(key);
    queue.push({token:crypto.randomUUID(),player:id,name:p.name,blown:false,gift:msg.gift===giftAmount?giftAmount:0});
    if(!gameState.birthdayAward)next();
  }
  function send(msg){
    if(isHost)accept(myPlayerId,msg);
    else if(hostConn?.open && !isHostDisconnected)sendPeerMessage(hostConn,msg);
  }
  window.beginBirthdayAward=function(normal){
    const db=profile(),today=localDate(new Date()),dob=db?.read('birthdate'),year=today.slice(0,4);
    if(!validDate(dob) || dob.slice(5)!==today.slice(5) || db.read('birthdayAwardYear')===year || claiming)return false;
    const room=gameState.code,round=roundKey(gameState);claiming=true;
    saveGift(db,year).then(()=>{
      if(gameState?.code===room)send({type:'birthday_win',round,gift:giftAmount});
    }).catch(normal).finally(()=>{claiming=false;});
    return true;
  };
  const receive=handleGuestMessage;
  handleGuestMessage=function(conn,msg){
    if(!['birthday_wish','birthday_win'].includes(msg?.type))return receive(conn,msg);
    if(guestConns[conn._playerId]===conn)accept(conn._playerId,msg);
  };
  const serialize=sanitizeStateForPlayer;
  sanitizeStateForPlayer=function(id){
    const s=serialize(id);if(gameState.birthdayAward)s.birthdayAward={...gameState.birthdayAward};return s;
  };
  const render=renderCurrentScreen;
  renderCurrentScreen=function(){if(isHost)rememberResult();render();paint(gameState?.birthdayAward);};
  const cleanup=cleanupNetworking;
  cleanupNetworking=function(){
    clearTimeout(hostTimer);queue.length=0;accepted.clear();lastResult=null;closeView();return cleanup();
  };

  function tune(){
    const a=victoryAudio;if(!a || a.state!=='running')return;
    // Four phrases of Happy Birthday, played with a soft triangle wave.
    const notes=[[67,.65],[67,.35],[69,1],[67,1],[72,1],[71,2],[67,.65],[67,.35],[69,1],[67,1],[74,1],[72,2],
      [67,.65],[67,.35],[79,1],[76,1],[72,1],[71,1],[69,2],[77,.65],[77,.35],[76,1],[72,1],[74,1],[72,2]];
    let at=a.currentTime+.02;
    for(const [pitch,beats] of notes){
      const duration=beats*.174,osc=a.createOscillator(),gain=a.createGain();
      osc.type='triangle';osc.frequency.value=440*2**((pitch-69)/12);
      gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.18,at+.013);
      gain.gain.exponentialRampToValueAtTime(.001,at+duration*.97);
      osc.connect(gain);gain.connect(a.destination);osc.start(at);osc.stop(at+duration);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};at+=duration;
    }
  }
  function shower(canvas){
    const ctx=canvas.getContext('2d'),start=performance.now(),colors=['#ffd75a','#f594ba','#60ddda','#b69af8','#fffbd2'];
    const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    function frame(now){
      if(!view || !canvas.isConnected)return;
      const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,1.5);
      if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
      const t=reduced?1.5:(now-start)/1000;
      window.drawBirthdayFireworks(ctx,w,h,t);
      for(let i=0;i<95;i++){
        const x=(i*197.3+Math.sin(i+t)*17)%w,y=((i*151+t*(65+i%29))%(h+50))-25;
        ctx.save();ctx.translate(x,y);ctx.rotate(i+t);ctx.fillStyle=colors[i%5];
        if(i%4===0){for(let k=0;k<5;k++){ctx.rotate(Math.PI*2/5);ctx.beginPath();ctx.ellipse(0,-5,3.2,5,0,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#ffc448';ctx.fillRect(-2,-2,4,4);}
        else ctx.fillRect(-2,-4,4,9);ctx.restore();
      }
      if(!reduced)view.raf=requestAnimationFrame(frame);
    }
    frame(start);
  }
  function closeView(){if(view){cancelAnimationFrame(view.raf);view.layer.close();view.layer.remove();view=null;}}
  function paint(award){
    if(!award || (!isHost && isHostDisconnected)){closeView();return;}
    if(view?.token!==award.token){
      closeView();
      const layer=document.createElement('dialog');layer.className='birthday-scene';layer.setAttribute('aria-labelledby','birthday-heading');
      layer.innerHTML='<header><h1 id="birthday-heading">Happy Birtday!!!</h1><div class="birthday-winner" aria-label="Winner"></div><h2></h2></header><div class="birthday-stage"><button class="birthday-cake" aria-label="Click on the cake to make your wish"><span class="birthday-wax"><i class="birthday-flame"></i><i class="birthday-smoke"></i></span></button><p class="birthday-instruction" role="status"></p></div><canvas aria-hidden="true"></canvas>';
      layer.querySelector('h2').textContent=award.name;
      if(award.gift===giftAmount){
        const gift=document.createElement('p');gift.className='birthday-gift';gift.textContent='Birthday gift · +500 Family Coins';layer.querySelector('header').append(gift);
      }
      [...'WINNER!!!'].forEach((letter,i)=>{const span=document.createElement('span');span.textContent=letter;span.style.setProperty('--delay',i*-.095+'s');layer.querySelector('.birthday-winner').append(span);});
      const button=layer.querySelector('button'),mine=award.player===myPlayerId;
      button.disabled=!mine;button.onclick=()=>{enableVictoryAudio();send({type:'birthday_wish',token:award.token});};
      layer.oncancel=e=>e.preventDefault();document.body.append(layer);layer.showModal();
      view={token:award.token,layer,blown:false,raf:0};
    }
    const {layer}=view;
    const player=gameState?.players.find(p=>p.id===award.player);
    const msg=layer.querySelector('.birthday-instruction');
    if(award.blown){
      if(!view.blown){
        view.blown=true;layer.classList.add('blown');layer.querySelector('button').disabled=true;
        msg.textContent='Wish made!';tune();shower(layer.querySelector('canvas'));
      }
    }else{
      msg.textContent=award.player===myPlayerId?'Click on the cake to make your wish.':player?.connected===false?'Waiting for '+award.name+' to reconnect.':'Waiting for '+award.name+' to make a wish.';
      if(isHost && !isOfflineMode && !player?.connected && !layer.querySelector('.birthday-dismiss')){
        const b=document.createElement('button');b.className='birthday-dismiss';b.textContent='Continue without disconnected player';b.onclick=()=>{if(!getPlayerById(award.player)?.connected)next();};layer.append(b);
      }
      if(player?.connected)layer.querySelector('.birthday-dismiss')?.remove();
    }
  }
})();
