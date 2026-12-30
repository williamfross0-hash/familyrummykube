'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||__dirname+'/../frog-matte-review.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const nodes={},events={},win={},r={matches:false,addEventListener(type,fn){this.change=fn}};
const el=(id)=>({id,value:({rank:'6',mode:'game',bg:'#fff5de'})[id]||'',checked:false,attrs:{},complete:false,style:{setProperty(){}},getAttribute(k){return this.attrs[k]},set src(v){this.attrs.src=v},addEventListener(k,fn){this[k]=fn}});
for(const id of ['rank','mode','bg','pause','stage','old','new','poster','old-status','new-status','poster-status'])nodes[id]=el(id);
const doc={hidden:false,querySelector(s){return nodes[s.slice(1)]},addEventListener(k,f){events[k]=f}};
let observe;class IO{constructor(f){observe=f}observe(){}}
vm.runInNewContext(source,{document:doc,window:{addEventListener(k,f){win[k]=f}},matchMedia:()=>r,IntersectionObserver:IO,Map});
const still=n=>'deck-art/studio/frog/f'+n+'.webp',path=(n,m)=>'living-actions/native/frog-'+n+'-'+m+'.webp',study=(n,m)=>'qa-art/frogs/frog-'+n+'-'+m+'.webp?v=rig155-frog-review';
assert.equal(nodes.old.attrs.src,still(6));assert.equal(nodes.new.attrs.src,still(6));assert.equal(nodes.poster.attrs.src,still(6));
observe([{target:nodes.old,isIntersecting:true},{target:nodes.new,isIntersecting:true}]);
for(const n of ['6','7'])for(const m of ['game','thumb']){
 nodes.rank.value=n;nodes.mode.value=m;nodes.rank.change();nodes.mode.change();
 assert.equal(nodes.old.attrs.src,path(n,m));assert.equal(nodes.new.attrs.src,study(n,m));assert.equal(nodes.poster.attrs.src,still(n));
 nodes.pause.checked=true;nodes.pause.change();assert.equal(nodes.old.attrs.src,still(n));assert.equal(nodes.new.attrs.src,still(n));
 nodes.pause.checked=false;nodes.pause.change();assert.equal(nodes.old.attrs.src,path(n,m));
 observe([{target:nodes.new,isIntersecting:false}]);assert.equal(nodes.new.attrs.src,still(n));assert.equal(nodes.old.attrs.src,path(n,m));
 observe([{target:nodes.new,isIntersecting:true}]);assert.equal(nodes.new.attrs.src,study(n,m));
 r.matches=true;r.change();assert.equal(nodes.old.attrs.src,still(n));assert.equal(nodes.new.attrs.src,still(n));r.matches=false;r.change();
 doc.hidden=true;events.visibilitychange();assert.equal(nodes.new.attrs.src,still(n));doc.hidden=false;events.visibilitychange();
 win.pagehide();assert.equal(nodes.old.attrs.src,still(n));win.pageshow();assert.equal(nodes.old.attrs.src,path(n,m));
}
console.log('PASS 4 rank/size cases: exact original/static/study mapping, per-panel visibility, reduced/pause/pagehide');
