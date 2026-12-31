// All money on the property board is local to the match. Cosmetics use the viewer's profile.
(() => {
  const mode='monopoly', cost=300000;
  const themes=[
    ['basic','Civic Exchange','#ecdfbd','#183e40'],
    ['metro','Manhattan Art Deco','#cfaa6f','#342c29'],
    ['riviera','Riviera Waterfront','#90c6ce','#164852'],
    ['alpine','Alpine Chalets','#c6b9a9','#41382e'],
    ['mesa','Adobe Courtyards','#df9c74','#663c30'],
    ['london','London Townhouses','#aab9a2','#2b4037'],
    ['delft','Delft Canal Porcelain','#e8f0f6','#163b71','Cobalt brushwork on white porcelain along a Dutch canal.'],
    ['havana','Havana in Stained Glass','#f8df93','#58303c','Leaded glass frames jewel-colored Havana townhouses.'],
    ['kyoto','Kyoto Woodblock','#efdfbc','#6f302d','Kyoto’s wooden merchant houses in a traditional woodblock print.'],
    ['painted','Painted Ladies in Watercolor','#f1deea','#59435f','Watercolor washes across San Francisco’s Victorian façades.'],
    ['chicago','Chicago Blueprint','#cdeaf3','#103554','Cyan drafting lines trace Chicago skyscrapers on navy.']
  ];
  const pieces=['Building','Vehicle','Key','Hat','Bridge','Train','Lamp','Door'];
  const groups=['#8c5941','#73bade','#c26799','#f19a42','#d34c4b','#f0cd4b','#4e9865','#5279b4'];
  const streets=['GO','Mill Lane','Community','Foundry Row','Income Tax','North Station','Willow St','Chance','Birch St','Cedar St','Jail / Visiting','Rose Court','Electric Works','Lilac Court','Orchid Court','East Station','Market Lane','Community','Arcade Lane','Exchange St','Free Parking','Theater Row','Chance','Opera Row','Gallery Row','South Station','Marina Way','Harbor Way','Water Works','Beacon Way','Go to Jail','Garden Square','Park Square','Community','Embassy Square','West Station','Chance','Palace Drive','Luxury Tax','Crown Drive'];
  const lots=[[1,3],[6,8,9],[11,13,14],[16,18,19],[21,23,24],[26,27,29],[31,32,34],[37,39]];
  const stations=[5,15,25,35],utilities=[12,28];
  const prices=[60,60,100,100,120,140,140,160,180,180,200,220,220,240,260,260,280,300,300,320,350,400];
  const rents=[2,4,6,6,8,10,10,12,14,14,16,18,18,20,22,22,24,26,26,28,35,50];
  const group=i=>lots.findIndex(list=>list.includes(i));
  const value=i=>stations.includes(i)?200:utilities.includes(i)?150:prices[lots.flat().indexOf(i)]||0;
  function squarePurpose(i){
    if(stations.includes(i))return 'Station · rent rises with each station owned.';
    if(utilities.includes(i))return 'Utility · rent depends on the dice roll.';
    if(value(i))return 'Street · collect the color group to build.';
    switch(streets[i]){
      case 'GO':return 'Collect $200 when you pass GO.';
      case 'Income Tax':return 'Pay $200 to the bank.';
      case 'Luxury Tax':return 'Pay $100 to the bank.';
      case 'Go to Jail':return 'Move directly to jail.';
      case 'Jail / Visiting':return 'Just visiting when you land here.';
      case 'Free Parking':return 'Rest here for this turn.';
      default:return 'Draw a '+streets[i]+' card.';
    }
  }
  function squareArt(el,i){
    el.style.backgroundPosition=(i%8*100/7)+'% '+(Math.floor(i/8)*25)+'%';
  }
  const buildCost=i=>50*(1+Math.floor(group(i)/2));
  const die=()=>1+Math.floor(Math.random()*6);
  const player=s=>gameState.players[s];
  const seats=()=>gameState.players.map((_,i)=>i);
  const ownSet=(t,s,i)=>group(i)>=0&&lots[group(i)].every(j=>t.owner[j]===s&&!t.mortgage[j]);
  function deedRent(t,i){
    const own=t.owner[i];
    if(t.mortgage[i])return 0;
    if(stations.includes(i))return 25*2**(stations.filter(j=>t.owner[j]===own).length-1);
    if(utilities.includes(i))return t.dice.reduce((a,b)=>a+b,0)*(utilities.every(j=>t.owner[j]===own)?10:4);
    const base=rents[lots.flat().indexOf(i)];
    return base*(t.level[i]?[0,5,15,35,45,55][t.level[i]]:ownSet(t,own,i)?2:1);
  }
  function nextSeat(s,predicate){do{s=fgNext(s);}while(!predicate(s));return s;}
  const turnLimit=40;
  function netWorth(t,s){
    return t.owner.reduce((sum,owner,i)=>owner===s?sum+value(i)/(t.mortgage[i]?2:1)+t.level[i]*buildCost(i):sum,t.money[s]);
  }
  function endTurn(g,s){
    const t=g.public;
    if(!t.repeat||t.out[s]){
      t.turns[s]++;
      const remaining=seats().filter(i=>!t.out[i]);
      if(remaining.every(i=>t.turns[i]>=turnLimit)){
        const ranked=remaining.sort((a,b)=>netWorth(t,b)-netWorth(t,a)||t.money[b]-t.money[a]||a-b);
        return tableWin(g,ranked[0],'Turn limit · highest net worth $'+netWorth(t,ranked[0]));
      }
    }
    gameState.turnIndex=t.repeat&&!t.out[s]?s:nextSeat(s,i=>!t.out[i]);
    if(!t.repeat||t.out[s])t.doubles=0;
    t.repeat=false;g.phase='Roll';t.debt=null;
  }
  function jail(g,s){
    const t=g.public;t.pos[s]=10;t.jail[s]=3;t.repeat=false;
    g.note=player(s).name+' goes to jail.';endTurn(g,s);
  }
  function pay(g,s,amount,to){
    const t=g.public;
    if(t.money[s]<amount){t.debt={amount,to};g.phase='Settle debt';return;}
    t.money[s]-=amount;if(to!==null)t.money[to]+=amount;
    endTurn(g,s);
  }
  function arrive(g,s){
    const t=g.public,i=t.pos[s];
    if(value(i)){
      if(t.owner[i]===null){g.phase='Buy or auction';return;}
      if(t.owner[i]!==s){const fee=deedRent(t,i);g.note=streets[i]+' · rent $'+fee;pay(g,s,fee,t.owner[i]);return;}
    }
    if(i===30)return jail(g,s);
    if([2,17,33,7,22,36].includes(i)){
      const deck=[7,22,36].includes(i)?'Chance':'Community';
      const cards=g.decks[deck],event=cards.shift();cards.push(event);
      const [label,amount]=events[deck][event];t.card={deck,label};g.note=deck+' · '+label;
      if(amount==='jail')return jail(g,s);
      if(amount==='go'){t.pos[s]=0;t.money[s]+=200;}
      else if(amount<0)return pay(g,s,-amount,null);
      else t.money[s]+=amount;
    }
    if(i===4||i===38)return pay(g,s,i===4?200:100,null);
    endTurn(g,s);
  }
  const events={
    Chance:[['Advance to GO. Collect $200.','go'],['Renovation grant. Collect $100.',100],['Repair the roof. Pay $75.',-75],['Go directly to jail.','jail'],['Sell an easement. Collect $50.',50],['Survey fee. Pay $25.',-25]],
    Community:[['Neighborhood dividend. Collect $100.',100],['Insurance rebate. Collect $50.',50],['Street repairs. Pay $100.',-100],['Planning fee. Pay $50.',-50],['Advance to GO. Collect $200.','go'],['Garden prize. Collect $25.',25]]
  };
  function roll(g,s){
    const t=g.public;t.rollFrom=t.pos.slice();t.rollActor=s;t.rollPhase=g.phase;t.dice=[die(),die()];t.serial++;FGDice.stamp(t);t.card=null;
    const [a,b]=t.dice;
    if(t.jail[s]){
      if(a===b)t.jail[s]=0;
      else if(--t.jail[s]>0){g.note='Still in jail.';return endTurn(g,s);}
      else {g.note='Released after three turns.';}
    }else{
      t.repeat=a===b;t.doubles=t.repeat?t.doubles+1:0;
      if(t.doubles===3)return jail(g,s);
    }
    const dest=t.pos[s]+a+b;if(dest>=40)t.money[s]+=200;
    t.pos[s]=dest%40;g.note=player(s).name+' landed on '+streets[t.pos[s]]+'.';arrive(g,s);
  }
  function manage(g,s,add){
    const t=g.public;
    streets.forEach((name,i)=>{
      if(t.owner[i]!==s)return;
      const groupLots=lots[group(i)]||[i],levels=groupLots.map(j=>t.level[j]),price=buildCost(i);
      if(ownSet(t,s,i)&&t.level[i]<5&&t.level[i]===Math.min(...levels)&&t.money[s]>=price&&g.phase==='Roll')
        add('Build '+(t.level[i]===4?'hotel':'house')+' · '+name+' $'+price,()=>{t.money[s]-=price;t.level[i]++;},t.money[s]>price+200?3:-2);
      if(t.level[i]>0&&t.level[i]===Math.max(...levels))
        add('Sell building · '+name+' +$'+price/2,()=>{t.level[i]--;t.money[s]+=price/2;},g.phase==='Settle debt'?2:-3);
      if(!t.mortgage[i]&&Math.max(...levels)===0)
        add('Mortgage '+name+' +$'+value(i)/2,()=>{t.mortgage[i]=true;t.money[s]+=value(i)/2;},g.phase==='Settle debt'?3:-3);
      const redeem=Math.ceil(value(i)*.55);
      if(t.mortgage[i]&&t.money[s]>=redeem&&g.phase==='Roll')
        add('Redeem '+name+' $'+redeem,()=>{t.mortgage[i]=false;t.money[s]-=redeem;},t.money[s]>redeem+250?4:-2);
    });
  }
  function auctionNext(g,after){
    const t=g.public,a=t.auction;
    const eligible=i=>!t.out[i]&&!a.passed.includes(i)&&i!==a.leader&&t.money[i]>=a.bid+10;
    if(seats().some(eligible)){gameState.turnIndex=nextSeat(after,eligible);return;}
    if(a.leader!==null){t.owner[a.lot]=a.leader;t.money[a.leader]-=a.bid;g.note=player(a.leader).name+' bought '+streets[a.lot]+' for $'+a.bid;}
    const mover=a.mover;t.auction=null;endTurn(g,mover);
  }
  const help=[
    ['Choose your piece','Everyone can choose immediately. The host awards a piece to the first request it receives. Each player keeps one piece for the whole match.'],
    ['Move and buy','Start with $1,500 in board money. Roll two dice. Passing GO pays $200. Buy an unowned deed at its price or send it to auction. Bidders raise by $10 or pass. Pay rent when you land on another player’s active deed.'],
    ['Develop and borrow','Own a whole street color to double bare rent. Before rolling, build evenly across the group. Four houses upgrade to a hotel. Sell buildings evenly for half price. Mortgage an unimproved group’s individual deeds for half their price and redeem for 55%. Mortgaged deeds collect no rent.'],
    ['Family edition rules','Doubles roll again. Three doubles send you to jail. Roll doubles to leave, pay $50 before rolling, or leave free on your third failed roll. Draw from two shuffled six-card decks. The bank has unlimited buildings. This edition uses its own streets and rent schedule, with bank auctions and no private trades.'],
    ['Win','If you owe money, sell buildings or mortgage deeds to pay. Bankruptcy gives your assets to the creditor, or returns them to the bank. Last player standing wins. If several remain after 40 turns each, highest net worth wins (cash plus deeds and buildings, mortgaged deeds at half price). Cash breaks ties, then seat order. A human winner receives 500,000 Family Coins in total before any separate streak or birthday award. Board dollars cannot buy shop sets.']
  ];
  registerTable(mode,{name:'Monopoly',min:2,max:8,deck:0,description:'Buy streets, collect rent and build a property empire.',help,
    start(g){
      const per=v=>seats().map(()=>v);
      Object.assign(g.public,{turns:per(0),piece:per(null),pos:per(0),money:per(1500),out:per(false),jail:per(0),owner:Array(40).fill(null),level:Array(40).fill(0),mortgage:Array(40).fill(false),dice:[],serial:0,doubles:0,repeat:false,card:null,auction:null});
      g.decks={};for(const [name,cards] of Object.entries(events)){g.decks[name]=cards.map((_,i)=>i);shuffleDeck(g.decks[name]);}
      g.phase='Choose your piece';g.stock=[];gameState.players.forEach(p=>p.rack=[]);
      gameState.turnIndex=seats().find(i=>player(i).isBot)??0;
    },
    canAct:(g,s)=>s>=0&&(g.phase==='Choose your piece'?g.public.piece[s]===null:gameState.turnIndex===s),
    turnToken:g=>g.phase==='Choose your piece'?'pick':g.turn,
    moves(g,s,r,add){
      const t=g.public;
      if(g.phase==='Choose your piece'){
        // Keep all eight wire indexes fixed even when a competing request arrives.
        pieces.forEach((name,i)=>add(name,()=>{
          if(t.piece.includes(i))return;
          t.piece[s]=i;const waiting=seats().filter(j=>t.piece[j]===null);
          if(waiting.length){gameState.turnIndex=waiting.find(j=>player(j).isBot)??waiting[0];return;}
          g.phase='Roll';gameState.turnIndex=fgNext(g.dealer);
        },t.piece.includes(i)?-10:1,null,i));return;
      }
      if(g.phase==='Roll'){
        add('Roll dice',()=>roll(g,s),1);
        if(t.jail[s]&&t.money[s]>=50)add('Pay $50 bail',()=>{t.money[s]-=50;t.jail[s]=0;},0);
        manage(g,s,add);return;
      }
      if(g.phase==='Buy or auction'){
        const lot=t.pos[s],price=value(lot);
        if(t.money[s]>=price)add('Buy deed · $'+price,()=>{t.owner[lot]=s;t.money[s]-=price;endTurn(g,s);},4);
        add('Auction deed',()=>{t.auction={lot,mover:s,bid:0,leader:null,passed:[]};g.phase='Auction';auctionNext(g,s);},0);return;
      }
      if(g.phase==='Auction'){
        const a=t.auction,bid=a.bid+10;
        add('Bid $'+bid,()=>{a.bid=bid;a.leader=s;auctionNext(g,s);},bid<=value(a.lot)&&t.money[s]-bid>75?3:0);
        add('Pass auction',()=>{a.passed.push(s);auctionNext(g,s);},1);return;
      }
      const debt=t.debt;
      if(t.money[s]>=debt.amount){add('Pay $'+debt.amount,()=>pay(g,s,debt.amount,debt.to),5);return;}
      manage(g,s,add);
      add('Declare bankruptcy',()=>{
        if(debt.to!==null)t.money[debt.to]+=t.money[s];t.money[s]=0;t.out[s]=true;
        t.owner.forEach((owner,i)=>{if(owner===s){t.owner[i]=debt.to;if(debt.to===null){t.level[i]=0;t.mortgage[i]=false;}}});
        const live=seats().filter(i=>!t.out[i]);
        if(live.length===1)tableWin(g,live[0],'Last property owner standing');else endTurn(g,s);
      },-10);
    },render
  });
  function skin(el,theme){
    if (paintCartoonBoard(el,theme[0])) return;
    const [id,,light,dark]=theme;
    el.dataset.estateTheme=id;
    el.style.setProperty('--estate-squares','url("estate-art/'+id+'-squares.webp")');
    el.style.setProperty('--estate-light',light);el.style.setProperty('--estate-dark',dark);
    el.style.setProperty('--estate-scene','url("estate-art/'+(id==='basic'?'civic':id)+'.webp")');
  }
  const miniatureThemes=['basic','metro','riviera','alpine','mesa','london','delft','havana','kyoto','painted','chicago','cartoon-orbit','cartoon-reef','cartoon-cloud','cartoon-dino','cartoon-moth'];
  function token(el,theme,i){
    const icon=cardElement(el,'span','','estate-token');
    icon.title=pieces[i];icon.setAttribute('aria-label',pieces[i]);
    const index=Math.max(0,miniatureThemes.indexOf(theme[0])), row=index%4;
    const url='estate-art/miniatures-'+Math.floor(index/4)+'.webp';
    icon.style.backgroundImage='url("'+url+'")';
    icon.style.backgroundSize='800% 400%';
    icon.style.backgroundPosition=(i*100/7)+'% '+(row*100/3)+'%';
    // The atlas has true alpha and isolated, uniformly sized cells.
    FGBoardTable.token(icon,url,row*8+i,8,4);
    return icon;
  }
  function preview(stage,theme){
    const board=cardElement(stage,'div','','estate-board'),center=cardElement(board,'div','','estate-center');
    const deed=cardElement(center,'div','','estate-deed');squareArt(cardElement(deed,'div','','estate-square-preview'),1);cardElement(deed,'strong',streets[1]);cardElement(deed,'span','Price $'+value(1));
    for(let i=0;i<40;i++){const cell=cardElement(board,'div','','estate-space');cell.style.gridArea=(i<=10?11:i<20?21-i:i<=30?1:i-29)+' / '+(i<=10?11-i:i<20?1:i<=30?i-19:11);squareArt(cell,i);cardElement(cell,'small',String(i+1));if(i===1||i===11)token(cell,theme,i===1?0:1);}
  }
  const currentTheme=registerBoardShop({mode,title:'Monopoly sets',themes,ownedKey:'estateSets',selectedKey:'estateTheme',cost,skin,token,preview});
  let inspectIndex=null,lastGame='';
  function showDice(stage,t,id){
    if(!t.dice.length)return false;
    const key=id+'/'+t.serial;
    if(stage.dataset.roll!==key){
      stage.dataset.roll=key;stage.replaceChildren();
      const track=cardElement(stage,'div','','estate-dice');
      t.dice.forEach(()=>{const slot=cardElement(track,'span','','estate-die');slot.style.cssText='display:block;width:1em;aspect-ratio:1;background:none!important;border:0!important;box-shadow:none!important';});
      track.setAttribute('aria-label','Rolled '+t.dice.join(' and '));
    }
    return FGDice.mount('monopoly',id,t.serial,[...stage.querySelectorAll('.estate-die')],t.dice,[],'#b81930','#fffae9');
  }
  const compactStats=matchMedia('(max-height:600px), (max-width:650px) and (max-height:899px)');
  let statsExpanded=false;
  compactStats.addEventListener('change',()=>{
    const panel=document.querySelector('.estate-game:not(.life-game) .estate-stats');
    if(panel)panel.open=!compactStats.matches||statsExpanded;
  });
  let diceLane;
  function fitCrowdedDice(){
    const lane=diceLane,center=lane?.parentElement,root=center?.closest('#screen-game');
    if(!lane||!center||!root)return;
    lane.classList.remove('fg-cash-dice-relocated');
    const table=root.querySelector('.fg-board-table'),deed=center.querySelector('.estate-deed'),track=lane.querySelector('.estate-dice');
    const portrait=matchMedia('(max-width:420px) and (orientation:portrait)').matches;
    const landscape=matchMedia('(max-width:700px) and (max-height:350px) and (orientation:landscape)').matches;
    if((!portrait&&!landscape)||root.hasAttribute('data-wide-mascots')||!table||Number(table.dataset.seatCount)<(portrait?5:7)||table.querySelector('.studio-pet:not([data-local-pet][data-team="poke-smiley"])')||!deed||!track)return;
    const R=e=>e.getBoundingClientRect(), intersect=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    if(!intersect(R(deed),R(track)))return;
    const board=R(center.parentElement),centerRect=R(center),deedRect=R(deed);
    // The tabletop wrapper uses display:contents on board games and has no
    // layout box. A zero rectangle is not a real visible clipping boundary.
    const view=R(root);
    const obstacles=[...[...root.querySelectorAll('.fg-table-seat,#card-hand-dock,header,.fg-rail-tools,.fg-local-mascot')].map(R)].filter(r=>r.width&&r.height);
    const zoom=lane.currentCSSZoom||1;
    const edges={left:Math.max(0,view.left),top:Math.max(0,view.top),right:Math.min(innerWidth,view.right),bottom:Math.min(innerHeight,view.bottom)};
    for(let p=center;p&&p!==root;p=p.parentElement){
      const r=R(p),g=getComputedStyle(p);if(!r.width||!r.height)continue;
      if(/^(hidden|clip|scroll|auto)$/.test(g.overflowX)){edges.left=Math.max(edges.left,r.left);edges.right=Math.min(edges.right,r.right);}
      if(/^(hidden|clip|scroll|auto)$/.test(g.overflowY)){edges.top=Math.max(edges.top,r.top);edges.bottom=Math.min(edges.bottom,r.bottom);}
    }
    const fits=(a,inside)=>{
      const margin=inside?1:3;
      return a.left>=edges.left+margin&&a.top>=edges.top+margin&&a.right<=edges.right-margin&&a.bottom<=edges.bottom-margin&&
        !obstacles.some(b=>intersect(a,b))&&!intersect(a,deedRect)&&
        (inside?(a.left>=centerRect.left+3&&a.right<=centerRect.right-3&&a.top>=centerRect.top+3&&a.bottom<=centerRect.bottom-3):!intersect(a,board));
    };
    lane.classList.add('fg-cash-dice-relocated');
    for(const axis of ['row','column']){
      lane.style.setProperty('--fg-cash-dice-axis',axis);
      lane.style.setProperty('--fg-cash-dice-left','0px');lane.style.setProperty('--fg-cash-dice-top','0px');
      const {width:w,height:h}=R(track),baseline=R(track);
      const bx=centerRect.left+(centerRect.width-w)/2;
      const positions=[
        [board.right-w,board.top-h-4,false],
        [board.left-w-4,board.top+8,false],
        [board.right+4,board.top+8,false],
        [board.right-w,board.bottom+4,false],
        [bx,deedRect.bottom+1,true],
        [bx,deedRect.top-h-1,true],
        [deedRect.left-w-1,centerRect.top+4,true],
        [deedRect.right+1,centerRect.top+4,true]
      ];
      for(const [x,y,inside]of positions){
        const a={left:x,top:y,right:x+w,bottom:y+h};if(!fits(a,inside))continue;
        lane.style.setProperty('--fg-cash-dice-left',((x-baseline.left)/zoom)+'px');lane.style.setProperty('--fg-cash-dice-top',((y-baseline.top)/zoom)+'px');
        const actual=R(track);if(fits(actual,inside))return;
      }
    }
    lane.classList.remove('fg-cash-dice-relocated');
  }
  window.addEventListener('resize',()=>requestAnimationFrame(fitCrowdedDice));
  function render(root,me,v){
    const t=v.table,theme=currentTheme(),mine=gameState.players.indexOf(me);
    if(lastGame!==v.id){lastGame=v.id;inspectIndex=null;diceLane=null;statsExpanded=false;}
    const motion=FGBoardRoll.view('monopoly',v,FGDice.duration),pos=motion.pos,actor=motion.actor,phase=motion.phase;
    const main=cardPanel(root,'Monopoly · '+theme[1]);main.classList.add('estate-game');skin(main,theme);
    const layout=cardElement(main,'div','','estate-layout'),stage=cardElement(layout,'div','','estate-stage'),board=cardElement(stage,'div','','estate-board');
    FGBoardTable.surround(stage,board,gameState.players,mine,v.phase==='Choose your piece'?-1:actor,(el,s)=>{if(t.piece[s]!==null)token(el,theme,t.piece[s]);},t.money,[500,100,50,20,10,5,1],{detail:s=>t.out[s]?'Bankrupt':t.jail[s]?'In jail':streets[pos[s]]});
    const center=cardElement(board,'div','','estate-center');
    const deed=cardElement(center,'div','','estate-deed');
    const occupants=i=>seats().filter(s=>pos[s]===i&&!t.out[s]&&t.piece[s]!==null);
    function inspect(i){
      const owner=t.owner[i];deed.replaceChildren();squareArt(cardElement(deed,'div','','estate-square-preview'),i);cardElement(deed,'small','SPACE '+(i+1));cardElement(deed,'strong',streets[i]);
      cardElement(deed,'span',squarePurpose(i));
      if(value(i))cardElement(deed,'span',owner===null?'Price $'+value(i):player(owner).name+' · '+(t.mortgage[i]?'Mortgaged':'Rent $'+deedRent(t,i))+(t.level[i]?' · '+(t.level[i]===5?'Hotel':t.level[i]+' houses'):''));
      const present=occupants(i);
      if(present.length){
        const list=cardElement(deed,'div','','estate-occupants');
        for(const s of present){
          const item=cardElement(list,'span');
          token(item,theme,t.piece[s]);cardElement(item,'span',player(s).name);
        }
      }
    }
    inspect(inspectIndex??pos[actor]);
    for(let i=0;i<40;i++){
      const col=i<=10?11-i:i<20?1:i<=30?i-19:11,row=i<=10?11:i<20?21-i:i<=30?1:i-29;
      const cell=cardElement(board,'button','','estate-space');cell.style.gridArea=row+' / '+col;
      cell.style.borderTopColor=groups[group(i)]||theme[3];cell.title=streets[i]+' · '+squarePurpose(i);cell.setAttribute('aria-label',cell.title);
      squareArt(cell,i);
      cardElement(cell,'small',String(i+1));cardElement(cell,'span',streets[i]);
      const markers=cardElement(cell,'div','','estate-markers');
      const present=occupants(i);
      if(present.length){
        markers.style.setProperty('--columns',Math.ceil(Math.sqrt(present.length)));
        cell.setAttribute('aria-label',cell.title+' · '+present.map(s=>player(s).name+' ('+pieces[t.piece[s]]+')').join(', '));
        present.forEach(s=>{const piece=token(markers,theme,t.piece[s]);piece.title=player(s).name+' · '+pieces[t.piece[s]];});
      }
      cell.onclick=()=>{inspectIndex=i;inspect(i);requestAnimationFrame(fitCrowdedDice);};
    }
    const side=cardElement(layout,'div','','estate-side');
    if(!motion.pending&&t.card){const event=cardElement(side,'div','','estate-event');cardElement(event,'b',t.card.deck);cardElement(event,'span',t.card.label);}
    if(!motion.pending&&v.note)cardElement(side,'p',v.note);
    if(t.debt){const note=cardElement(side,'p','Amount due · $'+t.debt.amount);note.dataset.cashCompactSummary='Due $'+t.debt.amount;}
    if(t.auction){const note=cardElement(side,'p','Auction · '+streets[t.auction.lot]+' · $'+t.auction.bid);note.dataset.cashCompactSummary=streets[t.auction.lot]+' · $'+t.auction.bid;}
    if(!diceLane)diceLane=cardElement(center,'div','','estate-lane');else center.append(diceLane);
    const diceLocked=showDice(diceLane,t,v.id);requestAnimationFrame(fitCrowdedDice);
    motion.arm();
    const controls=cardPanel(root,v.phase==='Choose your piece'?'Choose your playing piece':phase+' · '+player(actor).name);
    skin(controls,theme);const actions=cardElement(controls,'div','','castle-row estate-actions');
    const submit=i=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:i});
    if(v.phase==='Choose your piece'){
      deed.remove();
      const picker=cardElement(center,'div','','estate-picker');cardElement(picker,'b','Choose your piece');
      const tiles=cardElement(picker,'div','','estate-picker-grid');
      cardElement(actions,'small',t.piece[mine]===null?'Tap a piece on the board.':'Your piece · '+pieces[t.piece[mine]]+' · Waiting for the other players');
      for(const [i,name] of pieces.entries()){
        const owner=t.piece.indexOf(i),btn=cardElement(tiles,'button','','estate-pick');
        token(btn,theme,i);cardElement(btn,'strong',name);cardElement(btn,'small',owner<0?'Available':player(owner).name);
        btn.disabled=owner>=0||t.piece[mine]!==null||!v.choices.length||isHostDisconnected;btn.onclick=()=>submit(i);
      }
    }else if(motion.pending||diceLocked){cardElement(actions,'small','Waiting for the dice and piece movement…');}else for(const [i,m] of v.choices.entries()){const btn=cardElement(actions,'button',m.label,'castle-action');btn.disabled=isHostDisconnected;btn.onclick=()=>submit(i);}
    window.FGCashActions?.group(actions,controls);
    FGBoardTable.tools(stage,side);window.FGCashActions?.attachSide(actions,side);
    $('turn-status-text').textContent=v.phase==='Choose your piece'?'Choose an available piece':player(actor).name+' · '+phase;
  }
})();
