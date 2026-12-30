(() => {
  const A=atelier, shapes=['●','◆','✦','■','✚','✹'],names=['circle','diamond','star','square','cross','burst'],colors=['red','blue','yellow','green','purple','orange'];
  const label=i=>colors[Math.floor(i/6)]+' '+names[i%6];
  // A single physical tile dimension must fit BOTH separately sized board and private rail.
  // Resize from stable surrounding field/rail extents after the synchronous board rehome.
  function rackFitSize(fieldW,fieldH,cols,rows,rackW,rackH,count,gap){
    if(![fieldW,fieldH,cols,rows,rackW,rackH,count,gap].every(Number.isFinite)||cols<1||rows<1||count<1)return 0;
    let best=0;
    for(let across=1;across<=count;across++){
      const down=Math.ceil(count/across),cap=Math.floor(Math.min(fieldW/cols,fieldH/rows,(rackW-(across-1)*gap)/across,(rackH-(down-1)*gap)/down));
      best=Math.max(best,cap);
    }
    return best;
  }
  // Narrow prospective desktop empty-board rail correction. Source scope from
  // actual Rig402: 106+106+4 > measured rack content215.647 CSS -> six rows.
  // One CSS px smaller permits two per row; retain original size in all other
  // cases and do not enlarge tiles, alter gap, scroll policy or controls.
  function desktopEmptyRailCap(original,fieldW,fieldH,cols,rows,rackW,rackH,count,gap){
    if(![original,fieldW,fieldH,cols,rows,rackW,rackH,count,gap].every(Number.isFinite)||cols!==1||rows!==1||count!==6||gap!==4||original<2||rackW<1||rackH<1)return original;
    const normalized=rackFitSize(fieldW,fieldH,cols,rows,rackW,rackH,count,gap);
    if(normalized!==original-1&&!(original===109&&normalized===105))return original;
    const across=size=>Math.min(count,Math.floor((rackW+gap)/(size+gap)));
    const oldAcross=across(original),newAcross=across(normalized);
    if(oldAcross!==1||newAcross!==2)return original;
    const required=(size,a)=>{const down=Math.ceil(count/a);return down*size+(down-1)*gap;};
    return required(original,oldAcross)>rackH&&required(normalized,newAcross)<=rackH?normalized:original;
  }
  // Rig412: independently restrict the normalized budget to the observed
  // observed desktop pending-two states with four remaining rack tiles,
  // including the naturally grown 5x4 / seven occupied tile state.
  function desktopPendingRailCap(original,fieldW,fieldH,cols,rows,rackW,rackH,count,gap,pending){
    if(![original,fieldW,fieldH,cols,rows,rackW,rackH,count,gap,pending].every(Number.isFinite)||cols<1||rows<1||count!==4||pending!==2||gap!==4||original<2||rackW<1||rackH<1)return original;
    const normalized=rackFitSize(fieldW,fieldH,cols,rows,rackW,rackH,count,gap);
    if(normalized<1||normalized>=original)return original;
    const across=size=>Math.min(count,Math.floor((rackW+gap)/(size+gap)));
    const oldAcross=across(original),newAcross=across(normalized);
    if(oldAcross!==1||newAcross<1)return original;
    const required=(size,a)=>{const down=Math.ceil(count/a);return down*size+(down-1)*gap;};
    return required(original,oldAcross)>rackH&&required(normalized,newAcross)<=rackH?normalized:original;
  }
  // Rig413: normalize the remaining desktop rail states once, according
  // to their actual available CSS-pixel budget and flex packing, not a
  // growing list of individual pending counts or arbitrary board dimensions.
  // Preserve the previous size whenever it already fits or a reduction
  // cannot be proven to fit both board and private rail.
  function desktopOverflowRailCap(original,fieldW,fieldH,cols,rows,rackW,rackH,count,gap){
    if(![original,fieldW,fieldH,cols,rows,rackW,rackH,count,gap].every(Number.isFinite)||
      original<2||fieldW<1||fieldH<1||cols<1||rows<1||rackW<1||rackH<1||count<1||gap!==4)return original;
    const across=size=>Math.min(count,Math.floor((rackW+gap)/(size+gap)));
    const required=size=>{const n=across(size);if(n<1)return Infinity;
      const down=Math.ceil(count/n);return down*size+(down-1)*gap;};
    // Only actual width/wrap-derived overflow allows a change.
    if(required(original)<=rackH)return original;
    const normalized=rackFitSize(fieldW,fieldH,cols,rows,rackW,rackH,count,gap);
    if(normalized<1||normalized>=original||
      normalized*cols>fieldW||normalized*rows>fieldH||
      required(normalized)>rackH)return original;
    return normalized;
  }
  let sizingObserver=null;
  function matchRackAndBoard(board,side,rack,buttons,pendingCount){
    sizingObserver?.disconnect();sizingObserver=null;
    requestAnimationFrame(()=>{
      if(!board.isConnected||!rack.isConnected||!buttons.length)return;
      const field=board.parentElement,rail=side.parentElement;
      if(!field?.classList.contains('fg-board-field')||!rail?.classList.contains('fg-seats-right'))return;
      const px=(style,key)=>parseFloat(style[key])||0;
      const inner=(e,axis)=>{const c=getComputedStyle(e);return axis==='x'?e.clientWidth-px(c,'paddingLeft')-px(c,'paddingRight'):e.clientHeight-px(c,'paddingTop')-px(c,'paddingBottom');};
      let last=0;
      const resize=()=>{
        if(!board.isConnected||!rack.isConnected){local.disconnect();return;}
        // Compact landscape has a measured zero rack budget when every private
        // label/control occupies a separate full-width row. Keep the board's shared
        // square allocation and minimum status reservation; give the extra horizontal
        // space to the private rail. Pair short noninteractive labels with the header
        // and Direction row; preserve each button's existing text, font and padding.
        const grid=field.parentElement, landscape=matchMedia('(max-height:550px) and (orientation:landscape)').matches;
        const ownGrid=grid===rail.parentElement&&grid.classList.contains('fg-board-table');
        const children=[...side.children],notes=children.filter(e=>e.tagName==='P'),controls=children.filter(e=>e.classList.contains('at-controls'));
        const props=(e,values)=>{for(const [k,v] of Object.entries(values))if(e.style[k]!==v)e.style[k]=v;};
        if(ownGrid&&landscape){
          props(grid,{gridTemplateColumns:'clamp(118px,13cqw,240px) min(100cqh,calc(100cqw - 2 * clamp(118px,13cqw,240px))) minmax(0,1fr)'});
          props(side,{display:'grid',height:'100%',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gridTemplateRows:'auto auto auto minmax(0,1fr) auto',alignItems:'start'});
          const place=(e,row,col,align='start')=>{if(e)props(e,{gridRow:String(row),gridColumn:col,alignSelf:align});};
          place(children.find(e=>e.classList.contains('at-head')),1,'1');
          place(children.find(e=>e.tagName==='STRONG'),1,'2','center');
          for(const n of notes.slice(0,-1))place(n,2,'1 / -1');
          place(controls[0],3,'1 / -1');place(rack,4,'1 / -1','stretch');
          place(controls[1],5,'1');place(notes.at(-1),5,'2','center');
          props(rack,{alignContent:'start'});
        }else if(ownGrid){
          props(grid,{gridTemplateColumns:''});
          props(side,{display:'',height:'',gridTemplateColumns:'',gridTemplateRows:'',alignItems:''});
          for(const e of children)props(e,{gridRow:'',gridColumn:'',alignSelf:''});
          props(rack,{alignContent:''});
        }
        const css=getComputedStyle(side),fixed=children.filter(e=>e!==rack).reduce((n,e)=>{const c=getComputedStyle(e);return n+e.getBoundingClientRect().height+px(c,'marginTop')+px(c,'marginBottom');},0);
        // Reserve one inherited text line for inline line-box and margin-collapse uncertainty.
        const line=parseFloat(css.lineHeight)||1.2*(parseFloat(css.fontSize)||16);
        const cols=Number(board.style.getPropertyValue('--cols')),rows=Number(board.style.getPropertyValue('--rows'));
        const sideDecoration=px(css,'paddingTop')+px(css,'paddingBottom')+px(css,'borderTopWidth')+px(css,'borderBottomWidth');
        // Only Qwirkle's two-row compact board needs to redistribute vertical space.
        // Preserve every fixed private control; use the measured joint field/rail budget
        // instead of attempting to shrink mandatory controls into the standard 40cqh rail.
        if(ownGrid){
          if(matchMedia('(max-width:650px) and (orientation:portrait)').matches){
            const fieldRect=field.getBoundingClientRect(),railRect=rail.getBoundingClientRect();
            const total=Math.floor(fieldRect.height+railRect.height);
            const fieldDecoration=Math.max(0,fieldRect.height-inner(field,'y'));
            const railDecoration=Math.max(0,railRect.height-inner(rail,'y'));
            const fixedBudget=fixed+line+sideDecoration+railDecoration;
            const width=Math.floor(inner(rack,'x')),w=inner(field,'x');
            let best=0,needed=0;
            for(let across=1;across<=buttons.length;across++){
              const down=Math.ceil(buttons.length/across);
              const cap=Math.floor(Math.min(w/cols,(width-(across-1)*4)/across,(total-fieldDecoration-fixedBudget-(down-1)*4)/(rows+down)));
              if(cap>best){best=cap;needed=Math.ceil(fixedBudget+down*cap+(down-1)*4);}
            }
            // Keep the standard rail allocation when adequate; grow it only as needed.
            // At resize, start from the unchanged shared 40cqh baseline, not a prior
            // inline allocation, so the observer can also shrink an expanded rail.
            const baseline=Math.floor((total+(parseFloat(getComputedStyle(grid).rowGap)||0))*.4);
            const template=best>0&&needed>baseline?'minmax(0,1fr) '+needed+'px':'';
            if(grid.style.gridTemplateRows!==template)grid.style.gridTemplateRows=template;
          }else if(grid.style.gridTemplateRows)grid.style.removeProperty('grid-template-rows');
        }
        // With fixed rows separated by grid layout, measure the actual remaining
        // rack row; no double-counting paired label heights. Other devices retain
        // the exact prior vertical budget.
        const rackH=Math.max(0,ownGrid&&landscape?Math.min(inner(rack,'y'),rack.getBoundingClientRect().height):inner(rail,'y')-fixed-line-sideDecoration);
        // Non-portrait rail widths can be fractional even when clientWidth rounds
        // upward. Use the actual rack content box so a nominally fitting row does
        // not wrap to an extra line. Preserve the already qualified portrait path.
        let rackWidth=inner(rack,'x');
        if(!matchMedia('(max-width:650px) and (orientation:portrait)').matches){
          const rc=getComputedStyle(rack);
          rackWidth=Math.min(rackWidth,rack.getBoundingClientRect().width-px(rc,'paddingLeft')-px(rc,'paddingRight')-px(rc,'borderLeftWidth')-px(rc,'borderRightWidth'));
        }
        let size=rackFitSize(inner(field,'x'),inner(field,'y'),cols,rows,rackWidth,rackH,buttons.length,4);
        // Keep every previously qualified portrait/landscape/occupied path
        // byte-identical apart from the local size binding. Convert viewport
        // rectangles to CSS layout units only in the observed empty desktop scope.
        const emptyScope=cols===1&&rows===1&&buttons.length===6&&!board.querySelector(':scope > .at-gem');
        const pendingScope=cols>=1&&rows>=1&&buttons.length===4&&pendingCount===2&&board.querySelectorAll(':scope > .at-gem').length>=2;
        if(ownGrid&&!landscape&&matchMedia('(min-width:1024px) and (min-height:551px)').matches){
          const z=rack.currentCSSZoom,rc=getComputedStyle(rack);
          const sameUnits=Number.isFinite(z)&&z>0&&z<1&&[field,rail,side,rack,board,...children,...buttons].every(e=>{
            if(Math.abs(e.currentCSSZoom-z)>1e-6||!Number.isFinite(e.currentCSSZoom))return false;
            for(let p=e;p;p=p.parentElement){const c=getComputedStyle(p);if(c.transform!=='none'||c.scale!=='none'||c.rotate!=='none'||c.translate!=='none')return false;}
            return true;
          });
          if(sameUnits&&rc.display==='flex'&&rc.flexWrap==='wrap'&&px(rc,'rowGap')===4&&px(rc,'columnGap')===4){
            const fixedCSS=children.filter(e=>e!==rack).reduce((n,e)=>{const c=getComputedStyle(e);return n+e.getBoundingClientRect().height/z+px(c,'marginTop')+px(c,'marginBottom');},0);
            const widthCSS=Math.min(inner(rack,'x'),rack.getBoundingClientRect().width/z-px(rc,'paddingLeft')-px(rc,'paddingRight')-px(rc,'borderLeftWidth')-px(rc,'borderRightWidth'));
            const heightCSS=Math.max(0,inner(rail,'y')-fixedCSS-line-sideDecoration);
            size=emptyScope?desktopEmptyRailCap(size,inner(field,'x'),inner(field,'y'),cols,rows,widthCSS,heightCSS,buttons.length,4):
              pendingScope?desktopPendingRailCap(size,inner(field,'x'),inner(field,'y'),cols,rows,widthCSS,heightCSS,buttons.length,4,pendingCount):
              desktopOverflowRailCap(size,inner(field,'x'),inner(field,'y'),cols,rows,widthCSS,heightCSS,buttons.length,4);
          }
        }
        if(size<1||size===last)return;last=size;
        board.style.width=cols*size+'px';
        // Match the glyph to the same physical tile allocation on board and rack.
        const glyph=Math.max(1,Math.floor(size*.64))+'px';
        board.style.setProperty('--qwirkle-tile-glyph',glyph);
        for(const b of buttons){b.style.width=size+'px';b.style.height=size+'px';b.style.boxSizing='border-box';b.style.flex='0 0 auto';b.style.fontSize=glyph;}
      };
      const local=new ResizeObserver(resize);sizingObserver=local;
      local.observe(field);local.observe(rail);resize();
    });
  }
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
      rack.splice(rack.indexOf(v),1);copy.cells[k]=v;copy.pending.push(k);
      // Existing tiles may bridge legal new placements; never overwrite or consume them.
      do{k=A.neighbor(k,a.direction);}while(k in copy.cells);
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
      const board=A.grid(stage,v.table.cells,side?[...new Set(v.choices.filter(c=>typeof c.target==='string'&&c.target.includes(',')).map(c=>c.target))]:sites,(b,i)=>{b.textContent=shapes[i%6];b.classList.add('at-gem');b.style.color=A.colors[i/6|0];b.title=label(i);b.setAttribute('aria-label',label(i));if(side)b.style.fontSize='var(--qwirkle-tile-glyph,calc(64cqw / var(--cols)))';},pick);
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
      matchRackAndBoard(board,side,rack,buttons,v.table.pending.length);
      A.text(side,v.table.left+' tiles in bag'+(v.table.need?' · Opening line requires '+v.table.need:''));
    }});
})();


