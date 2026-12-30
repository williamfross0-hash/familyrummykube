// Life is a family edition with a shared journey and viewer-local cosmetics.
(() => {
  const themes=[
    ['basic','The Open Road','#f1e4c8','#204741','Original photographic milestones and miniature vehicles on a sunlit country road.'],
    ['metro','Jazz Age Journeys','#eddbb9','#46321c','Start a career amid brass accents and Art Deco skylines.'],
    ['riviera','Coastal Chapters','#cbe8ea','#185467','Celebrate milestones along a sunlit Mediterranean coast.'],
    ['alpine','Mountain Milestones','#dfebd7','#344d3c','A hand-painted journey through Swiss villages.'],
    ['mesa','Desert Crossroads','#f1d7bb','#713c30','Warm desert light and adobe towns in oil paint.'],
    ['london','Thames Keepsakes','#e6decc','#38453c','Follow the Thames in Victorian ink and wash.'],
    ['delft','Porcelain Memories','#e6eef8','#21457a','Dutch canal life painted in cobalt on porcelain.'],
    ['havana','Havana Celebrations','#f4dfaa','#583341','Family milestones in jewel-toned stained glass.'],
    ['kyoto','Seasons of Kyoto','#f0dfba','#67352e','Walk through changing seasons in Japanese woodblock prints.'],
    ['painted','Hillside Scrapbook','#f2deea','#64465f','San Francisco neighborhoods in pastel watercolor.'],
    ['chicago','Blueprint for Tomorrow','#d5eaf4','#153954','Life along the Chicago River in cyan architectural drawings.']
  ];
  const photoRoads={basic:'home','life-photo-coast':'coast','life-photo-alpine':'alpine','life-photo-canyon':'canyon','life-photo-kyoto':'kyoto','life-photo-victorian':'victorian','life-photo-rainforest':'rainforest','life-photo-deco':'deco','life-photo-fjord':'fjord','life-photo-autumn':'autumn','life-photo-lunar':'lunar'};
  themes.push(["life-photo-coast","Mediterranean Coast Journey","#d9edeb","#155463","Sunlit stone lanes beside the sea."],
    ["life-photo-alpine","Alpine Summit Journey","#e8efe4","#355449","Mountain roads through snowy peaks."],
    ["life-photo-canyon","Red Rock Journey","#f3d9b2","#803d25","Warm sandstone canyons."],
    ["life-photo-kyoto","Kyoto Garden Journey","#e1ead5","#39583c","Lush gardens and stone paths."],
    ["life-photo-victorian","Victorian Village Journey","#e2d7c5","#513d31","Historic brick streets and green squares."],
    ["life-photo-rainforest","Rainforest Canopy Journey","#d7ebd1","#21563c","Tropical forest pathways."],
    ["life-photo-deco","Art Deco City Journey","#eadac2","#4c3549","A gleaming metropolitan avenue."],
    ["life-photo-fjord","Nordic Fjord Journey","#dbe8ed","#314e66","Quiet waters and rugged coastal roads."],
    ["life-photo-autumn","Autumn Orchard Journey","#f7e0bf","#78472b","Golden autumn country lanes."],
    ["life-photo-lunar","Lunar Colony Journey","#d9e2e9","#35405d","A futuristic road across a lunar landscape."]);
  const vehicles=['Bicycle','Scooter','Convertible','Camper van','Sailboat','Locomotive','Balloon','Biplane'];
  const stops=[
    ['Starting Out'],['First Apartment',-5000],['Bakery Shift',6000],['Payday'],
    ['Graduation Gift',12000],['Bicycle Repair',-2000],['Promotion'],['Festival Booth',8000],
    ['Clinic Visit',-4000],['Choose a Home'],['Garden Harvest',5000],['Payday'],
    ['Wedding Day'],['Moving Day',-6000],['Book Grant',7000],['Concert Night',-3000],
    ['Groceries',-4000],['Family Plans'],['Birthday Gift',9000],['Payday'],
    ['Beach Holiday',-8000],['Craft Sale',15000],['Roof Repairs',-10000],['Career Award',20000],
    ['Family Reunion',5000],['Vet Visit',-3000],['Savings Bonus',13000],['Payday'],
    ['Trail Guide Fee',6000],['Charity Drive',-5000],['Farewell Party',8000],['Retirement']
  ];
  const last=stops.length-1;
  const milestones=[9,12,17];
  const cash=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US');
  const player=s=>gameState.players[s];
  const effects={
    'Starting Out':'Choose Work or College, then spin to begin.',
    'Payday':'Collect your salary when you reach or pass this space.',
    'Promotion':'Increase every future paycheck by $5,000.',
    'Choose a Home':'Stop. Buy a home for $50,000 or keep renting. Sell your home for $75,000 at retirement.',
    'Wedding Day':'Stop. Celebrate for $10,000 or continue solo. A celebration adds $15,000 at retirement.',
    'Family Plans':'Stop. Welcome a child for $10,000 or continue. A child adds $20,000 at retirement.',
    'Retirement':'Collect your home and family bonuses. Wait for everyone to finish.'
  };
  function effect(i){
    const [name,amount]=stops[i];
    return effects[name]||(amount<0?'Pay ':'Collect ')+cash(Math.abs(amount))+'.';
  }
  function finishTurn(g,s){
    const t=g.public;
    if(t.pos.every(p=>p===last)){
      fgFinish(g,t.balance,true,'Everyone retired. Highest final savings wins.');
      return;
    }
    do{s=fgNext(s);}while(t.pos[s]===last);
    gameState.turnIndex=s;
    g.phase=t.job[s]?'Spin':'Choose a path';
  }
  function spin(g,s){
    const t=g.public,from=t.pos[s];
    t.rollFrom=t.pos.slice();t.rollActor=s;t.rollPhase=g.phase;
    t.spin=1+Math.floor(Math.random()*10);t.serial++;
    const nextStop=milestones.find(i=>i>from)??last;
    const dest=Math.min(from+t.spin,nextStop);
    let pay=0;
    for(let i=from+1;i<=dest;i++)if(stops[i][0]==='Payday')pay+=t.salary[s];
    t.balance[s]+=pay;t.pos[s]=dest;
    const [name,amount]=stops[dest];
    g.note=player(s).name+' spun '+t.spin+' · '+name+(pay?' · Payday '+cash(pay):'');
    if(milestones.includes(dest)){g.phase=name;return;}
    if(amount){t.balance[s]+=amount;g.note+=' · '+cash(amount);}
    if(name==='Promotion'){t.salary[s]+=5000;g.note+=' · Salary +$5,000';}
    if(dest===last){
      const bonus=(t.home[s]?75000:0)+(t.partner[s]?15000:0)+(t.child[s]?20000:0);
      t.balance[s]+=bonus;g.note+=' · Final savings '+cash(t.balance[s]);
    }
    finishTurn(g,s);
  }
  const rules=[
    ['Start','Play with 2–8 people or bots. Everyone starts with $100,000 in game money. Tap an available vehicle. The first player to claim it keeps it.'],
    ['Pick a path','Work has no tuition and pays $25,000 each payday. College costs $45,000 and pays $45,000 each payday. Tap Spin to move 1–10 spaces.'],
    ['Follow the road','Collect every payday you pass. Apply other events only when you land on them. Home, Wedding Day, and Family Plans always stop your spin. Choose an option to finish your turn. You can carry a negative balance.'],
    ['Retire','Buy a home for $50,000 and sell it for $75,000 at retirement. A wedding costs $10,000 and adds $15,000 at retirement. Welcoming a child costs $10,000 and adds $20,000 at retirement. Each is optional.'],
    ['Win','Retired players wait while everyone finishes. Highest final savings wins. Equal highest balances share the win. Winning pays 500,000 Family Coins before separate bonuses. Game money and Family Coins are separate.'],
    ['Themes','Shop → Life sets offers optional sets at 300,000 Family Coins each. New photographic journey sets change the board scenery and palette while sharing original photographic milestone cards and miniature vehicles.']
  ];
  registerTable('life',{name:'Life',min:2,max:8,deck:0,description:'Choose a path, spin through life’s milestones, and retire with the most savings.',help:rules,
    start(g){
      const per=value=>gameState.players.map(()=>value);
      Object.assign(g.public,{piece:per(null),pos:per(0),balance:per(100000),salary:per(0),job:per(''),home:per(false),partner:per(false),child:per(false),spin:0,serial:0});
      g.stock=[];gameState.players.forEach(p=>p.rack=[]);
      g.phase='Choose a vehicle';gameState.turnIndex=Math.max(0,gameState.players.findIndex(p=>p.isBot));
    },
    canAct:(g,s)=>s>=0&&(g.phase==='Choose a vehicle'?g.public.piece[s]===null:s===gameState.turnIndex),
    turnToken:g=>g.phase==='Choose a vehicle'?'vehicles':g.turn,
    moves(g,s,r,add){
      const t=g.public;
      if(g.phase==='Choose a vehicle'){
        vehicles.forEach((name,i)=>add(name,()=>{
          if(t.piece.includes(i))return;
          t.piece[s]=i;
          const open=gameState.players.map((_,j)=>j).filter(j=>t.piece[j]===null);
          if(open.length){gameState.turnIndex=open.find(j=>player(j).isBot)??open[0];return;}
          gameState.turnIndex=fgNext(g.dealer);g.phase='Choose a path';
        },t.piece.includes(i)?-10:1,null,i));
      }else if(g.phase==='Choose a path'){
        function career(job,tuition,salary){t.job[s]=job;t.balance[s]-=tuition;t.salary[s]=salary;g.phase='Spin';}
        add('Work · $25,000 payday',()=>career('Work',0,25000),s%2);
        add('College · $45,000 tuition',()=>career('College',45000,45000),1-s%2);
      }else if(g.phase==='Spin'){
        add('Spin',()=>spin(g,s),1);
      }else{
        const [field,cost,yes,no]={
          'Choose a Home':['home',50000,'Buy home · $50,000','Keep renting'],
          'Wedding Day':['partner',10000,'Celebrate · $10,000','Continue solo'],
          'Family Plans':['child',10000,'Welcome a child · $10,000','Continue without a child']
        }[g.phase];
        add(yes,()=>{t[field][s]=true;t.balance[s]-=cost;g.note=player(s).name+' · '+yes;finishTurn(g,s);},1);
        add(no,()=>{g.note=player(s).name+' · '+no;finishTurn(g,s);},0);
      }
    },render
  });
  function skin(el,[id,,light,dark]){
    if (paintCartoonBoard(el,id,'life')) return;
    el.dataset.lifeTheme=id;
    el.style.setProperty('--estate-light',light);el.style.setProperty('--estate-dark',dark);
    el.style.setProperty('--estate-scene','url("'+(photoRoads[id]?'life-photo/'+photoRoads[id]+'.webp':'life-art/'+id+'-road.webp')+'")');
    el.style.setProperty('--estate-squares','url("'+(photoRoads[id]?'life-photo/milestones.webp':'life-art/'+id+'.webp')+'")');
  }
  function art(el,i){el.style.backgroundPosition=(i%8*100/7)+'% '+Math.floor(i/8)*25+'%';}
  function token(el,theme,i){
    const icon=cardElement(el,'span','','estate-token life-token');
    icon.title=vehicles[i];icon.setAttribute('aria-label',vehicles[i]);art(icon,32+i);
    FGBoardTable.token(icon,cartoonById.has(theme[0])?cartoonById.get(theme[0]).dir+'life.webp':photoRoads[theme[0]]?'life-photo/milestones.webp':'life-art/'+theme[0]+'.webp',32+i,8,5);return icon;
  }
  function preview(stage,theme){
    const board=cardElement(stage,'div','','estate-board life-board'),center=cardElement(board,'div','','estate-center life-center');
    const dial=cardElement(center,'div','','life-spinner');FGSpinner.mount(dial,10,4,'preview',false);
    stops.forEach(([name],i)=>{const cell=cardElement(board,'div','','estate-space');cell.style.gridArea=(i<9?9-i:i<17?1:i<25?i-15:9)+' / '+(i<9?1:i<17?i-7:i<25?9:33-i);art(cell,i);cell.title=name;cardElement(cell,'small',String(i+1));if(i===2||i===11)token(cell,theme,i===2?0:2);});
  }
  const currentTheme=registerBoardShop({mode:'life',title:'Life sets',themes,ownedKey:'lifeSets',selectedKey:'lifeTheme',cost:300000,skin,token,preview});
  const compact=matchMedia('(max-height:600px), (max-width:650px) and (max-height:899px)');
  let expanded=false,roundId=null,inspected=null;
  compact.addEventListener('change',()=>{
    const stats=document.querySelector('.life-stats');if(stats)stats.open=!compact.matches||expanded;
  });
  function render(root,me,v){
    const t=v.table,theme=currentTheme(),mine=gameState.players.indexOf(me),picking=v.phase==='Choose a vehicle';
    if(roundId!==v.id){roundId=v.id;inspected=null;expanded=false;}
    const motion=FGBoardRoll.view('life',v,FGSpinner.duration),pos=motion.pos,actor=motion.actor,phase=motion.phase;
    const send=choice=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice});
    const main=cardPanel(root,'Life · '+theme[1]);main.classList.add('estate-game','life-game');skin(main,theme);
    const layout=cardElement(main,'div','','estate-layout'),stage=cardElement(layout,'div','','estate-stage');
    const board=cardElement(stage,'div','','estate-board life-board'),center=cardElement(board,'div','','estate-center life-center');
    FGBoardTable.surround(stage,board,gameState.players,mine,picking?-1:actor,(el,s)=>{if(t.piece[s]!==null)token(el,theme,t.piece[s]);},t.balance,[100000,50000,20000,10000,5000,1000,500,100,50,20,10,5,1],{detail:s=>[String(pos[s]+1),t.job[s]?(t.job[s]+' $'+t.salary[s]/1000+'k'):'',t.home[s]?'Home':'',t.partner[s]?'Partner':'',t.child[s]?'Child':'',pos[s]===last?'Retired':''].filter(Boolean).join(' · ')});
    const side=cardElement(layout,'div','','estate-side');
    if(!motion.pending&&v.note)cardElement(side,'p',v.note,'life-note');
    const controls=cardPanel(root,picking?'Choose your vehicle':player(actor).name+' · '+phase);
    const actions=cardElement(controls,'div','','castle-row estate-actions');
    const occupants=i=>gameState.players.map((p,s)=>({p,s})).filter(({s})=>pos[s]===i&&t.piece[s]!==null);
    let card;
    function inspect(i){
      card.replaceChildren();
      art(cardElement(card,'div','','estate-square-preview'),i);
      cardElement(card,'strong',stops[i][0]);cardElement(card,'span',effect(i));
      const present=occupants(i);
      if(present.length)cardElement(card,'small',present.map(({p})=>p.name).join(' · '));
    }
    for(let i=0;i<stops.length;i++){
      const col=i<9?1:i<17?i-7:i<25?9:33-i,row=i<9?9-i:i<17?1:i<25?i-15:9;
      const cell=cardElement(board,'button','','estate-space');cell.style.gridArea=row+' / '+col;art(cell,i);
      cell.style.borderTopColor=milestones.includes(i)?'#b46e26':stops[i][0]==='Payday'?'#29865c':theme[3];
      cardElement(cell,'small',String(i+1));cardElement(cell,'span',stops[i][0]);
      const present=occupants(i),markers=cardElement(cell,'div','','estate-markers');
      markers.style.setProperty('--columns',Math.max(1,Math.ceil(Math.sqrt(present.length))));
      for(const {s} of present)token(markers,theme,t.piece[s]);
      cell.title=[stops[i][0],effect(i),...present.map(({p,s})=>p.name+' · '+vehicles[t.piece[s]])].join(' · ');cell.setAttribute('aria-label',cell.title);
      cell.onclick=()=>{if(!picking){inspected=i;inspect(i);}};
    }
    if(picking){
      const panel=cardElement(center,'div','','estate-picker');cardElement(panel,'b','Choose your vehicle');
      const grid=cardElement(panel,'div','','estate-picker-grid');
      vehicles.forEach((name,i)=>{
        const owner=t.piece.indexOf(i),btn=cardElement(grid,'button','','estate-pick');token(btn,theme,i);
        cardElement(btn,'strong',name);cardElement(btn,'small',owner<0?'Available':player(owner).name);
        btn.disabled=owner>=0||t.piece[mine]!==null||!v.choices.length||isHostDisconnected;btn.onclick=()=>send(i);
      });
      cardElement(actions,'small',t.piece[mine]===null?'Tap an available vehicle.':'Your vehicle · '+vehicles[t.piece[mine]]);
    }else{
      const dial=cardElement(center,'div','','life-spinner');
      FGSpinner.mount(dial,10,t.spin,v.id+'/'+t.serial,!!t.serial);
      motion.arm();
      card=cardElement(center,'div','','estate-deed');inspect(inspected??pos[actor]);
      if(motion.pending)cardElement(actions,'small','Waiting for the spinner and piece movement…');
      else for(const [i,move] of v.choices.entries()){
        const btn=cardElement(actions,'button',move.label,'castle-action');btn.disabled=isHostDisconnected;btn.onclick=()=>send(i);
      }
    }
    FGBoardTable.tools(stage,side);
    window.FGCashActions?.group(actions,controls);
    $('turn-status-text').textContent=picking?'Choose an available vehicle':player(actor).name+' · '+phase;
  }
})();
