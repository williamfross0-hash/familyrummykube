'use strict';
const fs=require('fs'), vm=require('vm'), assert=require('assert/strict');
const file=fs.readFileSync(require('path').join(__dirname,'../royal-decks.js'),'utf8');
const code=file.slice(file.indexOf('function creatureLoop('),file.indexOf('const animateCardPath='));
const context=vm.createContext({Math});vm.runInContext(code+';this.loop=creatureLoop;this.frames=creatureFlightFrames;',context);
let paths=0,minDot=1,maxTurn=0;
for(const kind of ['butterfly','flying-insect','crawl','bird'])for(let i=0;i<52;i++)for(const [w,h] of [[42,58],[120,168],[240,100],[100,240]]){
 const path=context.loop(i,kind),f=context.frames(path,w,h),n=f.length-1;
 assert(Math.abs(f[0].x-f[n].x)<1e-10&&Math.abs(f[0].y-f[n].y)<1e-10);
 assert.equal(f[0].offset,0);assert.equal(f[n].offset,1);
 for(let j=0;j<=n;j++){
  if(j){assert(f[j].offset>f[j-1].offset);maxTurn=Math.max(maxTurn,Math.abs(f[j].heading-f[j-1].heading));}
  if(kind==='bird'){assert(Math.abs(f[j].heading)<=12.001);continue;}
  const a=f[(j+n-1)%n],b=f[(j+1)%n],dx=b.x-a.x,dy=b.y-a.y;
  const heading=(f[j].heading-(kind==='butterfly'?90:0))*Math.PI/180;
  const dot=(Math.cos(heading)*dx+Math.sin(heading)*dy)/Math.hypot(dx,dy);
  minDot=Math.min(minDot,dot);assert(dot>.999999,'creature travelling backwards');
 }
 paths++;
}
assert(maxTurn<25);console.log({paths,minDot,maxTurn});

// Butterfly flight is rendered in the native asset itself: no carrier rotates or translates the bitmap.
const bird=fs.readFileSync(require('path').join(__dirname,'../bird-flight.js'),'utf8');
const butterflyBranch=bird.slice(bird.indexOf('if (butterfly) {'),bird.indexOf('const rank = ranks.indexOf'));
assert(butterflyBranch.includes('complete-forward-flight-cycle'));assert(!butterflyBranch.includes('animateCardPath'));assert(butterflyBranch.includes('living-actions/stills/'));
