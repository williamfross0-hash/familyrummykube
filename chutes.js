// Room snapshots contain positions and pawn indexes. Each browser paints its own set.
(() => {
  const themes=[
    ['basic','Woodland Lookout','#f2e5c6','#234536','An engraved forest of treehouses and lookout towers.'],
    ['metro','Brass Skyways','#f2dcac','#4e3824','Art Deco terraces and gilded rooftop climbs.'],
    ['riviera','Harbor Heights','#cee7df','#154958','Sunlit seaside stairs overlooking the Riviera.'],
    ['alpine','Summit Trails','#e5ebd8','#294633','Swiss mountain paths in travel-poster gouache.'],
    ['mesa','Red Rock Ramps','#f5ddc3','#753f2c','Terracotta cliffs and adobe towers in oils.'],
    ['london','Clocktower Climb','#e7e0cc','#3d4641','Victorian ink-and-wash rooftops above the Thames.'],
    ['delft','Porcelain Peaks','#e4edf6','#234777','Cobalt lookout towers painted on white porcelain.'],
    ['havana','Glass Garden Steps','#f6dda1','#593448','A tropical playground in jewel-toned stained glass.'],
    ['kyoto','Lantern Hills','#f1e1b9','#63382f','Hillside steps in a Japanese woodblock landscape.'],
    ['painted','Rainbow Terraces','#f2dce8','#5d435e','San Francisco hillside gardens in pastel watercolor.'],
    ['chicago','Skyline Scaffold','#cee9f2','#153c55','Cyan drafting lines trace a city of towers.']
  ];
  const pawns=['Fox','Owl','Frog','Rabbit','Squirrel','Turtle','Bear','Hedgehog'];
  const links=new Map([[1,38],[4,14],[9,31],[21,42],[28,84],[36,44],[51,67],[71,91],[80,100],
    [16,6],[47,26],[49,11],[56,53],[62,19],[64,60],[87,24],[93,73],[95,75],[98,78]]);
  const spot=n=>n?'Square '+n:'Start';
  function coords(n){
    const band=Math.floor((n-1)/10),index=(n-1)%10;
    return {x:band%2?9-index:index,y:9-band};
  }
  function spin(g,s){
    const t=g.public,from=t.pos[s],roll=1+Math.floor(Math.random()*6),land=from+roll;
    const dest=land>100?from:(links.get(land)??land);
    t.rollFrom=t.pos.slice();t.spin=roll;t.serial++;t.pos[s]=dest;
    t.lastLink=land<=100&&links.has(land)?land:null;
    let result='moved to '+dest;
    if(land>100)result='stayed on '+from+' (an exact spin is needed)';
    else if(links.has(land))result=(dest>land?'climbed':'slid')+' from '+land+' to '+dest;
    g.note=gameState.players[s].name+' spun '+roll+' and '+result+'.';
    if(dest===100){tableWin(g,s,'Reached square 100');return;}
    gameState.turnIndex=fgNext(s);
  }
  const help=[
    ['Get ready','Play solo with bots or with 2–8 players. Tap an available animal. The first player to claim it keeps it for the game. Everyone starts just off the board.'],
    ['Take a turn','Tap Spin. Move forward the number shown, from 1 to 6. Start on the bottom row and follow the square numbers. The direction changes at each row.'],
    ['Climb or slide','Land on the bottom of a ladder to go up. Land at the top of a chute to slide down. The arrow on the square shows where you will go. Passing over it does nothing. Players can share a square.'],
    ['Win','Reach square 100 first. You can climb the last ladder to win. If your spin would take you past 100, stay where you are until your next turn. A human winner earns 500,000 Family Coins before separate bonuses.'],
    ['Pick a look','Open Shop → Chutes and Ladders sets. Your set changes the board, spinner, and all eight pieces on your screen. Each of the fifteen optional sets costs 300,000 Family Coins.']
  ];
  registerTable('chutes',{name:'Chutes and Ladders',min:2,max:8,deck:0,description:'Spin, climb ladders, and slide down chutes in a race to 100.',help,
    start(g){
      const per=value=>gameState.players.map(()=>value);
      Object.assign(g.public,{piece:per(null),pos:per(0),spin:0,serial:0});
      g.stock=[];gameState.players.forEach(p=>p.rack=[]);
      g.phase='Choose a piece';gameState.turnIndex=Math.max(0,gameState.players.findIndex(p=>p.isBot));
    },
    canAct:(g,s)=>s>=0&&(g.phase==='Choose a piece'?g.public.piece[s]===null:gameState.turnIndex===s),
    turnToken:g=>g.phase==='Choose a piece'?'claim':g.turn,
    moves(g,s,r,add){
      const t=g.public;
      if(g.phase==='Spin'){add('Spin',()=>spin(g,s),1);return;}
      pawns.forEach((name,i)=>add(name,()=>{
        if(t.piece.includes(i))return;
        t.piece[s]=i;
        const waiting=gameState.players.map((p,j)=>j).filter(j=>t.piece[j]===null);
        if(waiting.length){gameState.turnIndex=waiting.find(j=>gameState.players[j].isBot)??waiting[0];return;}
        g.phase='Spin';gameState.turnIndex=fgNext(g.dealer);
      },t.piece.includes(i)?-10:1,null,i));
    },render
  });
  function skin(el,[id,,light,dark]){
    if (paintCartoonBoard(el,id)) return;
    el.dataset.chutesTheme=id;
    el.style.setProperty('--estate-light',light);el.style.setProperty('--estate-dark',dark);
    el.style.setProperty('--estate-scene','url("chutes-art/'+id+'-board.webp")');
    el.style.setProperty('--chutes-pawns','url("chutes-art/'+id+'-pawns.webp")');
  }
  function token(el,theme,i){
    const icon=cardElement(el,'span','','estate-token chutes-token');
    icon.style.backgroundPosition=(i*100/7)+'% center';icon.title=pawns[i];icon.setAttribute('aria-label',pawns[i]);
    FGBoardTable.token(icon,cartoonById.has(theme[0])?cartoonById.get(theme[0]).dir+'pawns.webp':'chutes-art/'+theme[0]+'-pawns.webp',i);
    return icon;
  }
  function preview(stage,theme){
    const board=cardElement(stage,'div','','estate-board chutes-board');routes(board,null);
    const sample=cardElement(stage,'div','','life-spinner chutes-spinner');sample.style.cssText='width:4rem;margin:6px auto';FGSpinner.mount(sample,6,3,'preview',false);
    for(let n=1;n<=100;n++){const {x,y}=coords(n),cell=cardElement(board,'div','','chutes-cell');cell.style.gridArea=(y+1)+' / '+(x+1);cardElement(cell,'small',String(n),'chutes-label');if(n===22||n===37)token(cell,theme,n===22?0:2);}
  }
  const currentTheme=registerBoardShop({mode:'chutes',title:'Chutes and Ladders sets',themes,ownedKey:'chutesSets',selectedKey:'chutesTheme',cost:300000,skin,token,preview});
  function svg(parent,tag,attrs){
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,value));parent.append(el);return el;
  }
  function routes(board,lastLink){
    const drawing=svg(board,'svg',{class:'chutes-routes',viewBox:'0 0 100 100','aria-hidden':'true'});
    for(const [a,b] of links){
      const from=coords(a),to=coords(b),x=from.x*10+6,y=from.y*10+6,dx=(to.x-from.x)*10,dy=(to.y-from.y)*10;
      const length=Math.hypot(dx,dy);
      const g=svg(drawing,'g',{transform:'translate('+x+' '+y+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')',class:a===lastLink?'chutes-traveled':''});
      const id=board.closest('[data-chutes-theme],[data-cartoon-set]')?.dataset.chutesTheme;
      const cool=['alpine','delft','chicago','riviera'].includes(id);
      const up=b>a,material=up?(cool?'steel':'oak'):(cool?'aqua':'red');
      const height=Math.min(up?3.75:4.8,length*.27);
      g.style.filter=a===lastLink?'drop-shadow(0 0 0.5px #fffbc2)':'drop-shadow(0 .19px .14px #0009)';
      const img=svg(g,'image',{href:'chutes-art/'+material+'.webp',x:-.65,y:-height/2,width:length+1.3,height,preserveAspectRatio:'none'});
      if(!up)img.setAttribute('transform','translate('+length+' 0) scale(-1 1)');
    }
  }
  const compact=matchMedia('(max-height:600px), (max-width:650px) and (max-height:899px)');
  let expanded=false,lastRound=null;
  compact.addEventListener('change',()=>{const el=document.querySelector('.chutes-stats');if(el)el.open=!compact.matches||expanded;});
  function render(root,me,v){
    const theme=currentTheme(),t=v.table,mine=gameState.players.indexOf(me),picking=v.phase==='Choose a piece';
    if(lastRound!==v.id){lastRound=v.id;expanded=false;}
    const motion=FGBoardRoll.view('chutes',v,FGSpinner.duration),pos=motion.pos;
    const submit=i=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:i});
    const main=cardPanel(root,'Chutes and Ladders · '+theme[1]);main.classList.add('estate-game','chutes-game');skin(main,theme);
    const layout=cardElement(main,'div','','estate-layout'),stage=cardElement(layout,'div','','estate-stage');
    const board=cardElement(stage,'div','','estate-board chutes-board');
    FGBoardTable.surround(stage,board,gameState.players,mine,picking?-1:gameState.turnIndex,(el,s)=>{if(t.piece[s]!==null)token(el,theme,t.piece[s]);},null,null,{detail:s=>pos[s]?'Square '+pos[s]:'Start'});
    routes(board,motion.pending?null:t.lastLink);
    const side=cardElement(layout,'div','','estate-side chutes-side');
    const tools=cardElement(side,'div','','chutes-table-tools');
    const info=cardElement(tools,'p',(!motion.pending&&v.note)||'Climb the ladders. Slide down the chutes. Finish on 100.','chutes-note');
    for(let n=1;n<=100;n++){
      const {x,y}=coords(n),dest=links.get(n);
      const cell=cardElement(board,'button','','chutes-cell');cell.style.gridArea=(y+1)+' / '+(x+1);
      const label=cardElement(cell,'span',String(n),'chutes-label');
      if(dest)cardElement(label,'b',(dest>n?'↑':'↓')+dest,dest>n?'chutes-up':'chutes-down');
      const markers=cardElement(cell,'div','','chutes-markers');
      const present=gameState.players.filter((p,s)=>pos[s]===n);
      pos.forEach((square,s)=>{if(square===n&&t.piece[s]!==null)token(markers,theme,t.piece[s]).title=gameState.players[s].name+' · '+pawns[t.piece[s]];});
      if(present.length>4)markers.classList.add('crowded');
      cell.title=spot(n)+(dest?(dest>n?' · Ladder to ':' · Chute to ')+dest:n===100?' · Finish':'')+(present.length?' · '+present.map(p=>p.name).join(', '):'');
      cell.setAttribute('aria-label',cell.title);cell.onclick=()=>{info.textContent=cell.title;};
    }
    const controls=cardPanel(root,picking?'Choose your piece':gameState.players[gameState.turnIndex].name+' · Spin');
    const actions=cardElement(controls,'div','','castle-row estate-actions');skin(actions,theme);
    if(picking){
      const panel=cardElement(board,'div','','estate-picker chutes-picker');cardElement(panel,'b','Choose your piece');
      const grid=cardElement(panel,'div','','estate-picker-grid');
      pawns.forEach((name,i)=>{
        const owner=t.piece.indexOf(i),btn=cardElement(grid,'button','','estate-pick');token(btn,theme,i);cardElement(btn,'strong',name);cardElement(btn,'small',owner<0?'Available':gameState.players[owner].name);
        btn.disabled=owner>=0||t.piece[mine]!==null||!v.choices.length||isHostDisconnected;btn.onclick=()=>submit(i);
      });
      cardElement(actions,'small',t.piece[mine]===null?'Tap an available animal.':'Your piece · '+pawns[t.piece[mine]]);
    }else{
      const starts=pos.map((square,s)=>square===0&&t.piece[s]!==null?s:-1).filter(s=>s>=0);
      const station=cardElement(tools,'div','','chutes-spin-station');
      const dial=cardElement(station,'div','','life-spinner chutes-spinner');
      FGSpinner.mount(dial,6,t.spin,v.id+'/'+t.serial,!!t.serial);
      motion.arm();
      if(motion.pending)cardElement(station,'small','Waiting to move…');
      else if(v.choices.length){const btn=cardElement(station,'button','Spin','castle-action');btn.disabled=isHostDisconnected;btn.onclick=()=>submit(0);}
      else cardElement(station,'small',t.spin?'Last spin: '+t.spin:'Waiting to spin');
      if(starts.length){const strip=cardElement(tools,'div','','chutes-start');cardElement(strip,'small','Start');starts.forEach(s=>{token(strip,theme,t.piece[s]).title=gameState.players[s].name;});}
      cardElement(actions,'small',motion.pending?'Waiting for the spinner and piece movement…':v.choices.length?'Use the tabletop spinner.':'Waiting for the current player.');
    }
    FGBoardTable.tools(stage,side);
    $('turn-status-text').textContent=motion.pending?'Waiting for piece movement…':picking?'Choose your piece':gameState.players[gameState.turnIndex].name+' · Spin';
  }
})();
