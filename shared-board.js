
/* Shared board presentation: cut out existing themed atlas cells once, then
   reuse them on the board, in the picker and at each player's place. */
window.FGBoardTable=(()=>{
  const atlases=new Map();
  function atlas(url){
    if(!atlases.has(url))atlases.set(url,new Promise((resolve,reject)=>{
      const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url;
    }));
    return atlases.get(url);
  }
  const cuts=new Map();
  function cut(url,index,cols,rows){
    const key=[url,index,cols,rows].join('|');
    if(!cuts.has(key))cuts.set(key,atlas(url).then(img=>{
      const canvas=document.createElement('canvas'),w=Math.floor(img.width/cols),h=Math.floor(img.height/rows);
      canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,index%cols*img.width/cols,Math.floor(index/cols)*img.height/rows,img.width/cols,img.height/rows,0,0,w,h);
      const d=ctx.getImageData(0,0,w,h),p=d.data;
      // Sample each edge; fill only background connected to an outer edge,
      // retaining pale porcelain, highlights and fine interior artwork.
      const palette=[];
      for(const [x,y] of [[0,0],[w-1,0],[0,h-1],[w-1,h-1],[w>>1,0],[w>>1,h-1],[0,h>>1],[w-1,h>>1]]){
        const k=(y*w+x)*4;palette.push([p[k],p[k+1],p[k+2]]);
      }
      const rgb=(n)=>{const k=n*4;return [p[k],p[k+1],p[k+2]];};
      const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
      const dominant=palette.reduce((best,c)=>palette.filter(x=>dist(x,c)<45).length>palette.filter(x=>dist(x,best)<45).length?c:best,palette[0]);
      const near=palette.filter(c=>dist(c,dominant)<55);
      const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let tail=0,head=0;
      function visit(n){if(seen[n])return;seen[n]=1;if(p[n*4+3]<20||near.some(c=>dist(rgb(n),c)<39)){queue[tail++]=n;p[n*4+3]=0;}}
      // Preserve an existing alpha channel exactly; only opaque atlas cells need a cutout.
      let edge=0,transparent=0;
      for(let x=0;x<w;x++)for(const y of [0,h-1]){edge++;if(p[(y*w+x)*4+3]<20)transparent++;}
      if(transparent<edge*.75){
        for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}
        for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1);}
        while(head<tail){const n=queue[head++],x=n%w,y=Math.floor(n/w);if(x)visit(n-1);if(x<w-1)visit(n+1);if(y)visit(n-w);if(y<h-1)visit(n+w);}
      }
      let x0=w,y0=h,x1=-1,y1=-1;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[(y*w+x)*4+3]>30){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
      // If a sheet has unusually complex artwork, retain its cell rather
      // than accidentally erasing the piece.
      if(x1<x0||y1<y0)throw new Error('Empty token');
      ctx.putImageData(d,0,0);
      const out=document.createElement('canvas');out.width=x1-x0+5;out.height=y1-y0+5;
      out.getContext('2d').drawImage(canvas,x0,y0,x1-x0+1,y1-y0+1,2,2,x1-x0+1,y1-y0+1);
      return out.toDataURL('image/png');
    }));
    return cuts.get(key);
  }
  function token(el,url,index,cols=8,rows=1){
    if(!url)return el;
    cut(url,index,cols,rows).then(src=>{
      el.style.backgroundImage='url("'+src+'")';el.style.setProperty('--fg-token-cutout','url("'+src+'")');el.style.backgroundSize='contain';
      el.style.backgroundPosition='center';el.classList.add('fg-cutout');
    }).catch(()=>{});
    return el;
  }
  function fromCSS(el,variable,index,cols=8,rows=1){
    const value=getComputedStyle(el).getPropertyValue(variable).trim();
    const match=value.match(/^url\(["']?(.*?)["']?\)$/);
    if(match)token(el,match[1],index,cols,rows);return el;
  }
  function stacks(parent,amount,denoms){
    const balance=document.createElement('strong');balance.className='fg-cash-total';
    balance.textContent=(amount<0?'−':'')+'$'+Math.abs(amount).toLocaleString('en-US');parent.append(balance);
    if(amount<=0)return;
    const tray=document.createElement('div');tray.className='fg-bill-tray';parent.append(tray);
    // Give a representative mix of bills rather than converting every
    // opening balance into only the highest denomination. These are display
    // stacks; the authoritative game state remains the exact public balance.
    const reserves=denoms[0]===500?[0,2,2,5,5,5,5]:[0,0,1,1,1,5];
    const scale=Math.min(1,amount/(denoms[0]===500?1500:100000));
    const counts=denoms.map((d,i)=>Math.floor((reserves[i]||0)*scale));
    let left=amount-counts.reduce((sum,n,i)=>sum+n*denoms[i],0);
    denoms.forEach((d,i)=>{
      const extra=Math.floor(left/d);left-=extra*d;const count=counts[i]+extra;if(!count)return;
      const stack=document.createElement('span');stack.className='fg-bill-stack';stack.dataset.ink=String(i%7);
      stack.style.setProperty('--layers',Math.min(count,4));
      stack.title=count+' × $'+d.toLocaleString('en-US');
      stack.setAttribute('aria-label',stack.title);
      const bill=document.createElement('b');bill.textContent='$'+(d>=1000?(d/1000)+'k':d);
      const qty=document.createElement('small');qty.textContent='×'+count;
      stack.append(bill,qty);tray.append(stack);
    });
  }
  // Keep the existing shared hand/action dock in its original DOM owner.
  // Measure the actual right rail after responsive layout; no reparenting or
  // game-state changes are needed, and the board never depends on dock height.
  let railObserver;
  function positionDock(shell,right){
    if(typeof ResizeObserver==='undefined'||typeof shell.closest!=='function')return;
    const screen=shell.closest('#screen-game');if(!screen)return;
    railObserver?.disconnect();
    const update=()=>{
      if(!shell.isConnected)return;
      const a=screen.getBoundingClientRect(),b=right.getBoundingClientRect(),scale=a.width/screen.offsetWidth||1;
      if(!b.width||!b.height)return;
      screen.style.setProperty('--fg-dock-left',((b.left-a.left)/scale+3)+'px');
      screen.style.setProperty('--fg-dock-width',Math.max(0,b.width/scale-6)+'px');
      screen.style.setProperty('--fg-dock-bottom',Math.max(0,(a.bottom-b.bottom)/scale+3)+'px');
      screen.style.setProperty('--fg-rail-height',Math.max(0,b.height/scale-6)+'px');
    };
    railObserver=new ResizeObserver(update);railObserver.observe(right);railObserver.observe(screen);
    requestAnimationFrame(update);
  }
  function surround(stage,board,players,mine,active,draw,balances,denoms,options={}){
    const shell=document.createElement('div');shell.className='fg-board-table';
    stage.append(shell);
    const left=document.createElement('aside'),right=document.createElement('aside');
    left.className='fg-table-seats fg-seats-left';right.className='fg-table-seats fg-seats-right';
    const field=document.createElement('div');field.className='fg-board-field';field.append(board);
    shell.append(left,field,right);
    const list=document.createElement('div');list.className='fg-seat-list';left.append(list);
    const order=players.map((_,i)=>(i+(mine>=0&&mine<players.length?mine+1:0))%players.length);
    left.style.setProperty('--seat-count',players.length);
    shell.dataset.seatCount=String(players.length);
    order.forEach(s=>{
      const seat=document.createElement('section');seat.className='fg-table-seat';
      seat.dataset.seat=String(s);if(players[s].id!==undefined)seat.dataset.backOwner=String(players[s].id);if(s===active)seat.setAttribute('aria-current','true');
      if(s===mine)seat.dataset.localSeat='true';
      if(options.rows?.[s]){
        seat.append(options.rows[s]);
      }else{
        const heading=document.createElement('div');heading.className='fg-seat-name';seat.append(heading);
        if(players[s].id)heading.dataset.backOwner=players[s].id;
        draw?.(heading,s);
        const name=document.createElement('strong');name.textContent=players[s].name+(s===mine?' (You)':'');heading.append(name);
        if(typeof isHost!=='undefined'&&isHost&&players[s].connected===false&&!players[s].isBot&&typeof appendBotTakeover==='function')appendBotTakeover(heading,players[s]);
      }
      if(balances)stacks(seat,balances[s],denoms);
      if(options.detail){
        const detail=options.detail(s);if(detail!==null&&detail!==undefined&&detail!==''){
          const info=document.createElement('small');info.className='fg-seat-detail';info.textContent=detail;seat.append(info);
        }
      }
      list.append(seat);
    });
    positionDock(shell,right);
    return shell;
  }
  function tools(stage,side){
    const shell=stage.querySelector('.fg-board-table');
    if(!shell||!side)return;
    if(!side.childElementCount){side.remove();return;}
    const rail=shell.querySelector('.fg-seats-right');side.classList.add('fg-rail-tools');rail.append(side);
  }
  return {token,fromCSS,surround,stacks,tools};
})();
