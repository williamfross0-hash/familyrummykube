(() => {
  const A=atelier,colors=['red','orange','yellow','green','blue','pink','black','white','locomotive'];
  const ink=['#bc5146','#d18b4b','#ceb746','#708c5d','#5789bc','#cf83a3','#393633','#ece2ce','#b0a895'];
  const cities=[
    ["Atlanta",78,68],["Boston",96,23],["Calgary",26,8],["Charleston",90,72],
    ["Chicago",65,37],["Dallas",52,80],["Denver",35,48],["Duluth",53,29],
    ["El Paso",33,82],["Helena",31,28],["Houston",57,91],["Kansas City",53,54],
    ["Las Vegas",18,61],["Little Rock",62,67],["Los Angeles",12,74],["Miami",89,93],
    ["Montreal",86,11],["Nashville",73,57],["New Orleans",68,88],["New York",90,34],
    ["Oklahoma City",51,68],["Omaha",51,43],["Phoenix",23,77],["Pittsburgh",79,43],
    ["Portland",7,28],["Raleigh",87,60],["Salt Lake City",24,46],["San Francisco",7,55],
    ["Santa Fe",34,67],["Sault Ste Marie",67,18],["Seattle",9,18],["St Louis",64,51],
    ["Toronto",75,31],["Vancouver",8,8],["Washington",91,47],["Winnipeg",48,8]
  ];
  const edges=[
    [6,9,4,3],[6,11,4,6],[6,11,4,1],[6,21,4,5],
    [6,20,4,0],[6,22,5,7],[6,28,2,8],[6,26,3,0],
    [6,26,3,2],[23,4,3,1],[23,4,3,6],[23,19,2,7],
    [23,19,2,3],[23,17,4,2],[23,25,2,8],[23,31,5,3],
    [23,32,2,8],[23,34,2,8],[0,3,2,8],[0,15,5,4],
    [0,17,1,8],[0,18,4,2],[0,18,4,1],[0,25,2,8],
    [0,25,2,8],[7,4,3,0],[7,9,6,1],[7,21,2,8],
    [7,21,2,8],[7,29,3,8],[7,32,6,5],[7,35,4,6],
    [5,8,4,0],[5,10,1,8],[5,10,1,8],[5,13,2,8],
    [5,20,2,8],[5,20,2,8],[11,21,1,8],[11,21,1,8],
    [11,20,2,8],[11,20,2,8],[11,31,2,4],[11,31,2,5],
    [27,14,3,2],[27,14,3,5],[27,26,5,7],[27,26,5,1],
    [27,24,5,5],[27,24,5,3],[30,2,4,8],[30,9,6,2],
    [30,24,1,8],[30,24,1,8],[30,33,1,8],[30,33,1,8],
    [8,10,6,3],[8,14,6,6],[8,20,5,2],[8,22,3,8],
    [8,28,2,8],[16,1,2,8],[16,1,2,8],[16,19,3,4],
    [16,29,5,6],[16,32,3,8],[4,21,4,4],[4,31,2,3],
    [4,31,2,7],[4,32,4,7],[9,2,4,8],[9,21,5,0],
    [9,26,3,5],[9,35,4,4],[13,17,3,7],[13,18,3,3],
    [13,20,2,8],[13,31,2,8],[19,1,2,2],[19,1,2,0],
    [19,34,2,6],[19,34,2,1],[25,3,2,8],[25,17,3,6],
    [25,34,2,8],[25,34,2,8],[2,33,3,8],[2,35,6,7],
    [12,14,2,8],[12,26,3,1],[15,3,4,5],[15,18,6,0],
    [22,14,3,8],[22,28,3,8],[29,32,2,8],[29,35,6,8],
    [10,18,2,8],[17,31,2,8],[20,28,3,4],[24,26,6,4]
  ];
  const tickets=[
    [6,8,4],[11,10,5],[19,0,6],[2,26,7],
    [4,18,7],[7,10,8],[9,14,8],[29,17,8],
    [29,20,9],[16,0,9],[30,14,9],[4,28,9],
    [32,15,10],[7,8,10],[35,13,11],[5,19,11],
    [24,22,11],[6,23,11],[1,15,12],[35,10,12],
    [16,18,13],[2,22,13],[33,28,13],[14,4,16],
    [27,0,17],[24,17,17],[14,15,20],[33,16,20],
    [14,19,21],[30,19,22]
  ];
  const routePoints=[0,1,2,4,7,10,15];
  function distances(a,allow=()=>true,weight=e=>e[2]){
    const d=cities.map(()=>Infinity);d[a]=0;
    for(let n=0;n<cities.length;n++){let changed=false;edges.forEach((e,i)=>{if(!allow(i))return;const [u,v]=e,w=weight(e,i);
      if(d[u]+w<d[v]){d[v]=d[u]+w;changed=true;}if(d[v]+w<d[u]){d[u]=d[v]+w;changed=true;}
    });if(!changed)break;}return d;
  }
  const ticketName=i=>cities[tickets[i][0]][0]+' – '+cities[tickets[i][1]][0]+' ('+tickets[i][2]+')';
  const routeName=e=>cities[e[0]][0]+' – '+cities[e[1]][0];
  function draw(g){if(!g.deck.length)g.deck=A.mix(g.used.splice(0));return g.deck.pop();}
  function market(g){
    const t=g.public;
    while(t.market.length<5&&(g.deck.length||g.used.length))t.market.push(draw(g));
    // Three locomotives clear the display if a legal replacement is possible.
    while(t.market.length===5&&t.market.filter(c=>c===8).length>=3&&[...g.deck,...g.used,...t.market].filter(c=>c!==8).length>=3){
      g.used.push(...t.market.splice(0));for(let i=0;i<5;i++)t.market.push(draw(g));
    }
    t.cardsLeft=g.deck.length+g.used.length;
  }
  function blocked(t,i,s){
    const [u,v]=edges[i];return t.owner[i]!==-1||edges.some(([a,b],j)=>j!==i&&a===u&&b===v&&t.owner[j]>=0&&(gameState.players.length<=3||t.owner[j]===s));
  }
  function longest(t,s){
    const list=cities.map(()=>[]);edges.forEach(([a,b,len],i)=>{if(t.owner[i]===s){list[a].push([b,i,len]);list[b].push([a,i,len]);}});
    const used=new Set();function walk(a){let best=0;for(const [b,i,len] of list[a])if(!used.has(i)){used.add(i);best=Math.max(best,len+walk(b));used.delete(i);}return best;}
    return Math.max(...cities.map((_,i)=>walk(i)));
  }
  function settle(g){
    const t=g.public,lengths=gameState.players.map((_,s)=>longest(t,s)),max=Math.max(...lengths);
    const complete=fgZeros(),score=t.totals.map((v,s)=>{for(const i of g.tickets[s]){
      const [a,b,n]=tickets[i],ok=distances(a,j=>t.owner[j]===s)[b]<Infinity;if(ok)complete[s]++;v+=ok?n:-n;
    }return v+(max&&lengths[s]===max?10:0);});
    let winners=score.map((_,i)=>i).filter(i=>score[i]===Math.max(...score));
    const best=Math.max(...winners.map(i=>complete[i]));winners=winners.filter(i=>complete[i]===best);
    if(winners.some(i=>lengths[i]===max))winners=winners.filter(i=>lengths[i]===max);
    A.finish(g,score,'Destination tickets scored · longest railway '+max+' trains',winners);
  }
  function completedTickets(g,s){
    return g.tickets[s].filter(i=>{const [a,b]=tickets[i];return Number.isFinite(distances(a,j=>g.public.owner[j]===s)[b]);}).length;
  }
  function next(g,s){
    const t=g.public;g.second=false;g.phase='Choose an action';
    if(t.final!==null){if(--t.final===0)return settle(g);}else if(t.trains[s]<=2)t.final=gameState.players.length;
    tableNext(s);
  }
  A.register('ticket',{name:'Ticket to Ride',set:'Continental Railway',min:2,max:5,
    help:[['Map and setup','The classic USA map links 36 cities across North America with 100 tracks and 30 destination tickets. Each player gets 45 trains, four train cards and three destination tickets. Keep at least two tickets. Your hand and tickets are private.'],
    ['Draw cards','On a turn draw two train cards from the deck or display, claim one route, or draw tickets. A face-up locomotive counts as both draws and cannot be your second card. A blind locomotive counts as one. Three displayed locomotives replace the display when a replacement is possible.'],
    ['Claim track','Spend cards of the route color in the quantity printed on it. Gray routes accept any single color. Locomotives can substitute. Lengths 1 through 6 score 1, 2, 4, 7, 10, 15. One player cannot own both parallel routes. With two or three players, only one parallel route may be claimed.'],
    ['Destination tickets','Draw up to three and keep at least one. Connect both cities with your own track to earn the printed ticket value. An unfinished ticket subtracts that amount. You keep your tickets until scoring.'],
    ['Final round','When a player ends a turn with two or fewer trains, everyone including that player gets one final turn. Longest continuous track earns ten points, shared on a tie. Count each route only once. Break score ties by completed tickets, then the longest-route bonus.']],
    start(g){g.deck=A.mix([...Array.from({length:96},(_,i)=>i%8),...Array(14).fill(8)]);g.used=[];g.ticketBag=A.mix(tickets.map((_,i)=>i));g.racks=gameState.players.map(()=>g.deck.splice(-4));
      g.tickets=gameState.players.map(()=>[]);g.offers=gameState.players.map(()=>g.ticketBag.splice(-3));g.setup=true;g.second=false;
      g.public={owner:edges.map(()=>-1),trains:fgZeros().map(()=>45),totals:fgZeros(),market:[],final:null,passes:0};market(g);g.phase='Choose destination tickets';},
    privateView:(g,s)=>({rack:g.racks[s],tickets:g.tickets[s],offer:g.offers[s]}),
    moves(g,s,r,add){const t=g.public,rack=g.racks[s],offer=g.offers[s];
      if(offer.length){for(let mask=1;mask<2**offer.length;mask++){
        const kept=offer.filter((_,j)=>mask&(1<<j));if(g.setup&&kept.length<2)continue;
        A.add(add,'Keep '+kept.map(ticketName).join(' / '),()=>{const before=completedTickets(g,s);g.tickets[s].push(...kept);if(completedTickets(g,s)>before)A.cheer(g,s);g.ticketBag.unshift(...offer.filter(i=>!kept.includes(i)));g.offers[s]=[];
          if(g.setup){tableNext(s);if(gameState.turnIndex===0){g.setup=false;g.phase='Choose an action';}}
          else {t.passes=0;next(g,s);}},-kept.length-kept.reduce((n,i)=>n+tickets[i][2]/1000,0));}return;}
      let count=0;
      const take=(c,index)=>{rack.push(index<0?draw(g):t.market.splice(index,1)[0]);market(g);t.passes=0;
        if(g.second||index>=0&&c===8){next(g,s);}else{g.second=true;g.phase='Draw a second train card';}};
      if(t.cardsLeft){A.add(add,'Draw face down',()=>take(-1,-1),1,{kind:'draw',color:-1});count++;}
      for(const c of new Set(t.market)){if(g.second&&c===8)continue;A.add(add,'Draw '+colors[c],()=>take(c,t.market.indexOf(c)),c===8?3:2+rack.filter(x=>x===c).length*.15,{kind:'draw',color:c});count++;}
      if(g.second){if(!count)A.add(add,'Finish draw',()=>next(g,s));return;}
      if(g.ticketBag.length){A.add(add,'Draw destination tickets',()=>{g.offers[s]=g.ticketBag.splice(-3);g.phase='Choose destination tickets';},-2);count++;}
      const wild=rack.filter(x=>x===8).length,priorities=edges.map(()=>0);
      const allowed=i=>t.owner[i]===s||!blocked(t,i,s);
      const cost=(e,i)=>t.owner[i]===s?0:e[2];
      for(const id of g.tickets[s]){
        const [from,to]=tickets[id],da=distances(from,allowed,cost),db=distances(to,allowed,cost);
        if(!Number.isFinite(da[to])||!da[to])continue;
        edges.forEach(([a,b,n],i)=>{if(Math.min(da[a]+db[b],da[b]+db[a])+n===da[to])priorities[i]+=5;});
      }
      edges.forEach((e,i)=>{const [a,b,n,c]=e;if(blocked(t,i,s)||n>t.trains[s])return;
        for(const suit of c===8?[0,1,2,3,4,5,6,7]:[c]){const held=rack.filter(x=>x===suit).length;
          for(let w=Math.max(0,n-held);w<=Math.min(wild,n);w++){if(w===n&&c===8&&suit!==0)continue;
            const cardName=w===n?'locomotives':colors[suit]+(w?' + '+w+' wild':'');
            A.add(add,'Claim '+routeName(e)+' · '+n+' '+cardName,()=>{
              for(let j=0;j<n;j++){const k=rack.indexOf(j<w?8:suit);g.used.push(rack.splice(k,1)[0]);}
              const before=completedTickets(g,s);t.owner[i]=s;if(completedTickets(g,s)>before)A.cheer(g,s);t.trains[s]-=n;t.totals[s]+=routePoints[n];t.passes=0;market(g);
              g.note=gameState.players[s].name+' claimed '+routeName(e)+'.';next(g,s);},6+n-w*.1+priorities[i],{kind:'route',edge:i,color:suit,wild:w,count:n});count++;
          }
        }
      });
      if(!count||(!t.cardsLeft&&!t.market.length)){A.add(add,'Pass',()=>{if(++t.passes>=gameState.players.length)settle(g);else next(g,s);},-5);}
    },
    sample(){
      return {owner:edges.map((_,i)=>i%8===0?i%3:-1)};
    },
    board(stage,side,v){
      const t=v.table,ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.classList.add('at-map');svg.setAttribute('viewBox','0 0 600 390');svg.setAttribute('role','img');svg.setAttribute('aria-label','North American railway route map');stage.append(svg);
      function mark(tag,attrs,txt){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt)e.textContent=txt;if(tag==='text'||tag==='circle')e.style.pointerEvents='none';svg.append(e);return e;}
      mark('image',{width:600,height:390,href:'atelier-art/relief.webp',preserveAspectRatio:'none'});mark('rect',{width:600,height:390,rx:10,fill:'#fff3d6',opacity:.32});edges.forEach(([a,b,n,c],i)=>{
        const parallel=edges.findIndex(e=>e[0]===a&&e[1]===b),off=parallel===i?0:7;
        const [an,ax,ay]=cities[a],[bn,bx,by]=cities[b];const x1=ax*6,y1=ay*3.7+off,x2=bx*6,y2=by*3.7+off;
        mark('line',{x1,y1,x2,y2,stroke:'#625643','stroke-width':6});
        const line=mark('line',{x1,y1,x2,y2,stroke:t.owner[i]<0?ink[c]:A.colors[t.owner[i]],'stroke-width':t.owner[i]<0?4:7,'stroke-dasharray':t.owner[i]<0?'7 2':''});
        line.dataset.route=i;const title=document.createElementNS(ns,'title');title.textContent=routeName(edges[i])+' · '+n+' · '+(c===8?'gray':colors[c]);line.append(title);
        mark('text',{x:(x1+x2)/2,y:(y1+y2)/2,'font-size':10,'text-anchor':'middle','font-weight':'bold',stroke:'#faeac9','stroke-width':2.5,'paint-order':'stroke'},String(n));});
      for(const [name,x,y] of cities){mark('circle',{cx:x*6,cy:y*3.7,r:4,fill:'#462617'});mark('text',{x:x*6,y:y*3.7+13,'text-anchor':'middle','font-size':11,fill:'#201a12',stroke:'#efdfb9','stroke-width':3,'paint-order':'stroke'},name);}
      if(!side)return;
      A.text(side,'Trains remaining · '+t.trains.join(' / '));if(t.final!==null)A.text(side,'Final turns left · '+t.final);
      const marketRow=A.el(side,'div','','ed-tray'),rackRow=A.el(side,'div','','ed-tray');
      A.el(marketRow,'strong','Display');A.el(rackRow,'strong','Your hand');
      const submit=i=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:i});
      const draws=v.choices.map((c,i)=>({...c,i})).filter(c=>c.target?.kind==='draw');
      for(const c of [-1,...t.market]){
        const button=A.el(marketRow,'button',c<0?'Stock · '+t.cardsLeft:colors[c],'ed-token');
        const choice=draws.find(d=>d.target.color===c);button.disabled=!choice;
        if(choice){button.onclick=()=>submit(choice.i);FGDrag.bind(button,hit=>FGDrag.within(hit,rackRow),()=>submit(choice.i));}
      }
      const picked=[],buttons=v.rack.map((c,j)=>{const b=A.el(rackRow,'button',colors[c],'ed-token');b.style.borderColor=ink[c];b.type='button';return b;});
      const routes=v.choices.map((c,i)=>({...c,i})).filter(c=>c.target?.kind==='route');
      function matching(ids,edge){
        const cards=ids.map(j=>v.rack[j]);return routes.filter(c=>{const m=c.target;return m.edge===edge&&m.count===cards.length&&cards.filter(c=>c===8).length===m.wild&&cards.every(c=>c===8||c===m.color);});
      }
      function resolve(hit,ids){const route=hit?.closest('[data-route]');return route&&matching(ids,Number(route.dataset.route)).length===1?route:null;}
      function refresh(){buttons.forEach((b,j)=>{b.toggleAttribute('data-fg-selected',picked.includes(j));b.setAttribute('aria-pressed',String(picked.includes(j)))});svg.querySelectorAll('[data-route]').forEach(l=>{l.style.filter=matching(picked,Number(l.dataset.route)).length===1?'drop-shadow(0 0 4px #fff)': '';});}
      buttons.forEach((b,j)=>{b.disabled=!routes.some(c=>[8,c.target.color].includes(v.rack[j]));b.onclick=()=>{const i=picked.indexOf(j);if(i<0)picked.push(j);else picked.splice(i,1);refresh();};
        if(!b.disabled)FGDrag.bind(b,hit=>resolve(hit,picked.includes(j)?picked:[j]),l=>submit(matching(picked.includes(j)?picked:[j],Number(l.dataset.route))[0].i),()=>picked.includes(j)?picked.map(i=>buttons[i]):[b],()=>{picked.length=0;refresh();});
      });
      for(const line of svg.querySelectorAll('[data-route]')){
        const edge=Number(line.dataset.route);if(!routes.some(c=>c.target.edge===edge))continue;
        line.setAttribute('tabindex','0');line.setAttribute('role','button');line.style.cursor='pointer';line.setAttribute('stroke-width','7');
        line.addEventListener('click',()=>{const m=matching(picked,edge);if(m.length===1)submit(m[0].i);});
        line.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const m=matching(picked,edge);if(m.length===1)submit(m[0].i);}});
      }
      for(const i of v.tickets)A.text(side,'Ticket · '+ticketName(i));
    }});
})();


