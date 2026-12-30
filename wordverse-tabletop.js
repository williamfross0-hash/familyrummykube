/* Family Games original WordVerse-inspired tabletop expansion candidate. */
(function(){
'use strict';
      const WORLDS = [
        { id: "earth", name: "Planet Earth", emoji: "🌍", puzzles: [
          { id: "earth-1", secret: "VOLCANO", rows: [
            { answer: "RIVER", clue: "Flowing body of freshwater winding toward the sea" },
            { answer: "OCEAN", clue: "Vast body of saltwater covering most of Earth" },
            { answer: "GLACIER", clue: "Slow-moving river of compacted snow and ice" },
            { answer: "CANYON", clue: "Deep gorge carved by a river over millennia" },
            { answer: "SAVANNA", clue: "Grassy tropical plain with scattered trees" },
            { answer: "TUNDRA", clue: "Treeless Arctic plain with frozen subsoil" },
            { answer: "FOREST", clue: "Dense woodland ecosystem teeming with trees" }
          ]},
          { id: "earth-2", secret: "AMAZON", rows: [
            { answer: "ATLAS", clue: "Bound collection of geographical maps" },
            { answer: "CLIMATE", clue: "Long-term weather pattern of a region" },
            { answer: "ISLAND", clue: "Piece of land completely surrounded by water" },
            { answer: "OZONE", clue: "Atmospheric layer that shields us from UV rays" },
            { answer: "TROPIC", clue: "Warm region lying close to the equator" },
            { answer: "MONSOON", clue: "Seasonal wind bringing heavy tropical rains" }
          ]},
          { id: "earth-3", secret: "AURORA", rows: [
            { answer: "ARCTIC", clue: "Polar region surrounding the North Pole" },
            { answer: "QUARTZ", clue: "Abundant crystalline mineral found in sand" },
            { answer: "CORAL", clue: "Marine organism that builds vibrant ocean reefs" },
            { answer: "FJORD", clue: "Deep, narrow sea inlet carved by ancient glaciers" },
            { answer: "PRAIRIE", clue: "Wide, flat expanse of North American grassland" },
            { answer: "PLATEAU", clue: "Elevated flat-topped highland area" }
          ]}
        ]},
        { id: "cosmos", name: "Science & Cosmos", emoji: "🚀", puzzles: [
          { id: "cosmos-1", secret: "GALAXY", rows: [
            { answer: "GRAVITY", clue: "Invisible force pulling objects with mass together" },
            { answer: "SATURN", clue: "Gas giant famous for its icy ring system" },
            { answer: "ECLIPSE", clue: "Event when one celestial body shadows another" },
            { answer: "QUASAR", clue: "Extremely luminous active galactic core" },
            { answer: "OXYGEN", clue: "Essential element making up 21% of Earth's air" },
            { answer: "HYDROGEN", clue: "Lightest and most abundant element in the universe" }
          ]},
          { id: "cosmos-2", secret: "NEBULA", rows: [
            { answer: "NEUTRON", clue: "Subatomic particle carrying no electric charge" },
            { answer: "COMET", clue: "Icy solar system traveler that grows a glowing tail" },
            { answer: "ORBIT", clue: "Curved path a planet follows around a star" },
            { answer: "PULSAR", clue: "Rapidly spinning neutron star emitting radio beams" },
            { answer: "PLASMA", clue: "Superheated ionized gas; the fourth state of matter" },
            { answer: "ATOM", clue: "Microscopic building block of chemical elements" }
          ]},
          { id: "cosmos-3", secret: "PHOTON", rows: [
            { answer: "PRISM", clue: "Triangular glass piece that splits white light" },
            { answer: "HELIUM", clue: "Light noble gas used to float party balloons" },
            { answer: "PROTON", clue: "Positively charged particle in an atomic nucleus" },
            { answer: "THEORY", clue: "Well-substantiated scientific explanation" },
            { answer: "COSMOS", clue: "The universe seen as a well-ordered whole" },
            { answer: "MAGNET", clue: "Object producing a field that attracts iron" }
          ]}
        ]},
        { id: "history", name: "History & Myth", emoji: "🏛️", puzzles: [
          { id: "history-1", secret: "SPHINX", rows: [
            { answer: "SPARTA", clue: "Ancient Greek city-state famed for its warriors" },
            { answer: "PYRAMID", clue: "Monumental stone tomb of ancient Egyptian kings" },
            { answer: "PHARAOH", clue: "Title of the supreme ruler of ancient Egypt" },
            { answer: "ILIAD", clue: "Homer's epic poem recounting the Trojan War" },
            { answer: "ATHENA", clue: "Greek goddess of wisdom and strategic warfare" },
            { answer: "PHOENIX", clue: "Mythical firebird reborn from its own ashes" }
          ]},
          { id: "history-2", secret: "VIKING", rows: [
            { answer: "VALHALLA", clue: "Majestic Norse hall of fallen heroes" },
            { answer: "EMPIRE", clue: "Vast group of territories under one supreme ruler" },
            { answer: "KNIGHT", clue: "Armored medieval warrior who served on horseback" },
            { answer: "CHARIOT", clue: "Two-wheeled horse-drawn vehicle of antiquity" },
            { answer: "RUNES", clue: "Angular letters of the ancient Norse alphabet" },
            { answer: "PEGASUS", clue: "Immortal winged horse of Greek mythology" }
          ]},
          { id: "history-3", secret: "ORACLE", rows: [
            { answer: "OLYMPUS", clue: "Mythical mountain home of the twelve Greek gods" },
            { answer: "ROMAN", clue: "Citizen of Julius Caesar's ancient republic" },
            { answer: "CASTLE", clue: "Fortified stone stronghold of medieval nobles" },
            { answer: "CENTAUR", clue: "Mythical creature with a human torso and horse body" },
            { answer: "LEGEND", clue: "Traditional heroic story passed down through ages" },
            { answer: "MEDUSA", clue: "Snake-haired Gorgon whose gaze turned people to stone" }
          ]}
        ]},
        { id: "arts", name: "Arts & Cinema", emoji: "🎭", puzzles: [
          { id: "arts-1", secret: "OSCAR", rows: [
            { answer: "OPERA", clue: "Dramatic stage work sung with full orchestra" },
            { answer: "SONNET", clue: "Classic fourteen-line rhyming poem" },
            { answer: "CANVAS", clue: "Stretched woven fabric used by oil painters" },
            { answer: "BALLET", clue: "Graceful classical dance performed on pointe" },
            { answer: "FRESCO", clue: "Mural technique painted onto freshly laid plaster" }
          ]},
          { id: "arts-2", secret: "MOZART", rows: [
            { answer: "MUSEUM", clue: "Institution displaying art and historical treasures" },
            { answer: "VIOLIN", clue: "Four-stringed bowed instrument of the orchestra" },
            { answer: "JAZZ", clue: "Improvisational music genre born in New Orleans" },
            { answer: "DRAMA", clue: "Theatrical or film genre centered on conflict" },
            { answer: "CHORUS", clue: "Ensemble of singers performing together" },
            { answer: "STATUE", clue: "Three-dimensional figure carved in stone or bronze" }
          ]},
          { id: "arts-3", secret: "CINEMA", rows: [
            { answer: "COMEDY", clue: "Lighthearted genre crafted to make audiences laugh" },
            { answer: "SCRIPT", clue: "Written dialogue and directions for a movie" },
            { answer: "NOVEL", clue: "Book-length work of fictional prose" },
            { answer: "POETRY", clue: "Literary art of rhythm, imagery, and verse" },
            { answer: "MELODY", clue: "Memorable sequence of musical notes in a tune" },
            { answer: "AVATAR", clue: "Digital persona or James Cameron's sci-fi epic" }
          ]}
        ]},
        { id: "tech", name: "Inventions & Tech", emoji: "💡", puzzles: [
          { id: "tech-1", secret: "ROBOT", rows: [
            { answer: "RADAR", clue: "System that detects aircraft using radio waves" },
            { answer: "COMPASS", clue: "Magnetic instrument pointing toward north" },
            { answer: "BINARY", clue: "Base-two numeral system of zeros and ones" },
            { answer: "MODEM", clue: "Hardware linking a home network to the internet" },
            { answer: "PATENT", clue: "Legal grant protecting an inventor's creation" }
          ]},
          { id: "tech-2", secret: "LASER", rows: [
            { answer: "LAPTOP", clue: "Portable folding personal computer" },
            { answer: "CAMERA", clue: "Optical device that captures photographs" },
            { answer: "SERVER", clue: "Computer that delivers data across a network" },
            { answer: "ENGINE", clue: "Machine converting fuel or energy into motion" },
            { answer: "DRONE", clue: "Remote-controlled unmanned aerial vehicle" }
          ]},
          { id: "tech-3", secret: "PIXEL", rows: [
            { answer: "PRINTER", clue: "Peripheral that puts digital text onto paper" },
            { answer: "SILICON", clue: "Semiconductor element at the heart of microchips" },
            { answer: "MATRIX", clue: "Rectangular array of numbers or sci-fi classic" },
            { answer: "BATTERY", clue: "Portable cell storing chemical electrical energy" },
            { answer: "SOLAR", clue: "Clean energy harnessed directly from sunlight" }
          ]}
        ]}
      ];
const PUZZLES=WORLDS.flatMap(w=>w.puzzles.map(p=>({...p,world:w.name})));
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const ids=['wordverse-astrocross','wordverse-letter-compass','wordverse-theme-trails','wordverse-letter-foundry','wordverse-word-path'];
const titles=['AstroCross','Letter Compass','Theme Trails','Letter Foundry','Word Path'];
const descriptions=[
  'Solve numbered trivia rows to reveal a central hidden word across five worlds.',
  'Use aggregate near and exact letter counts to deduce changing secret lengths.',
  'Pair related word tokens on a table using six revealed relationship clues.',
  'Spend finite letter tokens to build a collection of distinct words.',
  'Trace edge-adjacent paths across a letter mosaic and collect unique words.'
];
const words=['ALTO','ARCH','BARK','BATH','BEAM','BEAN','BEND','BIRD','BOLT','BONE','BOW','BRAN','BREAD','BRICK','BRIM','BROWN','CABIN','CANE','CART','CAVE','CHAR','CIDER','CLAN','CLAY','CLOAK','COLD','CONE','COVE','CRAB','CROW','DALE','DARK','DART','DAWN','DEER','DEN','DIME','DISH','DOVE','DRAW','DRUM','DUNE','DUSK','EAR','EARN','EAST','ECHO','EDGE','ELM','FAN','FARM','FERN','FIRE','FISH','FLAT','FLEET','FLOW','FOLD','FORD','FROG','GALE','GATE','GIFT','GLOW','GRAN','GRAIN','GROVE','GULL','HAIL','HARP','HAWK','HILL','HIVE','HORN','HOSE','JADE','KILN','KITE','KNEE','LAKE','LAMP','LAND','LATE','LEAF','LIME','LION','LINE','LIT','LOAM','LOFT','LONE','LORE','MALT','MANE','MARE','MAST','MATE','MESH','MILE','MILL','MINT','MIST','MOAT','MOLD','MOON','MOTH','MULE','NEST','NORTH','OAK','OAR','OAT','ORCA','PAIL','PANE','PARK','PART','PEAK','PEAR','PELT','PINE','PLUM','POND','PORT','PUMA','RAIN','RAKE','READ','REED','REEF','RIFT','RIND','RING','RIVER','ROAD','ROAM','ROBE','ROCK','ROPE','ROSE','RUST','SAGE','SAIL','SAND','SASH','SEAL','SEAM','SEAT','SHED','SHIP','SHORE','SILT','SILO','SKIN','SLAT','SNOW','SOAR','SODA','SOIL','SPAR','STAR','STEM','STEP','STEW','STIR','SWAN','TACK','TALE','TAME','TANK','TART','TEAL','TENT','TERN','TIDE','TILE','TILL','TOAD','TOIL','TOLL','TONE','TOTE','TOUR','TRAM','TRAP','TREE','TRIM','TUNA','VALE','VANE','VAST','VEIL','VINE','VOLT','WAIL','WALL','WAND','WARD','WARM','WARP','WAVE','WEAR','WELD','WELL','WEST','WHIRL','WILD','WIND','WINE','WING','WIRE','WOLF','WOOD','WOOL','YARD','YARN','YAWN','ZEAL','PLANET','CANDLE','BASKET','GARDEN','MEADOW','STREAM','FOREST','ORCHARD','COPPER','SUMMER','WINTER','PEBBLE','SILVER','CLOVER','BREEZE','MARBLE','FALCON','RIBBON','TIMBER','HARBOR','BANNER','POTTER','FARMER','PENCIL','SADDLE','BUTTON','TUNNEL','SPEAR','STARE','TEARS','RATES','TARES','EARS','ERA','TEA','EAT','ATE','ART','RAT','TAR','STAR','SAT','SEA','SET','REST','RATE','TARE','TREAT','START','TASTE','STATE','STONE','NOTES','TONES','ONSET','NOTE','TONE','NEST','SENT','TENS','NET','TEN','ONE','SON','SUN','RUN','RAN','RANT','ANT','TIN','TAN','TON','ROT','ROW','RAT','RAW','WAR','WREN','WET','PET','PAT','POT','PAN','PEN','PIN','PIT','TIP','TOP','TAP','NAP','NIP','NOD','ROD','RED','RID','RIDE','RIP','LAP','LIP','LID','LIE','LET','LOT','LOG','LAG','TAG','RAG','RUG','RUM','RAM','RIM','MUG','MUD','MAD','MAP','MAT','MET','MEN'];
const dictionary=new Set(words);
const pairs=[
 ['navigation','MAP','COMPASS'],['writing','PENCIL','NOTEBOOK'],['sewing','THREAD','NEEDLE'],['gardening','RAKE','SPADE'],['music','VIOLA','CELLO'],['weather','RAIN','SNOW']
];
const mosaic='STAREONLPIMDRUHBACGTFWNEK'.split('');
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function tally(a,b){
 let exact=0;const unmatchedA=[],unmatchedB=[];
 for(let i=0;i<a.length;i++)if(a[i]===b[i])exact++;else{unmatchedA.push(a[i]);unmatchedB.push(b[i]);}
 let near=0;for(const c of unmatchedA){const i=unmatchedB.indexOf(c);if(i!==-1){near++;unmatchedB.splice(i,1);}}
 return {exact,near};
}
function adjacent(i,j){return Math.abs(Math.floor(i/5)-Math.floor(j/5))+Math.abs(i%5-j%5)===1;}
function astro(g,pidx){
 const p=PUZZLES[pidx], letters=[...new Set(p.rows.flatMap(r=>r.answer.split('')))].sort();
 // Unique shuffled code mapping is private, even when letters are unsolved.
 const code=Object.fromEntries(mix(letters).map((c,i)=>[c,i+1]));
 const rs=p.rows.map((r,i)=>{const positions=[...r.answer].map((c,j)=>c===p.secret[i]?j:-1).filter(j=>j>=0);const col=positions.sort((a,b)=>Math.abs(a-(r.answer.length-1)/2)-Math.abs(b-(r.answer.length-1)/2))[0];return {clue:r.clue,numbers:[...r.answer].map(c=>code[c]),col};});
 g.wvPrivate={answers:p.rows.map(r=>r.answer),code,secret:p.secret};
 g.public={...g.public,pick:false,puzzle:pidx,world:p.world,rows:rs,inputs:{},solved:[],selection:0,attempts:0,message:'Select a numbered tile. Equal numbers share the same letter.'};g.phase='Solve trivia rows';
}
function init(g,k){
 g.stock=[];g.discard=[];gameState.players.forEach(p=>p.rack=[]);gameState.turnIndex=0;g.score=fgZeros();g.public={k,done:false,won:false};g.wvPrivate={};
 const v=g.public;
 if(k===0){v.pick=true;g.phase='Choose a world and puzzle';}
 if(k===1){const secret=['LARK','PEBBLE','GROVE'][Math.floor(Math.random()*3)];g.wvPrivate.secret=secret;Object.assign(v,{length:secret.length,draft:'',history:[],message:'Aggregate clue totals only; letter positions are never marked.'});g.phase='Deduce the secret';}
 if(k===2){Object.assign(v,{clues:pairs.map(x=>x[0]),tokens:mix(pairs.flatMap(x=>x.slice(1))),selected:[],matched:[],attempts:12,message:'Pair two tokens that match an available relationship.'});g.phase='Make six pairs';}
 if(k===3){Object.assign(v,{rack:'S T A R E N O I L D M U'.split(' '),spent:[],selected:[],found:[],points:0,message:'Each submitted word spends its selected letter tokens.'});g.phase='Build words with finite stock';}
 if(k===4){Object.assign(v,{tiles:mosaic,selected:[],found:[],points:0,attempts:12,message:'Select neighboring tiles along their edges, without reuse.'});g.phase='Trace words';}
}
function done(g,win,reason){g.public.done=true;g.public.won=win;g.public.message=reason;g.phase=win?'Puzzle complete':'Round ended';if(win)tableWin(g,0,reason);else fgFinish(g,fgZeros(),true,reason,false,[]);}
function moves(g,s,rack,add){
 const v=g.public;if(v.done||s!==gameState.turnIndex)return;
 const A=(label,run,target=null)=>add(label,run,0,null,target);
 if(v.k===0){
  if(v.pick){PUZZLES.forEach((p,i)=>A(p.world+' · '+(i%3+1),()=>astro(g,i),'p'+i));return;}
  const numbers=[...new Set(v.rows.flatMap(r=>r.numbers))];
  numbers.forEach(n=>A('Select code '+n,()=>{v.selection=n;},'n'+n));
  if(v.selection)for(const c of alphabet)A(c,()=>{v.inputs[v.selection]=c;v.message='Code '+v.selection+' set.';},'l'+c);
  A('Clear',()=>{delete v.inputs[v.selection];},'clear');
  A('Check answers',()=>{v.attempts++;v.solved=v.rows.flatMap((r,i)=>r.numbers.map(n=>v.inputs[n]||'').join('')===g.wvPrivate.answers[i]?[i]:[]);v.message=v.solved.length+' of '+v.rows.length+' clues solved.';if(v.solved.length===v.rows.length)done(g,true,'Hidden word revealed: '+g.wvPrivate.secret);},'check');
 }else if(v.k===1){
  if(v.draft.length<v.length)for(const c of alphabet)A(c,()=>{v.draft+=c;},'l'+c);
  if(v.draft)A('Erase',()=>{v.draft=v.draft.slice(0,-1);},'clear');
  if(v.draft.length===v.length)A('Compare',()=>{const q=tally(v.draft,g.wvPrivate.secret);v.history.push({guess:v.draft,...q});v.draft='';if(q.exact===v.length)done(g,true,'Compass solved');else if(v.history.length>=8)done(g,false,'Secret: '+g.wvPrivate.secret);},'check');
 }else if(v.k===2){
  v.tokens.forEach((word,i)=>{if(!v.matched.includes(i))A(word,()=>{if(v.selected.includes(i))v.selected=v.selected.filter(n=>n!==i);else if(v.selected.length<2)v.selected.push(i);},'t'+i);});
  if(v.selected.length===2)A('Confirm pair',()=>{const [a,b]=v.selected,found=pairs.find(p=>p.includes(v.tokens[a])&&p.includes(v.tokens[b]));v.attempts--;if(found){v.matched.push(a,b);v.message='Matched: '+found[0];}else v.message='No match. Try a different pair.';v.selected=[];if(v.matched.length===12)done(g,true,'All six relationships matched');else if(!v.attempts)done(g,false,'No attempts remaining');},'check');
 }else{
  const stock=v.k===3?v.rack:v.tiles;
  stock.forEach((c,i)=>{if(v.spent?.includes(i)||v.selected.includes(i)||(v.k===4&&v.selected.length&&!adjacent(i,v.selected.at(-1))))return;A(c,()=>v.selected.push(i),'t'+i);});
  if(v.selected.length)A('Undo letter',()=>v.selected.pop(),'clear');
  if(v.selected.length>=3)A('Submit word',()=>{const candidate=v.selected.map(i=>stock[i]).join('');if(v.k===4)v.attempts--;if(dictionary.has(candidate)&&!v.found.includes(candidate)){v.found.push(candidate);v.points+=candidate.length;if(v.spent)v.spent.push(...v.selected);v.message='Accepted '+candidate;}else v.message='Not in this puzzle word list or already found.';v.selected=[];if(v.points>=(v.k===3?9:18))done(g,true,'Word target reached');else if(v.k===4&&!v.attempts||v.k===3&&v.rack.length-v.spent.length<3)done(g,false,'Round ended with '+v.points+' points');},'check');
  A('End round',()=>done(g,false,'Round ended with '+v.points+' points'),'finish');
 }
}
// Local view-only compact paging; never writes game state, wallet, or private puzzle data.
const wvUi={key:null,clue:0,letters:0,panel:'clues'};
function render(root,me,v){
 const t=v.table,k=t.k,E=(p,tag,content,cls)=>cardElement(p,tag,content,cls);
 const section=E(root,'section','','wv-tabletop');section.dataset.wvMode=ids[k];E(section,'h3',titles[k],'wv-title');
 const uiKey=ids[k]+':'+v.id+':'+(k===0?(t.pick?'pick':t.puzzle):'round');
 if(wvUi.key!==uiKey){wvUi.key=uiKey;wvUi.clue=0;wvUi.letters=0;wvUi.panel='clues';}
 const viewButton=(parent,text,onClick)=>{const b=E(parent,'button',text,'wv-control');b.type='button';b.onclick=onClick;return b;};
 function alphabetGrid(parent,act){
  const wrap=E(parent,'div','','wv-key-wrap'),bar=E(wrap,'div','','wv-key-pages'),grid=E(wrap,'div','','wv-keyboard');
  const mark=()=>{grid.dataset.wvLetters=String(wvUi.letters);bar.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===wvUi.letters)));};
  viewButton(bar,'A–M',()=>{wvUi.letters=0;mark();});viewButton(bar,'N–Z',()=>{wvUi.letters=1;mark();});
  for(const [i,c] of [...alphabet].entries()){const b=act(grid,c,'l'+c);b.dataset.wvKeyGroup=String(i<13?0:1);}mark();
  return grid;
 }
 $('turn-status-text').textContent=t.done?t.message:v.phase;
 const board=E(section,'div','','wv-board'),side=E(section,'aside','','wv-dock');
 const controls=E(side,'div','','wv-controls'),msg=E(side,'p',t.message||v.phase,'wv-message');msg.setAttribute('role','status');
 const active=!isHostDisconnected&&!t.done;
 const action=(parent,text,target,cls='wv-token',state=false)=>{const i=v.choices.findIndex(c=>c.target===target),b=E(parent,i>=0&&active?'button':'span',text,cls);if(i>=0&&active){b.type='button';b.onclick=()=>{if(k===0&&!t.pick){if(/^n\d+$/.test(target)){wvUi.panel='letters';section.dataset.wvPanel='letters';}else if(/^l[A-Z]$/.test(target)){wvUi.panel='clues';section.dataset.wvPanel='clues';}}sendAction({type:'familyMove',round:v.id,turn:v.turn,choice:i});};}if(state)b.dataset.selected='true';return b;};
 if(k===0){
  if(t.pick){const grid=E(board,'div','','wv-pick');PUZZLES.forEach((p,i)=>action(grid,p.world+' '+(i%3+1),'p'+i,'wv-puzzle'));return;}
  section.dataset.wvPuzzle='true';section.dataset.wvPanel=wvUi.panel;
  const nav=E(section,'nav','','wv-clue-nav');nav.setAttribute('aria-label','Compact clue and letter controls');
  const pageText=E(nav,'span','','wv-page-label'),prev=viewButton(nav,'Previous clue',()=>{wvUi.clue=Math.max(0,wvUi.clue-1);wvUi.panel='clues';markClue();}),next=viewButton(nav,'Next clue',()=>{wvUi.clue=Math.min(t.rows.length-1,wvUi.clue+1);wvUi.panel='clues';markClue();});
  const flip=viewButton(nav,'Letters',()=>{wvUi.panel=wvUi.panel==='clues'?'letters':'clues';markClue();});
  action(nav,'Check answers','check','wv-control');action(nav,'Clear code','clear','wv-control');
  E(board,'h4',t.world+' · Puzzle '+(t.puzzle%3+1));
  for(const [idx,row] of t.rows.entries()){const line=E(board,'div','','wv-clue-row');line.dataset.wvClueIndex=String(idx);E(line,'span',row.clue,'wv-clue');const cells=E(line,'div','','wv-tiles');row.numbers.forEach((n,j)=>{const b=action(cells,(t.inputs[n]||'·')+' '+n,'n'+n,'wv-token'+(j===row.col?' wv-gold':''),n===t.selection);b.setAttribute('aria-label','Code '+n+', '+(t.inputs[n]||'blank'));});if(t.solved.includes(idx))line.dataset.solved='true';}
  function markClue(){section.dataset.wvPanel=wvUi.panel;pageText.textContent='Clue '+(wvUi.clue+1)+' / '+t.rows.length;prev.disabled=wvUi.clue===0;next.disabled=wvUi.clue===t.rows.length-1;flip.textContent=wvUi.panel==='clues'?'Letters':'Clues';board.querySelectorAll('.wv-clue-row').forEach((e,i)=>e.dataset.wvActive=String(i===wvUi.clue));}
  markClue();alphabetGrid(controls,action);action(controls,'Clear code','clear','wv-control');action(controls,'Check answers','check','wv-control');
 }else if(k===1){E(board,'h4','Secret length: '+t.length);E(board,'div',t.draft||'—','wv-draft');for(const h of t.history){const line=E(board,'div','','wv-history');E(line,'strong',h.guess);E(line,'span',h.exact+' exact / '+h.near+' near');}alphabetGrid(controls,action);action(controls,'Erase','clear','wv-control');action(controls,'Compare','check','wv-control');
 }else if(k===2){E(board,'p',t.clues.join(' · '),'wv-clue');const grid=E(board,'div','','wv-pairs');t.tokens.forEach((w,i)=>{if(!t.matched.includes(i))action(grid,w,'t'+i,'wv-token',t.selected.includes(i));});E(side,'p',t.attempts+' attempts remaining · '+t.matched.length/2+' pairs');action(controls,'Confirm pair','check','wv-control');
 }else {const stock=k===3?t.rack:t.tiles,grid=E(board,'div','','wv-letter-grid '+(k===4?'wv-mosaic':''));stock.forEach((c,i)=>action(grid,t.spent?.includes(i)?'—':c,'t'+i,'wv-token',t.selected.includes(i)));E(board,'div',t.selected.map(i=>stock[i]).join('')||'—','wv-draft');E(side,'p',t.points+' / '+(k===3?9:18)+' points'+(k===4?' · '+t.attempts+' submissions':''));E(side,'p',t.found.join(', '));action(controls,'Undo letter','clear','wv-control');action(controls,'Submit word','check','wv-control');action(controls,'End round','finish','wv-control');}
}
for(const [k,id] of ids.entries())registerTable(id,{name:titles[k],min:1,max:1,deck:0,description:descriptions[k],help:[['Goal',descriptions[k]],['Play','Select tabletop tokens and confirm legal actions.'],['Finish','Reach the word target or solve the required clues.']],start:g=>init(g,k),moves,render});
// Solo-only Home selection: hide our own Host Online option while preserving the regular
// offline button and all unrelated mode controls; the exact core guard also refuses online rooms.
const soloSelect=$('select-game-mode'),soloOnline=$('btn-create-online');
const syncSoloWordverse=()=>soloOnline.toggleAttribute('data-wv-solo-only',ids.includes(soloSelect.value));
soloSelect.addEventListener('change',syncSoloWordverse);syncSoloWordverse();
})();
