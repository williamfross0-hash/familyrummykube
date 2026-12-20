(() => {
  const A=atelier,teams=['Red','Blue'];
  const lexicon={
    ocean:'WHALE CORAL ANCHOR REEF TIDE SHARK DIVER SHELL WAVE',space:'ORBIT MARS ROCKET MOON COMET STAR RING SATELLITE',
    kitchen:'PAN FORK OVEN SPOON PEPPER DISH PLATE SCALE',music:'BASS NOTE DRUM PIANO KEY ORGAN HORN BAND',
    castle:'TOWER KNIGHT CROWN WALL KING QUEEN BRIDGE COURT',forest:'PINE BEAR LEAF ROOT MOSS FOX BARK ACORN',
    winter:'SNOW ICE SLED BOOT SKI FROST SEAL COAT',flight:'WING PILOT EAGLE JET CRANE KITE CABIN HAWK',
    theatre:'STAGE MASK SCRIPT PLAY LIGHT ACTOR CURTAIN STAR',railway:'TRACK TRAIN SIGNAL ENGINE BRIDGE STATION TICKET SWITCH',
    desert:'SAND PALM CAMEL SUN DUNE WELL DATE OASIS',garden:'ROSE SOIL BED SPADE BULB WORM HEDGE SEED',
    medicine:'NURSE NEEDLE DOCTOR CAST HEART WARD TABLET PULSE',treasure:'CHEST GOLD MAP DIAMOND PEARL MINE CROWN COIN',
    river:'BANK CURRENT BRIDGE STREAM BOAT REED TROUT SPRING',writing:'PEN PAPER INK LETTER NOVEL SEAL PLOT DRAFT',
    circus:'RING TENT CLOWN LION NET ROPE HORSE JUGGLER',weather:'CLOUD WIND RAIN STORM FRONT HAIL BOLT SUN',
    clock:'HAND FACE TICK SPRING WATCH DIAL SECOND ALARM',sport:'BAT BALL COURT NET CLUB PITCH MATCH FIELD'};
  const lists=Object.fromEntries(Object.entries(lexicon).map(([k,v])=>[k,v.split(' ')]));
  function switchTeam(g){const t=g.public;t.team=1-t.team;t.clue='';t.left=0;t.guesses=0;g.phase='Give a clue';gameState.turnIndex=t.team;}
  function operative(t){const seats=gameState.players.map((_,i)=>i).filter(i=>i>=2&&i%2===t.team);return seats[t.rotation[t.team]%seats.length];}
  function win(g,c,reason){A.finish(g,gameState.players.map((_,i)=>Number(i%2===c)),teams[c]+' team wins · '+reason);}
  function clue(g,word,n){
    const t=g.public;t.clue=word;t.left=n===0||n===10?25:n+1;t.guesses=0;t.number=n;
    g.phase='Guess a word';gameState.turnIndex=operative(t);g.note=teams[t.team]+' clue · '+word+' '+(n===10?'unlimited':n);
  }
  function legal(t,w){return typeof w==='string'&&/^[a-z]{1,32}$/i.test(w)&&!t.words.some((s,i)=>t.revealed[i]===null&&s.toLowerCase()===w.toLowerCase());}
  let draftTurn='',draftWord='',draftCount=1;
  const prior=applyFamilyAction;
  applyFamilyAction=function(pid,a){
    if(gameState.mode!=='codenames'||a?.type!=='atelierClue')return prior(pid,a);
    const g=gameState.family,p=gameState.players[gameState.turnIndex];
    if(!isHost||!p?.connected||p.id!==pid||gameState.status!=='playing'||a.round!==g.id||a.turn!==g.turn||g.phase!=='Give a clue')return;
    if(!legal(g.public,a.word)||!Number.isInteger(a.count)||a.count<0||a.count>10){sendToastToPlayer(pid,'Use one word other than an uncovered board word, and select a number.','warn');return;}
    clue(g,a.word.toLowerCase(),a.count);g.turn++;broadcastState();scheduleBotIfNeeded();
  };
  A.register('codenames',{name:'Codenames',set:'Cipher Bureau',min:4,max:8,
    help:[['Teams and roles','Seats alternate Red and Blue. The first member of each team is its spymaster. Only spymasters see the unrevealed key. The starting team has nine agents, the other has eight. Seven bystanders and one assassin complete the 25-word board.'],
    ['Give a clue','Say or type one word about the meaning of your agents’ words and choose how many it connects. Enter the clue even when using voice. Avoid visible words, parts or forms of them, spelling, position and other signals. A suggested clue is available, including for bots.'],
    ['Guess','Discuss clues with your team. The active operative selects a word. A friendly agent allows another guess, up to the clue number plus one. After one correct guess you may stop. Zero and unlimited allow any number of guesses. With several operatives the selecting seat rotates.'],
    ['End the mission','A bystander or opposing agent ends your turn. Finding the last agent for either side immediately wins for that side. Revealing the assassin immediately loses the game.']],
    start(g){const team=Math.floor(Math.random()*2);const words=A.mix([...new Set(Object.values(lists).flat())]).slice(0,25);
      g.key=A.mix([...Array(9).fill(team),...Array(8).fill(1-team),...Array(7).fill(2),3]);
      g.public={words,revealed:Array(25).fill(null),team,remaining:team?[8,9]:[9,8],rotation:[0,0],clue:'',guesses:0};gameState.turnIndex=team;g.phase='Give a clue';},
    privateView:(g,s)=>s===0||s===1?{intel:g.key}:{},
    moves(g,s,r,add){const t=g.public;
      if(g.phase==='Give a clue'){
        let best;for(const [w,words] of Object.entries(lists)){
          if(!legal(t,w))continue;const matches=t.words.map((v,i)=>t.revealed[i]===null&&words.includes(v)?g.key[i]:-1);
          const n=matches.filter(c=>c===t.team).length;if(!n)continue;
          const weight=n*3-matches.filter(c=>c!==-1&&c!==t.team).length*4-(matches.includes(3)?12:0);
          if(!best||weight>best.weight)best={w,n,weight};
        }
        const b=best||{w:'association',n:1};A.add(add,'Use suggested clue · '+b.w+' '+b.n,()=>clue(g,b.w,b.n));return;
      }
      const related=lists[t.clue]||[];
      t.words.forEach((w,i)=>{if(t.revealed[i]!==null)return;
        A.add(add,'Guess',()=>{const c=g.key[i];t.revealed[i]=c;t.guesses++;t.left--;t.rotation[t.team]++;
          g.note=w+' · '+(['Red agent','Blue agent','Bystander','Assassin'][c]);
          if(c===3)return win(g,1-t.team,'assassin revealed');
          if(c<2&&--t.remaining[c]===0)return win(g,c,'all agents identified');
          if(c!==t.team||!t.left)switchTeam(g);else gameState.turnIndex=operative(t);
        },related.includes(w)?10:0,A.key(i%5,i/5|0));
      });
      if(t.guesses)A.add(add,'End guessing',()=>switchTeam(g),2);
    },
    sample(){
      const words='Crown Atlas Piano Lake Pearl Sun Bell Copper Rose Jet Pine Key Bridge Moon Star Bank Frost Horse Ring Cape Kite Palm Wave Torch Silk'.split(' ');
      return {words,revealed:{2:1,5:0,9:2,16:1,23:0}};
    },
    board(stage,side,v,sites,pick){
      const t=v.table;const board=A.el(stage,'div','','at-words');t.words.forEach((w,i)=>{
        const k=A.key(i%5,i/5|0),c=t.revealed[i]??v.intel?.[i];
        const b=A.el(board,stage.inert?'div':'button',w,'at-word');b.disabled=!sites.includes(k)||isHostDisconnected;b.onclick=()=>pick(k);
        if(c!=null){b.dataset.agent=c;const revealed=t.revealed[i]!==null&&t.revealed[i]!==undefined;if(revealed)b.dataset.revealed='true';A.el(b,'small',(revealed?'Revealed · ':'Key · ')+['Red','Blue','Civilian','Assassin'][c]);}
      });
      if(!side)return;
      const counts=A.el(side,'div','','at-agent-counts');
      ['Red','Blue'].forEach((team,i)=>{const item=A.el(counts,'div','','at-agent-count');item.dataset.team=team.toLowerCase();A.el(item,'small',team+' left');A.el(item,'strong',String(t.remaining[i]));});
      if(t.clue)A.text(side,'Clue · '+t.clue+' '+(t.number===10?'unlimited':t.number)+' · '+t.guesses+' guessed');
      if(v.phase==='Give a clue'&&v.choices.length){const form=A.el(side,'form');const label=A.el(form,'label','One-word clue '),input=A.el(label,'input');input.required=true;input.maxLength=32;
        if(draftTurn!==v.id+'/'+v.turn){draftTurn=v.id+'/'+v.turn;draftWord='';draftCount=1;}input.value=draftWord;input.oninput=()=>draftWord=input.value;
        const count=A.el(form,'select');count.setAttribute('aria-label','Number of agents');for(let n=0;n<=10;n++)count.add(new Option(n===10?'Unlimited':n,n));count.value=draftCount;count.onchange=()=>draftCount=Number(count.value);
        A.el(form,'button','Submit clue','castle-action');form.onsubmit=e=>{e.preventDefault();sendAction({type:'atelierClue',round:v.id,turn:v.turn,word:input.value.trim(),count:Number(count.value)});};}
    }});
})();

