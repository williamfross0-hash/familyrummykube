const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const studio=fs.readFileSync(path.join(__dirname,'..','shop-studio.js'),'utf8');
const section=studio.slice(studio.indexOf('  const mirrorPending='),studio.indexOf('  function sendPoke('));
let now=10000;
const players=['host','sender','target','other','bot','compact','blocked'].map(id=>({id,studio:{mirrorV1:1,winnerV1:1},isBot:id==='bot'}));
players.find(p=>p.id==='compact').studio.compactNoReceive=true;
players.find(p=>p.id==='blocked').studio.visitBlockV1=1;
const guestConns=Object.fromEntries(players.slice(1).map(p=>[p.id,{id:p.id,open:true}]));
const messages=[],timers=new Map();
let timer=0;
const room={code:'PRIVATE',roundNumber:2,status:'playing',players};
const effect={};
const ctx=vm.createContext({
  Date:{now:()=>now},setTimeout(fn){timers.set(++timer,fn);return timer;},clearTimeout(id){timers.delete(id);},
  gameState:room,isHost:true,myPlayerId:'host',guestConns,sendPeerMessage(conn,m){messages.push([conn.id,m]);},
  seat:id=>players.find(p=>p.id===id&&!p.isBot),equippedPets:()=>['poke-smiley'],
  validPeekSenderSize:(pet,n)=>pet==='poke-smiley'&&[40,42].includes(n)?n:null,
  mascotPokes:{ids:()=>['bump']},mascotPeeks:{ids:()=>['Nice play!'],get:()=>effect},
  rocketVisit:{id:'rocket-launcher'},pokeChoice:()=>effect,
  window:{addEventListener(){}},document:{addEventListener(){}}
});
const recipientPolicy=studio.slice(studio.indexOf('  function recipientAcceptsVisits('),studio.indexOf('  function myStudio(){'));
vm.runInContext(recipientPolicy+section,ctx);
const run=(expr,vars)=>vm.runInContext(expr,Object.assign(ctx,vars));
const id='0097bcf5-019b-4a41-a3e3-20557e86a677';
const sample={room:room.code,round:2,id};
const call=(from,packet)=>run('handleMirrorRequest(from,packet)',{from,packet:{...sample,...packet}});
call('sender',{step:'request',type:'poke',effect:'unknown',pet:'poke-smiley',ids:['target']});
assert.equal(messages.length,0);
call('sender',{step:'request',type:'poke',effect:'bump',pet:'poke-smiley',ids:['target','other','target','bot','compact','blocked']});
assert.deepEqual(messages.map(m=>m[0]),['sender','target','other']);
assert(messages.every(([,m])=>m.packet.step==='prepare'));
const geometry={width:390,height:720,x:221.5,y:383.75,pet:'poke-smiley',size:40,still:false};
now+=100;
call('compact',{step:'ready',at:10130,geometry});
call('sender',{step:'ready',at:10130});
call('sender',{step:'ready',at:20000,geometry});
call('target',{step:'ready',at:20150,geometry});
assert.equal(messages.length,3);
call('other',{step:'ready',at:4150,geometry:{...geometry,x:60,y:65}});
assert.equal(messages.length,6);
const commits=messages.slice(3);
assert.deepEqual(commits.map(m=>m[0]),['target','other','sender']);
assert.equal(commits[0][1].packet.smoke-commits[2][1].packet.smoke,10020);
assert.equal(commits[1][1].packet.smoke-commits[2][1].packet.smoke,-5980);
assert.deepEqual(Array.from(commits[2][1].packet.scenes,x=>x.x),[221.5,60]);
assert.equal(commits[2][1].packet.scenes[0].width,390);
assert.equal(timers.size,0);
assert.equal(run('validMirrorTarget({...geometry,x:1},player)',{geometry,player:players[2]}),null);
assert.equal(run('validMirrorTarget({...geometry,pet:"fox"},player)',{geometry,player:players[2]}),null);
assert.deepEqual(Array.from(run('Array.from({length:12},mirrorRandom(sample))',{sample:id})),
  Array.from(run('Array.from({length:12},mirrorRandom(sample))',{sample:id})));
messages.length=0;
const nextId='0097bcf5-019b-4a41-a3e3-20557e86a678';
now+=1200;
call('sender',{id:nextId,step:'request',type:'poke',effect:'bump',pet:'poke-smiley',ids:['blocked']});
assert.equal(messages.length,0);
call('sender',{id:nextId,step:'request',type:'poke',effect:'bump',pet:'poke-smiley',ids:['target','other']});
assert.equal(messages.length,3);
now+=100;
call('sender',{id:nextId,step:'ready',at:now});
call('target',{id:nextId,step:'ready',at:now,geometry});
players.find(p=>p.id==='target').studio.visitBlockV1=1;
call('other',{id:nextId,step:'ready',at:now,geometry});
assert.deepEqual(messages.slice(3).map(x=>x[0]),['other','sender']);
assert.deepEqual(Array.from(messages.at(-1)[1].packet.scenes,s=>s.to),['other']);
console.log('Mirrored visit fanout, per-client clock alignment, validated geometry, rate/ready deduplication and seeded routing passed');

const loader=fs.readFileSync(path.join(__dirname,'..','unlock.js'),'utf8');
const entry=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const current=entry.match(/unlock\.js\?v=[^"\n]*-(mirror\d+)-/)?.[1];
assert(current,'Missing mirroring loader cache token');
for(const asset of ['mascot-pokes.js','shop-studio.js','shop-studio.css','table-social.js']){
  const args=loader.split(asset+'?v=')[1]?.split('"')[0];
  assert(args?.endsWith('-'+current),asset+' must use the same mirroring cache token');
}
