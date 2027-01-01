// Only the host rolls and scores. Each viewer paints the shared dice with their own set.
(() => {
  const names=['Aces','Twos','Threes','Fours','Fives','Sixes','Three of a kind','Four of a kind','Full house','Small straight','Large straight','Yahtzee','Chance'];
  const themes=[
    ['basic','Club Ivory','#f3e3c3','#34271c','Ivory dice, leather tray and cream score sheet.','ivory','florentine-leather'],
    ['brass','Florentine Brass','#f5ce76','#493118','Polished brass on Florentine leather with a gilt ledger.','gold','florentine-leather'],
    ['jade','Malachite Cabinet','#e9f0cf','#204532','Jade-green stone, carved malachite and a botanical score sheet.','mint-check','malachite'],
    ['cobalt','Delft Porcelain','#f4f5eb','#244687','Glazed porcelain dice with a cobalt ceramic frame.','porcelain-dots','delft'],
    ['ebony','Kyoto Lacquer','#eed9ad','#51231c','Obsidian dice, crane lacquer and warm washi paper.','obsidian','crane-lacquer'],
    ['ice','Glacier Quartz','#e3f5ff','#2e4d61','Faceted ice dice, an alpine tray and blue-edged stationery.','ice-facets','alpine'],
    ['harbor','Riviera Silver','#edf4ef','#244b60','Brushed silver, coastal artwork and a nautical log.','silver-diagonal','riviera'],
    ['bamboo','Bamboo Pavilion','#eae6c4','#484625','Bamboo dice and a woodblock landscape around a rice-paper tally.','bamboo','kyoto'],
    ['lapis','Lapis Atelier','#e7ecfa','#1c3969','Ivory pips and a lapis mosaic frame with blue ledger ruling.','obsidian','lapis-mosaic'],
    ['rose','Watercolor Rose','#f8dfde','#713744','Rose enamel dice, a painted terrace and blush stationery.','rose-graph','painted'],
    ['star','Celestial Navigator','#fff0bd','#273651','Gold dice, a star-chart tray and an astronomer’s log.','gold','celestial-chart']
  ];
  function skin(el,t){
    if (paintCartoonBoard(el,t[0])) return;
    const material=t[6],scene=['delft','alpine','riviera','kyoto','painted'].includes(material)?'life-art/':'table-art/';
    for(const [key,value] of Object.entries({'--estate-light':t[2],'--estate-dark':t[3],'--estate-scene':'url("'+scene+material+'.webp")','--die-grain':'url("tile-art/'+t[5]+'.webp")','--pip':t[5]==='obsidian'?'#ffedc9':'#28221c'}))el.style.setProperty(key,value);
  }
  const patterns=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
  function die(el,value){const face=cardElement(el,'span','','y-die');for(const p of patterns[value]){const pip=cardElement(face,'i');pip.style.gridArea=(1+Math.floor(p/3))+' / '+(1+p%3);}return face;}
  const current=registerBoardShop({mode:'yahtzee',title:'Yahtzee sets',themes,ownedKey:'yahtzeeSets',selectedKey:'yahtzeeTheme',cost:300000,skin,preview(stage){
    const layout=cardElement(stage,'div','','y-layout'),tray=cardElement(layout,'div','','y-tray'),rack=cardElement(tray,'div','','y-rack');[2,2,2,5,5].forEach(n=>die(rack,n));
    const sheet=cardElement(layout,'div','','y-paper'),table=cardElement(sheet,'table');cardElement(table,'caption','Scorecard');for(const [label,score] of [['Twos','6'],['Full house','25'],['Chance','16']]){const row=table.insertRow();cardElement(row,'th',label);row.insertCell().textContent=score;}
  },token:(el,t,i)=>{if(i<5)die(el,i+1);if(i===5)cardElement(el,'small','Scorecard','y-paper');}});
  let comparisonRound, comparisonPlayer;
  function compareScorecards(sheet,table,viewer,round){
    const others=gameState.players.filter(p=>p.id!==viewer);
    if(others.length<2)return;
    if(round!==comparisonRound || !others.some(p=>p.id===comparisonPlayer)){
      comparisonRound=round;
      comparisonPlayer=others[0].id;
    }
    const label=document.createElement('label');
    label.className='y-compare';
    label.textContent='Compare with';
    const select=cardElement(label,'select');
    for(const p of others)select.add(new Option(p.name,p.id));
    select.value=comparisonPlayer;FGMenuOrder.select(select);
    function showColumns(){
      for(const row of table.rows){
        gameState.players.forEach((p,i)=>{
          row.cells[i+1].classList.toggle('y-other',p.id!==viewer && p.id!==comparisonPlayer);
        });
      }
    }
    select.onchange=()=>{comparisonPlayer=select.value;showColumns();};
    sheet.prepend(label);
    showColumns();
  }
  function total(sheet){const upper=sheet.boxes.slice(0,6).reduce((a,b)=>a+(b||0),0);return sheet.boxes.reduce((a,b)=>a+(b||0),0)+(upper>=63?35:0)+sheet.bonus;}
  function offers(dice,sheet){
    const counts=Array(7).fill(0);dice.forEach(n=>counts[n]++);
    const sum=dice.reduce((a,b)=>a+b,0),max=Math.max(...counts),face=dice[0],run=counts.slice(1).map(n=>n?'1':'0').join('');
    const joker=max===5&&sheet.boxes[11]!==null;
    const lowerOpen=sheet.boxes.slice(6).some(v=>v===null);
    const scores=[...counts.slice(1).map((n,i)=>n*(i+1)),max>=3?sum:0,max>=4?sum:0,joker||(counts.includes(3)&&counts.includes(2))?25:0,joker||run.includes('1111')?30:0,joker||run.includes('11111')?40:0,max===5?50:0,sum];
    return scores.map((points,i)=>({points,i,bonus:joker&&sheet.boxes[11]===50?100:0})).filter(({i})=>sheet.boxes[i]===null&&(!joker||(sheet.boxes[face-1]===null?i===face-1:!lowerOpen||i>=6)));
  }
  const guide=[
    ['Roll','Tap Roll five dice. Select dice, then use Hold selected or Release selected. Roll the others again or score immediately. You may roll up to three times per turn.'],
    ['Score','Choose one unused box. The button shows the points you would receive. You can take zero. Aces through Sixes count only matching dice. Reach 63 upper points for 35 extra.'],
    ['Combinations','Three or four of a kind score the sum of all dice. Full house (three plus two) scores 25. Four consecutive values score 30 and five consecutive values score 40. Five alike score 50 in Yahtzee. Chance counts every die.'],
    ['Extra Yahtzees','If the Yahtzee box is filled, five alike uses the Joker rules. A prior 50 earns a 100-point bonus. A prior zero earns no bonus. Fill the matching upper box if open. Otherwise choose an open lower box, where full house and straights pay their fixed values. If all lower boxes are filled, choose an unused upper box.'],
    ['Finish','After everyone fills 13 boxes, the highest total wins. Equal high scores share the win. A human winner earns 500,000 Family Coins.'],
    ['Choose a set','Open Shop → Yahtzee sets. Each 300,000-coin set changes your dice, tray and scorecard on your screen. On a phone with three or more players, use Compare with to see another player’s scores beside yours.']
  ];
  const baseAction=applyFamilyAction;
  applyFamilyAction=function(pid,a){
    if(a?.type!=='yahtzeeHold')return baseAction.apply(this,arguments);
    if(FGDice.hostWait())return;
    const g=gameState.family,actor=gameState.players[gameState.turnIndex];
    if(gameState.mode!=='yahtzee'||gameState.status!=='playing'||!actor?.connected||actor.id!==pid||
      a.round!==g.id||a.turn!==g.turn||g.public.rolls<1||g.public.rolls>=3||typeof a.hold!=='boolean'||
      !Array.isArray(a.dice)||!a.dice.length||a.dice.length>5||new Set(a.dice).size!==a.dice.length||
      a.dice.some(i=>!Number.isInteger(i)||i<0||i>=5)||a.dice.every(i=>g.public.held[i]===a.hold))return;
    for(const i of a.dice)g.public.held[i]=a.hold;
    g.turn++;broadcastState();scheduleBotIfNeeded();
  };
  registerTable('yahtzee',{name:'Yahtzee',description:'Roll five dice and fill a thirteen-box scorecard.',min:2,max:8,deck:0,help:guide,
    start(g){g.stock=[];gameState.players.forEach(p=>p.rack=[]);g.public={dice:Array(5).fill(0),held:Array(5).fill(false),rolls:0,sheets:gameState.players.map(()=>({boxes:Array(13).fill(null),bonus:0}))};gameState.turnIndex=0;g.phase='Roll or score';},
    moves(g,s,r,add){
      const t=g.public,sheet=t.sheets[s],options=t.rolls?offers(t.dice,sheet):[];
      const counts=Array(7).fill(0);t.dice.forEach(v=>counts[v]++);let best=6;for(let i=5;i>=1;i--)if(counts[i]>counts[best])best=i;
      if(t.rolls<3){
        if(!t.held.every(Boolean))add(t.rolls?'Roll again':'Roll five dice',()=>{t.rollActor=s;t.rollPhase=g.phase;t.rolls++;t.throwId=(t.throwId||0)+1;t.dice=t.dice.map((v,i)=>t.held[i]?v:1+Math.floor(Math.random()*6));t.lastDice=t.dice.slice();t.lastRolledHeld=t.held.slice();FGDice.stamp(t);},35,null,'roll');
        if(t.rolls)t.dice.forEach((v,i)=>add((t.held[i]?'Release ':'Hold ')+(i+1),()=>{t.held[i]=!t.held[i];},(v===best)!==t.held[i]?45:-100,null,'die'+i));
      }
      for(const {points,i,bonus} of options)add(names[i]+' · '+points,()=>{
        sheet.boxes[i]=points;sheet.bonus+=bonus;g.note=gameState.players[s].name+' scored '+points+' in '+names[i]+(bonus?' and a 100-point Yahtzee bonus.':'.');
        if(t.sheets.every(a=>a.boxes.every(v=>v!==null))){const totals=t.sheets.map(total);fgFinish(g,totals,true,'Final scorecards');return;}
        t.rolls=0;t.held.fill(false);t.dice.fill(0);tableNext(s);
      },points+(i===12?-8:0)+(points===50||bonus?70:0)+(i===10&&points?30:0),null,'box'+i);
    },
    render(root,me,v){const theme=current(),t=v.table,turn=gameState.turnIndex,main=cardPanel(root,'Yahtzee · '+theme[1]);main.classList.add('y-game');skin(main,theme);
      // The printed sheet remains a physical, fixed object. Each player has
      // an independent, name-draggable status overlay above the tray and sheet.
      const seats=cardElement(main,'div','','y-seats');seats.setAttribute('role','region');seats.setAttribute('aria-label','Players around the table');
      gameState.players.forEach((p,i)=>{
        const seat=cardElement(seats,'div','','y-seat');seat.dataset.backOwner=p.id;
        if(p.id===me.id)seat.dataset.yLocal='';
        if(i===turn)seat.setAttribute('aria-current','true');
        cardElement(seat,'strong',p.name);
        cardElement(seat,'small',total(t.sheets[i])+' pts');
      });
      const layout=cardElement(main,'div','','y-layout'),left=cardElement(layout,'div','','y-tray'),sheet=cardElement(layout,'div','','y-paper');
      const motion=FGBoardRoll.view('yahtzee',{...v,table:{serial:t.rolls?t.throwId:0,rollFrom:[],pos:[],rollActor:t.rollActor,rollPhase:t.rollPhase}},FGDice.duration);
      const choices=new Map(motion.pending||FGDice.locked('yahtzee',v.id)?[]:v.choices.map((m,i)=>[m.target,i]));
      function bind(b,key){b.disabled=!choices.has(key)||isHostDisconnected;b.onclick=()=>sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:choices.get(key)});}
      cardElement(left,'strong',gameState.players[turn].name+' · Roll '+t.rolls+' of 3','y-title');const rack=cardElement(left,'div','','y-rack');
      const picks=FGDrag.selection(5),targets=new Map();
      if(choices.has('die0')&&!isHostDisconnected){
        for(const [hold,label] of [[true,'Hold selected'],[false,'Release selected']]){
          const target=cardElement(left,'button',label,'castle-action');
          targets.set(target,hold);target.onclick=()=>change(picks.all(),hold);
        }
      }
      function change(dice,hold){
        if(dice.some(i=>t.held[i]!==hold))sendAction({type:'yahtzeeHold',round:v.id,turn:v.turn,dice,hold});
      }
      const physical=t.rolls?t.dice:(t.lastDice||[]),slots=[];
      physical.forEach((value,i)=>{
        const b=cardElement(rack,'button','','y-cup');
        const slot=cardElement(b,'span','','y-die');slot.style.cssText='display:block;width:100%;aspect-ratio:1;padding:0;gap:0;background:none!important;border:0!important;box-shadow:none!important';slots.push(slot);
        b.setAttribute('aria-label','Die '+(i+1)+': '+(value||'unrolled')+(t.held[i]?', held':''));
        cardElement(b,'small',t.held[i]?'Held':'');bind(b,'die'+i);
        if(!targets.size)return;
        b.setAttribute('aria-pressed','false');b.onclick=()=>picks.toggle(i,b);
        FGDrag.bind(b,hit=>{const to=hit?.closest('button');return targets.has(to)&&picks.keys(i).some(k=>t.held[k]!==targets.get(to))?to:null;},
          to=>change(picks.keys(i),targets.get(to)),()=>picks.nodes(i,b),picks.clear);
      });
      const diceLocked=FGDice.mount('yahtzee',v.id,t.throwId,slots,physical,t.lastRolledHeld||[],theme[2],theme[3]);
      motion.arm();
      const roll=cardElement(left,'button',t.rolls?'Roll again':'Roll five dice','castle-action');bind(roll,'roll');
      const table=cardElement(sheet,'table'),header=table.createTHead().insertRow();cardElement(header,'th','Scorecard');
      gameState.players.forEach((p,i)=>{const th=cardElement(header,'th',p.name);if(i===turn)th.setAttribute('aria-current','true');});
      const body=table.createTBody();names.forEach((name,i)=>{const row=body.insertRow();cardElement(row,'th',name);t.sheets.forEach((a,s)=>{const cell=row.insertCell(),key='box'+i;if(s===turn&&choices.has(key)){const label=v.choices[choices.get(key)].label;bind(cardElement(cell,'button',label.split(' · ').pop()),key);}else cell.textContent=a.boxes[i]??'—';});});
      for(const [label,fn] of [['Upper bonus',a=>a.boxes.slice(0,6).reduce((n,v)=>n+(v||0),0)>=63?35:0],['Extra Yahtzees',a=>a.bonus],['Total',total]]){const row=body.insertRow();cardElement(row,'th',label);t.sheets.forEach(a=>row.insertCell().textContent=fn(a));}
      compareScorecards(sheet,table,me.id,v.id);
      const actions=cardPanel(root,motion.pending||diceLocked?gameState.players[motion.actor].name+' · Roll or score':v.choices.length?'Your turn':'Waiting for '+gameState.players[turn].name);cardElement(actions,'p',motion.pending||diceLocked?'Waiting for the dice to settle…':v.note||guide[0][1]);$('turn-status-text').textContent=gameState.players[turn].name+' · Roll or score';
    }
  });
})();
