const {chromium}=require('playwright'),assert=require('assert');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:900,height:720}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.MOTION_TEST_URL||'http://127.0.0.1:8790/motion-visibility-review.html');
 const states=()=>page.locator('img').evaluateAll(els=>Object.fromEntries(els.map(im=>[im.id,{visibility:im.dataset.motionVisible,state:im.dataset.livingFrame,src:im.getAttribute('src')} ])));
 const wait=async(id,state)=>page.waitForFunction(([id,state])=>document.getElementById(id).dataset.livingFrame===state,[id,state]);
 await wait('first','authored-native');await wait('fourth','paused-offscreen');
 let s=await states();assert(s.first.src.endsWith('-thumb.webp'));assert(!s.fourth.src.endsWith('.webp'));console.log('initial',s.first.state,s.fourth.state);
 await page.locator('#shop-cardfaces-grid').evaluate(el=>el.scrollTop=el.scrollHeight);
 await wait('first','paused-offscreen');await wait('fourth','authored-native');s=await states();assert(!s.first.src.endsWith('.webp'));assert(s.fourth.src.endsWith('-thumb.webp'));console.log('scroll',s.first.state,s.fourth.state);
 await page.locator('#preview').click();await wait('detail','authored-native');await wait('fourth','paused-offscreen');s=await states();assert(s.detail.src.endsWith('-game.webp'));console.log('modal',s.fourth.state,s.detail.state);
 await page.locator('#close').click();await wait('detail','paused-offscreen');await wait('fourth','authored-native');
 await page.emulateMedia({reducedMotion:'reduce'});await wait('fourth','still');await page.emulateMedia({reducedMotion:'no-preference'});await wait('fourth','authored-native');
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
 await wait('fourth','paused-offscreen');await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});await wait('fourth','authored-native');
 assert.deepEqual(errors,[]);console.log('PASS viewport, modal, resume, reduced motion, visibility-event transition');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
