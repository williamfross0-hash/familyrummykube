// Candy Land family edition. The host owns the shuffled deck; each viewer chooses the artwork.
(() => {
  const colors=['Red','Purple','Yellow','Blue','Orange','Green'];
  const marks=['♥','◆','★','●','▲','✿'];
  const inks=['#ae273e','#704496','#f8d665','#276b9b','#ed9549','#338262'];
  const places=[[5,'Cupcake Cottage','🧁'],[14,'Peppermint Grove','🍬'],[23,'Honey Hollow','🍯'],[32,'Lollipop Lake','🍭'],[41,'Chocolate Mill','🍫'],[50,'Ice Cream Palace','🍦']];
  const finish=55, shortcuts=new Map([[4,16],[20,34]]),licorice=new Set([18,39]);
  const pawnNames=['Bonbon','Peppermint','Gumdrop','Truffle'];
  const themes=[
    ['basic','Gingerbread Kingdom','#f6dfb8','#603329','Baked gingerbread towers and peppermint woods.'],
    ['macaron','Macaron Patisserie','#ffdce3','#773754','A raspberry macaron château in a French pastry garden.'],
    ['taffy','Saltwater Taffy Harbor','#d2f2f0','#255567','Seaside candy cottages and ribbons of blue taffy.'],
    ['mint','Glacier Mint Palace','#e4f4ff','#355570','Faceted mint crystals in an alpine sugar palace.'],
    ['honey','Honeycomb Canyon','#ffdda4','#714022','Amber honeycomb cliffs and toffee towers.'],
    ['cocoa','Clockwork Chocolatier','#f3d6b4','#492b32','A Victorian clocktower built of dark chocolate.'],
    ['porcelain','Delft Sugar Château','#e8f0ff','#304e82','Cobalt porcelain detailing on a white sugar castle.'],
    ['jelly','Jewel Jelly Island','#ffe5b6','#64325d','Luminous jelly gems and tropical candy trees.'],
    ['mochi','Cherry Blossom Mochi','#f8ddd9','#70464e','Blossom-pink mochi gardens around a tiered pagoda.'],
    ['marshmallow','Marshmallow Terraces','#fde1ef','#674a78','Rainbow marshmallow hills in soft pastel layers.'],
    ['cosmic','Midnight Rock Candy','#ffedbc','#34335e','Indigo crystal spires under a gilded night sky.']
  ];
  const landmarks=new Map(places.map(p=>[p[0],p]));
  const colorAt=[];let nextColor=0;
  for(let n=1;n<finish;n++)if(!landmarks.has(n))colorAt[n]=nextColor++%6;
  function deck(){
    const cards=[];
    for(let c=0;c<6;c++){for(let i=0;i<6;i++)cards.push(c);for(let i=0;i<3;i++)cards.push(6+c);cards.push(12+c);}
    for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}
    return cards;
  }
  function label(card){return card>=12?places[card-12][1]:(card>=6?'Double ':'Single ')+colors[card%6];}
  function draw(g,s){
    if(!g.stock.length)g.stock=deck();
    const card=g.stock.pop(),t=g.public,from=t.positions[s];let at=from;
    if(card>=12)at=places[card-12][0];
    else{let needed=card>=6?2:1;while(at<finish&&needed){at++;if(colorAt[at]===card%6)needed--;}}
    t.card=card;g.note=gameState.players[s].name+' drew '+label(card)+'. ';
    if(shortcuts.has(at)){at=shortcuts.get(at);g.note+='Shortcut to '+at+'! ';}
    if(licorice.has(at)){t.stuck[s]=true;g.note+='Sticky licorice! Miss the next turn. ';}
    t.positions[s]=at;
    if(at===finish){tableWin(g,s,'Reached Candy Castle');return;}
    g.note+=(at<from?'Moved back to ':'Landed on ')+at+'.';tableNext(s);
  }
  function skin(el,t){
    if (paintCartoonBoard(el,t[0])) return;
    el.style.setProperty('--candy-finish',themes.indexOf(t)*23+'deg');el.style.setProperty('--estate-scene','url("candy-art/'+t[0]+'.webp")');el.style.setProperty('--estate-dark',t[3]);el.style.setProperty('--estate-light',t[2]);}
  function token(el,t,i){const b=cardElement(el,'span',String(i%4+1),'candy-pawn pawn-'+i%4);b.title=pawnNames[i%4];return b;}
  function face(el,card){const b=cardElement(el,'div','','candy-card');if(card===null){b.classList.add('candy-back');b.setAttribute('aria-label','Face-down candy card');return;}
    const icon=card>=12?places[card-12][2]:marks[card%6];b.style.setProperty('--card-ink',card>=12?'#694560':inks[card%6]);
    cardElement(b,'b',card>=6&&card<12?icon+' '+icon:icon);cardElement(b,'small',label(card));
  }
  function board(parent,t,state){
    const b=cardElement(parent,'div','','estate-board candy-board');skin(b,t);cardElement(b,'strong','Candy Castle','candy-castle');
    for(let n=0;n<=finish;n++){
      const row=Math.floor(n/8),col=row%2?7-n%8:n%8;
      const cell=cardElement(b,'div','','candy-space');cell.style.gridArea=(8-row)+' / '+(col+1);
      const c=colorAt[n],place=landmarks.get(n);
      cell.style.backgroundColor=inks[c]||t[2];cell.style.color=c===undefined||c===2||c===4?'#302521':'white';
      const text=n===0?'Start':n===finish?'Castle':place?place[2]:shortcuts.has(n)?'↗'+shortcuts.get(n):licorice.has(n)?'×':marks[c];
      cardElement(cell,'small',String(n));cardElement(cell,'b',text);
      cell.title=(n===0?'Start':n===finish?'Candy Castle':place?.[1]||colors[c])+(shortcuts.has(n)?' · Shortcut':'')+(licorice.has(n)?' · Sticky licorice':'');
      const seats=cardElement(cell,'span','','candy-markers');
      state.positions.forEach((pos,s)=>{if(pos===n&&state.pieces[s]!==null)token(seats,t,state.pieces[s]);});
    }
    return b;
  }
  function preview(el,t){board(el,t,{positions:[8,26],pieces:[0,1]});const cards=cardElement(el,'div','','candy-samples');face(cards,null);face(cards,7);face(cards,15);}
  const current=registerBoardShop({mode:'candyland',title:'Candy Land sets',themes,ownedKey:'candySets',selectedKey:'candyTheme',cost:300000,skin,token,preview});
  const help=[['Start','Pick an available candy pawn. Each player starts at the bottom left. Follow the numbered spaces back and forth toward Candy Castle.'],
    ['Draw a card','Tap Draw card. One symbol moves you to the next space of that color. Two symbols move you to the second matching space. A picture takes you straight to its named landmark, even if it is behind you.'],
    ['Shortcuts and licorice','Land on an arrow to jump to the number shown. Land on × and you must tap Miss turn on your next turn instead of drawing. Players may share a space.'],
    ['Win','The castle counts as every color. If your color card would take you to or beyond the end, you win. A human winner earns 500,000 Family Coins.'],
    ['Your set','Open Shop → Candy Land sets. Try on table previews the board, cards and pawns. Each of the fifteen optional sets costs 300,000 coins and changes your view.']];
  registerTable('candyland',{name:'Candy Land',min:2,max:4,deck:0,description:'Follow color and picture cards through a miniature candy kingdom.',help,
    start(g){g.stock=deck();gameState.players.forEach(p=>p.rack=[]);g.public={positions:gameState.players.map(()=>0),pieces:gameState.players.map(()=>null),stuck:gameState.players.map(()=>false),card:null};g.phase='Choose a pawn';gameState.turnIndex=Math.max(0,gameState.players.findIndex(p=>p.isBot));},
    canAct:(g,s)=>s>=0&&(g.phase==='Choose a pawn'?g.public.pieces[s]===null:s===gameState.turnIndex),
    turnToken:g=>g.phase==='Choose a pawn'?'pick':g.turn,
    moves(g,s,r,add){const t=g.public;if(g.phase==='Choose a pawn'){pawnNames.forEach((name,i)=>add(name,()=>{
      if(t.pieces.includes(i))return;t.pieces[s]=i;const waiting=gameState.players.findIndex((p,j)=>p.isBot&&t.pieces[j]===null);
      if(t.pieces.includes(null)){gameState.turnIndex=waiting>=0?waiting:t.pieces.indexOf(null);return;}g.phase='Draw';gameState.turnIndex=0;
    },t.pieces.includes(i)?-1:1,null,i));return;}
      if(t.stuck[s])add('Miss turn',()=>{t.stuck[s]=false;g.note=gameState.players[s].name+' missed a turn and is free of the licorice.';tableNext(s);});
      else add('Draw card',()=>draw(g,s));
    },
    render(root,me,v){const t=current(),state=v.table,picking=v.phase==='Choose a pawn',main=cardPanel(root,'Candy Land');main.classList.add('estate-game');skin(main,t);
      const layout=cardElement(main,'div','','estate-layout'),stage=cardElement(layout,'div','','estate-stage'),field=board(stage,t,state);
      FGBoardTable.surround(stage,field,gameState.players,gameState.players.indexOf(me),picking?-1:gameState.turnIndex,(el,s)=>{if(state.pieces[s]!==null)token(el,t,state.pieces[s]);},null,null,{detail:s=>state.stuck[s]?'Licorice':state.positions[s]?'Space '+state.positions[s]:'Start'});
      const side=cardElement(layout,'section','','estate-side candy-side');cardElement(side,'h3','Candy Land · '+t[1]);
      const supply=cardElement(side,'div','','candy-supply');
      const stock=cardElement(supply,'div','','candy-pile');cardElement(stock,'strong','Stock · '+v.stockCount);if(v.stockCount)face(stock,null);else cardElement(stock,'small','Empty');
      const discard=cardElement(supply,'div','','candy-pile');cardElement(discard,'strong','Discard · '+(60-v.stockCount));
      if(state.card===null)cardElement(discard,'small','Empty');else face(discard,state.card);
      const controls=cardPanel(root,picking?'Choose a pawn':gameState.players[gameState.turnIndex].name+' · Draw');skin(controls,t);
      const actions=cardElement(controls,'div','','candy-actions');v.choices.forEach((m,i)=>{const b=cardElement(actions,'button',m.label,'castle-action');if(picking)token(b,t,i);b.disabled=isHostDisconnected||(picking&&state.pieces.includes(i));b.onclick=()=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:i});});
      cardElement(controls,'small',v.note||(picking?'The first player to choose a pawn keeps it.':'Draw a card to start.'));
      FGBoardTable.tools(stage,side);
      $('turn-status-text').textContent=picking?'Choose a pawn':gameState.players[gameState.turnIndex].name+' · '+(state.stuck[gameState.turnIndex]?'Miss turn':'Draw');
    }});
})();
