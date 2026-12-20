// ENABLE English dictionary. Only the host owns the bag and all private racks.
(() => {
  const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ?', quantities=[9,2,2,4,12,2,3,2,9,1,1,4,2,6,8,2,1,6,4,6,4,2,2,1,2,1,2], values=[1,3,3,2,1,4,2,4,1,8,5,1,3,1,1,3,10,1,1,1,1,4,4,8,4,10,0];
  const points=c=>c===c.toLowerCase()?0:values[letters.indexOf(c)];
  let dictionary,trie,loading,error=false;
  function load(){
    if(!loading)loading=fetch('scrabble-words.gz').then(async response=>{
      if(!response.ok)throw Error('Dictionary unavailable');
      const bytes=new Uint8Array(await response.arrayBuffer());
      const text=bytes[0]===31&&bytes[1]===139?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(bytes);
      if(!text.startsWith('aa\n'))throw Error('Invalid dictionary');
      dictionary=new Set(text.toUpperCase().split('\n'));trie={};
      for(const word of dictionary){if(word.length>7)continue;let node=trie;for(const c of word)node=node[c]||=(Object.create(null));node.end=true;}
      error=false;
    }).catch(()=>{error=true;loading=null;}).finally(()=>{if(gameState?.mode==='scrabble'){renderCurrentScreen();if(dictionary&&isHost)scheduleBotIfNeeded();}});
    return loading;
  }
  const premiums=Array(225).fill('');
  for(const [mark,coords] of Object.entries({TW:[[0,0],[0,7]],DW:[[1,1],[2,2],[3,3],[4,4],[7,7]],TL:[[1,5],[5,5]],DL:[[0,3],[2,6],[3,7],[6,6]]})){
    for(const [x,y] of coords)for(const [a,b] of [[x,y],[y,x]])for(const i of [a,14-a])for(const j of [b,14-b])premiums[j*15+i]=mark;
  }
  function next(i,d){const j=i+d;return i>=0&&j>=0&&j<225&&(Math.abs(d)===15||(i/15|0)===(j/15|0))?j:-1;}
  function mix(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}}
  function evaluate(board,rack,start,d,word,opening){
    if(!dictionary||!Number.isInteger(start)||start<0||start>=225||![1,15].includes(d)||!/^[A-Z]{2,15}$/.test(word)||!dictionary.has(word))return;
    if(board[next(start,-d)])return;
    const left=rack.slice(),placed=[],cross=d===1?15:1;
    let sum=0,mult=1,extra=0,touch=false,center=false,i=start;
    for(const c of word){
      if(i<0)return;
      center||=i===112;
      if(board[i]){if(board[i].toUpperCase()!==c)return;sum+=points(board[i]);touch=true;}
      else {
        let k=left.indexOf(c);if(k<0)k=left.indexOf('?');if(k<0)return;
        const tile=left.splice(k,1)[0]==='?'?c.toLowerCase():c;placed.push([i,tile]);
        const p=premiums[i],wm=p==='TW'?3:p==='DW'?2:1,base=points(tile)*(p==='TL'?3:p==='DL'?2:1);
        sum+=base;mult*=wm;
        let line=c,score=base;
        for(let j=next(i,-cross);board[j];j=next(j,-cross)){line=board[j].toUpperCase()+line;score+=points(board[j]);}
        for(let j=next(i,cross);board[j];j=next(j,cross)){line+=board[j].toUpperCase();score+=points(board[j]);}
        if(line.length>1){if(!dictionary.has(line))return;touch=true;extra+=score*wm;}
      }
      i=next(i,d);
    }
    if(board[i]||!placed.length||(opening?!center:!touch))return;
    return {placed,left,score:sum*mult+extra+(placed.length===7?50:0)};
  }
  function botPlay(g,s){
    const t=g.public,b=t.board,r=g.racks[s],counts={};for(const c of r)counts[c]=(counts[c]||0)+1;
    let best=null,budget=90000;
    const anchors=b.map((v,i)=>t.opening?i===112:Boolean(v||[1,-1,15,-15].some(d=>b[next(i,d)])));
    for(const d of [1,15])for(let start=0;start<225;start++){
      if(b[next(start,-d)])continue;
      let near=false;for(let i=start,k=0;i>=0&&k<7;k++,i=next(i,d))near||=anchors[i];if(!near)continue;
      function walk(node,i,word){
        if(i<0||(--budget<0&&best))return;
        for(const c of b[i]?[b[i].toUpperCase()]:Object.keys(node)){
          if(c==='end'||!node[c])continue;
          const spend=b[i]?'':counts[c]?c:'?';if(spend&&!counts[spend])continue;
          if(spend)counts[spend]--;
          const w=word+c,j=next(i,d);
          if(node[c].end&&!b[j]){
            const result=evaluate(b,r,start,d,w,t.opening);
            if(result&&(!best||best.score<result.score))best={start,d,word:w,score:result.score};
          }
          if(w.length<7)walk(node[c],j,w);
          if(spend)counts[spend]++;
        }
      }
      walk(trie,start,'');if(budget<0&&best)return best;
    }
    return best;
  }
  function settle(g,out){
    const deductions=g.racks.map(a=>a.reduce((n,c)=>n+(c==='?'?0:points(c)),0));
    const totals=g.public.totals.map((n,i)=>n-deductions[i]+(i===out?deductions.reduce((a,b)=>a+b,0):0));
    fgFinish(g,totals,true,'Final scores after rack deductions');
  }
  function advance(g,s,scored){
    g.public.rackCounts=g.racks.map(r=>r.length); g.public.quiet=scored?0:g.public.quiet+1;
    if(!g.bag.length&&!g.racks[s].length)settle(g,s);
    else if(g.public.quiet>=6)settle(g,-1);else tableNext(s);
  }
  function play(g,s,a){
    const t=g.public,result=evaluate(t.board,g.racks[s],a.start,a.d,a.word,t.opening);if(!result)return false;
    for(const [i,c] of result.placed)t.board[i]=c;
    g.racks[s]=result.left;while(g.bag.length&&g.racks[s].length<7)g.racks[s].push(g.bag.pop());
    t.opening=false;t.totals[s]+=result.score;t.left=g.bag.length;g.note=a.word+' · '+result.score+' points';advance(g,s,result.score>0);return true;
  }
  const old=applyFamilyAction;
  applyFamilyAction=function(pid,a){
    if(gameState.mode!=='scrabble'||a?.type!=='wordPlay')return old(pid,a);
    const g=gameState.family,s=gameState.turnIndex;
    if(!isHost||gameState.status!=='playing'||gameState.players[s]?.id!==pid||!gameState.players[s].connected||a.round!==g.id||a.turn!==g.turn)return;
    if(!play(g,s,a)){sendToastToPlayer(pid,'Check the word, tiles, adjoining words and board connection.','warn');return;}
    g.turn++;broadcastState();scheduleBotIfNeeded();
  };
  const oldBot=fgBot;fgBot=function(p){
    if(gameState.mode!=='scrabble')return oldBot(p);
    if(!dictionary){if(!error)load();return;}
    const g=gameState.family,a=botPlay(g,gameState.turnIndex);
    if(a)return applyMoveAction(p.id,{...a,type:'wordPlay',round:g.id,turn:g.turn});
    return oldBot(p);
  };
  const themes=window.familyStrategySets.map(([id,a,b,frame,light,dark,mark],i)=>[id,['Club Maple','Deco Letterpress','Riviera Writing Room','Alpine Library','Canyon Workshop','London Bookbinder','Delft Scriptorium','Prism Conservatory','Kyoto Study','Watercolor Almanac','Blueprint Archive'][i],light,dark,'Matching board, letter tiles and rack.',frame,mark]);
  const materials=['ivory','gold','silver-diagonal','ice-facets','bamboo','obsidian','porcelain-dots','coral-gingham','bamboo','rose-graph','silver-diagonal'];
  function skin(el,t){
    el.style.removeProperty('--fg-grid-scene');
    if (paintCartoonBoard(el,t[0])) return;
    el.style.setProperty('--fg-grid-scene','url("life-art/'+t[0]+'-road.webp")');
    const i=themes.indexOf(t);el.style.setProperty('--estate-scene','url("life-art/'+t[0]+'.webp")');el.style.setProperty('--estate-dark',t[3]);el.style.setProperty('--estate-light',t[2]);el.style.setProperty('--letter-grain','url("tile-art/'+materials[i]+'.webp")');el.style.setProperty('--rack-frame',t[5]);}
  function tile(el,c){const n=cardElement(el,'span',c==='?'?'◇':c.toUpperCase(),'word-tile');cardElement(n,'small',String(c==='?'?0:points(c)));return n;}
  const current=registerBoardShop({mode:'scrabble',title:'Scrabble sets',themes,ownedKey:'wordSets',selectedKey:'wordTheme',cost:300000,skin,preview(stage){
    const board=cardElement(stage,'div','','estate-board word-board');for(let i=0;i<225;i++){const cell=cardElement(board,'div','','word-cell');cell.dataset.premium=premiums[i];if(i>=110&&i<=114)tile(cell,'TILES'[i-110]);else if(i===97||i===127)tile(cell,i===97?'A':'E');else cell.textContent=premiums[i];}
    const rack=cardElement(stage,'div','','word-rack');for(const c of 'READING')tile(rack,c);
  },token:(el,t,i)=>tile(el,'SCRABBLE'[i])});
  const help=[['Start','Play with 2–4 seats. Each player draws seven private tiles. Open across or down through the center star.'],['Place a word','Select the first square of the entire word, choose Across or Down, type the complete word including existing letters, and tap Play. Later words must connect. Every new cross-word must also be valid. The game checks the ENABLE English word list. A blank automatically supplies a missing letter and stays worth zero.'],['Score','Add tile values for each word formed. DL and TL multiply a new letter; DW and TW multiply the word. The center doubles the first word. Premiums apply only when covered for the first time. Using all seven rack tiles adds 50.'],['Other turns','Pass to keep your rack. With at least seven tiles in the bag, select rack tiles and tap Exchange to replace them instead of playing.'],['Finish','The game ends when a player empties their rack with an empty bag or after six consecutive scoreless turns. Subtract remaining tile points from each score. A player who goes out gains the other players’ deductions. Highest final score wins, including shared wins. A human winner earns 500,000 coins.'],['Sets','Open Shop → Scrabble sets. Each optional 300,000-coin set changes your board, rack and tiles.']];
  let stamp='',start=112,d=1,word='',exchange=new Set(),draft=new Map();
  registerTable('scrabble',{name:'Scrabble',min:2,max:4,deck:0,description:'Build connected words from seven private letter tiles.',help,
    start(g){load();g.stock=[];gameState.players.forEach(p=>p.rack=[]);g.bag=Array.from(letters,(c,i)=>Array(quantities[i]).fill(c)).flat();mix(g.bag);g.racks=gameState.players.map(()=>g.bag.splice(-7));g.public={board:Array(225).fill(''),totals:gameState.players.map(()=>0),quiet:0,left:g.bag.length,rackCounts:g.racks.map(r=>r.length),opening:true};gameState.turnIndex=0;g.phase='Build a word';},
    privateView:(g,s)=>({letters:g.racks[s]}),
    moves(g,s,r,add){add('Pass',()=>{g.note=gameState.players[s].name+' passed.';advance(g,s,false);},0,null,0);
      if(g.bag.length<7)return;
      for(let mask=1;mask<(1<<g.racks[s].length);mask++)add('Exchange',()=>{const rack=g.racks[s],returned=[];rack.forEach((c,i)=>{if(mask&(1<<i)){returned.push(c);rack[i]=g.bag.pop();}});g.bag.push(...returned);mix(g.bag);g.note=gameState.players[s].name+' exchanged '+returned.length+' tiles.';advance(g,s,false);},mask===127?1:-1,null,mask);},
    render(root,me,v){const key=v.id+'/'+v.turn;if(stamp!==key){stamp=key;word='';exchange.clear();draft.clear();start=v.table.opening?112:-1;}const mine=!!v.choices.length&&!isHostDisconnected,t=current(),panel=cardPanel(root,'Scrabble');panel.classList.add('estate-game');skin(panel,t);
      const layout=cardElement(panel,'div','','estate-layout'),stage=cardElement(layout,'div','','estate-stage'),board=cardElement(stage,'div','','estate-board word-board');
      const side=cardElement(layout,'section','','estate-side word-side');cardElement(side,'b','Scrabble · '+t[1]);
      gameState.players.forEach((p,i)=>{const line=cardElement(side,'div','','word-seat-summary');line.dataset.backOwner=p.id;
        cardElement(line,'strong',(i===gameState.turnIndex?'▸ ':'')+p.name+(p===me?' (You)':''));
        cardElement(line,'small',v.table.totals[i]+' pts');
        const count=v.table.rackCounts?.[i] ?? (p===me?v.letters.length:null);
        if(count!==null){cardElement(line,'small','Rack · '+count);
          if(p!==me&&count){const backs=cardElement(line,'div','','word-rack-backs');backs.setAttribute('aria-label',count+' concealed tiles');for(let n=0;n<count;n++)cardElement(backs,'span','','word-tile-back');}}
      });
      const bag=cardElement(side,'div','','word-bag-display');if(v.table.left){const art=cardElement(bag,'span','','word-bag-art');art.setAttribute('aria-hidden','true');}
      cardElement(bag,'strong','Tile bag · '+v.table.left);cardElement(side,'small',v.note||'Cover the center star.');
      FGBoardTable.surround(stage,board,gameState.players,gameState.players.indexOf(me),gameState.turnIndex,null,null,null,{rows:Array.from(side.querySelectorAll('[data-back-owner]'))});
      FGBoardTable.tools(stage,side);
      const redraw=()=>renderCurrentScreen();
      function shareDraft(){
        const items = [...draft].map(([at, tile]) => ({at,index:tile.index}));
        sendAction({type:'tableStage', round:v.id, turn:v.turn, items});
        if (!isHost) redraw();
      }
      function draftWord(){
        if(!draft.size)return;
        const indexes=[...draft.keys()].sort((a,b)=>a-b);
        const step=indexes.length>1?(indexes.every(i=>(i/15|0)===(indexes[0]/15|0))?1:indexes.every(i=>i%15===indexes[0]%15)?15:0):d;
        if(!step)return showToast('Place the tiles in one row or column.','warn');
        const c=i=>draft.get(i)?.letter||v.table.board[i];
        let first=indexes[0];while(c(next(first,-step)))first=next(first,-step);
        const path=[];for(let i=first;i>=0&&c(i);i=next(i,step))path.push(i);
        if(!indexes.every(i=>path.includes(i)))return showToast('Fill every gap in the word.','warn');
        return {start:first,d:step,word:path.map(i=>c(i).toUpperCase()).join('')};
      }
      let rack;
      const boardPicks=FGDrag.selection();
      v.table.board.forEach((c,i)=>{
        const b=cardElement(board,'button','','word-cell');b.dataset.premium=premiums[i];b.dataset.wordAt=i;
        b.setAttribute('aria-label',String.fromCharCode(65+i%15)+(1+Math.floor(i/15))+' '+(c||premiums[i]||'empty'));
        const preview = v.tableStage?.letters?.[i];
        const staged = mine ? draft.get(i) : preview ? {letter:preview} : null;
        if(c||staged)tile(b,c||staged.letter);else b.textContent=i===112?'★':premiums[i];
        b.disabled=!mine;b.classList.toggle('chosen',i===start||!!staged);b.onclick=()=>{start=i;redraw();};
        if(mine&&staged)b.onclick=()=>boardPicks.toggle(i,b);
        if(mine&&staged)FGDrag.bind(b,el=>{
          if(rack?.contains(el))return rack;
          const cell=el?.closest('.word-cell');return boardPicks.keys(i).length===1&&cell&&board.contains(cell)&&!v.table.board[Number(cell.dataset.wordAt)]&&!draft.has(Number(cell.dataset.wordAt))?cell:null;
        },target=>{for(const at of boardPicks.keys(i))draft.delete(at);if(target!==rack)draft.set(Number(target.dataset.wordAt),staged);shareDraft();},()=>boardPicks.nodes(i,b),boardPicks.clear);
      });
      const controls=cardPanel(root,mine?'Your turn':'Your rack');skin(controls,t);rack=cardElement(controls,'div','','word-rack');
      const used=new Set([...draft.values()].map(x=>x.index)),nodes=new Map();
      v.letters.forEach((c,i)=>{
        if(used.has(i))return;
        const b=cardElement(rack,'button');tile(b,c);nodes.set(i,b);b.disabled=!mine;b.setAttribute('aria-pressed',String(exchange.has(i)));
        b.onclick=()=>{if(exchange.has(i))exchange.delete(i);else exchange.add(i);redraw();};
        if(mine)FGDrag.bind(b,el=>{
          const cell=el?.closest('.word-cell');return cell&&board.contains(cell)&&!v.table.board[Number(cell.dataset.wordAt)]&&!draft.has(Number(cell.dataset.wordAt))?cell:null;
        },cell=>{
          const ids=exchange.has(i)?[...exchange]:[i],targets=[];
          let at=Number(cell.dataset.wordAt);
          for(const index of ids){
            while(at>=0&&v.table.board[at])at=next(at,d);
            if(at<0||draft.has(at))return showToast('That selection does not fit here.','warn');
            targets.push([at,index]);at=next(at,d);
          }
          // Blanks use the existing typed word control; do not guess a letter.
          if(targets.some(([,index])=>v.letters[index]==='?'))return showToast('Use the complete-word field to assign a blank tile.','warn');
          for(const [at,index] of targets){draft.set(at,{index,letter:v.letters[index]});exchange.delete(index);}
          shareDraft();
        },()=>exchange.has(i)?[...exchange].map(j=>nodes.get(j)).filter(Boolean):[b],()=>{exchange.clear();redraw();});
      });
      if(mine){const form=cardElement(controls,'form','','word-form');const direction=cardElement(form,'button',d===1?'Across →':'Down ↓');direction.type='button';direction.onclick=()=>{d=d===1?15:1;redraw();};
        const input=cardElement(form,'input');input.placeholder='Complete word';input.setAttribute('aria-label','Complete word');input.maxLength=15;input.value=word;input.disabled=draft.size>0;input.oninput=()=>{word=input.value;};
        const submit=cardElement(form,'button','Play');submit.type='submit';form.onsubmit=e=>{e.preventDefault();const move=draft.size?draftWord():{start,d,word:word.trim().toUpperCase()};if(!move)return;if(move.start<0)return showToast('Select the first square of the word.','warn');sendAction({type:'wordPlay',round:v.id,turn:v.turn,...move});};
        const mask=[...exchange].reduce((m,i)=>m|(1<<i),0);for(const [label,value] of [['Exchange',mask||-1],['Pass',0]]){const b=cardElement(form,'button',label);b.type='button';const choice=v.choices.findIndex(m=>m.target===value);b.disabled=choice<0||draft.size>0;b.onclick=()=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice});}
      }
      if(isHost&&!dictionary){const b=cardElement(controls,'button',error?'Retry word list':'Loading word list…');b.disabled=!error;b.onclick=load;}
      $('turn-status-text').textContent=gameState.players[gameState.turnIndex].name+' · Build a word';
    }});
})();
