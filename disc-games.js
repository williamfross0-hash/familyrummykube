// Board state is shared. Artwork and purchases belong to each viewer.
(() => {
  const directions = [[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1],[-1,-1],[-1,1]];
  const sets = [
    // Scene, Connect Four title, Reversi title, frame, light disc, dark disc, engraving
    ['basic','Walnut Arcade','Green Felt Club','#81563a','#ffdb83','#7d202a','✦'],
    ['metro','Gilded Spires','Deco Salon','#967244','#ffe6ab','#204448','◆'],
    ['riviera','Harbor Lights','Pearl Lagoon','#3d737c','#f6e9c1','#00516d','⚓'],
    ['alpine','Summit Signal','Glacier Stone','#687e74','#eaf9ff','#284e46','❄'],
    ['mesa','Canyon Sunset','Turquoise Mesa','#925536','#ffc780','#194d51','☀'],
    ['london','Clockwork Towers','The Brass Observatory','#746243','#f3d796','#413849','⚙'],
    ['delft','Cobalt Columns','Delft Porcelain','#53789c','#fcf7eb','#183b79','❀'],
    ['havana','Prism Arcade','Stained Glass Garden','#7d573b','#ffe694','#5e284d','✥'],
    ['kyoto','Lantern Festival','Moonlit Kyoto','#79513e','#ffddbd','#542331','✿'],
    ['painted','Pastel Promenade','Watercolor Terrace','#946e87','#ffead1','#564575','❖'],
    ['chicago','Blueprint Works','Midnight Drafting','#3e6879','#baf7fb','#182f53','✧']
  ];
  // Original photographic Reversi materials, independent of the Connect Four catalog.
  const reversiMaterials = [["rev-walnut","Heirloom Walnut","#704323","#f4dcb0","#942d26","✦","walnut"],["rev-porcelain","Cobalt Porcelain","#b5c7df","#fff7de","#1d3f87","❀","porcelain"],["rev-marble","Emerald Marble","#a7ba9c","#f7efe0","#193a33","◆","marble"],["rev-brass","Hammered Brass","#9b6b2d","#fff1b0","#542d1d","⚙","brass"],["rev-slate","Glacier Slate","#6b8596","#e9fbff","#2c4356","❄","slate"],["rev-obsidian","Midnight Obsidian","#72819e","#f2ecdf","#452547","✧","obsidian"],["rev-glass","Ocean Sea Glass","#61a9a4","#e6fff6","#084c60","◈","sea-glass"],["rev-sandstone","Canyon Sandstone","#b57745","#fff4cd","#743b22","☀","sandstone"],["rev-carbon","Carbon Workshop","#646469","#f3f5fa","#8b303f","✚","carbon"],["rev-lacquer","Crimson Lacquer","#71423d","#fff1d0","#7d1d42","✿","lacquer"]];
  const legacyReversiMaterial = {basic:'felt',metro:'brass',riviera:'sea-glass',alpine:'slate',mesa:'sandstone',london:'brass',delft:'porcelain',havana:'marble',kyoto:'lacquer',painted:'porcelain',chicago:'carbon'};
  window.familyStrategySets=sets;
  function setup(mode, title, cols, rows, rules, guide) {
    const drop = mode === 'connectfour';
    const themes = sets.map(([id,a,b,frame,light,dark,mark]) => [
      id, drop?a:b, light, dark, (drop?a:b)+' board and matching engraved discs.',frame,mark
    ]);
    if(!drop)for(const [id,name,frame,light,dark,mark,material] of reversiMaterials)
      themes.push([id,name,light,dark,name+' photographic board and matching engraved discs.',frame,mark,material]);
    function skin(el, [id,,light,dark,,frame,mark,material]) {
      if (paintCartoonBoard(el,id)) return;
      const image = drop ? 'estate-art/'+(id==='basic'?'civic':id)+'.webp' : 'reversi-art/'+(material||legacyReversiMaterial[id]||'felt')+'.webp';
      el.style.setProperty('--estate-scene','url("'+image+'")');
      el.style.setProperty('--estate-light',light);
      el.style.setProperty('--estate-dark',dark);
      el.style.setProperty('--disc-frame',frame);
      el.style.setProperty('--disc-mark',JSON.stringify(mark));
    }
    function token(el,theme,index) {
      const dark=drop ? index%2===1 : index%2===0;
      const piece=cardElement(el,'span','','disc-piece '+(dark?'disc-dark':'disc-light'));
      piece.setAttribute('aria-hidden','true');
    }
    function coordLabel(board,text,ariaHidden=true){
      const label=cardElement(board,'span',String(text),'reversi-coordinate');
      if(ariaHidden)label.setAttribute('aria-hidden','true');
      return label;
    }
    function prepareBoard(board,stage){
      if(drop)return;
      board.classList.add('reversi-board');
      if(stage.dataset.cartoonSet)board.dataset.alignedArt='scene';
      coordLabel(board,'');
      for(let col=0;col<cols;col++)coordLabel(board,String.fromCharCode(65+col));
    }
    function rowLabel(board,at){
      if(!drop&&at%cols===0)coordLabel(board,Math.floor(at/cols)+1);
    }
    function preview(stage,theme){
      const board=cardElement(stage,'div','','estate-board disc-board'+(drop?' disc-drop':''));board.style.setProperty('--cols',cols);board.style.setProperty('--rows',rows);
      prepareBoard(board,stage);
      const sample=drop?{23:1,29:1,30:2,31:2,35:2,36:1,37:2,38:1,39:1}:{19:1,26:2,27:1,28:1,35:2,36:2,44:1};
      for(let i=0;i<cols*rows;i++){rowLabel(board,i);const cell=cardElement(board,'div','','disc-cell');if(sample[i])token(cell,theme,sample[i]-1);}
    }
    const current=registerBoardShop({mode,title:title+' sets',themes,ownedKey:mode+'Sets',selectedKey:mode+'Theme',cost:300000,skin,token,preview});
    registerTable(mode,{
      name:title,min:2,max:2,deck:0,description:guide[0],help:[
        ['Your turn',guide[0]],['How to play',guide[1]],['Finish the game',guide[2]],
        ['Choose a set','Open Shop and choose '+title+' sets. Optional sets cost 300,000 coins each. Your choice changes the board and both players’ discs on your screen. A win pays 500,000 Family Coins.']
      ],
      start(g) {
        g.stock=[];gameState.players.forEach(p=>p.rack=[]);
        const t=g.public;t.cells=Array(cols*rows).fill(0);t.last=-1;
        rules.start(t);g.phase=drop?'Drop a disc':'Place a disc';gameState.turnIndex=0;
      },
      moves(g,s,r,add) {
        rules.options(g.public.cells,s+1).forEach(move=>{
          const spot=String.fromCharCode(65+move.at%cols)+(Math.floor(move.at/cols)+1);
          add((drop?'Drop in column '+(move.at%cols+1):'Place at '+spot),()=>rules.play(g,s,move),move.weight,null,move.at);
        });
      },
      render(root,me,v) {
        const theme=current(),t=v.table,main=cardPanel(root,title);main.classList.add('estate-game','disc-game');skin(main,theme);
        const layout=cardElement(main,'div','','estate-layout'),stage=cardElement(layout,'div','','estate-stage');
        const board=cardElement(stage,'div','','estate-board disc-board'+(drop?' disc-drop':''));
        board.style.setProperty('--cols',cols);board.style.setProperty('--rows',rows);
        prepareBoard(board,main);
        const options=new Map(v.choices.map((choice,i)=>[drop?choice.target%cols:choice.target,i]));
        t.cells.forEach((value,at)=>{
          const col=at%cols,choice=options.get(drop?col:at),coord=String.fromCharCode(65+col)+(Math.floor(at/cols)+1);
          rowLabel(board,at);
          const b=cardElement(board,'button','','disc-cell');b.type='button';
          b.disabled=choice===undefined||isHostDisconnected;
          b.setAttribute('aria-label',coord+' · '+(value?gameState.players[value-1].name:'Empty')+(b.disabled?'':drop?' · Drop in column '+(col+1):' · Place here'));
          if(value)token(b,theme,value-1);
          else if(!drop&&choice!==undefined)b.classList.add('disc-legal');
          if(at===t.last)b.classList.add('disc-last');
          b.onclick=()=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice});
        });
        const side=cardElement(layout,'section','','estate-side disc-info');
        cardElement(side,'h3',title);cardElement(side,'small',theme[1]);
        if(!drop){
          const remaining=t.cells.filter(value=>!value).length;
          const reserve=cardElement(side,'div','','disc-reserve');
          if(remaining){
            const art=cardElement(reserve,'span','','disc-reserve-art');art.setAttribute('aria-hidden','true');
            token(art,theme,0);if(remaining>1)token(art,theme,1);
          }
          cardElement(reserve,'strong','Reserve · '+remaining+' discs');
        }
        for(const [i,p] of gameState.players.entries()){
          const row=cardElement(side,'div','','disc-player');row.dataset.backOwner=p.id;token(row,theme,i);
          cardElement(row,'strong',p.name);const count=t.cells.filter(v=>v===i+1).length;cardElement(row,'span',count+(count===1?' disc':' discs'));
          if(p===me&&options.size&&!isHostDisconnected){
            const piece=row.querySelector('.disc-piece');
            FGDrag.bind(piece,el=>{
              const cell=el?.closest('.disc-cell');return cell&&board.contains(cell)&&!cell.disabled?cell:null;
            },cell=>cell.click());
          }
          if(i===gameState.turnIndex)row.setAttribute('aria-current','true');
          if(!p.connected&&isHost&&!p.isBot)appendBotTakeover(row,p);
        }
        FGBoardTable.surround(stage,board,gameState.players,gameState.players.indexOf(me),gameState.turnIndex,null,null,null,{rows:Array.from(side.querySelectorAll('.disc-player'))});
        FGBoardTable.tools(stage,side);
        const active=gameState.players[gameState.turnIndex].name;
        const controls=cardPanel(root,active+' · '+v.phase);
        cardElement(controls,'p',v.note||guide[0]);
        $('turn-status-text').textContent=active+' · '+(drop?'Choose a column':'Choose a marked square');
      }
    });
  }
  function inside(x,y,w,h){return x>=0&&x<w&&y>=0&&y<h;}
  function landing(board,col){for(let i=35+col;i>=0;i-=7)if(!board[i])return i;return -1;}
  function four(board,at,who){
    return directions.slice(0,4).some(([dx,dy])=>{
      let n=1;
      for(const sign of [-1,1]){
        let x=at%7+sign*dx,y=Math.floor(at/7)+sign*dy;
        while(inside(x,y,7,6)&&board[y*7+x]===who){n++;x+=sign*dx;y+=sign*dy;}
      }
      return n>=4;
    });
  }
  function draw(g,reason){fgFinish(g,[0,0],true,reason,false,[]);}
  setup('connectfour','Connect Four',7,6,{
    start(){},
    options(board,who){
      const options=[];
      for(let col=0;col<7;col++){
        const at=landing(board,col);if(at<0)continue;
        let weight=3-Math.abs(3-col);
        if(four(board,at,3-who))weight+=25;
        if(four(board,at,who))weight+=100;
        options.push({at,weight});
      }
      return options;
    },
    play(g,s,{at}){
      const t=g.public;t.cells[at]=s+1;t.last=at;
      g.note=gameState.players[s].name+' dropped in column '+(at%7+1)+'.';
      if(four(t.cells,at,s+1))tableWin(g,s,'Four in a row');
      else if(t.cells.every(Boolean))draw(g,'Draw · board full');
      else tableNext(s);
    }
  },['Choose a column. Your disc falls to the lowest empty space.','Take turns dropping one disc. A full column cannot take another disc.','Connect four of your discs across, down, or diagonally to win. A full board with no line is a draw.']);
  function captures(board,at,who){
    if(board[at])return [];
    const flips=[];
    for(const [dx,dy] of directions){
      let x=at%8+dx,y=Math.floor(at/8)+dy;const ray=[];
      while(inside(x,y,8,8)&&board[y*8+x]===3-who){ray.push(y*8+x);x+=dx;y+=dy;}
      if(inside(x,y,8,8)&&board[y*8+x]===who)flips.push(...ray);
    }
    return flips;
  }
  function reversiMoves(board,who){
    const result=[];
    for(let at=0;at<64;at++){
      const flips=captures(board,at,who);
      if(flips.length)result.push({at,flips,weight:flips.length+([0,7,56,63].includes(at)?64:0)});
    }
    return result;
  }
  setup('reversi','Reversi (Othello)',8,8,{
    start(t){t.cells[27]=t.cells[36]=2;t.cells[28]=t.cells[35]=1;},
    options:reversiMoves,
    play(g,s,{at,flips}){
      const t=g.public;t.cells[at]=s+1;t.last=at;
      for(const f of flips)t.cells[f]=s+1;
      g.note=gameState.players[s].name+' flipped '+flips.length+(flips.length===1?' disc.':' discs.');
      if(reversiMoves(t.cells,2-s).length){tableNext(s);return;}
      if(reversiMoves(t.cells,s+1).length){g.note+=' '+gameState.players[1-s].name+' has no move and passes.';return;}
      const count=[1,2].map(n=>t.cells.filter(v=>v===n).length);
      const reason='Final discs · '+count.join(' to ');
      if(count[0]===count[1])draw(g,'Draw · '+reason);
      else tableWin(g,Number(count[1]>count[0]),reason);
    }
  },['Tap a marked empty square to place a disc.','Trap one or more opposing discs in a straight line between your new disc and another of yours. Every trapped line flips to your side. If you have no legal move, your turn passes automatically.','When neither player can move, count the discs. The player with more discs wins. Equal counts are a draw.']);
})();
