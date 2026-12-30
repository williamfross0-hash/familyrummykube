const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=(require.main===module&&process.argv[2])||path.resolve(__dirname,'../strategy-games.js');
const renderer=fs.readFileSync(source,'utf8');
class Element {
 constructor(tag,text='',classes=''){ this.tagName=tag.toUpperCase();this.textContent=text;this.children=[];this.dataset={};this.attributes={};this.disabled=false;this.parentElement=null;this._classes=new Set(classes.split(' ').filter(Boolean));this.classList={add:(...x)=>x.forEach(v=>this._classes.add(v)),toggle:(x,f)=>{if(f===undefined)f=!this._classes.has(x);f?this._classes.add(x):this._classes.delete(x);return f;},contains:x=>this._classes.has(x)};this.style={setProperty:(k,v)=>this.style[k]=v};}
 append(el){el.parentElement=this;this.children.push(el)}
 setAttribute(k,v){this.attributes[k]=String(v)}
 closest(sel){let el=this;while(el){if(sel==='[data-court]'&&el.dataset.court||sel==='[data-fleet-style]'&&el.dataset.fleetStyle||sel.startsWith('.')&&el.classList.contains(sel.slice(1)))return el;el=el.parentElement}return null}
 querySelectorAll(sel){let out=[];for(const el of this.children){if(sel.startsWith('.')&&el.classList.contains(sel.slice(1)))out.push(el);out.push(...el.querySelectorAll(sel))}return out}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
}
const tables={},shops={},actions=[],bindings=[];
const players=[{id:'local',name:'Test A',connected:true},{id:'bot',name:'Test B',isBot:true,connected:true}];
const gameState={players,turnIndex:0};const cardElement=(parent,tag,text='',classes='')=>{const e=new Element(tag,text,classes);parent.append(e);return e;};const cardPanel=(p,name)=>cardElement(p,'section',name);
const ctx={window:{familyStrategySets:[['basic','','','#444','#fff','#111','mark']]},registerTable:(k,o)=>tables[k]=o,registerBoardShop:o=>{shops[o.mode]=o;return ()=>o.themes[0]},cardElement,cardPanel,gameState,paintCartoonBoard:()=>false,renderCurrentScreen:()=>{},sendAction:o=>actions.push(o),isHostDisconnected:false,isHost:true,appendBotTakeover:()=>{},FGBoardTable:{token:()=>{},surround:()=>{},tools:()=>{}},FGDrag:{bind:(...args)=>bindings.push(args)},document:{createElement:t=>new Element(t),head:new Element('head')},$:()=>new Element('span')};
vm.createContext(ctx);vm.runInContext(renderer,ctx);
function check(mode,expectedRanks,expectedFiles,width,move){
 const root=new Element('div'),preview=new Element('div'),chess=mode==='chess',sea=mode==='battleship';const cells=Array(width*width).fill(chess?'':0);
 cells[move[0]]=chess?'♙':sea?0:1;
 const v={id:1,turn:1,phase:'Move',table:{cells,shots:[cells,cells]},choices:[{target:move,label:'Move'}]};
 tables[mode].render(root,players[0],v);
 const board=root.querySelector('.strategy-board');
 assert.equal(board.children.length,width*width);
 const labels=kind=>board.querySelectorAll('.strategy-coordinate-'+kind).map(e=>e.textContent);
 assert.deepEqual(labels('rank'),expectedRanks);assert.deepEqual(labels('file'),expectedFiles);
 assert.equal(board.children[0].attributes['aria-label'].split(' ')[0],chess?'a8':'A1');
 const idx=board.children[move[0]];
 if(!sea){
  const before=bindings.length;
  assert.ok(!idx.disabled);
  idx.onclick(); // selection retained through redraw; destination now legal
  const root2=new Element('div');tables[mode].render(root2,players[0],v);
  const board2=root2.querySelector('.strategy-board');
  assert.equal(board2.children.length,width*width);
  assert.ok(!board2.children[move[1]].disabled);
  board2.children[move[1]].onclick();assert.equal(actions.at(-1).choice,0);
  assert.ok(bindings.length>before);
  const drag=bindings.at(-1);assert.equal(drag[1](board2.children[move[1]]),board2.children[move[1]]);
  drag[2](board2.children[move[1]]);assert.equal(actions.at(-1).choice,0);
 }else{idx.onclick();assert.equal(actions.at(-1).choice,0);}
 shops[mode].skin(preview,shops[mode].themes[0]);shops[mode].preview(preview);const pboard=preview.querySelector('.strategy-board');
 assert.deepEqual(pboard.querySelectorAll('.strategy-coordinate-rank').map(e=>e.textContent),expectedRanks);
 assert.deepEqual(pboard.querySelectorAll('.strategy-coordinate-file').map(e=>e.textContent),expectedFiles);
 for(const label of board.querySelectorAll('.strategy-coordinate'))assert.equal(label.attributes['aria-hidden'],'true');
}
check('chess',['8','7','6','5','4','3','2','1'],[...'abcdefgh'],8,[52,36]);
check('checkers',['1','2','3','4','5','6','7','8'],[...'ABCDEFGH'],8,[40,33]);
check('battleship',[],[],10,[50,50]);
console.log('PASS chess/checkers edge labels exact orientation in real renderer and shop preview; preserved 64 cell indices, legal click/drag action; battleship unchanged label scope.');
