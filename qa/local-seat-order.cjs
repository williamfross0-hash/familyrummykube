const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const source=read('shop-studio.js'),helper=source.slice(source.indexOf('  function orderPlayerSeats('),source.indexOf('  function decorate(){'));
let screen={dataset:{pieceType:'crazyeights'},querySelectorAll(){return []}};
const context=vm.createContext({$:()=>screen,getComputedStyle:p=>p.style,myPlayerId:'',matchMedia:()=>({matches:false}),Map,Set});
vm.runInContext(helper,context);
let cases=0;
function fixture(n,style,columns=8,board=false){
 const parent={style:{...style,setProperty(k,v){this[k]=v}},tagName:'DIV',dataset:{},isConnected:true,classList:{contains:x=>board&&x==='fg-seat-list'}};
 const players=Array.from({length:n},(_,j)=>({tagName:'DIV',parentElement:parent,dataset:{},offsetWidth:100,offsetHeight:50,
  style:{setProperty(k,v){this[k]=v}},
  getBoundingClientRect(){const rank=Number(this.style['--fg-seat-rank']??j);return {top:Math.floor(rank/columns)*50,bottom:Math.floor(rank/columns)*50+45}}}));
 parent.children=players;return {parent,players,groups:new Map(players.map((p,j)=>[String(j),new Set([p])]))};
}
for(const style of [{display:'flex',flexDirection:'row'},{display:'flex',flexDirection:'column'},{display:'grid',gridAutoFlow:'row',gridTemplateColumns:'100px 100px'},{display:'grid',gridAutoFlow:'row',gridTemplateColumns:'100px'}]){
 const vertical=style.flexDirection==='column'||style.gridTemplateColumns==='100px';
 for(let n=2;n<=8;n++)for(let i=0;i<n;i++){
  const {parent,players,groups}=fixture(n,style);context.myPlayerId=String(i);context.orderPlayerSeats(groups);
  assert.equal(parent.dataset.fgSeatAnchor,vertical?'vertical':'horizontal');
  assert.equal(players[i].dataset.fgSeatLocal,'');
  assert.equal(Number(players[i].style['--fg-seat-rank']),vertical?n-1:0);
  for(const p of players){assert.equal(p.style['--fg-seat-width'],'100px');assert.equal(p.style['--fg-seat-height'],'50px')}
  if(!vertical){const opponents=players.filter(p=>p!==players[i]);assert.equal(Number(opponents[0].style['--fg-seat-rank']),n-1)}
  cases++;
 }
}
for(const n of [5,6,7,8])for(let i=0;i<n;i++){
 const {players,groups}=fixture(n,{display:'grid',gridAutoFlow:'row',gridTemplateColumns:'100px 100px'},2);
 context.myPlayerId=String(i);context.orderPlayerSeats(groups);
 assert.equal(Number(players[i].style['--fg-seat-rank']),Math.floor((n-1)/2)*2);
 cases++;
}
const board=fixture(4,{display:'grid',gridAutoFlow:'row',gridTemplateColumns:'100px'},1,true);
context.myPlayerId='1';context.orderPlayerSeats(board.groups);assert.equal(board.players[1].dataset.fgSeatOrder,'last');
screen.dataset.pieceType='tile';context.matchMedia=()=>({matches:true});
const tile=fixture(4,{display:'grid',gridAutoFlow:'row',gridTemplateColumns:'100px'},1);
context.orderPlayerSeats(tile.groups);assert.equal(tile.parent.dataset.fgSeatAnchor,undefined);
assert.match(read('shop-studio.css'),/\[data-fg-seat-anchor="horizontal"\]>\[data-fg-seat-local\]\{margin-inline-end:8px!important\}/);
assert.match(read('shop-studio.css'),/\[data-fg-seat-anchor="horizontal"\]\{\s*display:flex!important;flex-flow:row wrap!important;justify-content:flex-start!important;/);
assert.match(read('shop-studio.css'),/\[data-fg-seat-anchor="vertical"\]>\[data-fg-seat-local\]\{margin-block-start:auto!important\}/);
assert.match(read('craps.js'),/seat\.dataset\.fgSeatOwner=String\(gameState\.players\[j\]\.id\)/);
console.log('PASS '+cases+' player-relative edge layouts, equal baseline dimensions, wrapped rows, and dedicated board/tile rails');

screen.dataset.pieceType='castle';context.matchMedia=()=>({matches:false});
const mixed=fixture(2,{display:'grid',gridAutoFlow:'row',gridTemplateColumns:'100px 100px'});
mixed.parent.id='castle-table';
mixed.parent.children=[{offsetWidth:200,offsetHeight:50},...mixed.players];
context.myPlayerId='1';context.orderPlayerSeats(mixed.groups);
assert.equal(mixed.players[1].style['--fg-seat-rank'],'-2');
assert.equal(mixed.players[0].style['--fg-seat-rank'],'-1');
console.log('Castle player panels remain together ahead of the full-width public piles');

const unequal=fixture(3,{display:'flex',flexDirection:'row'});context.myPlayerId='0';screen.dataset.pieceType='crazyeights';unequal.players[0].offsetWidth=175;unequal.players[0].offsetHeight=70;context.orderPlayerSeats(unequal.groups);for(const p of unequal.players){assert.equal(p.style['--fg-seat-width'],'100px');assert.equal(p.style['--fg-seat-height'],'70px')}
assert.match(read('oak-rack.css'),/block-size:var\(--fg-tile-seat-height,max-content\)/);
assert.doesNotMatch(read('oak-rack.css'),/zoom:1\.75/);
assert.match(read('tile-placement.js'),/--fg-tile-seat-height/);
console.log('PASS unequal local seat normalized to opponent width and shared height');
