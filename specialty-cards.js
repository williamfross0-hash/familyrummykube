// Specialty decks keep public table information separate from unrevealed hands.
(() => {
  const dishes = [
    ['Tempura','Pair = 5',14], ['Sashimi','Trio = 10',14], ['Dumpling','1–15',14],
    ['Maki ×1','1 roll',6], ['Maki ×2','2 rolls',12], ['Maki ×3','3 rolls',8],
    ['Egg nigiri','1 point',5], ['Salmon nigiri','2 points',10], ['Squid nigiri','3 points',5],
    ['Wasabi','Next nigiri ×3',6], ['Pudding','Dessert',10], ['Chopsticks','Pick 2 later',4]
  ];
  const queens = [
    ['Heart',20], ['Pancake',15], ['Rainbow',15], ['Cat',15], ['Dog',15], ['Peacock',10],
    ['Moon',10], ['Sunflower',10], ['Ladybug',10], ['Rose',5], ['Starfish',5], ['Cake',5]
  ];
  const powers = ['King','Knight','Dragon','Potion','Wand','Jester'];
  const powerHints = ['Wake','Steal','Stop knight','Sleep','Stop potion','Take a chance'];
  function face(parent,label,hint,art,onClick,back=false) {
    const el=cardElement(parent,onClick?'button':'span','', 'special-face'+(back?' special-back':''));
    if(onClick) el.onclick=onClick;
    el.title=label+(hint?' · '+hint:'');
    el.setAttribute('aria-label',el.title);
    const picture=cardElement(el,'span','','special-picture');
    if(art!=null) {
      picture.classList.add('special-illustration');
      picture.style.backgroundPosition=(art%6*20)+'% '+(Math.floor(art/6)*25)+'%';
    }
    else picture.textContent=back?'☾':label;
    cardElement(el,'strong',label,'special-label');
    if(hint) cardElement(el,'small',hint,'special-hint');
    return el;
  }
  function handFace(parent,c,click,sushi) {
    if(sushi) return face(parent,dishes[c.kind][0],dishes[c.kind][1],c.kind,click);
    if(c.number) return face(parent,String(c.number),'Number',null,click);
    return face(parent,powers[c.kind],powerHints[c.kind],24+c.kind,click);
  }
  function render(root,me,v) {
    const sushi=gameState.mode==='sushigo', seat=gameState.players.indexOf(me);
    const table=cardPanel(root,sushi?'Sushi Go! · Round '+v.table.round+' of 3':'Sleeping Queens');
    const submit=index=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:index});
    const choose=(key,value)=>{
      const i=v.choices.findIndex(m=>m[key]===value);
      return i<0 || isHostDisconnected ? null : ()=>submit(i);
    };
    const prompt=!sushi && !v.choices.length && gameState.status==='playing'
      ? 'Waiting for '+gameState.players[gameState.turnIndex].name
      : v.phase;
    $('turn-status-text').textContent=prompt;
    if(sushi) $('game-round-num').textContent=v.table.round;
    const seats=cardElement(table,'div','','special-seats');
    gameState.players.forEach((p,i)=>{
      const box=cardElement(seats,'div','','special-seat');
      box.dataset.backOwner=p.id;
      const collection=sushi?v.table.plates[i]:v.table.won[i];
      const points=sushi?v.score[i]:collection.reduce((n,q)=>n+queens[q][1],0);
      const status=cardElement(box,'div','','special-seat-status');
      const label=cardElement(status,'strong',p.name+' · '+points+' pts','');
      // Sushi Go! picks are simultaneous; only Sleeping Queens has a unique turn owner.
      if(!sushi && gameState.status==='playing' && i===gameState.turnIndex) label.setAttribute('aria-current','true');
      const count=isHost||p===me?p.rack.length:p.rackCount;
      cardElement(status,'small',count+' cards'+(sushi?(v.table.ready[i]?' · Ready':' · Picking'):(gameState.turnIndex===i?' · Turn':'')),'');
      const row=cardElement(box,'div','','special-collection');
      if(sushi){
        const kinds=new Map();
        for(const c of collection) kinds.set(c.kind,(kinds.get(c.kind)||0)+1);
        for(const [k,n] of kinds) face(row,dishes[k][0],'×'+n,k,null);
        if(v.table.puddings[i]) cardElement(box,'small','Saved puddings · '+v.table.puddings[i],'');
      }else for(const q of collection) face(row,queens[q][0],queens[q][1]+' pts',12+q,choose('target','queen'+q));
      if(!p.connected && isHost && !p.isBot) appendBotTakeover(box,p);
    });
    if(!sushi){
      const grid=cardElement(table,'div','','sleeping-grid');
      v.table.asleep.forEach((occupied,i)=>{
        const click=choose('target','slot'+i);
        if(occupied || click) {
          const bed=face(grid,'Bed '+(i+1),'',null,click,true);
          bed.setAttribute('aria-label',(occupied?'Sleeping queen in bed ':'Place queen in bed ')+(i+1));
        }
        else cardElement(grid,'span','','empty-bed');
      });
    }
    if(v.note) cardElement(table,'p',v.note,'special-note');
    const hand=cardPanel(root,'Your hand · '+prompt);
    const row=cardElement(hand,'div','','castle-row special-rack');
    const multiple=v.choices.length&&!isHostDisconnected&&(sushi
      ? v.phase==='Pick a dish'&&me.rack.length>1&&v.table.plates[seat].some(c=>c.kind===11)
      : v.phase==='Choose a card or a number trade');
    const picks=multiple?FGDrag.selection(sushi?2:me.rack.length):null;
    function legal(ids){
      if(ids.length===1)return !!choose('card',ids[0]);
      return sushi?ids.length===2:validTrade(me.rack.filter(c=>ids.includes(c.id)));
    }
    function play(ids){
      if(!legal(ids))return;
      if(ids.length===1)return choose('card',ids[0])();
      sendAction({type:'specialGroup',round:v.id,turn:v.turn,ids});
    }
    for(const c of me.rack){
      const b=handFace(row,c,choose('card',c.id),sushi);
      if(!picks||!choose('card',c.id))continue;
      b.onclick=()=>picks.toggle(c.id,b);
      FGDrag.bind(b,hit=>legal(picks.keys(c.id))?FGDrag.within(hit,table):null,
        ()=>play(picks.keys(c.id)),()=>picks.nodes(c.id,b),picks.clear);
    }
    if(picks)cardElement(hand,'button',sushi?'Pick selected dishes':'Trade selected cards','castle-action').onclick=()=>play(picks.all());
    const actions=cardElement(hand,'div','','castle-row');
    v.choices.forEach((m,i)=>{
      if(m.card==null && m.target==null) cardElement(actions,'button',m.label,'castle-action').onclick=()=>submit(i);
    });
  }
  function makeDeck(counts) {
    const deck=[];
    counts.forEach((count,kind)=>{for(let j=0;j<count;j++) deck.push({id:deck.length,kind});});
    shuffleDeck(deck);
    return deck;
  }
  function freshSeats(fn) {return gameState.players.map((_,i)=>fn(i));}
  function dishScore(plate) {
    const qty=Array(12).fill(0);
    let wasabi=0,nigiri=0;
    for(const c of plate){
      qty[c.kind]++;
      if(c.kind===9) wasabi++;
      if(c.kind>=6 && c.kind<=8){
        nigiri+=(c.kind-5)*(wasabi?3:1);
        if(wasabi) wasabi--;
      }
    }
    return nigiri+5*Math.floor(qty[0]/2)+10*Math.floor(qty[1]/3)+[0,1,3,6,10,15][Math.min(qty[2],5)];
  }
  function splitPoints(scores,values,mark,points) {
    const seats=values.flatMap((v,i)=>v===mark?[i]:[]);
    for(const i of seats) scores[i]+=Math.trunc(points/seats.length);
    return seats.length;
  }
  function beginDraft(g) {
    const t=g.public;
    t.round++;t.plates=freshSeats(()=>[]);t.ready=freshSeats(()=>false);
    g.first=freshSeats(()=>null);g.picks=freshSeats(()=>null);
    tableDeal(g,12-gameState.players.length);
    nextPicker(g);
  }
  function nextPicker(g) {
    const pending=gameState.players.map((p,i)=>!g.public.ready[i]?i:-1).filter(i=>i>=0);
    gameState.turnIndex=pending.find(i=>gameState.players[i].isBot)??pending[0];
  }
  function scoreDraft(g) {
    const t=g.public,delta=t.plates.map(dishScore);
    const maki=t.plates.map(cards=>cards.reduce((n,c)=>n+(c.kind>=3 && c.kind<=5?c.kind-2:0),0));
    const top=Math.max(...maki);
    if(top && splitPoints(delta,maki,top,6)===1){
      const second=Math.max(0,...maki.filter(n=>n<top));
      if(second) splitPoints(delta,maki,second,3);
    }
    t.plates.forEach((cards,i)=>{t.puddings[i]+=cards.filter(c=>c.kind===10).length;});
    if(t.round===3){
      const high=Math.max(...t.puddings),low=Math.min(...t.puddings);
      if(high!==low){
        splitPoints(delta,t.puddings,high,6);
        if(delta.length>2) splitPoints(delta,t.puddings,low,-6);
      }
      const totals=g.score.map((v,i)=>v+delta[i]);
      const leaders=totals.map((v,i)=>v===Math.max(...totals)?i:-1).filter(i=>i>=0);
      const dessert=Math.max(...leaders.map(i=>t.puddings[i]));
      fgFinish(g,delta,true,'Three rounds scored, including pudding.',false,leaders.filter(i=>t.puddings[i]===dessert));
    } else {
      g.note='Round '+t.round+' points · '+delta.map((v,i)=>gameState.players[i].name+' '+v).join(' · ');
      g.score=g.score.map((v,i)=>v+delta[i]);
      beginDraft(g);
    }
  }
  function lock(g,seat,ids) {
    const t=g.public;
    g.first[seat]=null;g.picks[seat]=ids;t.ready[seat]=true;
    if(t.ready.includes(false)) return nextPicker(g);
    const hands=gameState.players.map(p=>p.rack);
    hands.forEach((rack,i)=>{
      const plate=t.plates[i],ids=g.picks[i];
      const sticks=ids.length===2?plate.splice(plate.findIndex(c=>c.kind===11),1)[0]:null;
      for(const id of ids) plate.push(rack.splice(rack.findIndex(c=>c.id===id),1)[0]);
      if(sticks) rack.push(sticks);
    });
    t.step++;
    if(!hands[0].length) return scoreDraft(g);
    hands.forEach((rack,i)=>{gameState.players[fgNext(i)].rack=rack;});
    t.ready.fill(false);g.picks.fill(null);nextPicker(g);
  }
  const sushiRules={
    name:'Sushi Go!',min:2,max:5,deck:108,render,
    description:'Pick a dish, pass your hand, score the best meal.',
    help:[
      ['Deal','Start with 10 cards each for two players, 9 for three, 8 for four, or 7 for five.'],
      ['Pick and pass','Everyone picks privately. Once all picks are ready, reveal them together and pass the hands left. Play three rounds.'],
      ['Make sets','Two tempura score 5. Three sashimi score 10. One to five dumplings score 1, 3, 6, 10 or 15. Nigiri score 1–3 each. An earlier unused wasabi triples the next nigiri.'],
      ['Maki and chopsticks','Most maki icons score 6, second most score 3. Ties split points. A tie for first skips second. Trade chopsticks already on your plate to take two cards on a later pick.'],
      ['Dessert','After round three, most puddings gain 6 and fewest lose 6. Split ties and round toward zero. Equal counts score nothing. Two players skip the penalty. Highest total wins, with puddings breaking ties.']
    ],
    canAct:(g,s)=>s>=0 && !g.public.ready[s],
    turnToken:(g,s)=>g.public.step*3+(g.first[s]!=null?1:0),
    prompt:(g,s)=>g.public.ready[s]?'Pick locked · waiting for the table':g.first[s]!=null?'Pick a second dish or keep one':'Pick a dish',
    start(g){
      g.stock=makeDeck(dishes.map(d=>d[2]));
      Object.assign(g.public,{round:0,step:0,puddings:fgZeros()});
      g.phase='Pick a dish';beginDraft(g);
    },
    moves(g,s,rack,add){
      if(g.public.ready[s]) return;
      const plate=g.public.plates[s],first=g.first[s];
      if(first!=null) add('Keep one dish',()=>lock(g,s,[first]),0);
      for(const c of rack){
        if(c.id===first) continue;
        const weight=1+dishScore([...plate,c])-dishScore(plate)+(c.kind===10?2:0)+(c.kind>=3&&c.kind<=5?(c.kind-2)*0.5:0);
        add('Pick '+dishes[c.kind][0],()=>{
          if(first!=null) lock(g,s,[first,c.id]);
          else if(rack.length>1 && plate.some(d=>d.kind===11)) g.first[s]=c.id;
          else lock(g,s,[c.id]);
        },weight,c);
      }
    }
  };
  registerTable('sushigo',sushiRules);
  // Choice indexes are stable for each seat until it acts or the hands pass.
  const baseAction=applyFamilyAction,baseBot=fgBot;
  applyFamilyAction=function(pid,a){
    const rules=tableGames.get(gameState.mode);
    if(a?.type==='specialGroup'){
      const mode=gameState.mode,g=gameState.family,s=gameState.players.findIndex(p=>p.id===pid);
      if(!['sushigo','sleepingqueens'].includes(mode)||gameState.status!=='playing'||!gameState.players[s]?.connected||
        a.round!==g.id||!Array.isArray(a.ids)||a.ids.length<2||a.ids.length>5||new Set(a.ids).size!==a.ids.length)return;
      const rack=gameState.players[s].rack,cards=a.ids.map(id=>rack.find(c=>c.id===id));
      if(cards.includes(undefined))return;
      if(mode==='sushigo'){
        if(a.turn!==rules.turnToken(g,s)||!rules.canAct(g,s)||g.first[s]!=null||
          cards.length!==2||!g.public.plates[s].some(c=>c.kind===11))return;
        lock(g,s,a.ids.slice());
      }else{
        if(s!==gameState.turnIndex||!g.trade||a.turn!==g.turn||!validTrade(cards))return;
        spend(g,rack,cards);endCourtTurn(g);
      }
      g.turn++;broadcastState();scheduleBotIfNeeded();return;
    }
    if(!rules?.turnToken) return baseAction(pid,a);
    const s=gameState.players.findIndex(p=>p.id===pid),g=gameState.family;
    if(!gameState.players[s]?.connected || gameState.status!=='playing' || !rules.canAct(g,s) ||
      a?.type!=='familyMove' || a.round!==g.id || a.turn!==rules.turnToken(g,s) || !Number.isInteger(a.choice)) return;
    const move=fgMoves(s)[a.choice];
    if(!move) return;
    move.run();g.turn++;broadcastState();scheduleBotIfNeeded();
  };
  fgBot=function(p){
    const rules=tableGames.get(gameState.mode);
    if(!rules?.turnToken) return baseBot(p);
    const s=gameState.players.indexOf(p),g=gameState.family;
    applyMoveAction(p.id,{type:'familyMove',round:g.id,turn:rules.turnToken(g,s),choice:fgBotChoice(s)});
  };

  function drawCourt(g) {
    if(!g.stock.length){g.stock=g.discard.splice(0);shuffleDeck(g.stock);}
    return g.stock.pop();
  }
  function refill(g,seat) {
    const rack=gameState.players[seat].rack;
    while(rack.length<5) rack.push(drawCourt(g));
  }
  function spend(g,rack,cards){for(const c of cards){fgRemove(rack,[c]);g.discard.push(c);}}
  function compatible(won,q){return !(q===3 && won.includes(4) || q===4 && won.includes(3));}
  function courtPoints(won){return won.reduce((n,q)=>n+queens[q][1],0);}
  function endCourtTurn(g) {
    const t=g.public,limit=gameState.players.length<=3?5:4;
    const points=t.won.map(courtPoints);
    const winners=points.flatMap((p,i)=>p>=10*limit || t.won[i].length>=limit?[i]:[]);
    if(winners.length || !t.asleep.includes(true)){
      return fgFinish(g,points,true,winners.length?'Queen collection complete.':'Every queen is awake.',false,winners.length?winners:null);
    }
    refill(g,g.actor);
    tableNext(g.actor);g.actor=gameState.turnIndex;
    g.attack=null;g.trade=false;g.phase='Play a card or trade';
  }
  function wake(g,seat,i) {
    const t=g.public,q=g.beds[i],label=queens[q][0]+' Queen';
    if(!compatible(t.won[seat],q)){
      g.note=label+' stays asleep because cats and dogs cannot share a court.';
      return endCourtTurn(g);
    }
    g.beds[i]=null;t.asleep[i]=false;t.won[seat].push(q);
    g.note=gameState.players[seat].name+' woke the '+label+'.';
    if(q===9 && t.asleep.includes(true)){g.phase='Rose bonus · choose another queen';return;}
    endCourtTurn(g);
  }
  function attackResult(g,blocked){
    const a=g.attack, t=g.public;
    if(blocked){
      g.note=gameState.players[a.owner].name+' blocked the '+powers[a.kind].toLowerCase()+'.';
      refill(g,a.owner);return endCourtTurn(g);
    }
    if(a.kind===3){
      gameState.turnIndex=g.actor;g.phase='Choose an empty bed';return;
    }
    t.won[a.owner].splice(t.won[a.owner].indexOf(a.queen),1);
    t.won[g.actor].push(a.queen);
    g.note=gameState.players[g.actor].name+' took the '+queens[a.queen][0]+' Queen.';
    endCourtTurn(g);
  }
  function validTrade(cards){
    if(cards.length<2||cards.some(c=>!c.number))return false;
    return cards.reduce((sum,c)=>sum+c.number,0)===2*Math.max(...cards.map(c=>c.number));
  }
  function tradeGroups(rack) {
    const nums=rack.filter(c=>c.number),groups=new Map();
    for(let mask=1;mask<2**nums.length;mask++){
      const group=nums.filter((_,i)=>mask & (1<<i)).sort((a,b)=>a.number-b.number);
      if(group.length<2) continue;
      const last=group.at(-1).number, rest=group.slice(0,-1);
      if(rest.reduce((n,c)=>n+c.number,0)!==last) continue;
      const label=rest.map(c=>c.number).join(' + ')+' = '+last;
      groups.set(label,group);
    }
    return groups;
  }
  registerTable('sleepingqueens',{
    name:'Sleeping Queens',min:2,max:5,deck:79,render,
    description:'Wake queens and protect your court.',
    help:[
      ['Deal','Twelve queens start face down. Each player starts with five cards. On your turn, play a power card or trade cards, then refill your hand.'],
      ['Win','With 2–3 players, collect 5 queens or 50 points. With 4–5, collect 4 queens or 40 points. If all queens wake first, most points wins.'],
      ['Wake and defend','A king wakes a queen. A knight steals one. A potion sends one back to bed. Answer a knight with a dragon, or a potion with a wand. The Rose Queen wakes another queen. Cat and Dog cannot stay together.'],
      ['Jester','Reveal the top card. A power card joins your hand and gives you another turn. A number counts around the table from you. That player wakes a queen.'],
      ['Trade','Trade any one card, two equal numbers, or numbers that form a sum such as 2 + 3 = 5. Refill to five after your turn.']
    ],
    start(g){
      g.stock=makeDeck([8,4,3,4,3,5]);
      for(let n=1;n<=10;n++) for(let j=0;j<4;j++) g.stock.push({id:g.stock.length,number:n});
      shuffleDeck(g.stock);tableDeal(g,5);
      g.beds=queens.map((_,i)=>i);shuffleDeck(g.beds);
      g.public.asleep=g.beds.map(()=>true);g.public.won=freshSeats(()=>[]);
      g.actor=gameState.turnIndex;g.phase='Play a card or trade';g.trade=false;g.attack=null;
    },
    moves(g,s,rack,add){
      const t=g.public;
      if(g.phase==='Choose an empty bed'){
        t.asleep.forEach((occupied,i)=>{
          if(occupied) return;
          add('Return to bed '+(i+1),()=>{
            const a=g.attack,won=t.won[a.owner];
            won.splice(won.indexOf(a.queen),1);g.beds[i]=a.queen;t.asleep[i]=true;
            g.note=queens[a.queen][0]+' Queen returned to bed '+(i+1)+'.';endCourtTurn(g);
          },1,null,'slot'+i);
        });
        return;
      }
      if(g.phase==='Choose a sleeping queen' || g.phase.startsWith('Rose bonus')){
        t.asleep.forEach((occupied,i)=>{
          if(occupied) add('Wake queen '+(i+1),()=>wake(g,s,i),1,null,'slot'+i);
        });return;
      }
      if(g.attack){
        const a=g.attack,needed=a.kind===1?2:4;
        if(a.owner!=null){
          for(const c of rack) if(c.kind===needed) add('Defend with '+powers[needed],()=>{spend(g,rack,[c]);attackResult(g,true);},9,c);
          add('Allow '+powers[a.kind].toLowerCase(),()=>attackResult(g,false),0);return;
        }
        t.won.forEach((won,owner)=>{
          if(owner===s) return;
          for(const q of won){
            if(a.kind===1 && !compatible(t.won[s],q)) continue;
            add('Choose '+queens[q][0]+' Queen',()=>{
              a.queen=q;a.owner=owner;
              if(gameState.players[owner].rack.some(c=>c.kind===needed)){
                gameState.turnIndex=owner;g.phase='Defend or allow the '+powers[a.kind].toLowerCase();
                g.note=gameState.players[s].name+' targeted the '+queens[q][0]+' Queen.';
              }else attackResult(g,false);
            },queens[q][1],null,'queen'+q);
          }
        });return;
      }
      function trade(cards){spend(g,rack,cards);endCourtTurn(g);}
      if(g.trade){
        for(const c of rack) add('Trade one card',()=>trade([c]),c.number?2:0,c);
        for(const [label,cards] of tradeGroups(rack)) add('Trade '+label,()=>trade(cards),cards.length+2);
        add('Cancel trade',()=>{g.trade=false;g.phase='Play a card or trade';},-1);
        return;
      }
      for(const c of rack){
        if(c.number) continue;
        if(c.kind===0) add('Play king',()=>{spend(g,rack,[c]);g.phase='Choose a sleeping queen';},12,c);
        if(c.kind===1 || c.kind===3){
          const usable=t.won.some((won,i)=>i!==s && won.some(q=>c.kind===3 || compatible(t.won[s],q)));
          if(usable) add('Play '+powers[c.kind],()=>{spend(g,rack,[c]);g.attack={kind:c.kind};g.phase='Choose an opponent’s queen';},c.kind===1?10:5,c);
        }
        if(c.kind===5) add('Play jester',()=>{
          spend(g,rack,[c]);const reveal=drawCourt(g);
          if(!reveal.number){rack.push(reveal);g.note='Jester revealed '+powers[reveal.kind]+'. Play again.';return;}
          g.discard.push(reveal);gameState.turnIndex=fgNext(s,reveal.number-1);
          g.phase='Choose a sleeping queen';
          g.note='Jester drew '+reveal.number+' · '+gameState.players[gameState.turnIndex].name+' wakes a queen.';
        },8,c);
      }
      add('Trade cards',()=>{g.trade=true;g.phase='Choose a card or a number trade';},1);
    }
  });
  for (const [id,cards] of [['sushigo',[{kind:0},{kind:9},{kind:7}]],['sleepingqueens',[{kind:0},{kind:2},{number:5}]]]) {
    const panel=$('help-panel-'+id);
    cardElement(panel,'h4','Example cards');
    const row=cardElement(panel,'div','','special-rack');
    cards.forEach(c=>handFace(row,c,null,id==='sushigo'));
  }
})();
