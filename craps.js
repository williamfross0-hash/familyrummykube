// Craps uses the casino ledger. All decisions and random draws are made by the room host.
(()=>{
 const rules=[
 ['Join the table','Play solo or with up to eight people, including bots. Bring coins from your wallet in multiples of 1,000 or sit out. Only your confirmed bets are at risk. Unused coins return at settlement.'],
 ['Choose one opening bet','Pass Line wins even money on 7 or 11 and loses on 2, 3 or 12. Don’t Pass wins even money on 2 or 3, pushes on 12 and loses on 7 or 11. A push returns your stake. Other totals set the point.'],
 ['One-roll bets','Field pays even money on 3, 4, 9, 10 and 11, double on 2 or 12. Any Seven pays 4 to 1 on 7. Any Craps pays 7 to 1 on 2, 3 or 12. All other totals lose. These wagers end on the opening throw.'],
 ['Point and odds','Pass wins if the point repeats before a 7. Don’t Pass wins if 7 comes first. Other totals keep the point. Before the next roll you can skip odds or add up to the size of your line wager. On points 4 and 10, 5 and 9, or 6 and 8, Pass odds pay 2 to 1, 3 to 2, or 6 to 5. Don’t Pass pays the inverse. Only exact whole-coin payouts are offered.'],
 ['Shooter and settlement','The first active bettor starting at the rotating dealer position throws both dice for everyone. If the shooter’s one-roll wager ends first, the next line bettor takes over. The next round opens after 15 seconds. Your wallet receives winnings, returned stakes and unbet coins. Casino rounds have no participation or streak bonus. See Shop → Coins → Coin statement.'],
 ['Table sets','Shop → Craps sets includes the free house table and ten themed tables at 300,000 coins each. Choose Try on table to inspect the mat, dice and trim. Each player sees their own design.']
 ];
 registerTable('craps',{name:'Craps',min:1,max:8,deck:0,description:'Bet Family Coins and roll two dice together at a shared table.',help:rules});
 // Let the normal casino event, view and bot paths handle this mode.
 tableGames.delete('craps');casinoModes.add('craps');
 const themes=[
 ['basic','House Sapphire','#fff5db','#122544','#b6d6f3'],
 ['emerald-club','Emerald Club','#bc1137','#fff7dc','#f1cb83'],['moonlit-voyage','Moonlit Voyage','#fff6dc','#102a4c','#9edbff'],
 ['high-noon','High Noon','#ffd697','#482005','#ffbe75'],['velvet-rose','Velvet Rose','#ffe0da','#89002c','#ffaec2'],
 ['rainforest-falls','Rainforest Falls','#ffb634','#082e24','#90efb4'],['molten-rock','Molten Rock','#f44110','#fff6bb','#ff9953'],
 ['glacier-lake','Glacier Lake','#dbffff','#144677','#a2ebff'],['imperial-dragon','Imperial Dragon','#f5bd46','#21150f','#ffd16f'],
 ['deep-orbit','Deep Orbit','#cd9dff','#20083e','#dcbbff'],['kyoto-spring','Kyoto Spring','#ffa7bd','#411334','#ffc6d8']
 ];
 const node=(parent,cls,text='',tag='div')=>cardElement(parent,tag,text,cls);
 function skin(el,t){
  const index=themes.indexOf(t)-1;
  el.style.setProperty('--estate-scene',index<0?'radial-gradient(ellipse,#214f74,#0c233c)':'url("craps-art/'+index+'.webp")');
  el.style.setProperty('--cp-gold',t[4]);el.style.setProperty('--cp-die',t[2]);el.style.setProperty('--cp-ink',t[3]);
 }
 function preview(stage,t){
  const mat=node(stage,'cp-mat cp-preview'),canvas=node(mat,'','','canvas');
  canvas.width=1200;canvas.height=700;FGDice.draw(canvas,[4,2],2,t[2],t[3],4);
  node(mat,'cp-line','PASS LINE  •  '+t[1]);node(mat,'cp-chip','1K');
 }
 const current=registerBoardShop({mode:'craps',title:'Craps sets',themes,ownedKey:'crapsSets',selectedKey:'crapsTheme',cost:300000,skin,preview});
 const modes={pass:'Pass Line',dont:'Don’t Pass',field:'Field',seven:'Any Seven',any:'Any Craps'};
 const fmt=n=>Number(n).toLocaleString('en-US'),active=()=>gameState?.mode==='craps';
 const original={casinoStart,casinoView,casinoOptions,casinoBotAction,applyCasinoAction,casinoDepart,renderCasino};
 const line=c=>c.side==='pass'||c.side==='dont';
 function odds(c,p){
  const pair=([4,10].includes(p)?[2,1]:[5,9].includes(p)?[3,2]:[6,5]);
  return c.side==='dont'?pair.reverse():pair;
 }
 function step(c,p){
  const [n,d]=odds(c,p);
  let unit=chip;while(unit*n%d)unit+=chip;return unit;
 }
 function choices(g,i){
  const c=g.chairs[i],out=[];
  const add=(type,label,min,max,unit=chip)=>out.push({type,label,min,max,unit});
  if(c.departed||c.absent||gameState.status!=='playing'||gameState.turnIndex!==i)return out;
  switch(g.phase){
   case 'Buy in': add('fund','Buy in',chip,coinLimit);add('sit','Sit out');break;
   case 'Place bets':
    for(const [key,label] of Object.entries(modes))add(key,label,chip,c.stack);
    add('check','Return my buy-in');break;
   case 'Odds':{
    const unit=step(c,g.point),max=Math.floor(Math.min(c.stack,c.bet)/unit)*unit,[n,d]=odds(c,g.point);
    if(max)add('odds','Add odds · '+n+' to '+d,unit,max,unit);
    add('skip','Skip odds');break;
   }
   case 'Come-out roll':case 'Point roll':add('roll','Roll dice');break;
  }return out;
 }
 casinoStart=function(g){
  original.casinoStart(g);if(!active())return;
  g.stock=[];gameState.players.forEach(p=>p.rack=[]);
  Object.assign(g,{dice:[],point:0,serial:0,shooter:-1,totals:[],message:'Buy in, then choose your wager.'});
  for(const c of g.chairs)Object.assign(c,{side:'',bet:0,odds:0,decided:false,extra:false,resolved:false});
 };
 casinoOptions=function(g,i){return active()?choices(g,i):original.casinoOptions(g,i)};
 casinoView=function(viewer){
  const v=original.casinoView(viewer);if(!active())return v;
  const g=gameState.family;
  for(const key of ['dice','point','serial','shooter','totals','message'])v[key]=g[key];
  v.chairs.forEach((c,i)=>{for(const key of ['side','bet','odds','resolved','departed','decided'])c[key]=g.chairs[i][key]});
  return v;
 };
 const eligible=c=>!c.departed&&!c.absent;
 function select(g,phase,test){
  const i=casinoNext(g.dealer-1,j=>eligible(g.chairs[j])&&test(g.chairs[j]));
  if(i<0)return false;
  gameState.turnIndex=i;g.phase=phase;return true;
 }
 function advance(g){
  if(select(g,'Buy in',c=>c.buy===null))return;
  if(select(g,'Place bets',c=>c.buy&&!c.decided)){g.message='Choose one opening wager.';return}
  if(!g.chairs.some(c=>c.bet&&!c.resolved)){
   casinoFinish(g,g.serial?g.message:'No wagers. All unused coins returned.');return;
  }
  if(g.point&&select(g,'Odds',c=>c.bet&&!c.resolved&&!c.extra&&Math.min(c.stack,c.bet)>=step(c,g.point)))return;
  if(g.shooter<0||!eligible(g.chairs[g.shooter])||g.chairs[g.shooter].resolved){
   g.shooter=casinoNext(g.shooter<0?g.dealer-1:g.shooter,i=>eligible(g.chairs[i])&&g.chairs[i].bet&&!g.chairs[i].resolved);
  }
  if(g.shooter<0){
   for(const c of g.chairs)if(!c.resolved)c.stack+=c.paid;
   casinoFinish(g,'No shooter remains. Unresolved wagers returned.');return;
  }
  gameState.turnIndex=g.shooter;g.phase=g.point?'Point roll':'Come-out roll';
  if(!g.point)g.message=gameState.players[g.shooter].name+' throws for the table.';
 }
 function die(){
  const bytes=new Uint8Array(1);
  do{crypto.getRandomValues(bytes)}while(bytes[0]>=252);
  return bytes[0]%6+1;
 }
 function resolve(g){
  const n=g.dice[0]+g.dice[1],p=g.point,establish=!p&&[4,5,6,8,9,10].includes(n);
  g.totals=[...g.totals,n].slice(-9);
  for(const c of g.chairs){
   if(!c.bet||c.resolved)continue;
   let profit=-1;
   if(line(c)){
    if(establish||(p&&n!==p&&n!==7))continue;
    const pass=p?n===p:n===7||n===11;
    if(c.side==='dont'&&!p&&n===12)profit=0;
    else if(pass===(c.side==='pass'))profit=1;
   }else if(c.side==='field'){
    if([2,12].includes(n))profit=2;else if([3,4,9,10,11].includes(n))profit=1;
   }else if(c.side==='seven'&&n===7)profit=4;
   else if(c.side==='any'&&[2,3,12].includes(n))profit=7;
   if(profit>=0)c.stack+=c.bet*(1+profit);
   if(profit>0&&c.odds){const [a,b]=odds(c,p);c.stack+=c.odds+c.odds*a/b}
   c.resolved=true;
  }
  const open=g.chairs.some(c=>c.bet&&!c.resolved);
  if(establish&&open)g.point=n;
  const result=p?(n===7?'Seven out':n===p?'Point made':'Point stays '+p):establish?(open?'Point set at '+n:'One-roll bets settled'):n===7||n===11?'Natural':'Craps';
  g.message=g.dice.join(' + ')+' = '+n+' · '+result;
  advance(g);
 }
 function publish(g){g.turn++;broadcastState();scheduleBotIfNeeded()}
 const ROLL_ANIMATION_MS=1920,ROLL_REST_MS=4000,ROLL_RENDER_MARGIN_MS=80;
 let pending;
 function schedule(g){
  if(!isHost||g.phase!=='Rolling'||pending===g)return;
  pending=g;setTimeout(()=>{
   if(pending===g)pending=null;
   if(isHost&&gameState?.family===g&&gameState.status==='playing'&&g.phase==='Rolling'){resolve(g);publish(g)}
  },ROLL_ANIMATION_MS+ROLL_REST_MS+ROLL_RENDER_MARGIN_MS);
 }
 applyCasinoAction=function(pid,a){
  if(!active())return original.applyCasinoAction(pid,a);
  const g=gameState.family,i=gameState.turnIndex,p=gameState.players[i],c=g.chairs[i];
  if(!isHost||!p.connected||pid!==p.id||a?.round!==g.id||a.turn!==g.turn)return;
  const opt=choices(g,i).find(o=>o.type===a.type);
  if(!opt||opt.min!=null&&(!coinAmount(a.amount)||a.amount<opt.min||a.amount>opt.max||a.amount%opt.unit))return;
  if(a.type==='fund'){
   if(p.isBot?a.amount>(p.tableBank??500000):(!coinAmount(a.authorized)||a.authorized!==a.amount||
    (p.isHost?loadWallet().tableHolds?.[casinoLedgerKey(g.id)]?.buy!==a.amount:a.amount>(p.tableBalance??0))))return;
   c.stack=c.buy=a.amount;
  }else if(a.type==='sit')c.stack=c.buy=0;
  else if(a.type==='check')c.decided=true;
  else if(Object.hasOwn(modes,a.type)){
   c.decided=true;c.side=a.type;c.bet=a.amount;casinoDebit(c,a.amount);
  }else if(a.type==='odds'||a.type==='skip'){
   c.extra=true;
   if(a.type==='odds'){c.odds=a.amount;casinoDebit(c,a.amount)}
  }else if(a.type==='roll'){
   g.dice=[die(),die()];g.serial++;g.phase='Rolling';schedule(g);publish(g);return;
  }
  advance(g);publish(g);
 };
 casinoBotAction=function(g,i){
  if(!active())return original.casinoBotAction(g,i);
  const c=g.chairs[i],bank=gameState.players[i].tableBank??500000;
  let type='roll',amount;
  if(g.phase==='Buy in'){amount=Math.min(30000,Math.floor(bank/chip)*chip);type=amount?'fund':'sit'}
  if(g.phase==='Place bets'){type=i%3===2?'dont':'pass';amount=Math.min(5000,c.stack)}
  if(g.phase==='Odds')type='skip';
  return {round:g.id,turn:g.turn,type,amount};
 };
 casinoDepart=function(i){
  if(!active())return original.casinoDepart(i);
  const g=gameState.family,c=g.chairs[i];c.departed=c.absent=true;c.buy??=0;
  if(g.phase!=='Rolling')advance(g);
  publish(g);
 };
 const hints={pass:'7 or 11 wins. Roll the point again before 7.',dont:'2 or 3 wins. 12 pushes. After the point, 7 wins.',field:'2 and 12 pay double. 3, 4, 9, 10 and 11 pay even.',seven:'A 7 pays 4 to 1 on the first roll.',any:'2, 3 or 12 pays 7 to 1 on the first roll.'};
 let lastKey='',lastStart=0,draft={},resize,frameRequest=0;
 function draw(canvas,g,t){
  cancelAnimationFrame(frameRequest);
  const key=g.id+'/'+g.serial;
  if(lastKey!==key){lastKey=key;lastStart=g.phase==='Rolling'?performance.now():-5000}
  function frame(){
   if(!canvas.isConnected)return;
   if(canvas.width!==canvas.clientWidth*2||canvas.height!==canvas.clientHeight*2){
    canvas.width=canvas.clientWidth*2;canvas.height=canvas.clientHeight*2;
   }
   const elapsed=matchMedia('(prefers-reduced-motion: reduce)').matches?3:(performance.now()-lastStart)/1000;
   // No decorative pair: an unrolled round has a transparent dice canvas.
   if(!g.serial||g.dice.length!==2){canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);return}
   FGDice.draw(canvas,g.dice,elapsed,t[2],t[3],g.serial);
   if(elapsed<ROLL_ANIMATION_MS/1000)frameRequest=requestAnimationFrame(frame);
  }
  resize?.disconnect();resize=new ResizeObserver(()=>{if(performance.now()-lastStart>=ROLL_ANIMATION_MS)frame()});
  resize.observe(canvas);frameRequest=requestAnimationFrame(frame);
 }
 renderCasino=function(me){
  if(!active())return original.renderCasino(me);
  const root=$('castle-table'),priorCanvas=root.querySelector('.cp-throw-area canvas');root.replaceChildren();if(!me)return;
  const i=gameState.players.indexOf(me),g=isHost?casinoView(i):gameState.family,c=g.chairs[i],theme=current();
  const panel=node(root,'cp-panel');skin(panel,theme);
  const actor=gameState.players[gameState.turnIndex],mine=actor===me;
  const label=g.phase==='Rolling'?(mine?'Your turn':actor.name)+' · Rolling dice':g.phase==='Settled'?'Round settled':(mine?'Your turn':actor.name)+' · '+g.phase;
  $('turn-status-text').textContent=label;
  const header=node(panel,'cp-title');
  node(header,'','Craps  •  '+theme[1],'strong');node(header,'',label);
  const mat=node(panel,'cp-mat cp-live-mat'),track=node(mat,'cp-track'),nums=node(track,'cp-points');
  for(const n of [4,5,6,8,9,10])node(nums,g.point===n?'cp-on':'',String(n),'span');
  node(track,'cp-line',g.phase==='Rolling'?'ROLLING':g.point?'POINT  •  '+g.point:'COME OUT');
  const throwArea=node(mat,'cp-throw-area'),rollKey=g.id+'/'+g.serial;
  // A phase/actor update rehomes the same real pair rather than replacing its
  // already painted buffer with a blank 300×150 canvas until the next frame.
  const canvas=g.serial&&priorCanvas?.dataset.crapsRollKey===rollKey?priorCanvas:node(throwArea,'','','canvas');
  if(canvas.parentElement!==throwArea)throwArea.append(canvas);
  canvas.dataset.crapsRollKey=rollKey;draw(canvas,g,theme);
  const felt=node(mat,'cp-wager-felt');felt.setAttribute('aria-label','Table wagers');
  for(const [side,name] of Object.entries(modes)){
   const zone=node(felt,'cp-wager-zone');node(zone,'cp-zone-name',name,'strong');
   const chips=node(zone,'cp-zone-chips');
   g.chairs.forEach((s,k)=>{
    if(s.side!==side||!s.bet||s.resolved)return;
    const amount=s.bet+s.odds,chip=node(chips,'cp-chip',fmt(amount/1000)+'K');
    const description=gameState.players[k].name+' · '+name+' '+fmt(s.bet)+(s.odds?' + '+fmt(s.odds)+' odds':'');
    chip.title=description;chip.setAttribute('aria-label',description);
   });
  }
  const log=node(panel,'cp-result');log.setAttribute('aria-live','polite');
  node(log,'',g.phase==='Rolling'?actor.name+' throws…':g.message,'strong');
  node(log,'',g.totals.length?'Rolls   '+g.totals.join(' · '):'Minimum 1,000');
  const seats=node(panel,'cp-seats');
  const seatOrder=g.chairs.map((_,j)=>j).filter(j=>j!==i).concat(i);
  seatOrder.forEach(j=>{
   const s=g.chairs[j];const seat=node(seats,j===gameState.turnIndex?'cp-seat cp-current':'cp-seat');
   seat.dataset.fgSeatOwner=String(gameState.players[j].id);
   const name=gameState.players[j].name;
   node(seat,'',(j===g.shooter?'◆ ':'')+name+(j===i?' (you)':''),'strong');
   node(seat,'',s.departed?'Left table':s.buy===null?'Waiting':!s.buy||s.decided&&!s.bet?'Sitting out':s.bet?modes[s.side]+' '+fmt(s.bet)+(s.odds?' + '+fmt(s.odds):''):'In play '+fmt(s.stack));
   if(s.resolved)node(seat,'','Return '+fmt(s.stack));
  });
  const dock=node(root,'cp-dock');skin(dock,theme);
  const balance=node(dock,'cp-balance');node(balance,'','Wallet  '+fmt(loadWallet().coins));node(balance,'','Available at table  '+fmt(c.stack));
  if(isHost&&g.phase==='Rolling')schedule(gameState.family);
  if(!g.options.length){node(dock,'cp-wait',g.phase==='Rolling'?'Waiting for the dice to settle…':label);return}
  const key=g.id+'/'+g.turn;
  if(draft.key!==key)draft={key};
  const bets=g.options.filter(o=>o.min!=null),buttons=node(dock,'cp-buttons');
  const act=(title,handler,kind)=>{const b=node(buttons,'cp-act',title,'button');b.type='button';b.dataset.action=kind;b.disabled=isHostDisconnected;b.onclick=handler;return b};
  if(bets.length){
   const opts=node(buttons,'cp-select','','select');opts.setAttribute('aria-label','Wager');
   for(const opt of bets)opts.add(new Option(opt.label,opt.type));
   if(draft.type&&bets.some(o=>o.type===draft.type))opts.value=draft.type;
   FGMenuOrder.select(opts);
   if(bets.length===1)opts.hidden=true;
   const amount=node(buttons,'cp-amount','','input');amount.type='number';amount.inputMode='numeric';amount.setAttribute('aria-label','Family Coins');
   const opt=()=>bets.find(o=>o.type===opts.value);
   const max=()=>Math.floor(Math.min(opt().max,opt().type==='fund'?loadWallet().coins:opt().max)/opt().unit)*opt().unit;
   const hint=node(dock,'cp-hint');
   const confirm=act('',()=>{
    const value=amount.valueAsNumber,o=opt();
    if(!coinAmount(value)||value%o.unit||value>max())return showToast('Use multiples of '+fmt(o.unit)+' up to '+fmt(max())+'.','warn');
    casinoSend(g,o,value)
   },bets[0].type==='fund'?'fund':bets[0].type==='odds'?'odds':'bet');
   function refresh(){
    const o=opt();amount.min=o.min;amount.step=o.unit;amount.max=max();
    amount.value=draft.value??Math.min(max(),o.type==='fund'?20000:o.type==='odds'?o.unit:5000);
    confirm.textContent=o.type==='fund'?'Buy in':o.type==='odds'?o.label:'Place bet';
    confirm.disabled=isHostDisconnected||max()<o.min;
    hint.textContent=(hints[o.type]|| (o.type==='odds'?'Optional odds on '+modes[c.side]+'.':'Unused coins return after this round.'))+'  '+fmt(o.unit)+' steps · Max '+fmt(max());
   }
   opts.onchange=()=>{draft.type=opts.value;draft.value=amount.value;refresh()};
   amount.oninput=()=>draft.value=amount.value;refresh();
  }
  for(const o of g.options)if(o.min==null)act(o.label,()=>casinoSend(g,o),o.type);
 };
})();
