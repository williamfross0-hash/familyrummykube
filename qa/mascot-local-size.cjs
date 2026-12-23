const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').resolve(__dirname,'../shop-studio.js'),'utf8');
const code=src.slice(src.indexOf('  function visibleScreen('),src.indexOf("  window.addEventListener('resize',()=>requestAnimationFrame(syncLocalMascots))"));
let screen='screen-game',shop=false,hasBadge=false,pets=['poke-smiley'];let removed=0,layer,pieceType='card',badgeWidth=40;
function el(id){return {id,dataset:{pieceType},hidden:false,classList:{contains:()=>id==='modal-shop'?!shop:id!==screen,add(){},remove(){}},getBoundingClientRect:()=>({width:100,height:100,left:0,top:0,bottom:100}),querySelector:()=>null}}
const ctx={defaultPet:'poke-smiley',matchMedia:query=>{assert.equal(query,'(max-width:600px), (max-height:500px) and (max-width:1023px)');return {matches:ctx.innerWidth<=600||ctx.innerHeight<=500&&ctx.innerWidth<=1023}},gameState:{status:'playing'},$:el,dlg:{open:false},getComputedStyle:()=>({display:'block',visibility:'visible'}),document:{body:{append(e){layer=e}},querySelectorAll:()=>[]},localBadge:()=>hasBadge?{children:pets.map((pet,i)=>({dataset:{pet},classList:{add(){}},getBoundingClientRect:()=>({width:badgeWidth,height:badgeWidth,left:1130-i*badgeWidth,top:710})})),dataset:{motion:'wait'}}:null,localPortraits:new Map(),mascotPositions:{},displayedPets:x=>x,myPets:()=>pets,myPlayerId:'me',wallet:{},innerWidth:1200,innerHeight:800,node(){return {style:{},dataset:{},append(){},remove(){removed++},setAttribute(){},addEventListener(){},getBoundingClientRect:()=>({width:52,height:52})}},paintMascot(){},mascotName:()=> 'Smiley',bindMascotDrag(e,fn){e.move=fn},visitPose:(x,y)=>[x,y],localStorage:{setItem(){}}};
vm.createContext(ctx);vm.runInContext("let floatingLayer;"+code,ctx);
const sync=()=>vm.runInContext('syncLocalMascots()',ctx);
sync();assert.equal(ctx.localPortraits.size,1);assert.equal(ctx.localPortraits.get('poke-smiley').style.width,'42px');const item=ctx.localPortraits.get('poke-smiley');item.move(720,400);sync();assert.deepEqual(item.style.transform,[720,400]);
shop=true;sync();assert.equal(ctx.localPortraits.size,0);shop=false;sync();assert.deepEqual(ctx.localPortraits.get('poke-smiley').style.transform,[720,400]);
screen='screen-home';sync();assert.equal(ctx.localPortraits.size,0);screen='screen-lobby';sync();assert.equal(ctx.localPortraits.size,0);screen='screen-game';ctx.gameState.status='round_end';sync();assert.equal(ctx.localPortraits.size,1);screen='screen-solitaire';ctx.gameState=null;sync();assert.equal(ctx.localPortraits.size,1);console.log('PASS: game fallback, saved drag, modal hide/restore, home/lobby removal, round-end and solitaire');

ctx.gameState={status:'playing'};screen='screen-game';hasBadge=true;pets=['a','b','c','d'];sync();const group=[...ctx.localPortraits.values()];assert.equal(group.length,4);assert.ok(group.every(e=>e.style.width==='84px'&&e.style.height==='84px'));assert.ok(group.every((e,i)=>!i||e.style.transform[0]-group[i-1].style.transform[0]===90));assert.ok(group.every(e=>e.style.transform[0]>=42&&e.style.transform[0]<=1158));console.log('PASS Classic reference size and four non-overlapping clamped purchased mascots');

// Every renderer uses the same local portrait dimensions, even without a badge.
// Changing between renderers, zoomed seat dimensions, or opponent count cannot
// change portrait dimensions. Compact phones retain the 40/80px pair.
const sizeFor=(pet,w)=>{pets=[pet];sync();const p=ctx.localPortraits.get(pet);assert.equal(p.style.width,w+'px');assert.equal(p.style.height,w+'px');};
screen='screen-game';ctx.gameState={status:'playing'};
for(const viewport of [[1920,975],[1200,800],[1024,768],[768,1024],[390,844],[844,390],[600,800],[601,800]]){
  [ctx.innerWidth,ctx.innerHeight]=viewport;
  const compact=ctx.innerWidth<=600||ctx.innerHeight<=500&&ctx.innerWidth<=1023;
  for(const type of ['card','tile','board','domino']){
    pieceType=type;
    for(const w of [0,20,40,42,80,104]){
      hasBadge=w>0;badgeWidth=w;
      sizeFor('poke-smiley',compact?40:42);
      sizeFor('penguin',compact?80:84);
    }
  }
}
console.log('PASS consistent original/paid Classic dimensions across 8 viewports, 4 renderer types, 6 badge sizes/presence states');
screen='screen-solitaire';ctx.gameState=null;ctx.innerWidth=1920;ctx.innerHeight=975;sizeFor('penguin',84);sizeFor('poke-smiley',42);
screen='screen-lantern';sync();assert.equal(ctx.localPortraits.size,0);
screen='screen-game';ctx.gameState={status:'playing'};ctx.innerWidth=30;ctx.innerHeight=100;sizeFor('penguin',30);
console.log('PASS Solitaire reference size, Lantern separate screen exclusion and tiny viewport cap');
