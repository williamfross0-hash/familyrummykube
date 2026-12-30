(() => {
  const square=(i,w=8)=>String.fromCharCode(65+i%w)+(Math.floor(i/w)+1);
  const inside=(x,y,w)=>x>=0&&y>=0&&x<w&&y<w;
  const coord=s=>(8-Number(s[1]))*8+s.charCodeAt(0)-97;
  const chessSymbols={w:{k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'},b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}};
  const engines=new WeakMap();
  function chessBoard(g,engine){g.public.cells=engine.board().flat().map(p=>p?chessSymbols[p.color][p.type]:'');}
  const chess={
    start(g){const engine=new Chess();engines.set(g,engine);chessBoard(g,engine);},
    moves(g,s,add){const e=engines.get(g),value={p:1,n:3,b:3,r:5,q:9,k:0};
      for(const m of e.moves({verbose:true})){
        add(m.san,()=>{e.move(m.san);chessBoard(g,e);g.note=m.san+(e.in_check()?' · Check':'');
          if(e.in_checkmate())tableWin(g,s,'Checkmate');else if(e.in_draw())tie(g,'Draw · '+(e.in_stalemate()?'stalemate':e.in_threefold_repetition()?'threefold repetition':e.insufficient_material()?'insufficient material':'50-move rule'));else tableNext(s);
        },(m.san.includes('#')?100:0)+(value[m.captured]||0)+(value[m.promotion]||0)+(m.san.includes('+')?0.6:0)+Math.random()*.4,null,[coord(m.from),coord(m.to)]);
      }}
  };
  function tie(g,reason){fgFinish(g,[0,0],true,reason,false,[]);}
  function jumps(t,s,only=-1){
    const captures=[],steps=[];
    t.cells.forEach((p,i)=>{if(!p||Math.sign(p)!==(s? -1:1)||(only>=0&&i!==only))return;
      for(const dy of Math.abs(p)===2?[-1,1]:[s?1:-1])for(const dx of [-1,1]){
        const x=i%8+dx,y=(i>>3)+dy;if(!inside(x,y,8))continue;const mid=y*8+x;
        if(!t.cells[mid])steps.push([i,mid,-1]);
        else if(Math.sign(t.cells[mid])!==Math.sign(p)&&inside(x+dx,y+dy,8)&&!t.cells[(y+dy)*8+x+dx])captures.push([i,(y+dy)*8+x+dx,mid]);
      }});
    return captures.length||only>=0?captures:steps;
  }
  const checkers={
    start(g){g.public.cells=Array.from({length:64},(_,i)=>(i%8+(i>>3))%2?(i<24?-1:i>=40?1:0):0);g.public.chain=-1;g.quiet=0;},
    moves(g,s,add){const t=g.public;for(const [from,to,mid] of jumps(t,s,t.chain))add(square(from)+' → '+square(to),()=>{
      const p=t.cells[from];t.cells[from]=0;t.cells[to]=p;if(mid>=0)t.cells[mid]=0;
      const crown=Math.abs(p)===1&&(to<8||to>=56);if(crown)t.cells[to]=2*Math.sign(p);
      t.chain=-1;g.note=square(from)+' → '+square(to);
      if(mid>=0&&!crown&&jumps(t,s,to).length){t.chain=to;g.note+=' · Jump again';return;}
      g.quiet=mid>=0||Math.abs(p)===1?0:g.quiet+1;
      if(!jumps(t,1-s).length)tableWin(g,s,'Opponent has no legal move');else if(g.quiet>=80)tie(g,'Draw · 40 turns each without progress');else tableNext(s);
    },(mid>=0?5:0)+(to<8||to>=56?2:0)+Math.random(),null,[from,to]);}
  };
  function fleet(){const board=Array(100).fill(0);[5,4,3,3,2].forEach((len,id)=>{for(;;){const x=Math.floor(Math.random()*10),y=Math.floor(Math.random()*10),dx=Math.random()<.5?1:0,dy=1-dx;
    if(!inside(x+dx*(len-1),y+dy*(len-1),10))continue;const cells=Array.from({length:len},(_,j)=>(y+dy*j)*10+x+dx*j);if(cells.some(i=>board[i]))continue;cells.forEach(i=>board[i]=id+1);break;}});return board;}
  const ships={
    start(g){g.fleets=[fleet(),fleet()];g.public.shots=[Array(100).fill(0),Array(100).fill(0)];},
    moves(g,s,add){const shots=g.public.shots[s],enemy=g.fleets[1-s];shots.forEach((v,i)=>{if(v)return;
      const adj=[i-10,i+10,...(i%10?[i-1]:[]),...(i%10<9?[i+1]:[])].some(k=>shots[k]===2);
      add('Fire at '+square(i,10),()=>{const hit=enemy[i];shots[i]=hit?2:1;g.note=square(i,10)+(hit?' · Hit':' · Miss');
        if(hit&&enemy.every((id,k)=>id!==hit||shots[k]===2))g.note+=' · Ship sunk';
        if(shots.filter(n=>n===2).length===17)tableWin(g,s,'Enemy fleet sunk');else tableNext(s);
      },(adj?1:0)+Math.random(),null,[i,i]);});}
  };
  const entries=[
    ['chess','Chess',chess,['White starts. Select a piece, then a highlighted destination. Pawns move forward and capture diagonally.','Knights jump in an L. Bishops move diagonally, rooks straight, queens either way, and kings one square. Castle by selecting the king and its destination. En passant is available immediately after the opposing pawn advances two squares. Choose a promotion piece on the last rank.','Checkmate wins. Stalemate, insufficient material, threefold repetition or 50 moves each without a pawn move or capture end in a draw.']],
    ['checkers','Checkers',checkers,['Select one of your marked pieces and then a marked diagonal square. Ordinary pieces move forward one dark square.','If any jump is available you must capture. Jump over the opponent onto an empty square and keep jumping with that piece while possible. Reaching the far edge crowns a king and ends the turn. Kings move and jump in both directions.','Win by leaving the opponent without a legal move. After 40 turns each without a capture or ordinary piece move, the game is drawn.']],
    ['battleship','Battleship',ships,['Each player receives five randomly placed ships of lengths 5, 4, 3, 3 and 2. Select My fleet to inspect yours.','On Target sea, choose an untried square to fire. A cross means hit and a dot means miss. Both hits and misses end your turn.','Sink all five enemy ships to win. The opponent cannot see your unhit ships.']]
  ];
  for(const [mode,name,rules,guide] of entries){
    familyStrategyRegister(mode,name,rules,guide);
  }
  function familyStrategyRegister(mode,name,rules,guide){
    const sea=mode==='battleship',w=sea?10:8;
    const titles={
      chess:['Walnut Court','Gilded Grandmasters','Admiral’s Court','Alpine Citadel','Desert Dynasty','Westminster Knights','Porcelain Court','Prismatic Royals','Shogun’s Garden','Watercolor Kingdom','Architect’s Gambit'],
      checkers:['Club Draughts','Brass Crowns','Harbor Pebbles','Glacier Cairns','Copper Canyon','Regency Draughts','Delft Rosettes','Mosaic Kings','Lantern Stones','Pastel Crowns','Draftsman’s Grid'],
      battleship:['Training Fleet','Golden Armada','Riviera Patrol','Arctic Convoy','Copper Coast','Channel Squadron','Cobalt Flotilla','Coral Reef Fleet','Lantern Harbor','Painted Pacific','Blueprint Navy']
    };
    const themes=window.familyStrategySets.map(([id,a,b,frame,light,dark,mark],i)=>[id,titles[mode][i],light,dark,name+' board and matching pieces.',frame,mark]);
    function skin(el,t){
      if(sea)el.dataset.fleetStyle=t[0];
      else el.dataset.court=t[0];
      if (paintCartoonBoard(el,t[0])) return;
      el.style.setProperty('--strategy-atlas','url("strategy-art/'+t[0]+'.webp")');el.style.setProperty('--estate-scene','url("'+(sea?'estate-art/'+(t[0]==='basic'?'civic':t[0]):mode==='checkers'?'chutes-art/'+t[0]+'-board':'life-art/'+t[0])+'.webp")');el.style.setProperty('--estate-light',t[2]);el.style.setProperty('--estate-dark',t[3]);el.style.setProperty('--disc-frame',t[5]);el.style.setProperty('--disc-mark',JSON.stringify(t[6]));}
    function artwork(el,index){
      const icon=cardElement(el,'span','','strategy-artwork');
      icon.style.backgroundPosition=(index%7*100/6)+'% '+(Math.floor(index/7)*50)+'%';
      if(!sea){
        const id=el.closest('[data-court]').dataset.court;
        const col=index<12?index%6:6+index%2;
        const dark=index<12?index>=6:index>=14;
        icon.style.background='url("court-art/'+id+'.webp") '+(col*100/7)+'% '+(dark?100:0)+'% / 800% 200% no-repeat';
        icon.style.filter='drop-shadow(0 0 1px '+(dark?'#fff9dd':'#241400')+') drop-shadow(0 2px 1px #130a0599)';
        icon.style.animation='none';
        FGBoardTable.token(icon,'court-art/'+id+'.webp',(dark?8:0)+col,8,2);
      }
      if(sea && index>=16){
        const id=el.closest('[data-fleet-style]')?.dataset.fleetStyle||'basic';
        icon.style.background='url("fleet-art/'+id+'.webp") center '+((index-16)*25)+'% / 100% 500% no-repeat';
        icon.style.filter='drop-shadow(0 2px 2px #0009)';
        icon.style.animation='none';
      }
      icon.setAttribute('aria-hidden','true');return icon;
    }
    function token(el,t,i){artwork(el,sea?16+i%5:mode==='chess'?5+(i%2)*6:12+2*(i%2));}
    // Coordinates describe the existing move numbering, without adding grid
    // cells or changing the indices used by legal-click and drag handlers.
    function edgeCoordinates(cell,i){
      if(sea)return;
      const x=i%w,y=Math.floor(i/w);
      const marks=[];
      if(x===0) marks.push(['rank',mode==='chess'?w-y:y+1]);
      if(y===w-1) marks.push(['file',String.fromCharCode((mode==='chess'?97:65)+x)]);
      for(const [kind,label] of marks){
        cell.classList.add('strategy-labelled');
        const mark=cardElement(cell,'span',String(label),'strategy-coordinate strategy-coordinate-'+kind);
        mark.setAttribute('aria-hidden','true');
      }
    }
    function preview(stage){
      const board=cardElement(stage,'div','','estate-board disc-board strategy-board');board.style.setProperty('--cols',w);board.style.setProperty('--rows',w);
      const chessRow=[1,2,3,4,5,3,2,1];
      for(let i=0;i<w*w;i++){const x=i%w,y=Math.floor(i/w),cell=cardElement(board,'div','','disc-cell strategy-cell');cell.style.gridArea=(y+1)+' / '+(x+1);if((x+y)%2)cell.classList.add('shade');
        if(mode==='chess'&&(y<2||y>5))artwork(cell,(y<2?6:0)+(y===0||y===7?chessRow[x]:0));
        if(mode==='checkers'&&(x+y)%2&&(y<3||y>4))artwork(cell,(y<3?14:12)+(i===1||i===62?1:0));
        if(sea&&[25,26,74].includes(i))cardElement(cell,'b',i===74?'·':'×',i===74?'fleet-shot':'fleet-shot hit');
        edgeCoordinates(cell,i);
      }
      if(sea)for(const [i,len,ship] of [[23,5,16],[51,4,17],[65,3,18],[82,3,19],[7,2,20]]){const hull=cardElement(board,'div','','fleet-hull');hull.style.gridArea=(1+Math.floor(i/10))+' / '+(1+i%10)+' / span 1 / span '+len;artwork(hull,ship);}
    }
    const current=registerBoardShop({mode,title:name+' sets',themes,ownedKey:mode+'Sets',selectedKey:mode+'Theme',cost:300000,skin,token,preview,previewToken:(el,t,i)=>artwork(el,sea?16+i:mode==='chess'?i:12+i)});
    let selected=-1,home=false,last='';
    registerTable(mode,{name,min:2,max:2,deck:0,description:guide[0],help:[...guide.map((x,i)=>[['Start','Play','Finish'][i],x]),['Themes and coins','Shop has fifteen optional sets for 300,000 coins each. Your theme changes only your screen. A winner earns 500,000 coins.']],
      start(g){g.stock=[];gameState.players.forEach(p=>p.rack=[]);gameState.turnIndex=0;g.phase=sea?'Fire':'Move';rules.start(g);},moves:(g,s,r,add)=>rules.moves(g,s,add),
      privateView:(g,s)=>sea?{fleet:g.fleets[s]}:{},
      render(root,me,v){const stamp=v.id+'/'+v.turn;if(stamp!==last){selected=-1;home=false;last=stamp;}
        const t=current(),seat=gameState.players.indexOf(me),main=cardPanel(root,name);main.classList.add('estate-game','disc-game');skin(main,t);
        const layout=cardElement(main,'div','','estate-layout'),stage=cardElement(layout,'div','','estate-stage'),board=cardElement(stage,'div','','estate-board disc-board strategy-board');
        board.style.setProperty('--cols',w);board.style.setProperty('--rows',w);
        if(!sea)board.dataset.alignedArt=mode==='chess'&&!main.dataset.cartoonSet?'atlas':'scene';
        const redraw=()=>renderCurrentScreen(),send=i=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:i});
        const side=cardElement(layout,'div','','estate-side disc-info');cardElement(side,'h3',name);cardElement(side,'small',t[1]);
        gameState.players.forEach((p,i)=>{const row=cardElement(side,'div','','disc-player');row.dataset.backOwner=p.id;token(row,t,i);cardElement(row,'strong',p.name);cardElement(row,'span',i===gameState.turnIndex?'Turn':'');if(!p.connected&&isHost&&!p.isBot)appendBotTakeover(row,p);});
        if(sea){const toggle=cardElement(side,'button',home?'Show target sea':'Show my fleet','castle-action');toggle.onclick=()=>{home=!home;redraw();};}
        const controls=cardPanel(root,gameState.players[gameState.turnIndex].name+' · '+(sea?(home?'My fleet':'Target sea'):'Move'));cardElement(controls,'small',v.note||guide[0]);
        const sources=new Set(), destinations=new Map();
        v.choices.forEach((move,index)=>{
          const [from,to]=move.target;
          sources.add(from);
          if(!sea && from!==selected)return;
          if(!destinations.has(to))destinations.set(to,[]);
          destinations.get(to).push(index);
        });
        for(let at=0;at<w*w;at++){const cell=cardElement(board,'button','','disc-cell strategy-cell');if((at%w+Math.floor(at/w))%2)cell.classList.add('shade');
          cell.style.gridArea=(1+Math.floor(at/w))+' / '+(1+at%w);
          // Standard chess backgrounds are 8×5 artwork atlases. Assign one
          // centered crop per physical square; repeat the first three rows
          // to fill eight rows, trimming the source atlas's drawn seams.
          if(board.dataset.alignedArt==='atlas'){
            const col=at%8,row=Math.floor(at/8)%5,scale=1.125;
            cell.style.setProperty('--strategy-art-x',100*((col+.5)*scale-.5)/(8*scale-1)+'%');
            cell.style.setProperty('--strategy-art-y',100*((row+.5)*scale-.5)/(5*scale-1)+'%');
          }
          const pos=mode==='chess'?String.fromCharCode(97+at%8)+(8-(at>>3)):square(at,w);
          const value=sea?v.table.shots[home?1-seat:seat][at]:v.table.cells[at];
          const symbol=sea?(['','·','×'][value]||(home&&v.fleet[at]?'▰':'')):mode==='chess'?value:value?(Math.abs(value)===2?'♛':'●'):'';
          if(sea&&value)cardElement(cell,'b',value===2?'×':'·',value===2?'fleet-shot hit':'fleet-shot');
          if(!sea&&value){
            if(mode==='chess')artwork(cell,'♙♖♘♗♕♔♟♜♞♝♛♚'.indexOf(value));
            else artwork(cell,12+(value<0?2:0)+(Math.abs(value)===2?1:0));
          }
          const indexes=destinations.get(at)||[];
          const source=sources.has(at);cell.disabled=isHostDisconnected||(sea?home||!indexes.length:!indexes.length&&!source);
          edgeCoordinates(cell,at);
          cell.setAttribute('aria-label',pos+' '+(symbol||'empty'));cell.classList.toggle('disc-legal',!sea&&indexes.length>0&&!symbol);cell.classList.toggle('strategy-capture',!sea&&indexes.length>0&&!!symbol);cell.classList.toggle('strategy-selected',at===selected);if(source&&!sea)cell.classList.add('strategy-source');
          cell.onclick=()=>{if(indexes.length===1)return send(indexes[0]);if(indexes.length>1){controls.querySelector('.promotion')?.remove();const picker=cardElement(controls,'div','','promotion');indexes.forEach(i=>{cardElement(picker,'button',v.choices[i].label,'castle-action').onclick=()=>send(i)});return;}selected=selected===at?-1:at;redraw();};
        }
        if(!sea&&!isHostDisconnected){
          for(const from of sources){
            const origin=board.children[from];
            FGDrag.bind(origin,el=>{
              const cell=el?.closest('.strategy-cell'),to=Array.prototype.indexOf.call(board.children,cell);
              return v.choices.some(m=>m.target[0]===from&&m.target[1]===to)?cell:null;
            },cell=>{
              const to=Array.prototype.indexOf.call(board.children,cell);
              const matches=v.choices.flatMap((m,i)=>m.target[0]===from&&m.target[1]===to?[i]:[]);
              if(matches.length===1)send(matches[0]);
              else if(matches.length){
                controls.querySelector('.promotion')?.remove();const picker=cardElement(controls,'div','','promotion');
                matches.forEach(i=>cardElement(picker,'button',v.choices[i].label,'castle-action').onclick=()=>send(i));
              }
            });
          }
        }
        if(sea&&home){
          for(let ship=1;ship<=5;ship++){
            const cells=v.fleet.map((n,i)=>n===ship?i:-1).filter(i=>i>=0);
            const first=cells[0],last=cells[cells.length-1],vertical=last-first>=10;
            const hull=cardElement(board,'div','','fleet-hull');
            hull.style.gridArea=(1+Math.floor(first/10))+' / '+(1+first%10)+' / '+(2+Math.floor(last/10))+' / '+(2+last%10);
            const art=artwork(hull,15+ship);
            if(vertical){art.style.width=(cells.length*100)+'%';art.style.height=(100/cells.length)+'%';art.style.transform='rotate(90deg)';}
          }
        }
        FGBoardTable.surround(stage,board,gameState.players,gameState.players.indexOf(me),gameState.turnIndex,null,null,null,{rows:Array.from(side.querySelectorAll('.disc-player'))});
        FGBoardTable.tools(stage,side);
        $('turn-status-text').textContent=gameState.players[gameState.turnIndex].name+' · '+v.phase;
      }});
  }
})();
(()=>{
 const style=document.createElement('style');
 style.textContent=`
 /* In-cell edge labels remain above artwork without joining grid flow,
    changing piece size, or intercepting drag/click hit testing. */
 .strategy-board .strategy-cell.strategy-labelled{position:relative}
 .strategy-board .strategy-coordinate{
  position:absolute;z-index:3;pointer-events:none;user-select:none;
  font:700 clamp(9px,1.4vmin,14px)/1 system-ui,sans-serif;
  color:#fff8df;background:#142019e8;padding:1px 2px;border-radius:2px;
 }
 .strategy-board .strategy-coordinate-rank{inset:1px auto auto 1px}
 .strategy-board .strategy-coordinate-file{inset:auto 1px 1px auto}
 [data-fleet-style][data-fleet-style] .strategy-board .strategy-cell{background:linear-gradient(140deg,#11627acd,#062538da);border:1px solid #a4e2f856}
 [data-fleet-style] .strategy-board .strategy-cell.shade{background:linear-gradient(140deg,#155a71cc,#022b42e0)}
 [data-fleet-style] .strategy-board button.strategy-cell:enabled:is(:hover,:focus-visible){background:#31839bcc;outline:2px solid #fff3c6;outline-offset:-2px}
 [data-fleet-style] .fleet-hull .strategy-artwork{filter:drop-shadow(0 1px 1px #001) drop-shadow(0 0 1px #ffffffb0)!important}
 [data-fleet-style] .fleet-shot{display:grid;place-items:center;min-width:1em;height:1em;color:white;box-shadow:0 0 0 1px white,0 2px 4px #001a}
 [data-fleet-style] .fleet-shot.hit{background:#ba1724}
 `;document.head.append(style);
})();
