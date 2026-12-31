// Private hand arrangement. CSS order preserves the DOM and every game-owned
// index, including duplicate cards, pending selections and drag destinations.
(() => {
  const modes = new Map();
  function offer(names, group, run) {
    for (const name of names.split(' ')) modes.set(name, {group, run});
  }
  offer('gin rummy500 yaniv', 'Rank', 'Suited run');
  offer('cribbage', 'Rank', 'Straight');
  offer('poker', 'Rank or suit', 'Straight');
  offer('kingscorners', null, 'Alternating run');
  offer('sevens', 'Suit', 'Suited run');
  offer('castle president canasta gofish oldmaid idoubtit durak ninetynine', 'Rank');
  offer('hearts spades bridge euchre ohhell germanwhist knockoutwhist thirtyone', 'Suit');
  offer('pinochle', 'Rank or suit', 'Pinochle run');
  offer('crazyeights', 'Rank or suit');
  offer('sequence', 'Rank');
  offer('uno', 'Color or symbol');
  offer('skipbo', null, 'Number run');
  offer('qwirkle', 'Color or shape');
  offer('ticket', 'Color');
  offer('sleepingqueens', 'Number');
  offer('sushigo', 'Dish');
  offer('yahtzee', 'Value', 'Straight');
  offer('drawdominoes blockdominoes bergen chickenfoot fivesandthrees mexicantrain muggins', 'Matching end');
  const rankNames = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const suits = '♣♦♥♠';
  const choices = new Map();
  const mounted = new WeakMap();
  const style = document.createElement('style');
  style.textContent = '.fg-hand-sorts{display:flex;flex-wrap:wrap;gap:.3rem;margin:.2rem 0}.fg-hand-sorts button{font:inherit;font-size:.8rem;padding:.2rem .55rem}.fg-hand-sorts [aria-pressed=true]{outline:2px solid #ffdc78}.fg-sort-break{margin-inline-start:clamp(3px,.45vw,8px)!important}';
  document.head.append(style);
  const dominos = '.domino-piece';
  function source(mode) {
    const table = document.getElementById('castle-table');
    const dock = document.getElementById('card-hand-dock');
    const panels = table?.querySelectorAll(':scope > .castle-panel');
    const hand = dock?.querySelector(':scope > .castle-panel') || (panels?.length>1 ? panels[panels.length-1] : null);
    if(mode==='yahtzee'){
      if(gameState.players[gameState.turnIndex]?.id!==myPlayerId)return;
      return [table?.querySelector('.y-rack'), '.y-cup'];
    }
    if(mode==='qwirkle')return [table?.querySelector('.at-q-rack'),'.at-gem'];
    if(mode==='ticket'){
      const tray=[...(dock?.querySelectorAll('.at-side .ed-tray')||[]),...(table?.querySelectorAll('.at-side .ed-tray')||[])].find(el=>el.querySelector('strong')?.textContent==='Your hand');
      return [tray,'.ed-token'];
    }
    const selector = mode==='uno'?'.uno-card':mode==='skipbo'?'.skipbo-card':
      ['sushigo','sleepingqueens'].includes(mode)?'.special-face':modes.get(mode).group==='Matching end'?dominos:'.castle-card';
    const first = dock?.querySelector(selector+':not(.back)') || hand?.querySelector(selector+':not(.back)');
    return [first?.parentElement,selector];
  }
  function describe(node, mode) {
    const text=node.textContent.trim(), label=node.getAttribute('aria-label')||'';
    if(mode==='yahtzee'){const rank=node.querySelectorAll('.y-die i').length;return rank?{rank}:null;}
    if(mode==='qwirkle'){const [color,shape]=node.title.split(' ');return {color,shape};}
    if(mode==='ticket')return {color:text};
    if(mode==='sushigo')return {dish:node.querySelector('.special-label')?.textContent};
    if(mode==='sleepingqueens')return {number:Number(node.querySelector('.special-label')?.textContent)||null};
    if(node.matches(dominos)){
      const p=(label.match(/^(\d+) by (\d+)$/)||text.match(/^(\d+)[│|](\d+)$/));
      return p?{ends:[+p[1],+p[2]]}:null;
    }
    if(mode==='uno'){
      const color=(node.dataset.color||[node.className,label,node.title,text].join(' ')).match(/red|blue|green|yellow|wild/i)?.[0]?.toLowerCase();
      const symbol=node.dataset.value||node.querySelector('.uno-value')?.textContent||text.replace(/red|blue|green|yellow/ig,'').trim();
      return {color,symbol};
    }
    if(mode==='skipbo')return {rank:Number((label+' '+text).match(/\b(1[0-2]|[1-9])\b/)?.[1])||null};
    const face=node.matches('[data-rank]')?node:node.querySelector('[data-rank]');
    if(/joker/i.test(label+' '+text))return {rank:0,suit:null};
    const match=(label+' '+text).match(/(10|[2-9AJQK])\s*([♣♦♥♠])/i);
    const rank=rankNames.indexOf((face?.dataset.rank||match?.[1]||'').toUpperCase())+1;
    const suit=suits.indexOf(face?.dataset.suit||match?.[2]||'!');
    return rank&&suit>=0?{rank,suit}:null;
  }
  function groups(items, key) {
    const remaining=new Set(items), bands=[];
    while(remaining.size){
      const buckets=new Map();
      for(const item of remaining){
        const keys=key==='matching end'?new Set(item.ends):[item[key]];
        for(const k of keys){
          if(k==null)continue;
          if(!buckets.has(k))buckets.set(k,[]);
          buckets.get(k).push(item);
        }
      }
      const best=[...buckets.entries()].sort((a,b)=>b[1].length-a[1].length||String(a[0]).localeCompare(String(b[0]),'en',{numeric:true}))[0];
      if(!best||best[1].length<2)break;
      bands.push(best[1]);for(const item of best[1])remaining.delete(item);
    }
    return [...bands,[...remaining]];
  }
  function runs(items, kind, mode) {
    const remaining=new Set(items),bands=[];
    if(kind==='Pinochle run'){
      const trump=gameState.family?.public?.trump??gameState.family?.table?.trump;
      const candidateSuits=Number.isInteger(trump)&&trump>=0&&trump<4?[trump]:[0,1,2,3];
      for(const suit of candidateSuits){
        const ranks=[11,12,13,10,1];
        let band;
        while((band=ranks.map(rank=>[...remaining].find(c=>c.rank===rank&&c.suit===suit))).every(Boolean)){
          bands.push(band);for(const c of band)remaining.delete(c);
        }
      }
      return [...bands,[...remaining]];
    }
    while(remaining.size){
      let best=[];
      // A run consumes one copy of each rank. Aces may end poker straights
      // but cannot wrap a king back to a two.
      for(const first of remaining){
        if(!first.rank)continue;
        const chain=[first];
        for(let r=first.rank+1;r<=(mode==='poker'?14:13);r++){
          const next=[...remaining].find(c=>c!==first && c.rank===(r===14?1:r) &&
            (kind!=='Suited run'||c.suit===first.suit) &&
            (kind!=='Alternating run'||[1,2].includes(c.suit)!==[1,2].includes(chain.at(-1).suit)));
          if(!next)break;
          chain.push(next);
        }
        if(chain.length>best.length)best=chain;
      }
      if(best.length<(kind==='Alternating run'||kind==='Number run'?2:3))break;
      if(kind==='Alternating run')best.reverse();
      bands.push(best);for(const c of best)remaining.delete(c);
    }
    return [...bands,[...remaining].sort((a,b)=>(a.rank||99)-(b.rank||99))];
  }
  function update(){
    const mode=typeof gameState!=='undefined'&&gameState?.mode, config=modes.get(mode);
    if(!config||gameState.status!=='playing')return;
    const [row,selector]=source(mode)||[];
    if(!row)return;
    const nodes=[...row.children].filter(n=>n.matches(selector)&&!n.classList.contains('back'));
    if(!nodes.length)return;
    const items=nodes.map(node=>{const data=describe(node,mode);return data&&{...data,node};});
    if(items.some(v=>!v))return;
    let bar=mounted.get(row);
    if(!bar){
      bar=document.createElement('div');bar.className='fg-hand-sorts';bar.setAttribute('role','group');bar.setAttribute('aria-label','Sort your hand');
      function button(label,key,hint){
        const b=document.createElement('button');b.type='button';b.className='castle-action';b.textContent=label;b.title=hint;b.dataset.key=key;
        b.onclick=()=>{if(choices.get(mode)===key)choices.delete(mode);else choices.set(mode,key);update();};bar.append(b);
      }
      if(config.group){const keys=config.group.split(' or ');for(const k of keys)button(keys.length>1?'Group by '+k.toLowerCase():'Group sort',k.toLowerCase(),'Group by '+k.toLowerCase());}
      if(config.run)button('Run sort','run','Arrange '+config.run.toLowerCase()+'s');
      row.before(bar);mounted.set(row,bar);
    }
    const key=choices.get(mode);
    const bands=!key?[items]:key==='run'?runs(items,config.run,mode):groups(items,key);
    let index=0;
    for(const band of bands)for(const [j,{node}] of band.entries()){
      const order=key?String(++index):'';
      if(node.style.order!==order)node.style.order=order;
      node.classList.toggle('fg-sort-break',!!key&&j===0&&index>1);
    }
    for(const b of bar.children)b.setAttribute('aria-pressed',String(key===b.dataset.key));
  }
  // Game renderers replace the private hand after draws, passes and remote turns.
  // Respond only to child changes so updating visual order never retriggers this.
  let pending=false;
  function schedule(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;update();});}}
  for(const id of ['castle-table','card-hand-dock']){
    const root=document.getElementById(id);if(root)new MutationObserver(schedule).observe(root,{childList:true,subtree:true});
  }
  schedule();
})();
