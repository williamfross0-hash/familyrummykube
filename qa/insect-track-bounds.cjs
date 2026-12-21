'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=require('node:path').join(__dirname,'..');
const css=fs.readFileSync(root+'/play-design.css','utf8');
const royal=fs.readFileSync(root+'/royal-decks.js','utf8');
assert.match(royal,/portrait\.replaceWith\(track\);\s*track\.append\(portrait\);/);
assert.match(css,/\.castle-card\s+\.standard-card-center:has\(\.insect-track\)\s*\{[^}]*position:absolute;inset:0;overflow:hidden/);
assert.match(css,/\.insect-track\s*\{[^}]*position:absolute;inset:0;display:grid;place-items:center/);
assert.match(css,/\.insect-track picture\s*\{[^}]*width:43%;height:35%/);
const direct=css.match(/\.castle-card\s+\.insect-track\s*>\s*img\.rank-creature\s*\{[^}]*width:(\d+)%;height:(\d+)%/);
assert.ok(direct,'direct image needs the same bounded size as a picture wrapper');
assert.equal(Number(direct[1]),43);assert.equal(Number(direct[2]),35);
// Only the carrier is positioned; native artwork is a square with object-fit:contain.
// Rig53 retained non-failed insect ranks measured max radius <=.526 source side
// at alpha>100 across all game/thumb poses (bounds-audit.py in isolated evidence).
// Any artwork exceeding this envelope requires a refreshed pixel bounds audit.
const context=vm.createContext({Math});
vm.runInContext(royal.slice(royal.indexOf('function creatureLoop('),royal.indexOf('const animateCardPath='))+';this.loop=creatureLoop;this.frames=creatureFlightFrames;',context);
let minimum=Infinity,states=0;
for(const kind of ['crawl','flying-insect'])for(let k=0;k<52;k++)for(const [w,h] of [[42,58],[88,123],[175,245],[250,350],[240,100],[100,240]]){
 const radius=.526*Math.min(w*Number(direct[1])/100,h*Number(direct[2])/100);
 const f=context.frames(context.loop(k,kind),w,h);
 for(let i=0;i<f.length-1;i++)for(let t of [0,.25,.5,.75]){
  const a=f[i],b=f[i+1],x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
  const margin=Math.min(w/2-Math.abs(x)-radius,h/2-Math.abs(y)-radius);
  minimum=Math.min(minimum,margin);states++;
  assert(margin>=0,'route envelope leaves the card '+JSON.stringify({kind,k,w,h,x,y,margin}));
 }
}
console.log({states,minMarginPx:minimum,sourceMaxNormalizedRadius:.526,scope:'direct img and picture size; route math only'});
