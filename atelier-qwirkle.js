(() => {
  const A=atelier, shapes=['●','◆','✦','■','✚','✹'],names=['circle','diamond','star','square','cross','burst'],colors=['red','blue','yellow','green','purple','orange'];
  const label=i=>colors[Math.floor(i/6)]+' '+names[i%6];
  function line(board,k,d){
    let first=k;
    while(A.neighbor(first,(d+2)%4) in board)first=A.neighbor(first,(d+2)%4);
    const keys=[];for(let p=first;p in board;p=A.neighbor(p,d))keys.push(p);
    return keys;
  }
  function valid(values){
    if(new Set(values).size!==values.length)return false;
    return values.every(i=>i%6===values[0]%6)||values.every(i=>(i/6|0)===(values[0]/6|0));
  }
  function points(t){
    const seen=new Set();let sum=0;
    for(const k of t.pending)for(const d of [1,2]){
      const arr=line(t.cells,k,d),id=d+'/'+arr[0];
      if(arr.length>1&&!seen.has(id)){sum+=arr.length+(arr.length===6?6:0);seen.add(id);}
    }
    return sum||1;
  }
  function opening(rack){
    return Math.max(...Array.from({length:6},(_,i)=>Math.max(new Set(rack.filter(v=>v%6===i)).size,new Set(rack.filter(v=>(v/6|0)===i)).size)));
  }
  function fits(t,k,i){
    t.cells[k]=i;
    const axes=[line(t.cells,k,1),line(t.cells,k,2)];
    const ok=axes.some(a=>t.pending.every(p=>a.includes(p)))&&axes.every(a=>valid(a.map(p=>t.cells[p])));
    delete t.cells[k];return ok;
  }
  function advance(g,s,scored){
    const t=g.public;t.quiet=scored?0:t.quiet+1;t.pending=[];
    while(g.bag.length&&g.racks[s].length<6)g.racks[s].push(g.bag.pop());
    t.left=g.bag.length;
    if(!g.racks[s].length){t.totals[s]+=6;A.finish(g,t.totals,'Empty rack · six-point finish bonus');}
    else if(t.quiet>=gameState.players.length&&!g.bag.length)A.finish(g,t.totals,'All players passed');
    else tableNext(s);
  }
  // Validate the entire draft on a copy before changing the authoritative state.
  const apply=applyFamilyAction;
  applyFamilyAction=function(pid,a){
    if(a?.type==='qwirkleReturn'){
      const g=gameState.family,s=gameState.players.findIndex(p=>p.id===pid);
      if(gameState.mode!=='qwirkle'||gameState.status!=='playing'||s!==gameState.turnIndex||!gameState.players[s]?.connected||
        g.phase!=='Build a line'||a.round!==g.id||a.turn!==g.turn||!Array.isArray(a.cells)||!a.cells.length||a.cells.length>6)return;
      const t=g.public,tail=t.pending.slice(-a.cells.length);
      if(tail.length!==a.cells.length||!tail.every(k=>a.cells.includes(k)))return;
      for(const k of t.pending.splice(-tail.length).reverse()){g.racks[s].push(t.cells[k]);delete t.cells[k];}
      g.turn++;broadcastState();scheduleBotIfNeeded();return;
    }
    if(a?.type!=="qwirkleGroup")return apply.apply(this,arguments);
    const g=gameState.family,s=gameState.players.findIndex(p=>p.id===pid);
    if(gameState.mode!=="qwirkle"||gameState.status!=="playing"||s!==gameState.turnIndex||!gameState.players[s]?.connected||
      g.phase!=="Build a line"||a.round!==g.id||a.turn!==g.turn||!Array.isArray(a.tiles)||!a.tiles.length||a.tiles.length>6||
      ![1,2].includes(a.direction)||typeof a.start!=="string"||!/^[-]?\d+,[-]?\d+$/.test(a.start)||
      a.tiles.some(v=>!Number.isInteger(v)||v<0||v>=36))return;
    const t=g.public,copy={...t,cells:{...t.cells},pending:[...t.pending]},rack=[...g.racks[s]];
    let k=a.start;
    for(const v of a.tiles){
      if(!rack.includes(v)||!A.frontier(copy.cells).includes(k)||!fits(copy,k,v))return;
      if(copy.need){
        const vals=[...copy.pending.map(p=>copy.cells[p]),v];
        if(![x=>x%6,x=>x/6|0].some(f=>vals.every(x=>f(x)===f(v))&&new Set([...vals,...rack.filter(x=>f(x)===f(v))]).size>=copy.need))return;
      }
      rack.splice(rack.indexOf(v),1);copy.cells[k]=v;copy.pending.push(k);k=A.neighbor(k,a.direction);
    }
    t.cells=copy.cells;t.pending=copy.pending;g.racks[s]=rack;g.turn++;broadcastState();scheduleBotIfNeeded();
  };
  A.register('qwirkle',{name:'Qwirkle',set:'Ebony & Enamel',min:2,max:4,pick:'Tile to place',
    help:[['Object and opening','Build intersecting lines with 108 tiles, three copies of each of 36 designs. Draw six. The player with the largest opening set starts and must lay that many different tiles in a line.'],
    ['Place tiles','Choose a tile, then a marked square. All tiles you add in a turn must share one continuous row or column. Every line must share one color or one shape, with no duplicate design. After the opening, connect to the board. Undo the last tile or finish your turn to draw back to six.'],
    ['Score','Each line you create or extend scores one per tile, including old tiles. Count a crossing line separately. A six-tile Qwirkle adds six more points.'],
    ['Exchange and finish','Instead of playing, select tiles for exchange, then confirm. Draw replacements before returning the old tiles. With an empty bag, the first to empty their rack earns six bonus points. Highest score wins. If all players pass with an empty bag, score the current board.']],
    start(g){g.bag=A.mix(Array.from({length:108},(_,i)=>i%36));g.racks=gameState.players.map(()=>g.bag.splice(-6));const sizes=g.racks.map(opening);
      gameState.turnIndex=sizes.indexOf(Math.max(...sizes));g.public={cells:{},pending:[],totals:fgZeros(),need:Math.max(...sizes),left:g.bag.length,quiet:0};g.phase='Build a line';g.swap=[];},
    privateView:(g,s)=>({rack:g.racks[s]}),
    moves(g,s,r,add){const t=g.public,rack=g.racks[s];
      if(g.phase==='Exchange tiles'){
        rack.forEach((v,i)=>A.add(add,(g.swap.includes(i)?'Remove ':'Select ')+label(v)+' #'+(i+1),()=>{g.swap=g.swap.includes(i)?g.swap.filter(n=>n!==i):[...g.swap,i];}));
        if(g.swap.length&&g.swap.length<=g.bag.length)A.add(add,'Confirm exchange',()=>{const old=g.swap.map(i=>rack[i]);for(const i of g.swap)rack[i]=g.bag.pop();g.bag=A.mix(g.bag.concat(old));g.swap=[];g.phase='Build a line';advance(g,s,false);},9);
        A.add(add,'Cancel exchange',()=>{g.swap=[];g.phase='Build a line';});return;
      }
      const spots=A.frontier(t.cells);
      for(const v of new Set(rack))for(const k of spots)if(fits(t,k,v)){
        if(t.need&&t.pending.length===0&&!rack.some(w=>w!==v&&(w%6===v%6||(w/6|0)===(v/6|0)))&&t.need>1)continue;
        if(t.need){const vals=[...t.pending.map(p=>t.cells[p]),v];
          if(![x=>x%6,x=>x/6|0].some(f=>vals.every(x=>f(x)===f(v))&&new Set([...vals,...rack.filter(x=>f(x)===f(v))]).size>=t.need))continue;}
        A.add(add,label(v),()=>{rack.splice(rack.indexOf(v),1);t.cells[k]=v;t.pending.push(k);},10,k);
      }
      if(t.pending.length){
        A.add(add,'Undo last tile',()=>{const k=t.pending.pop();rack.push(t.cells[k]);delete t.cells[k];},-10);
        if(t.pending.length>=t.need)A.add(add,'Finish turn · '+points(t)+' points',()=>{const p=points(t);
          if(t.pending.some(k=>[1,2].some(d=>line(t.cells,k,d).length===6)))A.cheer(g,s);
          t.totals[s]+=p;t.need=0;g.note=gameState.players[s].name+' scored '+p+'.';advance(g,s,true);},5);
      }else if(!t.need){
        if(g.bag.length)A.add(add,'Exchange first tile',()=>{const old=rack.shift();rack.push(g.bag.pop());g.bag.push(old);A.mix(g.bag);advance(g,s,false);},2);
        if(g.bag.length)A.add(add,'Exchange tiles',()=>{g.phase='Exchange tiles';g.swap=[];},-1);
        A.add(add,'Pass',()=>advance(g,s,false),0);
      }
    },
    sample(){
      const cells={};
      for(let i=0;i<6;i++){cells[i+',2']=i;cells['2,'+i]=6*i+2;}
      for(let i=0;i<4;i++)cells[(i+1)+',5']=31+i;
      return {cells};
    },
    board(stage,side,v,sites,pick){
      A.grid(stage,v.table.cells,side?[...new Set(v.choices.filter(c=>typeof c.target==='string'&&c.target.includes(',')).map(c=>c.target))]:sites,(b,i)=>{b.textContent=shapes[i%6];b.classList.add('at-gem');b.style.color=A.colors[i/6|0];b.title=label(i);b.setAttribute('aria-label',label(i));},pick);
      if(!side)return;
      const rack=A.el(side,'div','','at-q-rack');rack.style.cssText="display:flex;flex-wrap:wrap;gap:4px";
      const chosen=[];let direction=1;
      const buttons=v.rack.map((i,j)=>{const b=A.el(rack,'button',shapes[i%6],'at-cell at-gem');b.type='button';b.style.color=A.colors[i/6|0];b.title=label(i);b.setAttribute('aria-label',label(i)+' tile '+(j+1));return b;});
      const modes=A.el(side,'div','','at-controls'),axis=A.el(modes,'button','Direction: →','castle-action');
      axis.onclick=()=>{direction=direction===1?2:1;axis.textContent=direction===1?'Direction: →':'Direction: ↓';};
      const refresh=()=>buttons.forEach((b,j)=>{b.toggleAttribute('data-fg-selected',chosen.includes(j));b.setAttribute('aria-pressed',String(chosen.includes(j)));});
      const legal=v.choices.filter(c=>typeof c.target==='string'&&c.target.includes(','));
      function resolve(hit,ids){const cell=hit?.closest('.at-cell');return cell&&stage.contains(cell)&&legal.some(c=>c.target===cell.dataset.coordinate&&c.label===label(v.rack[ids[0]]))?cell:null;}
      function send(cell,ids){sendAction({type:'qwirkleGroup',round:v.id,turn:v.turn,tiles:ids.map(j=>v.rack[j]),start:cell.dataset.coordinate,direction});}
      buttons.forEach((b,j)=>{
        b.disabled=!legal.length;
        b.onclick=()=>{const i=chosen.indexOf(j);if(i>=0)chosen.splice(i,1);else chosen.push(j);refresh();};
        if(!b.disabled)FGDrag.bind(b,hit=>resolve(hit,chosen.includes(j)?chosen:[j]),cell=>send(cell,chosen.includes(j)?chosen:[j]),()=>chosen.includes(j)?chosen.map(i=>buttons[i]):[b],()=>{chosen.length=0;refresh();});
      });
      for(const cell of stage.querySelectorAll('.at-cell'))if(legal.some(c=>c.target===cell.dataset.coordinate)){
        const old=cell.onclick;cell.disabled=false;cell.onclick=()=>{if(chosen.length){if(resolve(cell,chosen))send(cell,chosen);}else old?.();};
      }
      A.text(side,v.table.left+' tiles in bag'+(v.table.need?' · Opening line requires '+v.table.need:''));
    }});
})();


