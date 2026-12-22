const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').resolve(__dirname,'../shop-studio.js'),'utf8');
const code=src.slice(src.indexOf('  function visibleScreen('),src.indexOf("  window.addEventListener('resize',()=>requestAnimationFrame(syncLocalMascots))"));
let screen='screen-game',shop=false,hasBadge=false,pets=['poke-smiley'];let removed=0,layer,pieceType='card',compact=false;
function el(id){return {id,dataset:{pieceType},hidden:false,classList:{contains:()=>id==='modal-shop'?!shop:id!==screen,add(){},remove(){}},getBoundingClientRect:()=>({width:100,height:100,left:0,top:0,bottom:100}),querySelector:()=>null}}
const ctx={defaultPet:'poke-smiley',matchMedia:()=>({matches:compact}),gameState:{status:'playing'},$:el,dlg:{open:false},getComputedStyle:()=>({display:'block',visibility:'visible'}),document:{body:{append(e){layer=e}},querySelectorAll:()=>[]},localBadge:()=>hasBadge?{children:pets.map((pet,i)=>({dataset:{pet},classList:{add(){}},getBoundingClientRect:()=>({width:40,height:40,left:1130-i*40,top:710})})),dataset:{motion:'wait'}}:null,localPortraits:new Map(),mascotPositions:{},displayedPets:x=>x,myPets:()=>pets,myPlayerId:'me',wallet:{},innerWidth:1200,innerHeight:800,node(){return {style:{},dataset:{},append(){},remove(){removed++},setAttribute(){},addEventListener(){},getBoundingClientRect:()=>({width:52,height:52})}},paintMascot(){},mascotName:()=> 'Smiley',bindMascotDrag(e,fn){e.move=fn},visitPose:(x,y)=>[x,y],localStorage:{setItem(){}}};
vm.createContext(ctx);vm.runInContext("let floatingLayer;"+code,ctx);
const sync=()=>vm.runInContext('syncLocalMascots()',ctx);
sync();assert.equal(ctx.localPortraits.size,1);assert.equal(ctx.localPortraits.get('poke-smiley').style.width,'52px');const item=ctx.localPortraits.get('poke-smiley');item.move(720,400);sync();assert.deepEqual(item.style.transform,[720,400]);
shop=true;sync();assert.equal(ctx.localPortraits.size,0);shop=false;sync();assert.deepEqual(ctx.localPortraits.get('poke-smiley').style.transform,[720,400]);
screen='screen-home';sync();assert.equal(ctx.localPortraits.size,0);screen='screen-lobby';sync();assert.equal(ctx.localPortraits.size,0);screen='screen-game';ctx.gameState.status='round_end';sync();assert.equal(ctx.localPortraits.size,1);screen='screen-solitaire';ctx.gameState=null;sync();assert.equal(ctx.localPortraits.size,1);console.log('PASS: game fallback, saved drag, modal hide/restore, home/lobby removal, round-end and solitaire');

ctx.gameState={status:'playing'};screen='screen-game';hasBadge=true;pets=['a','b','c','d'];sync();const group=[...ctx.localPortraits.values()];assert.equal(group.length,4);assert.ok(group.every(e=>e.style.width==='80px'&&e.style.height==='80px'));assert.ok(group.every((e,i)=>!i||e.style.transform[0]-group[i-1].style.transform[0]===86));assert.ok(group.every(e=>e.style.transform[0]>=40&&e.style.transform[0]<=1160));console.log('PASS exact double seat size and four non-overlapping clamped purchased mascots');

// Exact pre-enlargement dimensions across default badge, tile zoom correction
// and compact fallback; purchased mascot enlargement must stay intact.
screen='screen-game';ctx.gameState={status:'playing'};pets=['poke-smiley'];hasBadge=true;pieceType='card';sync();assert.equal(ctx.localPortraits.get('poke-smiley').style.width,'40px');
pieceType='tile';sync();assert.equal(ctx.localPortraits.get('poke-smiley').style.width,'70px');
compact=true;sync();assert.equal(ctx.localPortraits.get('poke-smiley').style.width,'40px');
hasBadge=false;ctx.innerWidth=390;ctx.innerHeight=844;sync();assert.equal(ctx.localPortraits.get('poke-smiley').style.width,'40px');
pets=['penguin'];sync();assert.equal(ctx.localPortraits.get('penguin').style.width,'80px');
ctx.innerWidth=1200;ctx.innerHeight=800;compact=false;pieceType='tile';hasBadge=true;sync();assert.equal(ctx.localPortraits.get('penguin').style.width,'140px');
console.log('PASS original-size default smiley on card/tile/mobile; paid penguin still exactly doubled');
