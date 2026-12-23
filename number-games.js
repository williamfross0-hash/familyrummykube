// Specialty number games use the host's private state for concealed cards.
(() => {
  const seats = fn => gameState.players.map((p,i) => fn(i));
  const slots = [0,1,2,3];
  const powers = ['Peek','Swap','Draw Two'];
  const name = value => value < 10 ? String(value) : powers[value-10];
  const heads = n => n===55 ? 7 : n%11===0 ? 5 : n%10===0 ? 3 : n%5===0 ? 2 : 1;
  const penalty = row => row.reduce((sum,n)=>sum+heads(n),0);
  function nextPending(g) {
    const pending = gameState.players.map((p,i)=>i).filter(i=>!g.public.ready[i]);
    gameState.turnIndex = pending.find(i=>gameState.players[i].isBot) ?? pending[0];
  }
  function destination(rows,n) {
    let best=-1;
    rows.forEach((row,i)=>{
      const end=row.at(-1);
      if(end<n && (best<0 || rows[best].at(-1)<end)) best=i;
    });
    return best;
  }
  function place(g,row,take) {
    const {seat,n}=g.queue.shift(), t=g.public;
    if(take || t.rows[row].length===5) {
      t.points[seat]+=penalty(t.rows[row]);
      g.note=gameState.players[seat].name+' took row '+(row+1)+' for '+penalty(t.rows[row])+' points.';
      t.rows[row]=[];
    }
    t.rows[row].push(n);
  }
  function resolve(g) {
    while(g.queue.length) {
      const {seat,n}=g.queue[0], row=destination(g.public.rows,n);
      if(row<0) {
        g.phase='Choose a row';g.public.low=n;gameState.turnIndex=seat;return;
      }
      place(g,row,false);
    }
    if(!gameState.players[0].rack.length)
      return fgFinish(g,g.public.points,totals=>Math.max(...totals)>=66,'Ten cards played. Fewest bullheads wins.',true);
    g.phase='Pick a card';g.public.step++;g.public.ready.fill(false);nextPending(g);
  }
  registerTable('takefive',{
    name:'Take 5',min:2,max:8,deck:104,description:'Play a number. Avoid taking the sixth spot.',
    help:[
      ['Setup','Each player gets ten cards from a deck numbered 1–104. Four cards start four rows.'],
      ['Pick','Choose one card in secret. Everyone reveals together. The lowest number goes first.'],
      ['Place','Your card joins the row ending closest below it. For example, 24 goes after 20 if the other rows end at 8, 31 and 70.'],
      ['Take a row','Play the sixth card and you collect the first five. Below all four rows? Choose one to collect. Your card starts the new row.'],
      ['Read the card','Most cards cost 1. Numbers ending in 5 cost 2, multiples of 10 cost 3, and doubles such as 44 cost 5. The 55 costs 7.'],
      ['Win','Each bullhead costs one point. After ten picks, deal again. If any total reaches 66 at the end of a hand, the lowest total wins. Players tied for lowest share the win.']
    ],
    start(g) {
      g.stock=Array.from({length:104},(_,i)=>({id:i+1}));shuffleDeck(g.stock);tableDeal(g,10);
      gameState.players.forEach(p=>p.rack.sort((a,b)=>a.id-b.id));
      Object.assign(g.public,{rows:slots.map(()=>[g.stock.pop().id]),points:fgZeros(),ready:seats(()=>false),step:0});
      g.picks=[];g.phase='Pick a card';nextPending(g);
    },
    canAct:(g,s)=>s>=0 && (g.phase==='Pick a card'?!g.public.ready[s]:s===gameState.turnIndex),
    turnToken:(g,s)=>g.phase==='Pick a card'?'pick'+g.public.step:'row'+g.turn,
    prompt:(g,s)=>g.phase==='Pick a card'?(g.public.ready[s]?'Pick locked':'Pick a card'):'Choose a row for '+g.public.low,
    moves(g,s,rack,add) {
      if(g.phase==='Choose a row') {
        g.public.rows.forEach((row,i)=>add('Take row '+(i+1),()=>{place(g,i,true);resolve(g);},-penalty(row),null,'row'+i));
        return;
      }
      rack.forEach(c=>{
        const i=destination(g.public.rows,c.id), row=g.public.rows[i];
        const risk=row?(row.length===5?penalty(row):0)+.01*(c.id-row.at(-1)):Math.min(...g.public.rows.map(penalty));
        add('Pick '+c.id,()=>{
          g.picks[s]=c.id;g.public.ready[s]=true;
          if(g.public.ready.includes(false)) return nextPending(g);
          g.queue=g.picks.map((n,seat)=>({n,seat})).sort((a,b)=>a.n-b.n);
          gameState.players.forEach((p,i)=>p.rack.splice(p.rack.findIndex(x=>x.id===g.picks[i]),1));
          g.public.last=g.queue.map(x=>gameState.players[x.seat].name+' '+x.n).join(' · ');
          g.note='';resolve(g);
        },-risk,c);
      });
    },render
  });

  function draw(g) {
    if(!g.stock.length) {
      const top=g.discard.pop();g.stock=g.discard.splice(0);shuffleDeck(g.stock);
      if(top!==undefined) g.discard.push(top);
    }
    return g.stock.pop();
  }
  function finishCats(g) {
    for(const row of g.rows) for(const i of slots) {
      while(row[i]>=10) {g.discard.push(row[i]);row[i]=draw(g);}
    }
    g.public.revealed=g.rows.map(row=>row.slice());
    const totals=g.rows.map(row=>row.reduce((a,b)=>a+b,0));
    const reason=g.rows.map((row,i)=>gameState.players[i].name+' '+row.join(' + ')+' = '+totals[i]).join(' · ');
    fgFinish(g,totals,g.hand>=3,reason,true);
  }
  function pass(g,s) {
    g.held=null;g.extra=false;g.peek=null;g.phase='Draw';tableNext(s);
    if(gameState.turnIndex===g.public.knocker) finishCats(g);
  }
  function endTurn(g,s) {
    g.held=null;g.extra=false;g.peek=null;g.turns[s]++;
    if(g.public.knocker!==null) return pass(g,s);
    g.phase='End turn';
  }
  function discard(g) {g.discard.push(g.held);g.held=null;}
  function receive(g) {g.held=draw(g);g.fromDiscard=false;g.phase='Use drawn card';}
  function visible(g,s) {
    if(g.public.revealed) return g.public.revealed[s]||[];
    if(!g.rows[s]) return [];
    return slots.map(i=>{
      if(g.phase==='Opening peek' && !g.public.ready[s] && (i===0 || i===3)) return g.rows[s][i];
      if(s===gameState.turnIndex && g.phase==='Remember card' && i===g.peek) return g.rows[s][i];
      return null;
    });
  }
  registerTable('ratatatcat',{
    name:'Rat-a-Tat Cat',min:2,max:6,deck:54,description:'Remember four hidden cards. Get the lowest score.',
    help:[
      ['Setup','Each player gets four face-down cards. Cats and rats score their printed number, from 0 to 9.'],
      ['Start','Peek at your two outside cards. Tap Hide when you have memorized them.'],
      ['Draw','Draw from the deck, then replace one of your four cards or discard the draw. If you take a number from the discard pile, you must keep it.'],
      ['Powers','Peek shows one of your cards. Swap trades one card with another player, unseen. Draw Two lets you use the first draw or discard it and try once more. A new Draw Two starts that choice again. Use powers only when drawn from the deck. A discarded power cannot be picked up.'],
      ['Knock','At the end of your turn, knock if you think your total is lowest. Everyone else gets one last turn. Leftover powers are replaced with numbers. Shuffle the discards when the deck runs out. Lowest total after three rounds wins. Tied players share the win.']
    ],
    start(g) {
      g.stock=[];
      for(let k=0;k<13;k++) for(let j=0;j<(k===9?9:k>=10?3:4);j++) g.stock.push(k);
      shuffleDeck(g.stock);g.rows=seats(()=>g.stock.splice(0,4));
      // Count four cards in shared seat displays without exposing their values.
      gameState.players.forEach(p=>{p.rack=slots.map(id=>({id}));});
      g.discard=[g.stock.splice(g.stock.findIndex(n=>n<10),1)[0]];
      g.known=g.rows.map(r=>[r[0],null,null,r[3]]);g.turns=fgZeros();g.held=null;
      g.phase='Opening peek';g.public.ready=seats(()=>false);g.public.knocker=null;nextPending(g);
    },
    canAct:(g,s)=>s>=0 && (g.phase==='Opening peek'?!g.public.ready[s]:s===gameState.turnIndex),
    turnToken:g=>g.phase==='Opening peek'?'opening':g.turn,
    prompt:(g,s)=>g.phase==='Opening peek'?(g.public.ready[s]?'Waiting for peeks':'Remember your outside cards'):g.phase,
    privateView:(g,s)=>({slots:visible(g,s),held:s===gameState.turnIndex?g.held:null}),
    moves(g,s,rack,add) {
      const known=g.known[s],estimate=n=>n==null||n>=10?5:n;
      if(g.phase==='Opening peek') {
        add('Hide my cards',()=>{
          g.public.ready[s]=true;
          if(g.public.ready.includes(false)) return nextPending(g);
          g.phase='Draw';gameState.turnIndex=fgNext(g.dealer);
        });return;
      }
      if(g.phase==='Draw') {
        add('Draw from deck',()=>receive(g),1);
        const n=g.discard.at(-1);
        if(n<10) add('Take discard '+n,()=>{g.held=g.discard.pop();g.extra=false;g.fromDiscard=true;g.phase='Use drawn card';},Math.max(...known.map(estimate))-n);
        return;
      }
      if(g.phase==='End turn') {
        add('End turn',()=>pass(g,s),1);
        add('Knock',()=>{g.public.knocker=s;g.note=gameState.players[s].name+' knocked. One final turn each.';pass(g,s);},known.reduce((a,n)=>a+estimate(n),0)<=12 || g.turns[s]>=5?4:0);
        return;
      }
      if(g.phase==='Use drawn card') {
        const n=g.held;
        slots.forEach(i=>add('Replace card '+(i+1),()=>{
          g.discard.push(g.rows[s][i]);g.rows[s][i]=n;known[i]=n;endTurn(g,s);
        },estimate(known[i])-estimate(n),null,'slot'+i));
        if(g.fromDiscard) return;
        add(g.extra?'Discard and draw again':'Discard draw',()=>{
          discard(g);if(g.extra){g.extra=false;receive(g);}else endTurn(g,s);
        },g.extra?2:0);
        if(n>=10) add('Use '+name(n),()=>{
          discard(g);g.extra=false;
          if(n===12){receive(g);g.extra=true;}
          else g.phase=n===10?'Choose a card to peek at':'Choose your swap card';
        },6);return;
      }
      if(g.phase==='Choose a card to peek at') {
        slots.forEach(i=>add('Peek at card '+(i+1),()=>{g.peek=i;known[i]=g.rows[s][i];g.phase='Remember card';},known[i]===null?1:0,null,'slot'+i));return;
      }
      if(g.phase==='Remember card'){add('Hide card',()=>endTurn(g,s));return;}
      if(g.phase==='Choose your swap card'){
        slots.forEach(i=>add('Swap card '+(i+1),()=>{g.swap=i;g.phase='Choose their card';},estimate(known[i]),null,'slot'+i));
        add('Skip swap',()=>endTurn(g,s));return;
      }
      if(g.phase==='Choose their card'){
        gameState.players.forEach((p,t)=>{if(t!==s) slots.forEach(i=>add(p.name+' · Card '+(i+1),()=>{
          const j=g.swap;[g.rows[s][j],g.rows[t][i]]=[g.rows[t][i],g.rows[s][j]];
          known[j]=null;g.known[t][i]=null;g.note=gameState.players[s].name+' swapped card '+(j+1)+' with '+p.name+'’s card '+(i+1)+'.';endTurn(g,s);
        },0,null,t+'-'+i));});return;
      }
    },render
  });
  const pictures={
    bull:'<path fill="#f5d6a0" d="M23 32Q5 30 6 9Q13 22 31 19H49Q67 22 74 9Q75 30 57 32Z"/><path fill="#ac593a" d="M16 33Q23 15 40 16Q57 15 64 33L55 42L53 57Q40 70 27 57L25 42Z"/><path fill="#e4a776" d="M25 48Q40 38 55 48L52 58Q40 66 28 58Z"/><path d="M26 33l8 3m12 0 8-3M34 53h1m10 0h1"/>',
    cat:'<path fill="#efa84e" d="M13 40L12 9L31 22Q40 18 49 22L68 9L67 40Q69 62 40 66Q11 63 13 40Z"/><path fill="#f8d1a0" d="M17 17l2 15 7-8zm46 0-2 15-7-8z"/><path d="M22 40q4-6 9 0m18 0q5-6 9 0m-22 6h8l-4 5zm4 6q-5 5-8 0m8 0q5 5 8 0M9 44l14 3M8 53l14-2m36-4 14-3m-14 7 14 2"/>',
    rat:'<circle fill="#d7a6b4" cx="20" cy="23" r="14"/><circle fill="#d7a6b4" cx="60" cy="23" r="14"/><path fill="#b4b6c6" d="M14 35Q21 19 40 18Q59 19 66 35Q61 52 40 66Q19 53 14 35Z"/><path d="M25 37h2m26 0h2M36 55q4-4 8 0l-4 5zM8 45l17 4m30 0 17-4"/>',
    peek:'<path fill="#fff0b1" d="M5 37Q40-1 75 37Q40 75 5 37Z"/><circle fill="#66b9af" cx="40" cy="37" r="13"/><circle cx="40" cy="37" r="5"/>',
    swap:'<path fill="#f9c776" d="M9 24h43V13l18 16-18 15V34H9Zm62 24H28v-9L10 54l18 14V58h43Z"/>',
    draw:'<rect x="13" y="11" width="35" height="47" rx="5" fill="#f7b16a"/><rect x="32" y="19" width="34" height="47" rx="5" fill="#fff3c5"/><path d="M49 31v21m-10-10h20"/>'
  };
  function face(parent,n,bull,click=null) {
    const power=!bull && n>=10, hidden=n==null;
    const art=bull?'bull':power?['peek','swap','draw'][n-10]:n>6?'rat':'cat';
    const label=hidden?'Hidden':bull?String(n):name(n);
    const el=cardElement(parent,click?'button':'span','','num-card '+(hidden?'concealed':art));
    if(click) el.onclick=click;
    const caption=hidden?'Face down':bull?heads(n)+' bullhead'+(heads(n)>1?'s':''):power?'Power':art==='cat'?'Cat':'Rat';
    el.setAttribute('aria-label',label+' · '+caption);el.title=el.getAttribute('aria-label');
    if(hidden){cardElement(el,'b','?');return el;}
    cardElement(el,'b',!bull && n===12?'Draw 2':label);
    const icon=cardElement(el,'span','','num-icon');
    icon.innerHTML='<svg aria-hidden="true" viewBox="0 0 80 76" fill="#382828" stroke="#382828" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+pictures[art]+'</svg>';
    cardElement(el,'small',caption);return el;
  }
  function render(root,me,v) {
    const bull=gameState.mode==='takefive',mine=gameState.players.indexOf(me);
    const table=cardPanel(root,(bull?'Take 5':'Rat-a-Tat Cat')+' · Hand '+v.hand);
    const go=i=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:i});
    const click=(key,id)=>{
      const i=v.choices.findIndex(m=>m[key]===id);
      return i<0 || isHostDisconnected ? null : ()=>go(i);
    };
    const prompt=v.choices.length || v.phase.includes('locked') || v.phase.includes('peeks')?v.phase:'Waiting for '+gameState.players[gameState.turnIndex].name;
    $('turn-status-text').textContent=prompt;
    const roster=cardElement(table,'div','','special-seats');
    gameState.players.forEach((p,i)=>{
      const box=cardElement(roster,'div','','special-seat');box.dataset.backOwner=p.id;
      const pts=v.score[i]+(bull && gameState.status==='playing'?v.table.points[i]:0);
      const status=cardElement(box,'div','','special-seat-status');
      const label=cardElement(status,'strong',p.name+' · '+pts);
      // Opening peeks are simultaneous; turnIndex is only a scheduling cursor until all are ready.
      if(!bull && gameState.status==='playing' && v.table.ready.every(Boolean) && i===gameState.turnIndex) label.setAttribute('aria-current','true');
      cardElement(status,'small',bull?(isHost||p===me?p.rack.length:p.rackCount)+' cards'+(v.table.ready[i]?' ✓':''):'4 cards');
      if(!bull && i!==mine && click('target',i+'-0')) {
        slots.forEach(j=>cardElement(box,'button',String(j+1),'castle-action').onclick=click('target',i+'-'+j));
      }
      if(!p.connected && isHost && !p.isBot) appendBotTakeover(box,p);
    });
    let heldNode,discardNode;
    if(bull) {
      const board=cardElement(table,'div','','bull-rows');
      v.table.rows.forEach((cards,i)=>{
        const line=cardElement(board,'div','','bull-row');
        const act=click('target','row'+i);
        const tag=cardElement(line,act?'button':'small',act?'Take '+(i+1):'Row '+(i+1),act?'castle-action':'');if(act) tag.onclick=act;
        cards.forEach(n=>face(line,n,true,act));
      });
      if(v.table.last) cardElement(table,'small','Last reveal · '+v.table.last);
    } else {
      const piles=cardElement(table,'div','','number-piles');
      cardElement(piles,'span','Deck · '+v.stockCount);
      if(v.discard.length){cardElement(piles,'small','Discard');discardNode=face(piles,v.discard[0],false);}
      if(v.held!=null){cardElement(piles,'small','You drew');heldNode=face(piles,v.held,false);}
    }
    if(v.note) cardElement(table,'p',v.note,'special-note');
    const hand=cardPanel(root,'Your '+(bull?'hand':'four cards')+' · '+prompt);
    const row=cardElement(hand,'div','','castle-row special-rack number-rack');
    if(bull) me.rack.forEach(c=>face(row,c.id,true,click('card',c.id)));
    else v.slots.forEach((n,i)=>{
      const el=face(row,n,false,click('target','slot'+i));el.setAttribute('aria-label','Card '+(i+1)+' · '+el.title);
    });
    if(!bull&&v.choices.length&&!isHostDisconnected){
      const take=v.choices.findIndex(m=>m.label.startsWith('Take discard '));
      if(discardNode&&take>=0)FGDrag.bind(discardNode,el=>FGDrag.within(el,hand),()=>go(take));
      if(heldNode&&v.phase==='Use drawn card'){
        const drop=v.choices.findIndex(m=>m.label.startsWith('Discard draw')||m.label.startsWith('Discard and draw'));
        FGDrag.bind(heldNode,el=>{
          const slot=el?.closest('.number-rack .num-card');
          if(slot&&row.contains(slot)&&slot.tagName==='BUTTON')return slot;
          return drop>=0&&discardNode&&discardNode.contains(el)?discardNode:null;
        },el=>{if(el===discardNode)go(drop);else el.click();});
      }
    }
    const controls=cardElement(hand,'div','','castle-row');
    v.choices.forEach((m,i)=>{if(m.card==null && m.target==null && !isHostDisconnected) cardElement(controls,'button',m.label,'castle-action').onclick=()=>go(i);});
  }
  for(const [id,examples] of [['takefive',[24,35,40,44,55]],['ratatatcat',[0,9,10,11,12]]]) {
    const panel=$('help-panel-'+id);
    cardElement(panel,'h4','Example cards');
    const row=cardElement(panel,'div','','number-examples');
    examples.forEach(n=>face(row,n,id==='takefive'));
  }
})();
