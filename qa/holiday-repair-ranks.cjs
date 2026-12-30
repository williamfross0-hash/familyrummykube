const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
let io,hidden=false,media=false;const targets=new Set(),events={};
const doc={createElement:()=>({getContext:()=>null}),querySelectorAll:s=>s==='img[data-native-url]'?[...targets]:[],get hidden(){return hidden},addEventListener(n,f){events[n]=f}};
const mm={get matches(){return media},addEventListener(n,f){events.media=f}};
class IO{constructor(cb){io=cb}observe(el){targets.add(el)}unobserve(el){targets.delete(el)}}
const ctx={window:{},document:doc,matchMedia:()=>mm,IntersectionObserver:IO,Image:class{addEventListener(){}},console,SHOP_CARD_FACES:[],SHOP_CARD_BACKS:[],paintFace:(card,item)=>{card.im.src=item.rankArt[card.dataset.rank].picture}};
vm.runInNewContext(read('holiday-decks.js'),ctx);vm.runInNewContext(read('living-set-motion.js'),ctx);
const f=ctx.window.FGFrameMotion,g=ctx.window.FGLivingSets;
const cases=[
 {set:'st-patrick',suit:'hearts',sym:'♥',rank:'Q',num:12,action:'fixed-heart-glazed-enamel-and-local-gold-trim-reflections',poster:'deck-art/holidays/st-patrick/hearts.svg?v=rig92-holiday-repairs#r12',hashes:['6bc14eaa52f9164305baef6e50da26c76b68b2869468ffbf8985273274cfd966','6435f1d993e8b15f21e76eddd624f211be87fe259d503c732cfc71e2be07a029']},
 {set:'memorial',suit:'clubs',sym:'♣',rank:'2',num:2,action:'fixed-ribbon-medal-local-metal-reflection-no-overlap-exposure',poster:'deck-art/holidays/memorial/clubs.svg#r2',hashes:['12b5c51a443583f78a7340557abfe874369a174444490c8a11329cf59977bbf4','ea6010e569b85e7620dd5575ba5e00a3f486dab9eed2f4abc31106ac84f8f572']}
];
function image(thumb){let src='';const listeners={};return {dataset:{},style:{},isConnected:true,parentNode:{},closest:q=>thumb&&q==='#shop-cardfaces-grid'?{}:null,getAttribute:n=>n==='src'?src:'',get src(){return src},set src(v){src=v},addEventListener(n,cb){listeners[n]=cb},fire(n){listeners[n]?.()}}}
const vis=(el,on)=>io([{target:el,isIntersecting:on,intersectionRatio:on?1:0}]);
const sha=(b,kind='sha256')=>crypto.createHash(kind).update(b).digest('hex');
const checkMedia=(file,expectHash,ms,size)=>{
 const b=fs.readFileSync(path.join(root,file));assert.equal(sha(b),expectHash);
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.readUInt32LE(4)+8,b.length);
 let dimensions,loop;const ds=[];
 for(let i=12;i+8<=b.length;){const n=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);assert(i+8+n<=b.length);if(tag==='VP8X')dimensions=[1+b.readUIntLE(i+12,3),1+b.readUIntLE(i+15,3)];if(tag==='ANIM')loop=b.readUInt16LE(i+12);if(tag==='ANMF')ds.push(b.readUIntLE(i+20,3));i+=8+n+(n&1)}
 assert.deepEqual(dimensions,[size,size]);assert.equal(loop,0);assert.equal(ds.length,36);assert(ds.every(x=>x===ms/36));assert.equal(ds.reduce((a,b)=>a+b,0),ms);
};
// Direct diagnostic mapping formula is evaluated against actual HTML function.
const htm=read('native-motion-review.html'),reviewFn=htm.match(/function reviewStill\(name\)\{[^\n]+\}/)?.[0];assert(reviewFn);
const reviewStill=vm.runInNewContext('('+reviewFn+')');
let count=0;
for(const c of cases)for(const [mode,thumb,ms,size,hashIndex] of [['game',false,2520,256,0],['thumb',true,4176,112,1]]){
 const key='holiday-'+c.set+'-'+c.suit+'-'+c.num,deck=ctx.SHOP_CARD_FACES.find(x=>x.id===c.set+'-ornaments');assert(deck);assert.deepEqual(Array.from(f.nativeInfo[key][mode]),[36,ms]);assert.equal(reviewStill(key),c.poster);
 const a=image(thumb),card={dataset:{rank:c.rank,suit:c.sym},im:a,querySelector:()=>a};ctx.paintFace(card,deck);
 assert.equal(a.src,c.poster);assert.equal(a.dataset.frameAsset,key);assert.equal(a.dataset.livingAction,c.action);assert.equal(a.dataset.nativeStill,c.poster);
 const file='living-actions/native/'+key+'-'+mode+'.webp',native=file+'?v='+(c.set==='st-patrick'?'rig122-face-reflections':'rig92-holiday-repairs');
 vis(a,true);assert.equal(a.src,native);assert.equal(+a.dataset.frameCount,36);assert.equal(+a.dataset.cycleMs,ms);
 hidden=true;events.visibilitychange();assert.equal(a.src,c.poster);hidden=false;events.visibilitychange();assert.equal(a.src,native);
 media=true;events.media();assert.equal(a.src,c.poster);media=false;events.media();assert.equal(a.src,native);
 vis(a,false);assert.equal(a.src,c.poster);vis(a,true);assert.equal(a.src,native);
 a.fire('error');assert.equal(a.src,c.poster);assert.equal(a.dataset.nativeFailed,'true');a.isConnected=false;f.refreshVisibility();assert(!targets.has(a));
 const wrong=image(thumb);wrong.src=c.poster;g.mount(wrong,'ornament',c.num,false);assert.equal(wrong.src,c.poster);assert(!wrong.dataset.frameAsset);assert(!wrong.dataset.nativeUrl);
 checkMedia(file,c.hashes[hashIndex],ms,size);count++;
}
const poster=fs.readFileSync(path.join(root,'deck-art/holidays/st-patrick/hearts.svg'));assert.equal(sha(Buffer.concat([Buffer.from('blob '+poster.length+'\0'),poster]),'sha1'),'1246b27fe03baa8609f3c74c288a9b20c173d55d');
console.log('PASS '+count+' repaired rank/mode cases: actual holiday catalog + shared wrapper, exact poster and diagnostic mapping, visibility/reduced/error/cleanup, negative identity, exact binary SHA256/RIFF size/loop/frame timing and corrected SVG Git blob. No live visual claim.');
