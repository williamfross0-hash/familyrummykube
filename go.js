// Nine-line Go. Position history stays with the host; guests receive legal intersections.
(() => {
  const size=9, count=size*size, komi=6.5;
  const around=Array.from({length:count},(_,at)=>{
    const x=at%size,y=Math.floor(at/size),points=[];
    if(x>0)points.push(at-1);
    if(x<size-1)points.push(at+1);
    if(y>0)points.push(at-size);
    if(y<size-1)points.push(at+size);
    return points;
  });
  const color=['Empty','Black','White'];
  function coord(at){return 'ABCDEFGHJ'[at%size]+(size-Math.floor(at/size));}
  // Flood a chain of stones or an empty region and record its neighboring points.
  function group(board,start){
    const points=new Set([start]),border=new Set();
    for(const p of points)for(const q of around[p]){
      if(board[q]===board[start])points.add(q);
      else border.add(q);
    }
    return {points,border};
  }
  function liberties(board,chain){return [...chain.border].filter(q=>!board[q]).length;}
  function placement(board,at,who,history){
    if(board[at])return null;
    const next=board.slice();next[at]=who;
    const checked=new Set();let taken=0,rescued=0;
    for(const q of around[at]){
      if(!next[q]||checked.has(q))continue;
      const chain=group(next,q);
      for(const p of chain.points)checked.add(p);
      const air=liberties(next,chain);
      if(next[q]!==who && !air){
        for(const p of chain.points)next[p]=0;
        taken+=chain.points.size;
      }
    }
    const own=group(next,at),air=liberties(next,own);
    if(!air)return null;
    const key=next.join('');
    if(history.has(key))return null;
    if(air>1 && around[at].some(q=>board[q]===who)){
      const former=new Set();
      for(const q of around[at])if(board[q]===who && !former.has(q)){
        const chain=group(board,q);
        for(const p of chain.points)former.add(p);
        if(liberties(board,chain)===1)rescued+=chain.points.size;
      }
    }
    return {next,key,taken,air,rescued};
  }
  function area(board){
    const seen=new Set(),total=[0,komi];
    board.forEach((v,p)=>{
      if(v){total[v-1]++;return;}
      if(seen.has(p))return;
      const region=group(board,p);
      for(const q of region.points)seen.add(q);
      const owners=new Set([...region.border].map(q=>board[q]));
      if(owners.size===1)total[[...owners][0]-1]+=region.points.size;
    });
    return total;
  }
  function weight(t,at,who,m){
    const near=around[at],own=near.filter(p=>t.cells[p]===who).length;
    const edge=Math.min(at%9,8-at%9,Math.floor(at/9),8-Math.floor(at/9));
    if(!m.taken && own===near.length)return -10;
    // Prefer open space early, then captures, escapes and contested borders.
    let score=edge===2?4:edge===1?2:edge===0?-1:3;
    score+=m.taken*16+m.rescued*9+Math.min(3,m.air);
    if(m.air===1)score-=14;
    if(own>=2 && !near.some(p=>t.cells[p]===3-who))score-=7;
    return score+((at*37+t.moves*17)%23)/24;
  }
  const themes=[
    ['basic','Club Maple','#edc88a','#664229','Florentine leather','table-art/florentine-leather'],
    ['lacquer','Crane Lacquer','#e6bc80','#582d25','Crane lacquer','table-art/crane-lacquer'],
    ['jade','Malachite Pavilion','#d9e0af','#215443','Malachite','table-art/malachite'],
    ['lapis','Lapis Gallery','#dae5ed','#25476c','Lapis mosaic','table-art/lapis-mosaic'],
    ['celestial','Celestial Observatory','#c7d3da','#2d4057','Celestial chart','table-art/celestial-chart'],
    ['alpine','Alpine Birch','#eadfbe','#626958','Mountain scenery','life-art/alpine'],
    ['delft','Delft Porcelain','#e7e6d9','#294d7c','Porcelain blue','life-art/delft'],
    ['riviera','Riviera Pearl','#f2dfbd','#426f74','Coastal stone','life-art/riviera'],
    ['mesa','Mesa Copper','#edc096','#8f4c32','Desert copper','life-art/mesa'],
    ['kyoto','Kyoto Lantern','#edd1af','#674337','Lantern wood','life-art/kyoto'],
    ['havana','Havana Mosaic','#e3d9a7','#685642','Mosaic glass','life-art/havana']
  ];
  function skin(el,t){
    el.style.removeProperty('--fg-grid-scene');
    if (paintCartoonBoard(el,t[0])) return;
    if(t[5].startsWith('life-art/'))el.style.setProperty('--fg-grid-scene','url("'+t[5]+'-road.webp")');
    el.style.setProperty('--estate-scene','url("'+t[5]+'.webp")');
    el.style.setProperty('--estate-dark',t[3]);el.style.setProperty('--go-surface',t[2]);
  }
  function stone(el,who){return cardElement(el,'span','','go-stone '+(who===1?'go-black':'go-white'));}
  function bowl(el,who){
    const dish=cardElement(el,'span','','go-bowl');
    dish.setAttribute('aria-hidden','true');
    for(let i=0;i<3;i++)stone(dish,who);
  }
  function boardAt(el,cells,last,options,play){
    const board=cardElement(el,'div','','estate-board go-board');
    board.setAttribute('aria-label','Nine by nine Go board');
    cells.forEach((who,p)=>{
      const point=cardElement(board,play?'button':'span','','go-point');
      if(p<size)cardElement(point,'span',coord(p)[0],'go-column');
      if(p%size===0)cardElement(point,'span',String(size-Math.floor(p/size)),'go-row');
      if([20,24,40,56,60].includes(p))point.classList.add('go-star');
      if(who)stone(point,who);
      if(p===last)point.classList.add('go-last');
      if(!play)return;
      point.type='button';point.disabled=!options.has(p)||isHostDisconnected;
      point.setAttribute('aria-label',coord(p)+' · '+color[who]);
      point.onclick=()=>play(options.get(p));
    });
  }
  const current=registerBoardShop({mode:'go',title:'Go sets',themes,ownedKey:'goSets',selectedKey:'goTheme',cost:300000,skin,
    token:(el,t,i)=>stone(el,1+i%2),preview(stage){
      const b=Array(count).fill(0);[20,21,29,38,48,49].forEach(p=>b[p]=1);[22,30,39,40,47,57].forEach(p=>b[p]=2);
      boardAt(stage,b,57);
      const samples=cardElement(stage,'div','','go-bowls');bowl(samples,1);bowl(samples,2);
    }});
  registerTable('go',{name:'Go (9×9)',min:2,max:2,deck:0,description:'Surround empty intersections and keep your stones alive.',
    help:[['Start','Black plays first on an empty board. Select an empty intersection where two lines meet. Stones stay in place unless captured.'],
      ['Capture','Stones of one color touching up, down, left or right form a group. The empty points touching it are its liberties. Fill the last liberty to capture the entire opposing group. Diagonals do not connect.'],
      ['Legal plays','A move must leave your group with at least one liberty after captures. A stone placement cannot recreate any earlier board position. You may always pass.'],
      ['Finish','Play out disputed groups before passing. Two passes in a row end the game immediately. Each stone on the board and each empty point surrounded only by your color scores one. Shared empty space scores nothing. Captures add no separate points. White gets 6.5 extra points for moving second. Highest score wins.'],
      ['Sets and coins','The winner earns 500,000 Family Coins before separate bonuses. In Shop → Go sets, preview fifteen optional sets at 300,000 coins each. Each set changes the board, bowls and both colors of stone on your own screen.']],
    start(g){g.stock=[];gameState.players.forEach(p=>p.rack=[]);
      const cells=Array(count).fill(0);g.positions=[cells.join('')];g.public={cells,last:-1,moves:0,passes:0,taken:[0,0]};g.phase='Place or pass';gameState.turnIndex=0;},
    moves(g,s,r,add){
      const t=g.public,who=s+1,history=new Set(g.positions);
      t.cells.forEach((v,at)=>{
        if(v)return;
        const move=placement(t.cells,at,who,history);if(!move)return;
        add('Place '+coord(at),()=>{
          t.cells=move.next;g.positions.push(move.key);t.last=at;t.moves++;t.passes=0;t.taken[s]+=move.taken;
          g.note=color[who]+' played '+coord(at)+(move.taken?' and captured '+move.taken:'')+'.';tableNext(s);
        },weight(t,at,who,move),null,at);
      });
      add('Pass',()=>{
        t.passes++;g.note=color[who]+' passed.';if(t.passes<2){tableNext(s);return;}
        const totals=area(t.cells);fgFinish(g,totals,true,'Area score · Black '+totals[0]+' · White '+totals[1]+' (includes 6.5 komi)');
      },t.passes?9:t.moves>110?12:0,null,'pass');
    },
    render(root,me,v){
      const theme=current(),t=v.table,main=cardPanel(root,'Go');main.classList.add('estate-game','go-game');skin(main,theme);
      const layout=cardElement(main,'div','','estate-layout'),stage=cardElement(layout,'div','','estate-stage');
      const options=new Map(v.choices.map((m,i)=>[m.target,i]));
      const play=choice=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice});
      boardAt(stage,t.cells,t.last,options,play);
      const side=cardElement(layout,'section','','estate-side disc-info');
      cardElement(side,'h3','Go · 9×9');cardElement(side,'small',theme[1]+' · White receives 6.5 komi');
      gameState.players.forEach((p,i)=>{
        const row=cardElement(side,'div','','disc-player');row.dataset.backOwner=p.id;bowl(row,i+1);
        cardElement(row,'strong',p.name);cardElement(row,'span',color[i+1]+' · '+t.taken[i]+' captured');
        if(t.taken[i]){
          const captured=cardElement(row,'span','','go-captured-pile');
          captured.setAttribute('role','img');captured.setAttribute('aria-label',p.name+' captured '+t.taken[i]+' '+color[2-i].toLowerCase()+' stones');
          for(let k=0;k<Math.min(3,t.taken[i]);k++)stone(captured,2-i);
          cardElement(captured,'small',String(t.taken[i]),'go-captured-count');
        }
        if(p===me&&v.choices.some(m=>typeof m.target==='number')&&!isHostDisconnected){
          const piece=row.querySelector('.go-stone');
          FGDrag.bind(piece,el=>{
            const point=el?.closest('.go-point');return point&&stage.contains(point)&&!point.disabled?point:null;
          },point=>point.click());
        }
        if(i===gameState.turnIndex)row.setAttribute('aria-current','true');
        if(!p.connected&&isHost&&!p.isBot)appendBotTakeover(row,p);
      });
      FGBoardTable.surround(stage,stage.querySelector('.go-board'),gameState.players,gameState.players.indexOf(me),gameState.turnIndex,null,null,null,{rows:Array.from(side.querySelectorAll('.disc-player'))});
      FGBoardTable.tools(stage,side);
      const active=gameState.players[gameState.turnIndex].name;
      const controls=cardPanel(root,active+' · Place or pass');cardElement(controls,'p',v.note||'Black starts. Select an empty intersection.');
      const pass=cardElement(controls,'button',t.passes?'Pass and score':'Pass','castle-action');
      pass.disabled=!options.has('pass')||isHostDisconnected;pass.onclick=()=>play(options.get('pass'));
      $('turn-status-text').textContent=active+' · Place a stone or pass';
    }
  });
})();
