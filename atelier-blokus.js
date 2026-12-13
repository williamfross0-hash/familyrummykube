(() => {
  const A=atelier,names=['Single','Domino','Straight 3','Corner 3','Straight 4','Square','T 4','L 4','Z 4','F','Straight 5','L 5','P','N','T 5','U','V','W','X','Y','Z 5'];
  const diagrams=['1','11','111','10/11','1111','11/11','111/010','10/10/11','110/011','011/110/010','11111','10/10/10/11','11/11/10','1100/0111','111/010/010','101/111','100/100/111','100/110/011','010/111/010','0100/1111','110/010/011'];
  const hues=['#2879d9','#e5b933','#c94a44','#37956d'];
  const walks=[[1,0],[-1,0],[0,1],[0,-1]],diags=[[1,1],[1,-1],[-1,1],[-1,-1]],corners=[[0,0],[19,0],[19,19],[0,19]];
  const forms=diagrams.map(shape=>{
    let p=[];shape.split('/').forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='1')p.push([x,y]);}));
    const unique=new Map();for(let flip=0;flip<2;flip++){for(let rot=0;rot<4;rot++){
      const mx=Math.min(...p.map(a=>a[0])),my=Math.min(...p.map(a=>a[1]));
      const v=p.map(([x,y])=>[x-mx,y-my]).sort(([x,y],[a,b])=>y-b||x-a);unique.set(JSON.stringify(v),v);p=p.map(([x,y])=>[-y,x]);
    }p=p.map(([x,y])=>[-x,y]);}return [...unique.values()];
  });
  function positions(t,c,shape,anchors){
    const found=new Map();for(const [ax,ay] of anchors)for(const [dx,dy] of shape){
      const x=ax-dx,y=ay-dy,k=A.key(x,y);if(found.has(k))continue;
      const ok=shape.every(([i,j])=>{const a=x+i,b=y+j;return a>=0&&a<20&&b>=0&&b<20&&!(A.key(a,b) in t.cells)&&walks.every(([u,v])=>t.cells[A.key(a+u,b+v)]!==c);});
      if(ok)found.set(k,[x,y]);
    }return found;
  }
  function anchors(t,c){
    const mine=Object.keys(t.cells).filter(k=>t.cells[k]===c);if(!mine.length)return [corners[c]];
    const out=new Set();for(const k of mine){const [x,y]=A.point(k);for(const [u,v] of diags){
      const a=x+u,b=y+v;if(a>=0&&b>=0&&a<20&&b<20&&!(A.key(a,b) in t.cells)&&walks.every(([i,j])=>t.cells[A.key(a+i,b+j)]!==c))out.add(A.key(a,b));
    }}return [...out].map(A.point);
  }
  function owner(t,c){const n=gameState.players.length;return n===2?c%2:n===3&&c===3?t.shared%3:c;}
  function advance(g){
    const t=g.public;if(t.color===3)t.shared++;
    if(t.out.every(Boolean)){
      const scores=fgZeros();for(let c=0;c<4;c++){if(gameState.players.length===3&&c===3)continue;
        scores[owner(t,c)]+=t.left[c].length?-t.left[c].reduce((v,i)=>v+forms[i][0].length,0):15+(t.last[c]===0?5:0);}
      A.finish(g,scores,'Final score · unused squares and completion bonuses');return;}
    do{t.color=(t.color+1)%4;}while(t.out[t.color]);gameState.turnIndex=owner(t,t.color);
  }
  A.register('blokus',{name:'Blokus',set:'Cast Acrylic',min:2,max:4,pick:'Piece and orientation',
    help:[['Goal','Fit as many of your 21 different pieces as possible on a 20-by-20 grid. Four colors play in order. With two players each controls opposite colors. With three, take turns playing the fourth color, which earns no player points.'],
    ['Placement','Choose a piece and orientation. The outline shows the shape. Tap a marked square to place its bounding box at that upper-left position. Your first piece must cover your starting corner. Later placements must touch your color at a corner and may never share an edge with it. Other colors may touch freely.'],
    ['Finish','A color retires when it has no legal placement. When all four retire, lose one point per unused square. Place all pieces for +15 instead, plus five if the single square was last. Combine both colors in a two-player game. Highest score wins.']],
    start(g){g.public={cells:{},color:0,shared:0,out:Array(4).fill(false),last:Array(4).fill(-1),left:Array.from({length:4},()=>names.map((_,i)=>i))};g.phase='Place a piece';},
    moves(g,s,r,add){const t=g.public,c=t.color,at=anchors(t,c);let any=false;
      for(const i of t.left[c])forms[i].forEach((form,j)=>{for(const [k,[x,y]] of positions(t,c,form,at)){
        any=true;A.add(add,names[i]+' · '+(j+1),()=>{
          for(const [a,b] of form)t.cells[A.key(x+a,y+b)]=c;
          t.last[c]=i;t.left[c]=t.left[c].filter(v=>v!==i);advance(g);
        },form.length*10-Math.abs(x-10)*.1-Math.abs(y-10)*.1,k);
      }});
      if(!any)A.add(add,'Retire this color',()=>{t.out[c]=true;advance(g);});
    },
    sample(){
      const cells={};
      for(let c=0;c<4;c++){
        const [cx,cy]=corners[c];
        for(const [i,x,y] of [[16,0,0],[5,3,3],[6,5,5],[18,7,7]]){
          for(const [a,b] of forms[i][0]){
            const u=x+a,v=y+b;
            cells[A.key(cx?19-u:u,cy?19-v:v)]=c;
          }
        }
      }
      return {cells};
    },
    board(stage,side,v,sites,pick,selection){
      const t=v.table,c=t.color;const [name,num]=(selection||'').split(' · '),form=forms[names.indexOf(name)]?.[Number(num)-1];
      if(form){const sample=A.el(side,'div','','at-shape');sample.style.setProperty('--pigment',hues[c]);
        for(const [x,y] of form){const cell=A.el(sample,'i');cell.style.gridArea=(y+1)+' / '+(x+1);}}
      if(side)A.text(side,['Blue','Yellow','Red','Green'][c]+' · '+t.left[c].length+' pieces left');
      const grid=A.grid(stage,t.cells,sites,(b,i)=>{b.classList.add('at-acrylic');b.style.setProperty('--pigment',hues[i]);},pick,[0,0,19,19]);
      // A legal bounding-box origin may already hold a different piece.
      if(form)for(const b of grid.querySelectorAll('button:enabled')){const [x,y]=A.point(b.getAttribute('aria-label'));const highlight=on=>{for(const [a,d] of form)grid.children[(y+d)*20+x+a]?.classList.toggle('at-ghost',on);};b.onmouseenter=b.onfocus=()=>highlight(true);b.onmouseleave=b.onblur=()=>highlight(false);}
    }});
})();

