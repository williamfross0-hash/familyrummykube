'use strict';
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const out='rig181-portal-runtime-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual headed Chromium trusted desktop pointer. Two cold contexts: V8 identical CSS in both arms and synthetic surround, stock CSS in both arms with actual existing Monopoly and Life render callbacks/table-pieces/real atlas, synthetic game state and mock register/DOM integration boundaries. Patched branch actual status-drag.js compared against exact parent. Captures original text ranges and internal ghost ink, not just wrappers. Runtime-format candidate isolated branch, no DEV main/production changes.',pairs:[],errors:[]};
const same=(a,b,t=.5)=>a&&b&&a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<=t);
const physicalSame=(a,b)=>same(a.board,b.board)&&a.seats.every((e,i)=>same(e.rect,b.seats[i].rect)&&same(e.token,b.seats[i].token)&&e.bills.length===b.seats[i].bills.length&&e.bills.every((x,j)=>same(x.rect,b.seats[i].bills[j].rect)))&&same(a.floating,b.floating);
function inkSnap(){
 const rr=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
 const info=e=>{const st=getComputedStyle(e),walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let t,ink=[];while(t=walker.nextNode()){if(t.textContent.trim()){const range=document.createRange();range.selectNodeContents(t);ink.push(...[...range.getClientRects()].map(r=>[r.x,r.y,r.width,r.height]));}}
 return {text:e.textContent,rect:rr(e),ink,offset:[e.offsetWidth,e.offsetHeight],client:[e.clientWidth,e.clientHeight],scroll:[e.scrollWidth,e.scrollHeight],currentZoom:e.currentCSSZoom,css:Object.fromEntries(['width','height','inlineSize','blockSize','minInlineSize','maxInlineSize','zoom','fontSize','lineHeight','fontFamily','whiteSpace','wordBreak','overflowWrap','fontWeight','letterSpacing','transform','display','boxSizing'].map(k=>[k,st[k]]))}};
 const l=document.querySelector('.fg-table-seat[data-local-seat]');return {source:[l.querySelector('.fg-seat-name strong'),l.querySelector('.fg-cash-total'),l.querySelector('.fg-seat-detail')].map(info),ghost:[...document.querySelectorAll('[data-fg-status-ghost]')].map(e=>({wrapper:rr(e),visual:info(e.firstElementChild)}))};
}
function relative(r,b){return [r[0]-b[0],r[1]-b[1],r[2],r[3]]}
function diag(a,b){return a.source.map((s,i)=>{const g=b.ghost[i],v=g?.visual;return {name:s.text,sourceLines:s.ink.length,ghostLines:v?.ink.length??null,wrapperSize:same(s.rect.slice(2),g?.wrapper.slice(2)),visualSize:same(s.rect.slice(2),v?.rect.slice(2)),inkMatch:!!v&&s.ink.length===v.ink.length&&s.ink.every((r,j)=>same(relative(r,s.rect),relative(v.ink[j],g.wrapper),1))}})}
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
try{
 const ctx=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
 const profiles=[{w:1024,h:768,header:50,scale:.750733},{w:1024,h:768,header:50,scale:1},{w:1363,h:936,header:76,scale:1},{w:1920,h:975,header:76,scale:1}];
 for(const runtime of [0,1])for(const z of profiles)for(const mode of ['life','monopoly'])for(const count of [2,8]){
  const id=[runtime?'stock-runtime':'v8-fixture',z.w+'x'+z.h,z.scale,mode,count].join('-'),pair={id,case:{...z,mode,count,runtime}};
  await page.setViewportSize({width:z.w,height:z.h});
  for(const type of ['current','repaired']){
   const q=new URLSearchParams({mode,count,late:1,scale:z.scale,header:z.header,runtime});
   await page.goto(origin+'/status-cash-'+(runtime?'stock':'v8')+'-'+type+'.html?'+q,{waitUntil:'load'});
   await page.waitForFunction(()=>[...document.querySelectorAll('.fg-table-seat .estate-token')].every(x=>x.classList.contains('fg-cutout')),{},{timeout:15000});
   await page.waitForTimeout(80);const snap=()=>page.evaluate(()=>cashSnap());const before=await snap(),a=await page.evaluate(inkSnap);
   const hit=await page.evaluate(()=>{const el=document.querySelector('.fg-table-seat[data-local-seat]>.fg-seat-name strong[data-fg-status-handle]');if(!el)return null;const r=el.getBoundingClientRect();for(const a of [.2,.5,.8]){const x=r.x+r.width*a,y=r.y+r.height/2;if(document.elementFromPoint(x,y)?.closest('[data-fg-status-handle]'))return [x,y]}return null;});
   if(!hit){pair[type]={hit:null,before,a};continue}
   await page.screenshot({path:path.join(out,id+'-'+type+'-before.png')});
   const dest=[Math.min(z.w-40,hit[0]+120),Math.max(40,hit[1]-60)];await page.mouse.move(...hit);await page.mouse.down();await page.mouse.move(...dest,{steps:10});await page.mouse.up();await page.waitForTimeout(100);
   const moved=await snap(),b=await page.evaluate(inkSnap);await page.screenshot({path:path.join(out,id+'-'+type+'-moved.png')});
   await page.evaluate(({mode,count})=>fixture(mode,count,true,false,'isolated-a'),{mode,count});await page.waitForTimeout(100);
   const redraw=await snap(),redrawInk=await page.evaluate(inkSnap);
   await page.evaluate(({mode,count})=>fixture(mode,count,true,false,'isolated-next'),{mode,count});await page.waitForTimeout(110);
   const reset=await snap(),resetInk=await page.evaluate(inkSnap);
   pair[type]={hit,dest,before,a,moved,b,redraw,redrawInk,reset,resetInk,diag:diag(a,b),redrawDiag:diag(a,redrawInk),physicalSame:physicalSame(before,moved)&&physicalSame(before,redraw)&&physicalSame(before,reset),roomReset:reset.ghost.length===0,positionPersists:moved.ghost.length===3&&moved.ghost.every((r,i)=>same(r,redraw.ghost[i],1))};
  }
  report.pairs.push(pair);fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(pair,null,2));
  console.log(id,JSON.stringify(Object.fromEntries(['current','repaired'].map(t=>[t,{diag:pair[t].diag,redrawDiag:pair[t].redrawDiag,physicalSame:pair[t].physicalSame,roomReset:pair[t].roomReset}]))));
 }
 await ctx.close();
}finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
