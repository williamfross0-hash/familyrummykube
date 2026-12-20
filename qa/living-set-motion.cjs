const fs=require('fs'),vm=require('vm'),assert=require('assert');
let window={};
const env={window,matchMedia:()=>({matches:false}),document:{createElement:()=>({getContext:()=>null})},console,Map,Math};
vm.createContext(env);vm.runInContext(fs.readFileSync(require('path').resolve(__dirname,'../living-set-motion.js'),'utf8'),env);
const {rigs,joint}=window.FGLivingSets;
let ranks=0,smallest=1,largest=0,lim=0;
for(const [name,rows] of Object.entries(rigs)){
 assert.equal(rows.length,13);for(const r of rows){ranks++;for(let t=0;t<7;t+=.4){
  const step=.05,move=(x,y)=>{let a=joint(x,y,r[0],t,0);return joint(...a,r[4],t,.65)};
  for(let y=0;y<1;y+=step)for(let x=0;x<1;x+=step){
   const a=move(x,y),b=move(x+step,y),c=move(x,y+step);
   for(const q of [a,b,c])lim=Math.max(lim,Math.abs(q[0]-.5),Math.abs(q[1]-.5));
   const cross=((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/(step*step);
   smallest=Math.min(smallest,cross);largest=Math.max(largest,cross);
  }
 }
 }}
console.log({ranks,smallest,largest,lim});
assert(smallest>.3,'joint folds or compresses too strongly');
assert(lim<.5/0.89,'mesh clips past padded bounds');


// Verify the software inverse mesh is a continuous approximation to every
// original joint map, including browsers without WebGL.
const {inversePoint}=window.FGLivingSets;
let maxError=0;
for(const rows of Object.values(rigs))for(const r of rows)for(let t=0;t<5;t+=.7){
 for(let x=.05;x<1;x+=.13)for(let y=.05;y<1;y+=.13){
  const q=inversePoint(x,y,r[0],r[4],t,.32);
  let p=joint(...q,r[0],t,.32);p=joint(...p,r[4],t,.97);
  maxError=Math.max(maxError,Math.hypot(p[0]-x,p[1]-y));
 }
}
console.log({maxError});
assert(maxError<.025,'software inverse must track the original mesh within 2.5%');


// The complete action sequence must have clear visible movement, continuous
// motion, legal nonfolded geometry, and a stable return to rest.
const {choreography,sourceTransform,inverseAction,actionSets}=window.FGLivingSets;
let tested=0,actionMin=1,actionBound=0,actionError=0,largestMove=0;
for(const [kind,rows] of Object.entries(rigs)){
 assert.equal(actionSets[kind].length,13);
 for(let i=0;i<rows.length;i++){
  const r=rows[i],back=kind.endsWith('-back'),seen=new Set();tested++;
  for(let t=0;t<5;t+=.085){const pose=choreography(kind,i,t,0);seen.add(pose.stage);
   const move=(x,y)=>sourceTransform(x,y,r[0],r[4],pose,t,0,back);
   for(let y=0;y<1;y+=.14)for(let x=0;x<1;x+=.14){
    const a=move(x,y),b=move(x+.14,y),c=move(x,y+.14);
    actionBound=Math.max(actionBound,...a.map(z=>Math.abs(z-.5)));
    const cross=((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/(.14*.14);
    actionMin=Math.min(actionMin,cross);
    largestMove=Math.max(largestMove,Math.hypot(x-a[0],y-a[1]));
    const q=inverseAction(...a,r[0],r[4],pose,t,0,back);
    actionError=Math.max(actionError,Math.hypot(x-q[0],y-q[1]));
   }
  }
  assert.equal(seen.size,4,kind+': all action stages');
 }
}
console.log({tested,actionMin,actionBound,actionError,largestMove});
assert(actionMin>.27,'animated joints must not fold');
assert(actionBound<.64,'animated character moves outside padded frame');
assert(actionError<.025,'software action inverse error');
assert(largestMove>.07,'meaningful visible displacement');

// Dedicated 24-frame sequences are actual bundled 1536x1024 WebP atlases.
const {poseAtlases}=window.FGLivingSets;
assert.equal(Object.keys(poseAtlases).length,7);
for(const [key,[file,description]] of Object.entries(poseAtlases)){
 const data=fs.readFileSync(require('path').resolve(__dirname,'../living-actions',file));
 assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');
 assert.equal(data.toString('ascii',12,16),'VP8X');
 assert.equal(1+data.readUIntLE(24,3),1536,key+' width');
 assert.equal(1+data.readUIntLE(27,3),1024,key+' height');
 assert(description.includes('-'));assert(data.length>100000);
}

const b={count:8,cursor:2,ready:Uint8Array.from([1,0,0,0,1,0,0,0])};
assert.equal(window.FGLivingSets.bankFrame(b,4),4);assert.equal(window.FGLivingSets.bankFrame(b,3),4);assert.equal(window.FGLivingSets.bankFrame(b,7),0);
