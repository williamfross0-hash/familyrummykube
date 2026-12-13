(() => {
  const A=atelier, D=['north','east','south','west'];
  // Clockwise edges; roads meeting at a village terminate separately.
  const catalog=[
    ['FFRF',2,'abbey'],['FFFF',4,'abbey'],['CCCC',1,'shield'],['CRFR',4],['CFFF',5],
    ['CFCF',2,'shield'],['CFCF',1],['CFCF',3,'split'],['CCFF',2,'split'],
    ['CRRF',3],['CFRR',3],['CRRR',3],['CCFF',2,'shield'],['CCFF',3],
    ['CCRR',2,'shield'],['CCRR',3],['CCCF',1,'shield'],['CCCF',3],['CCCR',2,'shield'],
    ['CCCR',1],['RFRF',8],['RRFF',9],['RRRF',4],['RRRR',1]
  ];
  function topology(type,rot){
    const [pattern,,flag]=catalog[type],edges=Array.from({length:4},(_,i)=>pattern[(i-rot+4)%4]);
    const features=[],ports=Array(12).fill(-1);
    function group(kind,ps){const n=features.length;features.push({kind,ps,near:[]});for(const p of ps)ports[p]=n;return n;}
    for(const kind of ['C','R']){
      const ps=[0,1,2,3].filter(i=>edges[i]===kind);
      if(kind==='C'&&flag==='split'||kind==='R'&&ps.length>=3)ps.forEach(p=>group(kind,[p]));else if(ps.length)group(kind,ps);
    }
    const parent=Array.from({length:8},(_,i)=>i);
    const root=i=>parent[i]===i?i:(parent[i]=root(parent[i]));
    const join=(a,b)=>{parent[root(a)]=root(b);};
    for(let d=0;d<4;d++){
      const a=d*2,b=a+1;join(b,(b+1)%8);
      if(edges[d]==='F'||edges[d]==='C'&&(flag==='split'||edges.filter(c=>c==='C').length===1))join(a,b);
    }
    const fields=new Map();
    for(let i=0;i<8;i++)if(edges[i>>1]!=='C'){const id=root(i);if(!fields.has(id))fields.set(id,[]);fields.get(id).push(4+i);}
    for(const [id,ps] of fields){
      const f=group('F',ps);for(let d=0;d<4;d++)if(edges[d]==='C'&&[2*d,2*d+1].some(i=>root(i)===id)&&!features[f].near.includes(ports[d]))features[f].near.push(ports[d]);
    }
    if(flag==='abbey')group('M',[]);
    return {edges,features,ports,shield:flag==='shield'};
  }
  const tiles=catalog.map((_,i)=>[0,1,2,3].map(r=>topology(i,r)));
  const spec=p=>tiles[p.type][p.rot];
  const featureId=(k,f)=>k+':'+f;
  function adjacent(k,port){if(port<4)return [A.neighbor(k,port),(port+2)%4];
    const n=port-4,d=n>>1;return [A.neighbor(k,d),4+2*((d+2)%4)+(1-n%2)];}
  function network(t,k,f){
    const seen=new Set(),parts=[],stack=[[k,f]],cells=new Set();let open=0,shields=0;
    while(stack.length){const [at,i]=stack.pop(),id=featureId(at,i);if(seen.has(id))continue;seen.add(id);parts.push([at,i]);
      const layout=spec(t.cells[at]),feat=layout.features[i];if(!cells.has(at)&&feat.kind==='C'&&layout.shield)shields++;cells.add(at);
      for(const p of feat.ps){const [next,port]=adjacent(at,p);if(!t.cells[next]){open++;continue;}const other=spec(t.cells[next]).ports[port];if(other>=0)stack.push([next,other]);}
    }return {parts,seen,cells,open,shields};
  }
  function abbey(t,k){const [x,y]=A.point(k);let n=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(t.cells[A.key(x+i,y+j)])n++;return n;}
  function followers(t,net){return net.parts.flatMap(([k,f])=>{const p=t.cells[k];return p.follower?.f===f?[p.follower.s]:[];});}
  function score(g,k,f,final){
    const t=g.public;
    const p=t.cells[k],feat=spec(p).features[f],net=network(t,k,f),who=followers(t,net);
    if(!who.length)return;
    let pts=0;
    if(feat.kind==='M'){pts=abbey(t,k);if(!final&&pts!==9)return;}
    else if(feat.kind==='F'){
      if(!final)return;const counted=new Set();
      for(const [cell,i] of net.parts)for(const city of spec(t.cells[cell]).features[i].near){
        const cityNet=network(t,cell,city);if(!cityNet.open)counted.add([...cityNet.seen].sort()[0]);}
      pts=3*counted.size;
    }else{
      if(!final&&net.open)return;
      pts=net.cells.size+(feat.kind==='C'?net.shields:0);if(feat.kind==='C'&&!net.open)pts*=2;
    }
    const counts=fgZeros();who.forEach(s=>counts[s]++);const max=Math.max(...counts);
    counts.forEach((n,s)=>{if(n===max){t.totals[s]+=pts;if(feat.kind==='C'&&!net.open&&pts>=10)A.cheer(g,s);}});
    for(const [at,i] of net.parts){const tile=t.cells[at];if(tile.follower?.f===i){t.supply[tile.follower.s]++;delete tile.follower;}}
  }
  function options(t,type){
    const result=[],seen=new Set();
    for(let r=0;r<4;r++){const edges=tiles[type][r].edges.join('');if(seen.has(edges))continue;seen.add(edges);
      for(const k of A.frontier(t.cells))if(tiles[type][r].edges.every((e,d)=>{const n=t.cells[A.neighbor(k,d)];return !n||spec(n).edges[(d+2)%4]===e;}))result.push([k,r]);
    }return result;
  }
  function draw(g){
    const t=g.public;while(g.bag.length){t.draw=g.bag.pop();t.left=g.bag.length;if(options(t,t.draw).length){g.phase='Place landscape tile';return;}}
    for(const [k,p] of Object.entries(t.cells))if(p.follower)score(g,k,p.follower.f,true);
    A.finish(g,t.totals,'Landscape complete · unfinished features and farms scored');
  }
  function resolve(g,s){
    const t=g.public,k=t.last,p=t.cells[k];spec(p).features.forEach((feat,i)=>{if(feat.kind==='R'||feat.kind==='C')score(g,k,i,false);});
    const [x,y]=A.point(k);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const n=A.key(x+i,y+j),tile=t.cells[n];if(tile?.follower&&spec(tile).features[tile.follower.f].kind==='M')score(g,n,tile.follower.f,false);}
    tableNext(s);draw(g);
  }
  function desc(feat){
    const kinds={R:'Road',C:'City',F:'Farm',M:'Monastery'};
    if(feat.kind==='M')return kinds.M;
    const dirs=feat.kind==='F'?feat.ps.map(p=>['NW','NE','NE','SE','SE','SW','SW','NW'][p-4]):feat.ps.map(i=>D[i]);
    return kinds[feat.kind]+' · '+[...new Set(dirs)].join('/');
  }
  function paint(node,p){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 100');node.append(svg);
    function mark(tag,attrs){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);svg.append(n);return n;}
    const layout=spec(p);mark('image',{width:100,height:100,href:'atelier-art/meadow.webp'});
    // Grain, tree clusters and roofs stay away from the edge symbols.
    for(const [x,y] of [[17,23],[23,17],[76,76],[84,69],[42,78]]){mark('circle',{cx:x+1,cy:y+2,r:4,fill:'#37523a'});mark('circle',{cx:x,cy:y,r:3,fill:'#5f824e'});}
    const ends=[[50,0],[100,50],[50,100],[0,50]],roads=layout.edges.filter(e=>e==='R').length;
    for(let d=0;d<4;d++)if(layout.edges[d]==='R'){
      const [x,y]=ends[d];for(const [col,w] of [['#68513a',12],['#dfc48c',8]])mark('path',{d:'M50 50 L'+x+' '+y,stroke:col,'stroke-width':w});}
    for(const feat of layout.features.filter(f=>f.kind==='C')){
      for(const d of feat.ps){const deep=feat.ps.length>1?54:29;mark('path',{d:'M0 0H100L84 17L71 '+deep+'H29L16 17Z',transform:'rotate('+d*90+' 50 50)',fill:'#b69b76',stroke:'#695341','stroke-width':2});const [x,y]=ends[d];mark('circle',{cx:50+(x-50)*.62,cy:50+(y-50)*.62,r:5,fill:'#93583f'});}
    }
    if(roads>=3||catalog[p.type][2]==='abbey'){mark('rect',{x:40,y:40,width:20,height:18,fill:'#e1c8a1'});mark('path',{d:'M36 44 50 30 64 44Z',fill:'#a2573c'});}
    if(layout.shield)mark('path',{d:'M43 41H58V50L50 57 43 50Z',fill:'#477996',stroke:'#fff1bc','stroke-width':2});
    if(p.follower){const f=layout.features[p.follower.f],port=f.ps[0];let x=50,y=50;
      if(port!==undefined){if(port<4){x=50+(ends[port][0]-50)*.52;y=50+(ends[port][1]-50)*.52;}else{const coords=[[22,12],[78,12],[88,22],[88,78],[78,88],[22,88],[12,78],[12,22]];[x,y]=coords[port-4];}}
      mark('circle',{cx:x,cy:y,r:11,fill:A.colors[p.follower.s],stroke:'#fff','stroke-width':4});}
  }
  A.register('carcassonne',{name:'Carcassonne',set:'Walled Citadel',min:2,max:5,pick:'Rotate tile',
    help:[['Build the landscape','Start with one tile on the table and seven followers each. Draw one of the remaining 71 tiles. Pick its orientation and tap a legal space. Every touching road, field or city edge must match. A tile with no legal space is discarded and replaced.'],
    ['Place a follower','After placing a tile, optionally claim one of its roads, cities, farms or monasteries. A connected feature with any follower is already occupied. Separate features with followers can merge later. The player with the most followers on a scored feature earns its full points. Tied majorities each score in full.'],
    ['Completed features','A finished road scores one per tile. A closed city scores two per tile and two per shield. A monastery scores nine once all eight neighbors surround it. Scoring these features returns their followers. Roads end at junctions, cities and monasteries.'],
    ['Endgame and farms','After the last tile, incomplete roads and cities earn one per tile, plus one per city shield. Incomplete monasteries score one plus occupied neighbors. Farmers stay until game end and score three for each distinct completed city touching their connected field. Highest score wins.']],
    start(g){g.bag=A.mix(catalog.flatMap((tile,i)=>Array(tile[1]-(i===3?1:0)).fill(i)));g.public={cells:{'0,0':{type:3,rot:0}},totals:fgZeros(),supply:fgZeros().map(()=>7)};draw(g);},
    moves(g,s,r,add){const t=g.public;
      if(g.phase==='Place landscape tile'){for(const [k,rot] of options(t,t.draw))A.add(add,'Rotate '+rot*90+'°',()=>{t.cells[k]={type:t.draw,rot};t.last=k;g.phase='Place a follower';},A.dirs.filter((_,d)=>t.cells[A.neighbor(k,d)]).length,k);return;}
      if(t.supply[s])spec(t.cells[t.last]).features.forEach((feat,f)=>{if(!followers(t,network(t,t.last,f)).length)A.add(add,desc(feat),()=>{
        t.cells[t.last].follower={s,f};t.supply[s]--;resolve(g,s);
      },feat.kind==='F'?(t.left<12?4:-2):feat.kind==='M'?5:2);});
      A.add(add,'Skip follower',()=>resolve(g,s),0);
    },
    sample(){
      const cells={};
      const rows=[[4,4,1,0,1],[1,21,20,22,4],[4,0,4,0,1]];
      const turns=[[1,3,0,0,0],[0,1,1,2,1],[3,2,2,2,0]];
      rows.forEach((row,y)=>row.forEach((type,x)=>cells[A.key(x,y)]={type,rot:turns[y][x]}));
      return {cells};
    },
    board(stage,side,v,sites,pick,selection){const t=v.table;A.grid(stage,t.cells,sites,paint,pick);
      if(!side)return;
      const sample=A.el(side,'div','','at-land-sample');paint(sample,{type:t.draw,rot:t.cells[t.last]?.rot||0,...(v.phase==='Place landscape tile'?{rot:(parseInt(selection.split(' ')[1])||0)/90}:{})});
      A.text(side,t.left+' tiles left · '+t.supply.join(' / ')+' followers available');}});
})();

