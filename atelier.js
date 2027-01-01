// Shared presentation and registration for the five crafted board sets.
const atelier = (() => {
  const el = (p, tag, value, cls) => cardElement(p, tag, value, cls);
  const dirt = ['#c64035','#3579b9','#dfa824','#34865e','#985baf','#df8738'];
  const dirs = [[0,-1],[1,0],[0,1],[-1,0]];
  const key = (x,y) => x+','+y;
  const point = k => k.split(',').map(Number);
  function neighbor(k, d) {const [x,y]=point(k);return key(x+dirs[d][0],y+dirs[d][1]);}
  function frontier(board) {
    const sites = new Set();
    for(const k of Object.keys(board)) for(let d=0;d<4;d++){const n=neighbor(k,d);if(!(n in board))sites.add(n);}
    return sites.size?[...sites]:['0,0'];
  }
  function mix(items){for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;}
  function grid(root, cells, positions, paint, pick, bounds) {
    const places=[...new Set([...Object.keys(cells),...positions])],pts=(places.length?places:['0,0']).map(point);
    const [x0,y0,x1,y1]=bounds||[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];
    const board=el(root,'div','','at-grid');board.style.setProperty('--cols',x1-x0+1);board.style.setProperty('--rows',y1-y0+1);
    const legal=new Set(positions);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const k=key(x,y),b=el(board,root.inert?'div':'button','','at-cell');b.type='button';b.disabled=!legal.has(k)||isHostDisconnected;
      b.dataset.coordinate=k;b.setAttribute('aria-label',k);if(k in cells)paint(b,cells[k],k);else if(legal.has(k))b.textContent='·';
      if(!b.disabled)b.onclick=()=>pick(k);
    }
    return board;
  }
  const text = (p,s)=>el(p,'p',s);
  const format = (g,scores,reason,winners)=>fgFinish(g,scores,true,reason,false,winners);
  function addMove(add,label,action,weight=0,target=null){add(label,action,weight,null,target);}
  function register(mode,cfg){
    const guides={
      qwirkle:['Choose a rack tile and tap a marked square. The opening player must lay the displayed number of tiles.','Match a color or a shape in every line. Add more tiles along one line, or finish your turn.','Score every line you extend. Completing a six-tile line adds six bonus points.'],
      codenames:['Check your team and role. Spymasters see the key and give a one-word clue plus a number.','Discuss the clue. The active operative taps a word or, after a correct guess, ends guessing.','Reveal all your agents first. The assassin immediately ends the game.'],
      ticket:['Keep at least two starting destination tickets. Look for a route connecting their cities.','Draw train cards, spend a matching set to claim track, or draw new destination tickets.','Complete tickets and earn route points. Two trains or fewer triggers one last turn for each player.'],
      blokus:['Choose a piece and orientation. Cover your corner with the first piece of your color.','Tap a highlighted origin to place it. Your pieces must touch at corners and never along an edge.','Use as many squares as possible. Using all pieces and finishing with the single square earns bonuses.'],
      carcassonne:['Choose an orientation and tap a square that matches every neighboring edge.','Place one follower on an unoccupied connected feature, or skip. Completed roads, cities and monasteries score immediately.','Score incomplete features and farms after the final tile. The highest score wins.']
    };
    familyTurnGuides[mode]=guides[mode];
    const variants=['','Art Deco','Riviera','Alpine','Mesa','London','Delft','Havana','Kyoto','Watercolor','Blueprint'];
    const themes=window.familyStrategySets.map(([id,a,b,frame,light,dark],i)=>[id,i?variants[i]+' '+cfg.set:cfg.set,light,dark,cfg.name+' board and pieces.',frame]);
    function skin(node,t){
      node.dataset.atSet=t[0];
      node.style.setProperty('--at-hero','url("atelier-art/'+mode+'.webp")');
      if(!paintCartoonBoard(node,t[0])){
        node.style.setProperty('--estate-scene',t[0]==='basic'?'var(--at-hero)':'url("estate-art/'+t[0]+'.webp")');
        node.style.setProperty('--estate-light',t[2]);node.style.setProperty('--estate-dark',t[3]);
      }
      node.style.setProperty('--at-edge',t[5]||t[3]);
    }
    const current=registerBoardShop({mode,title:cfg.name+' sets',themes,ownedKey:mode+'Sets',selectedKey:mode+'Theme',cost:300000,skin,
      preview(stage,t){
        const sample=el(stage,'div','','at-stage at-preview at-'+mode);
        sample.inert=true;
        sample.setAttribute('aria-hidden','true');
        cfg.board(sample,null,{table:cfg.sample()},[],()=>{},'');
      },token(){}});
    let selection='',stamp='';
    registerTable(mode,{name:cfg.name,min:cfg.min,max:cfg.max,deck:0,description:cfg.help[0][1],help:[...cfg.help,['Table sets','Open Shop and choose '+cfg.name+' sets to preview and equip a finish for your board.']],
      start(g){g.stock=[];gameState.players.forEach(p=>p.rack=[]);gameState.turnIndex=0;g.score=fgZeros();cfg.start(g);},
      moves:cfg.moves,privateView:(g,s)=>({...cfg.privateView?.(g,s),mascotMoment:g.mascotMoments?.[s]||0}),
      render(root,me,v){
        const shell=el(root,'section','','at-table at-'+mode),theme=current();skin(shell,theme);
        const head=el(shell,'header','','at-head');el(head,'h3',cfg.name);el(head,'small',theme[1]);
        const layout=el(shell,'div','','at-layout'),stage=el(layout,'div','','at-stage'),side=el(layout,'aside','','at-side');
        const roll=mode==='catan'?FGBoardRoll.view(mode,{...v,table:{serial:v.table.rollNumber,rollFrom:[],pos:[],rollActor:v.table.rollActor,rollPhase:v.table.rollPhase}},FGDice.duration):null;
        const activeSeat=roll?.actor??gameState.turnIndex,phase=roll?.phase??v.phase;
        const actor=gameState.players[activeSeat];if(mode!=='codenames')el(side,'strong',actor.name+' · '+phase);
        const seats=el(side,'div','','at-seats');
        gameState.players.forEach((p,i)=>{
          const seat=el(seats,'span','','at-seat-status');
          seat.dataset.backOwner=p.id;
          el(seat,'strong',p.name+(mode==='codenames'&&p===me?' (You)':''),'at-seat-name');
          if(v.table.totals)el(seat,'small',String(v.table.totals[i]),'at-seat-score');
          if(mode==='codenames'){
            seat.classList.add('at-code-seat');seat.dataset.team=i%2===0?'red':'blue';
            el(seat,'small',(i%2===0?'Red':'Blue')+' · '+(i<2?'Spymaster':'Operative'),'at-team-role');
          }
          if(!p.connected&&isHost&&!p.isBot)appendBotTakeover(seat,p);
        });
        if(v.note)text(side,v.note);
        const controls=el(side,'div','','at-controls');
        const move=i=>{if(i>=0&&!isHostDisconnected)sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:i});};
        const choices=roll?.pending?[]:v.choices.map((c,i)=>({...c,i}));
        if(roll?.pending)text(controls,'Waiting for the dice…');
        const stampNow=v.id+'/'+v.turn;if(stamp!==stampNow){stamp=stampNow;selection='';}
        const located=choices.filter(c=>typeof c.target==='string'&&c.target.includes(','));
        const groups=[...new Set(located.map(c=>c.label))];
        if(!groups.includes(selection))selection=groups[0]||'';

        if(mode!=='qwirkle'&&groups.length>1){
          const label=el(controls,'label',cfg.pick||'Piece or orientation'),sel=el(label,'select');
          groups.forEach(g=>sel.add(new Option(g,g)));sel.value=selection;FGMenuOrder.select(sel);
          sel.onchange=()=>{selection=sel.value;renderGameTable();};
        }else if(mode!=='qwirkle'&&groups.length)text(controls,selection);
        const active=located.filter(c=>c.label===selection),map=new Map(active.map(c=>[c.target,c.i]));
        cfg.board(stage,side,roll?.pending?{...v,choices:[]}:v,[...map.keys()],k=>move(map.get(k)),selection);
        roll?.arm();
        if(['blokus','carcassonne','qwirkle'].includes(mode)&&map.size){
          const tile=side.querySelector(mode==='blokus'?'.at-shape':mode==='carcassonne'?'.at-land-sample':'.at-rack-preview');
          if(tile)FGDrag.bind(tile,el=>{
            const cell=el?.closest('.at-cell');return cell&&stage.contains(cell)&&map.has(cell.dataset.coordinate)?cell:null;
          },cell=>move(map.get(cell.dataset.coordinate)));
        }
        if(mode==='qwirkle'&&v.table.pending?.length){
          const picks=FGDrag.selection(),pending=v.table.pending;
          if(choices.some(c=>c.label==='Undo last tile'))for(const cell of stage.querySelectorAll('.at-cell')){
            const k=cell.dataset.coordinate;
            if(!pending.includes(k))continue;
            cell.disabled=false;cell.onclick=()=>picks.toggle(k,cell);
            FGDrag.bind(cell,hit=>{
              const keys=picks.keys(k);
              return pending.slice(-keys.length).every(at=>keys.includes(at))?FGDrag.within(hit,side):null;
            },()=>sendAction({type:'qwirkleReturn',round:v.id,turn:v.turn,cells:picks.keys(k)}),()=>picks.nodes(k,cell),picks.clear);
          }
        }

        const ordinary=choices.filter(c=>typeof c.target!=='string'||!c.target.includes(','));
        const claims=ordinary.filter(c=>c.label.startsWith('Claim '));
        if(claims.length){const label=el(controls,'label','Available routes'),select=el(label,'select');claims.forEach(c=>select.add(new Option(c.label.slice(6),c.i)));FGMenuOrder.select(select);const b=el(controls,'button','Claim selected route','castle-action');b.disabled=isHostDisconnected;b.onclick=()=>move(Number(select.value));}
        for(const c of ordinary.filter(c=>!c.label.startsWith('Claim ')&&!(mode==='ticket'&&c.target?.kind==='draw'))){const b=el(controls,'button',c.label,'castle-action');b.type='button';b.disabled=isHostDisconnected;b.onclick=()=>move(c.i);}
        const board=stage.firstElementChild;
        if(board){
          FGBoardTable.surround(stage,board,gameState.players,gameState.players.indexOf(me),activeSeat,null,null,null,{rows:Array.from(seats.children)});
          seats.remove();side.prepend(head);FGBoardTable.tools(stage,side);
        }
        $('turn-status-text').textContent=actor.name+' · '+phase;
      }});
  }
  function cheer(g,seat){g.mascotMoments??=fgZeros();g.mascotMoments[seat]++;}
  return {cheer,el,text,dirs,key,point,neighbor,frontier,grid,mix,finish:format,add:addMove,register,colors:dirt};
})();


